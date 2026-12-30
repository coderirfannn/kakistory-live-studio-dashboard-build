import type { ReactNode } from 'react'

import { TONE_CLASSES, type Tone } from '@/lib/stream-meta'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  children: ReactNode
  tone?: Tone
  dot?: boolean
  pulse?: boolean
  className?: string
}

export function StatusBadge({ children, tone = 'neutral', dot = false, pulse = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium tracking-wide whitespace-nowrap uppercase',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot ? (
        <span className="relative flex size-1.5">
          {pulse && <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />}
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      ) : null}
      {children}
    </span>
  )
}
