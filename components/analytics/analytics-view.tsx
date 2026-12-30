'use client'

import * as React from 'react'
import { ChartColumn, Clock, Eye, Radio, Users } from 'lucide-react'

import { AnalyticsChart } from '@/components/analytics-chart'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { DemoBadge } from '@/components/demo-badge'
import { EmptyState } from '@/components/empty-state'
import { ChartSkeleton, MetricCardsSkeleton } from '@/components/loading-skeleton'
import { MetricCard } from '@/components/metric-card'
import { PageHeader } from '@/components/page-header'
import { SegmentedControl } from '@/components/segmented-control'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAnalytics } from '@/hooks/use-analytics'
import { formatClock, formatCompact, formatDateTime, formatHoursMinutes, formatNumber } from '@/lib/format'
import { IS_DEMO_MODE } from '@/services'
import type { SessionStatus, StreamPerformanceRow } from '@/types/studio'

type PresetRange = '7d' | '30d' | '90d'
type RangeMode = PresetRange | 'custom'

const PRESET_DAYS: Record<PresetRange, number> = { '7d': 7, '30d': 30, '90d': 90 }
const RANGE_OPTIONS: ReadonlyArray<{ value: PresetRange; label: string }> = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
]

const SESSION_STATUS_META: Record<SessionStatus, { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  live: { label: 'Live', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
}

const performanceColumns: DataTableColumn<StreamPerformanceRow>[] = [
  {
    accessorKey: 'title',
    header: 'Stream title',
    enableSorting: false,
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="max-w-[260px] truncate font-medium text-foreground">{row.original.title}</p>
        <p className="font-mono text-[11px] text-muted-foreground">{row.original.sessionId}</p>
      </div>
    ),
  },
  {
    accessorKey: 'startedAt',
    header: 'Start date',
    cell: ({ row }) => <span className="whitespace-nowrap">{formatDateTime(row.original.startedAt)}</span>,
  },
  {
    accessorKey: 'durationSeconds',
    header: 'Duration',
    cell: ({ row }) => <span className="tabular font-mono text-xs">{formatClock(row.original.durationSeconds)}</span>,
  },
  {
    accessorKey: 'views',
    header: 'Views',
    cell: ({ row }) => <span className="tabular">{formatNumber(row.original.views)}</span>,
  },
  {
    accessorKey: 'peakViewers',
    header: 'Peak viewers',
    cell: ({ row }) => <span className="tabular">{formatNumber(row.original.peakViewers)}</span>,
  },
  {
    accessorKey: 'watchTimeHours',
    header: 'Watch time',
    cell: ({ row }) => <span className="tabular whitespace-nowrap">{row.original.watchTimeHours.toFixed(1)} h</span>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    enableSorting: false,
    cell: ({ row }) => (
      <StatusBadge tone={SESSION_STATUS_META[row.original.status].tone}>
        {SESSION_STATUS_META[row.original.status].label}
      </StatusBadge>
    ),
  },
]

export function AnalyticsView() {
  const [mode, setMode] = React.useState<RangeMode>('7d')
  const [customDays, setCustomDays] = React.useState<number | null>(null)
  const [customOpen, setCustomOpen] = React.useState(false)
  const [fromDate, setFromDate] = React.useState('2026-12-01')
  const [toDate, setToDate] = React.useState('2026-12-30')
  const [customError, setCustomError] = React.useState<string | null>(null)

  const days = mode === 'custom' && customDays ? customDays : PRESET_DAYS[mode === 'custom' ? '7d' : mode]
  const { data, isLoading } = useAnalytics(days)

  const selectPreset = (next: PresetRange) => {
    setMode(next)
    setCustomDays(null)
    setCustomOpen(false)
    setCustomError(null)
  }

  const applyCustomRange = () => {
    if (!fromDate || !toDate) {
      setCustomError('Pick both a start and end date')
      return
    }
    if (toDate < fromDate) {
      setCustomError('End date must be on or after the start date')
      return
    }
    const diff = Math.round((new Date(toDate).getTime() - new Date(fromDate).getTime()) / 86_400_000) + 1
    if (diff > 180) {
      setCustomError('Choose a range of 180 days or less')
      return
    }
    setCustomDays(diff)
    setMode('custom')
    setCustomError(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Performance across live sessions on KakiStoryChannel."
        actions={<DemoBadge />}
      />

      <Card className="flex flex-col gap-3 p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              value={mode === 'custom' ? ('' as PresetRange) : mode}
              onChange={selectPreset}
              options={RANGE_OPTIONS}
              ariaLabel="Analytics date range"
            />
            <Button
              variant={mode === 'custom' ? 'secondary' : 'outline'}
              size="sm"
              className="h-7"
              aria-expanded={customOpen}
              onClick={() => setCustomOpen((previous) => !previous)}
            >
              Custom range{customDays ? ` · ${customDays}d` : ''}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {IS_DEMO_MODE
              ? 'Demo dataset generated locally · AnalyticsService.getAnalytics()'
              : 'Live data from the studio analytics API'}
          </p>
        </div>

        {customOpen ? (
          <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-secondary/30 p-3">
            <div className="grid gap-1">
              <Label htmlFor="analytics-from" className="text-xs">
                From
              </Label>
              <Input
                id="analytics-from"
                type="date"
                value={fromDate}
                max={toDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="h-8"
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="analytics-to" className="text-xs">
                To
              </Label>
              <Input
                id="analytics-to"
                type="date"
                value={toDate}
                min={fromDate}
                onChange={(event) => setToDate(event.target.value)}
                className="h-8"
              />
            </div>
            <Button size="sm" className="h-8" onClick={applyCustomRange}>
              Apply range
            </Button>
            {customError ? (
              <p role="alert" className="text-xs text-primary">
                {customError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Card>

      {isLoading || !data ? (
        <>
          <MetricCardsSkeleton count={5} />
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </>
      ) : (
        <>
          <section aria-label="Summary metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard label="Total views" value={formatNumber(data.totals.views)} icon={Eye} hint={data.rangeLabel} />
            <MetricCard
              label="Total watch time"
              value={formatHoursMinutes(data.totals.watchTimeHours * 3600)}
              icon={Clock}
              hint={data.rangeLabel}
            />
            <MetricCard
              label="Avg concurrent viewers"
              value={formatNumber(data.totals.avgConcurrent)}
              icon={Users}
              hint="across completed sessions"
            />
            <MetricCard
              label="Peak concurrent viewers"
              value={formatNumber(data.totals.peakConcurrent)}
              icon={ChartColumn}
              hint="single session peak"
            />
            <MetricCard
              label="Total live hours"
              value={`${formatNumber(data.totals.liveHours)} h`}
              icon={Radio}
              hint="completed broadcasts"
            />
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <AnalyticsChart
              title="Concurrent viewers over time"
              description={`Average concurrent viewers · ${data.rangeLabel} · demo data`}
              data={data.viewersOverTime}
              kind="area"
              color="var(--chart-1)"
              valueFormatter={(value) => formatCompact(value)}
            />
            <AnalyticsChart
              title="Views per session"
              description={`Views attributed to each live session · ${data.rangeLabel}`}
              data={data.viewsPerSession}
              kind="bar"
              color="var(--chart-2)"
              valueFormatter={(value) => formatCompact(value)}
            />
            <AnalyticsChart
              title="Watch time trends"
              description={`Watch hours per day · ${data.rangeLabel}`}
              data={data.watchTimeTrend}
              kind="line"
              color="var(--chart-3)"
              valueFormatter={(value) => `${formatCompact(value)} h`}
            />
            <AnalyticsChart
              title="Stream duration comparison"
              description="Hours streamed per recent session"
              data={data.durationComparison}
              kind="bar"
              color="var(--chart-4)"
              valueFormatter={(value) => `${value} h`}
            />
          </div>

          <Card className="overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle>Stream performance</CardTitle>
            </CardHeader>
            <DataTable
              columns={performanceColumns}
              data={data.performance}
              pageSize={5}
              getRowId={(row) => row.sessionId}
              rowLabel="streams"
              className="rounded-none border-0 border-t border-border"
              emptyState={
                <EmptyState
                  icon={ChartColumn}
                  title="No completed streams in this range"
                  description="Try a wider date range to compare stream performance."
                />
              }
            />
          </Card>
        </>
      )}
    </div>
  )
}
