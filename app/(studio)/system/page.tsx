import type { Metadata } from 'next'

import { SystemHealthView } from '@/components/system/system-health-view'

export const metadata: Metadata = {
  title: 'System Health',
}

export default function SystemPage() {
  return <SystemHealthView />
}
