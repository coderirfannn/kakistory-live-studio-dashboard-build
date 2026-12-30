import { NextResponse } from 'next/server'
import { appendLogs, startLiveSession, updateRuntime } from '@/lib/studio-repo'
import { createAndBindYouTubeBroadcast } from '@/lib/youtube-live'
import type { LogEntry, StreamConfig } from '@/types/studio'

function clock(): string {
  return new Date().toTimeString().slice(0, 8)
}

export async function POST(request: Request) {
  try {
    const config = (await request.json()) as StreamConfig
    const logEntries: Omit<LogEntry, 'id'>[] = [
      { time: clock(), level: 'info', message: `Playlist ${config.playlistId || 'none'} queued at ${config.quality}.` },
    ]

    try {
      const yt = await createAndBindYouTubeBroadcast({
        title: config.title,
        description: config.description,
      })
      logEntries.push({
        time: clock(),
        level: 'success',
        message: `YouTube Broadcast ${yt.broadcastId} created & bound (${yt.ingestUrl}).`,
      })
    } catch (ytErr) {
      const msg = ytErr instanceof Error ? ytErr.message : 'YouTube broadcast creation skipped'
      logEntries.push({
        time: clock(),
        level: 'warn',
        message: `YouTube API: ${msg} — using saved RTMP configuration if available.`,
      })
    }

    await updateRuntime({ status: 'live', config, elapsedSeconds: 0, playbackSeconds: 0 })
    const session = await startLiveSession(config)
    logEntries.push({
      time: clock(),
      level: 'success',
      message: `Session ${session.id} is LIVE. Start worker/stream-worker.mjs to push RTMP video.`,
    })

    await appendLogs(logEntries)
    return NextResponse.json({ logs: logEntries, session })
  } catch (error) {
    console.error('POST /api/streaming/start failed:', error)
    return NextResponse.json({ error: 'Failed to start broadcast' }, { status: 500 })
  }
}
