import type { ChannelInfo, StreamConfig, StudioSettings, WorkerHealth } from '@/types/studio'

export const THUMBNAILS = [
  '/thumbnails/story-01.png',
  '/thumbnails/story-02.png',
  '/thumbnails/story-03.png',
  '/thumbnails/story-04.png',
  '/thumbnails/story-05.png',
  '/thumbnails/story-06.png',
] as const

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@KakiStoryChannel'

export const DEFAULT_CHANNEL_INFO: ChannelInfo = {
  name: 'KakiStoryChannel',
  handle: '@KakiStoryChannel',
  subscribers: 0,
  connected: false,
  oauthStatus: 'disconnected',
  connectedAt: '',
}

export const INITIAL_STREAM_CONFIG: StreamConfig = {
  mode: 'auto-24-7',
  playlistId: '',
  title: 'KakiStoryChannel Live Stream',
  description: '',
  thumbnail: '/thumbnails/story-01.png',
  quality: '1080p60',
  loop: true,
}

export const DEFAULT_SETTINGS: StudioSettings = {
  appName: 'KakiStory Live Studio',
  timezone: 'Asia/Kolkata',
  defaultMode: 'auto-24-7',
  defaultQuality: '1080p60',
  defaultPlaylistId: '',
  rtmpConfigured: false,
  autoRecovery: true,
  autoRecoveryRetries: 3,
  dashboardNotifications: true,
  emailNotifications: false,
  emailOnErrors: true,
  telegramEnabled: false,
  telegramHandle: '',
  adminName: 'Admin',
  adminEmail: 'admin@kakistory.in',
}

export const EMPTY_HEALTH: WorkerHealth = {
  backend: 'operational',
  worker: 'operational',
  cpuPercent: 0,
  ramPercent: 0,
  diskPercent: 0,
  networkInMbps: 0,
  networkOutMbps: 0,
  ffmpeg: {
    state: 'degraded',
    pid: 0,
    fps: 0,
    bitrateKbps: 0,
    uptimeSeconds: 0,
  },
  redis: 'operational',
  supabase: 'operational',
  youtubeApi: 'operational',
  heartbeatSecondsAgo: 0,
  lastHealthCheckAt: new Date(0).toISOString(),
  services: [],
  logs: [],
  alerts: [],
}

export const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'UTC',
] as const

export type ViewerRange = '24h' | '7d' | '30d'

export const VIEWER_RANGE_LABELS: Record<ViewerRange, string> = {
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
}

export const ANALYTICS_RANGES = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
] as const
