'use client'

import { StatusBadge } from '@/components/status-badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { formatClock, formatDateTime, formatNumber } from '@/lib/format'
import { MODE_LABELS, type Tone } from '@/lib/stream-meta'
import type { LiveSession, SessionStatus } from '@/types/studio'

const STATUS_META: Record<SessionStatus, { label: string; tone: Tone }> = {
  live: { label: 'Live', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
}

interface SessionDetailsDialogProps {
  session: LiveSession | null
  onOpenChange: (open: boolean) => void
}

export function SessionDetailsDialog({ session, onOpenChange }: SessionDetailsDialogProps) {
  return (
    <Dialog open={Boolean(session)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {session ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{session.id}</span>
                <StatusBadge tone={STATUS_META[session.status].tone}>
                  {STATUS_META[session.status].label}
                </StatusBadge>
              </div>
              <DialogTitle className="mt-1">{session.title}</DialogTitle>
              <DialogDescription>
                {MODE_LABELS[session.mode]} · {session.playlistName}
              </DialogDescription>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-border p-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Started at</dt>
                <dd className="tabular text-foreground">{formatDateTime(session.startedAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Ended at</dt>
                <dd className="tabular text-foreground">
                  {session.endedAt ? formatDateTime(session.endedAt) : 'Still live'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Duration</dt>
                <dd className="tabular font-mono text-foreground">{formatClock(session.durationSeconds)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Peak viewers</dt>
                <dd className="tabular text-foreground">{formatNumber(session.peakViewers)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Views (demo)</dt>
                <dd className="tabular text-foreground">{formatNumber(session.views)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Watch time (demo)</dt>
                <dd className="tabular text-foreground">{session.watchTimeHours.toFixed(1)} h</dd>
              </div>
            </dl>

            <p className="text-xs text-muted-foreground">
              Session metrics are demo values. The real values will come from the YouTube Analytics API once the
              backend is connected.
            </p>

            <DialogFooter className="-mx-4 -mb-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
