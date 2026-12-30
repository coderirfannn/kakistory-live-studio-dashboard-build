export interface GeneratedShortMeta {
  title: string
  description: string
}

interface ClipSegmentInput {
  partNumber: number
  totalParts: number
  startSeconds: number
  endSeconds: number
}

function buildFallbackMeta(videoTitle: string, videoDescription: string, seg: ClipSegmentInput): GeneratedShortMeta {
  const base = videoTitle.trim().slice(0, 68)
  const title = `${base} · Part ${seg.partNumber} #Shorts`.slice(0, 98)
  const summary = videoDescription.trim().slice(0, 260) || `Watch Part ${seg.partNumber} of ${base}.`
  const description = `${summary}\n\nPart ${seg.partNumber} of ${seg.totalParts}.\n\n#Shorts #KakiStory #StoryTime`
  return { title, description }
}

/**
 * Generates SEO-friendly and YouTube Partner Program (YPP) compliant titles
 * and descriptions for YouTube Shorts clips using Google Gemini.
 */
export async function generateShortsMetadataWithGemini(params: {
  videoTitle: string
  videoDescription: string
  category: string
  segments: ClipSegmentInput[]
}): Promise<GeneratedShortMeta[]> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || params.segments.length === 0) {
    return params.segments.map((seg) => buildFallbackMeta(params.videoTitle, params.videoDescription, seg))
  }

  const prompt = [
    'You are a YouTube SEO and YouTube Partner Program (YPP) compliance specialist.',
    'Generate unique, engaging, policy-safe titles and descriptions for YouTube Shorts clips cut from a longer story video.',
    'Rules:',
    '- Titles must be <= 95 characters, include #Shorts, be curiosity-driven yet strictly YPP-safe (no misleading clickbait, no violence/profanity/hate, no ALL CAPS spam).',
    '- Descriptions must be 2-3 natural sentences summarizing the story segment, include a gentle call-to-action to subscribe, and end with 3-5 relevant hashtags (e.g. #Shorts #StoryTime #KakiStory). Do NOT stuff keywords.',
    '- Return ONLY a valid JSON array of objects with keys "title" and "description", matching the exact count and order of segments.',
    '',
    `Source Video Title: ${params.videoTitle}`,
    `Category: ${params.category}`,
    `Source Video Description: ${params.videoDescription || 'Storytelling video from KakiStoryChannel.'}`,
    `Segments: ${JSON.stringify(params.segments)}`,
  ].join('\n')

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
        signal: AbortSignal.timeout(15_000),
      },
    )

    if (!res.ok) {
      return params.segments.map((seg) => buildFallbackMeta(params.videoTitle, params.videoDescription, seg))
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawText) {
      return params.segments.map((seg) => buildFallbackMeta(params.videoTitle, params.videoDescription, seg))
    }

    const parsed = JSON.parse(rawText) as Array<{ title?: string; description?: string }>
    if (!Array.isArray(parsed)) {
      return params.segments.map((seg) => buildFallbackMeta(params.videoTitle, params.videoDescription, seg))
    }

    return params.segments.map((seg, i) => {
      const item = parsed[i]
      const fallback = buildFallbackMeta(params.videoTitle, params.videoDescription, seg)
      const title = (item?.title || fallback.title).trim().slice(0, 100)
      const description = (item?.description || fallback.description).trim().slice(0, 4900)
      return { title, description }
    })
  } catch {
    return params.segments.map((seg) => buildFallbackMeta(params.videoTitle, params.videoDescription, seg))
  }
}
