import { NextResponse } from 'next/server'
import { deleteVideo, updateVideo } from '@/lib/studio-repo'
import type { Video } from '@/types/studio'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const patch = (await request.json()) as Partial<Omit<Video, 'id'>>
    const updated = await updateVideo(id, patch)
    if (!updated) return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/videos/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to update video' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await deleteVideo(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/videos/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to delete video' }, { status: 500 })
  }
}
