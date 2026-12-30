'use client'

import * as React from 'react'
import { ListVideo, Plus } from 'lucide-react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { DemoBadge } from '@/components/demo-badge'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PlaylistCard } from '@/components/playlists/playlist-card'
import { PlaylistDetail } from '@/components/playlists/playlist-detail'
import { PlaylistDialog } from '@/components/playlists/playlist-dialog'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { summarizePlaylist } from '@/lib/playback'
import type { Playlist } from '@/types/studio'

export function PlaylistsView() {
  const { playlists, videos, deletePlaylist } = useStudioData()
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Playlist | null>(null)
  const [deleting, setDeleting] = React.useState<Playlist | null>(null)

  const summaries = React.useMemo(
    () => playlists.map((playlist) => summarizePlaylist(playlist, videos)),
    [playlists, videos],
  )
  const selected = summaries.find((playlist) => playlist.id === selectedId) ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Playlist Manager"
        description="Build the loops that keep KakiStoryChannel on air. Changes apply the next time a playlist loads."
        actions={
          <>
            <DemoBadge />
            <Button className="h-9 px-3.5" onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" />
              Create playlist
            </Button>
          </>
        }
      />

      {selected ? (
        <PlaylistDetail
          playlist={selected}
          onBack={() => setSelectedId(null)}
          onEdit={(playlist) => setEditing(playlist)}
          onDelete={(playlist) => setDeleting(playlist)}
        />
      ) : summaries.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="No playlists yet"
          description="Create your first playlist to start broadcasting a loop of videos."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" />
              Create playlist
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaries.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              onOpen={(item) => setSelectedId(item.id)}
              onEdit={(item) => setEditing(item)}
              onDelete={(item) => setDeleting(item)}
            />
          ))}
        </div>
      )}

      <PlaylistDialog open={createOpen} onOpenChange={setCreateOpen} />
      <PlaylistDialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        playlist={editing}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this playlist?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span> will be removed. The videos stay in
            the library, and any schedule pointing to this playlist will need a new playlist.
          </>
        }
        confirmLabel="Delete playlist"
        onConfirm={() => {
          if (!deleting) return
          const id = deleting.id
          if (selectedId === id) setSelectedId(null)
          setDeleting(null)
          void deletePlaylist(id)
        }}
      />
    </div>
  )
}
