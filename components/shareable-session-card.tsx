'use client'

import { forwardRef, useCallback, useRef, useState } from 'react'
import { Check, Download, Flame, Share2, Target, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { DashboardStats, SessionWithRounds } from '@/lib/types'

export interface ShareableSession {
  session_date: string
  training_type: string
  total_attempts: number
  total_makes: number
  accuracy: number | string
}

export interface ShareableSessionCardProps {
  session: ShareableSession
  currentStreak?: number
  weeklyProgress?: number
  weeklyShotGoal?: number
  bestZone?: string | null
  weakZone?: string | null
  motivationalLine?: string
  className?: string
}

function formatShareDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatAccuracy(value: number | string) {
  const numeric = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(numeric) ? numeric.toFixed(numeric % 1 === 0 ? 0 : 1) : String(value)
}

function clampProgress(value?: number) {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Number(value)))
}

function getMotivation(session: ShareableSession) {
  const accuracy = Number(session.accuracy)
  if (session.total_attempts >= 200) return 'Volume speaks. Reps stacked.'
  if (accuracy >= 70) return 'Locked in. Touch stayed pure.'
  if (accuracy >= 55) return 'Clean work. Keep building.'
  return 'Proof you put in shots.'
}

function getSessionFileName(session: ShareableSession) {
  const safeType = String(session.training_type).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return `smartshooter-${session.session_date}-${safeType || 'session'}.png`
}

function copyComputedStyles(source: Element, target: Element) {
  const computed = window.getComputedStyle(source)
  for (const property of computed) {
    target.setAttribute('style', `${target.getAttribute('style') ?? ''}${property}:${computed.getPropertyValue(property)};`)
  }

  Array.from(source.children).forEach((sourceChild, index) => {
    const targetChild = target.children[index]
    if (targetChild) copyComputedStyles(sourceChild, targetChild)
  })
}

async function renderNodeToBlob(node: HTMLElement) {
  const rect = node.getBoundingClientRect()
  const clone = node.cloneNode(true) as HTMLElement
  copyComputedStyles(node, clone)
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}" viewBox="0 0 ${rect.width} ${rect.height}">
      <foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(clone)}</foreignObject>
    </svg>
  `
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()

    const scale = Math.max(2, window.devicePixelRatio || 1)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(rect.width * scale)
    canvas.height = Math.round(rect.height * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas export is unavailable in this browser.')

    context.scale(scale, scale)
    context.drawImage(image, 0, 0, rect.width, rect.height)

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Could not create the share image.'))
      }, 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export const ShareableSessionCard = forwardRef<HTMLElement, ShareableSessionCardProps>(function ShareableSessionCard({
  session,
  currentStreak,
  weeklyProgress,
  weeklyShotGoal,
  bestZone,
  weakZone,
  motivationalLine,
  className,
}, ref) {
  const progress = clampProgress(weeklyProgress)
  const showWeeklyGoal = weeklyProgress !== undefined && weeklyShotGoal !== undefined
  const showStreak = Boolean(currentStreak && currentStreak > 0)
  const line = motivationalLine || getMotivation(session)

  return (
    <article
      ref={ref}
      className={cn(
        'relative isolate mx-auto flex aspect-[9/16] w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/12 bg-[#070707] p-6 text-white shadow-[0_24px_70px_rgb(0_0_0_/_0.5)]',
        className,
      )}
      aria-label="SmartShooter shareable session card"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_28%_12%,rgb(255_106_0_/_0.34),transparent_30%),radial-gradient(circle_at_86%_82%,rgb(34_211_238_/_0.22),transparent_26%),linear-gradient(180deg,#171717,#070707_58%,#020202)]" />
      <svg
        className="absolute inset-0 -z-10 h-full w-full text-white/[0.075]"
        viewBox="0 0 390 693"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M42 36H348V657H42V36Z"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M42 346.5H348"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M195 387C217.4 387 235.5 368.9 235.5 346.5C235.5 324.1 217.4 306 195 306C172.6 306 154.5 324.1 154.5 346.5C154.5 368.9 172.6 387 195 387Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.72"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M78 36V153C78 217.6 130.4 270 195 270C259.6 270 312 217.6 312 153V36"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M116 36V125H274V36"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M156 125C156 146.5 173.5 164 195 164C216.5 164 234 146.5 234 125"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M78 657V540C78 475.4 130.4 423 195 423C259.6 423 312 475.4 312 540V657"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M116 657V568H274V657"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M156 568C156 546.5 173.5 529 195 529C216.5 529 234 546.5 234 568"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(7_7_7_/_0.04),rgb(7_7_7_/_0.56)_72%,rgb(7_7_7_/_0.18))]" />

      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#ff6a00] text-[#170700]">
                <Target className="size-4" />
              </span>
              <span className="text-sm font-black tracking-wide">SmartShooter</span>
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/54">
              {formatShareDate(session.session_date)}
            </p>
          </div>
          <div className="rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white/72">
            Training Receipt
          </div>
        </header>

        <section className="mt-9">
          <p className="text-[12px] font-black uppercase tracking-[0.22em] text-[#22d3ee]">{session.training_type}</p>
          <h2 className="mt-3 max-w-[12ch] text-6xl font-black leading-[0.9] tracking-normal text-white">
            {formatAccuracy(session.accuracy)}%
          </h2>
          <p className="mt-3 text-sm font-semibold text-white/62">shooting accuracy</p>
        </section>

        <section className="mt-7 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
            <p className="font-mono text-4xl font-black leading-none">{session.total_attempts}</p>
            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/52">Shots</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
            <p className="font-mono text-4xl font-black leading-none">{session.total_makes}</p>
            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/52">Makes</p>
          </div>
        </section>

        <section className="mt-3 grid gap-3">
          {showStreak && (
            <div className="flex items-center justify-between rounded-2xl border border-[#ff6a00]/24 bg-[#ff6a00]/14 px-4 py-3">
              <div className="flex items-center gap-2">
                <Flame className="size-4 text-[#ff6a00]" />
                <span className="text-xs font-black uppercase tracking-[0.18em] text-white/66">Current Streak</span>
              </div>
              <span className="font-mono text-lg font-black">{currentStreak}d</span>
            </div>
          )}

          {showWeeklyGoal && (
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-black uppercase tracking-[0.18em] text-white/62">Weekly Goal</span>
                <span className="font-mono text-sm font-black">{Math.round(progress)}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
                <div className="h-full rounded-full bg-[#22d3ee]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </section>

        {(bestZone || weakZone) && (
          <section className="mt-3 grid grid-cols-2 gap-3">
            {bestZone && (
              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/8 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-[#22c55e]">
                  <Trophy className="size-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-[0.18em]">Best Zone</span>
                </div>
                <p className="truncate text-sm font-black">{bestZone}</p>
              </div>
            )}
            {weakZone && (
              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/8 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-[#facc15]">
                  <Target className="size-3.5" />
                  <span className="text-[9px] font-black uppercase tracking-[0.18em]">Focus Zone</span>
                </div>
                <p className="truncate text-sm font-black">{weakZone}</p>
              </div>
            )}
          </section>
        )}

        <footer className="mt-auto pt-5">
          <p className="mb-4 text-xl font-black leading-tight">{line}</p>
          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-[11px] font-black uppercase tracking-[0.22em] text-white/50">Proof you put in shots.</span>
            <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-black">
              Tracked with SmartShooter
            </span>
          </div>
        </footer>
      </div>
    </article>
  )
})

export function ShareableSessionCardPanel({
  session,
  stats,
  bestZone,
  weakZone,
  motivationalLine,
  className,
}: {
  session: ShareableSession
  stats?: Pick<DashboardStats, 'currentStreak' | 'weeklyProgress' | 'weeklyShotGoal' | 'bestZone' | 'weakestZone'>
  bestZone?: string | null
  weakZone?: string | null
  motivationalLine?: string
  className?: string
}) {
  const cardRef = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<'idle' | 'rendering' | 'shared' | 'downloaded' | 'error'>('idle')

  const createImage = useCallback(async () => {
    if (!cardRef.current) throw new Error('Share card is not ready yet.')
    setStatus('rendering')
    return renderNodeToBlob(cardRef.current)
  }, [])

  const downloadCard = useCallback(async () => {
    try {
      const blob = await createImage()
      await downloadBlob(blob, getSessionFileName(session))
      setStatus('downloaded')
    } catch {
      setStatus('error')
    }
  }, [createImage, session])

  const shareCard = useCallback(async () => {
    try {
      const blob = await createImage()
      const file = new File([blob], getSessionFileName(session), { type: 'image/png' })
      const shareData = {
        title: 'SmartShooter session',
        text: 'Proof you put in shots. Tracked with SmartShooter.',
        files: [file],
      }

      if (navigator.canShare?.(shareData)) {
        await navigator.share(shareData)
        setStatus('shared')
        return
      }

      await downloadBlob(blob, getSessionFileName(session))
      setStatus('downloaded')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setStatus('idle')
        return
      }
      setStatus('error')
    }
  }, [createImage, session])

  const statusLabel = {
    idle: '',
    rendering: 'Creating image...',
    shared: 'Share sheet opened.',
    downloaded: 'PNG saved.',
    error: 'Image export failed. Try download again.',
  }[status]

  return (
    <div className={cn('space-y-4', className)}>
      <ShareableSessionCard
        ref={cardRef}
        session={session}
        currentStreak={stats?.currentStreak}
        weeklyProgress={stats?.weeklyProgress}
        weeklyShotGoal={stats?.weeklyShotGoal}
        bestZone={bestZone ?? stats?.bestZone}
        weakZone={weakZone ?? stats?.weakestZone}
        motivationalLine={motivationalLine}
      />

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={shareCard} disabled={status === 'rendering'} size="lg">
          {status === 'shared' ? <Check className="size-4" /> : <Share2 className="size-4" />}
          Share
        </Button>
        <Button onClick={downloadCard} disabled={status === 'rendering'} variant="secondary" size="lg">
          {status === 'downloaded' ? <Check className="size-4" /> : <Download className="size-4" />}
          PNG
        </Button>
      </div>

      {statusLabel && (
        <p className={cn('text-center text-xs', status === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
          {statusLabel}
        </p>
      )}
    </div>
  )
}
