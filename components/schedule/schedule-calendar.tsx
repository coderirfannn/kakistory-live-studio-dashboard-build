'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { formatTimeLabel } from '@/lib/format'
import { occursOnDate, getMonthGrid, toDateKey, WEEKDAY_LABELS } from '@/lib/schedule-utils'
import { cn } from '@/lib/utils'
import type { Schedule } from '@/types/studio'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

interface ScheduleCalendarProps {
  schedules: Schedule[]
  onSelectSchedule: (schedule: Schedule) => void
  onCreateOnDate: (dateKey: string) => void
}

const MAX_VISIBLE = 2

export function ScheduleCalendar({ schedules, onSelectSchedule, onCreateOnDate }: ScheduleCalendarProps) {
  const [viewDate, setViewDate] = React.useState(() => new Date(2026, 11, 1))
  const grid = React.useMemo(() => getMonthGrid(viewDate.getFullYear(), viewDate.getMonth()), [viewDate])
  const todayKey = toDateKey(new Date())

  const shiftMonth = (delta: number) => {
    setViewDate((previous) => new Date(previous.getFullYear(), previous.getMonth() + delta, 1))
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between gap-2 border-b border-border pb-5">
        <CardTitle>
          {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => shiftMonth(-1)} aria-label="Previous month">
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const now = new Date()
              setViewDate(new Date(now.getFullYear(), now.getMonth(), 1))
            }}
          >
            Today
          </Button>
          <Button variant="outline" size="icon-sm" onClick={() => shiftMonth(1)} aria-label="Next month">
            <ChevronRight />
          </Button>
        </div>
      </CardHeader>

      <div className="grid grid-cols-7 border-b border-border bg-secondary/30">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden" aria-hidden="true">
              {day[0]}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {grid.map((cell) => {
          const dateKey = toDateKey(cell)
          const inMonth = cell.getMonth() === viewDate.getMonth()
          const isToday = dateKey === todayKey
          const events = schedules
            .filter((schedule) => occursOnDate(schedule, dateKey))
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
          const visible = events.slice(0, MAX_VISIBLE)
          const hiddenCount = events.length - visible.length

          return (
            <div
              key={dateKey}
              className={cn(
                'group min-h-[96px] border-r border-b border-border p-1.5 last:border-r-0 sm:min-h-[112px]',
                !inMonth && 'bg-secondary/20',
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    'tabular grid size-6 place-items-center rounded-md font-mono text-xs',
                    isToday
                      ? 'bg-primary font-semibold text-primary-foreground'
                      : inMonth
                        ? 'text-foreground'
                        : 'text-muted-foreground/60',
                  )}
                >
                  {cell.getDate()}
                </span>
                {inMonth ? (
                  <button
                    type="button"
                    onClick={() => onCreateOnDate(dateKey)}
                    aria-label={`Create schedule on ${dateKey}`}
                    className="rounded px-1 text-xs text-muted-foreground/50 opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none group-hover:opacity-100"
                  >
                    +
                  </button>
                ) : null}
              </div>

              <div className="space-y-1">
                {visible.map((event) => {
                  const tone =
                    event.status === 'cancelled'
                      ? 'border-border bg-secondary/60 text-muted-foreground line-through'
                      : event.status === 'completed'
                        ? 'border-success/25 bg-success/10 text-success'
                        : 'border-primary/40 bg-primary/10 text-foreground'
                  return (
                    <button
                      key={`${event.id}-${dateKey}`}
                      type="button"
                      onClick={() => onSelectSchedule(event)}
                      title={`${event.name} · ${formatTimeLabel(event.startTime)}`}
                      className={cn(
                        'block w-full truncate rounded border px-1.5 py-0.5 text-left text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                        tone,
                      )}
                    >
                      <span className="tabular font-mono opacity-70">{event.startTime}</span> {event.name}
                    </button>
                  )
                })}
                {hiddenCount > 0 ? (
                  <p className="px-1.5 text-[11px] text-muted-foreground">+{hiddenCount} more</p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
