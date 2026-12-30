'use client'

import Link from 'next/link'
import { ExternalLink, Radio } from 'lucide-react'

import { DemoBadge } from '@/components/demo-badge'
import { YouTubeIcon } from '@/components/icons'
import { StatusBadge } from '@/components/status-badge'
import { useStream, useStudioData } from '@/components/studio-provider'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatClock } from '@/lib/format'
import { MODE_LABELS, STREAM_STATUS_META } from '@/lib/stream-meta'
import { cn } from '@/lib/utils'

export function LiveStatusCard() {
  const { runtime } = useStream()
  const { channel, getPlaylist, getVideo } = useStudioData()
  const { status, config, elapsedSeconds, playingIndex, playbackSeconds } = runtime
  const meta = STREAM_STATUS_META[status]
  const onAir = status === 'live' || status === 'paused'

  const playlist = getPlaylist(config.playlistId)
  const queue = playlist?.videoIds ?? []
  const currentVideo = getVideo(queue[playingIndex] ?? queue[0])

  return (
    <Card className="relative overflow-hidden">
      {onAir ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-primary" /> : null}
      <CardContent className="grid gap-6 p-5 lg:grid-cols-[1fr_auto] lg:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={meta.tone} dot pulse={status === 'live'}>
              {meta.label}
            </StatusBadge>
            <StatusBadge tone="info">{MODE_LABELS[config.mode]}</StatusBadge>
            <DemoBadge
              label="Simulated state"
              hint="The LIVE indicator reflects the in-browser demo runtime, not a YouTube broadcast. Start/stop actions are simulated by StreamingService."
            />
          </div>

          <h2 className="mt-3 text-xl font-semibold tracking-tight text-balance text-foreground lg:text-2xl">
            {onAir ? config.title : 'No broadcast on air'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {onAir
              ? `${channel.name} · ${config.quality} · playlist loop ${config.loop ? 'on' : 'off'}`
              : 'Start a 24/7 or scheduled broadcast from the Live Control Room.'}
          </p>

          <dl className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Current playlist</dt>
              <dd className="mt-1 truncate text-sm font-medium text-foreground">{playlist?.name ?? 'None selected'}</dd>
              <dd className="text-xs text-muted-foreground">{queue.length} videos in queue</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Now playing</dt>
              <dd className="mt-1 truncate text-sm font-medium text-foreground">
                {onAir ? (currentVideo?.title ?? 'Waiting for playlist') : '—'}
              </dd>
              <dd className="tabular text-xs text-muted-foreground">
                {onAir && currentVideo
                  ? `${formatClock(playbackSeconds)} / ${formatClock(currentVideo.durationSeconds)}`
                  : 'Playback stopped'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Stream uptime</dt>
              <dd className="tabular mt-1 font-mono text-sm font-medium text-foreground">
                {onAir ? formatClock(elapsedSeconds) : '00:00'}
              </dd>
              <dd className="text-xs text-muted-foreground">Demo clock ticking locally</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-2 lg:w-52">
          <Link
            href="https://www.youtube.com/@KakiStoryChannel"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'outline' }), 'h-9 w-full justify-between px-3')}
          >
            <span className="inline-flex items-center gap-2">
              <YouTubeIcon className="size-4 text-primary" />
              {onAir ? 'View LIVE on YouTube' : 'Open YouTube channel'}
            </span>
            <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </Link>
          <Link href="/control-room" className={cn(buttonVariants(), 'h-9 w-full justify-center px-3')}>
            <Radio aria-hidden="true" />
            Open Control Room
          </Link>
          <p className="px-1 pt-1 text-[11px] leading-relaxed text-muted-foreground">
            The YouTube link opens the public channel in a new tab. Broadcasting controls live in the control room.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
