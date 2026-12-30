'use client'

import { DemoBadge } from '@/components/demo-badge'
import { YouTubeIcon } from '@/components/icons'
import { useStream, useStudioData } from '@/components/studio-provider'
import { Card, CardContent } from '@/components/ui/card'
import { formatClock } from '@/lib/format'
import { MODE_LABELS, STREAM_STATUS_META, type Tone } from '@/lib/stream-meta'
import { cn } from '@/lib/utils'

const LAMP_CLASSES: Record<Tone, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-primary/40 bg-primary/10 text-primary',
  neutral: 'border-border bg-secondary text-muted-foreground',
  info: 'border-border bg-secondary text-foreground',
  accent: 'border-primary/30 bg-primary/10 text-primary',
}

export function ControlRoomStatus() {
  const { runtime } = useStream()
  const { channel } = useStudioData()
  const { status, config, elapsedSeconds } = runtime
  const meta = STREAM_STATUS_META[status]

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-4 lg:flex-row lg:items-center lg:justify-between lg:p-5">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className={cn(
              'relative grid size-11 shrink-0 place-items-center rounded-full border',
              LAMP_CLASSES[meta.tone],
            )}
          >
            {status === 'live' ? (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/20" />
            ) : null}
            <span className="relative size-2.5 rounded-full bg-current" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-lg leading-none font-semibold tracking-wide text-foreground">{meta.label}</p>
              <DemoBadge
                label="Simulated worker"
                hint="Status changes are simulated in the browser. No FFmpeg process runs and no RTMP connection is opened."
              />
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">{meta.hint}</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Active mode</dt>
            <dd className="mt-0.5 font-medium text-foreground">{MODE_LABELS[config.mode]}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Stream uptime</dt>
            <dd className="tabular mt-0.5 font-mono font-medium text-foreground">
              {status === 'live' || status === 'paused' ? formatClock(elapsedSeconds) : '00:00:00'}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Connected channel</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-foreground">
              <YouTubeIcon className="size-3.5 text-primary" />
              {channel.connected ? channel.name : 'Not connected'}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
