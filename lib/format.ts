const numberFormatter = new Intl.NumberFormat('en-IN')

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return `${value}`
}

/** 624 -> 10:24, 3715 -> 1:01:55 */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${minutes}:${ss}`
}

/** 456120 -> 126h 42m */
export function formatHoursMinutes(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}

/** 624 -> 10m 24s */
export function formatDurationLong(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}

export function formatFileSize(fileSizeMb: number): string {
  if (fileSizeMb >= 1024) return `${(fileSizeMb / 1024).toFixed(1)} GB`
  return `${Math.round(fileSizeMb)} MB`
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const dateTimeShortFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

/** Compact timestamp without the year, for dense tables. */
export function formatDateTimeShort(iso: string): string {
  return dateTimeShortFormatter.format(new Date(iso))
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

export function formatWeekdayDate(iso: string): string {
  return weekdayFormatter.format(new Date(iso))
}

/** "2026-12-31" -> "Thu, 31 Dec 2026" */
export function formatDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return weekdayFormatter.format(new Date(y, m - 1, d))
}

export function formatDateParts(dateKey: string): { weekday: string; day: string; month: string } {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date)
  const month = new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date)
  return { weekday, day: String(d).padStart(2, '0'), month }
}

/** "21:00" -> "9:00 PM" */
export function formatTimeLabel(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function formatRelative(iso: string, now: Date): string {
  const diffSeconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000)
  if (diffSeconds < 60) return 'just now'
  const minutes = Math.floor(diffSeconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}
