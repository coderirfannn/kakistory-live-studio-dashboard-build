import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import ffmpegStatic from 'ffmpeg-static'
import { Pool } from 'pg'

const FFMPEG_BIN = process.env.FFMPEG_PATH || ffmpegStatic || 'ffmpeg'

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.local'))

const DATABASE_URL = process.env.DATABASE_URL
const AUTH_SECRET = process.env.AUTH_SECRET || 'kakistory-dev-fallback-secret-change-in-prod'
const MEDIA_DIR = path.resolve(process.cwd(), 'worker', 'media')

if (!DATABASE_URL) {
  console.error('[worker] DATABASE_URL is missing in .env.local')
  process.exit(1)
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 2,
  idleTimeoutMillis: 10_000,
  ssl: { rejectUnauthorized: false },
})

function decryptStreamKey(enc) {
  const [ivHex, tagHex, dataHex] = enc.split(':')
  if (!ivHex || !tagHex || !dataHex) return null
  const key = crypto.createHash('sha256').update(AUTH_SECRET).digest()
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8')
}

async function appendLog(level, message) {
  const id = `wlog-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const time = new Date().toTimeString().slice(0, 8)
  await pool.query('INSERT INTO stream_logs (id, time, level, message) VALUES ($1,$2,$3,$4)', [
    id,
    time,
    level,
    message,
  ])
}

async function resolveMediaInput(playlistVideoIds) {
  if (playlistVideoIds.length > 0) {
    const { rows } = await pool.query(
      'SELECT id, video_url FROM videos WHERE id = ANY($1::text[])',
      [playlistVideoIds],
    )
    for (const vid of playlistVideoIds) {
      const found = rows.find((r) => r.id === vid && r.video_url)
      if (found?.video_url) return found.video_url
    }
  } else {
    const { rows } = await pool.query(
      'SELECT video_url FROM videos WHERE video_url IS NOT NULL ORDER BY uploaded_at DESC LIMIT 1',
    )
    if (rows[0]?.video_url) return rows[0].video_url
  }

  return findMediaFile(playlistVideoIds)
}

function findMediaFile(playlistVideoIds) {
  if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true })
  const files = fs.readdirSync(MEDIA_DIR).filter((f) => /\.(mp4|mkv|mov|flv)$/i.test(f))
  if (files.length === 0) return null

  for (const vid of playlistVideoIds) {
    const match = files.find((f) => f.startsWith(vid))
    if (match) return path.join(MEDIA_DIR, match)
  }
  return path.join(MEDIA_DIR, files[0])
}

let ffmpegProc = null
let activeSignature = ''

function stopFfmpeg(reason) {
  if (!ffmpegProc) return
  console.log(`[worker] Stopping FFmpeg: ${reason}`)
  ffmpegProc.kill('SIGTERM')
  ffmpegProc = null
  activeSignature = ''
}

function startFfmpeg(inputFile, rtmpUrl, quality) {
  const bitrate = quality === '720p30' ? '2500k' : quality === '1440p60' ? '9000k' : '4500k'
  const fps = quality === '720p30' ? '30' : '60'
  const args = [
    '-re',
    '-stream_loop',
    '-1',
    '-i',
    inputFile,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-b:v',
    bitrate,
    '-maxrate',
    bitrate,
    '-bufsize',
    '9000k',
    '-pix_fmt',
    'yuv420p',
    '-r',
    fps,
    '-g',
    String(Number(fps) * 2),
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-ar',
    '44100',
    '-f',
    'flv',
    rtmpUrl,
  ]

  const label = inputFile.startsWith('http') ? inputFile.split('/').pop() : path.basename(inputFile)
  console.log(`[worker] Starting FFmpeg -> ${label} (${quality})`)
  ffmpegProc = spawn(FFMPEG_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] })

  ffmpegProc.on('error', async (err) => {
    console.error('[worker] FFmpeg spawn error:', err.message)
    ffmpegProc = null
    activeSignature = ''
    await appendLog('error', `FFmpeg failed to start: ${err.message}`).catch(() => undefined)
  })

  ffmpegProc.stderr.on('data', (chunk) => {
    const text = chunk.toString()
    if (text.includes('Error') || text.includes('Connection refused')) {
      console.error('[ffmpeg]', text.trim())
    }
  })

  ffmpegProc.on('exit', async (code) => {
    console.log(`[worker] FFmpeg exited with code ${code}`)
    ffmpegProc = null
    activeSignature = ''
    await appendLog(code === 0 ? 'info' : 'warn', `FFmpeg worker exited (code ${code ?? 'unknown'}).`).catch(
      () => undefined,
    )
  })
}

async function tick() {
  try {
    const { rows: rtRows } = await pool.query(
      "SELECT status, config FROM stream_runtime WHERE id = 'default'",
    )
    const runtime = rtRows[0]
    if (!runtime || runtime.status !== 'live') {
      stopFfmpeg('stream_runtime is not live')
      return
    }

    const { rows: rtmpRows } = await pool.query(
      "SELECT ingest_url, stream_key_enc FROM rtmp_config WHERE id = 'default'",
    )
    const rtmp = rtmpRows[0]
    if (!rtmp?.stream_key_enc) {
      if (activeSignature !== 'missing-key') {
        activeSignature = 'missing-key'
        console.warn('[worker] Waiting for RTMP stream key in Settings...')
      }
      return
    }

    const streamKey = decryptStreamKey(rtmp.stream_key_enc)
    if (!streamKey) return

    const playlistId = runtime.config?.playlistId || ''
    let videoIds = []
    if (playlistId) {
      const { rows: pRows } = await pool.query('SELECT video_ids FROM playlists WHERE id = $1', [playlistId])
      videoIds = pRows[0]?.video_ids ?? []
    }

    const mediaInput = await resolveMediaInput(videoIds)
    if (!mediaInput) {
      if (activeSignature !== 'missing-media') {
        activeSignature = 'missing-media'
        console.warn(`[worker] No uploaded video URL or local .mp4 found in ${MEDIA_DIR}.`)
        await appendLog('warn', 'Worker waiting: upload a video in Video Library or add an .mp4 to worker/media/.')
      }
      return
    }

    const signature = `${mediaInput}:${rtmp.ingest_url}:${runtime.config?.quality ?? '1080p60'}`
    if (ffmpegProc && activeSignature === signature) {
      return
    }

    stopFfmpeg('reconfiguring stream')
    activeSignature = signature
    const targetUrl = `${rtmp.ingest_url.replace(/\/$/, '')}/${streamKey}`
    startFfmpeg(mediaInput, targetUrl, runtime.config?.quality ?? '1080p60')
    const label = mediaInput.startsWith('http') ? mediaInput.split('/').pop() : path.basename(mediaInput)
    await appendLog('success', `FFmpeg worker streaming ${label} to YouTube RTMP.`)
  } catch (err) {
    console.error('[worker] Poll error:', err.message)
  }
}

const PORT = Number(process.env.PORT || 10000)

http
  .createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, streaming: Boolean(ffmpegProc) }))
  })
  .listen(PORT, '0.0.0.0', () => {
    console.log(`[worker] Health server listening on :${PORT}`)
  })

console.log('[worker] KakiStory FFmpeg RTMP worker started. Polling Supabase every 3s...')
console.log(`[worker] Media folder: ${MEDIA_DIR}`)
void tick()
const timer = setInterval(tick, 3000)

process.on('SIGINT', () => {
  clearInterval(timer)
  stopFfmpeg('SIGINT')
  void pool.end().finally(() => process.exit(0))
})
