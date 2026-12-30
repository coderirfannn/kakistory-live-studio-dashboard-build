import { NextResponse } from 'next/server'
import { updateVideo } from '@/lib/studio-repo'
import type { VideoStatusCode } from '@/types/studio'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { status } = (await request.json()) as { status: VideoStatusCode }
    const updated = await updateVideo(id, { status })
    if (!updated) return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/videos/[id]/status failed:', error)
    return NextResponse.json({ error: 'Failed to update video status' }, { status: 500 })
  }
}
