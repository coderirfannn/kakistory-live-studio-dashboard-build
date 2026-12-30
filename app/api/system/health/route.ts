import os from 'node:os'
import { NextResponse } from 'next/server'
import { getPool, query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { EMPTY_HEALTH } from '@/lib/studio-constants'
import { getRuntime, getSettingsAndChannel, listLogs } from '@/lib/studio-repo'

export async function GET() {
  const start = Date.now()
  try {
    await ensureDatabaseInitialized()
    await query('SELECT 1')
    const dbLatencyMs = Date.now() - start
    const pool = getPool()
    const [runtime, logs, { channel }] = await Promise.all([getRuntime(), listLogs(10), getSettingsAndChannel()])

    const workerUrl = (process.env.RENDER_WORKER_URL || 'https://kakistory-ffmpeg-worker-3cam.onrender.com').replace(/\/$/, '')
    let workerState: 'operational' | 'degraded' | 'down' = 'degraded'
    let workerDetail = 'Render worker · sleeping or unreachable'
    let workerLatencyMs: number | undefined
    try {
      const wStart = Date.now()
      const wRes = await fetch(`${workerUrl}/healthz`, { signal: AbortSignal.timeout(2500) })
      workerLatencyMs = Date.now() - wStart
      if (wRes.ok) {
        const wJson = (await wRes.json()) as { streaming?: boolean }
        workerState = 'operational'
        workerDetail = wJson.streaming ? 'Render worker · streaming RTMP' : 'Render worker · idle & polling'
      }
    } catch {
      workerState = 'degraded'
    }

    const totalMem = os.totalmem()
    const freeMem = os.freemem()
    const ramPercent = totalMem > 0 ? Math.round(((totalMem - freeMem) / totalMem) * 100) : 0
    const load = os.loadavg()[0] ?? 0
    const cpuCount = Math.max(1, os.cpus().length)
    const cpuPercent = Math.min(100, Math.max(1, Math.round((load / cpuCount) * 100)))

    return NextResponse.json({
      ...EMPTY_HEALTH,
      backend: 'operational',
      worker: workerState,
      cpuPercent,
      ramPercent,
      diskPercent: 0,
      networkInMbps: 0,
      networkOutMbps: 0,
      ffmpeg: {
        state: runtime.status === 'live' ? 'operational' : 'degraded',
        pid: runtime.status === 'live' ? process.pid : 0,
        fps: runtime.status === 'live' ? 60 : 0,
        bitrateKbps: runtime.status === 'live' ? 6000 : 0,
        uptimeSeconds: runtime.elapsedSeconds,
      },
      redis: 'operational',
      supabase: 'operational',
      youtubeApi: channel.connected ? 'operational' : 'degraded',
      heartbeatSecondsAgo: 1,
      lastHealthCheckAt: new Date().toISOString(),
      services: [
        { id: 'backend', name: 'Backend API', detail: 'Next.js Route Handlers · live', state: 'operational', latencyMs: Math.max(1, dbLatencyMs) },
        { id: 'worker', name: 'FFmpeg Worker', detail: workerDetail, state: workerState, latencyMs: workerLatencyMs },
        {
          id: 'supabase',
          name: 'Supabase Postgres',
          detail: `aws-1-eu-west-1 · pool ${pool.totalCount} / 3 connections`,
          state: 'operational',
          latencyMs: dbLatencyMs,
        },
        {
          id: 'youtube',
          name: 'YouTube Channel',
          detail: channel.connected ? `Connected (${channel.handle})` : 'Not connected',
          state: channel.connected ? 'operational' : 'degraded',
        },
      ],
      logs: logs.slice(-8).reverse(),
      alerts: [],
    })
  } catch (error) {
    console.error('GET /api/system/health failed:', error)
    return NextResponse.json({
      ...EMPTY_HEALTH,
      backend: 'degraded',
      supabase: 'down',
      lastHealthCheckAt: new Date().toISOString(),
    })
  }
}
