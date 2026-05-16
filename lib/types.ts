import type { Range, TrainingType, Zone } from '@/lib/data'

export type ProofLevel = 'basic' | 'external_link' | 'screenshots'
export type ProofStatus = 'none' | 'submitted' | 'verified' | 'rejected'

export interface SessionProofScreenshot {
  id: string
  url: string
  storagePath: string
  fileName: string
  sizeBytes: number
  contentType: string
  uploadedAt: string
}

export interface SessionProof {
  level: ProofLevel
  status: ProofStatus
  url: string | null
  platform: string | null
  screenshots: SessionProofScreenshot[]
  submittedAt: string | null
  verifiedAt: string | null
  verifiedBy: string | null
  rejectionReason: string | null
}

export interface Profile {
  id: string
  full_name: string | null
  position: string | null
  experience_level: string | null
  weekly_shot_goal: number
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  user_id: string
  session_date: string
  training_type: TrainingType | string
  notes: string | null
  total_attempts: number
  total_makes: number
  accuracy: number
  proof: SessionProof
  verification_status: 'self_logged' | 'proof_added' | 'verified' | 'flagged'
  created_at: string
  updated_at: string
}

export interface Round {
  id: string
  session_id: string
  user_id: string
  round_index: number
  zone: Zone | string
  range: Range | string
  attempts: number
  makes: number
  created_at: string
}

export interface SessionWithRounds extends Session {
  rounds: Round[]
}

export interface ZoneStats {
  zone: Zone | string
  attempts: number
  makes: number
  accuracy: number
}

export interface RangeStats {
  range: Range | string
  attempts: number
  makes: number
  accuracy: number
}

export interface WeeklyTrendPoint {
  day: string
  date: string
  accuracy: number
  shots: number
}

export interface TrendPoint {
  week: string
  accuracy: number
}

export interface ActivityDay {
  date: string
  shots: number
}

export interface TrainingTypeStats {
  type: TrainingType | string
  accuracy: number
  sessions: number
}

export interface DashboardStats {
  totalSessions: number
  totalShotsAttempted: number
  totalShotsMade: number
  overallAccuracy: number
  currentWeekShots: number
  currentWeekAccuracy: number
  lastSessionAccuracy: number
  bestZone: string | null
  weakestZone: string | null
  sessionsThisWeek: number
  currentStreak: number
  weeklyProgress: number
  weeklyShotGoal: number
  weeklyTrend: WeeklyTrendPoint[]
  monthlyTrend: TrendPoint[]
  zoneStats: ZoneStats[]
  zoneStatsByRange: Record<string, ZoneStats[]>
  rangeStats: RangeStats[]
  trainingTypeStats: TrainingTypeStats[]
  activityCalendar: ActivityDay[]
}

export interface CreateSessionRoundInput {
  roundIndex?: number
  zone: string
  range: string
  attempts: number
  makes: number
}

export interface CreateSessionInput {
  userId: string
  trainingType: string
  notes?: string
  sessionDate?: string
  rounds: CreateSessionRoundInput[]
}
