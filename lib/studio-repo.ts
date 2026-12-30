import os from 'node:os'
import { getPool, query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'
import { EMPTY_HEALTH } from '@/lib/studio-constants'
import type {
  ChannelInfo,
  LiveSession,
  LogEntry,
  Playlist,
  Schedule,
  ScheduleStatus,
  ShortClip,
  ShortClipStatus,
  StreamConfig,
  StreamRuntime,
  StudioSettings,
  UploadVideoInput,
  Video,
  VideoStatusCode,
} from '@/types/studio'
import type { PlaylistDraft } from '@/services/playlists.service'
import type { ScheduleDraft } from '@/services/schedule.service'

interface VideoRow {
  id: string
  title: string
  description: string
  category: Video['category']
  thumbnail: string
  duration_seconds: number
  resolution: Video['resolution']
  file_size_mb: number
  uploaded_at: Date | string
  status: VideoStatusCode
  views: number
  video_url?: string | null
}

interface PlaylistRow {
  id: string
  name: string
  description: string
  thumbnail: string
  video_ids: string[]
  loop: boolean
  updated_at: Date | string
}

interface ScheduleRow {
  id: string
  name: string
  stream_title: string
  description: string
  playlist_id: string
  thumbnail: string
  date: string
  start_time: string
  end_date: string
  end_time: string
  timezone: string
  recurrence: Schedule['recurrence']
  status: ScheduleStatus
}

interface SessionRow {
  id: string
  title: string
  playlist_id: string
  playlist_name: string
  mode: LiveSession['mode']
  started_at: Date | string
  ended_at: Date | string | null
  duration_seconds: number
  peak_viewers: number
  status: LiveSession['status']
  views: number
  watch_time_hours: number
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}

function mapVideo(row: VideoRow): Video {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    thumbnail: row.thumbnail,
    durationSeconds: row.duration_seconds,
    resolution: row.resolution,
    fileSizeMb: row.file_size_mb,
    uploadedAt: toIso(row.uploaded_at),
    status: row.status,
    views: row.views,
    videoUrl: row.video_url ?? undefined,
  }
}

function mapPlaylist(row: PlaylistRow): Playlist {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    thumbnail: row.thumbnail,
    videoIds: row.video_ids ?? [],
    loop: row.loop,
    updatedAt: toIso(row.updated_at),
  }
}

function mapSchedule(row: ScheduleRow): Schedule {
  return {
    id: row.id,
    name: row.name,
    streamTitle: row.stream_title,
    description: row.description,
    playlistId: row.playlist_id,
    thumbnail: row.thumbnail,
    date: row.date,
    startTime: row.start_time,
    endDate: row.end_date,
    endTime: row.end_time,
    timezone: row.timezone,
    recurrence: row.recurrence,
    status: row.status,
  }
}

function mapSession(row: SessionRow): LiveSession {
  return {
    id: row.id,
    title: row.title,
    playlistId: row.playlist_id,
    playlistName: row.playlist_name,
    mode: row.mode,
    startedAt: toIso(row.started_at),
    endedAt: row.ended_at ? toIso(row.ended_at) : null,
    durationSeconds: row.duration_seconds,
    peakViewers: row.peak_viewers,
    status: row.status,
    views: row.views,
    watchTimeHours: Number(row.watch_time_hours),
  }
}

export async function listVideos(): Promise<Video[]> {
  await ensureDatabaseInitialized()
  const rows = await query<VideoRow>('SELECT * FROM videos ORDER BY uploaded_at DESC')
  return rows.map(mapVideo)
}

export async function createVideo(input: UploadVideoInput): Promise<Video> {
  await ensureDatabaseInitialized()
  const id = `v-${Date.now().toString(36)}`
  const rows = await query<VideoRow>(
    `INSERT INTO videos (id, title, description, category, thumbnail, duration_seconds, resolution, file_size_mb, status, views, video_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'ready',0,$9)
     RETURNING *`,
    [
      id,
      input.title,
      input.description,
      input.category,
      input.thumbnail,
      input.durationSeconds,
      input.resolution,
      input.fileSizeMb,
      input.videoUrl ?? null,
    ],
  )
  return mapVideo(rows[0])
}

export async function updateVideo(id: string, patch: Partial<Omit<Video, 'id'>>): Promise<Video | null> {
  await ensureDatabaseInitialized()
  const existing = await query<VideoRow>('SELECT * FROM videos WHERE id = $1', [id])
  if (existing.length === 0) return null
  const cur = existing[0]
  const rows = await query<VideoRow>(
    `UPDATE videos
     SET title = $2, description = $3, category = $4, thumbnail = $5, duration_seconds = $6, resolution = $7, file_size_mb = $8, status = $9, views = $10
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.title ?? cur.title,
      patch.description ?? cur.description,
      patch.category ?? cur.category,
      patch.thumbnail ?? cur.thumbnail,
      patch.durationSeconds ?? cur.duration_seconds,
      patch.resolution ?? cur.resolution,
      patch.fileSizeMb ?? cur.file_size_mb,
      patch.status ?? cur.status,
      patch.views ?? cur.views,
    ],
  )
  return mapVideo(rows[0])
}

export async function deleteVideo(id: string): Promise<void> {
  await ensureDatabaseInitialized()
  await query('UPDATE playlists SET video_ids = array_remove(video_ids, $1), updated_at = NOW() WHERE $1 = ANY(video_ids)', [id])
  await query('DELETE FROM videos WHERE id = $1', [id])
}

export async function listPlaylists(): Promise<Playlist[]> {
  await ensureDatabaseInitialized()
  const rows = await query<PlaylistRow>('SELECT * FROM playlists ORDER BY updated_at DESC')
  return rows.map(mapPlaylist)
}

export async function createPlaylist(draft: PlaylistDraft): Promise<Playlist> {
  await ensureDatabaseInitialized()
  const id = `p-${Date.now().toString(36)}`
  const rows = await query<PlaylistRow>(
    `INSERT INTO playlists (id, name, description, thumbnail, video_ids, loop, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,NOW())
     RETURNING *`,
    [id, draft.name, draft.description, draft.thumbnail, draft.videoIds, draft.loop],
  )
  return mapPlaylist(rows[0])
}

export async function updatePlaylist(id: string, patch: Partial<PlaylistDraft>): Promise<Playlist | null> {
  await ensureDatabaseInitialized()
  const existing = await query<PlaylistRow>('SELECT * FROM playlists WHERE id = $1', [id])
  if (existing.length === 0) return null
  const cur = existing[0]
  const rows = await query<PlaylistRow>(
    `UPDATE playlists
     SET name = $2, description = $3, thumbnail = $4, video_ids = $5, loop = $6, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.name ?? cur.name,
      patch.description ?? cur.description,
      patch.thumbnail ?? cur.thumbnail,
      patch.videoIds ?? cur.video_ids,
      patch.loop ?? cur.loop,
    ],
  )
  return mapPlaylist(rows[0])
}

export async function deletePlaylist(id: string): Promise<void> {
  await ensureDatabaseInitialized()
  await query('DELETE FROM playlists WHERE id = $1', [id])
}

export async function listSchedules(): Promise<Schedule[]> {
  await ensureDatabaseInitialized()
  const rows = await query<ScheduleRow>('SELECT * FROM schedules ORDER BY date ASC, start_time ASC')
  return rows.map(mapSchedule)
}

export async function createSchedule(draft: ScheduleDraft): Promise<Schedule> {
  await ensureDatabaseInitialized()
  const id = `s-${Date.now().toString(36)}`
  const rows = await query<ScheduleRow>(
    `INSERT INTO schedules (id, name, stream_title, description, playlist_id, thumbnail, date, start_time, end_date, end_time, timezone, recurrence, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'scheduled')
     RETURNING *`,
    [
      id,
      draft.name,
      draft.streamTitle,
      draft.description,
      draft.playlistId,
      draft.thumbnail,
      draft.date,
      draft.startTime,
      draft.endDate,
      draft.endTime,
      draft.timezone,
      draft.recurrence,
    ],
  )
  return mapSchedule(rows[0])
}

export async function updateSchedule(
  id: string,
  patch: Partial<ScheduleDraft> & { status?: ScheduleStatus },
): Promise<Schedule | null> {
  await ensureDatabaseInitialized()
  const existing = await query<ScheduleRow>('SELECT * FROM schedules WHERE id = $1', [id])
  if (existing.length === 0) return null
  const cur = existing[0]
  const rows = await query<ScheduleRow>(
    `UPDATE schedules
     SET name = $2, stream_title = $3, description = $4, playlist_id = $5, thumbnail = $6,
         date = $7, start_time = $8, end_date = $9, end_time = $10, timezone = $11, recurrence = $12, status = $13
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.name ?? cur.name,
      patch.streamTitle ?? cur.stream_title,
      patch.description ?? cur.description,
      patch.playlistId ?? cur.playlist_id,
      patch.thumbnail ?? cur.thumbnail,
      patch.date ?? cur.date,
      patch.startTime ?? cur.start_time,
      patch.endDate ?? cur.end_date,
      patch.endTime ?? cur.end_time,
      patch.timezone ?? cur.timezone,
      patch.recurrence ?? cur.recurrence,
      patch.status ?? cur.status,
    ],
  )
  return mapSchedule(rows[0])
}

export async function deleteSchedule(id: string): Promise<void> {
  await ensureDatabaseInitialized()
  await query('DELETE FROM schedules WHERE id = $1', [id])
}

export async function listSessions(): Promise<LiveSession[]> {
  await ensureDatabaseInitialized()
  const rows = await query<SessionRow>('SELECT * FROM live_sessions ORDER BY started_at DESC')
  return rows.map(mapSession)
}

export async function getRuntime(): Promise<StreamRuntime> {
  await ensureDatabaseInitialized()
  const rows = await query<{
    status: StreamRuntime['status']
    config: StreamConfig
    elapsed_seconds: number
    playback_seconds: number
  }>("SELECT status, config, elapsed_seconds, playback_seconds FROM stream_runtime WHERE id = 'default'")
  const row = rows[0]
  return {
    status: row.status,
    config: row.config,
    elapsedSeconds: row.elapsed_seconds,
    playbackSeconds: row.playback_seconds,
  }
}

export async function updateRuntime(
  patch: Partial<StreamRuntime> & { config?: StreamConfig },
): Promise<StreamRuntime> {
  await ensureDatabaseInitialized()
  const cur = await getRuntime()
  const next: StreamRuntime = {
    status: patch.status ?? cur.status,
    config: patch.config ?? cur.config,
    elapsedSeconds: patch.elapsedSeconds ?? cur.elapsedSeconds,
    playbackSeconds: patch.playbackSeconds ?? cur.playbackSeconds,
  }
  await query(
    `UPDATE stream_runtime
     SET status = $1, config = $2::jsonb, elapsed_seconds = $3, playback_seconds = $4, updated_at = NOW()
     WHERE id = 'default'`,
    [next.status, JSON.stringify(next.config), next.elapsedSeconds, next.playbackSeconds],
  )
  return next
}

export async function listLogs(limit = 200): Promise<LogEntry[]> {
  await ensureDatabaseInitialized()
  const rows = await query<LogEntry>(
    'SELECT id, time, level, message FROM stream_logs ORDER BY created_at ASC LIMIT $1',
    [limit],
  )
  return rows
}

export async function appendLogs(entries: Omit<LogEntry, 'id'>[]): Promise<LogEntry[]> {
  await ensureDatabaseInitialized()
  const inserted: LogEntry[] = []
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]
    const id = `log-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 6)}`
    await query('INSERT INTO stream_logs (id, time, level, message) VALUES ($1,$2,$3,$4)', [
      id,
      entry.time,
      entry.level,
      entry.message,
    ])
    inserted.push({ id, ...entry })
  }
  return inserted
}

export async function clearLogs(): Promise<void> {
  await ensureDatabaseInitialized()
  await query('DELETE FROM stream_logs')
}

export async function startLiveSession(config: StreamConfig): Promise<LiveSession> {
  await ensureDatabaseInitialized()
  const playlists = await listPlaylists()
  const playlist = playlists.find((p) => p.id === config.playlistId)
  const id = `SES-${Date.now().toString(36).toUpperCase()}`
  const rows = await query<SessionRow>(
    `INSERT INTO live_sessions (id, title, playlist_id, playlist_name, mode, started_at, ended_at, duration_seconds, peak_viewers, status, views, watch_time_hours)
     VALUES ($1,$2,$3,$4,$5,NOW(),NULL,0,0,'live',0,0)
     RETURNING *`,
    [id, config.title || 'Live Stream', config.playlistId, playlist?.name ?? 'Default Playlist', config.mode],
  )
  return mapSession(rows[0])
}

export async function stopActiveLiveSession(): Promise<void> {
  await ensureDatabaseInitialized()
  await query(
    `UPDATE live_sessions
     SET status = 'completed',
         ended_at = NOW(),
         duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM (NOW() - started_at))::integer)
     WHERE status = 'live'`,
  )
}

export async function getSettingsAndChannel(): Promise<{ settings: StudioSettings; channel: ChannelInfo }> {
  await ensureDatabaseInitialized()
  const rows = await query<{ settings: StudioSettings; channel: ChannelInfo }>(
    "SELECT settings, channel FROM studio_settings WHERE id = 'default'",
  )
  return rows[0]
}

export async function updateSettings(patch: Partial<StudioSettings>): Promise<StudioSettings> {
  const { settings } = await getSettingsAndChannel()
  const next = { ...settings, ...patch }
  await query("UPDATE studio_settings SET settings = $1::jsonb, updated_at = NOW() WHERE id = 'default'", [
    JSON.stringify(next),
  ])
  return next
}

export async function updateChannel(patch: Partial<ChannelInfo>): Promise<ChannelInfo> {
  const { channel } = await getSettingsAndChannel()
  const next = { ...channel, ...patch }
  await query("UPDATE studio_settings SET channel = $1::jsonb, updated_at = NOW() WHERE id = 'default'", [
    JSON.stringify(next),
  ])
  return next
}

export async function getBootstrapSnapshot() {
  const start = Date.now()
  await ensureDatabaseInitialized()
  const rows = await query<{
    videos: VideoRow[]
    playlists: PlaylistRow[]
    schedules: ScheduleRow[]
    sessions: SessionRow[]
    logs: LogEntry[]
    runtime: {
      status: StreamRuntime['status']
      config: StreamConfig
      elapsed_seconds: number
      playback_seconds: number
    } | null
    studio: { settings: StudioSettings; channel: ChannelInfo } | null
  }>(`
    SELECT
      COALESCE((SELECT json_agg(v ORDER BY v.uploaded_at DESC) FROM videos v), '[]'::json) AS videos,
      COALESCE((SELECT json_agg(p ORDER BY p.updated_at DESC) FROM playlists p), '[]'::json) AS playlists,
      COALESCE((SELECT json_agg(s ORDER BY s.date ASC, s.start_time ASC) FROM schedules s), '[]'::json) AS schedules,
      COALESCE((SELECT json_agg(ls ORDER BY ls.started_at DESC) FROM live_sessions ls), '[]'::json) AS sessions,
      COALESCE((SELECT json_agg(l ORDER BY l.created_at ASC) FROM (SELECT id, time, level, message, created_at FROM stream_logs ORDER BY created_at DESC LIMIT 200) l), '[]'::json) AS logs,
      (SELECT row_to_json(r) FROM (SELECT status, config, elapsed_seconds, playback_seconds FROM stream_runtime WHERE id = 'default') r) AS runtime,
      (SELECT row_to_json(st) FROM (SELECT settings, channel FROM studio_settings WHERE id = 'default') st) AS studio
  `)
  const dbLatencyMs = Date.now() - start
  const pool = getPool()

  const row = rows[0]
  const runtime = row.runtime
    ? {
        status: row.runtime.status,
        config: row.runtime.config,
        elapsedSeconds: row.runtime.elapsed_seconds,
        playbackSeconds: row.runtime.playback_seconds,
      }
    : null
  const logs = row.logs ?? []
  const channel = row.studio?.channel ?? null
  const totalMem = os.totalmem()
  const freeMem = os.freemem()
  const ramPercent = totalMem > 0 ? Math.round(((totalMem - freeMem) / totalMem) * 100) : 0

  const health = {
    ...EMPTY_HEALTH,
    backend: 'operational' as const,
    worker: 'operational' as const,
    cpuPercent: Math.min(100, Math.max(1, Math.round(((os.loadavg()[0] ?? 0) / Math.max(1, os.cpus().length)) * 100))),
    ramPercent,
    ffmpeg: {
      ...EMPTY_HEALTH.ffmpeg,
      state: runtime?.status === 'live' ? ('operational' as const) : ('degraded' as const),
      pid: runtime?.status === 'live' ? process.pid : 0,
      fps: runtime?.status === 'live' ? 60 : 0,
      bitrateKbps: runtime?.status === 'live' ? 6000 : 0,
      uptimeSeconds: runtime?.elapsedSeconds ?? 0,
    },
    redis: 'operational' as const,
    supabase: 'operational' as const,
    youtubeApi: channel?.connected ? ('operational' as const) : ('degraded' as const),
    heartbeatSecondsAgo: 1,
    lastHealthCheckAt: new Date().toISOString(),
    services: [
      { id: 'backend', name: 'Backend API', detail: 'Next.js Route Handlers · live', state: 'operational' as const, latencyMs: Math.max(1, dbLatencyMs) },
      {
        id: 'supabase',
        name: 'Supabase Postgres',
        detail: `aws-1-eu-west-1 · pool ${pool.totalCount} / 3 connections`,
        state: 'operational' as const,
        latencyMs: dbLatencyMs,
      },
      {
        id: 'youtube',
        name: 'YouTube Channel',
        detail: channel?.connected ? `Connected (${channel.handle})` : 'Not connected',
        state: channel?.connected ? ('operational' as const) : ('degraded' as const),
      },
    ],
    logs: logs.slice(-8).reverse(),
  }

  return {
    videos: (row.videos ?? []).map(mapVideo),
    playlists: (row.playlists ?? []).map(mapPlaylist),
    schedules: (row.schedules ?? []).map(mapSchedule),
    sessions: (row.sessions ?? []).map(mapSession),
    logs,
    runtime,
    settings: row.studio?.settings ?? null,
    channel,
    health,
  }
}

interface ShortClipRow {
  id: string
  video_id: string
  title: string
  description: string
  start_seconds: number
  end_seconds: number
  duration_seconds: number
  clip_url: string | null
  status: ShortClipStatus
  scheduled_at: Date | string | null
  auto_publish: boolean
  youtube_video_id: string | null
  error_message: string | null
  created_at: Date | string
}

function mapShortClip(row: ShortClipRow): ShortClip {
  return {
    id: row.id,
    videoId: row.video_id,
    title: row.title,
    description: row.description,
    startSeconds: row.start_seconds,
    endSeconds: row.end_seconds,
    durationSeconds: row.duration_seconds,
    clipUrl: row.clip_url ?? undefined,
    status: row.status,
    scheduledAt: row.scheduled_at ? toIso(row.scheduled_at) : null,
    autoPublish: row.auto_publish,
    youtubeVideoId: row.youtube_video_id ?? undefined,
    errorMessage: row.error_message ?? undefined,
    createdAt: toIso(row.created_at),
  }
}

export async function listShortClips(videoId?: string): Promise<ShortClip[]> {
  await ensureDatabaseInitialized()
  const rows = videoId
    ? await query<ShortClipRow>('SELECT * FROM short_clips WHERE video_id = $1 ORDER BY start_seconds ASC', [videoId])
    : await query<ShortClipRow>('SELECT * FROM short_clips ORDER BY created_at DESC, start_seconds ASC')
  return rows.map(mapShortClip)
}

export async function getShortClip(id: string): Promise<ShortClip | null> {
  await ensureDatabaseInitialized()
  const rows = await query<ShortClipRow>('SELECT * FROM short_clips WHERE id = $1 LIMIT 1', [id])
  return rows[0] ? mapShortClip(rows[0]) : null
}

export async function createShortClips(
  clips: Array<Omit<ShortClip, 'createdAt' | 'clipUrl' | 'youtubeVideoId' | 'errorMessage'>>,
): Promise<ShortClip[]> {
  await ensureDatabaseInitialized()
  const created: ShortClip[] = []
  for (const c of clips) {
    const rows = await query<ShortClipRow>(
      `INSERT INTO short_clips (id, video_id, title, description, start_seconds, end_seconds, duration_seconds, status, scheduled_at, auto_publish)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        c.id,
        c.videoId,
        c.title,
        c.description,
        c.startSeconds,
        c.endSeconds,
        c.durationSeconds,
        c.status,
        c.scheduledAt,
        c.autoPublish,
      ],
    )
    created.push(mapShortClip(rows[0]))
  }
  return created
}

export async function updateShortClip(
  id: string,
  patch: Partial<Pick<ShortClip, 'title' | 'description' | 'scheduledAt' | 'autoPublish' | 'status' | 'youtubeVideoId' | 'errorMessage'>>,
): Promise<ShortClip | null> {
  await ensureDatabaseInitialized()
  const existing = await query<ShortClipRow>('SELECT * FROM short_clips WHERE id = $1', [id])
  if (existing.length === 0) return null
  const cur = existing[0]
  const rows = await query<ShortClipRow>(
    `UPDATE short_clips
     SET title = $2, description = $3, scheduled_at = $4, auto_publish = $5, status = $6, youtube_video_id = $7, error_message = $8
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.title ?? cur.title,
      patch.description ?? cur.description,
      patch.scheduledAt !== undefined ? patch.scheduledAt : cur.scheduled_at,
      patch.autoPublish ?? cur.auto_publish,
      patch.status ?? cur.status,
      patch.youtubeVideoId !== undefined ? patch.youtubeVideoId : cur.youtube_video_id,
      patch.errorMessage !== undefined ? patch.errorMessage : cur.error_message,
    ],
  )
  return mapShortClip(rows[0])
}

export async function deleteShortClip(id: string): Promise<void> {
  await ensureDatabaseInitialized()
  await query('DELETE FROM short_clips WHERE id = $1', [id])
}
