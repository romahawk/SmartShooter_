'use client'

import { Award, CalendarDays, Flame, Plus, Target, TrendingDown, TrendingUp } from 'lucide-react'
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

function formatSessionLabel(session: SessionWithRounds | undefined) {
  if (!session) return 'No sessions'

  return `${session.accuracy}%`
}

function getRoundCount(session: SessionWithRounds) {
  return new Set(session.rounds.map((round) => round.round_index || 1)).size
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
            icon={<Target className="w-5 h-5" />}
            title="Start your shooting log"
            description="Your saved sessions will appear here with accuracy, volume, and round details."
            className="p-5"
          />
        ) : (
          recent.map((session) => (
            <div key={session.id} className="bg-card border border-border rounded-card p-4 shadow-card">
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
                  <p className="text-sm font-bold font-mono text-foreground">{getRoundCount(session)}</p>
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
  const hasSessions = sessions.length > 0
  const shotsRemaining = Math.max(stats.weeklyShotGoal - stats.currentWeekShots, 0)
  const weeklyStatus = stats.weeklyProgress >= 100
    ? 'Weekly goal complete'
    : `${shotsRemaining} shots to this week’s goal`

  return (
    <div className="flex flex-col pb-24 md:pb-10">
      <div className="px-5 pt-4 pb-5">
        <div className="rounded-[1.5rem] border border-border bg-card p-5 shadow-card md:p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Welcome back,</p>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{displayName}</h1>
            </div>
            <Button
              onClick={onLogSession}
              className="hidden sm:inline-flex"
            >
              <Plus className="w-4 h-4" />
              Log Session
            </Button>
            <Button
              onClick={onLogSession}
              size="icon"
              className="rounded-full sm:hidden"
              aria-label="Log session"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex items-end justify-between gap-4 mb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Weekly Status</p>
              <p className="text-sm text-muted-foreground mt-1">{weeklyStatus}</p>
            </div>
            <p className="text-3xl font-bold font-mono text-primary">{Math.round(stats.weeklyProgress)}%</p>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${stats.weeklyProgress}%` }} />
          </div>
          <Button onClick={onLogSession} size="lg" className="mt-5 w-full sm:hidden">
            <Plus className="w-4 h-4" />
            Log Session
          </Button>
        </div>
      </div>

      {!hasSessions && (
        <div className="px-5 mb-5">
          <EmptyState
            icon={<Target className="w-5 h-5" />}
            title="Your performance dashboard is ready"
            description="Log your first session to unlock recent activity, best zones, streaks, and progress trends."
            action={
              <Button onClick={onLogSession}>
                <Plus className="w-4 h-4" />
                Log First Session
              </Button>
            }
          />
        </div>
      )}

      <div className="px-5 mb-3">
        <SectionHeader title="Performance Snapshot" description="Your core shooting numbers at a glance." />
      </div>

      <div className="px-5 grid grid-cols-2 gap-3 mb-5 md:grid-cols-3">
        <MetricCard label="Total Shots" value={stats.totalShotsAttempted} tone="neutral" icon={<Target className="w-4 h-4" />} />
        <MetricCard label="Accuracy" value={stats.overallAccuracy} unit="%" tone="primary" icon={<TrendingUp className="w-4 h-4" />} />
        <MetricCard label="Streak" value={stats.currentStreak} helper="days" tone="success" icon={<Flame className="w-4 h-4" />} />
        <MetricCard label="Latest Session" value={formatSessionLabel(latest)} tone="analytics" icon={<CalendarDays className="w-4 h-4" />} />
        <MetricCard label="Best Zone" value={stats.bestZone ?? 'None yet'} tone="success" icon={<Award className="w-4 h-4" />} />
        <MetricCard label="Weakest Zone" value={stats.weakestZone ?? 'None yet'} tone="warning" icon={<TrendingDown className="w-4 h-4" />} />
      </div>

      {latest && (
        <div className="px-5 mb-5">
          <div className="bg-primary text-primary-foreground rounded-card p-4 shadow-primary-glow">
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
