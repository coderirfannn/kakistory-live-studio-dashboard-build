'use client'

import * as React from 'react'
import Image from 'next/image'
import { CalendarClock, CalendarPlus, Pencil } from 'lucide-react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { DemoBadge } from '@/components/demo-badge'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { ScheduleCalendar } from '@/components/schedule/schedule-calendar'
import { ScheduleCard } from '@/components/schedule/schedule-card'
import { ScheduleDialog } from '@/components/schedule-dialog'
import { StatusBadge } from '@/components/status-badge'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDateKey, formatTimeLabel } from '@/lib/format'
import { isMultiDay } from '@/lib/schedule-utils'
import type { Schedule } from '@/types/studio'

type ScheduleTab = 'upcoming' | 'completed' | 'cancelled'

export function ScheduleView() {
  const { schedules, getPlaylist, cancelSchedule, deleteSchedule } = useStudioData()
  const [tab, setTab] = React.useState<ScheduleTab>('upcoming')
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Schedule | null>(null)
  const [createDate, setCreateDate] = React.useState<string | undefined>(undefined)
  const [cancelTarget, setCancelTarget] = React.useState<Schedule | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Schedule | null>(null)

  const sorted = React.useMemo(
    () =>
      [...schedules].sort((a, b) =>
        `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
      ),
    [schedules],
  )

  const upcoming = sorted.filter((schedule) => schedule.status === 'scheduled')
  const completed = sorted.filter((schedule) => schedule.status === 'completed').reverse()
  const cancelled = sorted.filter((schedule) => schedule.status === 'cancelled').reverse()
  const next = upcoming[0]

  const openEdit = (schedule: Schedule) => {
    setEditing(schedule)
    setCreateDate(undefined)
    setDialogOpen(true)
  }

  const openCreate = (dateKey?: string) => {
    setEditing(null)
    setCreateDate(dateKey)
    setDialogOpen(true)
  }

  const renderList = (items: Schedule[], emptyTitle: string, emptyDescription: string) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={CalendarClock}
          title={emptyTitle}
          description={emptyDescription}
          action={
            tab === 'upcoming' ? (
              <Button onClick={() => openCreate()}>
                <CalendarPlus aria-hidden="true" />
                Create schedule
              </Button>
            ) : undefined
          }
        />
      )
    }
    return (
      <ul className="divide-y divide-border">
        {items.map((schedule) => (
          <ScheduleCard
            key={schedule.id}
            schedule={schedule}
            playlistName={getPlaylist(schedule.playlistId)?.name ?? 'Playlist removed'}
            onEdit={openEdit}
            onCancel={setCancelTarget}
            onDelete={setDeleteTarget}
          />
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule Manager"
        description="Plan scheduled broadcasts. The frontend blocks overlapping slots; the backend will repeat the same check when the scheduler is connected."
        actions={
          <>
            <DemoBadge hint="Schedules are stored in the demo state for this session. No automatic broadcast will start." />
            <Button className="h-9 px-3.5" onClick={() => openCreate()}>
              <CalendarPlus aria-hidden="true" />
              Create schedule
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <ScheduleCalendar schedules={schedules} onSelectSchedule={openEdit} onCreateOnDate={openCreate} />

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Next broadcast</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            {next ? (
              <>
                <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
                  <Image src={next.thumbnail} alt="" fill sizes="320px" className="object-cover" />
                  <span className="absolute top-2 left-2">
                    <StatusBadge tone="info" dot pulse>
                      Up next
                    </StatusBadge>
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{next.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{next.streamTitle}</p>
                  <p className="tabular mt-2 text-xs text-foreground/90">
                    {formatDateKey(next.date)}
                    {isMultiDay(next) ? ` → ${formatDateKey(next.endDate)}` : ''}
                  </p>
                  <p className="tabular text-xs text-muted-foreground">
                    {formatTimeLabel(next.startTime)} – {formatTimeLabel(next.endTime)} · {next.timezone}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Playlist: {getPlaylist(next.playlistId)?.name ?? 'Removed'}
                  </p>
                </div>
                <Button variant="outline" className="mt-auto" onClick={() => openEdit(next)}>
                  <Pencil aria-hidden="true" />
                  Edit schedule
                </Button>
              </>
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="Nothing scheduled"
                description="Create a schedule to reserve the next broadcast slot."
                action={
                  <Button onClick={() => openCreate()}>
                    <CalendarPlus aria-hidden="true" />
                    Create schedule
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <Tabs value={tab} onValueChange={(value) => setTab(value as ScheduleTab)}>
          <div className="border-b border-border px-4 pt-4">
            <TabsList variant="line" className="w-full justify-start gap-4 bg-transparent p-0">
              <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled ({cancelled.length})</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="upcoming" className="p-4">
            {renderList(
              upcoming,
              'No upcoming schedules',
              'Create a schedule or pick a day in the calendar to reserve a slot.',
            )}
          </TabsContent>
          <TabsContent value="completed" className="p-4">
            {renderList(completed, 'No completed broadcasts yet', 'Finished scheduled broadcasts will appear here.')}
          </TabsContent>
          <TabsContent value="cancelled" className="p-4">
            {renderList(cancelled, 'No cancelled schedules', 'Schedules you cancel will be listed here for reference.')}
          </TabsContent>
        </Tabs>
      </Card>

      <ScheduleDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditing(null)
            setCreateDate(undefined)
          }
        }}
        schedule={editing}
        defaultDate={createDate}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel this schedule?"
        description={
          <>
            <span className="font-medium text-foreground">{cancelTarget?.name}</span> will not start automatically.
            It stays in the calendar marked as cancelled.
          </>
        }
        confirmLabel="Cancel schedule"
        cancelLabel="Keep schedule"
        onConfirm={() => {
          if (cancelTarget) void cancelSchedule(cancelTarget.id)
          setCancelTarget(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this schedule?"
        description={
          <>
            <span className="font-medium text-foreground">{deleteTarget?.name}</span> will be removed permanently.
          </>
        }
        confirmLabel="Delete schedule"
        onConfirm={() => {
          if (deleteTarget) void deleteSchedule(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}
