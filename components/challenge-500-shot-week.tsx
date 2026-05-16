'use client'

import { useState } from 'react'
import { CheckCircle2, Copy, Medal, Share2, ShieldCheck, Target, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SectionHeader } from '@/components/ui/section-header'
import { getFiveHundredShotWeekChallenge, type ChallengeParticipant } from '@/lib/challenges'
import type { Profile, SessionWithRounds } from '@/lib/types'

function formatChallengeDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function getProofLabel(participant: ChallengeParticipant) {
  if (participant.proofStatus === 'verified') return 'Verified'
  if (participant.proofStatus === 'submitted') return 'Proof submitted'
  if (participant.proofStatus === 'mixed') return 'Mixed proof'
  return 'Logged'
}

function getProofVariant(participant: ChallengeParticipant) {
  if (participant.proofStatus === 'verified') return 'success'
  if (participant.proofStatus === 'submitted' || participant.proofStatus === 'mixed') return 'analytics'
  return 'outline'
}

export function Challenge500ShotWeek({
  profile,
  sessions,
  onLogSession,
}: {
  profile: Profile | null
  sessions: SessionWithRounds[]
  onLogSession: () => void
}) {
  const challenge = getFiveHundredShotWeekChallenge(sessions, profile)
  const shotsRemaining = Math.max(challenge.goal - challenge.totalAttempts, 0)
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied' | 'error'>('idle')

  async function shareChallenge() {
    const text = challenge.completed
      ? `I completed the SmartShooter 500-Shot Week with ${challenge.totalAttempts} shots at ${challenge.accuracy}% accuracy.`
      : `I am ${challenge.progress}% through the SmartShooter 500-Shot Week: ${challenge.totalAttempts}/${challenge.goal} shots logged.`

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'SmartShooter 500-Shot Week',
          text,
        })
        setShareStatus('shared')
        return
      }

      await navigator.clipboard.writeText(text)
      setShareStatus('copied')
    } catch {
      setShareStatus('error')
    }
  }

  return (
    <div className="px-5 mb-5">
      <SectionHeader
        eyebrow="Challenge"
        title="500-Shot Week"
        description="Log 500 shot attempts before the week ends."
        className="mb-3"
      />

      <div className="hero-surface overflow-hidden rounded-[1.35rem] border">
        <div className="border-b border-border/70 p-4">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant={challenge.completed ? 'success' : 'default'}>
                  {challenge.completed ? 'Completed' : 'Live'}
                </Badge>
                <Badge variant="outline">
                  {formatChallengeDate(challenge.startDate)} - {formatChallengeDate(challenge.endDate)}
                </Badge>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {challenge.completed ? 'Badge earned.' : `${shotsRemaining} shots left`}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {challenge.completed
                  ? '500-Shot Week is complete. Share the work.'
                  : `${challenge.daysRemaining + 1} days including today to finish strong.`}
              </p>
            </div>
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              {challenge.completed ? <Medal className="size-7" /> : <Target className="size-7" />}
            </div>
          </div>

          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-4xl font-bold text-primary">{challenge.totalAttempts}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                of {challenge.goal} shots
              </p>
            </div>
            <p className="font-mono text-2xl font-bold text-foreground">{challenge.progress}%</p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-secondary ring-1 ring-border">
            <div className="h-full rounded-full bg-primary shadow-primary-glow transition-all" style={{ width: `${challenge.progress}%` }} />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-lg font-bold text-foreground">{challenge.sessions.length}</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Sessions</p>
            </div>
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-lg font-bold text-foreground">{challenge.totalMakes}</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Makes</p>
            </div>
            <div className="rounded-xl bg-secondary/80 py-3">
              <p className="font-mono text-lg font-bold text-primary">{challenge.accuracy}%</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Accuracy</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button onClick={onLogSession} size="lg">
              <Target className="size-4" />
              Log Shots
            </Button>
            <Button onClick={shareChallenge} variant="secondary" size="lg">
              {shareStatus === 'copied' ? <Copy className="size-4" /> : <Share2 className="size-4" />}
              Share
            </Button>
          </div>
          {shareStatus !== 'idle' && (
            <p className={`mt-3 text-center text-xs ${shareStatus === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
              {shareStatus === 'shared' && 'Share sheet opened.'}
              {shareStatus === 'copied' && 'Challenge result copied.'}
              {shareStatus === 'error' && 'Unable to share this challenge right now.'}
            </p>
          )}
        </div>

        <div className="p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">Weekly Leaderboard</h3>
            </div>
            <Badge variant="analytics">Attempts</Badge>
          </div>

          <div className="space-y-2">
            {challenge.leaderboard.map((participant, index) => (
              <div key={participant.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-secondary/70 px-3 py-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-background font-mono text-sm font-bold text-primary">
                  {index + 1}
                </div>
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-foreground">{participant.name}</p>
                    {participant.completed && <CheckCircle2 className="size-4 shrink-0 text-success" />}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getProofVariant(participant)}>
                      <ShieldCheck className="size-3" />
                      {getProofLabel(participant)}
                    </Badge>
                    {participant.proofLevel === 'external_link' && <Badge variant="outline">External proof</Badge>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-foreground">{participant.totalAttempts}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {participant.accuracy}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
