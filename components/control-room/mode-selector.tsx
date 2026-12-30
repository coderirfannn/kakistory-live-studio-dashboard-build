'use client'

import { CalendarClock, Check, Repeat } from 'lucide-react'

import { useStream, useStudioData } from '@/components/studio-provider'
import { cn } from '@/lib/utils'
import type { StreamMode } from '@/types/studio'

const MODES: Array<{
  value: StreamMode
  title: string
  description: string
  detail: string
  icon: typeof Repeat
}> = [
  {
    value: 'auto-24-7',
    title: '24/7 Auto Live',
    description: 'Continuously broadcast videos from a selected playlist.',
    detail: 'Runs day and night, looping the playlist until you stop it.',
    icon: Repeat,
  },
  {
    value: 'scheduled',
    title: 'Scheduled Live',
    description: 'Automatically start and stop a broadcast based on a schedule.',
    detail: 'Uses the slots configured in Schedule Manager.',
    icon: CalendarClock,
  },
]

export function ModeSelector() {
  const { runtime, updateStreamConfig } = useStream()
  const { appendLogs } = useStudioData()
  const { status, config } = runtime
  const locked = status === 'live' || status === 'paused' || status === 'connecting'

  const selectMode = (mode: StreamMode) => {
    if (locked || config.mode === mode) return
    updateStreamConfig({ mode })
    appendLogs([
      {
        time: new Date().toTimeString().slice(0, 8),
        level: 'info',
        message: `Broadcast mode set to ${mode === 'auto-24-7' ? '24/7 Auto Live' : 'Scheduled Live'}.`,
      },
    ])
  }

  return (
    <section aria-label="Streaming mode" className="space-y-2">
      <div role="radiogroup" aria-label="Streaming mode" className="grid gap-4 md:grid-cols-2">
        {MODES.map((mode) => {
          const selected = config.mode === mode.value
          const Icon = mode.icon
          const disabled = locked && !selected
          return (
            <button
              key={mode.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={locked}
              onClick={() => selectMode(mode.value)}
              className={cn(
                'flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                selected ? 'border-primary/60 ring-1 ring-primary/25' : 'border-border hover:border-foreground/20',
                disabled && 'cursor-not-allowed opacity-50',
                locked && selected && 'cursor-default',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-lg border',
                  selected
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border bg-secondary/60 text-muted-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">{mode.title}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-4 shrink-0 place-items-center rounded-full border transition-colors',
                      selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                    )}
                  >
                    {selected ? <Check className="size-3" /> : null}
                  </span>
                </span>
                <span className="mt-1.5 block text-sm text-pretty text-foreground/90">{mode.description}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{mode.detail}</span>
              </span>
            </button>
          )
        })}
      </div>
      {locked ? (
        <p className="text-xs text-muted-foreground">
          Mode is locked while the broadcast is running. Stop the live stream to switch modes.
        </p>
      ) : null}
    </section>
  )
}
