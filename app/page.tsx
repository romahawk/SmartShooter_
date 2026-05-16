'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { BottomNav, type Tab } from '@/components/bottom-nav'
import { Dashboard } from '@/components/dashboard'
import { LogSession } from '@/components/log-session'
import { Analytics } from '@/components/analytics'
import { Profile } from '@/components/profile'
import { SessionHistory } from '@/components/session-history'
import { HelpGuide } from '@/components/help-guide'
import { OnboardingWelcome } from '@/components/onboarding-welcome'
import { BadgeUnlockPopup } from '@/components/badges-panel'
import { getEarnedBadges, type SmartBadge } from '@/lib/badges'
import { ensureProfile, getCurrentUser, getDashboardStatsFromSessions, getUserSessions } from '@/lib/sessions'
import type { DashboardStats, Profile as UserProfile, SessionWithRounds } from '@/lib/types'

type LoadState = 'loading' | 'ready' | 'error'
type ThemeMode = 'dark' | 'light'
const ONBOARDING_KEY = 'smartshooter-onboarding-v1'

export default function SmartShooterApp() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark')
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [error, setError] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [sessions, setSessions] = useState<SessionWithRounds[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [unlockedBadges, setUnlockedBadges] = useState<SmartBadge[]>([])
  const earnedBadgeIdsRef = useRef<Set<string> | null>(null)

  const refreshData = useCallback(async (options: { showLoading?: boolean } = {}) => {
    try {
      if (options.showLoading !== false) {
        setLoadState('loading')
      }
      setError('')
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        window.location.href = '/login'
        return
      }

      const nextProfile = await ensureProfile(currentUser)
      const nextSessions = await getUserSessions(currentUser.uid)
      const nextStats = await getDashboardStatsFromSessions(currentUser.uid, nextSessions)
      const nextEarnedBadges = getEarnedBadges(nextStats, nextSessions)
      const nextEarnedBadgeIds = new Set(nextEarnedBadges.map((badge) => badge.id))

      if (earnedBadgeIdsRef.current) {
        const newlyUnlocked = nextEarnedBadges.filter((badge) => !earnedBadgeIdsRef.current?.has(badge.id))
        if (newlyUnlocked.length > 0) {
          setUnlockedBadges(newlyUnlocked)
        }
      }
      earnedBadgeIdsRef.current = nextEarnedBadgeIds

      setUser(currentUser)
      setProfile(nextProfile)
      setSessions(nextSessions)
      setStats(nextStats)
      setLoadState('ready')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load your SmartShooter data.'
      setError(
        message.includes('Missing or insufficient permissions')
          ? 'Firestore denied access. Deploy the Firestore rules for this Firebase project, then retry.'
          : message,
      )
      setLoadState('error')
    }
  }, [])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('smartshooter-theme')
    const nextTheme = savedTheme === 'light' ? 'light' : 'dark'
    setThemeMode(nextTheme)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode
    document.documentElement.classList.toggle('dark', themeMode === 'dark')
    document.documentElement.style.colorScheme = themeMode
    window.localStorage.setItem('smartshooter-theme', themeMode)
  }, [themeMode])

  useEffect(() => {
    if (loadState !== 'ready') return

    const dismissed = window.localStorage.getItem(ONBOARDING_KEY) === 'dismissed'
    setShowOnboarding(!dismissed && sessions.length === 0)
  }, [loadState, sessions.length])

  function dismissOnboarding() {
    window.localStorage.setItem(ONBOARDING_KEY, 'dismissed')
    setShowOnboarding(false)
  }

  function startFirstSession() {
    dismissOnboarding()
    setActiveTab('log')
  }

  function openGuide() {
    dismissOnboarding()
    setActiveTab('guide')
  }

  return (
    <div className="min-h-screen bg-background mx-auto relative max-w-md md:max-w-3xl lg:max-w-4xl">
      <div className="h-[env(safe-area-inset-top)]" />

      {loadState === 'loading' && (
        <div className="min-h-screen flex items-center justify-center px-5">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">Loading your sessions...</p>
          </div>
        </div>
      )}

      {loadState === 'error' && (
        <div className="min-h-screen flex items-center justify-center px-5">
          <div className="premium-card border rounded-xl p-5 text-center">
            <h1 className="text-lg font-bold mb-2">Could not load SmartShooter</h1>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            {error.includes('Missing Firebase environment variables') && (
              <div className="text-left bg-secondary rounded-lg p-3 mb-4">
                <p className="text-xs text-muted-foreground mb-2">Create `.env.local` in the project root:</p>
                <pre className="text-[11px] text-foreground whitespace-pre-wrap">
                  NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key{'\n'}
                  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com{'\n'}
                  NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
                </pre>
              </div>
            )}
            {error.includes('Firestore denied access') && (
              <div className="text-left bg-secondary rounded-lg p-3 mb-4">
                <p className="text-xs text-muted-foreground mb-2">Run this from the project root:</p>
                <pre className="text-[11px] text-foreground whitespace-pre-wrap">firebase deploy --only firestore:rules</pre>
              </div>
            )}
            <button
              onClick={() => refreshData()}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {loadState === 'ready' && user && stats && (
        <>
          <main role="tabpanel" className="md:px-6 lg:px-8">
            {activeTab === 'dashboard' && (
              <Dashboard
                profile={profile}
                stats={stats}
                sessions={sessions}
                onLogSession={() => setActiveTab('log')}
              />
            )}
            {activeTab === 'log' && (
              <LogSession
                userId={user.uid}
                onSessionSaved={() => refreshData({ showLoading: false })}
                showFirstSessionGuide={sessions.length === 0}
              />
            )}
            {activeTab === 'history' && (
              <SessionHistory
                userId={user.uid}
                sessions={sessions}
                stats={stats}
                onSessionsChanged={() => refreshData({ showLoading: false })}
              />
            )}
            {activeTab === 'analytics' && (
              <Analytics stats={stats} sessions={sessions} hasSessions={sessions.length > 0} />
            )}
            {activeTab === 'profile' && (
              <Profile
                user={user}
                profile={profile}
                stats={stats}
                sessions={sessions}
                themeMode={themeMode}
                onThemeModeChange={setThemeMode}
                onOpenGuide={() => setActiveTab('guide')}
                onProfileUpdated={refreshData}
                onSignedOut={() => (window.location.href = '/login')}
              />
            )}
            {activeTab === 'guide' && (
              <HelpGuide
                onBack={() => setActiveTab('profile')}
                onStartSession={() => setActiveTab('log')}
              />
            )}
          </main>

          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

          {showOnboarding && (
            <OnboardingWelcome
              onStart={startFirstSession}
              onGuide={openGuide}
              onDismiss={dismissOnboarding}
            />
          )}

          <BadgeUnlockPopup badges={unlockedBadges} onClose={() => setUnlockedBadges([])} />
        </>
      )}
    </div>
  )
}
