'use client'

import * as React from 'react'
import { History, Search } from 'lucide-react'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { DemoBadge } from '@/components/demo-badge'
import { EmptyState } from '@/components/empty-state'
import { SessionDetailsDialog } from '@/components/history/session-details-dialog'
import { PageHeader } from '@/components/page-header'
import { SelectField } from '@/components/select-field'
import { useStudioData } from '@/components/studio-provider'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatClock, formatDateTimeShort, formatNumber } from '@/lib/format'
import { DEMO_NOW } from '@/lib/mock-data'
import { MODE_LABELS, type Tone } from '@/lib/stream-meta'
import type { LiveSession, SessionStatus } from '@/types/studio'

const STATUS_META: Record<SessionStatus, { label: string; tone: Tone }> = {
  live: { label: 'Live', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
}

const columns: DataTableColumn<LiveSession>[] = [
  {
    accessorKey: 'id',
    header: 'Session ID',
    cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.id}</span>,
  },
  {
    accessorKey: 'title',
    header: 'Stream title',
    enableSorting: false,
    cell: ({ row }) => <p className="max-w-[168px] truncate font-medium text-foreground">{row.original.title}</p>,
  },
  {
    accessorKey: 'playlistName',
    header: 'Playlist',
    enableSorting: false,
    cell: ({ row }) => <span className="block max-w-[112px] truncate">{row.original.playlistName}</span>,
  },
  {
    accessorKey: 'mode',
    header: 'Mode',
    enableSorting: false,
    cell: ({ row }) => <span className="whitespace-nowrap">{MODE_LABELS[row.original.mode]}</span>,
  },
  {
    accessorKey: 'startedAt',
    header: 'Started at',
    cell: ({ row }) => <span className="whitespace-nowrap">{formatDateTimeShort(row.original.startedAt)}</span>,
  },
  {
    accessorKey: 'endedAt',
    header: 'Ended at',
    enableSorting: false,
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {row.original.endedAt ? formatDateTimeShort(row.original.endedAt) : 'Still live'}
      </span>
    ),
  },
  {
    accessorKey: 'durationSeconds',
    header: 'Duration',
    cell: ({ row }) => <span className="tabular font-mono text-xs">{formatClock(row.original.durationSeconds)}</span>,
  },
  {
    accessorKey: 'peakViewers',
    header: 'Peak viewers',
    cell: ({ row }) => <span className="tabular">{formatNumber(row.original.peakViewers)}</span>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    enableSorting: false,
    cell: ({ row }) => (
      <StatusBadge tone={STATUS_META[row.original.status].tone}>
        {STATUS_META[row.original.status].label}
      </StatusBadge>
    ),
  },
]

type StatusFilter = 'all' | SessionStatus
type DateFilter = 'all' | '7d' | '30d' | '90d'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

const DATE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

const DATE_WINDOW_DAYS: Record<Exclude<DateFilter, 'all'>, number> = { '7d': 7, '30d': 30, '90d': 90 }

export function HistoryView() {
  const { sessions } = useStudioData()
  const [query, setQuery] = React.useState('')
  const [status, setStatus] = React.useState<StatusFilter>('all')
  const [dateFilter, setDateFilter] = React.useState<DateFilter>('all')
  const [selected, setSelected] = React.useState<LiveSession | null>(null)

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    const windowStart =
      dateFilter === 'all'
        ? null
        : DEMO_NOW.getTime() - DATE_WINDOW_DAYS[dateFilter] * 24 * 3600 * 1000

    return sessions.filter((session) => {
      const matchesQuery =
        needle.length === 0 ||
        session.id.toLowerCase().includes(needle) ||
        session.title.toLowerCase().includes(needle) ||
        session.playlistName.toLowerCase().includes(needle)
      const matchesStatus = status === 'all' || session.status === status
      const matchesDate = windowStart === null || new Date(session.startedAt).getTime() >= windowStart
      return matchesQuery && matchesStatus && matchesDate
    })
  }, [sessions, query, status, dateFilter])

  const hasFilters = query.trim().length > 0 || status !== 'all' || dateFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setStatus('all')
    setDateFilter('all')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stream History"
        description="Every broadcast session recorded for KakiStoryChannel, including the one currently on air."
        actions={<DemoBadge />}
      />

      <DataTable
        columns={columns}
        data={filtered}
        pageSize={8}
        getRowId={(row) => row.id}
        rowLabel="sessions"
        onRowClick={setSelected}
        toolbar={
          <>
            <div className="relative w-full md:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search ID, title or playlist"
                aria-label="Search sessions"
                className="h-8 pl-8"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SelectField
                value={dateFilter}
                onChange={(value) => setDateFilter(value as DateFilter)}
                options={DATE_OPTIONS}
                placeholder="Date range"
                className="w-36"
                aria-label="Filter by date"
              />
              <SelectField
                value={status}
                onChange={(value) => setStatus(value as StatusFilter)}
                options={STATUS_OPTIONS}
                placeholder="Status"
                className="w-36"
                aria-label="Filter by status"
              />
            </div>
          </>
        }
        emptyState={
          <EmptyState
            icon={History}
            title={hasFilters ? 'No sessions match these filters' : 'No sessions recorded yet'}
            description={
              hasFilters
                ? 'Adjust the search, date range or status filter to see more sessions.'
                : 'Sessions will appear here as soon as the streaming worker reports one.'
            }
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        }
      />

      <SessionDetailsDialog session={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  )
}
