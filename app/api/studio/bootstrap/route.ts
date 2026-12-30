import { NextResponse } from 'next/server'
import {
  getRuntime,
  getSettingsAndChannel,
  listLogs,
  listPlaylists,
  listSchedules,
  listSessions,
  listVideos,
} from '@/lib/studio-repo'

export async function GET() {
  try {
    const [videos, playlists, schedules, sessions, settingsAndChannel, logs, runtime] = await Promise.all([
      listVideos(),
      listPlaylists(),
      listSchedules(),
      listSessions(),
      getSettingsAndChannel(),
      listLogs(),
      getRuntime(),
    ])

    return NextResponse.json({
      videos,
      playlists,
      schedules,
      sessions,
      channel: settingsAndChannel.channel,
      settings: settingsAndChannel.settings,
      logs,
      runtime,
    })
  } catch (error) {
    console.error('GET /api/studio/bootstrap failed:', error)
    return NextResponse.json({ error: 'Failed to load studio state' }, { status: 500 })
  }
}
