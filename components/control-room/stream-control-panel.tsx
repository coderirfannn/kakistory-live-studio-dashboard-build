'use client'

import * as React from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { CirclePlay, ImagePlus, Loader2, Pause, Play, Square } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { SelectField } from '@/components/select-field'
import { useStream, useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { MODE_LABELS, QUALITY_PRESETS, STREAM_QUALITIES } from '@/lib/stream-meta'
import type { StreamConfig, StreamQuality } from '@/types/studio'

const streamSchema = z.object({
  playlistId: z.string().min(1, 'Select a playlist for this broadcast'),
  title: z
    .string()
    .trim()
    .min(3, 'Stream title needs at least 3 characters')
    .max(100, 'YouTube titles are limited to 100 characters'),
  description: z.string().trim().max(5000, 'Descriptions are limited to 5000 characters'),
  quality: z.enum(['720p30', '1080p60', '1440p60']),
  loop: z.boolean(),
  thumbnail: z.string().min(1, 'Choose a thumbnail for the stream'),
})

type StreamFormValues = z.infer<typeof streamSchema>

const QUALITY_OPTIONS = STREAM_QUALITIES.map((quality) => ({
  value: quality,
  label: QUALITY_PRESETS[quality].label,
}))

export function StreamControlPanel() {
  const { runtime, pendingAction, startStream, stopStream, pauseStream, resumeStream, updateStreamConfig } =
    useStream()
  const { playlists, appendLogs } = useStudioData()
  const { status, config } = runtime
  const onAir = status === 'live' || status === 'paused'
  const busy = pendingAction !== null

  const [confirm, setConfirm] = React.useState<'start' | 'stop' | null>(null)
  const pendingConfig = React.useRef<StreamConfig | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StreamFormValues>({
    resolver: zodResolver(streamSchema),
    defaultValues: {
      playlistId: config.playlistId,
      title: config.title,
      description: config.description,
      quality: config.quality,
      loop: config.loop,
      thumbnail: config.thumbnail,
    },
  })

  // Keep the form in sync when the runtime config is replaced (e.g. stream started with new values).
  React.useEffect(() => {
    const fallbackPlaylistId = config.playlistId || playlists[0]?.id || ''
    reset({
      playlistId: fallbackPlaylistId,
      title: config.title,
      description: config.description,
      quality: config.quality,
      loop: config.loop,
      thumbnail: config.thumbnail,
    })
  }, [config.playlistId, config.title, config.description, config.quality, config.loop, config.thumbnail, playlists, reset])

  const playlistId = watch('playlistId')
  const quality = watch('quality')
  const loop = watch('loop')
  const thumbnail = watch('thumbnail')

  const toConfig = (values: StreamFormValues): StreamConfig => ({
    mode: runtime.config.mode,
    playlistId: values.playlistId,
    title: values.title.trim(),
    description: values.description.trim(),
    quality: values.quality,
    loop: values.loop,
    thumbnail: values.thumbnail,
  })

  const requestStart = handleSubmit(
    (values) => {
      pendingConfig.current = toConfig(values)
      updateStreamConfig(pendingConfig.current)
      setConfirm('start')
    },
    () => toast.error('Check the highlighted fields before going live'),
  )

  const handleThumbnailFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Thumbnail must be an image file')
      event.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Thumbnail must be 2 MB or smaller')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue('thumbnail', reader.result, { shouldValidate: true })
        toast.success('Thumbnail selected', { description: `${file.name} will be used the next time you go live.` })
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  return (
    <>
      <Card className="flex flex-col">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Broadcast configuration</CardTitle>
            <span className="text-xs text-muted-foreground">{MODE_LABELS[config.mode]}</span>
          </div>
          <CardDescription>
            {onAir
              ? 'These settings are running now. Stop the broadcast to make changes.'
              : 'These values are sent to the worker when you go live.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col">
          <form onSubmit={requestStart} noValidate className="flex flex-1 flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="stream-playlist">Playlist</Label>
                <SelectField
                  id="stream-playlist"
                  value={playlistId}
                  onChange={(value) => setValue('playlistId', value, { shouldValidate: true })}
                  options={playlists.map((playlist) => ({
                    value: playlist.id,
                    label: `${playlist.name} · ${playlist.videoIds.length} videos`,
                  }))}
                  placeholder="Select a playlist"
                  disabled={onAir}
                  aria-invalid={Boolean(errors.playlistId)}
                />
                {errors.playlistId ? <p className="text-xs text-primary">{errors.playlistId.message}</p> : null}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="stream-quality">Video quality</Label>
                <SelectField
                  id="stream-quality"
                  value={quality}
                  onChange={(value) => setValue('quality', value as StreamQuality, { shouldValidate: true })}
                  options={QUALITY_OPTIONS}
                  disabled={onAir}
                />
                <p className="text-xs text-muted-foreground">
                  {QUALITY_PRESETS[quality].resolution} · {QUALITY_PRESETS[quality].bitrateKbps.toLocaleString('en-IN')}{' '}
                  kbps video
                </p>
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="stream-title">Stream title</Label>
              <Input
                id="stream-title"
                placeholder="KakiStory Midnight Stories — 24/7 LIVE"
                disabled={onAir}
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
              />
              {errors.title ? <p className="text-xs text-primary">{errors.title.message}</p> : null}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="stream-description">Stream description</Label>
              <Textarea
                id="stream-description"
                rows={3}
                placeholder="Tell viewers what this broadcast is about."
                disabled={onAir}
                aria-invalid={Boolean(errors.description)}
                {...register('description')}
              />
              {errors.description ? <p className="text-xs text-primary">{errors.description.message}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
              <div className="grid gap-1.5">
                <Label htmlFor="stream-thumbnail">Thumbnail</Label>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-2.5">
                  <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt="Selected stream thumbnail"
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={onAir}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus aria-hidden="true" />
                      Upload thumbnail
                    </Button>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      PNG or JPG, up to 2 MB. Stored in stream configuration.
                    </p>
                    <input
                      ref={fileInputRef}
                      id="stream-thumbnail"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      tabIndex={-1}
                      aria-hidden="true"
                      className="sr-only"
                      onChange={handleThumbnailFile}
                    />
                  </div>
                </div>
                {errors.thumbnail ? <p className="text-xs text-primary">{errors.thumbnail.message}</p> : null}
              </div>

              <div className="grid content-start gap-1.5">
                <Label htmlFor="stream-loop">Playlist loop</Label>
                <div className="flex h-[62px] items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 px-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{loop ? 'Loop enabled' : 'Loop disabled'}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {loop ? 'Restarts after the last video.' : 'Stops after the last video.'}
                    </p>
                  </div>
                  <Switch
                    id="stream-loop"
                    checked={loop}
                    disabled={onAir}
                    onCheckedChange={(checked) => setValue('loop', checked)}
                    aria-label="Enable playlist loop"
                  />
                </div>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <Button type="submit" disabled={onAir || busy} className="h-9 px-4 font-semibold">
                {pendingAction === 'start' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CirclePlay aria-hidden="true" />}
                Start live
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-9 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                disabled={!onAir || busy}
                onClick={() => setConfirm('stop')}
              >
                {pendingAction === 'stop' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Square aria-hidden="true" />}
                Stop live
              </Button>
              <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
              <Button
                type="button"
                variant="outline"
                className="h-9"
                disabled={status !== 'live' || busy}
                onClick={() => void pauseStream()}
              >
                <Pause aria-hidden="true" />
                Pause playback
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-9"
                disabled={status !== 'paused' || busy}
                onClick={() => void resumeStream()}
              >
                <Play aria-hidden="true" />
                Resume playback
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirm === 'start'}
        onOpenChange={(open) => setConfirm(open ? 'start' : null)}
        title="Start the live broadcast?"
        description={
          <div className="space-y-2">
            <p>
              Starting the broadcast will persist the live session in Supabase Postgres and start the broadcast timer.
            </p>
            <p>The log panel will record each broadcast step.</p>
          </div>
        }
        confirmLabel="Start live broadcast"
        cancelLabel="Cancel"
        tone="default"
        onConfirm={() => {
          const next = pendingConfig.current
          setConfirm(null)
          void startStream(next ?? undefined)
        }}
      />

      <ConfirmDialog
        open={confirm === 'stop'}
        onOpenChange={(open) => setConfirm(open ? 'stop' : null)}
        title="Stop the live broadcast?"
        description="Playback stops immediately and the current session ends. This cannot be undone — you would need to start a new broadcast."
        confirmLabel="Stop broadcast"
        cancelLabel="Keep streaming"
        onConfirm={() => {
          setConfirm(null)
          appendLogs([
            { time: new Date().toTimeString().slice(0, 8), level: 'warn', message: 'Operator confirmed STOP LIVE.' },
          ])
          void stopStream()
        }}
      />
    </>
  )
}
