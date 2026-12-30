'use client'

import * as React from 'react'
import { CalendarClock, ExternalLink, Loader2, Maximize2, Scissors, Send, Sparkles, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { SelectField } from '@/components/select-field'
import { StatusBadge } from '@/components/status-badge'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { formatClock, formatDateTime } from '@/lib/format'
import type { ShortClip, ShortClipStatus } from '@/types/studio'

const STATUS_META: Record<ShortClipStatus, { label: string; tone: 'neutral' | 'info' | 'warning' | 'success' | 'danger' }> = {
  pending: { label: 'Queued', tone: 'neutral' },
  processing: { label: 'Clipping 9:16', tone: 'warning' },
  ready: { label: 'Ready', tone: 'info' },
  scheduled: { label: 'Scheduled on YT', tone: 'success' },
  published: { label: 'Published on YT', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
}

export function ShortsStudioView() {
  const { videos } = useStudioData()
  const [clips, setClips] = React.useState<ShortClip[]>([])
  const [loading, setLoading] = React.useState(true)
  const [generating, setGenerating] = React.useState(false)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [previewClip, setPreviewClip] = React.useState<ShortClip | null>(null)

  const [videoId, setVideoId] = React.useState('')
  const [mode, setMode] = React.useState<'auto' | 'manual'>('auto')
  const [clipLength, setClipLength] = React.useState('55')
  const [useGemini, setUseGemini] = React.useState(true)
  const [autoPublish, setAutoPublish] = React.useState(false)
  const [firstScheduleAt, setFirstScheduleAt] = React.useState('')
  const [intervalHours, setIntervalHours] = React.useState('12')

  const [startSec, setStartSec] = React.useState('0')
  const [endSec, setEndSec] = React.useState('45')
  const [manualTitle, setManualTitle] = React.useState('')
  const [manualDesc, setManualDesc] = React.useState('')
  const [manualScheduleAt, setManualScheduleAt] = React.useState('')

  React.useEffect(() => {
    if (!videoId && videos.length > 0) {
      setVideoId(videos[0].id)
    }
  }, [videos, videoId])

  const loadClips = React.useCallback(async () => {
    try {
      const res = await fetch('/api/shorts')
      if (res.ok) {
        const data = (await res.json()) as ShortClip[]
        setClips(data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadClips()
  }, [loadClips])

  // Poll every 4s while any clip is pending or processing
  React.useEffect(() => {
    const hasActive = clips.some((c) => c.status === 'pending' || c.status === 'processing')
    if (!hasActive) return
    const timer = setInterval(() => void loadClips(), 4000)
    return () => clearInterval(timer)
  }, [clips, loadClips])

  const selectedVideo = videos.find((v) => v.id === videoId)
  const possibleCount = selectedVideo
    ? Math.min(40, Math.max(1, Math.ceil(selectedVideo.durationSeconds / Math.max(15, Number(clipLength) || 55))))
    : 0

  const handleGenerate = async () => {
    if (!videoId) {
      toast.error('Upload or select a source video first')
      return
    }
    setGenerating(true)
    try {
      const payload =
        mode === 'auto'
          ? {
              videoId,
              mode: 'auto',
              clipLengthSeconds: Number(clipLength),
              useGemini,
              autoPublish,
              firstScheduleAt: firstScheduleAt ? new Date(firstScheduleAt).toISOString() : null,
              intervalHours: Number(intervalHours),
            }
          : {
              videoId,
              mode: 'manual',
              startSeconds: Number(startSec),
              endSeconds: Number(endSec),
              title: manualTitle,
              description: manualDesc,
              useGemini: useGemini && !manualTitle.trim(),
              autoPublish,
              firstScheduleAt: manualScheduleAt ? new Date(manualScheduleAt).toISOString() : null,
            }

      const res = await fetch('/api/shorts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await res.json()) as ShortClip[] | { error?: string }
      if (!res.ok || !Array.isArray(data)) {
        toast.error((data as { error?: string }).error ?? 'Failed to queue Shorts')
        return
      }
      setClips((prev) => [...data, ...prev])
      toast.success(`${data.length} Short clip(s) queued`, {
        description: 'Render FFmpeg worker is converting them to 9:16 vertical.',
      })
    } catch {
      toast.error('Could not generate Shorts')
    } finally {
      setGenerating(false)
    }
  }

  const handlePublish = async (clip: ShortClip, customSchedule?: string | null) => {
    setBusyId(clip.id)
    try {
      const res = await fetch(`/api/shorts/${clip.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledAt: customSchedule !== undefined ? customSchedule : clip.scheduledAt }),
      })
      const data = (await res.json()) as ShortClip | { error?: string }
      if (!res.ok || !('id' in data)) {
        toast.error((data as { error?: string }).error ?? 'YouTube upload failed')
        void loadClips()
        return
      }
      setClips((prev) => prev.map((c) => (c.id === clip.id ? data : c)))
      toast.success(data.status === 'scheduled' ? 'Short scheduled on YouTube' : 'Short published on YouTube')
    } catch {
      toast.error('YouTube upload failed')
    } finally {
      setBusyId(null)
    }
  }

  const handleUpdateSchedule = async (clip: ShortClip, scheduledAt: string) => {
    const iso = scheduledAt ? new Date(scheduledAt).toISOString() : null
    const res = await fetch(`/api/shorts/${clip.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scheduledAt: iso }),
    })
    if (res.ok) {
      const updated = (await res.json()) as ShortClip
      setClips((prev) => prev.map((c) => (c.id === clip.id ? updated : c)))
      toast.success('Schedule time updated')
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    try {
      const res = await fetch(`/api/shorts/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setClips((prev) => prev.filter((c) => c.id !== id))
        toast.success('Short clip removed')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="YouTube Shorts Studio"
        description="Auto-cut uploaded videos into 9:16 vertical Shorts with Gemini SEO/YPP titles and schedule them to YouTube."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scissors className="size-4 text-primary" />
            Generate Shorts Clips
          </CardTitle>
          <CardDescription>
            Choose a source video from your library to auto-split all possible Shorts or cut a manual range.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="shorts-source">Source video</Label>
              <SelectField
                id="shorts-source"
                value={videoId}
                onChange={setVideoId}
                placeholder="Select an uploaded video"
                options={videos.map((v) => ({
                  value: v.id,
                  label: `${v.title} (${formatClock(v.durationSeconds)})`,
                }))}
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 px-3 py-2">
              <div>
                <Label htmlFor="shorts-gemini" className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" />
                  Gemini SEO & YPP Metadata
                </Label>
                <p className="text-xs text-muted-foreground">Auto-generate policy-safe titles & descriptions.</p>
              </div>
              <Switch id="shorts-gemini" checked={useGemini} onCheckedChange={setUseGemini} />
            </div>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as 'auto' | 'manual')}>
            <TabsList>
              <TabsTrigger value="auto">Auto (All Possible Clips)</TabsTrigger>
              <TabsTrigger value="manual">Manual Clip Range</TabsTrigger>
            </TabsList>

            <TabsContent value="auto" className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="clip-len">Clip duration</Label>
                  <SelectField
                    id="clip-len"
                    value={clipLength}
                    onChange={setClipLength}
                    options={[
                      { value: '30', label: '30 seconds' },
                      { value: '45', label: '45 seconds' },
                      { value: '55', label: '55 seconds (Recommended)' },
                    ]}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="first-sched">First YouTube schedule (optional)</Label>
                  <Input
                    id="first-sched"
                    type="datetime-local"
                    value={firstScheduleAt}
                    onChange={(e) => setFirstScheduleAt(e.target.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="sched-interval">Interval between Shorts</Label>
                  <SelectField
                    id="sched-interval"
                    value={intervalHours}
                    onChange={setIntervalHours}
                    options={[
                      { value: '6', label: 'Every 6 hours' },
                      { value: '12', label: 'Every 12 hours' },
                      { value: '24', label: 'Every 24 hours (Daily)' },
                    ]}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 px-4 py-3">
                <div>
                  <Label htmlFor="auto-pub">Auto-upload & schedule to YouTube after clipping</Label>
                  <p className="text-xs text-muted-foreground">
                    {selectedVideo
                      ? `Will generate ~${possibleCount} vertical 9:16 clips from "${selectedVideo.title}".`
                      : 'Select a video to calculate clips.'}
                  </p>
                </div>
                <Switch id="auto-pub" checked={autoPublish} onCheckedChange={setAutoPublish} />
              </div>
            </TabsContent>

            <TabsContent value="manual" className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="manual-start">Start (seconds)</Label>
                  <Input id="manual-start" type="number" min={0} value={startSec} onChange={(e) => setStartSec(e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="manual-end">End (seconds, max +59s)</Label>
                  <Input id="manual-end" type="number" min={5} value={endSec} onChange={(e) => setEndSec(e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="manual-sched">Schedule date/time (optional)</Label>
                  <Input
                    id="manual-sched"
                    type="datetime-local"
                    value={manualScheduleAt}
                    onChange={(e) => setManualScheduleAt(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="manual-title">Title (leave blank for Gemini AI)</Label>
                  <Input
                    id="manual-title"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="Optional custom Shorts title"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="manual-desc">Description (leave blank for Gemini AI)</Label>
                  <Textarea
                    id="manual-desc"
                    rows={2}
                    value={manualDesc}
                    onChange={(e) => setManualDesc(e.target.value)}
                    placeholder="Optional custom description"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end">
            <Button onClick={handleGenerate} disabled={generating || !videoId}>
              {generating ? <Loader2 className="animate-spin" /> : <Scissors />}
              {generating ? 'Generating with Gemini…' : mode === 'auto' ? `Generate ${possibleCount} Shorts` : 'Create Manual Short'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generated Shorts Queue ({clips.length})</CardTitle>
          <CardDescription>Preview 9:16 clips, adjust schedules, and publish or schedule to YouTube.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading Shorts queue…</p>
          ) : clips.length === 0 ? (
            <EmptyState
              icon={Scissors}
              title="No Shorts generated yet"
              description="Select a video above and click Generate Shorts to automatically cut 9:16 vertical clips."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {clips.map((clip) => {
                const meta = STATUS_META[clip.status]
                const isBusy = busyId === clip.id
                return (
                  <div key={clip.id} className="flex flex-col justify-between gap-3 rounded-lg border border-border p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <StatusBadge tone={meta.tone} dot>
                          {meta.label}
                        </StatusBadge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatClock(clip.startSeconds)} → {formatClock(clip.endSeconds)}
                        </span>
                      </div>

                      {clip.clipUrl ? (
                        <div className="relative mx-auto h-[320px] w-[180px] overflow-hidden rounded-lg border border-border bg-black">
                          <video
                            src={`${clip.clipUrl}#t=0.5`}
                            controls
                            playsInline
                            preload="metadata"
                            className="size-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setPreviewClip(clip)}
                            aria-label="Open full preview"
                            className="absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-black/70 text-white hover:bg-black"
                          >
                            <Maximize2 className="size-3.5" />
                          </button>
                        </div>
                      ) : null}

                      <div>
                        <p className="text-sm font-medium text-foreground">{clip.title}</p>
                        <p className="mt-1 line-clamp-3 text-xs whitespace-pre-line text-muted-foreground">
                          {clip.description}
                        </p>
                      </div>

                      {clip.errorMessage ? (
                        <p className="text-xs text-primary">{clip.errorMessage}</p>
                      ) : null}

                      {clip.scheduledAt ? (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarClock className="size-3.5" />
                          {formatDateTime(clip.scheduledAt)}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2 border-t border-border pt-3">
                      {clip.status === 'ready' || clip.status === 'failed' ? (
                        <Input
                          type="datetime-local"
                          aria-label="Schedule publish time"
                          className="h-8 text-xs"
                          onChange={(e) => void handleUpdateSchedule(clip, e.target.value)}
                        />
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2">
                        {clip.status === 'ready' || clip.status === 'failed' ? (
                          <>
                            {clip.scheduledAt ? (
                              <Button size="sm" disabled={isBusy} onClick={() => void handlePublish(clip)}>
                                {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <CalendarClock className="size-3.5" />}
                                Schedule YT
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              variant={clip.scheduledAt ? 'outline' : 'default'}
                              disabled={isBusy}
                              onClick={() => void handlePublish(clip, null)}
                            >
                              {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                              Publish Now
                            </Button>
                          </>
                        ) : clip.youtubeVideoId ? (
                          <a
                            href={`https://youtube.com/shorts/${clip.youtubeVideoId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                          >
                            <ExternalLink className="size-3.5" />
                            View on YouTube
                          </a>
                        ) : null}

                        <Button
                          size="sm"
                          variant="ghost"
                          className="ml-auto text-muted-foreground hover:text-primary"
                          disabled={isBusy}
                          onClick={() => void handleDelete(clip.id)}
                          aria-label="Delete clip"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(previewClip)} onOpenChange={(open) => !open && setPreviewClip(null)}>
        <DialogContent className="sm:max-w-sm">
          {previewClip ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">{previewClip.title}</DialogTitle>
                <DialogDescription>
                  {formatClock(previewClip.startSeconds)} → {formatClock(previewClip.endSeconds)} ({previewClip.durationSeconds}s)
                </DialogDescription>
              </DialogHeader>
              <div className="mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-lg border border-border bg-black">
                <video
                  src={previewClip.clipUrl}
                  controls
                  autoPlay
                  playsInline
                  className="size-full object-cover"
                />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
