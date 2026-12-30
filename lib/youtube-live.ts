import crypto from 'node:crypto'
import { query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { updateSettings } from '@/lib/studio-repo'

const DEFAULT_INGEST_URL = 'rtmp://a.rtmp.youtube.com/live2'

function deriveKey(): Buffer {
  const secret = process.env.AUTH_SECRET || 'kakistory-dev-fallback-secret-change-in-prod'
  return crypto.createHash('sha256').update(secret).digest()
}

export function encryptStreamKey(plain: string): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export async function getValidYouTubeAccessToken(): Promise<string | null> {
  await ensureDatabaseInitialized()
  const rows = await query<{
    access_token: string
    refresh_token: string | null
    expires_at: Date | string | null
  }>("SELECT access_token, refresh_token, expires_at FROM youtube_tokens WHERE id = 'default'")
  const row = rows[0]
  if (!row) return null

  const expiresAtMs = row.expires_at ? new Date(row.expires_at).getTime() : 0
  if (expiresAtMs > Date.now() + 60_000) {
    return row.access_token
  }

  if (!row.refresh_token || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return row.access_token
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: row.refresh_token,
      grant_type: 'refresh_token',
    }),
  })
  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!res.ok || !data.access_token) return row.access_token

  const nextExpires = data.expires_in ? new Date(Date.now() + data.expires_in * 1000).toISOString() : null
  await query(
    "UPDATE youtube_tokens SET access_token = $1, expires_at = $2, updated_at = NOW() WHERE id = 'default'",
    [data.access_token, nextExpires],
  )
  return data.access_token
}

export async function createAndBindYouTubeBroadcast(params: {
  title: string
  description: string
}): Promise<{ broadcastId: string; ingestUrl: string; streamKey: string }> {
  const token = await getValidYouTubeAccessToken()
  if (!token) {
    throw new Error('YouTube channel is not connected via OAuth.')
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  // 1. Create YouTube Live Broadcast with auto-start & auto-stop
  const bRes = await fetch('https://www.googleapis.com/youtube/v3/liveBroadcasts?part=snippet,contentDetails,status', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      snippet: {
        title: params.title || 'KakiStory Live Stream',
        description: params.description || '24/7 Live Stream from KakiStory Live Studio',
        scheduledStartTime: new Date().toISOString(),
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false,
      },
      contentDetails: {
        enableAutoStart: true,
        enableAutoStop: true,
        latencyPreference: 'normal',
      },
    }),
  })
  const bData = (await bRes.json()) as { id?: string; error?: { message?: string } }
  if (!bRes.ok || !bData.id) {
    throw new Error(bData.error?.message || 'Failed to create YouTube liveBroadcast')
  }

  // 2. Reuse existing RTMP liveStream or create a new one
  const listRes = await fetch('https://www.googleapis.com/youtube/v3/liveStreams?part=cdn,status&mine=true', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const listData = (await listRes.json()) as {
    items?: Array<{ id: string; cdn?: { ingestionInfo?: { ingestionAddress?: string; streamName?: string } } }>
  }
  let stream = listData.items?.find((s) => s.cdn?.ingestionInfo?.streamName)

  if (!stream) {
    const sRes = await fetch('https://www.googleapis.com/youtube/v3/liveStreams?part=snippet,cdn,contentDetails', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        snippet: { title: 'KakiStory Studio RTMP Stream' },
        cdn: { frameRate: '60fps', ingestionType: 'rtmp', resolution: '1080p' },
      }),
    })
    const sData = (await sRes.json()) as {
      id?: string
      cdn?: { ingestionInfo?: { ingestionAddress?: string; streamName?: string } }
      error?: { message?: string }
    }
    if (!sRes.ok || !sData.id) {
      throw new Error(sData.error?.message || 'Failed to create YouTube liveStream')
    }
    stream = { id: sData.id, cdn: sData.cdn }
  }

  // 3. Bind broadcast to stream
  const bindUrl = `https://www.googleapis.com/youtube/v3/liveBroadcasts/bind?id=${encodeURIComponent(bData.id)}&part=id,contentDetails&streamId=${encodeURIComponent(stream.id)}`
  const bindRes = await fetch(bindUrl, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
  if (!bindRes.ok) {
    const errBody = (await bindRes.json().catch(() => ({}))) as { error?: { message?: string } }
    throw new Error(errBody.error?.message || 'Failed to bind YouTube broadcast to stream')
  }

  const ingestUrl = stream.cdn?.ingestionInfo?.ingestionAddress || DEFAULT_INGEST_URL
  const streamKey = stream.cdn?.ingestionInfo?.streamName || ''

  if (streamKey) {
    await query(
      `INSERT INTO rtmp_config (id, ingest_url, stream_key_enc, updated_at)
       VALUES ('default', $1, $2, NOW())
       ON CONFLICT (id) DO UPDATE
       SET ingest_url = EXCLUDED.ingest_url,
           stream_key_enc = EXCLUDED.stream_key_enc,
           updated_at = NOW()`,
      [ingestUrl, encryptStreamKey(streamKey)],
    )
    await updateSettings({ rtmpConfigured: true })
  }

  return { broadcastId: bData.id, ingestUrl, streamKey }
}

export async function completeActiveYouTubeBroadcasts(): Promise<void> {
  const token = await getValidYouTubeAccessToken()
  if (!token) return
  const listRes = await fetch(
    'https://www.googleapis.com/youtube/v3/liveBroadcasts?part=id,status&broadcastStatus=active',
    { headers: { Authorization: `Bearer ${token}` } },
  )
  const listData = (await listRes.json().catch(() => ({}))) as { items?: Array<{ id: string }> }
  for (const item of listData.items ?? []) {
    await fetch(
      `https://www.googleapis.com/youtube/v3/liveBroadcasts/transition?broadcastStatus=complete&id=${encodeURIComponent(item.id)}&part=status`,
      { method: 'POST', headers: { Authorization: `Bearer ${token}` } },
    ).catch(() => undefined)
  }
}
