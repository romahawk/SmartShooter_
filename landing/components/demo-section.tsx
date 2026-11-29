'use client'

import { useState } from 'react'

const screens = [
  {
    id: 'logging',
    label: 'Session Logging',
    description: 'Log drills, rounds, and shots in real time — categorized by court zone.',
    content: <SessionLogUI />,
  },
  {
    id: 'heatmap',
    label: 'Zone Heatmap',
    description: 'Instantly see your hot and cold zones mapped to the actual court.',
    content: <HeatmapUI />,
  },
  {
    id: 'analytics',
    label: 'Accuracy Dashboard',
    description: 'Track accuracy over sessions, weeks, and drill types on one dashboard.',
    content: <AnalyticsUI />,
  },
  {
    id: 'ai',
    label: 'AI Insights',
    description: 'AI-generated coaching cards tell you exactly what to work on next.',
    content: <AIInsightsUI />,
  },
]

function SessionLogUI() {
  const drills = [
    { name: 'Spot Shooting', zone: 'Top Key', makes: 16, attempts: 20 },
    { name: 'Catch & Shoot', zone: 'Right Corner', makes: 14, attempts: 20 },
    { name: 'Off-Dribble', zone: 'Mid-Range', makes: 11, attempts: 18 },
    { name: 'Half Court', zone: 'Left Wing', makes: 8, attempts: 15 },
  ]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-border/30 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Log Session</p>
          <p className="text-base font-bold">Record your practice</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {['Spot Shooting', 'Catch & Shoot', 'Off Dribble', 'Half Court'].map((type) => (
          <span
            key={type}
            className="rounded-lg border border-border/40 bg-secondary/40 px-3 py-2 text-xs font-semibold uppercase text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            {type}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2 border-t border-border/30 pt-3">
        {drills.map((drill) => {
          const pct = Math.round((drill.makes / drill.attempts) * 100)
          return (
            <div key={drill.name} className="flex items-center justify-between rounded-lg border border-border/20 bg-secondary/30 px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold">{drill.name}</p>
                <p className="text-xs text-muted-foreground">{drill.zone}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{drill.makes}/{drill.attempts}</p>
                <p className={`text-sm font-bold ${pct >= 70 ? 'text-primary' : 'text-foreground'}`}>{pct}%</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function HeatmapUI() {
  const zones = [
    { label: 'Paint', pct: 63.8, x: 50, y: 25 },
    { label: 'L. Wing', pct: 38.6, x: 15, y: 50 },
    { label: 'R. Wing', pct: 47.2, x: 85, y: 50 },
    { label: 'L. Corner', pct: 28.9, x: 8, y: 90 },
    { label: 'R. Corner', pct: 47.2, x: 92, y: 90 },
    { label: 'Top Key', pct: 35.4, x: 50, y: 10 },
  ]
  function barColor(pct: number) {
    if (pct >= 60) return '#ff7f1a'
    if (pct >= 45) return '#ffa500'
    if (pct >= 30) return '#ffb84d'
    return '#d4af37'
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Court Heatmap</p>
      </div>
      <div className="flex gap-2">
        {['Paint', 'Midrange', '3PT'].map((range, i) => (
          <span
            key={range}
            className={`flex-1 rounded-lg text-center px-2 py-1.5 text-xs font-semibold uppercase ${
              i === 0 ? 'bg-primary text-primary-foreground' : 'border border-border/40 bg-secondary/40 text-muted-foreground hover:bg-secondary'
            }`}
          >
            {range}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2 border-t border-border/30 pt-3">
        {zones.map((z) => (
          <div key={z.label} className="flex items-center gap-2">
            <div className="w-12">
              <p className="text-[11px] font-semibold text-muted-foreground">{z.label}</p>
            </div>
            <div className="flex-1">
              <div className="h-5 overflow-hidden rounded-full bg-secondary/40">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${z.pct}%`, backgroundColor: barColor(z.pct) }}
                />
              </div>
            </div>
            <div className="w-10 text-right">
              <p className="text-xs font-bold text-primary">{z.pct.toFixed(1)}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AnalyticsUI() {
  const ranges = [
    { name: 'Paint', makes: 134, attempts: 210, pct: 63.8 },
    { name: 'Midrange', makes: 74, attempts: 178, pct: 41.6 },
    { name: '3PT', makes: 68, attempts: 190, pct: 35.8 },
  ]
  const drills = [
    { name: 'Spot Shooting', value: 58 },
    { name: 'Catch & Shoot', value: 42 },
    { name: 'Off-Dribble', value: 35 },
    { name: 'Half Court', value: 28 },
  ]
  const max = Math.max(...drills.map(d => d.value))
  return (
    <div className="flex flex-col gap-4">
      {/* Top stat cards */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Overall', value: '47.2%' },
          { label: 'Last 7D', value: '49.1%' },
          { label: 'This Week', value: '620' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border/30 bg-secondary/40 p-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase text-muted-foreground">{s.label}</p>
            <p className="text-sm font-black text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Accuracy by range */}
      <div className="border-t border-border/30 pt-3">
        <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">By Range</p>
        <div className="flex flex-col gap-1.5">
          {ranges.map((r) => (
            <div key={r.name} className="flex items-center gap-2">
              <p className="w-14 text-xs font-semibold">{r.name}</p>
              <div className="flex-1">
                <div className="h-4 overflow-hidden rounded-full bg-secondary/40">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${r.pct}%` }}
                  />
                </div>
              </div>
              <p className="w-12 text-right text-xs font-bold text-primary">{r.pct.toFixed(1)}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* Training by type */}
      <div className="border-t border-border/30 pt-3">
        <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">By Training Type</p>
        <div className="flex h-20 items-end gap-1">
          {drills.map((d) => (
            <div key={d.name} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-sm bg-primary/70"
                style={{ height: `${(d.value / max) * 100}%` }}
              />
              <span className="text-[9px] text-muted-foreground text-center leading-tight">{d.name.split(' ')[0]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AIInsightsUI() {
  const insights = [
    {
      type: 'Weekly Focus',
      title: 'Left Wing needs attention',
      body: 'Your left wing accuracy dropped to 39.8% this week, significantly below your 47.2% average. Dedicate 2-3 focused sets from this zone in your next session.',
      action: 'Focus next session',
      icon: '◎',
      highlight: true,
    },
    {
      type: 'Weakest Zone',
      title: 'Off-dribble shooting underperforming',
      body: 'Your off-dribble accuracy is 38.6%, the lowest across all training types. Consider slowing your approach and setting your feet before release.',
      action: 'Add off-dribble drill',
      icon: '◢',
      highlight: false,
    },
    {
      type: 'Volume',
      title: 'Volume is trending above target',
      body: 'You have logged 620 shots this week, exceeding your 500-shot weekly goal by 24%. Maintain intensity but monitor fatigue in your shooting form.',
      action: 'Increase volume by 20%',
      icon: '△',
      highlight: false,
    },
  ]
  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border/30 pb-2">
        <div className="flex h-5 w-5 items-center justify-center rounded bg-primary/20 text-xs text-primary font-bold">★</div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Analysis Updated</p>
      </div>

      {/* Insights cards */}
      {insights.map((ins) => (
        <div
          key={ins.title}
          className={`rounded-lg border p-3 transition-all ${
            ins.highlight
              ? 'border-primary/40 bg-primary/10'
              : 'border-border/30 bg-secondary/20'
          }`}
        >
          <div className="mb-2 flex items-center gap-2">
            <span className={`rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
              ins.highlight ? 'bg-primary/20 text-primary' : 'bg-muted/20 text-muted-foreground'
            }`}>
              {ins.type}
            </span>
          </div>
          <p className="mb-1 text-sm font-bold leading-tight">{ins.title}</p>
          <p className="mb-2 text-xs leading-relaxed text-muted-foreground">{ins.body}</p>
          <span className={`text-xs font-semibold uppercase tracking-wide transition ${
            ins.highlight ? 'text-primary hover:text-primary/80' : 'text-muted-foreground hover:text-foreground'
          }`}>
            {ins.action} {'>'}
          </span>
        </div>
      ))}
    </div>
  )
}

export function DemoSection() {
  const [active, setActive] = useState('logging')
  const current = screens.find((s) => s.id === active)!

  return (
    <section id="demo" className="py-20 md:py-28">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid items-center gap-12 md:grid-cols-2">
          {/* Left — Text */}
          <div className="flex flex-col gap-6">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Product Tour
            </span>
            <h2 className="text-balance text-4xl font-black uppercase tracking-tight md:text-5xl">
              Your data.{' '}
              <span className="text-primary">Your edge.</span>
            </h2>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              From the moment you log your first shot, SmartShooter builds a performance profile that helps you train with intention and improve with evidence.
            </p>

            {/* Tab buttons */}
            <div className="flex flex-col gap-2">
              {screens.map((screen) => (
                <button
                  key={screen.id}
                  type="button"
                  aria-pressed={active === screen.id}
                  aria-controls="demo-screen"
                  onClick={() => setActive(screen.id)}
                  className={`flex flex-col items-start rounded-xl border px-4 py-3.5 text-left transition-all ${
                    active === screen.id
                      ? 'border-primary/40 bg-primary/10 text-foreground'
                      : 'border-border/40 bg-secondary/20 text-muted-foreground hover:border-border hover:bg-secondary/50 hover:text-foreground'
                  }`}
                >
                  <span className="text-sm font-bold">{screen.label}</span>
                  <span className="mt-0.5 text-xs">{screen.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right — UI mockup */}
          <div className="rounded-2xl border border-border/50 bg-secondary/30 p-6 shadow-2xl ring-1 ring-white/5">
            {/* Fake browser top bar */}
            <div className="mb-4 flex items-center gap-2 border-b border-border/40 pb-4" aria-hidden="true">
              <div className="h-3 w-3 rounded-full bg-destructive/60" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/40" />
              <div className="h-3 w-3 rounded-full bg-green-500/40" />
              <div className="ml-3 flex-1 rounded-md bg-secondary px-3 py-1 text-[11px] text-muted-foreground">
                app.smartshooter.io/{current.id}
              </div>
            </div>
            {/* Screen content */}
            <div id="demo-screen" aria-live="polite" className="min-h-[280px]">
              {current.content}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
