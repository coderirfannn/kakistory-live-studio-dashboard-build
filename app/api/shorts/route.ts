import { NextResponse } from 'next/server'
import { listShortClips } from '@/lib/studio-repo'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const videoId = searchParams.get('videoId') || undefined
    const clips = await listShortClips(videoId)
    return NextResponse.json(clips)
  } catch (error) {
    console.error('GET /api/shorts failed:', error)
    return NextResponse.json({ error: 'Failed to load short clips' }, { status: 500 })
  }
}
