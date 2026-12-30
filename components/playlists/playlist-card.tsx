'use client'

import Image from 'next/image'
import { Ellipsis, Pencil, PlayCircle, Repeat, Trash2 } from 'lucide-react'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDate, formatHoursMinutes } from '@/lib/format'
import type { Playlist, PlaylistSummary } from '@/types/studio'

interface PlaylistCardProps {
  playlist: PlaylistSummary
  onOpen: (playlist: Playlist) => void
  onEdit: (playlist: Playlist) => void
  onDelete: (playlist: Playlist) => void
}

export function PlaylistCard({ playlist, onOpen, onEdit, onDelete }: PlaylistCardProps) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-colors hover:border-foreground/20">
      <button
        type="button"
        onClick={() => onOpen(playlist)}
        className="relative aspect-video w-full overflow-hidden bg-muted text-left focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
        aria-label={`Open playlist ${playlist.name}`}
      >
        <Image
          src={playlist.thumbnail}
          alt=""
          fill
          sizes="(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-background/85 px-1.5 py-0.5 text-[11px] font-medium text-foreground">
          {playlist.videoCount} videos
        </span>
        {playlist.loop ? (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-background/85 px-1.5 py-0.5 text-[11px] font-medium text-foreground">
            <Repeat className="size-3" aria-hidden="true" />
            Loop
          </span>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpen(playlist)}
            className="min-w-0 text-left focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <h3 className="truncate text-sm font-medium text-foreground">{playlist.name}</h3>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{playlist.description}</p>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${playlist.name}`} />}
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onOpen(playlist)}>
                <PlayCircle />
                Open playlist
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(playlist)}>
                <Pencil />
                Edit playlist
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => onDelete(playlist)}>
                <Trash2 />
                Delete playlist
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs text-muted-foreground">
          <span className="tabular">{formatHoursMinutes(playlist.totalDurationSeconds)} total</span>
          <span>Updated {formatDate(playlist.updatedAt)}</span>
        </div>
      </div>
    </Card>
  )
}

export function PlaylistLoopBadge({ loop }: { loop: boolean }) {
  return (
    <StatusBadge tone={loop ? 'success' : 'neutral'} dot>
      Loop {loop ? 'on' : 'off'}
    </StatusBadge>
  )
}
