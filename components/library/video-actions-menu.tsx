'use client'

import { Ellipsis, Eye, ListPlus, Pencil, Trash2 } from 'lucide-react'

import { useStudioData } from '@/components/studio-provider'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Video } from '@/types/studio'

interface VideoActionsMenuProps {
  video: Video
  onPreview: (video: Video) => void
  onEdit: (video: Video) => void
  onDelete: (video: Video) => void
}

export function VideoActionsMenu({ video, onPreview, onEdit, onDelete }: VideoActionsMenuProps) {
  const { playlists, addVideoToPlaylist } = useStudioData()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${video.title}`} />}
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-1.5 py-1 text-[11px] tracking-wide text-muted-foreground uppercase">
            Video actions
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuItem onClick={() => onPreview(video)}>
          <Eye />
          Preview
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(video)}>
          <Pencil />
          Edit metadata
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <ListPlus />
            Add to playlist
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-56">
            {playlists.length === 0 ? (
              <DropdownMenuItem disabled>No playlists yet</DropdownMenuItem>
            ) : (
              playlists.map((playlist) => (
                <DropdownMenuItem
                  key={playlist.id}
                  onClick={() => void addVideoToPlaylist(playlist.id, video.id)}
                >
                  <span className="truncate">{playlist.name}</span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(video)}>
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
