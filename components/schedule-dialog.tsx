'use client'

import * as React from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { SelectField } from '@/components/select-field'
import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TIMEZONES, THUMBNAILS } from '@/lib/studio-constants'
import { RECURRENCE_LABELS } from '@/lib/stream-meta'
import { findScheduleConflict } from '@/lib/schedule-utils'
import { cn } from '@/lib/utils'
import type { Schedule } from '@/types/studio'

const scheduleSchema = z
  .object({
    name: z.string().trim().min(3, 'Enter a name of at least 3 characters').max(80, 'Keep the name under 80 characters'),
    streamTitle: z
      .string()
      .trim()
      .min(3, 'Enter the YouTube stream title')
      .max(100, 'YouTube titles are limited to 100 characters'),
    description: z.string().trim().max(1500, 'Descriptions are limited to 1500 characters'),
    playlistId: z.string().min(1, 'Select a playlist'),
    thumbnail: z.string().min(1, 'Pick a thumbnail'),
    date: z.string().min(1, 'Pick a start date'),
    startTime: z.string().min(1, 'Pick a start time'),
    endDate: z.string().min(1, 'Pick an end date'),
    endTime: z.string().min(1, 'Pick an end time'),
    timezone: z.string().min(1, 'Select a timezone'),
    recurrence: z.enum(['none', 'daily', 'weekly']),
  })
  .superRefine((value, ctx) => {
    if (value.endDate && value.date && value.endDate < value.date) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be on or after the start date' })
    }
    if (value.endDate === value.date && value.endTime && value.startTime && value.endTime <= value.startTime) {
      ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End time must be after the start time' })
    }
    if (value.recurrence !== 'none' && value.endDate !== value.date) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'Recurring schedules must start and end on the same day',
      })
    }
  })

type ScheduleFormValues = z.infer<typeof scheduleSchema>

interface ScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  schedule?: Schedule | null
  defaultDate?: string
}

const RECURRENCE_OPTIONS = (['none', 'daily', 'weekly'] as const).map((value) => ({
  value,
  label: RECURRENCE_LABELS[value],
}))

export function ScheduleDialog({ open, onOpenChange, schedule, defaultDate }: ScheduleDialogProps) {
  const { playlists, schedules, createSchedule, updateSchedule } = useStudioData()
  const [submitting, setSubmitting] = React.useState(false)
  const isEditing = Boolean(schedule)

  const buildDefaults = React.useCallback((): ScheduleFormValues => {
    if (schedule) {
      return {
        name: schedule.name,
        streamTitle: schedule.streamTitle,
        description: schedule.description,
        playlistId: schedule.playlistId,
        thumbnail: schedule.thumbnail,
        date: schedule.date,
        startTime: schedule.startTime,
        endDate: schedule.endDate,
        endTime: schedule.endTime,
        timezone: schedule.timezone,
        recurrence: schedule.recurrence,
      }
    }
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const date = defaultDate ?? tomorrow.toISOString().slice(0, 10)
    return {
      name: '',
      streamTitle: '',
      description: '',
      playlistId: playlists[0]?.id ?? '',
      thumbnail: THUMBNAILS[0],
      date,
      startTime: '20:00',
      endDate: date,
      endTime: '22:00',
      timezone: 'Asia/Kolkata',
      recurrence: 'none',
    }
  }, [defaultDate, playlists, schedule])

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: buildDefaults(),
    mode: 'onSubmit',
  })

  React.useEffect(() => {
    if (open) {
      reset(buildDefaults())
      setSubmitting(false)
    }
  }, [open, buildDefaults, reset])

  const playlistId = watch('playlistId')
  const thumbnail = watch('thumbnail')
  const timezone = watch('timezone')
  const recurrence = watch('recurrence')
  const startDate = watch('date')

  const onSubmit = async (values: ScheduleFormValues) => {
    const conflict = findScheduleConflict(
      {
        date: values.date,
        endDate: values.endDate,
        startTime: values.startTime,
        endTime: values.endTime,
        recurrence: values.recurrence,
      },
      schedules,
      schedule?.id,
    )

    if (conflict) {
      setError('startTime', {
        type: 'conflict',
        message: `Overlaps "${conflict.name}" on the same day. Pick another time or edit that schedule first.`,
      })
      return
    }

    setSubmitting(true)
    try {
      const draft = {
        name: values.name.trim(),
        streamTitle: values.streamTitle.trim(),
        description: values.description.trim(),
        playlistId: values.playlistId,
        thumbnail: values.thumbnail,
        date: values.date,
        startTime: values.startTime,
        endDate: values.endDate,
        endTime: values.endTime,
        timezone: values.timezone,
        recurrence: values.recurrence,
      }
      if (schedule) {
        await updateSchedule(schedule.id, draft)
      } else {
        await createSchedule(draft)
      }
      onOpenChange(false)
    } catch {
      setError('root', { message: 'Could not save the schedule. Try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit schedule' : 'Create schedule'}</DialogTitle>
          <DialogDescription>
            Scheduled broadcasts start and stop automatically when the backend scheduler is connected.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-name">Schedule name</Label>
              <Input id="schedule-name" placeholder="Weekend Folklore Live" aria-invalid={Boolean(errors.name)} {...register('name')} />
              {errors.name ? <p className="text-xs text-primary">{errors.name.message}</p> : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-playlist">Playlist</Label>
              <SelectField
                id="schedule-playlist"
                value={playlistId}
                onChange={(value) => setValue('playlistId', value, { shouldValidate: true })}
                options={playlists.map((playlist) => ({ value: playlist.id, label: playlist.name }))}
                placeholder="Select a playlist"
                aria-invalid={Boolean(errors.playlistId)}
              />
              {errors.playlistId ? <p className="text-xs text-primary">{errors.playlistId.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="schedule-title">YouTube stream title</Label>
            <Input
              id="schedule-title"
              placeholder="KakiStory · Weekend Folklore Live"
              aria-invalid={Boolean(errors.streamTitle)}
              {...register('streamTitle')}
            />
            {errors.streamTitle ? <p className="text-xs text-primary">{errors.streamTitle.message}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="schedule-description">Description</Label>
            <Textarea
              id="schedule-description"
              rows={2}
              placeholder="What is this broadcast about?"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description ? <p className="text-xs text-primary">{errors.description.message}</p> : null}
          </div>

          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">Thumbnail</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Stream thumbnail">
              {THUMBNAILS.map((source) => {
                const selected = thumbnail === source
                return (
                  <button
                    key={source}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`Thumbnail ${source.split('-').pop()?.replace('.png', '')}`}
                    onClick={() => setValue('thumbnail', source, { shouldValidate: true })}
                    className={cn(
                      'relative aspect-video overflow-hidden rounded-md border transition-all focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none',
                      selected ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-foreground/30',
                    )}
                  >
                    <Image src={source} alt="" fill sizes="120px" className="object-cover" />
                  </button>
                )
              })}
            </div>
            {errors.thumbnail ? <p className="text-xs text-primary">{errors.thumbnail.message}</p> : null}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-start-date">Start date</Label>
              <Input id="schedule-start-date" type="date" aria-invalid={Boolean(errors.date)} {...register('date')} />
              {errors.date ? <p className="text-xs text-primary">{errors.date.message}</p> : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-start-time">Start time</Label>
              <Input id="schedule-start-time" type="time" aria-invalid={Boolean(errors.startTime)} {...register('startTime')} />
              {errors.startTime ? <p className="text-xs text-primary">{errors.startTime.message}</p> : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-end-date">End date</Label>
              <Input
                id="schedule-end-date"
                type="date"
                min={startDate}
                aria-invalid={Boolean(errors.endDate)}
                {...register('endDate')}
              />
              {errors.endDate ? <p className="text-xs text-primary">{errors.endDate.message}</p> : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-end-time">End time</Label>
              <Input id="schedule-end-time" type="time" aria-invalid={Boolean(errors.endTime)} {...register('endTime')} />
              {errors.endTime ? <p className="text-xs text-primary">{errors.endTime.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-timezone">Timezone</Label>
              <SelectField
                id="schedule-timezone"
                value={timezone}
                onChange={(value) => setValue('timezone', value, { shouldValidate: true })}
                options={TIMEZONES.map((zone) => ({ value: zone, label: zone.replace('_', ' ') }))}
                placeholder="Select a timezone"
              />
              {errors.timezone ? <p className="text-xs text-primary">{errors.timezone.message}</p> : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="schedule-recurrence">Recurrence</Label>
              <SelectField
                id="schedule-recurrence"
                value={recurrence}
                onChange={(value) => {
                  clearErrors('endDate')
                  setValue('recurrence', value as ScheduleFormValues['recurrence'], { shouldValidate: false })
                  if (value !== 'none' && startDate) setValue('endDate', startDate)
                }}
                options={RECURRENCE_OPTIONS}
                placeholder="Select recurrence"
              />
            </div>
          </div>

          {errors.root ? <p className="text-xs text-primary">{errors.root.message}</p> : null}

          <DialogFooter className="-mx-4 -mb-4 mt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {isEditing ? 'Save changes' : 'Save schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
