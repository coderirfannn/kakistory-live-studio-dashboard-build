'use client'

import * as React from 'react'
import { Clapperboard, LayoutGrid, List, Search, Upload, X } from 'lucide-react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { DemoBadge } from '@/components/demo-badge'
import { EmptyState } from '@/components/empty-state'
import { UploadVideoDialog } from '@/components/library/upload-video-dialog'
import { VideoCard, VideoRow } from '@/components/library/video-card'
import { VideoEditDialog, VideoPreviewDialog, VIDEO_CATEGORIES } from '@/components/library/video-dialogs'
import { PageHeader } from '@/components/page-header'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { Video, VideoCategory } from '@/types/studio'

type CategoryFilter = 'All' | VideoCategory
type ViewMode = 'grid' | 'list'

export function VideoLibraryView() {
  const { videos, deleteVideo } = useStudioData()
  const [query, setQuery] = React.useState('')
  const [category, setCategory] = React.useState<CategoryFilter>('All')
  const [view, setView] = React.useState<ViewMode>('grid')
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [previewing, setPreviewing] = React.useState<Video | null>(null)
  const [editing, setEditing] = React.useState<Video | null>(null)
  const [deleting, setDeleting] = React.useState<Video | null>(null)

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    return videos.filter((video) => {
      const matchesCategory = category === 'All' || video.category === category
      const matchesQuery =
        needle.length === 0 ||
        video.title.toLowerCase().includes(needle) ||
        video.description.toLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })
  }, [videos, query, category])

  const hasFilters = query.trim().length > 0 || category !== 'All'

  const resetFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Video Library"
        description="Source videos that the 24/7 loop and scheduled broadcasts can play."
        actions={
          <>
            <DemoBadge />
            <Button className="h-9 px-3.5" onClick={() => setUploadOpen(true)}>
              <Upload aria-hidden="true" />
              Upload video
            </Button>
          </>
        }
      />

      <Card className="flex flex-col gap-3 p-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search videos by title or description"
              aria-label="Search videos"
              className="h-9 pl-8"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {filtered.length} of {videos.length} videos
            </span>
            <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5" role="group" aria-label="Layout">
              <button
                type="button"
                aria-pressed={view === 'grid'}
                aria-label="Grid view"
                onClick={() => setView('grid')}
                className={cn(
                  'grid size-6 place-items-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                  view === 'grid' ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <LayoutGrid className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={view === 'list'}
                aria-label="List view"
                onClick={() => setView('list')}
                className={cn(
                  'grid size-6 place-items-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                  view === 'list' ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <List className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...VIDEO_CATEGORIES] as CategoryFilter[]).map((option) => {
            const active = category === option
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(option)}
                className={cn(
                  'h-6 rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                  active
                    ? 'border-primary/50 bg-primary/10 text-foreground'
                    : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground',
                )}
              >
                {option}
              </button>
            )
          })}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title={hasFilters ? 'No videos match your filters' : 'Your library is empty'}
          description={
            hasFilters
              ? 'Try a different search term or clear the category filter.'
              : 'Upload your first video to start building playlists and broadcasts.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                <X aria-hidden="true" />
                Clear filters
              </Button>
            ) : (
              <Button onClick={() => setUploadOpen(true)}>
                <Upload aria-hidden="true" />
                Upload video
              </Button>
            )
          }
        />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onPreview={setPreviewing}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-border">
            {filtered.map((video) => (
              <VideoRow
                key={video.id}
                video={video}
                onPreview={setPreviewing}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            ))}
          </ul>
        </Card>
      )}

      <UploadVideoDialog open={uploadOpen} onOpenChange={setUploadOpen} />
      <VideoPreviewDialog video={previewing} onOpenChange={(open) => !open && setPreviewing(null)} />
      <VideoEditDialog video={editing} onOpenChange={(open) => !open && setEditing(null)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this video?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.title}</span> will be removed from the library and
            from every playlist that contains it.
          </>
        }
        confirmLabel="Delete video"
        onConfirm={() => {
          if (deleting) void deleteVideo(deleting.id)
          setDeleting(null)
        }}
      />
    </div>
  )
}
