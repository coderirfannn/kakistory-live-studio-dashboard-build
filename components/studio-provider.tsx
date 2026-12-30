'use client'

import * as React from 'react'
import { toast } from 'sonner'
import {
  DEFAULT_CHANNEL_INFO,
  DEFAULT_SETTINGS,
  EMPTY_HEALTH,
  INITIAL_STREAM_CONFIG,
} from '@/lib/studio-constants'
import { resolvePlayback } from '@/lib/playback'
import {
  apiFetch,
  PlaylistService,
  ScheduleService,
  StreamingService,
  SystemHealthService,
  VideoService,
  YouTubeService,
} from '@/services'
import type { PlaylistDraft } from '@/services/playlists.service'
import type { ScheduleDraft } from '@/services/schedule.service'
import type {
  ChannelInfo,
  LiveSession,
  LogEntry,
  Playlist,
  Schedule,
  StreamConfig,
  StreamRuntime,
  StudioSettings,
  UploadVideoInput,
  Video,
  WorkerHealth,
} from '@/types/studio'

let logSequence = 0
function makeLog(entry: Omit<LogEntry, 'id'>): LogEntry {
  logSequence += 1
  return { id: `log-${Date.now().toString(36)}-${logSequence}`, ...entry }
}

/* ------------------------------------------------------------------ */
/* Data context (videos, playlists, schedules, logs, settings, health) */
/* ------------------------------------------------------------------ */

interface StudioDataContextValue {
  videos: Video[]
  playlists: Playlist[]
  schedules: Schedule[]
  sessions: LiveSession[]
  channel: ChannelInfo
  settings: StudioSettings
  logs: LogEntry[]
  health: WorkerHealth
  healthRefreshing: boolean
  getVideo: (id: string | undefined) => Video | undefined
  getPlaylist: (id: string | undefined) => Playlist | undefined
  appendLogs: (entries: Omit<LogEntry, 'id'>[]) => void
  clearLogs: () => void
  uploadVideo: (input: UploadVideoInput) => Promise<Video>
  updateVideo: (id: string, patch: Partial<Omit<Video, 'id'>>) => Promise<void>
  deleteVideo: (id: string) => Promise<void>
  createPlaylist: (draft: PlaylistDraft) => Promise<Playlist>
  updatePlaylist: (id: string, patch: Partial<PlaylistDraft>) => Promise<void>
  deletePlaylist: (id: string) => Promise<void>
  addVideoToPlaylist: (playlistId: string, videoId: string) => Promise<void>
  removeVideoFromPlaylist: (playlistId: string, videoId: string) => Promise<void>
  reorderPlaylist: (playlistId: string, fromIndex: number, toIndex: number) => void
  createSchedule: (draft: ScheduleDraft) => Promise<Schedule>
  updateSchedule: (id: string, patch: Partial<ScheduleDraft>) => Promise<void>
  cancelSchedule: (id: string) => Promise<void>
  deleteSchedule: (id: string) => Promise<void>
  updateSettings: (patch: Partial<StudioSettings>) => void
  connectChannel: () => Promise<void>
  disconnectChannel: () => Promise<void>
  refreshHealth: () => Promise<void>
}

const StudioDataContext = React.createContext<StudioDataContextValue | null>(null)

/* ------------------------------------------------------------------ */
/* Stream context (ticking runtime + broadcast controls)              */
/* ------------------------------------------------------------------ */

interface StreamContextValue {
  runtime: RuntimeState
  pendingAction: 'start' | 'stop' | 'pause' | 'resume' | null
  updateStreamConfig: (patch: Partial<StreamConfig>) => void
  startStream: (config?: StreamConfig) => Promise<void>
  stopStream: () => Promise<void>
  pauseStream: () => Promise<void>
  resumeStream: () => Promise<void>
}

const StreamContext = React.createContext<StreamContextValue | null>(null)

export interface RuntimeState extends StreamRuntime {
  playingIndex: number
}

export interface StudioBootstrapData {
  videos: Video[]
  playlists: Playlist[]
  schedules: Schedule[]
  sessions: LiveSession[]
  channel: ChannelInfo | null
  settings: StudioSettings | null
  logs: LogEntry[]
  runtime: StreamRuntime | null
  health?: WorkerHealth
}

function createInitialRuntime(initialData?: StudioBootstrapData): RuntimeState {
  if (!initialData?.runtime) {
    return {
      status: 'offline',
      config: { ...INITIAL_STREAM_CONFIG },
      elapsedSeconds: 0,
      playbackSeconds: 0,
      playingIndex: 0,
    }
  }
  const playlist = initialData.playlists.find((p) => p.id === initialData.runtime!.config.playlistId)
  const pos = resolvePlayback(
    playlist?.videoIds ?? [],
    initialData.videos,
    initialData.runtime.elapsedSeconds,
    initialData.runtime.config.loop,
  )
  return {
    ...initialData.runtime,
    playbackSeconds: pos.playbackSeconds,
    playingIndex: pos.index,
  }
}

export function StudioProvider({
  children,
  initialData,
}: {
  children: React.ReactNode
  initialData?: StudioBootstrapData
}) {
  const [videos, setVideos] = React.useState<Video[]>(() => initialData?.videos ?? [])
  const [playlists, setPlaylists] = React.useState<Playlist[]>(() => initialData?.playlists ?? [])
  const [schedules, setSchedules] = React.useState<Schedule[]>(() => initialData?.schedules ?? [])
  const [sessions, setSessions] = React.useState<LiveSession[]>(() => initialData?.sessions ?? [])
  const [channel, setChannel] = React.useState<ChannelInfo>(() => initialData?.channel ?? { ...DEFAULT_CHANNEL_INFO })
  const [settings, setSettings] = React.useState<StudioSettings>(() => initialData?.settings ?? { ...DEFAULT_SETTINGS })
  const [logs, setLogs] = React.useState<LogEntry[]>(() => initialData?.logs ?? [])
  const [health, setHealth] = React.useState<WorkerHealth>(() => initialData?.health ?? { ...EMPTY_HEALTH })
  const [healthRefreshing, setHealthRefreshing] = React.useState(false)
  const [runtimeState, setRuntimeState] = React.useState<RuntimeState>(() => createInitialRuntime(initialData))
  const [pendingAction, setPendingAction] = React.useState<StreamContextValue['pendingAction']>(null)

  const videosRef = React.useRef(videos)
  const playlistsRef = React.useRef(playlists)
  const runtimeRef = React.useRef(runtimeState)
  videosRef.current = videos
  playlistsRef.current = playlists
  runtimeRef.current = runtimeState

  const processingTimers = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  React.useEffect(() => {
    const timers = processingTimers.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  React.useEffect(() => {
    if (initialData) return
    let active = true
    ;(async () => {
      try {
        const data = await apiFetch<StudioBootstrapData>('/studio/bootstrap')
        if (!active) return
        setVideos(data.videos)
        setPlaylists(data.playlists)
        setSchedules(data.schedules)
        setSessions(data.sessions)
        if (data.channel) setChannel(data.channel)
        if (data.settings) setSettings(data.settings)
        setLogs(data.logs)
        if (data.runtime) {
          const pos = resolvePlayback(
            data.playlists.find((p) => p.id === data.runtime!.config.playlistId)?.videoIds ?? [],
            data.videos,
            data.runtime.elapsedSeconds,
            data.runtime.config.loop,
          )
          setRuntimeState({
            ...data.runtime,
            playbackSeconds: pos.playbackSeconds,
            playingIndex: pos.index,
          })
        }
        if (data.health) setHealth(data.health)
      } catch (err) {
        console.error('Failed to bootstrap live studio:', err)
      }
    })()
    return () => {
      active = false
    }
  }, [initialData])

  const appendLogs = React.useCallback((entries: Omit<LogEntry, 'id'>[]) => {
    if (entries.length === 0) return
    setLogs((previous) => [...previous, ...entries.map(makeLog)].slice(-250))
  }, [])

  const clearLogs = React.useCallback(() => {
    setLogs([])
    void apiFetch('/logs', { method: 'DELETE' }).catch(() => {
      toast.error('Could not clear logs')
    })
  }, [])

  const getVideo = React.useCallback((id: string | undefined) => videos.find((video) => video.id === id), [videos])
  const getPlaylist = React.useCallback(
    (id: string | undefined) => playlists.find((playlist) => playlist.id === id),
    [playlists],
  )

  /* ----------------------------- Videos ----------------------------- */

  const uploadVideo = React.useCallback(async (input: UploadVideoInput) => {
    const created = await VideoService.create(input)
    setVideos((previous) => [created, ...previous])
    toast.success('Upload started', { description: 'Processing video metadata.' })
    const timer = setTimeout(async () => {
      processingTimers.current.delete(created.id)
      try {
        await VideoService.setStatus(created.id, 'ready')
        setVideos((previous) =>
          previous.map((video) => (video.id === created.id ? { ...video, status: 'ready' } : video)),
        )
        toast.success(`"${created.title}" is ready`, { description: 'Added to the video library.' })
      } catch {
        setVideos((previous) =>
          previous.map((video) => (video.id === created.id ? { ...video, status: 'failed' } : video)),
        )
        toast.error('Processing failed', { description: `"${created.title}" could not be processed.` })
      }
    }, 3200)
    processingTimers.current.set(created.id, timer)
    return created
  }, [])

  const updateVideo = React.useCallback(async (id: string, patch: Partial<Omit<Video, 'id'>>) => {
    const updated = await VideoService.update(id, patch)
    setVideos((previous) => previous.map((video) => (video.id === id ? updated : video)))
  }, [])

  const deleteVideo = React.useCallback(async (id: string) => {
    await VideoService.remove(id)
    setVideos((previous) => previous.filter((video) => video.id !== id))
    setPlaylists((previous) =>
      previous.map((playlist) =>
        playlist.videoIds.includes(id)
          ? { ...playlist, videoIds: playlist.videoIds.filter((videoId) => videoId !== id) }
          : playlist,
      ),
    )
    toast.success('Video deleted', { description: 'It was also removed from every playlist.' })
  }, [])

  /* ---------------------------- Playlists --------------------------- */

  const createPlaylist = React.useCallback(async (draft: PlaylistDraft) => {
    const created = await PlaylistService.create(draft)
    setPlaylists((previous) => [created, ...previous])
    toast.success('Playlist created', { description: `"${created.name}" is ready to use.` })
    return created
  }, [])

  const updatePlaylist = React.useCallback(async (id: string, patch: Partial<PlaylistDraft>) => {
    const updated = await PlaylistService.update(id, patch)
    setPlaylists((previous) => previous.map((playlist) => (playlist.id === id ? updated : playlist)))
    toast.success('Playlist updated')
  }, [])

  const deletePlaylist = React.useCallback(async (id: string) => {
    await PlaylistService.remove(id)
    setPlaylists((previous) => previous.filter((playlist) => playlist.id !== id))
    toast.success('Playlist deleted')
  }, [])

  const addVideoToPlaylist = React.useCallback(async (playlistId: string, videoId: string) => {
    const playlist = playlistsRef.current.find((item) => item.id === playlistId)
    if (!playlist) return
    if (playlist.videoIds.includes(videoId)) {
      toast.info('Already in this playlist')
      return
    }
    const updated = await PlaylistService.update(playlistId, { videoIds: [...playlist.videoIds, videoId] })
    setPlaylists((previous) => previous.map((item) => (item.id === playlistId ? updated : item)))
    toast.success('Added to playlist', { description: `"${playlist.name}" now has ${updated.videoIds.length} videos.` })
  }, [])

  const removeVideoFromPlaylist = React.useCallback(async (playlistId: string, videoId: string) => {
    const playlist = playlistsRef.current.find((item) => item.id === playlistId)
    if (!playlist) return
    const updated = await PlaylistService.update(playlistId, {
      videoIds: playlist.videoIds.filter((id) => id !== videoId),
    })
    setPlaylists((previous) => previous.map((item) => (item.id === playlistId ? updated : item)))
    toast.success('Removed from playlist')
  }, [])

  const reorderPlaylist = React.useCallback((playlistId: string, fromIndex: number, toIndex: number) => {
    const playlist = playlistsRef.current.find((item) => item.id === playlistId)
    if (!playlist || fromIndex === toIndex) return
    const nextIds = [...playlist.videoIds]
    const [moved] = nextIds.splice(fromIndex, 1)
    nextIds.splice(toIndex, 0, moved)
    const optimistic = { ...playlist, videoIds: nextIds, updatedAt: new Date().toISOString() }
    setPlaylists((previous) => previous.map((item) => (item.id === playlistId ? optimistic : item)))
    void PlaylistService.update(playlistId, { videoIds: nextIds }).catch(() => {
      setPlaylists((previous) => previous.map((item) => (item.id === playlistId ? playlist : item)))
      toast.error('Could not save the new order')
    })
  }, [])

  /* ---------------------------- Schedules --------------------------- */

  const createSchedule = React.useCallback(async (draft: ScheduleDraft) => {
    const created = await ScheduleService.create(draft)
    setSchedules((previous) => [...previous, created])
    toast.success('Schedule created', { description: `"${created.name}" was added to the calendar.` })
    return created
  }, [])

  const updateSchedule = React.useCallback(async (id: string, patch: Partial<ScheduleDraft>) => {
    const updated = await ScheduleService.update(id, patch)
    setSchedules((previous) => previous.map((item) => (item.id === id ? updated : item)))
    toast.success('Schedule updated')
  }, [])

  const cancelSchedule = React.useCallback(async (id: string) => {
    const updated = await ScheduleService.setStatus(id, 'cancelled')
    setSchedules((previous) =>
      previous.map((item) => (item.id === id ? { ...updated, status: updated.status ?? 'cancelled' } : item)),
    )
    toast.success('Schedule cancelled', { description: 'It will not start automatically.' })
  }, [])

  const deleteSchedule = React.useCallback(async (id: string) => {
    await ScheduleService.remove(id)
    setSchedules((previous) => previous.filter((item) => item.id !== id))
    toast.success('Schedule removed')
  }, [])

  /* ----------------------- Settings and channel --------------------- */

  const updateSettings = React.useCallback((patch: Partial<StudioSettings>) => {
    setSettings((previous) => ({ ...previous, ...patch }))
    void apiFetch<StudioSettings>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).catch(() => {
      toast.error('Could not save settings')
    })
  }, [])

  const connectChannel = React.useCallback(async () => {
    try {
      const { url } = await YouTubeService.connect()
      window.location.href = url
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'body' in err && err.body && typeof err.body === 'object' && 'error' in err.body
          ? String((err.body as { error: unknown }).error)
          : 'Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first.'
      toast.error('YouTube OAuth not configured', { description: message })
    }
  }, [])

  const disconnectChannel = React.useCallback(async () => {
    const next = await YouTubeService.disconnect()
    setChannel(next)
    toast.success('YouTube channel disconnected')
  }, [])

  const refreshHealth = React.useCallback(async () => {
    setHealthRefreshing(true)
    try {
      const next = await SystemHealthService.getHealth()
      setHealth(next)
    } catch {
      toast.error('Health check failed')
    } finally {
      setHealthRefreshing(false)
    }
  }, [])

  /* ----------------------------- Stream ----------------------------- */

  const updateStreamConfig = React.useCallback((patch: Partial<StreamConfig>) => {
    setRuntimeState((previous) => ({ ...previous, config: { ...previous.config, ...patch } }))
    void apiFetch('/streaming/config', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).catch(() => {
      toast.error('Could not save stream config')
    })
  }, [])

  const startStream = React.useCallback(
    async (override?: StreamConfig) => {
    if (pendingAction) return
    setPendingAction('start')
    const config = override ?? runtimeRef.current.config
    setRuntimeState((previous) => ({ ...previous, status: 'connecting', config }))
    appendLogs([{ time: new Date().toTimeString().slice(0, 8), level: 'info', message: 'Operator requested START LIVE.' }])
    try {
      const result = await StreamingService.startBroadcast(config)
      appendLogs(result.logs)
      setRuntimeState((previous) => ({
        ...previous,
        status: 'live',
        elapsedSeconds: 0,
        playbackSeconds: 0,
        playingIndex: 0,
        config,
      }))
      toast.success('Broadcast started', {
        description: 'Live session saved to Supabase.',
      })
    } catch {
      setRuntimeState((previous) => ({ ...previous, status: 'error' }))
      appendLogs([{ time: new Date().toTimeString().slice(0, 8), level: 'error', message: 'Worker failed to start.' }])
      toast.error('Could not start the broadcast')
    } finally {
      setPendingAction(null)
    }
  },
  [appendLogs, pendingAction],
  )

  const stopStream = React.useCallback(async () => {
    if (pendingAction) return
    setPendingAction('stop')
    try {
      const result = await StreamingService.stopBroadcast()
      appendLogs(result.logs)
      setRuntimeState((previous) => ({
        ...previous,
        status: 'offline',
        elapsedSeconds: 0,
        playbackSeconds: 0,
        playingIndex: 0,
      }))
      toast.success('Broadcast stopped')
    } catch {
      toast.error('Could not stop the broadcast')
    } finally {
      setPendingAction(null)
    }
  }, [appendLogs, pendingAction])

  const pauseStream = React.useCallback(async () => {
    if (pendingAction) return
    setPendingAction('pause')
    try {
      const result = await StreamingService.pausePlayback()
      appendLogs(result.logs)
      setRuntimeState((previous) => (previous.status === 'live' ? { ...previous, status: 'paused' } : previous))
      toast.info('Playback paused')
    } finally {
      setPendingAction(null)
    }
  }, [appendLogs, pendingAction])

  const resumeStream = React.useCallback(async () => {
    if (pendingAction) return
    setPendingAction('resume')
    try {
      const result = await StreamingService.resumePlayback()
      appendLogs(result.logs)
      setRuntimeState((previous) => (previous.status === 'paused' ? { ...previous, status: 'live' } : previous))
      toast.info('Playback resumed')
    } finally {
      setPendingAction(null)
    }
  }, [appendLogs, pendingAction])

  // Playback clock: advances uptime and video progress while live.
  React.useEffect(() => {
    if (runtimeState.status !== 'live') return

    const interval = setInterval(() => {
      setRuntimeState((previous) => {
        if (previous.status !== 'live') return previous
        const playlist = playlistsRef.current.find((item) => item.id === previous.config.playlistId)
        const queue = playlist?.videoIds ?? []
        const elapsedSeconds = previous.elapsedSeconds + 1

        if (queue.length === 0) return { ...previous, elapsedSeconds }

        let index = previous.playingIndex >= queue.length ? 0 : previous.playingIndex
        let playbackSeconds = previous.playbackSeconds + 1
        const current = videosRef.current.find((video) => video.id === queue[index])

        if (current && playbackSeconds >= current.durationSeconds) {
          if (index + 1 < queue.length) {
            index += 1
            playbackSeconds = 0
          } else if (previous.config.loop) {
            index = 0
            playbackSeconds = 0
          } else {
            index = queue.length - 1
            playbackSeconds = current.durationSeconds
            return { ...previous, elapsedSeconds, status: 'paused', playingIndex: index, playbackSeconds }
          }
        }

        return { ...previous, elapsedSeconds, playbackSeconds, playingIndex: index }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [runtimeState.status])

  const dataValue = React.useMemo<StudioDataContextValue>(
    () => ({
      videos,
      playlists,
      schedules,
      sessions,
      channel,
      settings,
      logs,
      health,
      healthRefreshing,
      getVideo,
      getPlaylist,
      appendLogs,
      clearLogs,
      uploadVideo,
      updateVideo,
      deleteVideo,
      createPlaylist,
      updatePlaylist,
      deletePlaylist,
      addVideoToPlaylist,
      removeVideoFromPlaylist,
      reorderPlaylist,
      createSchedule,
      updateSchedule,
      cancelSchedule,
      deleteSchedule,
      updateSettings,
      connectChannel,
      disconnectChannel,
      refreshHealth,
    }),
    [
      videos,
      playlists,
      schedules,
      sessions,
      channel,
      settings,
      logs,
      health,
      healthRefreshing,
      getVideo,
      getPlaylist,
      appendLogs,
      clearLogs,
      uploadVideo,
      updateVideo,
      deleteVideo,
      createPlaylist,
      updatePlaylist,
      deletePlaylist,
      addVideoToPlaylist,
      removeVideoFromPlaylist,
      reorderPlaylist,
      createSchedule,
      updateSchedule,
      cancelSchedule,
      deleteSchedule,
      updateSettings,
      connectChannel,
      disconnectChannel,
      refreshHealth,
    ],
  )

  const streamValue = React.useMemo<StreamContextValue>(
    () => ({
      runtime: runtimeState,
      pendingAction,
      updateStreamConfig,
      startStream,
      stopStream,
      pauseStream,
      resumeStream,
    }),
    [runtimeState, pendingAction, updateStreamConfig, startStream, stopStream, pauseStream, resumeStream],
  )

  return (
    <StudioDataContext.Provider value={dataValue}>
      <StreamContext.Provider value={streamValue}>{children}</StreamContext.Provider>
    </StudioDataContext.Provider>
  )
}

export function useStudioData(): StudioDataContextValue {
  const context = React.useContext(StudioDataContext)
  if (!context) throw new Error('useStudioData must be used within StudioProvider')
  return context
}

export function useStream(): StreamContextValue {
  const context = React.useContext(StreamContext)
  if (!context) throw new Error('useStream must be used within StudioProvider')
  return context
}
