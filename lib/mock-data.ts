import type {
  ActivityEvent,
  AnalyticsDataset,
  ChannelInfo,
  LiveSession,
  LogEntry,
  MetricPoint,
  Playlist,
  Schedule,
  StreamConfig,
  StudioSettings,
  Video,
  ViewerPoint,
  WorkerHealth,
} from '@/types/studio'

/** Fixed clock so demo data is deterministic between server and client renders. */
export const DEMO_NOW_ISO = '2026-12-30T18:30:00+05:30'
export const DEMO_NOW = new Date(DEMO_NOW_ISO)

export const THUMBNAILS = [
  '/thumbnails/story-01.png',
  '/thumbnails/story-02.png',
  '/thumbnails/story-03.png',
  '/thumbnails/story-04.png',
  '/thumbnails/story-05.png',
  '/thumbnails/story-06.png',
] as const

export const CHANNEL_INFO: ChannelInfo = {
  name: 'KakiStoryChannel',
  handle: '@KakiStoryChannel',
  subscribers: 184_320,
  connected: true,
  oauthStatus: 'valid',
  connectedAt: '2026-08-14T10:12:00+05:30',
}

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@KakiStoryChannel'

export const DEMO_VIDEOS: Video[] = [
  {
    id: 'v1',
    title: 'The Lantern of Old Kaki Street',
    description:
      'Every evening an old lantern keeper lights a single lamp for a street that no longer exists on any map. Tonight, someone knocks.',
    category: 'Stories',
    thumbnail: '/thumbnails/story-01.png',
    durationSeconds: 624,
    resolution: '1920×1080',
    fileSizeMb: 842,
    uploadedAt: '2026-11-02T14:22:00+05:30',
    status: 'ready',
    views: 48_210,
  },
  {
    id: 'v2',
    title: 'She Never Left the Train',
    description:
      'A night train to Nagpur, an empty berth that stays reserved, and a conductor who insists nobody booked it.',
    category: 'Suspense',
    thumbnail: '/thumbnails/story-04.png',
    durationSeconds: 1092,
    resolution: '1920×1080',
    fileSizeMb: 1434,
    uploadedAt: '2026-11-08T20:05:00+05:30',
    status: 'ready',
    views: 61_904,
  },
  {
    id: 'v3',
    title: 'The Village That Sleeps at Nine',
    description:
      'In Kesarpur the lights go out at nine sharp. A newcomer breaks the rule and learns why the village keeps its curfew.',
    category: 'Folklore',
    thumbnail: '/thumbnails/story-02.png',
    durationSeconds: 768,
    resolution: '1920×1080',
    fileSizeMb: 986,
    uploadedAt: '2026-11-14T11:40:00+05:30',
    status: 'ready',
    views: 37_440,
  },
  {
    id: 'v4',
    title: "The Watchmaker's Last Secret",
    description:
      'A dusty shop, a clock that runs backwards, and one final order the watchmaker never delivered.',
    category: 'Suspense',
    thumbnail: '/thumbnails/story-03.png',
    durationSeconds: 936,
    resolution: '1920×1080',
    fileSizeMb: 1180,
    uploadedAt: '2026-11-19T09:15:00+05:30',
    status: 'ready',
    views: 29_870,
  },
  {
    id: 'v5',
    title: 'Rain on the Rooftops',
    description:
      'Two strangers share a rooftop terrace during the first monsoon storm and trade the stories they never told anyone.',
    category: 'Stories',
    thumbnail: '/thumbnails/story-05.png',
    durationSeconds: 1325,
    resolution: '1920×1080',
    fileSizeMb: 1690,
    uploadedAt: '2026-11-22T18:50:00+05:30',
    status: 'ready',
    views: 33_215,
  },
  {
    id: 'v6',
    title: 'Moon Tales for Little Listeners',
    description:
      'A gentle bedtime collection: the moon borrows a lantern, a fox learns to share, and the stars find their places.',
    category: 'Kids',
    thumbnail: '/thumbnails/story-06.png',
    durationSeconds: 522,
    resolution: '1280×720',
    fileSizeMb: 410,
    uploadedAt: '2026-11-25T07:30:00+05:30',
    status: 'ready',
    views: 22_108,
  },
  {
    id: 'v7',
    title: "The Storyteller's Fire",
    description:
      'A traveling storyteller arrives in a valley without winter and lights a fire that brings back the cold—and the stories with it.',
    category: 'Stories',
    thumbnail: '/thumbnails/story-01.png',
    durationSeconds: 850,
    resolution: '1920×1080',
    fileSizeMb: 1042,
    uploadedAt: '2026-12-01T15:10:00+05:30',
    status: 'ready',
    views: 26_540,
  },
  {
    id: 'v8',
    title: 'Midnight Library Whispers',
    description:
      'The reading room closes at ten. The librarian swears she hears pages turning at midnight, from a shelf that was sealed in 1974.',
    category: 'Suspense',
    thumbnail: '/thumbnails/story-03.png',
    durationSeconds: 1230,
    resolution: '2560×1440',
    fileSizeMb: 2150,
    uploadedAt: '2026-12-04T21:00:00+05:30',
    status: 'ready',
    views: 41_760,
  },
  {
    id: 'v9',
    title: 'Echoes of the Pine Forest',
    description:
      'Hunters say the forest answers when you call. A boy from the border village calls twice.',
    category: 'Folklore',
    thumbnail: '/thumbnails/story-02.png',
    durationSeconds: 715,
    resolution: '1920×1080',
    fileSizeMb: 902,
    uploadedAt: '2026-12-09T12:20:00+05:30',
    status: 'ready',
    views: 18_960,
  },
  {
    id: 'v10',
    title: 'The Monsoon Letter',
    description:
      'A letter posted in 1987 arrives during a cloudburst, addressed to a house number that no longer exists.',
    category: 'Stories',
    thumbnail: '/thumbnails/story-04.png',
    durationSeconds: 1008,
    resolution: '1920×1080',
    fileSizeMb: 1290,
    uploadedAt: '2026-12-14T17:45:00+05:30',
    status: 'ready',
    views: 24_301,
  },
  {
    id: 'v11',
    title: 'The Ninth Floor',
    description:
      'The lift panel in his new office building only lists eight floors. The ninth button shows up after midnight.',
    category: 'Suspense',
    thumbnail: '/thumbnails/story-05.png',
    durationSeconds: 1514,
    resolution: '2560×1440',
    fileSizeMb: 2480,
    uploadedAt: '2026-12-19T22:10:00+05:30',
    status: 'ready',
    views: 55_120,
  },
  {
    id: 'v12',
    title: 'When the Stars Were Lanterns',
    description:
      'A bedtime fable about the night the sky ran out of light and the children of the village hung up their lanterns.',
    category: 'Kids',
    thumbnail: '/thumbnails/story-06.png',
    durationSeconds: 570,
    resolution: '1280×720',
    fileSizeMb: 452,
    uploadedAt: '2026-12-23T08:00:00+05:30',
    status: 'ready',
    views: 14_780,
  },
  {
    id: 'v13',
    title: 'The Wandering Fiddle — Part II',
    description: 'Second chapter of the wandering musician arc. Uploaded from the studio archive.',
    category: 'Folklore',
    thumbnail: '/thumbnails/story-02.png',
    durationSeconds: 934,
    resolution: '1920×1080',
    fileSizeMb: 1194,
    uploadedAt: '2026-12-30T16:05:00+05:30',
    status: 'processing',
    views: 0,
  },
]

export const DEMO_PLAYLISTS: Playlist[] = [
  {
    id: 'p1',
    name: 'Midnight Stories Marathon',
    description: 'The flagship loop. Long-form stories back to back for the 24/7 auto stream.',
    thumbnail: '/thumbnails/story-01.png',
    videoIds: ['v1', 'v2', 'v3', 'v5', 'v7', 'v8', 'v10', 'v11'],
    loop: true,
    updatedAt: '2026-12-28T21:15:00+05:30',
  },
  {
    id: 'p2',
    name: 'Folklore & Village Tales',
    description: 'Folk stories from the valley — the Saturday night regulars.',
    thumbnail: '/thumbnails/story-02.png',
    videoIds: ['v3', 'v9', 'v7', 'v1'],
    loop: true,
    updatedAt: '2026-12-26T10:30:00+05:30',
  },
  {
    id: 'p3',
    name: 'Suspense After Dark',
    description: 'Slower, colder, stranger. Scheduled late-night broadcasts.',
    thumbnail: '/thumbnails/story-03.png',
    videoIds: ['v2', 'v4', 'v8', 'v11'],
    loop: false,
    updatedAt: '2026-12-24T19:40:00+05:30',
  },
  {
    id: 'p4',
    name: 'Bedtime for Little Listeners',
    description: 'Short, calm stories for the evening wind-down.',
    thumbnail: '/thumbnails/story-06.png',
    videoIds: ['v6', 'v12'],
    loop: true,
    updatedAt: '2026-12-23T09:10:00+05:30',
  },
  {
    id: 'p5',
    name: 'Rainy Day Relaxation',
    description: 'Monsoon stories with long intros and quiet pacing.',
    thumbnail: '/thumbnails/story-04.png',
    videoIds: ['v5', 'v10', 'v9'],
    loop: false,
    updatedAt: '2026-12-20T16:25:00+05:30',
  },
]

export const DEMO_SCHEDULES: Schedule[] = [
  {
    id: 's1',
    name: "New Year's Eve Story Marathon",
    streamTitle: 'KakiStory · New Year Stories All Night',
    description: 'Eight hours of stories across the year-end countdown. Loop enabled.',
    playlistId: 'p1',
    thumbnail: '/thumbnails/story-01.png',
    date: '2026-12-31',
    endDate: '2027-01-01',
    startTime: '21:00',
    endTime: '00:30',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'scheduled',
  },
  {
    id: 's2',
    name: 'Weekend Folklore Live',
    streamTitle: 'KakiStory · Folklore & Village Tales',
    description: 'Weekly Sunday evening slot from the village archive.',
    playlistId: 'p2',
    thumbnail: '/thumbnails/story-02.png',
    date: '2027-01-03',
    endDate: '2027-01-03',
    startTime: '19:00',
    endTime: '21:00',
    timezone: 'Asia/Kolkata',
    recurrence: 'weekly',
    status: 'scheduled',
  },
  {
    id: 's3',
    name: 'Suspense After Dark #42',
    streamTitle: 'KakiStory · Suspense After Dark',
    description: 'Episode 42 with two new story intros.',
    playlistId: 'p3',
    thumbnail: '/thumbnails/story-03.png',
    date: '2027-01-05',
    endDate: '2027-01-05',
    startTime: '20:30',
    endTime: '22:30',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'scheduled',
  },
  {
    id: 's4',
    name: 'Bedtime Stories Live',
    streamTitle: 'KakiStory · Bedtime for Little Listeners',
    description: 'Daily wind-down broadcast for the kids segment.',
    playlistId: 'p4',
    thumbnail: '/thumbnails/story-06.png',
    date: '2027-01-06',
    endDate: '2027-01-06',
    startTime: '19:30',
    endTime: '20:15',
    timezone: 'Asia/Kolkata',
    recurrence: 'daily',
    status: 'scheduled',
  },
  {
    id: 's5',
    name: 'Rainy Day Read-Along',
    streamTitle: 'KakiStory · Rainy Day Relaxation',
    description: 'Quiet monsoon pacing with viewer story requests.',
    playlistId: 'p5',
    thumbnail: '/thumbnails/story-04.png',
    date: '2027-01-08',
    endDate: '2027-01-08',
    startTime: '17:00',
    endTime: '19:00',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'scheduled',
  },
  {
    id: 's6',
    name: 'Christmas Story Night',
    streamTitle: 'KakiStory · Christmas Story Night',
    description: 'Replay available in Stream History.',
    playlistId: 'p1',
    thumbnail: '/thumbnails/story-01.png',
    date: '2026-12-25',
    endDate: '2026-12-25',
    startTime: '20:00',
    endTime: '23:00',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'completed',
  },
  {
    id: 's7',
    name: 'Winter Tales Evening',
    streamTitle: 'KakiStory · Winter Tales Evening',
    description: 'Folklore special with the top four stories of the year.',
    playlistId: 'p2',
    thumbnail: '/thumbnails/story-02.png',
    date: '2026-12-27',
    endDate: '2026-12-27',
    startTime: '19:00',
    endTime: '21:30',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'completed',
  },
  {
    id: 's8',
    name: 'Late Night Folk Roundup',
    streamTitle: 'KakiStory · Late Night Folk Roundup',
    description: 'Cancelled — host unavailable.',
    playlistId: 'p2',
    thumbnail: '/thumbnails/story-02.png',
    date: '2026-12-28',
    endDate: '2026-12-28',
    startTime: '22:00',
    endTime: '23:30',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'cancelled',
  },
  {
    id: 's9',
    name: 'Boxing Day Marathon',
    streamTitle: 'KakiStory · Boxing Day Stories',
    description: 'Cancelled — replaced by the Christmas Story Night replay.',
    playlistId: 'p5',
    thumbnail: '/thumbnails/story-04.png',
    date: '2026-12-26',
    endDate: '2026-12-26',
    startTime: '12:00',
    endTime: '15:00',
    timezone: 'Asia/Kolkata',
    recurrence: 'none',
    status: 'cancelled',
  },
]

export const INITIAL_STREAM_CONFIG: StreamConfig = {
  mode: 'auto-24-7',
  playlistId: 'p1',
  title: 'KakiStory Midnight Stories — 24/7 LIVE',
  description:
    'Continuous storytelling from the KakiStory archive. Stories loop all day and all night — drop in anytime.',
  thumbnail: '/thumbnails/story-01.png',
  quality: '1080p60',
  loop: true,
}

export const INITIAL_ELAPSED_SECONDS = 24_120

export const CURRENT_VIEWERS_DEMO = 1_284
export const PEAK_VIEWERS_DEMO = 2_450

export const INITIAL_LOGS: LogEntry[] = [
  { id: 'log-1', time: '18:30:01', level: 'info', message: 'Worker initialized.' },
  { id: 'log-2', time: '18:30:03', level: 'info', message: 'Playlist loaded.' },
  { id: 'log-3', time: '18:30:05', level: 'info', message: 'FFmpeg process started.' },
  { id: 'log-4', time: '18:30:08', level: 'success', message: 'RTMP connection established.' },
]

export const OVERVIEW_METRICS = {
  currentViewers: CURRENT_VIEWERS_DEMO,
  currentViewersDelta: 8.4,
  peakConcurrent: PEAK_VIEWERS_DEMO,
  peakConcurrentDelta: 4.1,
  totalDurationSeconds: 456_120,
  totalDurationDelta: 6.2,
  totalSessions: 38,
  totalSessionsDelta: 2,
}

export const RECENT_ACTIVITY: ActivityEvent[] = [
  {
    id: 'a1',
    kind: 'started',
    title: 'Stream started',
    detail: '24/7 Auto Live · Midnight Stories Marathon',
    timestamp: '2026-12-30T11:48:00+05:30',
  },
  {
    id: 'a2',
    kind: 'playlist-completed',
    title: 'Playlist completed',
    detail: 'Midnight Stories Marathon finished cycle 2',
    timestamp: '2026-12-30T15:22:00+05:30',
  },
  {
    id: 'a3',
    kind: 'recovered',
    title: 'Stream recovered',
    detail: 'RTMP reconnect succeeded after 14s drop',
    timestamp: '2026-12-30T16:04:00+05:30',
  },
  {
    id: 'a4',
    kind: 'schedule-created',
    title: 'Schedule created',
    detail: "New Year's Eve Story Marathon · 31 Dec, 9:00 PM",
    timestamp: '2026-12-29T19:12:00+05:30',
  },
  {
    id: 'a5',
    kind: 'stopped',
    title: 'Stream stopped',
    detail: 'Winter Tales Evening ended after 2h 31m',
    timestamp: '2026-12-27T21:31:00+05:30',
  },
]

export const DEFAULT_SETTINGS: StudioSettings = {
  appName: 'KakiStory Live Studio',
  timezone: 'Asia/Kolkata',
  defaultMode: 'auto-24-7',
  defaultQuality: '1080p60',
  defaultPlaylistId: 'p1',
  rtmpConfigured: true,
  autoRecovery: true,
  autoRecoveryRetries: 3,
  dashboardNotifications: true,
  emailNotifications: true,
  emailOnErrors: true,
  telegramEnabled: false,
  telegramHandle: '',
  adminName: 'Admin',
  adminEmail: 'admin@kakistory.in',
}

export const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'UTC',
] as const

export const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'RTMP reconnect recovered',
    detail: 'Worker reconnected in 14s — stream stayed live.',
    timestamp: '2026-12-30T16:04:00+05:30',
    tone: 'warning' as const,
  },
  {
    id: 'n2',
    title: 'Schedule starts tomorrow',
    detail: "New Year's Eve Story Marathon at 9:00 PM IST.",
    timestamp: '2026-12-30T09:00:00+05:30',
    tone: 'info' as const,
  },
  {
    id: 'n3',
    title: 'Video finished processing',
    detail: 'The Ninth Floor is ready for playlists.',
    timestamp: '2026-12-19T22:34:00+05:30',
    tone: 'success' as const,
  },
]

/* ------------------------------------------------------------------ */
/* Deterministic generators (no Math.random, no Date.now)              */
/* ------------------------------------------------------------------ */

function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

const SESSION_TITLES = [
  'KakiStory Midnight Stories — 24/7 LIVE',
  'KakiStory · Folklore & Village Tales',
  'KakiStory · Suspense After Dark',
  'KakiStory · Bedtime for Little Listeners',
  'KakiStory Rainy Day Stories',
  'KakiStory Midnight Stories — Late Cycle',
  'KakiStory Weekend Story Marathon',
  'KakiStory · Winter Tales Evening',
]

const SESSION_PLAYLISTS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p1', 'p1', 'p2', 'p3', 'p5']

export const ACTIVE_SESSION: LiveSession = {
  id: 'SES-1042',
  title: 'KakiStory Midnight Stories — 24/7 LIVE',
  playlistId: 'p1',
  playlistName: 'Midnight Stories Marathon',
  mode: 'auto-24-7',
  startedAt: new Date(DEMO_NOW.getTime() - INITIAL_ELAPSED_SECONDS * 1000).toISOString(),
  endedAt: null,
  durationSeconds: INITIAL_ELAPSED_SECONDS,
  peakViewers: PEAK_VIEWERS_DEMO,
  status: 'live',
  views: CURRENT_VIEWERS_DEMO,
  watchTimeHours: 4.9,
}

function buildSessions(): LiveSession[] {
  const sessions: LiveSession[] = [ACTIVE_SESSION]
  const random = seededRandom(20261230)

  for (let i = 0; i < 37; i += 1) {
    const hoursBack = 20 + i * 44 + Math.floor(random() * 12)
    const startedAt = new Date(DEMO_NOW.getTime() - hoursBack * 3600 * 1000)
    const durationSeconds = Math.round((2.5 + random() * 4.5) * 3600)
    const endedAt = new Date(startedAt.getTime() + durationSeconds * 1000)
    const peakViewers = Math.round(420 + random() * 2020)
    const status = i === 9 || i === 21 ? 'failed' : 'completed'
    const playlistId = SESSION_PLAYLISTS[i % SESSION_PLAYLISTS.length]
    const playlist = DEMO_PLAYLISTS.find((item) => item.id === playlistId)
    const mode = i % 5 === 0 ? 'scheduled' : 'auto-24-7'
    const titleIndex = mode === 'scheduled' ? (i % 5) + 1 : i % 3 === 0 ? 0 : i % 3 === 1 ? 6 : 5

    sessions.push({
      id: `SES-${1041 - i}`,
      title: SESSION_TITLES[titleIndex] ?? SESSION_TITLES[0],
      playlistId,
      playlistName: playlist?.name ?? 'Midnight Stories Marathon',
      mode,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds,
      peakViewers,
      status,
      views: Math.round(peakViewers * (2.4 + random() * 1.8)),
      watchTimeHours: Number(((durationSeconds / 3600) * peakViewers * 0.58 / 60).toFixed(1)),
    })
  }

  return sessions
}

export const DEMO_SESSIONS: LiveSession[] = buildSessions()

export const DEMO_HEALTH: WorkerHealth = {
  backend: 'operational',
  worker: 'operational',
  cpuPercent: 42,
  ramPercent: 61,
  diskPercent: 38,
  networkInMbps: 18.4,
  networkOutMbps: 6.2,
  ffmpeg: {
    state: 'operational',
    pid: 4821,
    fps: 60,
    bitrateKbps: 6000,
    uptimeSeconds: INITIAL_ELAPSED_SECONDS,
  },
  redis: 'operational',
  supabase: 'operational',
  youtubeApi: 'operational',
  heartbeatSecondsAgo: 4,
  lastHealthCheckAt: '2026-12-30T18:29:56+05:30',
  services: [
    { id: 'backend', name: 'Backend API', detail: 'studio-api · region ap-south-1', state: 'operational', latencyMs: 48 },
    { id: 'redis', name: 'Redis queue', detail: 'stream:jobs · 1 worker listening', state: 'operational', latencyMs: 3 },
    { id: 'supabase', name: 'Supabase', detail: 'Postgres · pool 4 / 20 connections', state: 'operational', latencyMs: 22 },
    { id: 'youtube', name: 'YouTube Data API', detail: 'Quota used 3,120 / 10,000 units today', state: 'operational', latencyMs: 164 },
  ],
  logs: [
    { id: 'hl-1', time: '18:29:56', level: 'info', message: 'Health probe completed — all services responded.' },
    { id: 'hl-2', time: '18:24:11', level: 'warn', message: 'RTMP socket re-connected after 14s network blip.' },
    { id: 'hl-3', time: '18:12:40', level: 'info', message: 'FFmpeg heartbeat ok — 60fps, 6000kbps.' },
    { id: 'hl-4', time: '17:58:02', level: 'info', message: 'YouTube Data API quota snapshot refreshed.' },
    { id: 'hl-5', time: '17:31:19', level: 'error', message: 'Upload worker v13 timed out at 98% — retry queued.' },
  ],
  alerts: [
    {
      id: 'alert-1',
      severity: 'warning',
      title: 'Network jitter detected',
      detail: 'RTMP uplink had a 14 second interruption at 18:24. Auto-recovery reconnected successfully.',
      timestamp: '2026-12-30T18:24:11+05:30',
    },
    {
      id: 'alert-2',
      severity: 'error',
      title: 'Upload processing failed',
      detail: 'The Wandering Fiddle — Part II failed its first encode pass. Retry is queued in the worker.',
      timestamp: '2026-12-30T17:31:19+05:30',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Analytics (demo)                                                    */
/* ------------------------------------------------------------------ */

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export type ViewerRange = '24h' | '7d' | '30d'

export const VIEWER_RANGE_LABELS: Record<ViewerRange, string> = {
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
}

export function buildViewerSeries(range: ViewerRange): ViewerPoint[] {
  const random = seededRandom(range === '24h' ? 7 : range === '7d' ? 11 : 13)

  if (range === '24h') {
    return Array.from({ length: 24 }, (_, index) => {
      const hour = (19 + index) % 24
      const wave = Math.sin((index / 24) * Math.PI * 2 - 1.2) * 0.32 + 1
      const bump = index >= 14 && index <= 20 ? 0.22 : 0
      const viewers = Math.round(980 * wave + bump * 900 + random() * 180)
      return { label: `${String(hour).padStart(2, '0')}:00`, viewers }
    })
  }

  if (range === '7d') {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate() - (6 - index))
      const wave = Math.sin((index / 7) * Math.PI * 1.6) * 0.22 + 1
      return {
        label: `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`,
        viewers: Math.round(1280 * wave + random() * 240),
      }
    })
  }

  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate() - (29 - index))
    const trend = 0.82 + (index / 30) * 0.42
    const wave = Math.sin(index * 0.7) * 0.1 + 1
    return {
      label: `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`,
      viewers: Math.round(1180 * trend * wave + random() * 190),
    }
  })
}

function buildMetricSeries(days: number, base: number, spread: number, seed: number): MetricPoint[] {
  const random = seededRandom(seed)
  const step = days <= 7 ? 1 : days <= 30 ? Math.max(1, Math.round(days / 15)) : Math.max(1, Math.round(days / 12))
  const points: MetricPoint[] = []
  for (let offset = days - 1; offset >= 0; offset -= step) {
    const date = new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate() - offset)
    const trend = 0.78 + ((days - offset) / days) * 0.45
    points.push({
      label: `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`,
      value: Math.round(base * trend + random() * spread),
    })
  }
  return points
}

export function buildAnalytics(days: number): AnalyticsDataset {
  const safeDays = Math.max(1, Math.floor(days))
  const random = seededRandom(safeDays * 97 + 3)
  const scale = safeDays / 30
  const completed = DEMO_SESSIONS.filter((session) => session.status === 'completed')
  const liveHours = completed.reduce((sum, session) => sum + session.durationSeconds, 0) / 3600
  const avgConcurrent = Math.round(
    completed.reduce((sum, session) => sum + session.peakViewers * 0.58, 0) / Math.max(1, completed.length),
  )
  const peakConcurrent = Math.max(...completed.map((session) => session.peakViewers))
  const viewsPerSession = buildMetricSeries(safeDays, Math.round(4200 * scale), Math.round(1400 * scale), safeDays + 31)
  const watchTimeTrend = buildMetricSeries(safeDays, Math.round(290 * scale), Math.round(90 * scale), safeDays + 47)
  const viewersOverTime = buildMetricSeries(safeDays, 1150, 220, safeDays + 59)
  const durationComparison: MetricPoint[] = completed
    .slice(0, 8)
    .reverse()
    .map((session) => ({
      label: session.id.replace('SES-', '#'),
      value: Number((session.durationSeconds / 3600).toFixed(1)),
    }))

  const performance = completed.slice(0, 10).map((session) => ({
    sessionId: session.id,
    title: session.title,
    startedAt: session.startedAt,
    durationSeconds: session.durationSeconds,
    views: session.views,
    peakViewers: session.peakViewers,
    watchTimeHours: session.watchTimeHours,
    status: session.status,
  }))

  return {
    rangeLabel: safeDays === 7 ? 'Last 7 days' : safeDays === 30 ? 'Last 30 days' : safeDays === 90 ? 'Last 90 days' : `Last ${safeDays} days`,
    totals: {
      views: Math.round(186_400 * scale + random() * 4200),
      watchTimeHours: Math.round(3_420 * scale + random() * 120),
      avgConcurrent,
      peakConcurrent,
      liveHours: Math.round(liveHours * scale),
    },
    viewersOverTime,
    viewsPerSession,
    watchTimeTrend,
    durationComparison,
    performance,
  }
}

export const ANALYTICS_RANGES = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
] as const
