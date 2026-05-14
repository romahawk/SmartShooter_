'use client'

import { CalendarDays, Flame, Plus, Target, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { MetricCard } from '@/components/ui/metric-card'
import { SectionHeader } from '@/components/ui/section-header'
import type { DashboardStats, Profile, SessionWithRounds } from '@/lib/types'

function formatSessionDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function RecentActivity({ sessions }: { sessions: SessionWithRounds[] }) {
  const recent = sessions.slice(0, 3)

  return (
    <div className="px-5 mb-5">
      <SectionHeader
        title="Recent Activity"
        action={
          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {sessions.length} total
          </span>
        }
        className="mb-3"
      />

      <div className="flex flex-col gap-3">
        {recent.length === 0 ? (
          <EmptyState
            title="No sessions yet"
            description="Log a workout to start building your activity feed."
            className="p-5"
          />
        ) : (
          recent.map((session) => (
            <div key={session.id} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm font-bold text-foreground">{session.training_type}</p>
                  <p className="text-xs text-muted-foreground">{formatSessionDate(session.session_date)}</p>
                </div>
                <p className="text-xl font-bold font-mono text-primary">{session.accuracy}%</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-secondary rounded-lg py-2">
                  <p className="text-sm font-bold font-mono text-foreground">{session.total_attempts}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Shots</p>
                </div>
                <div className="bg-secondary rounded-lg py-2">
                  <p className="text-sm font-bold font-mono text-foreground">{session.total_makes}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Makes</p>
                </div>
                <div className="bg-secondary rounded-lg py-2">
                  <p className="text-sm font-bold font-mono text-foreground">{session.rounds.length}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Rounds</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export function Dashboard({
  profile,
  stats,
  sessions,
  onLogSession,
}: {
  profile: Profile | null
  stats: DashboardStats
  sessions: SessionWithRounds[]
  onLogSession: () => void
}) {
  const displayName = profile?.full_name?.split(' ')[0] ?? 'Athlete'
  const latest = sessions[0]

  return (
    <div className="flex flex-col pb-24">
      <div className="px-5 pt-4 pb-5">
        <p className="text-xs text-muted-foreground mb-1">Welcome back,</p>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{displayName}</h1>
          <Button
            onClick={onLogSession}
            size="icon"
            className="rounded-full"
            aria-label="Log session"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">Weekly Goal</h2>
              <p className="text-xs text-muted-foreground">
                {stats.currentWeekShots} of {stats.weeklyShotGoal} shots
              </p>
            </div>
            <p className="text-2xl font-bold font-mono text-primary">{Math.round(stats.weeklyProgress)}%</p>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${stats.weeklyProgress}%` }} />
          </div>
        </div>
      </div>

      <div className="px-5 grid grid-cols-2 gap-3 mb-5">
        <MetricCard label="Accuracy" value={stats.overallAccuracy} unit="%" tone="primary" icon={<Target className="w-4 h-4" />} />
        <MetricCard label="Streak" value={stats.currentStreak} tone="success" icon={<Flame className="w-4 h-4" />} />
        <MetricCard label="This Week" value={stats.currentWeekShots} icon={<CalendarDays className="w-4 h-4" />} />
        <MetricCard label="Last" value={stats.lastSessionAccuracy} unit="%" tone="analytics" icon={<TrendingUp className="w-4 h-4" />} />
      </div>

      {latest && (
        <div className="px-5 mb-5">
          <div className="bg-primary text-primary-foreground rounded-xl p-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70 mb-1">Latest Session</p>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">{latest.training_type}</h2>
                <p className="text-xs opacity-75">{formatSessionDate(latest.session_date)}</p>
              </div>
              <p className="text-3xl font-bold font-mono">{latest.accuracy}%</p>
            </div>
          </div>
        </div>
      )}

      <RecentActivity sessions={sessions} />
    </div>
  )
}
