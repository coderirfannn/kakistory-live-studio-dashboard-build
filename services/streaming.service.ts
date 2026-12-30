import { CHANNEL_INFO } from '@/lib/mock-data'
import type { ChannelInfo, LogEntry, StreamConfig } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export interface StreamingService {
  startBroadcast(config: StreamConfig): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  stopBroadcast(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  pausePlayback(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  resumePlayback(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
}

export interface YouTubeService {
  getChannel(): Promise<ChannelInfo>
  connect(): Promise<ChannelInfo>
  disconnect(): Promise<ChannelInfo>
}

function clock(date: Date): string {
  return date.toTimeString().slice(0, 8)
}

/**
 * Demo implementation. It simulates the sequence a real streaming worker
 * would report, but nothing leaves the browser: no RTMP connection is opened
 * and no YouTube broadcast is created. The UI labels every resulting state as
 * simulated so an operator can never mistake it for a live broadcast.
 */
function createMockStreamingService(): StreamingService {
  const now = () => clock(new Date())

  return {
    async startBroadcast(config) {
      await mockDelay(700)
      return {
        logs: [
          { time: now(), level: 'info', message: 'Worker accepted start request.' },
          { time: now(), level: 'info', message: `Playlist ${config.playlistId} queued at ${config.quality}.` },
          { time: now(), level: 'info', message: 'FFmpeg process spawned (simulated).' },
          { time: now(), level: 'success', message: 'RTMP connection established (simulated).' },
        ],
      }
    },
    async stopBroadcast() {
      await mockDelay(420)
      return {
        logs: [
          { time: now(), level: 'warn', message: 'Stop requested by operator.' },
          { time: now(), level: 'info', message: 'FFmpeg process terminated (simulated).' },
          { time: now(), level: 'success', message: 'Broadcast closed cleanly (simulated).' },
        ],
      }
    },
    async pausePlayback() {
      await mockDelay(160)
      return { logs: [{ time: now(), level: 'warn', message: 'Playback paused by operator.' }] }
    },
    async resumePlayback() {
      await mockDelay(160)
      return { logs: [{ time: now(), level: 'info', message: 'Playback resumed.' }] }
    },
  }
}

function createMockYouTubeService(): YouTubeService {
  return {
    async getChannel() {
      await mockDelay(120)
      return { ...CHANNEL_INFO }
    },
    async connect() {
      await mockDelay(600)
      return { ...CHANNEL_INFO, connected: true, oauthStatus: 'valid' }
    },
    async disconnect() {
      await mockDelay(300)
      return { ...CHANNEL_INFO, connected: false, oauthStatus: 'disconnected' }
    },
  }
}

function createHttpStreamingService(): StreamingService {
  return {
    startBroadcast: (config) =>
      apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/start', { method: 'POST', body: JSON.stringify(config) }),
    stopBroadcast: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/stop', { method: 'POST' }),
    pausePlayback: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/pause', { method: 'POST' }),
    resumePlayback: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/resume', { method: 'POST' }),
  }
}

function createHttpYouTubeService(): YouTubeService {
  return {
    getChannel: () => apiFetch<ChannelInfo>('/youtube/channel'),
    connect: () => apiFetch<ChannelInfo>('/youtube/oauth/start', { method: 'POST' }),
    disconnect: () => apiFetch<ChannelInfo>('/youtube/oauth/revoke', { method: 'POST' }),
  }
}

export const StreamingService: StreamingService = IS_DEMO_MODE
  ? createMockStreamingService()
  : createHttpStreamingService()

export const YouTubeService: YouTubeService = IS_DEMO_MODE
  ? createMockYouTubeService()
  : createHttpYouTubeService()
