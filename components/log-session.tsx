'use client'

import { useState, useCallback } from 'react'
import { Plus, Trash2, Target } from 'lucide-react'
import { ZONES, TRAINING_TYPES, RANGES, type Zone, type Range, type TrainingType, type Round } from '@/lib/data'
import { createSessionWithRounds, updateSessionWithRounds } from '@/lib/sessions'
import type { SessionWithRounds } from '@/lib/types'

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
          className={`flex-1 min-w-[calc(50%-0.25rem)] px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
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

function ZoneSelector({
  selected,
  onChange,
}: {
  selected: Zone
  onChange: (zone: Zone) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ZONES.map((zone) => (
        <button
          key={zone}
          onClick={() => onChange(zone)}
          className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
            selected === zone
              ? 'bg-primary/20 text-primary border border-primary/40'
              : 'bg-secondary text-muted-foreground hover:text-foreground border border-transparent'
          }`}
        >
          {zone}
        </button>
      ))}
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
    <div className="flex gap-1.5">
      {RANGES.map((range) => (
        <button
          key={range}
          onClick={() => onChange(range)}
          className={`flex-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            selected === range
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          {range}
        </button>
      ))}
    </div>
  )
}

function RoundCard({
  round,
  onUpdate,
  onDelete,
}: {
  round: Round
  onUpdate: (id: number, field: 'zone' | 'range' | 'attempts' | 'makes', value: Zone | Range | number) => void
  onDelete: (id: number) => void
}) {
  const accuracy = round.attempts > 0 ? ((round.makes / round.attempts) * 100).toFixed(1) : '0.0'

  return (
    <div className="bg-card rounded-xl p-4 border border-border">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Round {round.id}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-lg font-bold text-primary font-mono">{accuracy}%</span>
          </div>
          <button
            onClick={() => onDelete(round.id)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            aria-label={`Delete round ${round.id}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <ZoneSelector
        selected={round.zone}
        onChange={(zone) => onUpdate(round.id, 'zone', zone)}
      />

      <div className="mt-3">
        <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
          Range
        </label>
        <RangeSelector
          selected={round.range}
          onChange={(range) => onUpdate(round.id, 'range', range)}
        />
      </div>

      <div className="flex gap-3 mt-3">
        <div className="flex-1">
          <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1 block">
            Attempts
          </label>
          <input
            type="number"
            min={0}
            value={round.attempts || ''}
            onChange={(e) => onUpdate(round.id, 'attempts', parseInt(e.target.value) || 0)}
            placeholder="0"
            className="w-full bg-secondary text-foreground text-center text-lg font-mono font-bold rounded-lg py-2.5 px-3 border border-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>
        <div className="flex-1">
          <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1 block">
            Makes
          </label>
          <input
            type="number"
            min={0}
            max={round.attempts}
            value={round.makes || ''}
            onChange={(e) => onUpdate(round.id, 'makes', Math.min(parseInt(e.target.value) || 0, round.attempts))}
            placeholder="0"
            className="w-full bg-secondary text-foreground text-center text-lg font-mono font-bold rounded-lg py-2.5 px-3 border border-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>
      </div>
    </div>
  )
}

export function LogSession({
  userId,
  onSessionSaved,
  session,
  onCancel,
}: {
  userId: string
  onSessionSaved: () => Promise<void>
  session?: SessionWithRounds
  onCancel?: () => void
}) {
  const isEditing = Boolean(session)
  const initialRounds =
    session?.rounds.map((round, index) => ({
      id: index + 1,
      zone: round.zone as Zone,
      range: round.range as Range,
      attempts: round.attempts,
      makes: round.makes,
    })) ?? [{ id: 1, zone: 'Top Key' as Zone, range: '3PT' as Range, attempts: 0, makes: 0 }]
  const [trainingType, setTrainingType] = useState<TrainingType>((session?.training_type as TrainingType) ?? 'Spot Shooting')
  const [rounds, setRounds] = useState<Round[]>(initialRounds)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const addRound = useCallback(() => {
    setRounds((prev) => [
      ...prev,
      { id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1, zone: 'Top Key', range: '3PT', attempts: 0, makes: 0 },
    ])
  }, [])

  const updateRound = useCallback(
    (id: number, field: 'zone' | 'range' | 'attempts' | 'makes', value: Zone | Range | number) => {
      setRounds((prev) =>
        prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
      )
    },
    []
  )

  const deleteRound = useCallback((id: number) => {
    setRounds((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const saveSession = useCallback(async () => {
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const input = {
        userId,
        trainingType,
        sessionDate: session?.session_date,
        notes: session?.notes ?? undefined,
        rounds: rounds.map((round) => ({
          zone: round.zone,
          range: round.range,
          attempts: round.attempts,
          makes: round.makes,
        })),
      }

      if (session) {
        await updateSessionWithRounds(session.id, input)
      } else {
        await createSessionWithRounds(input)
      }

      setSuccess(isEditing ? 'Session updated.' : 'Session saved.')
      if (!isEditing) {
        setRounds([{ id: 1, zone: 'Top Key', range: '3PT', attempts: 0, makes: 0 }])
      }
      await onSessionSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save this session.')
    } finally {
      setIsSaving(false)
    }
  }, [isEditing, onSessionSaved, rounds, session, trainingType, userId])

  const totalAttempts = rounds.reduce((sum, r) => sum + r.attempts, 0)
  const totalMakes = rounds.reduce((sum, r) => sum + r.makes, 0)
  const overallAccuracy = totalAttempts > 0 ? ((totalMakes / totalAttempts) * 100).toFixed(1) : '0.0'

  return (
    <div className="flex flex-col pb-28">
      {/* Header */}
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Target className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">{isEditing ? 'Edit Session' : 'Log Session'}</h1>
        </div>
        <p className="text-xs text-muted-foreground">
          {isEditing ? 'Update this saved practice session' : 'Record your practice performance'}
        </p>
      </div>

      {/* Training Type */}
      <div className="px-5 mb-5">
        <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">
          Training Type
        </label>
        <TrainingTypeSelector selected={trainingType} onChange={setTrainingType} />
      </div>

      {/* Rounds */}
      <div className="px-5 flex flex-col gap-3 mb-4">
        {rounds.map((round) => (
          <RoundCard key={round.id} round={round} onUpdate={updateRound} onDelete={deleteRound} />
        ))}
      </div>

      {/* Add Round */}
      <div className="px-5 mb-6">
        <button
          onClick={addRound}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-border text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add Round</span>
        </button>
      </div>

      {/* Session Summary */}
      <div className="px-5 mb-6">
        <div className="bg-card rounded-xl p-4 border border-border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Session Summary
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-foreground">{totalAttempts}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Attempts</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-foreground">{totalMakes}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Makes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono text-primary">{overallAccuracy}%</p>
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

      {/* Save Button - Sticky */}
      <div className={isEditing ? 'px-5 pb-5 flex gap-3' : 'fixed bottom-16 left-0 right-0 px-5 pb-4 pt-3 bg-gradient-to-t from-background via-background to-transparent z-10'}>
        {onCancel && (
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 py-3.5 rounded-xl bg-secondary text-foreground font-bold text-sm uppercase tracking-wider disabled:opacity-60"
          >
            Cancel
          </button>
        )}
        <button
          onClick={saveSession}
          disabled={isSaving}
          className="flex-1 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60 disabled:active:scale-100"
        >
          {isSaving ? 'Saving...' : isEditing ? 'Update Session' : 'Save Session'}
        </button>
      </div>
    </div>
  )
}
