import { Clock, Eye, Radio, Users } from 'lucide-react'

import { CurrentlyPlayingCard } from '@/components/dashboard/currently-playing-card'
import { LiveStatusCard } from '@/components/dashboard/live-status-card'
import { RecentActivityCard } from '@/components/dashboard/recent-activity-card'
import { UpcomingScheduleCard } from '@/components/dashboard/upcoming-schedule-card'
import { ViewerPerformanceCard } from '@/components/dashboard/viewer-performance-card'
import { DemoBadge } from '@/components/demo-badge'
import { MetricCard } from '@/components/metric-card'
import { PageHeader } from '@/components/page-header'
import { formatHoursMinutes, formatNumber } from '@/lib/format'
import { OVERVIEW_METRICS } from '@/lib/mock-data'

export default function DashboardPage() {
  const metrics = OVERVIEW_METRICS

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good evening, Admin"
        description="Manage your KakiStoryChannel live streams."
        actions={<DemoBadge />}
      />

      <section aria-label="Channel metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Current viewers"
            value={formatNumber(metrics.currentViewers)}
            icon={Eye}
            delta={{ value: metrics.currentViewersDelta, caption: 'vs. last hour' }}
          />
          <MetricCard
            label="Peak concurrent viewers"
            value={formatNumber(metrics.peakConcurrent)}
            icon={Users}
            delta={{ value: metrics.peakConcurrentDelta, caption: 'vs. previous session' }}
          />
          <MetricCard
            label="Total stream duration"
            value={formatHoursMinutes(metrics.totalDurationSeconds)}
            icon={Clock}
            delta={{ value: metrics.totalDurationDelta, caption: 'last 30 days' }}
          />
          <MetricCard
            label="Total live sessions"
            value={String(metrics.totalSessions)}
            icon={Radio}
            delta={{ value: metrics.totalSessionsDelta, suffix: '', caption: 'new this week' }}
          />
        </div>
      </section>

      <LiveStatusCard />

      <ViewerPerformanceCard />

      <div className="grid gap-4 lg:grid-cols-2">
        <CurrentlyPlayingCard />
        <UpcomingScheduleCard />
      </div>

      <RecentActivityCard />
    </div>
  )
}
