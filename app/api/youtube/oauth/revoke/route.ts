import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { updateChannel } from '@/lib/studio-repo'

export async function POST() {
  try {
    await ensureDatabaseInitialized()
    const rows = await query<{ access_token: string }>("SELECT access_token FROM youtube_tokens WHERE id = 'default'")
    const token = rows[0]?.access_token
    if (token) {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, {
        method: 'POST',
      }).catch(() => undefined)
      await query("DELETE FROM youtube_tokens WHERE id = 'default'")
    }

    const channel = await updateChannel({
      connected: false,
      oauthStatus: 'disconnected',
    })
    return NextResponse.json(channel)
  } catch (error) {
    console.error('POST /api/youtube/oauth/revoke failed:', error)
    return NextResponse.json({ error: 'Failed to disconnect channel' }, { status: 500 })
  }
}
