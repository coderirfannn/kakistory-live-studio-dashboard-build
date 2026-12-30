'use client'

import { StreamLogPanel } from '@/components/stream-log-panel'
import { useStudioData } from '@/components/studio-provider'

export function ControlRoomLog() {
  const { logs, clearLogs } = useStudioData()
  return <StreamLogPanel logs={logs} onClear={clearLogs} />
}
