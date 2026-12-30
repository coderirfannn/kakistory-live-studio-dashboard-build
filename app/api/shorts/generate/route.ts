import { NextResponse } from 'next/server'
import { generateShortsMetadataWithGemini } from '@/lib/gemini'
import { createShortClips, listShortClips, listVideos } from '@/lib/studio-repo'

interface GenerateBody {
  videoId: string
  mode: 'auto' | 'manual'
  clipLengthSeconds?: number
  startSeconds?: number
  endSeconds?: number
  title?: string
  description?: string
  autoPublish?: boolean
  firstScheduleAt?: string | null
  intervalHours?: number
  useGemini?: boolean
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateBody
    const videos = await listVideos()
    const video = videos.find((v) => v.id === body.videoId)
    if (!video) {
      return NextResponse.json({ error: 'Source video not found' }, { status: 404 })
    }

    const segments: Array<{ startSeconds: number; endSeconds: number }> = []

    if (body.mode === 'manual') {
      const start = Math.max(0, Math.floor(body.startSeconds ?? 0))
      const end = Math.min(video.durationSeconds, Math.floor(body.endSeconds ?? start + 45))
      const dur = end - start
      if (dur < 5 || dur > 59) {
        return NextResponse.json(
          { error: 'Manual clip duration must be between 5 and 59 seconds for YouTube Shorts.' },
          { status: 400 },
        )
      }
      segments.push({ startSeconds: start, endSeconds: end })
    } else {
      const len = Math.min(58, Math.max(15, Math.floor(body.clipLengthSeconds ?? 55)))
      const total = Math.max(1, video.durationSeconds)
      for (let s = 0; s < total; s += len) {
        const e = Math.min(total, s + len)
        if (e - s >= 10 || segments.length === 0) {
          segments.push({ startSeconds: s, endSeconds: e })
        }
        if (segments.length >= 40) break
      }
    }

    const existingClips = await listShortClips(video.id)
    const isDuplicate = (s: number, e: number) =>
      existingClips.some((c) => c.startSeconds === s && c.endSeconds === e)

    const uniqueSegments = segments.filter((seg) => !isDuplicate(seg.startSeconds, seg.endSeconds))
    if (uniqueSegments.length === 0) {
      return NextResponse.json(
        {
          error:
            body.mode === 'manual'
              ? 'This exact clip range already exists for this video.'
              : 'All Shorts clips for this video and clip length already exist.',
        },
        { status: 409 },
      )
    }

    const useGemini = body.useGemini !== false
    const aiMeta =
      useGemini || !body.title?.trim()
        ? await generateShortsMetadataWithGemini({
            videoTitle: video.title,
            videoDescription: video.description,
            category: video.category,
            segments: uniqueSegments.map((seg, i) => ({
              partNumber: i + 1,
              totalParts: uniqueSegments.length,
              startSeconds: seg.startSeconds,
              endSeconds: seg.endSeconds,
            })),
          })
        : uniqueSegments.map(() => ({
            title: body.title!.trim(),
            description: (body.description || '').trim(),
          }))

    const baseScheduleMs = body.firstScheduleAt ? new Date(body.firstScheduleAt).getTime() : 0
    const intervalMs = Math.max(1, Number(body.intervalHours ?? 12)) * 3600 * 1000

    const created = await createShortClips(
      uniqueSegments.map((seg, i) => {
        const scheduledAt =
          baseScheduleMs > 0 ? new Date(baseScheduleMs + i * intervalMs).toISOString() : null
        const customTitle = body.mode === 'manual' && body.title?.trim() ? body.title.trim() : aiMeta[i].title
        const customDesc =
          body.mode === 'manual' && body.description?.trim() ? body.description.trim() : aiMeta[i].description
        return {
          id: `sc-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          videoId: video.id,
          title: customTitle,
          description: customDesc,
          startSeconds: seg.startSeconds,
          endSeconds: seg.endSeconds,
          durationSeconds: seg.endSeconds - seg.startSeconds,
          status: 'pending' as const,
          scheduledAt,
          autoPublish: Boolean(body.autoPublish),
        }
      }),
    )

    // Wake up Render worker if sleeping (fire-and-forget)
    const workerUrl = (process.env.RENDER_WORKER_URL || 'https://kakistory-ffmpeg-worker-3cam.onrender.com').replace(/\/$/, '')
    void fetch(`${workerUrl}/healthz`, { signal: AbortSignal.timeout(2500) }).catch(() => undefined)

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('POST /api/shorts/generate failed:', error)
    return NextResponse.json({ error: 'Failed to generate Shorts clips' }, { status: 500 })
  }
}
