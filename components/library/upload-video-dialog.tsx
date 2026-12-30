'use client'

import * as React from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { CloudUpload, FileVideo, Loader2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { SelectField } from '@/components/select-field'
import { ThumbnailField } from '@/components/thumbnail-field'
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
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { VIDEO_CATEGORIES } from '@/components/library/video-dialogs'
import { formatFileSize } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { VideoCategory } from '@/types/studio'

const uploadSchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters').max(120, 'Keep the title under 120 characters'),
  description: z.string().trim().max(2000, 'Descriptions are limited to 2000 characters'),
  category: z.enum(['Stories', 'Suspense', 'Folklore', 'Relaxing', 'Kids']),
  thumbnail: z.string().min(1, 'Pick a thumbnail'),
})

type UploadFormValues = z.infer<typeof uploadSchema>

const CATEGORY_OPTIONS = VIDEO_CATEGORIES.map((category) => ({ value: category, label: category }))

interface UploadVideoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UploadVideoDialog({ open, onOpenChange }: UploadVideoDialogProps) {
  const { uploadVideo } = useStudioData()
  const [file, setFile] = React.useState<File | null>(null)
  const [dragActive, setDragActive] = React.useState(false)
  const [progress, setProgress] = React.useState<number | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const progressTimer = React.useRef<ReturnType<typeof setInterval> | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { title: '', description: '', category: 'Stories', thumbnail: '/placeholder.svg' },
  })

  const category = watch('category')
  const thumbnail = watch('thumbnail')

  React.useEffect(() => {
    return () => {
      if (progressTimer.current) clearInterval(progressTimer.current)
    }
  }, [])

  React.useEffect(() => {
    if (open) {
      reset({ title: '', description: '', category: 'Stories', thumbnail: '/placeholder.svg' })
      setFile(null)
      setProgress(null)
      setUploading(false)
      setDragActive(false)
    }
  }, [open, reset])

  const acceptFile = (candidate: File | undefined) => {
    if (!candidate) return
    if (!candidate.type.startsWith('video/')) {
      toast.error('Choose a video file', { description: 'MP4, MOV or WEBM files are supported.' })
      return
    }
    setFile(candidate)
    const currentTitle = watch('title')
    if (!currentTitle.trim()) {
      setValue('title', candidate.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), { shouldValidate: true })
    }
  }

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    if (uploading) return
    acceptFile(event.dataTransfer.files?.[0])
  }

  const onSubmit = async (values: UploadFormValues) => {
    if (!file) {
      toast.error('Select a video file to upload')
      return
    }
    if (uploading) return

    setUploading(true)
    setProgress(2)

    let videoUrl: string | undefined
    try {
      const signRes = await fetch('/api/videos/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type }),
      })
      const signData = (await signRes.json()) as { signedUrl?: string; publicUrl?: string; error?: string }
      if (!signRes.ok || !signData.signedUrl || !signData.publicUrl) {
        toast.error('Storage upload not configured', {
          description: signData.error ?? 'Add SUPABASE_SERVICE_ROLE_KEY to enable video uploads.',
        })
        setUploading(false)
        setProgress(0)
        return
      }

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('PUT', signData.signedUrl!)
        xhr.setRequestHeader('Content-Type', file.type || 'video/mp4')
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.max(5, Math.round((ev.loaded / ev.total) * 100)))
          }
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setProgress(100)
            resolve()
          } else if (xhr.status === 413) {
            reject(new Error('File exceeds Supabase Storage 50 MB Free tier limit. Use a smaller file or upgrade Supabase Storage limit.'))
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`))
          }
        }
        xhr.onerror = () => reject(new Error('Network error during upload'))
        xhr.send(file)
      })

      videoUrl = signData.publicUrl
    } catch (err) {
      toast.error('Video upload failed', {
        description: err instanceof Error ? err.message : 'Could not upload file to Supabase Storage.',
      })
      setUploading(false)
      setProgress(0)
      return
    }

    const fileSizeMb = Math.max(1, Math.round(file.size / (1024 * 1024)))
    let durationSeconds = Math.min(2400, Math.max(60, Math.round(fileSizeMb * 0.9)))
    let resolution: '1280×720' | '1920×1080' | '2560×1440' | '3840×2160' = '1920×1080'

    try {
      const meta = await new Promise<{ duration: number; width: number; height: number }>((resolve) => {
        const videoEl = document.createElement('video')
        videoEl.preload = 'metadata'
        const objUrl = URL.createObjectURL(file)
        videoEl.onloadedmetadata = () => {
          URL.revokeObjectURL(objUrl)
          resolve({
            duration: Number.isFinite(videoEl.duration) ? Math.round(videoEl.duration) : durationSeconds,
            width: videoEl.videoWidth,
            height: videoEl.videoHeight,
          })
        }
        videoEl.onerror = () => {
          URL.revokeObjectURL(objUrl)
          resolve({ duration: durationSeconds, width: 1920, height: 1080 })
        }
        videoEl.src = objUrl
      })
      if (meta.duration > 0) durationSeconds = meta.duration
      if (meta.height >= 2160) resolution = '3840×2160'
      else if (meta.height >= 1440) resolution = '2560×1440'
      else if (meta.height >= 1080) resolution = '1920×1080'
      else if (meta.height > 0) resolution = '1280×720'
    } catch {
      // keep fallback metadata
    }

    try {
      await uploadVideo({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        thumbnail: values.thumbnail,
        durationSeconds,
        resolution,
        fileSizeMb,
        videoUrl,
      })
      onOpenChange(false)
    } catch {
      setUploading(false)
      setProgress(null)
      toast.error('Upload failed', { description: 'The video could not be queued for processing.' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (!uploading ? onOpenChange(next) : undefined)}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload video</DialogTitle>
          <DialogDescription>
            Add a source video to the library and save its metadata to Supabase.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit, () => toast.error('Check the highlighted fields before uploading'))}
          noValidate
          className="grid gap-4"
        >
          <div className="grid gap-1.5">
            <span className="text-sm font-medium">Video file</span>
            {file ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-card text-muted-foreground">
                  <FileVideo className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size / (1024 * 1024))} · {file.type || 'video'}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove selected file"
                  disabled={uploading}
                  onClick={() => setFile(null)}
                >
                  <X />
                </Button>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={onDrop}
                className={cn(
                  'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center transition-colors',
                  dragActive ? 'border-primary bg-primary/5' : 'border-border bg-secondary/20',
                )}
              >
                <span className="grid size-10 place-items-center rounded-lg border border-border bg-card text-muted-foreground">
                  <CloudUpload className="size-5" aria-hidden="true" />
                </span>
                <p className="text-sm text-foreground">
                  Drag and drop a video here, or{' '}
                  <button
                    type="button"
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    choose a file
                  </button>
                </p>
                <p className="text-xs text-muted-foreground">MP4, MOV or WEBM</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                  onChange={(event) => {
                    acceptFile(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
              </div>
            )}
          </div>

          {progress !== null ? (
            <div className="space-y-1.5" aria-live="polite">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {progress >= 100 ? 'Transfer complete — saving to library…' : 'Uploading…'}
                </span>
                <span className="tabular font-mono text-foreground">{Math.min(100, progress)}%</span>
              </div>
              <Progress value={Math.min(100, progress)} aria-label="Upload progress" />
            </div>
          ) : null}

          <div className="grid gap-1.5">
            <Label htmlFor="upload-title">Video title</Label>
            <Input id="upload-title" disabled={uploading} aria-invalid={Boolean(errors.title)} {...register('title')} />
            {errors.title ? <p className="text-xs text-primary">{errors.title.message}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="upload-category">Category</Label>
            <SelectField
              id="upload-category"
              value={category}
              onChange={(value) => setValue('category', value as VideoCategory, { shouldValidate: true })}
              options={CATEGORY_OPTIONS}
              disabled={uploading}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="upload-description">Description</Label>
            <Textarea
              id="upload-description"
              rows={3}
              disabled={uploading}
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description ? <p className="text-xs text-primary">{errors.description.message}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <ThumbnailField
              id="upload-thumbnail"
              value={thumbnail}
              onChange={(value) => setValue('thumbnail', value, { shouldValidate: true })}
              disabled={uploading}
            />
            <p className="text-[11px] text-muted-foreground">
              Duration and resolution are detected automatically.
            </p>
          </div>

          <DialogFooter className="-mx-4 -mb-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading}>
              {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CloudUpload aria-hidden="true" />}
              {uploading ? 'Uploading…' : 'Upload video'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
