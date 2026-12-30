'use client'

import * as React from 'react'
import Image from 'next/image'
import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  GripVertical,
  ListVideo,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react'

import { EmptyState } from '@/components/empty-state'
import { AddVideoDialog } from '@/components/playlists/add-video-dialog'
import { PlaylistLoopBadge } from '@/components/playlists/playlist-card'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { formatClock, formatDate, formatDurationLong, formatHoursMinutes } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Playlist, PlaylistSummary, Video } from '@/types/studio'

interface PlaylistDetailProps {
  playlist: PlaylistSummary
  onBack: () => void
  onEdit: (playlist: Playlist) => void
  onDelete: (playlist: Playlist) => void
}

export function PlaylistDetail({ playlist, onBack, onEdit, onDelete }: PlaylistDetailProps) {
  const { videos, reorderPlaylist, removeVideoFromPlaylist, updatePlaylist } = useStudioData()
  const [addOpen, setAddOpen] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null)

  const items = playlist.videoIds
    .map((id) => videos.find((video) => video.id === id))
    .filter((video): video is Video => Boolean(video))

  const longest = items.reduce<Video | null>(
    (current, video) => (!current || video.durationSeconds > current.durationSeconds ? video : current),
    null,
  )

  const handleDrop = (targetIndex: number) => {
    if (draggingIndex !== null && draggingIndex !== targetIndex) {
      reorderPlaylist(playlist.id, draggingIndex, targetIndex)
    }
    setDraggingIndex(null)
    setDragOverIndex(null)
  }

  const move = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= items.length) return
    reorderPlaylist(playlist.id, fromIndex, toIndex)
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={onBack}>
        <ChevronLeft aria-hidden="true" />
        All playlists
      </Button>

      <Card>
        <CardContent className="flex flex-col gap-5 p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PlaylistLoopBadge loop={playlist.loop} />
              <span className="text-xs text-muted-foreground">Updated {formatDate(playlist.updatedAt)}</span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-balance text-foreground">{playlist.name}</h2>
            <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
              {playlist.description || 'No description yet.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" className="h-9" onClick={() => setPreviewOpen(true)}>
              <PlayCircle aria-hidden="true" />
              Preview playlist
            </Button>
            <Button className="h-9" onClick={() => setAddOpen(true)}>
              <Plus aria-hidden="true" />
              Add video
            </Button>
            <Button variant="ghost" size="icon" aria-label="Edit playlist" onClick={() => onEdit(playlist)}>
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete playlist"
              className="text-primary hover:bg-primary/10 hover:text-primary"
              onClick={() => onDelete(playlist)}
            >
              <Trash2 />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Videos</CardTitle>
            <span className="text-xs text-muted-foreground">
              {items.length > 1 ? 'Drag to reorder, or use the arrow buttons' : 'Add videos to build the queue'}
            </span>
          </CardHeader>

          {items.length === 0 ? (
            <div className="p-5 pt-0">
              <EmptyState
                icon={ListVideo}
                title="This playlist is empty"
                description="Add videos from the library to start building the queue."
                action={
                  <Button onClick={() => setAddOpen(true)}>
                    <Plus aria-hidden="true" />
                    Add video
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {items.map((video, index) => (
                <li
                  key={video.id}
                  draggable
                  onDragStart={(event) => {
                    setDraggingIndex(index)
                    event.dataTransfer.effectAllowed = 'move'
                    event.dataTransfer.setData('text/plain', String(index))
                  }}
                  onDragOver={(event) => {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                    if (dragOverIndex !== index) setDragOverIndex(index)
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === index) setDragOverIndex(null)
                  }}
                  onDrop={(event) => {
                    event.preventDefault()
                    handleDrop(index)
                  }}
                  onDragEnd={() => {
                    setDraggingIndex(null)
                    setDragOverIndex(null)
                  }}
                  className={cn(
                    'flex items-center gap-3 bg-card px-4 py-3 transition-colors',
                    draggingIndex === index && 'opacity-50',
                    dragOverIndex === index && draggingIndex !== index && 'bg-primary/5 ring-1 ring-inset ring-primary/40',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="cursor-grab text-muted-foreground/70 active:cursor-grabbing"
                  >
                    <GripVertical className="size-4" />
                  </span>
                  <span className="tabular w-4 shrink-0 text-right font-mono text-xs text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                    <Image src={video.thumbnail} alt="" fill sizes="80px" className="object-cover" />
                    <span className="tabular absolute right-1 bottom-1 rounded bg-background/90 px-1 font-mono text-[10px] text-foreground">
                      {formatClock(video.durationSeconds)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{video.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {video.category} · {video.resolution}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${video.title} up`}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ChevronUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${video.title} down`}
                      disabled={index === items.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ChevronDown />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${video.title} from playlist`}
                      className="hover:bg-primary/10 hover:text-primary"
                      onClick={() => void removeVideoFromPlaylist(playlist.id, video.id)}
                    >
                      <X />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Playlist summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-1">
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Videos</dt>
                  <dd className="tabular font-medium text-foreground">{items.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Total duration</dt>
                  <dd className="tabular font-medium text-foreground">
                    {formatHoursMinutes(playlist.totalDurationSeconds)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Longest video</dt>
                  <dd className="tabular min-w-0 truncate font-medium text-foreground">
                    {longest ? formatDurationLong(longest.durationSeconds) : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="font-medium text-foreground">{formatDate(playlist.updatedAt)}</dd>
                </div>
              </dl>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <div>
                  <Label htmlFor="detail-loop">Loop playlist</Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {playlist.loop ? 'Restarts after the last video.' : 'Stops after the last video.'}
                  </p>
                </div>
                <Switch
                  id="detail-loop"
                  checked={playlist.loop}
                  onCheckedChange={(checked) => void updatePlaylist(playlist.id, { loop: checked })}
                />
              </div>
            </CardContent>
          </Card>

          {longest ? (
            <Card className="overflow-hidden">
              <div className="relative aspect-video">
                <Image src={longest.thumbnail} alt="" fill sizes="280px" className="object-cover" />
              </div>
              <CardContent className="space-y-1 p-4">
                <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Longest video</p>
                <p className="text-sm font-medium text-foreground">{longest.title}</p>
                <p className="tabular text-xs text-muted-foreground">
                  {formatClock(longest.durationSeconds)} · {longest.category}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>

      <AddVideoDialog playlist={addOpen ? playlist : null} onOpenChange={setAddOpen} />

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{playlist.name}</DialogTitle>
            <DialogDescription>
              Queue preview in loop order. Playback begins when a broadcast runs this playlist.
            </DialogDescription>
          </DialogHeader>
          {items.length === 0 ? (
            <EmptyState icon={ListVideo} title="Nothing to preview" description="Add videos to this playlist first." />
          ) : (
            <ol className="scrollbar-thin max-h-80 space-y-1 overflow-y-auto pr-1">
              {items.map((video, index) => (
                <li key={video.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 odd:bg-secondary/30">
                  <span className="tabular w-5 font-mono text-xs text-muted-foreground">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">{video.title}</span>
                  <span className="tabular shrink-0 font-mono text-xs text-muted-foreground">
                    {formatClock(video.durationSeconds)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <DialogFooter className="-mx-4 -mb-4">
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Close preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
