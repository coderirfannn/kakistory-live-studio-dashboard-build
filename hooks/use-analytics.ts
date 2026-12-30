'use client'

import useSWR from 'swr'

import type { ViewerRange } from '@/lib/studio-constants'
import { AnalyticsService } from '@/services'

export function useViewerSeries(range: ViewerRange) {
  return useSWR(['viewer-series', range], () => AnalyticsService.getViewerSeries(range), {
    revalidateOnFocus: false,
  })
}

export function useAnalytics(days: number) {
  return useSWR(['analytics', days], () => AnalyticsService.getAnalytics(days), {
    revalidateOnFocus: false,
    keepPreviousData: true,
  })
}
