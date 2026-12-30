'use client'

import Image from 'next/image'
import { Ban, CalendarClock, Pencil, Repeat, Trash2 } from 'lucide-react'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { formatDateKey, formatTimeLabel } from '@/lib/format'
import { RECURRENCE_LABELS, type Tone } from '@/lib/stream-meta'
import { isMultiDay } from '@/lib/schedule-utils'
import type { Schedule, ScheduleStatus } from '@/types/studio'

const STATUS_META: Record<ScheduleStatus, { label: string; tone: Tone }> = {
  scheduled: { label: 'Scheduled', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

interface ScheduleCardProps {
  schedule: Schedule
  playlistName: string
  onEdit: (schedule: Schedule) => void
  onCancel: (schedule: Schedule) => void
  onDelete: (schedule: Schedule) => void
}

export function ScheduleCard({ schedule, playlistName, onEdit, onCancel, onDelete }: ScheduleCardProps) {
  const meta = STATUS_META[schedule.status]
  const cancelled = schedule.status === 'cancelled'

  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
        <Image src={schedule.thumbnail} alt="" fill sizes="96px" className="object-cover" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`truncate text-sm font-medium ${cancelled ? 'text-muted-foreground line-through' : 'text-foreground'}`}
          >
            {schedule.name}
          </p>
          <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
          {schedule.recurrence !== 'none' ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Repeat className="size-3" aria-hidden="true" />
              {RECURRENCE_LABELS[schedule.recurrence]}
            </span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{schedule.streamTitle}</p>
        <p className="tabular mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 text-foreground/90">
            <CalendarClock className="size-3" aria-hidden="true" />
            {formatDateKey(schedule.date)}
            {isMultiDay(schedule) ? ` → ${formatDateKey(schedule.endDate)}` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {formatTimeLabel(schedule.startTime)} – {formatTimeLabel(schedule.endTime)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{schedule.timezone}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{playlistName}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button variant="outline" size="sm" onClick={() => onEdit(schedule)}>
          <Pencil aria-hidden="true" />
          Edit
        </Button>
        {schedule.status === 'scheduled' ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Cancel ${schedule.name}`}
            title="Cancel schedule"
            onClick={() => onCancel(schedule)}
          >
            <Ban />
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete ${schedule.name}`}
          title="Delete schedule"
          className="hover:bg-primary/10 hover:text-primary"
          onClick={() => onDelete(schedule)}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}
