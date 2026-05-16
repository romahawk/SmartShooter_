'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, ChevronRight, Crosshair, ExternalLink, Flame, Images, Link, Pencil, Share2, ShieldCheck, Trash2, Trophy, Upload, X } from 'lucide-react'
import { LogSession } from '@/components/log-session'
import { ShareableSessionCardPanel } from '@/components/shareable-session-card'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ZONES } from '@/lib/data'
import {
  deleteSessionWithRounds,
  removeSessionProofLink,
  removeSessionProofScreenshot,
  submitSessionProofLink,
  uploadSessionProofScreenshots,
} from '@/lib/sessions'
import type { DashboardStats, ProofStatus, Round, SessionProof, SessionWithRounds } from '@/lib/types'

function formatLongDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getProofStatusLabel(status: ProofStatus) {
  if (status === 'submitted') return 'Proof submitted'
  if (status === 'verified') return 'Verified'
  if (status === 'rejected') return 'Proof rejected'
  return 'Logged'
}

function getProofBadgeVariant(status: ProofStatus) {
  if (status === 'submitted') return 'analytics'
  if (status === 'verified') return 'success'
  if (status === 'rejected') return 'destructive'
  return 'outline'
}

function getProofLevelLabel(level: SessionProof['level']) {
  if (level === 'screenshots') return 'Screenshots'
  if (level === 'external_link') return 'Link'
  return 'Basic'
}

function getSessionRanges(rounds: Round[]) {
  const ranges = Array.from(new Set(rounds.map((round) => String(round.range)).filter(Boolean)))
  return ranges.length > 0 ? ranges : ['3PT']
}

function formatSessionRanges(rounds: Round[]) {
  const ranges = getSessionRanges(rounds)
  return ranges.length === 1 ? ranges[0] : 'Mixed'
}

function getSessionZoneSummary(rounds: Round[]) {
  const byZone = new Map<string, { makes: number; attempts: number }>()

  for (const round of rounds) {
    const zone = String(round.zone)
    const current = byZone.get(zone) ?? { makes: 0, attempts: 0 }
    byZone.set(zone, {
      makes: current.makes + round.makes,
      attempts: current.attempts + round.attempts,
    })
  }

  return Array.from(byZone.entries())
    .map(([zone, value]) => ({
      zone,
      makes: value.makes,
      attempts: value.attempts,
      accuracy: value.attempts > 0 ? Math.round((value.makes / value.attempts) * 1000) / 10 : 0,
    }))
    .filter((zone) => zone.attempts > 0)
}

function groupSessionRounds(rounds: Round[]) {
  const grouped = new Map<number, Round[]>()
  const zoneOrder = new Map(ZONES.map((zone, index) => [zone, index]))

  for (const round of rounds) {
    const index = round.round_index || 1
    const list = grouped.get(index) ?? []
    list.push(round)
    grouped.set(index, list)
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a - b)
    .map(([roundIndex, spots]) => ({
      roundIndex,
      spots: spots.sort((a, b) => (zoneOrder.get(a.zone as (typeof ZONES)[number]) ?? 99) - (zoneOrder.get(b.zone as (typeof ZONES)[number]) ?? 99)),
      makes: spots.reduce((sum, spot) => sum + spot.makes, 0),
      attempts: spots.reduce((sum, spot) => sum + spot.attempts, 0),
    }))
}

function SessionRow({
  session,
  onOpen,
}: {
  session: SessionWithRounds
  onOpen: () => void
}) {
  const roundCount = groupSessionRounds(session.rounds).length
  const rangeLabel = formatSessionRanges(session.rounds)
  const proofStatus = session.proof.status

  return (
    <button
      onClick={onOpen}
      className="premium-card premium-card-hover w-full rounded-xl border p-4 text-left active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-foreground">{session.training_type}</h2>
            <Badge variant="analytics">{rangeLabel}</Badge>
            <Badge variant={getProofBadgeVariant(proofStatus)}>{getProofStatusLabel(proofStatus)}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">{formatLongDate(session.session_date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-xl font-bold font-mono text-primary">{session.accuracy}%</p>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-secondary rounded-lg py-2">
          <p className="text-sm font-bold font-mono text-foreground">{session.total_attempts}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Shots</p>
        </div>
        <div className="bg-secondary rounded-lg py-2">
          <p className="text-sm font-bold font-mono text-foreground">{session.total_makes}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Makes</p>
        </div>
        <div className="bg-secondary rounded-lg py-2">
          <p className="text-sm font-bold font-mono text-foreground">{roundCount}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Rounds</p>
        </div>
      </div>
    </button>
  )
}

function ProofLinkPanel({
  session,
  onProofChanged,
}: {
  session: SessionWithRounds
  onProofChanged: (proof: SessionProof) => Promise<void>
}) {
  const [url, setUrl] = useState(session.proof.url ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const proof = session.proof
  const hasProofLink = Boolean(proof.url)
  const remainingScreenshots = Math.max(3 - proof.screenshots.length, 0)

  useEffect(() => {
    setUrl(session.proof.url ?? '')
    setError('')
    setSuccess('')
  }, [session.id, session.proof.url])

  async function submitProof() {
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const nextProof = await submitSessionProofLink(session, url)
      await onProofChanged(nextProof)
      setSuccess('Proof link submitted.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit this proof link.')
    } finally {
      setIsSaving(false)
    }
  }

  async function removeProof() {
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const nextProof = await removeSessionProofLink(session)
      setUrl('')
      await onProofChanged(nextProof)
      setSuccess('Proof link removed.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove this proof link.')
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadScreenshots(files: FileList | null) {
    if (!files?.length) return
    setIsUploading(true)
    setError('')
    setSuccess('')

    try {
      const nextProof = await uploadSessionProofScreenshots(session, Array.from(files))
      await onProofChanged(nextProof)
      setSuccess('Proof screenshots uploaded.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload proof screenshots.')
    } finally {
      setIsUploading(false)
    }
  }

  async function removeScreenshot(screenshotId: string) {
    setIsUploading(true)
    setError('')
    setSuccess('')

    try {
      const nextProof = await removeSessionProofScreenshot(session, screenshotId)
      await onProofChanged(nextProof)
      setSuccess('Proof screenshot removed.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove this screenshot.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="premium-card mb-4 rounded-xl border p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <ShieldCheck className="size-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Proof Status</p>
          </div>
          <h3 className="text-base font-bold text-foreground">{getProofStatusLabel(proof.status)}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            External links keep proof lightweight while preserving public trust.
          </p>
        </div>
        <Badge variant={getProofBadgeVariant(proof.status)}>{getProofLevelLabel(proof.level)}</Badge>
      </div>

      {hasProofLink && (
        <a
          href={proof.url ?? undefined}
          target="_blank"
          rel="noreferrer"
          className="mb-3 flex min-w-0 items-center justify-between gap-3 rounded-xl border border-border bg-secondary/70 px-3 py-3 text-sm transition-colors hover:border-border-strong"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {proof.platform ?? 'External Link'}
            </p>
            <p className="truncate font-medium text-foreground">{proof.url}</p>
          </div>
          <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
        </a>
      )}

      {proof.status === 'rejected' && proof.rejectionReason && (
        <div className="mb-3 rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive">
          {proof.rejectionReason}
        </div>
      )}

      <label className="block">
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Proof URL
        </span>
        <Input
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://instagram.com/reel/..."
          className="h-11 rounded-xl bg-secondary"
        />
      </label>

      <div className="mt-3 flex gap-2">
        <Button onClick={submitProof} disabled={isSaving || url.trim().length === 0} className="flex-1">
          <Link className="size-4" />
          {hasProofLink ? 'Update Proof' : 'Submit Proof'}
        </Button>
        {hasProofLink && (
          <Button onClick={removeProof} disabled={isSaving} variant="secondary">
            Remove
          </Button>
        )}
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-primary">
              <Images className="size-4" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Screenshot Proof</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Add up to 3 compressed images. No heavy video uploads.
            </p>
          </div>
          <Badge variant="outline">{proof.screenshots.length} / 3</Badge>
        </div>

        {proof.screenshots.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-2">
            {proof.screenshots.map((screenshot) => (
              <div key={screenshot.id} className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary">
                <a href={screenshot.url} target="_blank" rel="noreferrer" aria-label={`Open ${screenshot.fileName}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={screenshot.url} alt={screenshot.fileName} className="h-full w-full object-cover" />
                </a>
                <button
                  type="button"
                  onClick={() => removeScreenshot(screenshot.id)}
                  disabled={isUploading}
                  className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-black/75 text-white shadow-card transition-colors hover:bg-destructive"
                  aria-label={`Remove ${screenshot.fileName}`}
                >
                  <X className="size-3.5" />
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1 text-[9px] font-bold text-white">
                  {Math.round(screenshot.sizeBytes / 1024)}KB
                </div>
              </div>
            ))}
          </div>
        )}

        <label className={`flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/50 px-4 py-4 text-center transition-colors hover:border-primary/50 ${remainingScreenshots === 0 ? 'pointer-events-none opacity-50' : ''}`}>
          <Upload className="mb-2 size-5 text-primary" />
          <span className="text-sm font-bold text-foreground">
            {remainingScreenshots === 0 ? 'Screenshot limit reached' : 'Upload screenshots'}
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            JPG, PNG, HEIC, or WebP. Compressed before upload.
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={remainingScreenshots === 0 || isUploading}
            onChange={(event) => {
              uploadScreenshots(event.target.files)
              event.target.value = ''
            }}
            className="sr-only"
          />
        </label>
        {remainingScreenshots > 0 && (
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {remainingScreenshots} upload {remainingScreenshots === 1 ? 'slot' : 'slots'} left
          </p>
        )}
      </div>

      {(isUploading || error || success) && (
        <p className={`mt-3 text-xs ${error ? 'text-destructive' : 'text-primary'}`}>
          {isUploading ? 'Processing images...' : error || success}
        </p>
      )}
    </div>
  )
}

function SessionDetail({
  session,
  stats,
  onEdit,
  onDelete,
  onProofChanged,
}: {
  session: SessionWithRounds
  stats?: DashboardStats
  onEdit: () => void
  onDelete: () => void
  onProofChanged: (proof: SessionProof) => Promise<void>
}) {
  const [showShareCard, setShowShareCard] = useState(false)
  const groupedRounds = groupSessionRounds(session.rounds)
  const ranges = getSessionRanges(session.rounds)
  const zoneSummary = getSessionZoneSummary(session.rounds)
  const hotZone = zoneSummary.reduce<typeof zoneSummary[number] | null>(
    (best, zone) => (!best || zone.accuracy > best.accuracy ? zone : best),
    null,
  )
  const focusZone = zoneSummary.reduce<typeof zoneSummary[number] | null>(
    (focus, zone) => (!focus || zone.accuracy < focus.accuracy ? zone : focus),
    null,
  )

  return (
    <div className="px-4 pb-6 overflow-y-auto">
      <div className="hero-surface mb-4 rounded-[1.25rem] border p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Activity Detail</p>
            <h2 className="mt-1 text-lg font-bold text-foreground">{session.training_type}</h2>
            <p className="text-xs text-muted-foreground">{formatLongDate(session.session_date)}</p>
          </div>
          <p className="font-mono text-3xl font-bold text-primary">{session.accuracy}%</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ranges.map((range) => (
            <Badge key={range} variant="analytics">{range}</Badge>
          ))}
          <Badge variant="outline">{groupedRounds.length} rounds</Badge>
          <Badge variant={getProofBadgeVariant(session.proof.status)}>{getProofStatusLabel(session.proof.status)}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center mb-4">
        <div className="bg-secondary rounded-lg py-3">
          <p className="text-lg font-bold font-mono text-foreground">{session.total_attempts}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Shots</p>
        </div>
        <div className="bg-secondary rounded-lg py-3">
          <p className="text-lg font-bold font-mono text-foreground">{session.total_makes}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Makes</p>
        </div>
        <div className="bg-secondary rounded-lg py-3">
          <p className="text-lg font-bold font-mono text-primary">{session.accuracy}%</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Accuracy</p>
        </div>
      </div>

      {zoneSummary.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-2">
          <div className="premium-card rounded-xl border p-3">
            <div className="mb-2 flex items-center gap-2 text-success">
              <Flame className="size-4" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Hot Zone</p>
            </div>
            <p className="truncate text-sm font-bold text-foreground">{hotZone?.zone}</p>
            <p className="mt-1 font-mono text-sm font-bold text-success">{hotZone?.accuracy}%</p>
          </div>
          <div className="premium-card rounded-xl border p-3">
            <div className="mb-2 flex items-center gap-2 text-warning">
              <Crosshair className="size-4" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Focus Zone</p>
            </div>
            <p className="truncate text-sm font-bold text-foreground">{focusZone?.zone}</p>
            <p className="mt-1 font-mono text-sm font-bold text-warning">{focusZone?.accuracy}%</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setShowShareCard((current) => !current)}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>
        <button
          onClick={onEdit}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-secondary text-foreground text-sm font-bold"
        >
          <Pencil className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={onDelete}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-destructive/10 text-destructive text-sm font-bold"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>

      {showShareCard && (
        <div className="mb-5 rounded-[1.25rem] border border-border bg-secondary/40 p-3">
          <div className="mb-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Share Card</p>
            <h3 className="mt-1 text-base font-bold text-foreground">Training receipt</h3>
          </div>
          <ShareableSessionCardPanel
            session={session}
            stats={stats}
            bestZone={hotZone?.zone}
            weakZone={focusZone?.zone}
          />
        </div>
      )}

      <ProofLinkPanel session={session} onProofChanged={onProofChanged} />

      <div className="flex flex-col gap-3">
        {groupedRounds.map((round) => {
          const accuracy = round.attempts > 0 ? Math.round((round.makes / round.attempts) * 1000) / 10 : 0
          return (
            <div key={round.roundIndex} className="premium-card rounded-xl border p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Round {round.roundIndex}
                </p>
                <p className="text-sm font-bold font-mono text-primary">{accuracy}%</p>
              </div>
              <div className="mb-3 flex items-center justify-between rounded-lg bg-secondary px-3 py-2 text-sm">
                <span className="text-muted-foreground">Round Result</span>
                <span className="font-mono font-bold text-foreground">
                  {round.makes}/{round.attempts}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {round.spots.map((spot) => (
                  <div key={spot.id} className="grid grid-cols-[minmax(0,1fr)_4.5rem_3.5rem] items-center gap-3 text-sm">
                    <span className="truncate text-foreground">{spot.zone}</span>
                    <span className="text-center text-muted-foreground">{spot.range}</span>
                    <span className="text-right font-mono text-foreground">
                      {spot.makes}/{spot.attempts}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function SessionHistory({
  userId,
  sessions,
  stats,
  onSessionsChanged,
}: {
  userId: string
  sessions: SessionWithRounds[]
  stats?: DashboardStats
  onSessionsChanged: () => Promise<void>
}) {
  const [selectedSession, setSelectedSession] = useState<SessionWithRounds | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [deleteCandidate, setDeleteCandidate] = useState<SessionWithRounds | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  async function confirmDelete() {
    if (!deleteCandidate) return
    setIsDeleting(true)
    setError('')

    try {
      await deleteSessionWithRounds(deleteCandidate)
      setDeleteCandidate(null)
      setSelectedSession(null)
      await onSessionsChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete this session.')
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleEdited() {
    await onSessionsChanged()
    setIsEditing(false)
    setSelectedSession(null)
  }

  async function handleProofChanged(proof: SessionProof) {
    setSelectedSession((current) => {
      if (!current) return current

      return {
        ...current,
        proof,
        verification_status:
          proof.status === 'submitted'
            ? 'proof_added'
            : proof.status === 'verified'
              ? 'verified'
              : proof.status === 'rejected'
                ? 'flagged'
                : 'self_logged',
      }
    })
    await onSessionsChanged()
  }

  return (
    <div className="flex flex-col pb-24">
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Trophy className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">Activities</h1>
        </div>
        <p className="text-xs text-muted-foreground">Review, edit, or delete saved sessions</p>
      </div>

      <div className="px-5 flex flex-col gap-3">
        {sessions.length === 0 ? (
          <div className="premium-card rounded-xl border p-5 text-center">
            <CalendarDays className="w-8 h-8 text-primary mx-auto mb-3" />
            <h2 className="text-base font-bold text-foreground mb-1">No activities yet</h2>
            <p className="text-sm text-muted-foreground">Your saved sessions will appear here.</p>
          </div>
        ) : (
          sessions.map((session) => (
            <SessionRow key={session.id} session={session} onOpen={() => setSelectedSession(session)} />
          ))
        )}
      </div>

      <Sheet open={Boolean(selectedSession)} onOpenChange={(open) => {
        if (!open) {
          setSelectedSession(null)
          setIsEditing(false)
        }
      }}>
        <SheetContent side="bottom" className="max-h-[90vh] rounded-t-2xl border-border">
          {selectedSession && (
            <>
              <SheetHeader>
                <SheetTitle>{isEditing ? 'Edit Session' : selectedSession.training_type}</SheetTitle>
                <SheetDescription>{formatLongDate(selectedSession.session_date)}</SheetDescription>
              </SheetHeader>
              {isEditing ? (
                <div className="overflow-y-auto">
                  <LogSession
                    userId={userId}
                    session={selectedSession}
                    onSessionSaved={handleEdited}
                    onCancel={() => setIsEditing(false)}
                  />
                </div>
              ) : (
                <SessionDetail
                  session={selectedSession}
                  stats={stats}
                  onEdit={() => setIsEditing(true)}
                  onDelete={() => setDeleteCandidate(selectedSession)}
                  onProofChanged={handleProofChanged}
                />
              )}
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={Boolean(deleteCandidate)} onOpenChange={(open) => !open && setDeleteCandidate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete session?</DialogTitle>
            <DialogDescription>
              This removes the session and all of its rounds. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <button
              onClick={() => setDeleteCandidate(null)}
              disabled={isDeleting}
              className="px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-bold disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={isDeleting}
              className="px-4 py-2 rounded-lg bg-destructive text-white text-sm font-bold disabled:opacity-60"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
