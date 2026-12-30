import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { updateSettings } from '@/lib/studio-repo'

const DEFAULT_INGEST_URL = 'rtmp://a.rtmp.youtube.com/live2'

function deriveKey(): Buffer {
  const secret = process.env.AUTH_SECRET || 'kakistory-dev-fallback-secret-change-in-prod'
  return crypto.createHash('sha256').update(secret).digest()
}

function encryptStreamKey(plain: string): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export async function GET() {
  try {
    await ensureDatabaseInitialized()
    const rows = await query<{ ingest_url: string; stream_key_enc: string | null }>(
      "SELECT ingest_url, stream_key_enc FROM rtmp_config WHERE id = 'default'",
    )
    const row = rows[0]
    return NextResponse.json({
      ingestUrl: row?.ingest_url || DEFAULT_INGEST_URL,
      configured: Boolean(row?.stream_key_enc),
    })
  } catch (error) {
    console.error('GET /api/settings/rtmp failed:', error)
    return NextResponse.json({ error: 'Failed to load RTMP status' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { ingestUrl?: string; streamKey?: string }
    const ingestUrl = (body.ingestUrl || DEFAULT_INGEST_URL).trim()
    const streamKey = (body.streamKey || '').trim()

    if (!streamKey) {
      return NextResponse.json({ error: 'Stream key is required' }, { status: 400 })
    }
    if (!ingestUrl.startsWith('rtmp://') && !ingestUrl.startsWith('rtmps://')) {
      return NextResponse.json({ error: 'Ingest URL must start with rtmp:// or rtmps://' }, { status: 400 })
    }

    await ensureDatabaseInitialized()
    const encrypted = encryptStreamKey(streamKey)

    await query(
      `INSERT INTO rtmp_config (id, ingest_url, stream_key_enc, updated_at)
       VALUES ('default', $1, $2, NOW())
       ON CONFLICT (id) DO UPDATE
       SET ingest_url = EXCLUDED.ingest_url,
           stream_key_enc = EXCLUDED.stream_key_enc,
           updated_at = NOW()`,
      [ingestUrl, encrypted],
    )

    await updateSettings({ rtmpConfigured: true })
    return NextResponse.json({ ingestUrl, configured: true })
  } catch (error) {
    console.error('POST /api/settings/rtmp failed:', error)
    return NextResponse.json({ error: 'Failed to save RTMP configuration' }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    await ensureDatabaseInitialized()
    await query("UPDATE rtmp_config SET stream_key_enc = NULL, updated_at = NOW() WHERE id = 'default'")
    await updateSettings({ rtmpConfigured: false })
    return NextResponse.json({ ingestUrl: DEFAULT_INGEST_URL, configured: false })
  } catch (error) {
    console.error('DELETE /api/settings/rtmp failed:', error)
    return NextResponse.json({ error: 'Failed to clear RTMP configuration' }, { status: 500 })
  }
}
