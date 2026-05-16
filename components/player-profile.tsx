'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowLeft, Award, CalendarDays, Copy, Flame, Medal, Share2, Target, TrendingDown, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MetricCard } from '@/components/ui/metric-card'
import { SectionHeader } from '@/components/ui/section-header'
import { getSmartBadges } from '@/lib/badges'
import { getFiveHundredShotWeekChallenge } from '@/lib/challenges'
import type { DashboardStats, Profile, SessionWithRounds } from '@/lib/types'

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function getRoundCount(session: SessionWithRounds) {
  return new Set(session.rounds.map((round) => round.round_index || 1)).size
}

function getSessionRanges(session: SessionWithRounds) {
  const ranges = Array.from(new Set(session.rounds.map((round) => String(round.range)).filter(Boolean)))
  if (ranges.length === 0) return '3PT'
  return ranges.length === 1 ? ranges[0] : 'Mixed'
}

function getProofBadge(session: SessionWithRounds) {
  if (session.proof.status === 'verified') return <Badge variant="success">Verified</Badge>
  if (session.proof.status === 'submitted') return <Badge variant="analytics">Proof submitted</Badge>
  if (session.proof.status === 'rejected') return <Badge variant="destructive">Proof rejected</Badge>
  return <Badge variant="outline">Logged</Badge>
}

export function PlayerProfile({
  profile,
  stats,
  sessions,
}: {
  profile: Profile | null
  stats: DashboardStats
  sessions: SessionWithRounds[]
}) {
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied' | 'error'>('idle')
  const displayName = profile?.full_name || 'SmartShooter Athlete'
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Today'
  const earnedBadges = getSmartBadges(stats, sessions).filter((badge) => badge.earned)
  const completedChallenge = getFiveHundredShotWeekChallenge(sessions, profile).completed
  const challengeBadges = earnedBadges.filter((badge) => badge.id === 'challenge-500-shot-week')
  const recentSessions = sessions.slice(0, 5)
  const proofSessions = sessions.filter((session) => session.proof.status === 'submitted' || session.proof.status === 'verified').length
  const profileSummary = useMemo(() => {
    return `${displayName} on SmartShooter: ${stats.totalShotsAttempted} shots, ${stats.totalShotsMade} makes, ${stats.overallAccuracy}% accuracy, ${stats.currentStreak}-day streak. Proof you put in shots.`
  }, [displayName, stats.currentStreak, stats.overallAccuracy, stats.totalShotsAttempted, stats.totalShotsMade])

  async function shareProfile() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${displayName} on SmartShooter`,
          text: profileSummary,
          url: window.location.href,
        })
        setShareStatus('shared')
        return
      }

      await navigator.clipboard.writeText(`${profileSummary} ${window.location.href}`)
      setShareStatus('copied')
    } catch {
      setShareStatus('error')
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-md bg-background pb-10 md:max-w-3xl lg:max-w-4xl">
      <div className="px-5 pb-5 pt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="size-4" />
              App
            </Link>
          </Button>
          <Badge variant="analytics">Player Profile</Badge>
        </div>

        <section className="hero-surface overflow-hidden rounded-[1.5rem] border p-5">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-primary/35 bg-secondary text-2xl font-black text-primary">
                {getInitials(displayName)}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Proof you put in shots.</p>
                <h1 className="mt-1 truncate text-3xl font-black tracking-tight text-foreground">{displayName}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile?.position || 'Basketball shooter'} · Member since {memberSince}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-xl font-bold text-foreground">{stats.totalSessions}</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Sessions</p>
            </div>
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-xl font-bold text-primary">{earnedBadges.length}</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Badges</p>
            </div>
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-xl font-bold text-foreground">{proofSessions}</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Proofs</p>
            </div>
          </div>

          <div className="mt-4">
            <Button onClick={shareProfile} size="lg" className="w-full">
              {shareStatus === 'copied' ? <Copy className="size-4" /> : <Share2 className="size-4" />}
              Share Profile Summary
            </Button>
            {shareStatus !== 'idle' && (
              <p className={`mt-3 text-center text-xs ${shareStatus === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
                {shareStatus === 'shared' && 'Share sheet opened.'}
                {shareStatus === 'copied' && 'Profile summary copied.'}
                {shareStatus === 'error' && 'Unable to share this profile right now.'}
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="px-5 mb-3">
        <SectionHeader title="Career Snapshot" description="Shooting volume, accuracy, streak, and court identity." />
      </div>
      <section className="grid grid-cols-2 gap-3 px-5 mb-5 md:grid-cols-3">
        <MetricCard label="Total Shots" value={stats.totalShotsAttempted} tone="neutral" icon={<Target className="size-4" />} />
        <MetricCard label="Total Makes" value={stats.totalShotsMade} tone="primary" icon={<Award className="size-4" />} />
        <MetricCard label="Accuracy" value={stats.overallAccuracy} unit="%" tone="analytics" icon={<TrendingUp className="size-4" />} />
        <MetricCard label="Streak" value={stats.currentStreak} helper="days" tone="success" icon={<Flame className="size-4" />} />
        <MetricCard label="Best Zone" value={stats.bestZone ?? 'None yet'} tone="success" icon={<Medal className="size-4" />} />
        <MetricCard label="Weak Zone" value={stats.weakestZone ?? 'None yet'} tone="warning" icon={<TrendingDown className="size-4" />} />
      </section>

      <section className="px-5 mb-5">
        <div className="premium-card rounded-card border p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Challenge Proof</p>
              <h2 className="mt-1 text-lg font-bold text-foreground">500-Shot Week</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {completedChallenge ? 'Completed this week.' : `${Math.max(500 - stats.currentWeekShots, 0)} shots left this week.`}
              </p>
            </div>
            <Badge variant={completedChallenge ? 'success' : 'outline'}>
              {completedChallenge ? 'Completed' : `${Math.min(Math.round((stats.currentWeekShots / 500) * 100), 100)}%`}
            </Badge>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary shadow-primary-glow"
              style={{ width: `${Math.min(Math.round((stats.currentWeekShots / 500) * 100), 100)}%` }}
            />
          </div>
        </div>
      </section>

      <section className="px-5 mb-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">Completed Badges</h2>
            <p className="text-xs text-muted-foreground">Milestones earned from logged shooting data.</p>
          </div>
          <Badge variant="analytics">{earnedBadges.length}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(challengeBadges.length > 0 ? challengeBadges : earnedBadges.slice(-4).reverse()).map((badge) => (
            <div key={badge.id} className="premium-card rounded-card border border-primary/20 p-4">
              <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Medal className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-foreground">{badge.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{badge.description}</p>
            </div>
          ))}
          {earnedBadges.length === 0 && (
            <div className="premium-card col-span-2 rounded-card border p-5 text-center">
              <Target className="mx-auto mb-3 size-6 text-primary" />
              <h3 className="text-base font-bold text-foreground">No badges yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Log sessions to build your public proof layer.</p>
            </div>
          )}
        </div>
      </section>

      <section className="px-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">Recent Sessions</h2>
            <p className="text-xs text-muted-foreground">Latest proof of shooting work.</p>
          </div>
          <Badge variant="outline">{recentSessions.length}</Badge>
        </div>
        <div className="flex flex-col gap-3">
          {recentSessions.map((session) => (
            <div key={session.id} className="premium-card rounded-card border p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground">{session.training_type}</h3>
                    <Badge variant="analytics">{getSessionRanges(session)}</Badge>
                    {getProofBadge(session)}
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(session.session_date)}</p>
                </div>
                <p className="font-mono text-xl font-bold text-primary">{session.accuracy}%</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-secondary py-2">
                  <p className="font-mono text-sm font-bold text-foreground">{session.total_attempts}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Shots</p>
                </div>
                <div className="rounded-lg bg-secondary py-2">
                  <p className="font-mono text-sm font-bold text-foreground">{session.total_makes}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Makes</p>
                </div>
                <div className="rounded-lg bg-secondary py-2">
                  <p className="font-mono text-sm font-bold text-foreground">{getRoundCount(session)}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Rounds</p>
                </div>
              </div>
            </div>
          ))}
          {recentSessions.length === 0 && (
            <div className="premium-card rounded-card border p-5 text-center">
              <CalendarDays className="mx-auto mb-3 size-6 text-primary" />
              <h3 className="text-base font-bold text-foreground">No sessions yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Your recent shooting activity will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
