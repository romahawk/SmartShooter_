'use client'

import { Brain, Crosshair, TrendingDown, Activity, ChevronRight } from 'lucide-react'

interface InsightCard {
  icon: React.ReactNode
  label: string
  headline: string
  description: string
  cta: string
  priority: 'high' | 'medium' | 'low'
}

const insights: InsightCard[] = [
  {
    icon: <Crosshair className="w-5 h-5" />,
    label: 'Weekly Focus',
    headline: 'Left Wing needs attention',
    description:
      'Your left wing accuracy dropped to 39.8% this week, significantly below your 47.2% average. Dedicate 2-3 focused sets from this zone in your next session.',
    cta: 'Focus next session',
    priority: 'high',
  },
  {
    icon: <TrendingDown className="w-5 h-5" />,
    label: 'Weakest Zone',
    headline: 'Off-dribble shooting underperforming',
    description:
      'Your off-dribble accuracy is 38.6%, the lowest across all training types. Consider slowing your approach and setting your feet before release.',
    cta: 'Add off-dribble drill',
    priority: 'high',
  },
  {
    icon: <Activity className="w-5 h-5" />,
    label: 'Volume',
    headline: 'Volume is trending above target',
    description:
      'You have logged 620 shots this week, exceeding your 500-shot weekly goal by 24%. Maintain intensity but monitor fatigue in your shooting form.',
    cta: 'Increase volume by 20%',
    priority: 'medium',
  },
  {
    icon: <TrendingDown className="w-5 h-5" />,
    label: 'Plateau Alert',
    headline: 'Top key accuracy has plateaued',
    description:
      'Your top key accuracy has held steady at 51-52% for three weeks. Introduce variation: step-back threes or contested catch-and-shoot to break through.',
    cta: 'Try new drill pattern',
    priority: 'low',
  },
]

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

export function Insights() {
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
