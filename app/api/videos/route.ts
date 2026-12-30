import { NextResponse } from 'next/server'
import { createVideo, listVideos } from '@/lib/studio-repo'
import type { UploadVideoInput } from '@/types/studio'

export async function GET() {
  try {
    const videos = await listVideos()
    return NextResponse.json(videos)
  } catch (error) {
    console.error('GET /api/videos failed:', error)
    return NextResponse.json({ error: 'Failed to list videos' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as UploadVideoInput
    const video = await createVideo(body)
    return NextResponse.json(video, { status: 201 })
  } catch (error) {
    console.error('POST /api/videos failed:', error)
    return NextResponse.json({ error: 'Failed to create video' }, { status: 500 })
  }
}
