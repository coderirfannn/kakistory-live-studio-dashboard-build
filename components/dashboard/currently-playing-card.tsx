'use client'

import Image from 'next/image'
import { SkipForward } from 'lucide-react'

import { useStream, useStudioData } from '@/components/studio-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatClock } from '@/lib/format'

export function CurrentlyPlayingCard() {
  const { runtime } = useStream()
  const { getPlaylist, getVideo } = useStudioData()
  const { status, config, playingIndex, playbackSeconds } = runtime
  const onAir = status === 'live' || status === 'paused'

  const playlist = getPlaylist(config.playlistId)
  const queue = playlist?.videoIds ?? []
  const index = onAir && queue.length > 0 ? Math.min(playingIndex, queue.length - 1) : 0
  const current = getVideo(queue[index])
  const next = getVideo(queue[(index + 1) % Math.max(1, queue.length)])
  const progressSeconds = onAir ? playbackSeconds : 0
  const percent = current ? Math.min(100, (progressSeconds / current.durationSeconds) * 100) : 0

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle>Currently playing</CardTitle>
        <span className="text-xs text-muted-foreground">
          {playlist ? `${Math.min(index + 1, queue.length)} of ${queue.length} in ${playlist.name}` : 'No playlist'}
        </span>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {current ? (
          <>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
              <Image
                src={current.thumbnail}
                alt={`Thumbnail for ${current.title}`}
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
              <span className="tabular absolute right-2 bottom-2 rounded bg-background/85 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                {formatClock(current.durationSeconds)}
              </span>
              {!onAir ? (
                <span className="absolute inset-0 grid place-items-center bg-background/60 text-xs font-medium tracking-wide text-foreground uppercase">
                  Playback stopped
                </span>
              ) : null}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{current.title}</p>
              <p className="text-xs text-muted-foreground">
                {current.category} · {current.resolution}
              </p>
            </div>

            <div className="space-y-1.5">
              <Progress value={percent} aria-label="Playback progress" />
              <div className="tabular flex justify-between font-mono text-[11px] text-muted-foreground">
                <span>{formatClock(progressSeconds)}</span>
                <span>{formatClock(current.durationSeconds)}</span>
              </div>
            </div>

            {next ? (
              <div className="mt-auto flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-2.5">
                <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded border border-border">
                  <Image src={next.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    <SkipForward className="size-3" aria-hidden="true" />
                    Up next
                  </p>
                  <p className="truncate text-sm text-foreground">{next.title}</p>
                </div>
                <span className="tabular shrink-0 font-mono text-xs text-muted-foreground">
                  {formatClock(next.durationSeconds)}
                </span>
              </div>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Pick a playlist in the control room to see playback here.</p>
        )}
      </CardContent>
    </Card>
  )
}
