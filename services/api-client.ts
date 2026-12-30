/**
 * Single boundary between the dashboard and a future backend.
 *
 * Every service module hides its transport behind an interface, so switching
 * from the bundled demo data to real endpoints only requires replacing the
 * `mock*Service` export in each module with an HTTP-backed implementation
 * (see `apiFetch` below). Server credentials (YouTube OAuth, RTMP keys,
 * FFmpeg worker auth) must never be used in this client bundle.
 */

export const CLIENT_ENV = {
  /** Base URL for the studio backend (Fastify/Next route handlers). Empty = demo mode. */
  apiBaseUrl: process.env.NEXT_PUBLIC_STUDIO_API_URL ?? '',
  /** Public YouTube channel id used for deep links. */
  youtubeChannelId: process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID ?? '',
} as const

export const IS_DEMO_MODE = CLIENT_ENV.apiBaseUrl.length === 0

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
  if (!CLIENT_ENV.apiBaseUrl) {
    throw new ApiError('Studio API is not configured. Set NEXT_PUBLIC_STUDIO_API_URL.', 503)
  }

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

/** Simulated network latency for the demo service implementations. */
export function mockDelay(ms = 240): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
