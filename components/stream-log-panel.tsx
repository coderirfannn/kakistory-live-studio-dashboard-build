'use client'

import * as React from 'react'
import { Trash2 } from 'lucide-react'

import { DemoBadge } from '@/components/demo-badge'
import { Button } from '@/components/ui/button'
import type { LogEntry, LogLevel } from '@/types/studio'
import { cn } from '@/lib/utils'

const LEVEL_CLASSES: Record<LogLevel, string> = {
  info: 'text-muted-foreground',
  success: 'text-success',
  warn: 'text-warning',
  error: 'text-primary',
}

interface StreamLogPanelProps {
  logs: LogEntry[]
  onClear?: () => void
  title?: string
  className?: string
  emptyHint?: string
}

export function StreamLogPanel({
  logs,
  onClear,
  title = 'worker.log',
  className,
  emptyHint = 'No events recorded yet. Actions in the control room are logged here.',
}: StreamLogPanelProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [logs.length])

  return (
    <section
      aria-label="Stream event log"
      className={cn('flex flex-col overflow-hidden rounded-xl border border-border bg-card', className)}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-primary/70" />
            <span className="size-2 rounded-full bg-warning/70" />
            <span className="size-2 rounded-full bg-success/70" />
          </span>
          <span className="font-mono text-xs text-muted-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <DemoBadge label="Simulated events" hint="These log lines are generated locally by the demo worker. A real backend would stream FFmpeg and RTMP events over WebSocket/SSE." />
          {onClear ? (
            <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="Clear log">
              <Trash2 />
            </Button>
          ) : null}
        </div>
      </header>
      <div
        ref={scrollRef}
        className="scrollbar-thin h-64 overflow-y-auto bg-background/60 px-4 py-3 font-mono text-xs leading-6"
        role="log"
        aria-live="polite"
      >
        {logs.length === 0 ? (
          <p className="text-muted-foreground">{emptyHint}</p>
        ) : (
          <ul className="space-y-0.5">
            {logs.map((entry) => (
              <li key={entry.id} className="flex gap-2">
                <span className="shrink-0 text-muted-foreground/70">[{entry.time}]</span>
                <span className={cn(LEVEL_CLASSES[entry.level])}>{entry.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
