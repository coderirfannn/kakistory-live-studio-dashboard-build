import type { ChannelInfo, LogEntry, StreamConfig } from '@/types/studio'
import { apiFetch } from './api-client'

export interface StreamingService {
  startBroadcast(config: StreamConfig): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  stopBroadcast(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  pausePlayback(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
  resumePlayback(): Promise<{ logs: Omit<LogEntry, 'id'>[] }>
}

export interface YouTubeService {
  getChannel(): Promise<ChannelInfo>
  connect(): Promise<{ url: string }>
  disconnect(): Promise<ChannelInfo>
}

export const StreamingService: StreamingService = {
  startBroadcast: (config) =>
    apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/start', { method: 'POST', body: JSON.stringify(config) }),
  stopBroadcast: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/stop', { method: 'POST' }),
  pausePlayback: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/pause', { method: 'POST' }),
  resumePlayback: () => apiFetch<{ logs: Omit<LogEntry, 'id'>[] }>('/streaming/resume', { method: 'POST' }),
}

export const YouTubeService: YouTubeService = {
  getChannel: () => apiFetch<ChannelInfo>('/youtube/channel'),
  connect: () => apiFetch<{ url: string }>('/youtube/oauth/start', { method: 'POST' }),
  disconnect: () => apiFetch<ChannelInfo>('/youtube/oauth/revoke', { method: 'POST' }),
}
