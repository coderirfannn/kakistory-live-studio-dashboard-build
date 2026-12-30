import type { Schedule } from '@/types/studio'

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  return endTime !== startTime
}

/** Returns 42 cells (6 weeks) starting on Sunday for the given month. */
export function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  return Array.from({ length: 42 }, (_, index) => {
    const cell = new Date(start)
    cell.setDate(start.getDate() + index)
    return cell
  })
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd
}

/** End clocks at or before the start clock are treated as crossing midnight. */
function normalizedRange(schedule: Pick<Schedule, 'startTime' | 'endTime'>): [number, number] {
  const start = timeToMinutes(schedule.startTime)
  const rawEnd = timeToMinutes(schedule.endTime)
  return [start, rawEnd <= start ? rawEnd + 24 * 60 : rawEnd]
}

function timesOverlap(
  a: Pick<Schedule, 'startTime' | 'endTime'>,
  b: Pick<Schedule, 'startTime' | 'endTime'>,
): boolean {
  const [aStart, aEnd] = normalizedRange(a)
  const [bStart, bEnd] = normalizedRange(b)
  return overlaps(aStart, aEnd, bStart, bEnd)
}

type ScheduleShape = Pick<Schedule, 'date' | 'endDate' | 'startTime' | 'endTime' | 'recurrence'>

function baseSpanDays(schedule: Pick<Schedule, 'date' | 'endDate'>): string[] {
  const end = schedule.endDate && schedule.endDate >= schedule.date ? schedule.endDate : schedule.date
  const days: string[] = []
  let cursor = schedule.date
  let guard = 0
  while (cursor <= end && guard < 60) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return days
}

/** Every calendar day this schedule occupies, up to and including `horizonEnd`. */
function occurrenceDaysUpTo(schedule: ScheduleShape, horizonEnd: string): string[] {
  const days = baseSpanDays(schedule)
  if (schedule.recurrence === 'none') return days

  const weekdays = new Set(days.map((day) => parseDateKey(day).getDay()))
  let cursor = addDays(days[days.length - 1], 1)
  let guard = 0
  while (cursor <= horizonEnd && guard < 800) {
    if (schedule.recurrence === 'daily' || weekdays.has(parseDateKey(cursor).getDay())) {
      days.push(cursor)
    }
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return days
}

function maxDateKey(...keys: string[]): string {
  return keys.reduce((latest, key) => (key > latest ? key : latest), keys[0])
}

/**
 * Returns the first existing schedule whose occurrences collide with the
 * candidate on at least one calendar day and overlapping time range.
 * Recurrence is expanded across the shared window so a daily show conflicts
 * with any single-day slot and weekly shows conflict on their weekday.
 *
 * This is client-side validation only — the backend must repeat the same
 * check atomically before persisting a schedule.
 */
export function findScheduleConflict(
  candidate: ScheduleShape,
  existing: Schedule[],
  ignoreId?: string,
): Schedule | null {
  const candidateEnd = candidate.endDate && candidate.endDate >= candidate.date ? candidate.endDate : candidate.date

  for (const schedule of existing) {
    if (schedule.id === ignoreId) continue
    if (schedule.status !== 'scheduled') continue
    if (!timesOverlap(candidate, schedule)) continue

    const scheduleEnd = schedule.endDate && schedule.endDate >= schedule.date ? schedule.endDate : schedule.date
    const horizon = maxDateKey(candidateEnd, candidate.date, scheduleEnd, schedule.date)
    const candidateDays = new Set(occurrenceDaysUpTo(candidate, horizon))

    for (const day of occurrenceDaysUpTo(schedule, horizon)) {
      if (candidateDays.has(day)) return schedule
    }
  }

  return null
}

export function occursOnDate(schedule: Schedule, dateKey: string): boolean {
  if (schedule.status !== 'scheduled') return false
  return occurrenceDaysUpTo(schedule, dateKey).includes(dateKey)
}

export function isMultiDay(schedule: Pick<Schedule, 'date' | 'endDate'>): boolean {
  return schedule.endDate > schedule.date
}
