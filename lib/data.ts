export type TrainingType = 'Spot Shooting' | 'Catch & Shoot' | 'Off Dribble' | 'Half Court Run'

export type Zone = 'Left Corner' | 'Left Wing' | 'Top Key' | 'Right Wing' | 'Right Corner'

export type Range = 'Paint' | 'Midrange' | '3PT'

export const RANGES: Range[] = ['Paint', 'Midrange', '3PT']

export interface Round {
  id: number
  zone: Zone
  range: Range
  attempts: number
  makes: number
}

export interface Session {
  id: string
  date: string
  trainingType: TrainingType
  rounds: Round[]
  totalAttempts: number
  totalMakes: number
  accuracy: number
}

export interface WeeklyTrend {
  day: string
  accuracy: number
  shots: number
}

export interface ZoneData {
  zone: Zone
  attempts: number
  makes: number
  accuracy: number
}

export interface TrainingTypeStats {
  type: TrainingType
  accuracy: number
  sessions: number
}

export const ZONES: Zone[] = ['Left Corner', 'Left Wing', 'Top Key', 'Right Wing', 'Right Corner']

export const TRAINING_TYPES: TrainingType[] = ['Spot Shooting', 'Catch & Shoot', 'Off Dribble', 'Half Court Run']

// Dummy analytics data
export const weeklyTrend: WeeklyTrend[] = [
  { day: 'Mon', accuracy: 42, shots: 85 },
  { day: 'Tue', accuracy: 45, shots: 92 },
  { day: 'Wed', accuracy: 48, shots: 78 },
  { day: 'Thu', accuracy: 44, shots: 95 },
  { day: 'Fri', accuracy: 51, shots: 88 },
  { day: 'Sat', accuracy: 53, shots: 110 },
  { day: 'Sun', accuracy: 49, shots: 72 },
]

export const monthlyTrend = [
  { week: 'W1', accuracy: 41 },
  { week: 'W2', accuracy: 43 },
  { week: 'W3', accuracy: 45 },
  { week: 'W4', accuracy: 47 },
  { week: 'W5', accuracy: 44 },
  { week: 'W6', accuracy: 48 },
  { week: 'W7', accuracy: 50 },
  { week: 'W8', accuracy: 49 },
]

export const zoneData: ZoneData[] = [
  { zone: 'Left Corner', attempts: 124, makes: 58, accuracy: 46.8 },
  { zone: 'Left Wing', attempts: 98, makes: 39, accuracy: 39.8 },
  { zone: 'Top Key', attempts: 156, makes: 81, accuracy: 51.9 },
  { zone: 'Right Wing', attempts: 112, makes: 50, accuracy: 44.6 },
  { zone: 'Right Corner', attempts: 88, makes: 42, accuracy: 47.7 },
]

// Zone data broken down by range
export const zoneDataByRange: Record<Range | 'All', ZoneData[]> = {
  All: [
    { zone: 'Left Corner', attempts: 124, makes: 58, accuracy: 46.8 },
    { zone: 'Left Wing', attempts: 98, makes: 39, accuracy: 39.8 },
    { zone: 'Top Key', attempts: 156, makes: 81, accuracy: 51.9 },
    { zone: 'Right Wing', attempts: 112, makes: 50, accuracy: 44.6 },
    { zone: 'Right Corner', attempts: 88, makes: 42, accuracy: 47.7 },
  ],
  Paint: [
    { zone: 'Left Corner', attempts: 42, makes: 28, accuracy: 66.7 },
    { zone: 'Left Wing', attempts: 30, makes: 19, accuracy: 63.3 },
    { zone: 'Top Key', attempts: 58, makes: 40, accuracy: 69.0 },
    { zone: 'Right Wing', attempts: 44, makes: 27, accuracy: 61.4 },
    { zone: 'Right Corner', attempts: 36, makes: 20, accuracy: 55.6 },
  ],
  Midrange: [
    { zone: 'Left Corner', attempts: 44, makes: 19, accuracy: 43.2 },
    { zone: 'Left Wing', attempts: 36, makes: 14, accuracy: 38.9 },
    { zone: 'Top Key', attempts: 50, makes: 24, accuracy: 48.0 },
    { zone: 'Right Wing', attempts: 32, makes: 12, accuracy: 37.5 },
    { zone: 'Right Corner', attempts: 16, makes: 5, accuracy: 31.3 },
  ],
  '3PT': [
    { zone: 'Left Corner', attempts: 38, makes: 11, accuracy: 28.9 },
    { zone: 'Left Wing', attempts: 32, makes: 6, accuracy: 18.8 },
    { zone: 'Top Key', attempts: 48, makes: 17, accuracy: 35.4 },
    { zone: 'Right Wing', attempts: 36, makes: 11, accuracy: 30.6 },
    { zone: 'Right Corner', attempts: 36, makes: 17, accuracy: 47.2 },
  ],
}

export const trainingTypeStats: TrainingTypeStats[] = [
  { type: 'Spot Shooting', accuracy: 52.3, sessions: 14 },
  { type: 'Catch & Shoot', accuracy: 47.1, sessions: 11 },
  { type: 'Off Dribble', accuracy: 38.6, sessions: 9 },
  { type: 'Half Court Run', accuracy: 41.2, sessions: 7 },
]

export interface RangeStats {
  range: Range
  attempts: number
  makes: number
  accuracy: number
}

export const rangeStats: RangeStats[] = [
  { range: 'Paint', attempts: 210, makes: 134, accuracy: 63.8 },
  { range: 'Midrange', attempts: 178, makes: 74, accuracy: 41.6 },
  { range: '3PT', attempts: 190, makes: 68, accuracy: 35.8 },
]

export const overallStats = {
  overallAccuracy: 47.2,
  last7DaysAccuracy: 49.1,
  totalShotsThisWeek: 620,
  totalSessions: 41,
  bestZone: 'Top Key' as Zone,
  worstZone: 'Off Dribble' as string,
}

// Activity calendar data - last ~20 weeks of training
export interface ActivityDay {
  date: string // YYYY-MM-DD
  shots: number // 0 = no session
}

function generateActivityData(): ActivityDay[] {
  const days: ActivityDay[] = []
  const today = new Date(2026, 1, 22) // Feb 22, 2026
  // Go back ~20 weeks (140 days)
  for (let i = 139; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayOfWeek = d.getDay()

    // Rest days more likely on Sundays
    let shots = 0
    if (dayOfWeek === 0) {
      shots = Math.random() > 0.7 ? Math.floor(Math.random() * 40) + 20 : 0
    } else if (dayOfWeek === 6) {
      shots = Math.random() > 0.2 ? Math.floor(Math.random() * 80) + 60 : 0
    } else {
      shots = Math.random() > 0.25 ? Math.floor(Math.random() * 100) + 40 : 0
    }
    days.push({ date: dateStr, shots })
  }
  return days
}

export const activityCalendar: ActivityDay[] = generateActivityData()

export const athleteProfile = {
  name: 'Marcus Thompson',
  position: 'Shooting Guard',
  weeklyGoal: 500,
  weeklyVolume: 620,
  totalSessions: 41,
  memberSince: 'Jan 2026',
  streak: 12,
}
