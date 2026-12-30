'use client'

import * as React from 'react'
import Image from 'next/image'
import { ImagePlus, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ThumbnailFieldProps {
  id: string
  label?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function ThumbnailField({
  id,
  label = 'Thumbnail',
  value,
  onChange,
  disabled,
}: ThumbnailFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [error, setError] = React.useState<string | null>(null)
  const preview = value && value !== '/placeholder.svg' ? value : ''

  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Select a PNG, JPG, or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2 MB or smaller.')
      return
    }
    setError(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-md border border-border bg-secondary/40">
          {preview ? (
            <>
              <Image src={preview} alt="Thumbnail preview" fill sizes="144px" className="object-cover" />
              {!disabled ? (
                <button
                  type="button"
                  onClick={() => onChange('/placeholder.svg')}
                  aria-label="Remove thumbnail"
                  className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background"
                >
                  <X className="size-3" />
                </button>
              ) : null}
            </>
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground">
              <ImagePlus className="size-4" aria-hidden="true" />
              <span>No thumbnail</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={disabled}
              onChange={(e) => {
                handleFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="size-3.5" aria-hidden="true" />
              Upload thumbnail
            </Button>
          </div>
          <Input
            id={id}
            type="url"
            disabled={disabled}
            value={preview.startsWith('data:') ? '' : preview}
            onChange={(e) => onChange(e.target.value || '/placeholder.svg')}
            placeholder="Or paste image URL (https://...)"
            className="h-8 text-xs"
          />
          {error ? <p className="text-xs text-primary">{error}</p> : null}
        </div>
      </div>
    </div>
  )
}
