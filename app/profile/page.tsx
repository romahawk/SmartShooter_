'use client'

import { useCallback, useEffect, useState } from 'react'
import { PlayerProfile } from '@/components/player-profile'
import { ensureProfile, getCurrentUser, getDashboardStatsFromSessions, getUserSessions } from '@/lib/sessions'
import type { DashboardStats, Profile, SessionWithRounds } from '@/lib/types'

type LoadState = 'loading' | 'ready' | 'error'

export default function PlayerProfilePage() {
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [error, setError] = useState('')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [sessions, setSessions] = useState<SessionWithRounds[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)

  const loadProfile = useCallback(async () => {
    try {
      setLoadState('loading')
      setError('')
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        window.location.href = '/login'
        return
      }

      const nextProfile = await ensureProfile(currentUser)
      const nextSessions = await getUserSessions(currentUser.uid)
      const nextStats = await getDashboardStatsFromSessions(currentUser.uid, nextSessions)

      setProfile(nextProfile)
      setSessions(nextSessions)
      setStats(nextStats)
      setLoadState('ready')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this player profile.')
      setLoadState('error')
    }
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  if (loadState === 'loading') {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center justify-center bg-background px-5">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading player profile...</p>
        </div>
      </main>
    )
  }

  if (loadState === 'error' || !stats) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center justify-center bg-background px-5">
        <div className="premium-card rounded-xl border p-5 text-center">
          <h1 className="mb-2 text-lg font-bold text-foreground">Could not load profile</h1>
          <p className="mb-4 text-sm text-muted-foreground">{error}</p>
          <button
            onClick={loadProfile}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Retry
          </button>
        </div>
      </main>
    )
  }

  return <PlayerProfile profile={profile} stats={stats} sessions={sessions} />
}
