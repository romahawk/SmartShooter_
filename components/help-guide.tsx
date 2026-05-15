'use client'

import { ArrowLeft, BarChart3, CheckCircle2, ClipboardList, Crosshair, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const flowSteps = [
  {
    title: 'Session',
    description: 'A session is one saved shooting workout.',
    icon: ClipboardList,
  },
  {
    title: 'Rounds',
    description: 'Each round is one complete pass through all five court spots.',
    icon: Target,
  },
  {
    title: '5 Spots',
    description: 'Left Corner, Left Wing, Top Key, Right Wing, and Right Corner.',
    icon: Crosshair,
  },
  {
    title: 'Save',
    description: 'SmartShooter turns makes and attempts into progress, zones, and trends.',
    icon: BarChart3,
  },
]

export function HelpGuide({
  onBack,
  onStartSession,
}: {
  onBack: () => void
  onStartSession: () => void
}) {
  return (
    <div className="flex flex-col pb-24">
      <div className="px-5 pt-4 pb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 mb-3">
          <ArrowLeft className="size-4" />
          Back
        </Button>
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle2 className="size-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">SmartShooter Guide</h1>
        </div>
        <p className="text-xs text-muted-foreground">The quick version: Session to Rounds to Progress.</p>
      </div>

      <div className="px-5 mb-5">
        <div className="hero-surface rounded-[1.5rem] border p-5">
          <Badge variant="analytics" className="mb-3">Quick Start</Badge>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Log one clean 5-spot round.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Pick a workout type and range, choose shots per spot, enter makes, then save. Progress updates from your real sessions only.
          </p>
          <Button onClick={onStartSession} size="lg" className="mt-5 w-full">
            Start First Session
          </Button>
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="grid gap-3">
          {flowSteps.map(({ title, description, icon: Icon }, index) => (
            <div key={title} className="premium-card rounded-card border p-4">
              <div className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-5" />
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <Badge variant="outline">Step {index + 1}</Badge>
                    <h3 className="text-sm font-bold text-foreground">{title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5">
        <div className="premium-card rounded-card border p-4">
          <h2 className="text-base font-bold text-foreground">How Progress Works</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your Progress screen uses saved shots to calculate accuracy trends, shot volume, training type breakdowns, and the court heatmap.
          </p>
        </div>
      </div>
    </div>
  )
}
