import type { User } from 'firebase/auth'
import { onAuthStateChanged } from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  where,
} from 'firebase/firestore'
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client'
import { RANGES, ZONES } from '@/lib/data'
import type {
  ActivityDay,
  CreateSessionInput,
  DashboardStats,
  Profile,
  SessionProof,
  Round,
  Session,
  SessionWithRounds,
  TrainingTypeStats,
  TrendPoint,
  WeeklyTrendPoint,
  ZoneStats,
} from '@/lib/types'

const DAY_MS = 24 * 60 * 60 * 1000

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

function nowIso() {
  return new Date().toISOString()
}

function getProfileName(user: User, profile: Profile | null) {
  return profile?.full_name ?? user.displayName ?? user.email?.split('@')[0] ?? 'SmartShooter'
}

function readString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function readNullableString(value: unknown) {
  return typeof value === 'string' ? value : null
}

function readNumber(value: unknown, fallback = 0) {
  return typeof value === 'number' ? value : fallback
}

function readRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

function timestampToIso(value: unknown) {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toISOString()
  }

  return typeof value === 'string' ? value : nowIso()
}

function getEmptyProof(): SessionProof {
  return {
    level: 'basic',
    status: 'none',
    url: null,
    platform: null,
    submittedAt: null,
    verifiedAt: null,
    rejectionReason: null,
  }
}

function mapProofStatusToVerificationStatus(status: SessionProof['status']): Session['verification_status'] {
  if (status === 'submitted') return 'proof_added'
  if (status === 'verified') return 'verified'
  if (status === 'rejected') return 'flagged'
  return 'self_logged'
}

function normalizeProof(value: unknown, verificationStatus: unknown): SessionProof {
  const proof = readRecord(value)
  const fallback = getEmptyProof()

  if (!proof) {
    const legacyStatus = readString(verificationStatus, 'self_logged')
    if (legacyStatus === 'proof_added') return { ...fallback, level: 'external_link', status: 'submitted' }
    if (legacyStatus === 'verified') return { ...fallback, level: 'external_link', status: 'verified' }
    if (legacyStatus === 'flagged') return { ...fallback, status: 'rejected' }
    return fallback
  }

  const level = readString(proof.level, fallback.level) === 'external_link' ? 'external_link' : 'basic'
  const rawStatus = readString(proof.status, fallback.status)
  const status: SessionProof['status'] =
    rawStatus === 'submitted' || rawStatus === 'verified' || rawStatus === 'rejected' ? rawStatus : 'none'

  return {
    level: status === 'none' ? 'basic' : level,
    status,
    url: readNullableString(proof.url),
    platform: readNullableString(proof.platform),
    submittedAt: proof.submittedAt ? timestampToIso(proof.submittedAt) : null,
    verifiedAt: proof.verifiedAt ? timestampToIso(proof.verifiedAt) : null,
    rejectionReason: readNullableString(proof.rejectionReason),
  }
}

function proofForFirestore(proof: SessionProof) {
  return {
    level: proof.level,
    status: proof.status,
    url: proof.url,
    platform: proof.platform,
    submittedAt: proof.submittedAt,
    verifiedAt: proof.verifiedAt,
    rejectionReason: proof.rejectionReason,
  }
}

function assertProofUrl(value: string) {
  let url: URL

  try {
    url = new URL(value)
  } catch {
    throw new Error('Enter a valid proof URL.')
  }

  if (!['https:', 'http:'].includes(url.protocol)) {
    throw new Error('Proof links must start with http:// or https://.')
  }

  return url
}

export function detectProofPlatform(value: string) {
  const host = assertProofUrl(value).hostname.toLowerCase().replace(/^www\./, '')

  if (host.includes('instagram.com')) return 'Instagram'
  if (host.includes('tiktok.com')) return 'TikTok'
  if (host.includes('youtube.com') || host.includes('youtu.be')) return 'YouTube'
  if (host.includes('drive.google.com')) return 'Google Drive'
  if (host.includes('hudl.com')) return 'Hudl'
  if (host.includes('x.com') || host.includes('twitter.com')) return 'X'
  return 'External Link'
}

function mapProfile(id: string, data: Record<string, unknown>): Profile {
  return {
    id,
    full_name: readNullableString(data.full_name),
    position: readNullableString(data.position),
    experience_level: readNullableString(data.experience_level),
    weekly_shot_goal: readNumber(data.weekly_shot_goal, 500),
    created_at: timestampToIso(data.created_at),
    updated_at: timestampToIso(data.updated_at),
  }
}

function mapSession(id: string, data: Record<string, unknown>): Session {
  const totalAttempts = readNumber(data.total_attempts)
  const totalMakes = readNumber(data.total_makes)
  const proof = normalizeProof(data.proof, data.verification_status)

  return {
    id,
    user_id: readString(data.user_id),
    session_date: readString(data.session_date, toDateKey(new Date())),
    training_type: readString(data.training_type, 'Spot Shooting'),
    notes: readNullableString(data.notes),
    total_attempts: totalAttempts,
    total_makes: totalMakes,
    accuracy: readNumber(data.accuracy, accuracy(totalMakes, totalAttempts)),
    proof,
    verification_status: mapProofStatusToVerificationStatus(proof.status),
    created_at: timestampToIso(data.created_at),
    updated_at: timestampToIso(data.updated_at),
  }
}

function mapRound(id: string, data: Record<string, unknown>): Round {
  return {
    id,
    session_id: readString(data.session_id),
    user_id: readString(data.user_id),
    round_index: readNumber(data.round_index),
    zone: readString(data.zone, 'Top Key'),
    range: readString(data.range, '3PT'),
    attempts: readNumber(data.attempts),
    makes: readNumber(data.makes),
    created_at: timestampToIso(data.created_at),
  }
}

function validateRounds(input: CreateSessionInput) {
  const validRounds = input.rounds.map((round, index) => {
    const attempts = Number(round.attempts)
    const makes = Number(round.makes)

    if (!round.zone || !round.range) {
      throw new Error(`Round ${index + 1}: choose a zone and range.`)
    }
    if (!Number.isFinite(attempts) || attempts < 0) {
      throw new Error(`Round ${index + 1}: attempts must be 0 or greater.`)
    }
    if (!Number.isFinite(makes) || makes < 0) {
      throw new Error(`Round ${index + 1}: makes must be 0 or greater.`)
    }
    if (makes > attempts) {
      throw new Error(`Round ${index + 1}: makes cannot be greater than attempts.`)
    }

    return {
      round_index: round.roundIndex ?? index + 1,
      zone: round.zone,
      range: round.range,
      attempts,
      makes,
    }
  })

  if (validRounds.length === 0) {
    throw new Error('Add at least one round before saving.')
  }

  return validRounds
}

export function getEmptyDashboardStats(weeklyShotGoal = 500): DashboardStats {
  const today = new Date()
  const weekStart = startOfWeek(today)
  const weeklyTrend: WeeklyTrendPoint[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: toDateKey(date),
      accuracy: 0,
      shots: 0,
    }
  })

  const activityCalendar: ActivityDay[] = Array.from({ length: 140 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (139 - index))
    return { date: toDateKey(date), shots: 0 }
  })

  return {
    totalSessions: 0,
    totalShotsAttempted: 0,
    totalShotsMade: 0,
    overallAccuracy: 0,
    currentWeekShots: 0,
    currentWeekAccuracy: 0,
    lastSessionAccuracy: 0,
    bestZone: null,
    weakestZone: null,
    sessionsThisWeek: 0,
    currentStreak: 0,
    weeklyProgress: 0,
    weeklyShotGoal,
    weeklyTrend,
    monthlyTrend: Array.from({ length: 8 }, (_, index) => ({ week: `W${index + 1}`, accuracy: 0 })),
    zoneStats: ZONES.map((zone) => ({ zone, attempts: 0, makes: 0, accuracy: 0 })),
    zoneStatsByRange: Object.fromEntries(
      RANGES.map((range) => [range, ZONES.map((zone) => ({ zone, attempts: 0, makes: 0, accuracy: 0 }))]),
    ),
    rangeStats: RANGES.map((range) => ({ range, attempts: 0, makes: 0, accuracy: 0 })),
    trainingTypeStats: [],
    activityCalendar,
  }
}

export async function getCurrentUser() {
  const auth = getFirebaseAuth()

  if (auth.currentUser) return auth.currentUser

  return new Promise<User | null>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe()
      resolve(user)
    })
  })
}

export async function ensureProfile(user: User): Promise<Profile> {
  const db = getFirebaseDb()

  const profileRef = doc(db, 'profiles', user.uid)
  const existing = await getDoc(profileRef)

  if (existing.exists()) {
    return mapProfile(existing.id, existing.data())
  }

  const profile = {
    full_name: getProfileName(user, null),
    position: null,
    experience_level: null,
    weekly_shot_goal: 500,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  }

  await setDoc(profileRef, profile)

  return {
    id: user.uid,
    full_name: profile.full_name,
    position: profile.position,
    experience_level: profile.experience_level,
    weekly_shot_goal: profile.weekly_shot_goal,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
}

export async function updateWeeklyShotGoal(userId: string, weeklyShotGoal: number) {
  if (!Number.isFinite(weeklyShotGoal) || weeklyShotGoal < 1) {
    throw new Error('Weekly shot goal must be at least 1 shot.')
  }

  const db = getFirebaseDb()
  await updateDoc(doc(db, 'profiles', userId), {
    weekly_shot_goal: Math.round(weeklyShotGoal),
    updated_at: serverTimestamp(),
  })
}

export async function getUserSessions(userId: string): Promise<SessionWithRounds[]> {
  const db = getFirebaseDb()

  const sessionsSnapshot = await getDocs(query(collection(db, 'sessions'), where('user_id', '==', userId)))
  const roundsSnapshot = await getDocs(query(collection(db, 'rounds'), where('user_id', '==', userId)))
  const roundsBySession = new Map<string, Round[]>()

  roundsSnapshot.forEach((roundDoc) => {
    const round = mapRound(roundDoc.id, roundDoc.data())
    const list = roundsBySession.get(round.session_id) ?? []
    list.push(round)
    roundsBySession.set(round.session_id, list)
  })

  return sessionsSnapshot.docs
    .map((sessionDoc) => {
      const session = mapSession(sessionDoc.id, sessionDoc.data())
      const rounds = (roundsBySession.get(session.id) ?? []).sort((a, b) => a.round_index - b.round_index)
      return { ...session, rounds }
    })
    .sort((a, b) => {
      const dateSort = b.session_date.localeCompare(a.session_date)
      return dateSort === 0 ? b.created_at.localeCompare(a.created_at) : dateSort
    })
}

export async function createSessionWithRounds(input: CreateSessionInput) {
  const db = getFirebaseDb()
  const validRounds = validateRounds(input)

  const total_attempts = validRounds.reduce((sum, round) => sum + round.attempts, 0)
  const total_makes = validRounds.reduce((sum, round) => sum + round.makes, 0)
  const sessionRef = doc(collection(db, 'sessions'))
  const batch = writeBatch(db)

  batch.set(sessionRef, {
    user_id: input.userId,
    session_date: input.sessionDate ?? toDateKey(new Date()),
    training_type: input.trainingType,
    notes: input.notes ?? null,
    total_attempts,
    total_makes,
    accuracy: accuracy(total_makes, total_attempts),
    proof: proofForFirestore(getEmptyProof()),
    verification_status: 'self_logged',
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  })

  for (const round of validRounds) {
    batch.set(doc(collection(db, 'rounds')), {
      ...round,
      user_id: input.userId,
      session_id: sessionRef.id,
      created_at: serverTimestamp(),
    })
  }

  await batch.commit()
  return { id: sessionRef.id }
}

export async function updateSessionWithRounds(sessionId: string, input: CreateSessionInput) {
  const db = getFirebaseDb()
  const validRounds = validateRounds(input)
  const total_attempts = validRounds.reduce((sum, round) => sum + round.attempts, 0)
  const total_makes = validRounds.reduce((sum, round) => sum + round.makes, 0)
  const sessionRef = doc(db, 'sessions', sessionId)
  const existingRounds = await getDocs(
    query(collection(db, 'rounds'), where('session_id', '==', sessionId), where('user_id', '==', input.userId)),
  )
  const batch = writeBatch(db)
  const existingSession = await getDoc(sessionRef)
  const existingProof = existingSession.exists()
    ? normalizeProof(existingSession.data().proof, existingSession.data().verification_status)
    : getEmptyProof()

  batch.update(sessionRef, {
    user_id: input.userId,
    session_date: input.sessionDate ?? toDateKey(new Date()),
    training_type: input.trainingType,
    notes: input.notes ?? null,
    total_attempts,
    total_makes,
    accuracy: accuracy(total_makes, total_attempts),
    proof: proofForFirestore(existingProof),
    verification_status: mapProofStatusToVerificationStatus(existingProof.status),
    updated_at: serverTimestamp(),
  })

  existingRounds.forEach((roundDoc) => {
    batch.delete(roundDoc.ref)
  })

  for (const round of validRounds) {
    batch.set(doc(collection(db, 'rounds')), {
      ...round,
      user_id: input.userId,
      session_id: sessionId,
      created_at: serverTimestamp(),
    })
  }

  await batch.commit()
  return { id: sessionId }
}

export async function submitSessionProofLink(session: SessionWithRounds, urlValue: string) {
  const trimmedUrl = urlValue.trim()
  const url = assertProofUrl(trimmedUrl)
  const platform = detectProofPlatform(trimmedUrl)
  const submittedAt = nowIso()
  const proof: SessionProof = {
    level: 'external_link',
    status: 'submitted',
    url: url.toString(),
    platform,
    submittedAt,
    verifiedAt: null,
    rejectionReason: null,
  }

  const db = getFirebaseDb()
  await updateDoc(doc(db, 'sessions', session.id), {
    proof: proofForFirestore(proof),
    verification_status: mapProofStatusToVerificationStatus(proof.status),
    updated_at: serverTimestamp(),
  })

  return proof
}

export async function removeSessionProofLink(session: SessionWithRounds) {
  const proof = getEmptyProof()
  const db = getFirebaseDb()

  await updateDoc(doc(db, 'sessions', session.id), {
    proof: proofForFirestore(proof),
    verification_status: mapProofStatusToVerificationStatus(proof.status),
    updated_at: serverTimestamp(),
  })

  return proof
}

export async function deleteSessionWithRounds(session: SessionWithRounds) {
  const db = getFirebaseDb()
  const batch = writeBatch(db)

  batch.delete(doc(db, 'sessions', session.id))
  for (const round of session.rounds) {
    batch.delete(doc(db, 'rounds', round.id))
  }

  await batch.commit()
}

export function aggregateDashboardStats(sessions: SessionWithRounds[], weeklyShotGoal: number): DashboardStats {
  const stats = getEmptyDashboardStats(weeklyShotGoal)
  if (sessions.length === 0) return stats

  const today = new Date()
  const todayKey = toDateKey(today)
  const weekStart = startOfWeek(today)
  const weekStartKey = toDateKey(weekStart)

  const sortedAsc = [...sessions].sort((a, b) => a.session_date.localeCompare(b.session_date))
  const sortedDesc = [...sessions].sort((a, b) => b.session_date.localeCompare(a.session_date))
  const currentWeekSessions = sessions.filter((session) => session.session_date >= weekStartKey && session.session_date <= todayKey)
  const allRounds = sessions.flatMap((session) => session.rounds ?? [])

  stats.totalSessions = sessions.length
  stats.totalShotsAttempted = sessions.reduce((sum, session) => sum + session.total_attempts, 0)
  stats.totalShotsMade = sessions.reduce((sum, session) => sum + session.total_makes, 0)
  stats.overallAccuracy = accuracy(stats.totalShotsMade, stats.totalShotsAttempted)
  stats.currentWeekShots = currentWeekSessions.reduce((sum, session) => sum + session.total_attempts, 0)
  stats.currentWeekAccuracy = accuracy(
    currentWeekSessions.reduce((sum, session) => sum + session.total_makes, 0),
    stats.currentWeekShots,
  )
  stats.lastSessionAccuracy = Number(sortedDesc[0]?.accuracy ?? 0)
  stats.sessionsThisWeek = currentWeekSessions.length
  stats.weeklyProgress = weeklyShotGoal > 0 ? round1((stats.currentWeekShots / weeklyShotGoal) * 100) : 0

  const dateSet = new Set(sessions.map((session) => session.session_date))
  const yesterday = new Date(today.getTime() - DAY_MS)
  let cursor = new Date(today)

  if (!dateSet.has(todayKey) && dateSet.has(toDateKey(yesterday))) {
    cursor = yesterday
  }

  while (dateSet.has(toDateKey(cursor))) {
    stats.currentStreak += 1
    cursor = new Date(cursor.getTime() - DAY_MS)
  }

  const byZone = new Map<string, { attempts: number; makes: number }>()
  const byRange = new Map<string, { attempts: number; makes: number }>()
  const byRangeZone = new Map<string, { attempts: number; makes: number }>()

  for (const round of allRounds) {
    const zone = String(round.zone)
    const range = String(round.range)
    byZone.set(zone, {
      attempts: (byZone.get(zone)?.attempts ?? 0) + round.attempts,
      makes: (byZone.get(zone)?.makes ?? 0) + round.makes,
    })
    byRange.set(range, {
      attempts: (byRange.get(range)?.attempts ?? 0) + round.attempts,
      makes: (byRange.get(range)?.makes ?? 0) + round.makes,
    })
    byRangeZone.set(`${range}:${zone}`, {
      attempts: (byRangeZone.get(`${range}:${zone}`)?.attempts ?? 0) + round.attempts,
      makes: (byRangeZone.get(`${range}:${zone}`)?.makes ?? 0) + round.makes,
    })
  }

  stats.zoneStats = ZONES.map((zone) => {
    const item = byZone.get(zone) ?? { attempts: 0, makes: 0 }
    return { zone, ...item, accuracy: accuracy(item.makes, item.attempts) }
  })

  const zonesWithAttempts = stats.zoneStats.filter((zone) => zone.attempts > 0)
  stats.bestZone = zonesWithAttempts.reduce<ZoneStats | null>(
    (best, zone) => (!best || zone.accuracy > best.accuracy ? zone : best),
    null,
  )?.zone as string | null
  stats.weakestZone = zonesWithAttempts.reduce<ZoneStats | null>(
    (weakest, zone) => (!weakest || zone.accuracy < weakest.accuracy ? zone : weakest),
    null,
  )?.zone as string | null

  stats.zoneStatsByRange = Object.fromEntries(
    RANGES.map((range) => [
      range,
      ZONES.map((zone) => {
        const item = byRangeZone.get(`${range}:${zone}`) ?? { attempts: 0, makes: 0 }
        return { zone, attempts: item.attempts, makes: item.makes, accuracy: accuracy(item.makes, item.attempts) }
      }),
    ]),
  )

  stats.rangeStats = RANGES.map((range) => {
    const item = byRange.get(range) ?? { attempts: 0, makes: 0 }
    return { range, ...item, accuracy: accuracy(item.makes, item.attempts) }
  })

  const byTraining = new Map<string, { attempts: number; makes: number; sessions: number }>()
  for (const session of sessions) {
    const key = String(session.training_type)
    byTraining.set(key, {
      attempts: (byTraining.get(key)?.attempts ?? 0) + session.total_attempts,
      makes: (byTraining.get(key)?.makes ?? 0) + session.total_makes,
      sessions: (byTraining.get(key)?.sessions ?? 0) + 1,
    })
  }
  stats.trainingTypeStats = Array.from(byTraining.entries()).map<TrainingTypeStats>(([type, value]) => ({
    type,
    sessions: value.sessions,
    accuracy: accuracy(value.makes, value.attempts),
  }))

  stats.weeklyTrend = stats.weeklyTrend.map((day) => {
    const daySessions = currentWeekSessions.filter((session) => session.session_date === day.date)
    const shots = daySessions.reduce((sum, session) => sum + session.total_attempts, 0)
    const makes = daySessions.reduce((sum, session) => sum + session.total_makes, 0)
    return { ...day, shots, accuracy: accuracy(makes, shots) }
  })

  stats.monthlyTrend = Array.from({ length: 8 }, (_, index) => {
    const start = new Date(weekStart)
    start.setDate(weekStart.getDate() - (7 * (7 - index)))
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    const startKey = toDateKey(start)
    const endKey = toDateKey(end)
    const weekSessions = sortedAsc.filter((session) => session.session_date >= startKey && session.session_date <= endKey)
    const attempts = weekSessions.reduce((sum, session) => sum + session.total_attempts, 0)
    const makes = weekSessions.reduce((sum, session) => sum + session.total_makes, 0)
    return { week: `W${index + 1}`, accuracy: accuracy(makes, attempts) } satisfies TrendPoint
  })

  const activityByDate = new Map<string, number>()
  for (const session of sessions) {
    activityByDate.set(session.session_date, (activityByDate.get(session.session_date) ?? 0) + session.total_attempts)
  }
  stats.activityCalendar = stats.activityCalendar.map((day) => ({ ...day, shots: activityByDate.get(day.date) ?? 0 }))

  return stats
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const db = getFirebaseDb()

  const profileDoc = await getDoc(doc(db, 'profiles', userId))
  const weeklyShotGoal = profileDoc.exists() ? mapProfile(profileDoc.id, profileDoc.data()).weekly_shot_goal : 500
  const sessions = await getUserSessions(userId)
  return aggregateDashboardStats(sessions, weeklyShotGoal)
}

export async function getDashboardStatsFromSessions(userId: string, sessions: SessionWithRounds[]): Promise<DashboardStats> {
  const db = getFirebaseDb()
  const profileDoc = await getDoc(doc(db, 'profiles', userId))
  const weeklyShotGoal = profileDoc.exists() ? mapProfile(profileDoc.id, profileDoc.data()).weekly_shot_goal : 500
  return aggregateDashboardStats(sessions, weeklyShotGoal)
}
