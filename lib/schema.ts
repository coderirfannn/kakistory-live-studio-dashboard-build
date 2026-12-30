import crypto from 'node:crypto'
import { getPool } from '@/lib/db'
import { DEFAULT_CHANNEL_INFO, DEFAULT_SETTINGS, INITIAL_STREAM_CONFIG } from '@/lib/studio-constants'

let initPromise: Promise<void> | null = null

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  thumbnail TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  resolution TEXT NOT NULL DEFAULT '1920×1080',
  file_size_mb INTEGER NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'processing',
  views INTEGER NOT NULL DEFAULT 0,
  video_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_videos_uploaded_at ON videos (uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_status ON videos (status);

CREATE TABLE IF NOT EXISTS playlists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  thumbnail TEXT NOT NULL,
  video_ids TEXT[] NOT NULL DEFAULT '{}',
  loop BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_playlists_updated_at ON playlists (updated_at DESC);

CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stream_title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  playlist_id TEXT NOT NULL,
  thumbnail TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_date TEXT NOT NULL,
  end_time TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  recurrence TEXT NOT NULL DEFAULT 'none',
  status TEXT NOT NULL DEFAULT 'scheduled'
);

CREATE INDEX IF NOT EXISTS idx_schedules_date_time ON schedules (date, start_time);
CREATE INDEX IF NOT EXISTS idx_schedules_status ON schedules (status);

CREATE TABLE IF NOT EXISTS live_sessions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  playlist_id TEXT NOT NULL,
  playlist_name TEXT NOT NULL,
  mode TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  peak_viewers INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  watch_time_hours DOUBLE PRECISION NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_live_sessions_started_at ON live_sessions (started_at DESC);
CREATE INDEX IF NOT EXISTS idx_live_sessions_status ON live_sessions (status);

CREATE TABLE IF NOT EXISTS stream_runtime (
  id TEXT PRIMARY KEY DEFAULT 'default',
  status TEXT NOT NULL DEFAULT 'offline',
  config JSONB NOT NULL,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  playback_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stream_logs (
  id TEXT PRIMARY KEY,
  time TEXT NOT NULL,
  level TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stream_logs_created_at ON stream_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS studio_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  settings JSONB NOT NULL,
  channel JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS studio_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS youtube_tokens (
  id TEXT PRIMARY KEY DEFAULT 'default',
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  scope TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rtmp_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  ingest_url TEXT NOT NULL DEFAULT 'rtmp://a.rtmp.youtube.com/live2',
  stream_key_enc TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS short_clips (
  id TEXT PRIMARY KEY,
  video_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  start_seconds INTEGER NOT NULL,
  end_seconds INTEGER NOT NULL,
  duration_seconds INTEGER NOT NULL,
  clip_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  scheduled_at TIMESTAMPTZ,
  auto_publish BOOLEAN NOT NULL DEFAULT FALSE,
  youtube_video_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_short_clips_video_id ON short_clips (video_id);
CREATE INDEX IF NOT EXISTS idx_short_clips_status ON short_clips (status);
CREATE INDEX IF NOT EXISTS idx_short_clips_scheduled_at ON short_clips (scheduled_at);

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stream_runtime ENABLE ROW LEVEL SECURITY;
ALTER TABLE stream_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE youtube_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE rtmp_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE short_clips ENABLE ROW LEVEL SECURITY;
`

async function runInitialize(): Promise<void> {
  const pool = getPool()
  const client = await pool.connect()
  try {
    const { rows } = await client.query<{ ready: boolean }>(
      "SELECT to_regclass('public.short_clips') IS NOT NULL AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'videos' AND column_name = 'video_url') AS ready",
    )
    if (rows[0]?.ready) {
      return
    }

    await client.query(SCHEMA_SQL)
    await client.query('ALTER TABLE videos ADD COLUMN IF NOT EXISTS video_url TEXT')

    await client.query(
      `INSERT INTO stream_runtime (id, status, config, elapsed_seconds, playback_seconds)
       VALUES ('default', 'offline', $1::jsonb, 0, 0)
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(INITIAL_STREAM_CONFIG)],
    )

    await client.query(
      `INSERT INTO studio_settings (id, settings, channel)
       VALUES ('default', $1::jsonb, $2::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(DEFAULT_SETTINGS), JSON.stringify(DEFAULT_CHANNEL_INFO)],
    )

    const { rows: userCount } = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM studio_users')
    if (Number(userCount[0]?.count ?? '0') === 0) {
      const salt = crypto.randomBytes(16).toString('hex')
      const defaultPass = process.env.ADMIN_PASSWORD || 'KakiStory@2026'
      const derived = crypto.scryptSync(defaultPass, salt, 64).toString('hex')
      await client.query(
        `INSERT INTO studio_users (id, email, name, password_hash, role)
         VALUES ('admin-1', 'admin@kakistory.in', 'Admin', $1, 'admin')
         ON CONFLICT (id) DO NOTHING`,
        [`${salt}:${derived}`],
      )
    }
  } finally {
    client.release()
  }
}

export function ensureDatabaseInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = runInitialize().catch((err) => {
      initPromise = null
      throw err
    })
  }
  return initPromise
}
