import { NextResponse } from 'next/server'
import { deletePlaylist, updatePlaylist } from '@/lib/studio-repo'
import type { PlaylistDraft } from '@/services/playlists.service'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const patch = (await request.json()) as Partial<PlaylistDraft>
    const updated = await updatePlaylist(id, patch)
    if (!updated) return NextResponse.json({ error: 'Playlist not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/playlists/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to update playlist' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await deletePlaylist(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/playlists/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to delete playlist' }, { status: 500 })
  }
}
