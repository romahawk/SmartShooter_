'use client'

import { useState } from 'react'
import { User, Settings, Moon, Sun, ChevronRight, Flame, Calendar, Target } from 'lucide-react'
import { athleteProfile } from '@/lib/data'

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

export function Profile() {
  const [darkMode, setDarkMode] = useState(true)
  const goalProgress = Math.min((athleteProfile.weeklyVolume / athleteProfile.weeklyGoal) * 100, 100)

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
            <span className="text-xl font-bold text-primary">MT</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{athleteProfile.name}</h2>
            <p className="text-xs text-muted-foreground">{athleteProfile.position}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Member since {athleteProfile.memberSince}</p>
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
              {athleteProfile.weeklyVolume} / {athleteProfile.weeklyGoal}
            </span>
          </div>
          <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <p className="text-xs text-primary font-semibold mt-2">
            {goalProgress >= 100 ? 'Goal exceeded' : `${(athleteProfile.weeklyGoal - athleteProfile.weeklyVolume)} shots remaining`}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-6">
        <StatBlock icon={<Target className="w-4 h-4" />} label="Total Sessions" value={athleteProfile.totalSessions} />
        <StatBlock icon={<Flame className="w-4 h-4" />} label="Day Streak" value={athleteProfile.streak} />
        <StatBlock icon={<Calendar className="w-4 h-4" />} label="Weekly Volume" value={athleteProfile.weeklyVolume} />
        <StatBlock icon={<Target className="w-4 h-4" />} label="Weekly Goal" value={athleteProfile.weeklyGoal} />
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
        </div>
      </div>
    </div>
  )
}
