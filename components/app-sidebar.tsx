'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Settings2 } from 'lucide-react'

import { BrandMark } from '@/components/brand-mark'
import { YouTubeIcon } from '@/components/icons'
import { useStudioData } from '@/components/studio-provider'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { NAV_GROUPS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { channel, settings } = useStudioData()

  const initials = settings.adminName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <BrandMark />
        <div className="min-w-0">
          <p className="truncate text-sm leading-tight font-semibold text-sidebar-accent-foreground">
            {settings.appName}
          </p>
          <p className="mt-0.5 text-[10px] leading-none font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Private control room
          </p>
        </div>
      </div>

      <nav aria-label="Primary" className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-3 py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2 pb-1.5 text-[10px] font-medium tracking-[0.14em] text-muted-foreground/80 uppercase">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring/60 focus-visible:outline-none',
                        active
                          ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1/2 -left-3 h-4 w-0.5 -translate-y-1/2 rounded-r bg-sidebar-primary"
                        />
                      ) : null}
                      <Icon
                        className={cn('size-4 shrink-0', active ? 'text-sidebar-primary' : 'text-muted-foreground')}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center gap-2.5 rounded-lg border border-sidebar-border px-2.5 py-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
            <YouTubeIcon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-sidebar-accent-foreground">{channel.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {channel.connected ? channel.handle : 'Not connected'}
            </p>
          </div>
          <span
            className={cn('size-1.5 shrink-0 rounded-full', channel.connected ? 'bg-success' : 'bg-muted-foreground')}
            aria-label={channel.connected ? 'YouTube connected' : 'YouTube disconnected'}
            role="img"
          />
        </div>

        <div className="flex items-center gap-2.5 px-1">
          <Avatar className="size-8">
            <AvatarFallback className="bg-secondary text-xs font-medium text-foreground">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-sidebar-accent-foreground">{settings.adminName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{settings.adminEmail}</p>
          </div>
          <Link
            href="/settings"
            onClick={onNavigate}
            aria-label="Account settings"
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/60 focus-visible:outline-none"
          >
            <Settings2 className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/60 focus-visible:outline-none"
        >
          Account settings
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

export function AppSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border lg:block">
      <SidebarContent />
    </aside>
  )
}
