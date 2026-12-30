'use client'

import * as React from 'react'
import { KeyRound, Loader2, LogOut, Monitor, ShieldCheck, Smartphone } from 'lucide-react'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { DemoBadge } from '@/components/demo-badge'
import { YouTubeIcon } from '@/components/icons'
import { PageHeader } from '@/components/page-header'
import { SelectField } from '@/components/select-field'
import { StatusBadge } from '@/components/status-badge'
import { useStudioData } from '@/components/studio-provider'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCompact, formatDate } from '@/lib/format'
import { QUALITY_PRESETS, STREAM_QUALITIES } from '@/lib/stream-meta'
import { TIMEZONES } from '@/lib/studio-constants'
import type { StreamMode, StreamQuality } from '@/types/studio'

const TIMEZONE_OPTIONS = TIMEZONES.map((zone) => ({ value: zone, label: zone.replace('_', ' ') }))
const MODE_OPTIONS = [
  { value: 'auto-24-7', label: '24/7 Auto Live' },
  { value: 'scheduled', label: 'Scheduled Live' },
]
const QUALITY_OPTIONS = STREAM_QUALITIES.map((quality) => ({
  value: quality,
  label: `${QUALITY_PRESETS[quality].label} · ${QUALITY_PRESETS[quality].bitrateKbps} kbps`,
}))
const RETRY_OPTIONS = [1, 2, 3, 4, 5].map((count) => ({ value: String(count), label: `${count} attempts` }))

function SectionCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="space-y-4 pt-1">
        {children}
        {footer ? <div className="flex justify-end border-t border-border pt-4">{footer}</div> : null}
      </CardContent>
    </Card>
  )
}

/* ------------------------------- General ------------------------------- */

function GeneralSettings() {
  const { settings, updateSettings } = useStudioData()
  const [appName, setAppName] = React.useState(settings.appName)
  const [timezone, setTimezone] = React.useState(settings.timezone)
  const [defaultMode, setDefaultMode] = React.useState<StreamMode>(settings.defaultMode)
  const [defaultQuality, setDefaultQuality] = React.useState<StreamQuality>(settings.defaultQuality)
  const [error, setError] = React.useState<string | null>(null)

  const save = () => {
    if (appName.trim().length < 3) {
      setError('Application name needs at least 3 characters')
      return
    }
    setError(null)
    updateSettings({
      appName: appName.trim(),
      timezone,
      defaultMode,
      defaultQuality,
    })
    toast.success('General settings saved')
  }

  return (
    <SectionCard
      title="General"
      description="Defaults used across the studio when no broadcast is configured."
      footer={
        <Button onClick={save}>
          Save changes
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="settings-app-name">Application name</Label>
          <Input
            id="settings-app-name"
            value={appName}
            onChange={(event) => setAppName(event.target.value)}
            aria-invalid={Boolean(error)}
          />
          {error ? <p className="text-xs text-primary">{error}</p> : null}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="settings-timezone">Timezone</Label>
          <SelectField
            id="settings-timezone"
            value={timezone}
            onChange={setTimezone}
            options={TIMEZONE_OPTIONS}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="settings-mode">Default streaming mode</Label>
          <SelectField
            id="settings-mode"
            value={defaultMode}
            onChange={(value) => setDefaultMode(value as StreamMode)}
            options={MODE_OPTIONS}
          />
          <p className="text-xs text-muted-foreground">Pre-selected in the Live Control Room for new sessions.</p>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="settings-quality">Default video quality</Label>
          <SelectField
            id="settings-quality"
            value={defaultQuality}
            onChange={(value) => setDefaultQuality(value as StreamQuality)}
            options={QUALITY_OPTIONS}
          />
        </div>
      </div>
    </SectionCard>
  )
}

/* ------------------------------- YouTube ------------------------------- */

function YouTubeSettings() {
  const { channel, connectChannel, disconnectChannel } = useStudioData()
  const [connecting, setConnecting] = React.useState(false)
  const [confirmDisconnect, setConfirmDisconnect] = React.useState(false)

  const oauthMeta =
    channel.oauthStatus === 'valid'
      ? { label: 'OAuth connected', tone: 'success' as const }
      : channel.oauthStatus === 'expired'
        ? { label: 'OAuth expired', tone: 'warning' as const }
        : { label: 'Not connected', tone: 'neutral' as const }

  return (
    <>
      <SectionCard
        title="YouTube channel"
        description="The channel KakiStory Live Studio publishes broadcasts to."
      >
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <YouTubeIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {channel.connected ? channel.name : 'No channel connected'}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {channel.connected ? `${channel.handle} · ${formatCompact(channel.subscribers)} subscribers` : 'Connect the channel to publish broadcasts.'}
              </p>
            </div>
          </div>
          <StatusBadge tone={oauthMeta.tone} dot>
            {oauthMeta.label}
          </StatusBadge>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted-foreground">Connected since</dt>
            <dd className="mt-0.5 text-foreground">
              {channel.connected ? formatDate(channel.connectedAt) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Granted scopes</dt>
            <dd className="mt-0.5 font-mono text-xs text-foreground">
              {channel.connected ? 'youtube, youtube.readonly' : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Token handling</dt>
            <dd className="mt-0.5 text-foreground">Stored server-side · never shown in the UI</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {channel.connected ? (
            <>
              <Button
                variant="outline"
                disabled={connecting}
                onClick={async () => {
                  setConnecting(true)
                  await connectChannel()
                  setConnecting(false)
                }}
              >
                {connecting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <YouTubeIcon className="size-4" />}
                Reconnect YouTube
              </Button>
              <Button
                variant="outline"
                className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                onClick={() => setConfirmDisconnect(true)}
              >
                Disconnect account
              </Button>
            </>
          ) : (
            <Button
              disabled={connecting}
              onClick={async () => {
                setConnecting(true)
                await connectChannel()
                setConnecting(false)
              }}
            >
              {connecting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <YouTubeIcon className="size-4" />}
              Connect YouTube
            </Button>
          )}
          <DemoBadge />
        </div>
      </SectionCard>

      <ConfirmDialog
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        title={`Disconnect ${channel.name}?`}
        description="Broadcasts cannot start while the channel is disconnected. You can reconnect at any time."
        confirmLabel="Disconnect"
        onConfirm={() => void disconnectChannel()}
      />
    </>
  )
}

/* ------------------------------ Streaming ------------------------------ */

function StreamingSettings() {
  const { settings, playlists, updateSettings } = useStudioData()
  const [defaultPlaylistId, setDefaultPlaylistId] = React.useState(settings.defaultPlaylistId)
  const [defaultQuality, setDefaultQuality] = React.useState<StreamQuality>(settings.defaultQuality)
  const [autoRecovery, setAutoRecovery] = React.useState(settings.autoRecovery)
  const [retries, setRetries] = React.useState(String(settings.autoRecoveryRetries))
  const [ingestUrl, setIngestUrl] = React.useState('rtmp://a.rtmp.youtube.com/live2')
  const [streamKey, setStreamKey] = React.useState('')
  const [savingRtmp, setSavingRtmp] = React.useState(false)

  React.useEffect(() => {
    let active = true
    fetch('/api/settings/rtmp')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ingestUrl?: string } | null) => {
        if (active && data?.ingestUrl) setIngestUrl(data.ingestUrl)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const saveRtmp = async () => {
    if (!streamKey.trim()) {
      toast.error('Enter your YouTube stream key first')
      return
    }
    setSavingRtmp(true)
    try {
      const res = await fetch('/api/settings/rtmp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingestUrl, streamKey }),
      })
      const data = (await res.json()) as { error?: string; configured?: boolean }
      if (!res.ok) {
        toast.error(data.error ?? 'Could not save RTMP key')
        return
      }
      setStreamKey('')
      updateSettings({ rtmpConfigured: true })
      toast.success('RTMP stream key saved securely')
    } catch {
      toast.error('Could not save RTMP key')
    } finally {
      setSavingRtmp(false)
    }
  }

  const clearRtmp = async () => {
    setSavingRtmp(true)
    try {
      const res = await fetch('/api/settings/rtmp', { method: 'DELETE' })
      if (!res.ok) {
        toast.error('Could not clear RTMP key')
        return
      }
      setStreamKey('')
      updateSettings({ rtmpConfigured: false })
      toast.success('RTMP stream key removed')
    } catch {
      toast.error('Could not clear RTMP key')
    } finally {
      setSavingRtmp(false)
    }
  }

  const save = () => {
    updateSettings({
      defaultPlaylistId,
      defaultQuality,
      autoRecovery,
      autoRecoveryRetries: Number(retries),
    })
    toast.success('Streaming settings saved')
  }

  return (
    <SectionCard
      title="Streaming"
      description="Defaults the worker uses when a broadcast starts."
      footer={<Button onClick={save}>Save streaming settings</Button>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="settings-playlist">Default playlist</Label>
          <SelectField
            id="settings-playlist"
            value={defaultPlaylistId}
            onChange={setDefaultPlaylistId}
            options={playlists.map((playlist) => ({ value: playlist.id, label: playlist.name }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="settings-stream-quality">Default stream quality</Label>
          <SelectField
            id="settings-stream-quality"
            value={defaultQuality}
            onChange={(value) => setDefaultQuality(value as StreamQuality)}
            options={QUALITY_OPTIONS}
          />
        </div>
      </div>

      <div className="rounded-lg border border-border">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">RTMP configuration</p>
            <p className="text-xs text-muted-foreground">Ingest target the streaming worker encodes to.</p>
          </div>
          <StatusBadge tone={settings.rtmpConfigured ? 'success' : 'warning'} dot>
            {settings.rtmpConfigured ? 'Configured' : 'Not configured'}
          </StatusBadge>
        </div>
        <div className="grid gap-3 px-4 py-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="rtmp-ingest-url">Ingest URL</Label>
            <Input
              id="rtmp-ingest-url"
              value={ingestUrl}
              onChange={(e) => setIngestUrl(e.target.value)}
              placeholder="rtmp://a.rtmp.youtube.com/live2"
              className="font-mono text-xs"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="rtmp-stream-key">Stream key</Label>
            <Input
              id="rtmp-stream-key"
              type="password"
              value={streamKey}
              onChange={(e) => setStreamKey(e.target.value)}
              placeholder={settings.rtmpConfigured ? '•••••••••••••••••••• (saved — enter new to replace)' : 'Paste YouTube stream key'}
              className="font-mono text-xs"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5">
          <p className="text-[11px] text-muted-foreground">
            Stream keys are encrypted (AES-256-GCM) server-side in Supabase and are never sent back to the browser.
          </p>
          <div className="flex items-center gap-2">
            {settings.rtmpConfigured ? (
              <Button type="button" variant="outline" size="sm" disabled={savingRtmp} onClick={clearRtmp}>
                Clear key
              </Button>
            ) : null}
            <Button type="button" size="sm" disabled={savingRtmp} onClick={saveRtmp}>
              {savingRtmp ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
              {settings.rtmpConfigured ? 'Update key' : 'Save RTMP key'}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-border bg-secondary/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Label htmlFor="settings-recovery">Automatic recovery</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Reconnect the RTMP session automatically if the uplink drops.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-36">
            <SelectField
              value={retries}
              onChange={setRetries}
              options={RETRY_OPTIONS}
              disabled={!autoRecovery}
              aria-label="Recovery retry attempts"
            />
          </div>
          <Switch
            id="settings-recovery"
            checked={autoRecovery}
            onCheckedChange={setAutoRecovery}
            aria-label="Toggle automatic recovery"
          />
        </div>
      </div>
    </SectionCard>
  )
}

/* ---------------------------- Notifications ---------------------------- */

function NotificationSettings() {
  const { settings, updateSettings } = useStudioData()

  const toggles: Array<{
    key: 'dashboardNotifications' | 'emailNotifications' | 'emailOnErrors'
    label: string
    description: string
  }> = [
    {
      key: 'dashboardNotifications',
      label: 'Dashboard notifications',
      description: 'Show in-app alerts for stream errors, recovery events and upcoming schedules.',
    },
    {
      key: 'emailNotifications',
      label: 'Stream status emails',
      description: 'Email a summary when a scheduled broadcast starts or ends.',
    },
    {
      key: 'emailOnErrors',
      label: 'Error alerts by email',
      description: 'Notify immediately when the worker or encoder reports a failure.',
    },
  ]

  return (
    <SectionCard
      title="Notifications"
      description={`Alerts are sent to ${settings.adminEmail}.`}
    >
      <ul className="divide-y divide-border">
        {toggles.map((toggle) => (
          <li key={toggle.key} className="flex items-center justify-between gap-4 py-3 first:pt-0">
            <div>
              <Label htmlFor={`notify-${toggle.key}`}>{toggle.label}</Label>
              <p className="mt-0.5 text-xs text-muted-foreground">{toggle.description}</p>
            </div>
            <Switch
              id={`notify-${toggle.key}`}
              checked={settings[toggle.key]}
              onCheckedChange={(checked) => updateSettings({ [toggle.key]: checked })}
            />
          </li>
        ))}
      </ul>

      <div className="rounded-lg border border-dashed border-border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-foreground">Telegram alerts</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Placeholder integration — the backend will own the bot token and chat binding.
            </p>
          </div>
          <StatusBadge tone="neutral">Coming soon</StatusBadge>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="grid flex-1 gap-1.5">
            <Label htmlFor="settings-telegram">Telegram channel or chat</Label>
            <Input
              id="settings-telegram"
              placeholder="@kakistory_alerts"
              value={settings.telegramHandle}
              onChange={(event) => updateSettings({ telegramHandle: event.target.value })}
              disabled
            />
          </div>
          <Button variant="outline" disabled>
            Connect Telegram
          </Button>
        </div>
      </div>
    </SectionCard>
  )
}

/* ------------------------------- Security ------------------------------ */

function SecuritySettings() {
  const { settings, updateSettings } = useStudioData()
  const [name, setName] = React.useState(settings.adminName)
  const [currentPassword, setCurrentPassword] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [updatingPassword, setUpdatingPassword] = React.useState(false)

  const initials = settings.adminName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const updatePassword = async () => {
    if (!currentPassword) {
      setPasswordError('Enter your current password')
      return
    }
    if (password.length < 8) {
      setPasswordError('Use at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    setPasswordError(null)
    setUpdatingPassword(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword: password }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setPasswordError(data.error ?? 'Could not update password')
        return
      }
      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')
      toast.success('Admin password updated')
    } catch {
      setPasswordError('Could not update password')
    } finally {
      setUpdatingPassword(false)
    }
  }

  return (
    <>
      <SectionCard
        title="Admin account"
        description="The single administrator profile with full access to this control room."
        footer={
          <Button
            onClick={() => {
              if (name.trim().length < 2) {
                toast.error('Admin name needs at least 2 characters')
                return
              }
              updateSettings({ adminName: name.trim() })
              toast.success('Profile updated')
            }}
          >
            Save profile
          </Button>
        }
      >
        <div className="flex items-center gap-3">
          <Avatar className="size-11">
            <AvatarFallback className="bg-secondary text-sm font-medium text-foreground">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium text-foreground">{settings.adminName}</p>
            <p className="text-xs text-muted-foreground">{settings.adminEmail}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="security-name">Display name</Label>
            <Input id="security-name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="security-email">Email</Label>
            <Input id="security-email" value={settings.adminEmail} readOnly aria-readonly="true" className="text-muted-foreground" />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Password management"
        description="Update your administrator login password stored in Supabase Postgres."
        footer={
          <Button onClick={updatePassword} disabled={updatingPassword}>
            {updatingPassword ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
            Update password
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="security-current">Current password</Label>
            <Input
              id="security-current"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter current password"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="security-new">New password</Label>
            <Input
              id="security-new"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(passwordError)}
              placeholder="At least 8 characters"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="security-confirm">Confirm new password</Label>
            <Input
              id="security-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={Boolean(passwordError)}
            />
          </div>
        </div>
        {passwordError ? <p className="text-xs text-primary">{passwordError}</p> : null}
      </SectionCard>

      <SectionCard title="Active sessions" description="Devices currently signed in to KakiStory Live Studio.">
        <ul className="divide-y divide-border">
          <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-lg border border-border bg-secondary/50 text-muted-foreground">
                <Monitor className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">Current admin session</p>
                <p className="text-xs text-muted-foreground">Signed-in HttpOnly cookie session · Active now</p>
              </div>
            </div>
            <StatusBadge tone="success" dot>
              Current
            </StatusBadge>
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Button
            variant="outline"
            className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
            onClick={async () => {
              await fetch('/api/auth/logout', { method: 'POST' })
              toast.success('Signed out')
              window.location.href = '/login'
            }}
          >
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </SectionCard>
    </>
  )
}

/* -------------------------------- View --------------------------------- */

export function SettingsView() {
  const [tab, setTab] = React.useState('general')

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('yt_connected') === '1') {
      setTab('youtube')
      toast.success('YouTube channel connected')
      window.history.replaceState({}, '', '/settings')
    } else if (params.get('yt_error')) {
      setTab('youtube')
      toast.error('YouTube connection failed', { description: params.get('yt_error') ?? undefined })
      window.history.replaceState({}, '', '/settings')
    }
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Channel connection, streaming defaults, notifications and admin security."
        actions={<DemoBadge />}
      />

      <Tabs value={tab} onValueChange={setTab} orientation="vertical" className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <TabsList className="h-fit w-full shrink-0 flex-col items-stretch justify-start gap-0.5 rounded-lg border border-border bg-card p-1.5 lg:w-48">
          <TabsTrigger value="general" className="justify-start">
            General
          </TabsTrigger>
          <TabsTrigger value="youtube" className="justify-start">
            YouTube
          </TabsTrigger>
          <TabsTrigger value="streaming" className="justify-start">
            Streaming
          </TabsTrigger>
          <TabsTrigger value="notifications" className="justify-start">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="justify-start">
            Security
          </TabsTrigger>
        </TabsList>

        <div className="min-w-0 flex-1 space-y-4">
          <TabsContent value="general" className="space-y-4">
            <GeneralSettings />
          </TabsContent>
          <TabsContent value="youtube" className="space-y-4">
            <YouTubeSettings />
          </TabsContent>
          <TabsContent value="streaming" className="space-y-4">
            <StreamingSettings />
          </TabsContent>
          <TabsContent value="notifications" className="space-y-4">
            <NotificationSettings />
          </TabsContent>
          <TabsContent value="security" className="space-y-4">
            <SecuritySettings />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
