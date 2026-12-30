import { NextResponse } from 'next/server'
import { listSessions } from '@/lib/studio-repo'
import type { AnalyticsDataset, MetricPoint } from '@/types/studio'

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDateLabel(date: Date): string {
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = Math.max(1, Number(searchParams.get('days') ?? '30') || 30)
    const cutoff = Date.now() - days * 24 * 3600 * 1000

    const sessions = await listSessions()
    const inWindow = sessions.filter((s) => new Date(s.startedAt).getTime() >= cutoff)
    const completed = inWindow.filter((s) => s.status === 'completed')

    const totalViews = inWindow.reduce((sum, s) => sum + s.views, 0)
    const totalWatchTime = Math.round(inWindow.reduce((sum, s) => sum + s.watchTimeHours, 0))
    const liveHours = Math.round(inWindow.reduce((sum, s) => sum + s.durationSeconds, 0) / 3600)
    const peakConcurrent = inWindow.length > 0 ? Math.max(...inWindow.map((s) => s.peakViewers)) : 0
    const avgConcurrent =
      inWindow.length > 0
        ? Math.round(inWindow.reduce((sum, s) => sum + s.peakViewers * 0.6, 0) / inWindow.length)
        : 0

    const ordered = [...inWindow].reverse()
    const viewersOverTime: MetricPoint[] = ordered.map((s) => ({
      label: formatDateLabel(new Date(s.startedAt)),
      value: s.peakViewers,
    }))
    const viewsPerSession: MetricPoint[] = ordered.map((s) => ({
      label: s.id,
      value: s.views,
    }))
    const watchTimeTrend: MetricPoint[] = ordered.map((s) => ({
      label: formatDateLabel(new Date(s.startedAt)),
      value: Number(s.watchTimeHours.toFixed(1)),
    }))
    const durationComparison: MetricPoint[] = completed
      .slice(0, 8)
      .reverse()
      .map((s) => ({
        label: s.id,
        value: Number((s.durationSeconds / 3600).toFixed(1)),
      }))

    const dataset: AnalyticsDataset = {
      rangeLabel:
        days === 7 ? 'Last 7 days' : days === 30 ? 'Last 30 days' : days === 90 ? 'Last 90 days' : `Last ${days} days`,
      totals: {
        views: totalViews,
        watchTimeHours: totalWatchTime,
        avgConcurrent,
        peakConcurrent,
        liveHours,
      },
      viewersOverTime,
      viewsPerSession,
      watchTimeTrend,
      durationComparison,
      performance: inWindow.slice(0, 10).map((s) => ({
        sessionId: s.id,
        title: s.title,
        startedAt: s.startedAt,
        durationSeconds: s.durationSeconds,
        views: s.views,
        peakViewers: s.peakViewers,
        watchTimeHours: s.watchTimeHours,
        status: s.status,
      })),
    }

    return NextResponse.json(dataset)
  } catch (error) {
    console.error('GET /api/analytics failed:', error)
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 })
  }
}
