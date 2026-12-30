import type { ScheduleRecurrence, StreamMode, StreamQuality, StreamStatus } from '@/types/studio'

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent'

export const TONE_CLASSES: Record<Tone, string> = {
  neutral: 'border-border bg-secondary text-muted-foreground',
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  danger: 'border-primary/30 bg-primary/10 text-primary',
  info: 'border-border bg-secondary text-foreground',
  accent: 'border-primary/30 bg-primary/10 text-primary',
}

export const MODE_LABELS: Record<StreamMode, string> = {
  'auto-24-7': '24/7 Auto Live',
  scheduled: 'Scheduled Live',
}

export const STREAM_STATUS_META: Record<StreamStatus, { label: string; tone: Tone; hint: string }> = {
  offline: { label: 'OFFLINE', tone: 'neutral', hint: 'No broadcast is running.' },
  connecting: { label: 'CONNECTING', tone: 'warning', hint: 'Handshaking with the streaming worker.' },
  live: { label: 'LIVE', tone: 'success', hint: 'Broadcast is on air and synced with Supabase.' },
  paused: { label: 'PAUSED', tone: 'warning', hint: 'Broadcast is live but playback is paused.' },
  error: { label: 'ERROR', tone: 'danger', hint: 'The worker reported a failure.' },
}

export const QUALITY_PRESETS: Record<
  StreamQuality,
  { label: string; resolution: string; fps: number; bitrateKbps: number; audioKbps: number }
> = {
  '720p30': { label: '720p · 30fps', resolution: '1280×720', fps: 30, bitrateKbps: 4500, audioKbps: 128 },
  '1080p60': { label: '1080p · 60fps', resolution: '1920×1080', fps: 60, bitrateKbps: 6000, audioKbps: 160 },
  '1440p60': { label: '1440p · 60fps', resolution: '2560×1440', fps: 60, bitrateKbps: 9000, audioKbps: 192 },
}

export const RECURRENCE_LABELS: Record<ScheduleRecurrence, string> = {
  none: 'Does not repeat',
  daily: 'Repeats daily',
  weekly: 'Repeats weekly',
}

export const STREAM_QUALITIES: StreamQuality[] = ['720p30', '1080p60', '1440p60']
