import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

const toneClass = {
  primary: 'text-primary',
  analytics: 'text-analytics',
  success: 'text-success',
  warning: 'text-warning',
  neutral: 'text-foreground',
} as const

function MetricCard({
  label,
  value,
  unit,
  icon,
  helper,
  tone = 'neutral',
  className,
}: {
  label: string
  value: string | number
  unit?: string
  icon?: ReactNode
  helper?: string
  tone?: keyof typeof toneClass
  className?: string
}) {
  const valueSize = typeof value === 'string' && value.length > 8 ? 'text-2xl' : 'text-3xl'

  return (
    <div className={cn('rounded-card border border-border bg-card p-4 shadow-card', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        {icon && <div className={cn('shrink-0', toneClass[tone])}>{icon}</div>}
      </div>
      <div className="flex items-baseline gap-1">
        <span className={cn('break-words font-mono font-bold leading-none', valueSize, toneClass[tone])}>
          {value}
        </span>
        {unit && <span className="text-sm font-semibold text-muted-foreground">{unit}</span>}
      </div>
      {helper && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{helper}</p>}
    </div>
  )
}

export { MetricCard }
