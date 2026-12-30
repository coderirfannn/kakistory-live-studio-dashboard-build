'use client'

import { Clock, Eye, Radio, Users } from 'lucide-react'

import { MetricCard } from '@/components/metric-card'
import { useStudioData } from '@/components/studio-provider'
import { formatHoursMinutes, formatNumber } from '@/lib/format'

export function OverviewMetricsGrid() {
  const { sessions } = useStudioData()
  const active = sessions.find((s) => s.status === 'live')
  const currentViewers = active?.views ?? 0
  const peakConcurrent = sessions.length > 0 ? Math.max(...sessions.map((s) => s.peakViewers)) : 0
  const totalDurationSeconds = sessions.reduce((sum, s) => sum + s.durationSeconds, 0)
  const totalSessions = sessions.length

  return (
    <section aria-label="Channel metrics">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Current viewers" value={formatNumber(currentViewers)} icon={Eye} />
        <MetricCard label="Peak concurrent viewers" value={formatNumber(peakConcurrent)} icon={Users} />
        <MetricCard label="Total stream duration" value={formatHoursMinutes(totalDurationSeconds)} icon={Clock} />
        <MetricCard label="Total live sessions" value={String(totalSessions)} icon={Radio} />
      </div>
    </section>
  )
}
