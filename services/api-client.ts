export const CLIENT_ENV = {
  /** Base URL for the studio backend (Next.js route handlers). */
  apiBaseUrl: process.env.NEXT_PUBLIC_STUDIO_API_URL || '/api',
  /** Public YouTube channel id used for deep links. */
  youtubeChannelId: process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID ?? '',
} as const

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${CLIENT_ENV.apiBaseUrl.replace(/\/$/, '')}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    let body: unknown
    try {
      body = await response.json()
    } catch {
      body = undefined
    }
    throw new ApiError(`Request failed with ${response.status}`, response.status, body)
  }

  return (await response.json()) as T
}
