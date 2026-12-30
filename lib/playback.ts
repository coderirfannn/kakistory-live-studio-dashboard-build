import type { Playlist, PlaylistSummary, Video } from '@/types/studio'

export interface PlaybackPosition {
  index: number
  playbackSeconds: number
  cycles: number
}

/**
 * Maps total elapsed stream time onto a playlist position, honouring loops.
 * Used to keep the demo runtime state internally consistent.
 */
export function resolvePlayback(
  videoIds: string[],
  videos: Video[],
  elapsedSeconds: number,
  loop: boolean,
): PlaybackPosition {
  const durations = videoIds.map((id) => videos.find((video) => video.id === id)?.durationSeconds ?? 0)
  const total = durations.reduce((sum, value) => sum + value, 0)
  if (total === 0) return { index: 0, playbackSeconds: 0, cycles: 0 }

  let offset = elapsedSeconds
  let cycles = 0
  if (loop && offset >= total) {
    cycles = Math.floor(offset / total)
    offset %= total
  }

  if (!loop && offset >= total) {
    return { index: videoIds.length - 1, playbackSeconds: durations[durations.length - 1], cycles: 0 }
  }

  let remaining = offset
  for (let index = 0; index < durations.length; index += 1) {
    if (remaining < durations[index]) {
      return { index, playbackSeconds: Math.floor(remaining), cycles }
    }
    remaining -= durations[index]
  }

  return { index: videoIds.length - 1, playbackSeconds: durations[durations.length - 1], cycles }
}

export function playlistTotalSeconds(videoIds: string[], videos: Video[]): number {
  return videoIds.reduce(
    (sum, id) => sum + (videos.find((video) => video.id === id)?.durationSeconds ?? 0),
    0,
  )
}

export function summarizePlaylist(playlist: Playlist, videos: Video[]): PlaylistSummary {
  const known = playlist.videoIds
    .map((id) => videos.find((video) => video.id === id))
    .filter((video): video is Video => Boolean(video))
  return {
    ...playlist,
    videoCount: known.length,
    totalDurationSeconds: known.reduce((sum, video) => sum + video.durationSeconds, 0),
  }
}
