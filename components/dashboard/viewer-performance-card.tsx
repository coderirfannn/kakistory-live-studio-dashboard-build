'use client'

import * as React from 'react'

import { AnalyticsChart } from '@/components/analytics-chart'
import { ChartSkeleton } from '@/components/loading-skeleton'
import { SegmentedControl } from '@/components/segmented-control'
import { useViewerSeries } from '@/hooks/use-analytics'
import { VIEWER_RANGE_LABELS, type ViewerRange } from '@/lib/mock-data'
import { formatNumber } from '@/lib/format'

const RANGE_OPTIONS: ReadonlyArray<{ value: ViewerRange; label: string }> = [
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
]

export function ViewerPerformanceCard() {
  const [range, setRange] = React.useState<ViewerRange>('24h')
  const { data, isLoading } = useViewerSeries(range)

  const control = (
    <SegmentedControl
      value={range}
      onChange={setRange}
      options={RANGE_OPTIONS}
      ariaLabel="Chart time range"
    />
  )

  if (isLoading || !data) {
    return (
      <div className="relative">
        <div className="absolute top-5 right-5 z-10">{control}</div>
        <ChartSkeleton className="h-[352px]" />
      </div>
    )
  }

  return (
    <AnalyticsChart
      title="Concurrent viewers"
      description={`${VIEWER_RANGE_LABELS[range]} · demo data, peaks at ${formatNumber(Math.max(...data.map((point) => point.viewers)))} viewers`}
      data={data}
      kind="area"
      valueFormatter={(value) => formatNumber(value)}
      actions={control}
      className="h-full"
    />
  )
}
