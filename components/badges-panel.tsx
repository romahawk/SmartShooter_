'use client'

import { Award, BarChart3, CheckCircle2, Flame, Target, TrendingUp, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getNextBadges, getSmartBadges, type BadgeTone, type SmartBadge } from '@/lib/badges'
import type { DashboardStats, SessionWithRounds } from '@/lib/types'

const toneClass: Record<BadgeTone, string> = {
  primary: 'text-primary bg-primary-soft',
  analytics: 'text-analytics bg-analytics-soft',
  success: 'text-success bg-success-soft',
  warning: 'text-warning bg-warning-soft',
}

const iconMap = {
  Consistency: Flame,
  Volume: Target,
  Accuracy: TrendingUp,
  Zones: Award,
  Growth: BarChart3,
} as const

function BadgeCard({ badge, compact = false }: { badge: SmartBadge; compact?: boolean }) {
  const Icon = iconMap[badge.category]

  return (
    <div className={`premium-card rounded-card border p-4 ${badge.earned ? 'border-primary/25' : ''}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toneClass[badge.tone]}`}>
          {badge.earned ? <CheckCircle2 className="size-5" /> : <Icon className="size-5" />}
        </div>
        <Badge variant={badge.earned ? 'default' : 'outline'}>{badge.earned ? 'Earned' : `${badge.progress}%`}</Badge>
      </div>
      <h3 className="text-sm font-bold text-foreground">{badge.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{badge.description}</p>
      {!badge.earned && !compact && (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${badge.progress}%` }} />
          </div>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {Math.round(badge.current)} / {badge.target}
          </p>
        </div>
      )}
    </div>
  )
}

export function BadgesPreview({
  stats,
  sessions,
}: {
  stats: DashboardStats
  sessions: SessionWithRounds[]
}) {
  const earned = getSmartBadges(stats, sessions).filter((badge) => badge.earned)
  const next = getNextBadges(stats, sessions, 2)
  const display = earned.slice(-2).reverse()
  const cards = display.length > 0 ? display : next

  return (
    <div className="px-5 mb-5">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">Badges</h2>
          <p className="text-xs text-muted-foreground">{earned.length} earned from real training data</p>
        </div>
        <Badge variant="analytics">{earned.length} / {getSmartBadges(stats, sessions).length}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} compact />
        ))}
      </div>
    </div>
  )
}

export function BadgesGrid({
  stats,
  sessions,
}: {
  stats: DashboardStats
  sessions: SessionWithRounds[]
}) {
  const badges = getSmartBadges(stats, sessions)
  const earnedCount = badges.filter((badge) => badge.earned).length

  return (
    <div className="px-5 mb-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">Training Badges</h2>
          <p className="text-xs text-muted-foreground">Consistency, volume, accuracy, zones, and growth.</p>
        </div>
        <Badge variant="analytics">{earnedCount} earned</Badge>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {badges.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} />
        ))}
      </div>
    </div>
  )
}

export function BadgeUnlockPopup({
  badges,
  onClose,
}: {
  badges: SmartBadge[]
  onClose: () => void
}) {
  if (badges.length === 0) return null

  const featuredBadge = badges[0]
  const Icon = iconMap[featuredBadge.category]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-5 pb-24 pt-6 backdrop-blur-sm md:items-center md:pb-6">
      <div className="hero-surface w-full max-w-sm rounded-[1.5rem] border p-5 text-center shadow-2xl">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-secondary p-2 text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Close badge unlock"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className={`mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl ${toneClass[featuredBadge.tone]}`}>
          <Icon className="size-8" />
        </div>

        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
          Badge Unlocked
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{featuredBadge.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{featuredBadge.description}</p>

        {badges.length > 1 && (
          <div className="mt-4 rounded-xl border border-border bg-secondary/70 p-3 text-left">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Also earned
            </p>
            <div className="flex flex-wrap gap-2">
              {badges.slice(1).map((badge) => (
                <Badge key={badge.id} variant="default">{badge.title}</Badge>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-12 w-full rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform active:scale-[0.98]"
        >
          Keep Training
        </button>
      </div>
    </div>
  )
}
