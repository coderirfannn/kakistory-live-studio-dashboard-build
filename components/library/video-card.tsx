'use client'

import Image from 'next/image'
import { FileVideo, Loader2 } from 'lucide-react'

import { VideoActionsMenu } from '@/components/library/video-actions-menu'
import { StatusBadge } from '@/components/status-badge'
import { Card } from '@/components/ui/card'
import { formatClock, formatDate, formatFileSize } from '@/lib/format'
import type { Tone } from '@/lib/stream-meta'
import type { Video, VideoStatusCode } from '@/types/studio'

export const VIDEO_STATUS_META: Record<VideoStatusCode, { label: string; tone: Tone }> = {
  ready: { label: 'Ready', tone: 'success' },
  processing: { label: 'Processing', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
}

interface VideoActionProps {
  video: Video
  onPreview: (video: Video) => void
  onEdit: (video: Video) => void
  onDelete: (video: Video) => void
}

function VideoThumbnail({ video, sizes }: { video: Video; sizes: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-muted">
      <Image src={video.thumbnail} alt="" fill sizes={sizes} className="object-cover" />
      {video.status === 'processing' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/75 text-xs text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          Processing video…
        </div>
      ) : null}
      <span className="tabular absolute bottom-1.5 right-1.5 rounded bg-background/90 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
        {formatClock(video.durationSeconds)}
      </span>
    </div>
  )
}

export function VideoCard({ video, onPreview, onEdit, onDelete }: VideoActionProps) {
  const statusMeta = VIDEO_STATUS_META[video.status]

  return (
    <Card className="flex flex-col overflow-hidden">
      <VideoThumbnail video={video} sizes="(min-width: 1280px) 320px, (min-width: 640px) 50vw, 100vw" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-sm leading-snug font-medium text-foreground">{video.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{video.category}</p>
          </div>
          <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Resolution</dt>
            <dd className="tabular text-foreground">{video.resolution}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">File size</dt>
            <dd className="tabular text-foreground">{formatFileSize(video.fileSizeMb)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-2.5">
          <span className="text-xs text-muted-foreground">Uploaded {formatDate(video.uploadedAt)}</span>
          <VideoActionsMenu video={video} onPreview={onPreview} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
    </Card>
  )
}

export function VideoRow({ video, onPreview, onEdit, onDelete }: VideoActionProps) {
  const statusMeta = VIDEO_STATUS_META[video.status]

  return (
    <li className="flex items-center gap-4 px-4 py-3">
      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
        <Image src={video.thumbnail} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{video.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span>{video.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular">{video.resolution}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular">{formatFileSize(video.fileSizeMb)}</span>
          <span aria-hidden="true">·</span>
          <span>
            <FileVideo className="mr-1 inline size-3" aria-hidden="true" />
            {formatClock(video.durationSeconds)}
          </span>
          <span aria-hidden="true">·</span>
          <span>Uploaded {formatDate(video.uploadedAt)}</span>
        </p>
      </div>
      <StatusBadge tone={statusMeta.tone} className="hidden sm:inline-flex">
        {statusMeta.label}
      </StatusBadge>
      <VideoActionsMenu video={video} onPreview={onPreview} onEdit={onEdit} onDelete={onDelete} />
    </li>
  )
}
