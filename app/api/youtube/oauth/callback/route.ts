import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { updateChannel } from '@/lib/studio-repo'

interface GoogleTokenResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  scope?: string
  error?: string
  error_description?: string
}

interface YouTubeChannelsResponse {
  items?: Array<{
    id: string
    snippet?: { title?: string; customUrl?: string }
    statistics?: { subscriberCount?: string }
  }>
}

export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url)
  const err = searchParams.get('error')
  const code = searchParams.get('code')

  if (err) {
    return NextResponse.redirect(`${origin}/settings?yt_error=${encodeURIComponent(err)}`)
  }
  if (!code) {
    return NextResponse.redirect(`${origin}/settings?yt_error=missing_code`)
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/settings?yt_error=missing_oauth_credentials`)
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || origin).replace(/\/$/, '')
  const redirectUri = `${appUrl}/api/youtube/oauth/callback`

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/settings?yt_error=${encodeURIComponent(tokenData.error_description || tokenData.error || 'token_exchange_failed')}`,
      )
    }

    await ensureDatabaseInitialized()
    const expiresAt = tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null
    await query(
      `INSERT INTO youtube_tokens (id, access_token, refresh_token, expires_at, scope, updated_at)
       VALUES ('default', $1, $2, $3, $4, NOW())
       ON CONFLICT (id) DO UPDATE
       SET access_token = EXCLUDED.access_token,
           refresh_token = COALESCE(EXCLUDED.refresh_token, youtube_tokens.refresh_token),
           expires_at = EXCLUDED.expires_at,
           scope = EXCLUDED.scope,
           updated_at = NOW()`,
      [tokenData.access_token, tokenData.refresh_token ?? null, expiresAt, tokenData.scope ?? null],
    )

    const chRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const chData = (await chRes.json()) as YouTubeChannelsResponse
    const item = chData.items?.[0]

    await updateChannel({
      name: item?.snippet?.title || 'YouTube Channel',
      handle: item?.snippet?.customUrl || '@YouTubeChannel',
      subscribers: Number(item?.statistics?.subscriberCount ?? 0) || 0,
      connected: true,
      oauthStatus: 'valid',
      connectedAt: new Date().toISOString(),
    })

    return NextResponse.redirect(`${origin}/settings?yt_connected=1`)
  } catch (error) {
    console.error('GET /api/youtube/oauth/callback failed:', error)
    return NextResponse.redirect(`${origin}/settings?yt_error=callback_exception`)
  }
}
