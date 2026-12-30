import { buildAnalytics, buildViewerSeries, OVERVIEW_METRICS, type ViewerRange } from '@/lib/mock-data'
import type { AnalyticsDataset, ViewerPoint } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export interface AnalyticsService {
  getViewerSeries(range: ViewerRange): Promise<ViewerPoint[]>
  getAnalytics(days: number): Promise<AnalyticsDataset>
  getOverviewMetrics(): Promise<typeof OVERVIEW_METRICS>
}

/**
 * Demo analytics. These numbers are generated locally and are NOT read from
 * YouTube Analytics. A real implementation calls the YouTube Analytics API
 * server-side (viewer metrics need channel-owner OAuth) and returns the same
 * shapes.
 */
function createMockAnalyticsService(): AnalyticsService {
  return {
    async getViewerSeries(range) {
      await mockDelay(180)
      return buildViewerSeries(range)
    },
    async getAnalytics(days) {
      await mockDelay(240)
      return buildAnalytics(days)
    },
    async getOverviewMetrics() {
      await mockDelay(120)
      return { ...OVERVIEW_METRICS }
    },
  }
}

function createHttpAnalyticsService(): AnalyticsService {
  return {
    getViewerSeries: (range) => apiFetch<ViewerPoint[]>(`/analytics/viewers?range=${range}`),
    getAnalytics: (days) => apiFetch<AnalyticsDataset>(`/analytics?days=${days}`),
    getOverviewMetrics: () => apiFetch<typeof OVERVIEW_METRICS>('/analytics/overview'),
  }
}

export const AnalyticsService: AnalyticsService = IS_DEMO_MODE
  ? createMockAnalyticsService()
  : createHttpAnalyticsService()
