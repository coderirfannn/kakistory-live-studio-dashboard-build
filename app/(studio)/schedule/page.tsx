import type { Metadata } from 'next'

import { ScheduleView } from '@/components/schedule/schedule-view'

export const metadata: Metadata = {
  title: 'Schedule Manager',
}

export default function SchedulePage() {
  return <ScheduleView />
}
