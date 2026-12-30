'use client'

import * as React from 'react'
import Image from 'next/image'
import { Search } from 'lucide-react'

import { EmptyState } from '@/components/empty-state'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { formatClock } from '@/lib/format'
import type { Playlist } from '@/types/studio'

interface AddVideoDialogProps {
  playlist: Playlist | null
  onOpenChange: (open: boolean) => void
}

export function AddVideoDialog({ playlist, onOpenChange }: AddVideoDialogProps) {
  const { videos, addVideoToPlaylist } = useStudioData()
  const [query, setQuery] = React.useState('')

  React.useEffect(() => {
    if (playlist) setQuery('')
  }, [playlist])

  const needle = query.trim().toLowerCase()
  const candidates = videos.filter((video) => video.title.toLowerCase().includes(needle))

  return (
    <Dialog open={Boolean(playlist)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add video to playlist</DialogTitle>
          <DialogDescription>
            {playlist ? `Choose a video to append to "${playlist.name}".` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the library"
            aria-label="Search the library"
            className="h-9 pl-8"
          />
        </div>

        {candidates.length === 0 ? (
          <EmptyState icon={Search} title="No videos found" description="Try a different search term." />
        ) : (
          <ul className="scrollbar-thin -mx-1 max-h-80 space-y-1 overflow-y-auto px-1">
            {candidates.map((video) => {
              const inPlaylist = playlist?.videoIds.includes(video.id) ?? false
              const unavailable = video.status !== 'ready'
              return (
                <li
                  key={video.id}
                  className="flex items-center gap-3 rounded-lg border border-border px-2.5 py-2"
                >
                  <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded border border-border bg-muted">
                    <Image src={video.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{video.title}</p>
                    <p className="tabular text-xs text-muted-foreground">
                      {formatClock(video.durationSeconds)} · {video.category}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={inPlaylist ? 'ghost' : 'outline'}
                    disabled={inPlaylist || unavailable || !playlist}
                    onClick={() => {
                      if (playlist) void addVideoToPlaylist(playlist.id, video.id)
                    }}
                  >
                    {inPlaylist ? 'Added' : unavailable ? 'Processing' : 'Add'}
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}
