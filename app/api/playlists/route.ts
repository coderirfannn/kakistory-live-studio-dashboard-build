import { NextResponse } from 'next/server'
import { createPlaylist, listPlaylists } from '@/lib/studio-repo'
import type { PlaylistDraft } from '@/services/playlists.service'

export async function GET() {
  try {
    const playlists = await listPlaylists()
    return NextResponse.json(playlists)
  } catch (error) {
    console.error('GET /api/playlists failed:', error)
    return NextResponse.json({ error: 'Failed to list playlists' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const draft = (await request.json()) as PlaylistDraft
    const created = await createPlaylist(draft)
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('POST /api/playlists failed:', error)
    return NextResponse.json({ error: 'Failed to create playlist' }, { status: 500 })
  }
}
