'use client'

import { BarChart3, Crosshair, Target, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function OnboardingWelcome({
  onStart,
  onGuide,
  onDismiss,
}: {
  onStart: () => void
  onGuide: () => void
  onDismiss: () => void
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end bg-black/60 px-4 pb-4 pt-10 backdrop-blur-sm sm:items-center sm:justify-center">
      <div className="hero-surface w-full max-w-md rounded-[1.5rem] border p-5 shadow-card">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <Badge variant="analytics" className="mb-3">Welcome</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Track shooting like a workout.</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              SmartShooter turns a simple 5-spot shooting round into activity, progress, and court feedback.
            </p>
          </div>
          <button
            onClick={onDismiss}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
            aria-label="Close onboarding"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mb-5 grid gap-2">
          <div className="flex items-center gap-3 rounded-xl bg-secondary/70 p-3">
            <Target className="size-5 text-primary" />
            <p className="text-sm text-foreground">Session to rounds to five spots.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-secondary/70 p-3">
            <Crosshair className="size-5 text-primary" />
            <p className="text-sm text-foreground">Enter makes; attempts stay consistent.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-secondary/70 p-3">
            <BarChart3 className="size-5 text-analytics" />
            <p className="text-sm text-foreground">Save once and Progress updates automatically.</p>
          </div>
        </div>

        <div className="grid gap-2">
          <Button onClick={onStart} size="lg">Start First Session</Button>
          <Button onClick={onGuide} variant="secondary">Show Me How It Works</Button>
          <Button onClick={onDismiss} variant="ghost">Skip for Now</Button>
        </div>
      </div>
    </div>
  )
}
