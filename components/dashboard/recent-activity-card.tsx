'use client'

import { CalendarPlus, CirclePlay, ListVideo, RefreshCw, Square, type LucideIcon } from 'lucide-react'

import { useStudioData } from '@/components/studio-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRelative } from '@/lib/format'
import type { ActivityEvent } from '@/types/studio'

const KIND_META: Record<ActivityEvent['kind'], { icon: LucideIcon; className: string }> = {
  started: { icon: CirclePlay, className: 'text-success' },
  'playlist-completed': { icon: ListVideo, className: 'text-muted-foreground' },
  recovered: { icon: RefreshCw, className: 'text-warning' },
  'schedule-created': { icon: CalendarPlus, className: 'text-foreground' },
  stopped: { icon: Square, className: 'text-primary' },
}

export function RecentActivityCard() {
  const { sessions, schedules } = useStudioData()

  const events: ActivityEvent[] = [
    ...sessions.slice(0, 3).map((s) => ({
      id: `ses-${s.id}`,
      kind: (s.status === 'live' ? 'started' : 'stopped') as ActivityEvent['kind'],
      title: s.status === 'live' ? 'Stream started' : 'Stream ended',
      detail: `${s.title} · ${s.playlistName}`,
      timestamp: s.endedAt ?? s.startedAt,
    })),
    ...schedules.slice(0, 2).map((sch) => ({
      id: `sch-${sch.id}`,
      kind: 'schedule-created' as const,
      title: 'Scheduled broadcast',
      detail: `${sch.name} · ${sch.date} ${sch.startTime}`,
      timestamp: `${sch.date}T${sch.startTime}:00`,
    })),
  ].slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No broadcast or schedule activity yet. Start a stream or create a schedule to see live events here.
          </p>
        ) : (
          <ol className="grid gap-0 md:grid-cols-5">
            {events.map((event, index) => {
              const meta = KIND_META[event.kind]
              const Icon = meta.icon
              return (
                <li
                  key={event.id}
                  className="relative flex gap-3 border-border pb-4 last:pb-0 md:flex-col md:gap-2 md:border-l md:px-3 md:pb-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-border bg-secondary/50 md:order-none">
                    <Icon className={`size-3.5 ${meta.className}`} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">{event.title}</p>
                    <p className="mt-0.5 text-xs text-pretty text-muted-foreground">{event.detail}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground/80">{formatRelative(event.timestamp, new Date())}</p>
                  </div>
                  {index < events.length - 1 ? (
                    <span aria-hidden="true" className="absolute top-8 left-3.5 h-[calc(100%-2rem)] w-px bg-border md:hidden" />
                  ) : null}
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
