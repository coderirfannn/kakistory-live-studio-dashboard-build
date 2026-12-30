import type { Metadata } from 'next'

import { ControlRoomLog } from '@/components/control-room/control-room-log'
import { ControlRoomStatus } from '@/components/control-room/control-room-status'
import { ModeSelector } from '@/components/control-room/mode-selector'
import { PlaybackMonitor } from '@/components/control-room/playback-monitor'
import { StreamControlPanel } from '@/components/control-room/stream-control-panel'
import { PageHeader } from '@/components/page-header'

export const metadata: Metadata = {
  title: 'Live Control Room',
}

export default function ControlRoomPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Control Room"
        description="Start, stop and monitor the KakiStoryChannel broadcast. Every action here runs against the demo worker."
      />

      <ControlRoomStatus />
      <ModeSelector />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <StreamControlPanel />
        <PlaybackMonitor />
      </div>

      <ControlRoomLog />
    </div>
  )
}
