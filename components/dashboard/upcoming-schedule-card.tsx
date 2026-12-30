'use client'

import * as React from 'react'
import Link from 'next/link'
import { CalendarClock, Pencil } from 'lucide-react'

import { ScheduleDialog } from '@/components/schedule-dialog'
import { StatusBadge } from '@/components/status-badge'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateParts, formatTimeLabel } from '@/lib/format'
import { RECURRENCE_LABELS } from '@/lib/stream-meta'
import type { Schedule } from '@/types/studio'

export function UpcomingScheduleCard() {
  const { schedules, getPlaylist } = useStudioData()
  const [editing, setEditing] = React.useState<Schedule | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)

  const upcoming = schedules
    .filter((schedule) => schedule.status === 'scheduled')
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
    .slice(0, 3)

  return (
    <>
      <Card className="flex flex-col">
        <CardHeader className="flex-row items-center justify-between gap-2">
          <CardTitle>Upcoming schedule</CardTitle>
          <Link href="/schedule" className="text-xs text-muted-foreground transition-colors hover:text-foreground">
            Open calendar
          </Link>
        </CardHeader>
        <CardContent className="flex-1">
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center">
              <CalendarClock className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No scheduled broadcasts yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((schedule) => {
                const dateParts = formatDateParts(schedule.date)
                return (
                <li key={schedule.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="w-14 shrink-0 rounded-lg border border-border bg-secondary/50 px-2 py-1.5 text-center">
                    <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      {dateParts.weekday}
                    </p>
                    <p className="tabular text-lg leading-tight font-semibold text-foreground">{dateParts.day}</p>
                    <p className="text-[10px] text-muted-foreground">{dateParts.month}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{schedule.name}</p>
                    <p className="tabular text-xs text-muted-foreground">
                      {formatTimeLabel(schedule.startTime)} – {formatTimeLabel(schedule.endTime)} · {schedule.timezone}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone="info">{getPlaylist(schedule.playlistId)?.name ?? 'Playlist removed'}</StatusBadge>
                      {schedule.recurrence !== 'none' ? (
                        <StatusBadge tone="neutral">{RECURRENCE_LABELS[schedule.recurrence]}</StatusBadge>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Edit ${schedule.name}`}
                    onClick={() => {
                      setEditing(schedule)
                      setDialogOpen(true)
                    }}
                  >
                    <Pencil />
                  </Button>
                </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <ScheduleDialog open={dialogOpen} onOpenChange={setDialogOpen} schedule={editing} />
    </>
  )
}
