import type { DashboardStats, SessionWithRounds } from '@/lib/types'
import { getFiveHundredShotWeekChallenge } from '@/lib/challenges'

export type BadgeTone = 'primary' | 'analytics' | 'success' | 'warning'
export type BadgeCategory = 'Consistency' | 'Volume' | 'Accuracy' | 'Zones' | 'Growth'

export interface SmartBadge {
  id: string
  title: string
  description: string
  category: BadgeCategory
  tone: BadgeTone
  earned: boolean
  current: number
  target: number
  progress: number
}

function clampProgress(current: number, target: number) {
  if (target <= 0) return 0
  return Math.min(Math.round((current / target) * 100), 100)
}

function createBadge(input: Omit<SmartBadge, 'earned' | 'progress'>): SmartBadge {
  return {
    ...input,
    earned: input.current >= input.target,
    progress: clampProgress(input.current, input.target),
  }
}

function getBestQualifiedZoneAccuracy(stats: DashboardStats) {
  return stats.zoneStats.reduce((best, zone) => {
    if (zone.attempts < 25) return best
    return Math.max(best, zone.accuracy)
  }, 0)
}

function getBalancedZoneCount(stats: DashboardStats) {
  return stats.zoneStats.filter((zone) => zone.attempts >= 10).length
}

function getRecentImprovement(sessions: SessionWithRounds[]) {
  if (sessions.length < 6) return 0

  const sorted = [...sessions].sort((a, b) => b.session_date.localeCompare(a.session_date))
  const recent = sorted.slice(0, 3)
  const previous = sorted.slice(3, 6)
  const recentAttempts = recent.reduce((sum, session) => sum + session.total_attempts, 0)
  const recentMakes = recent.reduce((sum, session) => sum + session.total_makes, 0)
  const previousAttempts = previous.reduce((sum, session) => sum + session.total_attempts, 0)
  const previousMakes = previous.reduce((sum, session) => sum + session.total_makes, 0)

  if (recentAttempts === 0 || previousAttempts === 0) return 0

  const recentAccuracy = (recentMakes / recentAttempts) * 100
  const previousAccuracy = (previousMakes / previousAttempts) * 100

  return Math.max(Number((recentAccuracy - previousAccuracy).toFixed(1)), 0)
}

export function getSmartBadges(stats: DashboardStats, sessions: SessionWithRounds[]): SmartBadge[] {
  const topSessionAccuracy = sessions.reduce((best, session) => Math.max(best, session.accuracy), 0)
  const bestQualifiedZoneAccuracy = getBestQualifiedZoneAccuracy(stats)
  const balancedZoneCount = getBalancedZoneCount(stats)
  const recentImprovement = getRecentImprovement(sessions)
  const fiveHundredShotWeek = getFiveHundredShotWeekChallenge(sessions, null)

  return [
    createBadge({
      id: 'first-session',
      title: 'First Activity',
      description: 'Log your first shooting session.',
      category: 'Consistency',
      tone: 'primary',
      current: stats.totalSessions,
      target: 1,
    }),
    createBadge({
      id: 'three-sessions',
      title: 'Routine Builder',
      description: 'Log 3 total sessions.',
      category: 'Consistency',
      tone: 'success',
      current: stats.totalSessions,
      target: 3,
    }),
    createBadge({
      id: 'three-day-streak',
      title: 'Three-Day Streak',
      description: 'Train on 3 consecutive days.',
      category: 'Consistency',
      tone: 'success',
      current: stats.currentStreak,
      target: 3,
    }),
    createBadge({
      id: 'weekly-goal',
      title: 'Weekly Goal',
      description: 'Reach your weekly shot target.',
      category: 'Volume',
      tone: 'primary',
      current: stats.currentWeekShots,
      target: stats.weeklyShotGoal,
    }),
    createBadge({
      id: 'challenge-500-shot-week',
      title: '500-Shot Week',
      description: 'Complete the weekly SmartShooter challenge.',
      category: 'Volume',
      tone: 'primary',
      current: fiveHundredShotWeek.totalAttempts,
      target: fiveHundredShotWeek.goal,
    }),
    createBadge({
      id: 'five-hundred-shots',
      title: '500 Shots',
      description: 'Record 500 total shots.',
      category: 'Volume',
      tone: 'analytics',
      current: stats.totalShotsAttempted,
      target: 500,
    }),
    createBadge({
      id: 'thousand-shots',
      title: '1,000 Shots',
      description: 'Record 1,000 total shots.',
      category: 'Volume',
      tone: 'analytics',
      current: stats.totalShotsAttempted,
      target: 1000,
    }),
    createBadge({
      id: 'fifty-percent',
      title: '50% Accuracy',
      description: 'Reach 50% overall accuracy with real volume.',
      category: 'Accuracy',
      tone: 'warning',
      current: stats.totalShotsAttempted >= 100 ? stats.overallAccuracy : 0,
      target: 50,
    }),
    createBadge({
      id: 'sixty-session',
      title: '60% Session',
      description: 'Save a session at 60% or better.',
      category: 'Accuracy',
      tone: 'primary',
      current: topSessionAccuracy,
      target: 60,
    }),
    createBadge({
      id: 'hot-zone',
      title: 'Hot Zone',
      description: 'Build one 60% zone with at least 25 attempts.',
      category: 'Zones',
      tone: 'success',
      current: bestQualifiedZoneAccuracy,
      target: 60,
    }),
    createBadge({
      id: 'balanced-map',
      title: 'Full Court Map',
      description: 'Record 10+ attempts in all five spots.',
      category: 'Zones',
      tone: 'analytics',
      current: balancedZoneCount,
      target: 5,
    }),
    createBadge({
      id: 'five-point-growth',
      title: 'Accuracy Climb',
      description: 'Improve recent accuracy by 5 points.',
      category: 'Growth',
      tone: 'success',
      current: recentImprovement,
      target: 5,
    }),
  ]
}

export function getEarnedBadges(stats: DashboardStats, sessions: SessionWithRounds[]) {
  return getSmartBadges(stats, sessions).filter((badge) => badge.earned)
}

export function getNextBadges(stats: DashboardStats, sessions: SessionWithRounds[], limit = 3) {
  return getSmartBadges(stats, sessions)
    .filter((badge) => !badge.earned)
    .sort((a, b) => b.progress - a.progress)
    .slice(0, limit)
}
