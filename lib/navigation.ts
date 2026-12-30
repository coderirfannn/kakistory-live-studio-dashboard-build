import {
  Activity,
  CalendarClock,
  ChartColumn,
  Clapperboard,
  History,
  LayoutDashboard,
  ListVideo,
  Radio,
  Scissors,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  description: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        href: '/',
        icon: LayoutDashboard,
        description: 'Live snapshot of KakiStoryChannel.',
      },
    ],
  },
  {
    label: 'Streaming',
    items: [
      {
        title: 'Live Control Room',
        href: '/control-room',
        icon: Radio,
        description: 'Start, stop and monitor the broadcast.',
      },
      {
        title: 'Video Library',
        href: '/library',
        icon: Clapperboard,
        description: 'Source videos available to stream.',
      },
      {
        title: 'Shorts Studio',
        href: '/shorts',
        icon: Scissors,
        description: 'Auto-clip & schedule YouTube Shorts.',
      },
      {
        title: 'Playlists',
        href: '/playlists',
        icon: ListVideo,
        description: 'Build and order the 24/7 loops.',
      },
      {
        title: 'Schedule Manager',
        href: '/schedule',
        icon: CalendarClock,
        description: 'Plan scheduled live broadcasts.',
      },
    ],
  },
  {
    label: 'Insights',
    items: [
      {
        title: 'Analytics',
        href: '/analytics',
        icon: ChartColumn,
        description: 'Views, watch time and concurrency.',
      },
      {
        title: 'Stream History',
        href: '/history',
        icon: History,
        description: 'Every past and active session.',
      },
    ],
  },
  {
    label: 'System',
    items: [
      {
        title: 'System Health',
        href: '/system',
        icon: Activity,
        description: 'Worker, FFmpeg and integrations.',
      },
      {
        title: 'Settings',
        href: '/settings',
        icon: Settings,
        description: 'Channel, streaming and security.',
      },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items)

export function findNavItem(pathname: string): { item: NavItem; group: string } {
  const match =
    NAV_ITEMS.filter((item) => (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href))).sort(
      (a, b) => b.href.length - a.href.length,
    )[0] ?? NAV_ITEMS[0]
  const group = NAV_GROUPS.find((entry) => entry.items.some((item) => item.href === match.href))?.label ?? 'Overview'
  return { item: match, group }
}
