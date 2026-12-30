import type { ViewerRange } from '@/lib/studio-constants'
import type { AnalyticsDataset, ViewerPoint } from '@/types/studio'
import { apiFetch } from './api-client'

export interface OverviewMetrics {
  currentViewers: number
  currentViewersDelta: number
  peakConcurrent: number
  peakConcurrentDelta: number
  totalDurationSeconds: number
  totalDurationDelta: number
  totalSessions: number
  totalSessionsDelta: number
}

export interface AnalyticsService {
  getViewerSeries(range: ViewerRange): Promise<ViewerPoint[]>
  getAnalytics(days: number): Promise<AnalyticsDataset>
  getOverviewMetrics(): Promise<OverviewMetrics>
}

export const AnalyticsService: AnalyticsService = {
  getViewerSeries: (range) => apiFetch<ViewerPoint[]>(`/analytics/viewers?range=${range}`),
  getAnalytics: (days) => apiFetch<AnalyticsDataset>(`/analytics?days=${days}`),
  getOverviewMetrics: () => apiFetch<OverviewMetrics>('/analytics/overview'),
}
