'use client'

import * as React from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { ThumbnailField } from '@/components/thumbnail-field'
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Playlist } from '@/types/studio'

const playlistSchema = z.object({
  name: z.string().trim().min(3, 'Name needs at least 3 characters').max(60, 'Keep the name under 60 characters'),
  description: z.string().trim().max(300, 'Keep the description under 300 characters'),
  thumbnail: z.string().min(1, 'Pick a thumbnail'),
  loop: z.boolean(),
})

type PlaylistFormValues = z.infer<typeof playlistSchema>

interface PlaylistDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  playlist?: Playlist | null
}

export function PlaylistDialog({ open, onOpenChange, playlist }: PlaylistDialogProps) {
  const { createPlaylist, updatePlaylist } = useStudioData()
  const [saving, setSaving] = React.useState(false)
  const isEditing = Boolean(playlist)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistSchema),
    defaultValues: { name: '', description: '', thumbnail: '/placeholder.svg', loop: true },
  })

  React.useEffect(() => {
    if (open) {
      reset({
        name: playlist?.name ?? '',
        description: playlist?.description ?? '',
        thumbnail: playlist?.thumbnail ?? '/placeholder.svg',
        loop: playlist?.loop ?? true,
      })
      setSaving(false)
    }
  }, [open, playlist, reset])

  const thumbnail = useWatch({ control, name: 'thumbnail' })
  const loop = useWatch({ control, name: 'loop' })

  const onSubmit = async (values: PlaylistFormValues) => {
    setSaving(true)
    try {
      if (playlist) {
        await updatePlaylist(playlist.id, {
          name: values.name.trim(),
          description: values.description.trim(),
          thumbnail: values.thumbnail,
          loop: values.loop,
        })
      } else {
        await createPlaylist({
          name: values.name.trim(),
          description: values.description.trim(),
          thumbnail: values.thumbnail,
          loop: values.loop,
          videoIds: [],
        })
      }
      onOpenChange(false)
    } catch {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit playlist' : 'Create playlist'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update how this playlist is presented in the control room.'
              : 'Group videos into a playlist the 24/7 loop or a schedule can broadcast.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="playlist-name">Playlist name</Label>
            <Input
              id="playlist-name"
              placeholder="Midnight Stories Marathon"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name ? <p className="text-xs text-primary">{errors.name.message}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="playlist-description">Description</Label>
            <Textarea
              id="playlist-description"
              rows={3}
              placeholder="What kind of stories live in this playlist?"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description ? <p className="text-xs text-primary">{errors.description.message}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <ThumbnailField
              id="playlist-thumbnail"
              label="Playlist thumbnail"
              value={thumbnail}
              onChange={(value) => setValue('thumbnail', value, { shouldValidate: true })}
            />
            {errors.thumbnail ? <p className="text-xs text-primary">{errors.thumbnail.message}</p> : null}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 px-3 py-2.5">
            <div>
              <Label htmlFor="playlist-loop">Loop playlist</Label>
              <p className="mt-0.5 text-xs text-muted-foreground">Restart from the first video after the last one ends.</p>
            </div>
            <Switch
              id="playlist-loop"
              checked={loop}
              onCheckedChange={(checked) => setValue('loop', checked)}
            />
          </div>

          <DialogFooter className="-mx-4 -mb-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {isEditing ? 'Save playlist' : 'Create playlist'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
