'use client'

import { useState } from 'react'
import type { User as FirebaseUser } from 'firebase/auth'
import { User, Settings, Moon, Sun, ChevronRight, Flame, Calendar, Target, LogOut } from 'lucide-react'
import { signOut as firebaseSignOut } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase/client'
import type { DashboardStats, Profile as UserProfile } from '@/lib/types'

function StatBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-card rounded-xl p-4 border border-border flex items-center gap-3">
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
  onSignedOut,
}: {
  user: FirebaseUser
  profile: UserProfile | null
  stats: DashboardStats
  onSignedOut: () => void
}) {
  const [darkMode, setDarkMode] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState('')
  const goalProgress = stats.weeklyProgress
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
        <div className="bg-card rounded-xl p-5 border border-border flex items-center gap-4">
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
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Weekly Goal
            </h3>
            <span className="text-xs font-mono text-muted-foreground">
              {stats.currentWeekShots} / {stats.weeklyShotGoal}
            </span>
          </div>
          <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <p className="text-xs text-primary font-semibold mt-2">
            {goalProgress >= 100 ? 'Goal exceeded' : `${Math.max(stats.weeklyShotGoal - stats.currentWeekShots, 0)} shots remaining`}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-6">
        <StatBlock icon={<Target className="w-4 h-4" />} label="Total Sessions" value={stats.totalSessions} />
        <StatBlock icon={<Flame className="w-4 h-4" />} label="Day Streak" value={stats.currentStreak} />
        <StatBlock icon={<Calendar className="w-4 h-4" />} label="Weekly Volume" value={stats.currentWeekShots} />
        <StatBlock icon={<Target className="w-4 h-4" />} label="Weekly Goal" value={stats.weeklyShotGoal} />
      </div>

      {/* Settings */}
      <div className="px-5">
        <div className="bg-card rounded-xl px-4 border border-border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground pt-4 pb-2">
            Settings
          </h3>

          <SettingsRow label="Appearance">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm"
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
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
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </SettingsRow>

          <SettingsRow label="Export Data">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </SettingsRow>

          <SettingsRow label="About SmartShooter">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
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
