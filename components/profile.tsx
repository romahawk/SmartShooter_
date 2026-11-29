'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { User as FirebaseUser } from 'firebase/auth'
import { User, Moon, Sun, ChevronRight, Flame, Calendar, Target, LogOut } from 'lucide-react'
import { signOut as firebaseSignOut } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase/client'
import { updateWeeklyShotGoal } from '@/lib/sessions'
import { BadgesGrid } from '@/components/badges-panel'
import { Button } from '@/components/ui/button'
import type { DashboardStats, Profile as UserProfile, SessionWithRounds } from '@/lib/types'

function StatBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="premium-card rounded-xl p-4 border flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold font-mono text-foreground">{value}</p>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

function SettingsRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-border last:border-b-0">
      <span className="text-sm text-foreground">{label}</span>
      {children}
    </div>
  )
}

export function Profile({
  user,
  profile,
  stats,
  sessions,
  themeMode,
  onThemeModeChange,
  onOpenGuide,
  onProfileUpdated,
  onSignedOut,
}: {
  user: FirebaseUser
  profile: UserProfile | null
  stats: DashboardStats
  sessions: SessionWithRounds[]
  themeMode: 'dark' | 'light'
  onThemeModeChange: (mode: 'dark' | 'light') => void
  onOpenGuide: () => void
  onProfileUpdated: () => Promise<void>
  onSignedOut: () => void
}) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isEditingGoal, setIsEditingGoal] = useState(false)
  const [isSavingGoal, setIsSavingGoal] = useState(false)
  const [goalInput, setGoalInput] = useState(String(stats.weeklyShotGoal))
  const [goalMessage, setGoalMessage] = useState('')
  const [error, setError] = useState('')
  const goalProgress = stats.weeklyProgress
  const goalBarProgress = Math.min(goalProgress, 100)
  const extraShots = Math.max(stats.currentWeekShots - stats.weeklyShotGoal, 0)
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'SmartShooter Athlete'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Today'

  useEffect(() => {
    if (!isEditingGoal) {
      setGoalInput(String(stats.weeklyShotGoal))
    }
  }, [isEditingGoal, stats.weeklyShotGoal])

  async function saveWeeklyGoal() {
    const nextGoal = Number.parseInt(goalInput, 10)
    setError('')
    setGoalMessage('')

    if (!Number.isFinite(nextGoal) || nextGoal < 1) {
      setError('Enter a weekly shot goal of at least 1 shot.')
      return
    }

    setIsSavingGoal(true)
    try {
      await updateWeeklyShotGoal(user.uid, nextGoal)
      setGoalMessage('Weekly goal updated.')
      setIsEditingGoal(false)
      await onProfileUpdated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update weekly goal.')
    } finally {
      setIsSavingGoal(false)
    }
  }

  async function signOut() {
    setIsSigningOut(true)
    setError('')

    try {
      const auth = getFirebaseAuth()
      await firebaseSignOut(auth)
      onSignedOut()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log out.')
      setIsSigningOut(false)
    }
  }

  return (
    <div className="flex flex-col pb-20">
      {/* Header */}
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">Profile</h1>
        </div>
      </div>

      {/* Avatar & Info */}
      <div className="px-5 mb-6">
        <div className="hero-surface rounded-xl p-5 border flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center border-2 border-primary/30">
            <span className="text-xl font-bold text-primary">{initials}</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{displayName}</h2>
            <p className="text-xs text-muted-foreground">{profile?.position || user.email}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Member since {memberSince}</p>
          </div>
        </div>
      </div>

      {/* Weekly Goal Progress */}
      <div className="px-5 mb-5">
        <div className="premium-card rounded-xl p-4 border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Weekly Goal
            </h3>
            <span className="text-xs font-mono text-muted-foreground">
              {stats.currentWeekShots} / {stats.weeklyShotGoal} - {Math.round(goalProgress)}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full shadow-primary-glow transition-all duration-500"
              style={{ width: `${goalBarProgress}%` }}
            />
          </div>
          <p className="text-xs text-primary font-semibold mt-2">
            {goalProgress >= 100
              ? `Goal exceeded: ${Math.round(goalProgress)}% (+${extraShots} shots)`
              : `${Math.max(stats.weeklyShotGoal - stats.currentWeekShots, 0)} shots remaining`}
          </p>
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="premium-card rounded-xl p-4 border">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Weekly Shot Goal
              </h3>
              <p className="mt-1 text-sm text-foreground">{stats.weeklyShotGoal} shots / week</p>
            </div>
            {!isEditingGoal && (
              <Button variant="secondary" size="sm" onClick={() => setIsEditingGoal(true)}>
                Edit
              </Button>
            )}
          </div>

          {isEditingGoal && (
            <div className="flex flex-col gap-3">
              <label className="block">
                <span className="sr-only">Weekly shot goal</span>
                <input
                  type="number"
                  min={1}
                  value={goalInput}
                  onChange={(event) => setGoalInput(event.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary px-3 py-3 text-center font-mono text-xl font-bold text-foreground focus:border-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setGoalInput(String(stats.weeklyShotGoal))
                    setIsEditingGoal(false)
                  }}
                  disabled={isSavingGoal}
                >
                  Cancel
                </Button>
                <Button onClick={saveWeeklyGoal} disabled={isSavingGoal}>
                  {isSavingGoal ? 'Saving...' : 'Save Goal'}
                </Button>
              </div>
            </div>
          )}

          {goalMessage && <p className="mt-3 text-sm font-semibold text-success">{goalMessage}</p>}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-6">
        <StatBlock icon={<Target className="w-4 h-4" />} label="Total Sessions" value={stats.totalSessions} />
        <StatBlock icon={<Flame className="w-4 h-4" />} label="Day Streak" value={stats.currentStreak} />
        <StatBlock icon={<Calendar className="w-4 h-4" />} label="Weekly Volume" value={stats.currentWeekShots} />
        <StatBlock icon={<Target className="w-4 h-4" />} label="Weekly Goal" value={stats.weeklyShotGoal} />
      </div>

      <BadgesGrid stats={stats} sessions={sessions} />

      {/* Settings */}
      <div className="px-5">
        <div className="premium-card rounded-xl px-4 border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground pt-4 pb-2">
            Settings
          </h3>

          <SettingsRow label="Appearance">
            <button
              onClick={() => onThemeModeChange(themeMode === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm"
              aria-label="Toggle appearance"
            >
              {themeMode === 'dark' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs text-foreground">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs text-foreground">Light</span>
                </>
              )}
            </button>
          </SettingsRow>

          <SettingsRow label="Notifications">
            <span className="text-xs text-muted-foreground">Coming soon</span>
          </SettingsRow>

          <SettingsRow label="Export Data">
            <span className="text-xs text-muted-foreground">Coming soon</span>
          </SettingsRow>

          <SettingsRow label="About SmartShooter">
            <button
              onClick={onOpenGuide}
              className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm text-foreground"
            >
              <span className="text-xs">Guide</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </SettingsRow>

          <SettingsRow label="Player Profile">
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm text-foreground"
            >
              <span className="text-xs">View</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          </SettingsRow>

          <SettingsRow label="Log Out">
            <button
              onClick={signOut}
              disabled={isSigningOut}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm text-foreground disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs">{isSigningOut ? 'Logging out...' : 'Log out'}</span>
            </button>
          </SettingsRow>
        </div>
        {error && <p className="text-sm text-destructive mt-3">{error}</p>}
      </div>
    </div>
  )
}
