import type { Profile, SessionWithRounds } from '@/lib/types'

export const FIVE_HUNDRED_SHOT_WEEK_GOAL = 500

export interface ChallengeParticipant {
  id: string
  name: string
  totalAttempts: number
  totalMakes: number
  accuracy: number
  proofSubmittedSessions: number
  verifiedSessions: number
  proofLevel: 'basic' | 'external_link'
  proofStatus: 'none' | 'submitted' | 'verified' | 'mixed'
  completed: boolean
}

export interface FiveHundredShotWeekChallenge {
  id: '500-shot-week'
  name: '500-Shot Week'
  goal: number
  startDate: string
  endDate: string
  daysRemaining: number
  totalAttempts: number
  totalMakes: number
  accuracy: number
  progress: number
  completed: boolean
  sessions: SessionWithRounds[]
  leaderboard: ChallengeParticipant[]
}

function round1(value: number) {
  return Number(value.toFixed(1))
}

function accuracy(makes: number, attempts: number) {
  return attempts > 0 ? round1((makes / attempts) * 100) : 0
}

function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function startOfWeek(date: Date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

function getProfileDisplayName(profile: Profile | null) {
  return profile?.full_name?.trim() || 'You'
}

function getProofSummary(sessions: SessionWithRounds[]) {
  const proofSubmittedSessions = sessions.filter((session) => session.proof.status === 'submitted').length
  const verifiedSessions = sessions.filter((session) => session.proof.status === 'verified').length
  const externalProofSessions = sessions.filter((session) => session.proof.level === 'external_link').length

  let proofStatus: ChallengeParticipant['proofStatus'] = 'none'
  if (verifiedSessions > 0 && proofSubmittedSessions === 0) proofStatus = 'verified'
  if (proofSubmittedSessions > 0 && verifiedSessions === 0) proofStatus = 'submitted'
  if (proofSubmittedSessions > 0 && verifiedSessions > 0) proofStatus = 'mixed'

  return {
    proofSubmittedSessions,
    verifiedSessions,
    proofLevel: externalProofSessions > 0 ? 'external_link' as const : 'basic' as const,
    proofStatus,
  }
}

export function getFiveHundredShotWeekChallenge(
  sessions: SessionWithRounds[],
  profile: Profile | null,
  today = new Date(),
): FiveHundredShotWeekChallenge {
  const weekStart = startOfWeek(today)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const startDate = toDateKey(weekStart)
  const endDate = toDateKey(weekEnd)
  const todayKey = toDateKey(today)
  const challengeSessions = sessions.filter((session) => session.session_date >= startDate && session.session_date <= endDate)
  const totalAttempts = challengeSessions.reduce((sum, session) => sum + session.total_attempts, 0)
  const totalMakes = challengeSessions.reduce((sum, session) => sum + session.total_makes, 0)
  const completed = totalAttempts >= FIVE_HUNDRED_SHOT_WEEK_GOAL
  const proofSummary = getProofSummary(challengeSessions)
  const daysRemaining = Math.max(Math.ceil((weekEnd.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)), 0)
  const participant: ChallengeParticipant = {
    id: profile?.id ?? 'current-user',
    name: getProfileDisplayName(profile),
    totalAttempts,
    totalMakes,
    accuracy: accuracy(totalMakes, totalAttempts),
    completed,
    ...proofSummary,
  }

  return {
    id: '500-shot-week',
    name: '500-Shot Week',
    goal: FIVE_HUNDRED_SHOT_WEEK_GOAL,
    startDate,
    endDate,
    daysRemaining: todayKey > endDate ? 0 : daysRemaining,
    totalAttempts,
    totalMakes,
    accuracy: participant.accuracy,
    progress: Math.min(Math.round((totalAttempts / FIVE_HUNDRED_SHOT_WEEK_GOAL) * 100), 100),
    completed,
    sessions: challengeSessions,
    leaderboard: [participant].sort((a, b) => {
      const attemptsSort = b.totalAttempts - a.totalAttempts
      return attemptsSort === 0 ? b.accuracy - a.accuracy : attemptsSort
    }),
  }
}
