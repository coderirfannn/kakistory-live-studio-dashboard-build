'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Bell, Menu, Moon, ShieldCheck, Sun } from 'lucide-react'
import { toast } from 'sonner'

import { DemoBadge } from '@/components/demo-badge'
import { useStudioData } from '@/components/studio-provider'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { findNavItem } from '@/lib/navigation'
import { formatRelative } from '@/lib/format'
import { cn } from '@/lib/utils'

interface AppHeaderProps {
  onOpenMobileNav: () => void
}

export function AppHeader({ onOpenMobileNav }: AppHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { item, group } = findNavItem(pathname)
  const { health, settings } = useStudioData()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [readIds, setReadIds] = React.useState<Set<string>>(() => new Set())

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const notifications = React.useMemo(
    () =>
      health.alerts.map((a) => ({
        id: a.id,
        title: a.title,
        detail: a.detail,
        timestamp: a.timestamp,
        tone: a.severity === 'error' ? ('warning' as const) : ('info' as const),
      })),
    [health.alerts],
  )
  const unread = notifications.filter((notification) => !readIds.has(notification.id)).length

  const systemState: 'operational' | 'degraded' | 'down' =
    health.backend === 'down' || health.worker === 'down'
      ? 'down'
      : health.backend !== 'operational' ||
          health.worker !== 'operational' ||
          health.redis !== 'operational' ||
          health.supabase !== 'operational' ||
          health.youtubeApi !== 'operational'
        ? 'degraded'
        : 'operational'

  const statusCopy = {
    operational: { label: 'All systems operational', dot: 'bg-success', text: 'text-muted-foreground' },
    degraded: { label: 'Degraded performance', dot: 'bg-warning', text: 'text-warning' },
    down: { label: 'System outage', dot: 'bg-primary', text: 'text-primary' },
  }[systemState]

  const initials = settings.adminName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
      >
        <Menu />
      </Button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-tight font-medium text-foreground">{item.title}</p>
        <nav aria-label="Breadcrumb" className="hidden sm:block">
          <ol className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <li>
              <Link href="/" className="transition-colors hover:text-foreground">
                KakiStory Live Studio
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>{group}</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground/80">
              {item.title}
            </li>
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-1">
        <Link
          href="/system"
          className={cn(
            'mr-1 hidden items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none md:inline-flex',
            statusCopy.text,
          )}
        >
          <span className={cn('size-1.5 rounded-full', statusCopy.dot)} aria-hidden="true" />
          {statusCopy.label}
          <span className="text-muted-foreground/70">·</span>
          <span className="text-muted-foreground">Live telemetry</span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread} unread`} />
            }
          >
            <Bell />
            {unread > 0 ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 size-2 rounded-full border-2 border-background bg-primary"
              />
            ) : null}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Notifications</span>
              <DemoBadge />
            </div>
            <ul className="max-h-80 overflow-y-auto p-1">
              {notifications.length === 0 ? (
                <li className="px-3 py-6 text-center text-xs text-muted-foreground">No new notifications.</li>
              ) : (
                notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      className="flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                      onClick={() => {
                        setReadIds((previous) => new Set(previous).add(notification.id))
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 size-1.5 shrink-0 rounded-full',
                          readIds.has(notification.id)
                            ? 'bg-border'
                            : notification.tone === 'warning'
                              ? 'bg-warning'
                              : 'bg-primary',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-xs font-medium text-foreground">{notification.title}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {formatRelative(notification.timestamp, new Date())}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs text-pretty text-muted-foreground">
                          {notification.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
            <div className="border-t border-border p-1">
              <DropdownMenuItem
                className="justify-center text-xs text-muted-foreground"
                onClick={() => {
                  setReadIds(new Set(notifications.map((notification) => notification.id)))
                  toast.success('All notifications marked as read')
                }}
              >
                Mark all as read
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle color theme"
        >
          {mounted && resolvedTheme === 'dark' ? <Sun /> : <Moon />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Open profile menu" />
            }
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-secondary text-[11px] font-medium text-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-1.5 py-1">
                <span className="block text-sm font-medium text-foreground">{settings.adminName}</span>
                <span className="block text-xs font-normal text-muted-foreground">{settings.adminEmail}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" />}>Account settings</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/system" />}>
              <ShieldCheck />
              System health
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' })
                toast.success('Signed out')
                router.push('/login')
                router.refresh()
              }}
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
