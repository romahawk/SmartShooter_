'use client'

import { Brain, Crosshair, TrendingDown, Activity, ChevronRight } from 'lucide-react'
import type { DashboardStats } from '@/lib/types'

interface InsightCard {
  icon: React.ReactNode
  label: string
  headline: string
  description: string
  cta: string
  priority: 'high' | 'medium' | 'low'
}

function getPriorityColor(priority: InsightCard['priority']) {
  switch (priority) {
    case 'high':
      return 'border-l-primary'
    case 'medium':
      return 'border-l-[#eab308]'
    case 'low':
      return 'border-l-muted-foreground'
  }
}

function getPriorityBadge(priority: InsightCard['priority']) {
  switch (priority) {
    case 'high':
      return 'bg-primary/15 text-primary'
    case 'medium':
      return 'bg-[#eab308]/15 text-[#eab308]'
    case 'low':
      return 'bg-muted text-muted-foreground'
  }
}

function buildInsights(stats: DashboardStats, hasSessions: boolean): InsightCard[] {
  if (!hasSessions) {
    return [
      {
        icon: <Activity className="w-5 h-5" />,
        label: 'Start',
        headline: 'Log your first session',
        description: 'Save a few rounds from different zones and SmartShooter will surface trends from your real data.',
        cta: 'Open log tab',
        priority: 'medium',
      },
    ]
  }

  return [
    {
      icon: <Crosshair className="w-5 h-5" />,
      label: 'Weekly Focus',
      headline: stats.weakestZone ? `${stats.weakestZone} needs attention` : 'Build more zone data',
      description: stats.weakestZone
        ? `Your weakest zone is ${stats.weakestZone}. Add focused reps there in your next session and compare the heatmap afterward.`
        : 'Log attempts from multiple zones to unlock stronger recommendations.',
      cta: 'Focus next session',
      priority: 'high',
    },
    {
      icon: <TrendingDown className="w-5 h-5" />,
      label: 'Accuracy',
      headline: `${stats.overallAccuracy}% overall accuracy`,
      description: `Your latest saved session was ${stats.lastSessionAccuracy}%. Keep rounds consistent so weekly changes are easier to spot.`,
      cta: 'Review analytics',
      priority: 'medium',
    },
    {
      icon: <Activity className="w-5 h-5" />,
      label: 'Volume',
      headline: `${stats.currentWeekShots} shots logged this week`,
      description:
        stats.weeklyProgress >= 100
          ? `You have reached your ${stats.weeklyShotGoal}-shot weekly goal. Keep quality high as volume climbs.`
          : `You are ${Math.round(stats.weeklyProgress)}% of the way to your ${stats.weeklyShotGoal}-shot weekly goal.`,
      cta: 'Add more reps',
      priority: stats.weeklyProgress >= 100 ? 'low' : 'medium',
    },
  ]
}

export function Insights({ stats, hasSessions }: { stats: DashboardStats; hasSessions: boolean }) {
  const insights = buildInsights(stats, hasSessions)

  return (
    <div className="flex flex-col pb-20">
      {/* Header */}
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">Insights</h1>
        </div>
        <p className="text-xs text-muted-foreground">AI-driven performance recommendations</p>
      </div>

      {/* AI Badge */}
      <div className="px-5 mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">
            Analysis Updated
          </span>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="px-5 flex flex-col gap-3">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={`bg-card rounded-xl p-4 border border-border border-l-[3px] ${getPriorityColor(insight.priority)}`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="text-muted-foreground">{insight.icon}</div>
                <span className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full ${getPriorityBadge(insight.priority)}`}>
                  {insight.label}
                </span>
              </div>
            </div>

            <h3 className="text-sm font-bold text-foreground mb-1.5">{insight.headline}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">{insight.description}</p>

            <button className="flex items-center gap-1 text-xs font-semibold text-primary hover:brightness-110 transition-colors">
              {insight.cta}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
