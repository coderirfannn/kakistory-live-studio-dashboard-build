'use client'

import Image from 'next/image'

import { DemoBadge } from '@/components/demo-badge'
import { StatusBadge } from '@/components/status-badge'
import { useStream, useStudioData } from '@/components/studio-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatClock, formatNumber } from '@/lib/format'
import { QUALITY_PRESETS, STREAM_STATUS_META } from '@/lib/stream-meta'
import { cn } from '@/lib/utils'

export function PlaybackMonitor() {
  const { runtime } = useStream()
  const { getPlaylist, getVideo } = useStudioData()
  const { status, config, playingIndex, playbackSeconds } = runtime
  const onAir = status === 'live' || status === 'paused'
  const meta = STREAM_STATUS_META[status]
  const preset = QUALITY_PRESETS[config.quality]

  const playlist = getPlaylist(config.playlistId)
  const queue = playlist?.videoIds ?? []
  const index = queue.length === 0 ? 0 : Math.min(playingIndex, queue.length - 1)
  const current = getVideo(queue[index])
  const next = queue.length > 1 ? getVideo(queue[(index + 1) % queue.length]) : undefined
  const progressSeconds = onAir ? playbackSeconds : 0
  const percent = current ? Math.min(100, (progressSeconds / current.durationSeconds) * 100) : 0

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle>Playback monitor</CardTitle>
        <DemoBadge label="Demo" hint="Playback, health and connection figures are simulated by the demo runtime." />
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
          {current ? (
            <Image
              src={current.thumbnail}
              alt={`Now playing: ${current.title}`}
              fill
              sizes="(min-width: 1280px) 420px, 100vw"
              className="object-cover"
            />
          ) : null}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-background/80 px-2.5 py-1.5">
            <span className="truncate text-xs font-medium text-foreground">
              {onAir && current ? current.title : 'No video playing'}
            </span>
            <span className="tabular shrink-0 font-mono text-[11px] text-muted-foreground">
              {current ? `${formatClock(progressSeconds)} / ${formatClock(current.durationSeconds)}` : '--:--'}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Progress value={percent} aria-label="Playback timeline" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{playlist?.name ?? 'No playlist selected'}</span>
            <span>
              {queue.length > 0 ? `Video ${index + 1} of ${queue.length}` : 'Empty playlist'}
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Next video</dt>
            <dd className="mt-0.5 truncate text-foreground">{next?.title ?? '—'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Stream health</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 text-foreground">
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.5 rounded-full',
                  status === 'live' ? 'bg-success' : status === 'paused' ? 'bg-warning' : status === 'error' ? 'bg-primary' : 'bg-muted-foreground',
                )}
              />
              {onAir ? 'Stable' : status === 'connecting' ? 'Handshaking' : 'Idle'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Connection</dt>
            <dd className="mt-0.5 text-foreground">
              RTMP · {onAir ? 'Connected' : 'Disconnected'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Encode</dt>
            <dd className="tabular mt-0.5 text-foreground">
              {preset.fps} fps · {formatNumber(preset.bitrateKbps)} kbps
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Resolution</dt>
            <dd className="tabular mt-0.5 text-foreground">{preset.resolution}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Audio</dt>
            <dd className="tabular mt-0.5 text-foreground">{preset.audioKbps} kbps AAC</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
          <div>
            <p className="text-xs text-muted-foreground">Playlist status</p>
            <p className="text-sm font-medium text-foreground">
              {playlist ? `${playlist.videoIds.length} videos · loop ${playlist.loop ? 'on' : 'off'}` : 'No playlist'}
            </p>
          </div>
          <StatusBadge tone={meta.tone} dot pulse={status === 'live'}>
            {meta.label}
          </StatusBadge>
        </div>
      </CardContent>
    </Card>
  )
}
