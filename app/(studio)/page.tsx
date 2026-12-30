import { CurrentlyPlayingCard } from '@/components/dashboard/currently-playing-card'
import { LiveStatusCard } from '@/components/dashboard/live-status-card'
import { OverviewMetricsGrid } from '@/components/dashboard/overview-metrics-grid'
import { RecentActivityCard } from '@/components/dashboard/recent-activity-card'
import { UpcomingScheduleCard } from '@/components/dashboard/upcoming-schedule-card'
import { ViewerPerformanceCard } from '@/components/dashboard/viewer-performance-card'
import { DemoBadge } from '@/components/demo-badge'
import { PageHeader } from '@/components/page-header'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Good evening, Admin"
        description="Manage your KakiStoryChannel live streams."
        actions={<DemoBadge />}
      />

      <OverviewMetricsGrid />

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
