export type StreamMode = 'auto-24-7' | 'scheduled'

export type StreamStatus = 'offline' | 'connecting' | 'live' | 'paused' | 'error'

export type VideoStatusCode = 'ready' | 'processing' | 'failed'

export type VideoCategory = 'Stories' | 'Suspense' | 'Folklore' | 'Relaxing' | 'Kids'

export type VideoResolution = '1280×720' | '1920×1080' | '2560×1440' | '3840×2160'

export type StreamQuality = '720p30' | '1080p60' | '1440p60'

export interface Video {
  id: string
  title: string
  description: string
  category: VideoCategory
  thumbnail: string
  durationSeconds: number
  resolution: VideoResolution
  fileSizeMb: number
  uploadedAt: string
  status: VideoStatusCode
  views: number
  videoUrl?: string
}

export interface Playlist {
  id: string
  name: string
  description: string
  thumbnail: string
  videoIds: string[]
  loop: boolean
  updatedAt: string
}

export interface PlaylistSummary extends Playlist {
  videoCount: number
  totalDurationSeconds: number
}

export type SessionStatus = 'live' | 'completed' | 'failed'

export interface LiveSession {
  id: string
  title: string
  playlistId: string
  playlistName: string
  mode: StreamMode
  startedAt: string
  endedAt: string | null
  durationSeconds: number
  peakViewers: number
  status: SessionStatus
  views: number
  watchTimeHours: number
}

export type ScheduleRecurrence = 'none' | 'daily' | 'weekly'

export type ScheduleStatus = 'scheduled' | 'completed' | 'cancelled'

export interface Schedule {
  id: string
  name: string
  streamTitle: string
  description: string
  playlistId: string
  thumbnail: string
  /** Start date in the schedule's timezone, YYYY-MM-DD */
  date: string
  /** 24h clock, HH:mm */
  startTime: string
  /** End date, YYYY-MM-DD. Equal to `date` for single-day broadcasts. */
  endDate: string
  /** 24h clock, HH:mm */
  endTime: string
  timezone: string
  recurrence: ScheduleRecurrence
  status: ScheduleStatus
}

export interface StreamConfig {
  mode: StreamMode
  playlistId: string
  title: string
  description: string
  thumbnail: string
  quality: StreamQuality
  loop: boolean
}

export interface StreamRuntime {
  status: StreamStatus
  config: StreamConfig
  /** Seconds since the current session went live. */
  elapsedSeconds: number
  /** Seconds into the currently playing video. */
  playbackSeconds: number
}

export type LogLevel = 'info' | 'success' | 'warn' | 'error'

export interface LogEntry {
  id: string
  time: string
  level: LogLevel
  message: string
}

export interface ActivityEvent {
  id: string
  kind: 'started' | 'playlist-completed' | 'recovered' | 'schedule-created' | 'stopped'
  title: string
  detail: string
  timestamp: string
}

export interface MetricPoint {
  label: string
  value: number
}

export interface ViewerPoint {
  label: string
  viewers: number
}

export interface AnalyticsTotals {
  views: number
  watchTimeHours: number
  avgConcurrent: number
  peakConcurrent: number
  liveHours: number
}

export interface StreamPerformanceRow {
  sessionId: string
  title: string
  startedAt: string
  durationSeconds: number
  views: number
  peakViewers: number
  watchTimeHours: number
  status: SessionStatus
}

export interface AnalyticsDataset {
  rangeLabel: string
  totals: AnalyticsTotals
  viewersOverTime: MetricPoint[]
  viewsPerSession: MetricPoint[]
  watchTimeTrend: MetricPoint[]
  durationComparison: MetricPoint[]
  performance: StreamPerformanceRow[]
}

export type ServiceState = 'operational' | 'degraded' | 'down'

export interface SystemService {
  id: string
  name: string
  detail: string
  state: ServiceState
  latencyMs?: number
}

export interface WorkerHealth {
  backend: ServiceState
  worker: ServiceState
  cpuPercent: number
  ramPercent: number
  diskPercent: number
  networkInMbps: number
  networkOutMbps: number
  ffmpeg: {
    state: ServiceState
    pid: number
    fps: number
    bitrateKbps: number
    uptimeSeconds: number
  }
  redis: ServiceState
  supabase: ServiceState
  youtubeApi: ServiceState
  heartbeatSecondsAgo: number
  lastHealthCheckAt: string
  services: SystemService[]
  logs: LogEntry[]
  alerts: { id: string; severity: 'warning' | 'error'; title: string; detail: string; timestamp: string }[]
}

export interface ChannelInfo {
  name: string
  handle: string
  subscribers: number
  connected: boolean
  oauthStatus: 'valid' | 'expired' | 'disconnected'
  connectedAt: string
}

export interface StudioSettings {
  appName: string
  timezone: string
  defaultMode: StreamMode
  defaultQuality: StreamQuality
  defaultPlaylistId: string
  rtmpConfigured: boolean
  autoRecovery: boolean
  autoRecoveryRetries: number
  dashboardNotifications: boolean
  emailNotifications: boolean
  emailOnErrors: boolean
  telegramEnabled: boolean
  telegramHandle: string
  adminName: string
  adminEmail: string
}

export interface UploadVideoInput {
  title: string
  description: string
  category: VideoCategory
  thumbnail: string
  durationSeconds: number
  resolution: VideoResolution
  fileSizeMb: number
  videoUrl?: string
}

export type ShortClipStatus = 'pending' | 'processing' | 'ready' | 'scheduled' | 'published' | 'failed'

export interface ShortClip {
  id: string
  videoId: string
  title: string
  description: string
  startSeconds: number
  endSeconds: number
  durationSeconds: number
  clipUrl?: string
  status: ShortClipStatus
  scheduledAt: string | null
  autoPublish: boolean
  youtubeVideoId?: string
  errorMessage?: string
  createdAt: string
}
