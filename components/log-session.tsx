'use client'

import { useCallback, useRef, useState } from 'react'
import { Calendar, CheckCircle2, Copy, Plus, RotateCcw, Trash2, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SectionHeader } from '@/components/ui/section-header'
import { ShareableSessionCardPanel } from '@/components/shareable-session-card'
import { RANGES, TRAINING_TYPES, type Range, type TrainingType, type Zone } from '@/lib/data'
import { createSessionWithRounds, updateSessionWithRounds } from '@/lib/sessions'
import type { Round as SavedRound, SessionWithRounds } from '@/lib/types'

type Direction = 'left-to-right' | 'right-to-left'
type SpotCode = 'LC' | 'LW' | 'TK' | 'RW' | 'RC'

interface RoundSpot {
  zone: Zone
  code: SpotCode
  label: string
  makes: number
  attempts: number
}

interface SequenceRound {
  id: number
  direction: Direction
  range: Range
  spots: RoundSpot[]
}

interface SavedSummary {
  trainingType: TrainingType
  range: Range
  sessionDate: string
  attempts: number
  makes: number
  accuracy: string
  rounds: number
  bestZone: string | null
  weakZone: string | null
}

const DEFAULT_RANGE: Range = '3PT'
const DEFAULT_SHOTS_PER_SPOT = 10
const SHOTS_PER_SPOT_OPTIONS = [5, 10, 15, 20]
const SPOT_TEMPLATE: Array<{ code: SpotCode; zone: Zone; label: string }> = [
  { code: 'LC', zone: 'Left Corner', label: 'Left Corner' },
  { code: 'LW', zone: 'Left Wing', label: 'Left Wing' },
  { code: 'TK', zone: 'Top Key', label: 'Top Key' },
  { code: 'RW', zone: 'Right Wing', label: 'Right Wing' },
  { code: 'RC', zone: 'Right Corner', label: 'Right Corner' },
]

function TrainingTypeSelector({
  selected,
  onChange,
}: {
  selected: TrainingType
  onChange: (type: TrainingType) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {TRAINING_TYPES.map((type) => (
        <button
          key={type}
          onClick={() => onChange(type)}
          className={`flex-1 min-w-[calc(50%-0.25rem)] px-3 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
            selected === type
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          {type}
        </button>
      ))}
    </div>
  )
}

function createDefaultSpots(shotsPerSpot = DEFAULT_SHOTS_PER_SPOT): RoundSpot[] {
  return SPOT_TEMPLATE.map((spot) => ({
    ...spot,
    makes: 0,
    attempts: shotsPerSpot,
  }))
}

function createDefaultRound(id = 1, shotsPerSpot = DEFAULT_SHOTS_PER_SPOT, range = DEFAULT_RANGE): SequenceRound {
  return {
    id,
    direction: 'left-to-right',
    range,
    spots: createDefaultSpots(shotsPerSpot),
  }
}

function getOrderedSpots(round: SequenceRound) {
  return round.direction === 'left-to-right' ? round.spots : [...round.spots].reverse()
}

function calculateRoundTotals(round: SequenceRound) {
  const makes = round.spots.reduce((sum, spot) => sum + spot.makes, 0)
  const attempts = round.spots.reduce((sum, spot) => sum + spot.attempts, 0)
  const accuracy = attempts > 0 ? Number(((makes / attempts) * 100).toFixed(1)) : 0

  return { makes, attempts, accuracy }
}

function calculateSessionTotals(rounds: SequenceRound[]) {
  const attempts = rounds.reduce((sum, round) => sum + calculateRoundTotals(round).attempts, 0)
  const makes = rounds.reduce((sum, round) => sum + calculateRoundTotals(round).makes, 0)
  const accuracy = attempts > 0 ? ((makes / attempts) * 100).toFixed(1) : '0.0'

  return { attempts, makes, accuracy }
}

function calculateZoneHighlights(rounds: SequenceRound[]) {
  const byZone = new Map<string, { makes: number; attempts: number }>()

  for (const round of rounds) {
    for (const spot of round.spots) {
      const current = byZone.get(spot.zone) ?? { makes: 0, attempts: 0 }
      byZone.set(spot.zone, {
        makes: current.makes + spot.makes,
        attempts: current.attempts + spot.attempts,
      })
    }
  }

  const zones = Array.from(byZone.entries())
    .map(([zone, value]) => ({
      zone,
      accuracy: value.attempts > 0 ? (value.makes / value.attempts) * 100 : 0,
      attempts: value.attempts,
    }))
    .filter((zone) => zone.attempts > 0)

  return {
    bestZone: zones.reduce<typeof zones[number] | null>(
      (best, zone) => (!best || zone.accuracy > best.accuracy ? zone : best),
      null,
    )?.zone ?? null,
    weakZone: zones.reduce<typeof zones[number] | null>(
      (weak, zone) => (!weak || zone.accuracy < weak.accuracy ? zone : weak),
      null,
    )?.zone ?? null,
  }
}

function normalizeRound(roundIndex: number, savedRounds: SavedRound[]): SequenceRound {
  const firstRound = savedRounds[0]
  const nextRound = createDefaultRound(roundIndex)
  nextRound.range = (firstRound?.range as Range) || DEFAULT_RANGE

  for (const savedRound of savedRounds) {
    const spot = nextRound.spots.find((item) => item.zone === savedRound.zone)
    if (spot) {
      spot.makes = savedRound.makes
      spot.attempts = savedRound.attempts
    }
  }

  return nextRound
}

function normalizeRounds(session?: SessionWithRounds): SequenceRound[] {
  if (!session?.rounds.length) return [createDefaultRound()]

  const grouped = new Map<number, SavedRound[]>()
  for (const round of session.rounds) {
    const roundIndex = round.round_index || 1
    const list = grouped.get(roundIndex) ?? []
    list.push(round)
    grouped.set(roundIndex, list)
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a - b)
    .map(([, rounds], index) => normalizeRound(index + 1, rounds))
}

function getInitialShotsPerSpot(session?: SessionWithRounds) {
  const firstAttemptValue = session?.rounds.find((round) => round.attempts > 0)?.attempts
  return firstAttemptValue ?? DEFAULT_SHOTS_PER_SPOT
}

function getInitialRange(session?: SessionWithRounds): Range {
  const savedRange = session?.rounds.find((round) => RANGES.includes(round.range as Range))?.range
  return (savedRange as Range | undefined) ?? DEFAULT_RANGE
}

function parseShotValue(value: string) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0
}

function getTodayDateKey() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function validateRoundInput(rounds: SequenceRound[]) {
  if (rounds.length === 0) return 'Add at least one round before saving.'

  for (const round of rounds) {
    if (round.spots.length !== SPOT_TEMPLATE.length) {
      return `Round ${round.id}: all five spots are required.`
    }

    for (const spot of round.spots) {
      if (spot.makes < 0) return `Round ${round.id} ${spot.code}: makes cannot be negative.`
      if (spot.attempts < 0) return `Round ${round.id} ${spot.code}: attempts cannot be negative.`
      if (spot.makes > spot.attempts) {
        return `Round ${round.id} ${spot.code}: makes cannot be greater than attempts.`
      }
    }
  }

  if (!rounds.some((round) => round.spots.some((spot) => spot.attempts > 0))) {
    return 'Enter attempts for at least one spot before saving.'
  }

  return ''
}

function RoundCard({
  round,
  onDirectionChange,
  onUpdateSpot,
  onDelete,
  onDuplicate,
  canDelete,
}: {
  round: SequenceRound
  onDirectionChange: (id: number, direction: Direction) => void
  onUpdateSpot: (roundId: number, zone: Zone, value: number) => void
  onDelete: (id: number) => void
  onDuplicate: (id: number) => void
  canDelete: boolean
}) {
  const totals = calculateRoundTotals(round)
  const hasInvalidSpot = round.spots.some((spot) => spot.makes > spot.attempts || spot.makes < 0 || spot.attempts < 0)

  return (
    <div className={`premium-card premium-card-hover rounded-card p-4 border ${hasInvalidSpot ? 'border-destructive/60' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge variant="outline">Round {round.id}</Badge>
            <Badge variant="analytics">{round.range}</Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {totals.makes}/{totals.attempts} across 5 spots
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className={`text-xl font-bold font-mono ${hasInvalidSpot ? 'text-destructive' : 'text-primary'}`}>
              {totals.accuracy}%
            </span>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Accuracy</p>
          </div>
          <button
            onClick={() => onDuplicate(round.id)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label={`Duplicate round ${round.id}`}
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            disabled={!canDelete}
            onClick={() => onDelete(round.id)}
            className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
            aria-label={`Delete round ${round.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block">
          Direction
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onDirectionChange(round.id, 'left-to-right')}
            className={`min-h-10 rounded-xl px-3 text-xs font-bold transition-colors ${
              round.direction === 'left-to-right'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            Left to Right
          </button>
          <button
            onClick={() => onDirectionChange(round.id, 'right-to-left')}
            className={`min-h-10 rounded-xl px-3 text-xs font-bold transition-colors ${
              round.direction === 'right-to-left'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            Right to Left
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-[minmax(0,1fr)_5.25rem_5.25rem] gap-2 px-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
          <span>Spot</span>
          <span className="text-center">Makes</span>
          <span className="text-center">Attempts</span>
        </div>
        {getOrderedSpots(round).map((spot) => {
          const isInvalid = spot.makes > spot.attempts

          return (
            <div
              key={spot.code}
              className={`rounded-xl border bg-secondary/70 p-3 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.03)] ${isInvalid ? 'border-destructive/60' : 'border-transparent'}`}
            >
              <div className="grid grid-cols-[minmax(0,1fr)_5.25rem_5.25rem] items-center gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">{spot.code}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{spot.label}</p>
                </div>
                <label className="block">
                  <span className="sr-only">Makes for {spot.label}</span>
                  <input
                    type="number"
                    min={0}
                    value={spot.makes || ''}
                    max={spot.attempts}
                    onChange={(event) => onUpdateSpot(round.id, spot.zone, parseShotValue(event.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-border bg-background px-2 py-2 text-center font-mono text-xl font-bold text-foreground focus:border-primary focus:outline-none"
                  />
                </label>
                <div>
                  <span className="sr-only">Attempts for {spot.label}</span>
                  <div className="w-full rounded-lg border border-border bg-background px-2 py-2 text-center font-mono text-xl font-bold text-muted-foreground">
                    {spot.attempts}
                  </div>
                </div>
              </div>
              {isInvalid && (
                <p className="mt-2 text-xs text-destructive">Makes cannot be greater than attempts.</p>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-4 rounded-xl border border-border bg-secondary/60 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Round Result</span>
          <span className="font-mono text-sm font-bold text-foreground">
            {totals.makes}/{totals.attempts} shots
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${totals.accuracy}%` }} />
        </div>
      </div>
    </div>
  )
}

function ShotsPerSpotSelector({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="premium-card rounded-card border p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">Shots per spot</p>
          <p className="text-xs text-muted-foreground">Attempts are filled automatically for every spot.</p>
        </div>
        <Badge variant="analytics">{value} shots</Badge>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {SHOTS_PER_SPOT_OPTIONS.map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`min-h-11 rounded-xl px-2 text-sm font-bold transition-colors ${
              value === option
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Custom
        </span>
        <input
          type="number"
          min={1}
          value={value}
          onChange={(event) => onChange(Math.max(1, parseShotValue(event.target.value)))}
          className="w-full rounded-xl border border-border bg-secondary px-3 py-3 text-center font-mono text-xl font-bold text-foreground focus:border-primary focus:outline-none"
        />
      </label>
    </div>
  )
}

function RangeSelector({
  selected,
  onChange,
}: {
  selected: Range
  onChange: (range: Range) => void
}) {
  return (
    <div className="premium-card rounded-card border p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">Range Type</p>
          <p className="text-xs text-muted-foreground">Applies to every spot in this session.</p>
        </div>
        <Badge variant="analytics">{selected}</Badge>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {RANGES.map((range) => (
          <button
            key={range}
            onClick={() => onChange(range)}
            className={`min-h-11 rounded-xl px-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              selected === range
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {range}
          </button>
        ))}
      </div>
    </div>
  )
}

function SessionDatePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  const openPicker = useCallback(() => {
    const input = inputRef.current
    if (!input) return

    if (typeof input.showPicker === 'function') {
      input.showPicker()
      return
    }

    input.focus()
  }, [])

  return (
    <div className="premium-card rounded-card border p-4">
      <label htmlFor="session-date" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        Session Date
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id="session-date"
          type="date"
          value={value}
          max={getTodayDateKey()}
          onClick={openPicker}
          onChange={(event) => onChange(event.target.value)}
          className="w-full cursor-pointer rounded-xl border border-border bg-secondary px-3 py-3 pr-11 text-sm font-bold text-foreground focus:border-primary focus:outline-none"
        />
        <button
          type="button"
          onClick={openPicker}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-primary"
          aria-label="Open session date calendar"
        >
          <Calendar className="size-4" />
        </button>
      </div>
    </div>
  )
}

function SessionSavedReward({
  summary,
  onLogAnother,
}: {
  summary: SavedSummary
  onLogAnother: () => void
}) {
  const sessionHighlights = [
    summary.attempts >= 50 ? 'Volume Session' : null,
    Number(summary.accuracy) >= 60 ? '60% Session' : null,
    summary.rounds >= 3 ? 'Round Builder' : null,
  ].filter((highlight): highlight is string => Boolean(highlight))

  return (
    <div className="flex min-h-[70vh] flex-col justify-center px-5 pb-24 pt-8">
      <div className="hero-surface rounded-[1.5rem] border p-5 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
          <CheckCircle2 className="size-8" />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Session Saved</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Nice work.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {summary.trainingType} logged across {summary.rounds} {summary.rounds === 1 ? 'round' : 'rounds'}.
        </p>

        <div className="my-5 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-secondary py-3">
            <p className="font-mono text-xl font-bold text-foreground">{summary.attempts}</p>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Shots</p>
          </div>
          <div className="rounded-xl bg-secondary py-3">
            <p className="font-mono text-xl font-bold text-foreground">{summary.makes}</p>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Makes</p>
          </div>
          <div className="rounded-xl bg-secondary py-3">
            <p className="font-mono text-xl font-bold text-primary">{summary.accuracy}%</p>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Accuracy</p>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-center gap-2">
          <Badge variant="analytics">{summary.range}</Badge>
          <Badge variant="outline">{summary.rounds} rounds</Badge>
        </div>

        {sessionHighlights.length > 0 && (
          <div className="mb-5 rounded-xl border border-border bg-secondary/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Session Badges</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {sessionHighlights.map((highlight) => (
                <Badge key={highlight} variant="default">{highlight}</Badge>
              ))}
            </div>
          </div>
        )}

        <Button onClick={onLogAnother} size="lg" className="w-full">
          <RotateCcw className="size-4" />
          Log Another Session
        </Button>
      </div>

      <div className="mt-5">
        <SectionHeader
          eyebrow="Share Card"
          title="Training receipt"
          description="Post this to Stories, Reels, TikTok, or your group chat."
          className="mb-3 text-left"
        />
        <ShareableSessionCardPanel
          session={{
            session_date: summary.sessionDate,
            training_type: summary.trainingType,
            total_attempts: summary.attempts,
            total_makes: summary.makes,
            accuracy: summary.accuracy,
          }}
          bestZone={summary.bestZone}
          weakZone={summary.weakZone}
        />
      </div>
    </div>
  )
}

export function LogSession({
  userId,
  onSessionSaved,
  session,
  onCancel,
  showFirstSessionGuide = false,
}: {
  userId: string
  onSessionSaved: () => Promise<void>
  session?: SessionWithRounds
  onCancel?: () => void
  showFirstSessionGuide?: boolean
}) {
  const isEditing = Boolean(session)
  const [shotsPerSpot, setShotsPerSpot] = useState(() => getInitialShotsPerSpot(session))
  const [trainingType, setTrainingType] = useState<TrainingType>((session?.training_type as TrainingType) ?? 'Spot Shooting')
  const [sessionRange, setSessionRange] = useState<Range>(() => getInitialRange(session))
  const [sessionDate, setSessionDate] = useState(() => session?.session_date ?? getTodayDateKey())
  const [rounds, setRounds] = useState<SequenceRound[]>(() => normalizeRounds(session))
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savedSummary, setSavedSummary] = useState<SavedSummary | null>(null)

  const addRound = useCallback(() => {
    setRounds((prev) => [
      ...prev,
      createDefaultRound(prev.length > 0 ? Math.max(...prev.map((round) => round.id)) + 1 : 1, shotsPerSpot, sessionRange),
    ])
  }, [sessionRange, shotsPerSpot])

  const duplicateRound = useCallback((id: number) => {
    setRounds((prev) => {
      const source = prev.find((round) => round.id === id)
      if (!source) return prev

      const nextId = prev.length > 0 ? Math.max(...prev.map((round) => round.id)) + 1 : 1
      return [
        ...prev,
        {
          ...source,
          id: nextId,
          spots: source.spots.map((spot) => ({ ...spot })),
        },
      ]
    })
  }, [])

  const updateDirection = useCallback((id: number, direction: Direction) => {
    setRounds((prev) => prev.map((round) => (round.id === id ? { ...round, direction } : round)))
  }, [])

  const updateShotsPerSpot = useCallback((value: number) => {
    setShotsPerSpot(value)
    setRounds((prev) =>
      prev.map((round) => ({
        ...round,
        spots: round.spots.map((spot) => ({
          ...spot,
          attempts: value,
          makes: Math.min(spot.makes, value),
        })),
      })),
    )
  }, [])

  const updateSessionRange = useCallback((range: Range) => {
    setSessionRange(range)
    setRounds((prev) => prev.map((round) => ({ ...round, range })))
  }, [])

  const updateSpotValue = useCallback((roundId: number, zone: Zone, value: number) => {
    setRounds((prev) =>
      prev.map((round) => {
        if (round.id !== roundId) return round

        return {
          ...round,
          spots: round.spots.map((spot) => {
            if (spot.zone !== zone) return spot

            return { ...spot, makes: Math.min(value, spot.attempts) }
          }),
        }
      }),
    )
  }, [])

  const deleteRound = useCallback((id: number) => {
    setRounds((prev) => prev.filter((round) => round.id !== id))
  }, [])

  const saveSession = useCallback(async () => {
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      if (!sessionDate) {
        setError('Choose a session date before saving.')
        return
      }

      const validationError = validateRoundInput(rounds)
      if (validationError) {
        setError(validationError)
        return
      }

      const savedTotals = calculateSessionTotals(rounds)
      const zoneHighlights = calculateZoneHighlights(rounds)
      const input = {
        userId,
        trainingType,
        sessionDate,
        notes: session?.notes ?? undefined,
        rounds: rounds.flatMap((round, roundIndex) =>
          round.spots.map((spot) => ({
            roundIndex: roundIndex + 1,
            zone: spot.zone,
            range: round.range,
            attempts: spot.attempts,
            makes: spot.makes,
          })),
        ),
      }

      if (session) {
        await updateSessionWithRounds(session.id, input)
      } else {
        await createSessionWithRounds(input)
      }

      setSuccess(isEditing ? 'Session updated. Your stats are refreshed.' : 'Session saved. Your progress is updated.')
      if (!isEditing) {
        setSavedSummary({
          trainingType,
          range: sessionRange,
          sessionDate,
          attempts: savedTotals.attempts,
          makes: savedTotals.makes,
          accuracy: savedTotals.accuracy,
          rounds: rounds.length,
          bestZone: zoneHighlights.bestZone,
          weakZone: zoneHighlights.weakZone,
        })
        setRounds([createDefaultRound(1, shotsPerSpot, sessionRange)])
        setSessionDate(getTodayDateKey())
      }
      await onSessionSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save this session.')
    } finally {
      setIsSaving(false)
    }
  }, [isEditing, onSessionSaved, rounds, session, sessionDate, sessionRange, shotsPerSpot, trainingType, userId])

  const totals = calculateSessionTotals(rounds)
  const canSave =
    !isSaving &&
    Boolean(sessionDate) &&
    rounds.length > 0 &&
    rounds.some((round) => round.spots.some((spot) => spot.attempts > 0)) &&
    rounds.every((round) => round.spots.every((spot) => spot.makes >= 0 && spot.attempts >= 0 && spot.makes <= spot.attempts))

  if (savedSummary && !isEditing) {
    return <SessionSavedReward summary={savedSummary} onLogAnother={() => setSavedSummary(null)} />
  }

  return (
    <div className="flex flex-col pb-32">
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Target className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">{isEditing ? 'Edit Session' : 'Log Session'}</h1>
        </div>
        <p className="text-xs text-muted-foreground">
          {isEditing ? 'Update this saved practice session' : 'Record your practice performance'}
        </p>
      </div>

      {showFirstSessionGuide && !isEditing && (
        <div className="px-5 mb-5">
          <div className="premium-card rounded-card border p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">First Session Guide</p>
            <h2 className="mt-1 text-lg font-bold text-foreground">One round is five spots.</h2>
            <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
              <p><span className="font-semibold text-foreground">1.</span> Choose workout type and range.</p>
              <p><span className="font-semibold text-foreground">2.</span> Set shots per spot.</p>
              <p><span className="font-semibold text-foreground">3.</span> Enter makes for each spot, then save.</p>
            </div>
          </div>
        </div>
      )}

      <div className="px-5 mb-5">
        <SectionHeader
          eyebrow="Step 1"
          title="Session Details"
          description="Pick the workout style and date for this shooting session."
          className="mb-3"
        />
        <div className="flex flex-col gap-3">
          <TrainingTypeSelector selected={trainingType} onChange={setTrainingType} />
          <RangeSelector selected={sessionRange} onChange={updateSessionRange} />
          <SessionDatePicker value={sessionDate} onChange={setSessionDate} />
        </div>
      </div>

      <div className="px-5 mb-3">
        <SectionHeader
          eyebrow="Step 2"
          title="Rounds"
          description={`One round is all 5 spots. Enter makes only; attempts are locked at ${shotsPerSpot} per spot.`}
          action={<Badge variant="analytics">{rounds.length} rounds</Badge>}
        />
      </div>

      <div className="px-5 mb-4">
        <ShotsPerSpotSelector value={shotsPerSpot} onChange={updateShotsPerSpot} />
      </div>

      <div className="px-5 flex flex-col gap-3 mb-4">
        {rounds.map((round) => (
          <RoundCard
            key={round.id}
            round={round}
            onDirectionChange={updateDirection}
            onUpdateSpot={updateSpotValue}
            onDelete={deleteRound}
            onDuplicate={duplicateRound}
            canDelete={rounds.length > 1}
          />
        ))}
      </div>

      <div className="px-5 mb-6">
        <Button variant="outline" onClick={addRound} className="w-full border-dashed">
          <Plus className="w-4 h-4" />
          Add Round
        </Button>
      </div>

      <div className="px-5 mb-6">
        <div className="premium-card rounded-card p-4 border">
          <SectionHeader
            eyebrow="Step 3"
            title="Review & Save"
            description="Check the total before saving this workout."
            className="mb-4"
          />
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-foreground">{totals.attempts}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Attempts</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-foreground">{totals.makes}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Makes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-primary">{totals.accuracy}%</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Accuracy</p>
            </div>
          </div>
        </div>
      </div>

      {(error || success) && (
        <div className="px-5 mb-6">
          <div className={`rounded-xl p-3 border text-sm ${error ? 'border-destructive/40 text-destructive bg-destructive/10' : 'border-primary/40 text-primary bg-primary/10'}`}>
            {error || success}
          </div>
        </div>
      )}

      <div className={isEditing ? 'px-5 pb-5 flex gap-3' : 'fixed bottom-16 left-0 right-0 px-5 pb-4 pt-3 bg-gradient-to-t from-background via-background to-transparent z-10'}>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSaving} className="flex-1">
            Cancel
          </Button>
        )}
        <Button onClick={saveSession} disabled={!canSave} size="lg" className="flex-1">
          {isSaving ? 'Saving...' : isEditing ? 'Update Session' : 'Save Session'}
        </Button>
      </div>
    </div>
  )
}
