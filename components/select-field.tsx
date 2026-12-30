'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  id?: string
  value: string | undefined
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
  disabled?: boolean
  'aria-invalid'?: boolean
  'aria-label'?: string
}

export function SelectField({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select…',
  className,
  disabled,
  ...rest
}: SelectFieldProps) {
  return (
    <Select
      items={options}
      value={value ?? null}
      onValueChange={(next) => {
        if (typeof next === 'string') onChange(next)
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className={cn('h-9 w-full min-w-0', className)}
        aria-invalid={rest['aria-invalid']}
        aria-label={rest['aria-label']}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
