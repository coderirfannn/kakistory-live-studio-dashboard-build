import { NextResponse } from 'next/server'

function buildGoogleOAuthUrl(origin: string): string | null {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return null

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || origin).replace(/\/$/, '')
  const redirectUri = `${appUrl}/api/youtube/oauth/callback`

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: [
      'https://www.googleapis.com/auth/youtube',
      'https://www.googleapis.com/auth/youtube.readonly',
    ].join(' '),
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export async function GET(request: Request) {
  const { origin } = new URL(request.url)
  const url = buildGoogleOAuthUrl(origin)
  if (!url) {
    return NextResponse.redirect(`${origin}/settings?yt_error=missing_oauth_credentials`)
  }
  return NextResponse.redirect(url)
}

export async function POST(request: Request) {
  const { origin } = new URL(request.url)
  const url = buildGoogleOAuthUrl(origin)
  if (!url) {
    return NextResponse.json(
      { error: 'Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to connect YouTube.' },
      { status: 400 },
    )
  }
  return NextResponse.json({ url })
}
