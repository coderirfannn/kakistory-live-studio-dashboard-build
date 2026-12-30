import { NextResponse } from 'next/server'
import { deleteShortClip, updateShortClip } from '@/lib/studio-repo'
import type { ShortClip } from '@/types/studio'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const patch = (await request.json()) as Partial<
      Pick<ShortClip, 'title' | 'description' | 'scheduledAt' | 'autoPublish'>
    >
    const updated = await updateShortClip(id, patch)
    if (!updated) return NextResponse.json({ error: 'Short clip not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/shorts/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to update short clip' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await deleteShortClip(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/shorts/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to delete short clip' }, { status: 500 })
  }
}
