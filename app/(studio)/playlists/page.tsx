import type { Metadata } from 'next'

import { PlaylistsView } from '@/components/playlists/playlists-view'

export const metadata: Metadata = {
  title: 'Playlist Manager',
}

export default function PlaylistsPage() {
  return <PlaylistsView />
}
