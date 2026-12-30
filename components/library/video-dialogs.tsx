'use client'

import * as React from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { SelectField } from '@/components/select-field'
import { StatusBadge } from '@/components/status-badge'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { VIDEO_STATUS_META } from '@/components/library/video-card'
import { formatClock, formatDate, formatFileSize, formatNumber } from '@/lib/format'
import type { Video, VideoCategory } from '@/types/studio'

export const VIDEO_CATEGORIES: VideoCategory[] = ['Stories', 'Suspense', 'Folklore', 'Relaxing', 'Kids']

const CATEGORY_OPTIONS = VIDEO_CATEGORIES.map((category) => ({ value: category, label: category }))

/* ------------------------------ Preview ------------------------------ */

interface VideoPreviewDialogProps {
  video: Video | null
  onOpenChange: (open: boolean) => void
}

export function VideoPreviewDialog({ video, onOpenChange }: VideoPreviewDialogProps) {
  return (
    <Dialog open={Boolean(video)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        {video ? (
          <>
            <DialogHeader>
              <DialogTitle>{video.title}</DialogTitle>
              <DialogDescription>
                {video.category} · {formatDate(video.uploadedAt)}
              </DialogDescription>
            </DialogHeader>
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              {video.videoUrl ? (
                <video
                  src={video.videoUrl}
                  poster={video.thumbnail}
                  controls
                  playsInline
                  className="size-full object-contain bg-black"
                />
              ) : (
                <>
                  <Image src={video.thumbnail} alt={`Thumbnail for ${video.title}`} fill sizes="600px" className="object-cover" />
                  <span className="tabular absolute right-2 bottom-2 rounded bg-background/90 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                    {formatClock(video.durationSeconds)}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-pretty text-muted-foreground">{video.description}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-border p-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Duration</dt>
                <dd className="tabular text-foreground">{formatClock(video.durationSeconds)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Resolution</dt>
                <dd className="tabular text-foreground">{video.resolution}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">File size</dt>
                <dd className="tabular text-foreground">{formatFileSize(video.fileSizeMb)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Views</dt>
                <dd className="tabular text-foreground">{formatNumber(video.views)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge tone={VIDEO_STATUS_META[video.status].tone}>
                    {VIDEO_STATUS_META[video.status].label}
                  </StatusBadge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Video ID</dt>
                <dd className="font-mono text-xs text-foreground">{video.id}</dd>
              </div>
            </dl>
            <DialogFooter className="-mx-4 -mb-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close preview
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

/* --------------------------- Edit metadata --------------------------- */

const editSchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters').max(120, 'Keep the title under 120 characters'),
  description: z.string().trim().max(2000, 'Descriptions are limited to 2000 characters'),
  category: z.enum(['Stories', 'Suspense', 'Folklore', 'Relaxing', 'Kids']),
})

type EditFormValues = z.infer<typeof editSchema>

interface VideoEditDialogProps {
  video: Video | null
  onOpenChange: (open: boolean) => void
}

export function VideoEditDialog({ video, onOpenChange }: VideoEditDialogProps) {
  const { updateVideo } = useStudioData()
  const [saving, setSaving] = React.useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { title: '', description: '', category: 'Stories' },
  })

  React.useEffect(() => {
    if (video) {
      reset({ title: video.title, description: video.description, category: video.category })
      setSaving(false)
    }
  }, [video, reset])

  const category = watch('category')

  const onSubmit = async (values: EditFormValues) => {
    if (!video) return
    setSaving(true)
    try {
      await updateVideo(video.id, {
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
      })
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={Boolean(video)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit metadata</DialogTitle>
          <DialogDescription>Update how this video appears in the library and in playlists.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="edit-video-title">Title</Label>
            <Input id="edit-video-title" aria-invalid={Boolean(errors.title)} {...register('title')} />
            {errors.title ? <p className="text-xs text-primary">{errors.title.message}</p> : null}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="edit-video-category">Category</Label>
            <SelectField
              id="edit-video-category"
              value={category}
              onChange={(value) => setValue('category', value as VideoCategory, { shouldValidate: true })}
              options={CATEGORY_OPTIONS}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="edit-video-description">Description</Label>
            <Textarea id="edit-video-description" rows={4} aria-invalid={Boolean(errors.description)} {...register('description')} />
            {errors.description ? <p className="text-xs text-primary">{errors.description.message}</p> : null}
          </div>
          <DialogFooter className="-mx-4 -mb-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              Save metadata
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
