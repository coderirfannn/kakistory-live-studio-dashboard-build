'use client'

import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Card } from '@/components/ui/card'
import type { MetricPoint, ViewerPoint } from '@/types/studio'
import { cn } from '@/lib/utils'

type ChartKind = 'area' | 'bar' | 'line'

interface AnalyticsChartProps {
  title: string
  description?: string
  data: Array<MetricPoint | ViewerPoint>
  kind?: ChartKind
  color?: string
  height?: number
  valueFormatter?: (value: number) => string
  actions?: ReactNode
  className?: string
}

const AXIS_TICK = { fill: 'var(--muted-foreground)', fontSize: 11 }

function getValue(point: MetricPoint | ViewerPoint): number {
  return 'value' in point ? point.value : point.viewers
}

export function AnalyticsChart({
  title,
  description,
  data,
  kind = 'area',
  color = 'var(--chart-1)',
  height = 260,
  valueFormatter = (value) => String(value),
  actions,
  className,
}: AnalyticsChartProps) {
  const series = data.map((point) => ({ label: point.label, value: getValue(point) }))
  const gradientId = `fill-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  const tooltip = (
    <Tooltip
      cursor={kind === 'bar' ? { fill: 'var(--muted)', opacity: 0.5 } : { stroke: 'var(--border)' }}
      contentStyle={{
        background: 'var(--popover)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        fontSize: 12,
        color: 'var(--foreground)',
        boxShadow: 'none',
      }}
      labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 2 }}
      itemStyle={{ color: 'var(--foreground)' }}
      formatter={(value) => [valueFormatter(Number(value)), title]}
    />
  )

  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
        <div className="space-y-1">
          <h2 className="text-sm font-medium text-foreground">{title}</h2>
          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="px-2 pt-4 pb-3">
        <div style={{ height }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            {kind === 'bar' ? (
              <BarChart data={series} margin={{ top: 8, right: 16, bottom: 0, left: -8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={16} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={56} tickFormatter={(value) => valueFormatter(Number(value))} />
                {tooltip}
                <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            ) : kind === 'line' ? (
              <LineChart data={series} margin={{ top: 8, right: 16, bottom: 0, left: -8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={56} tickFormatter={(value) => valueFormatter(Number(value))} />
                {tooltip}
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </LineChart>
            ) : (
              <AreaChart data={series} margin={{ top: 8, right: 16, bottom: 0, left: -8 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={56} tickFormatter={(value) => valueFormatter(Number(value))} />
                {tooltip}
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  activeDot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  )
}
