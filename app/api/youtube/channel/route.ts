import { NextResponse } from 'next/server'
import { getSettingsAndChannel } from '@/lib/studio-repo'

export async function GET() {
  try {
    const { channel } = await getSettingsAndChannel()
    return NextResponse.json(channel)
  } catch (error) {
    console.error('GET /api/youtube/channel failed:', error)
    return NextResponse.json({ error: 'Failed to fetch channel' }, { status: 500 })
  }
}
