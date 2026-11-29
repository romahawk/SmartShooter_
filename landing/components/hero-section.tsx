'use client'

import { useState } from 'react'
import { joinHref } from '@/lib/site'

// Half-court basketball zones with accuracy data
const courtZones = [
  // Paint / Close range
  { id: 'paint', label: 'Paint', x: 165, y: 240, rx: 60, ry: 55, makes: 38, attempts: 50, hot: true },
  // Left block
  { id: 'left-block', label: 'Left Block', x: 90, y: 310, rx: 38, ry: 32, makes: 22, attempts: 30, hot: true },
  // Right block
  { id: 'right-block', label: 'Right Block', x: 240, y: 310, rx: 38, ry: 32, makes: 21, attempts: 30, hot: true },
  // Left elbow
  { id: 'left-elbow', label: 'Left Elbow', x: 75, y: 195, rx: 40, ry: 32, makes: 12, attempts: 25, hot: false },
  // Right elbow
  { id: 'right-elbow', label: 'Right Elbow', x: 253, y: 195, rx: 40, ry: 32, makes: 9, attempts: 25, hot: false },
  // Left corner 3
  { id: 'left-corner', label: 'Left Corner', x: 35, y: 340, rx: 32, ry: 28, makes: 8, attempts: 20, hot: false },
  // Right corner 3
  { id: 'right-corner', label: 'Right Corner', x: 293, y: 340, rx: 32, ry: 28, makes: 9, attempts: 20, hot: false },
  // Left wing 3
  { id: 'left-wing', label: 'Left Wing', x: 55, y: 135, rx: 44, ry: 35, makes: 7, attempts: 20, hot: false },
  // Right wing 3
  { id: 'right-wing', label: 'Right Wing', x: 275, y: 135, rx: 44, ry: 35, makes: 13, attempts: 20, hot: true },
  // Top of key
  { id: 'top-key', label: 'Top of Key', x: 165, y: 110, rx: 52, ry: 35, makes: 10, attempts: 22, hot: false },
  // Center mid-range
  { id: 'mid-center', label: 'Mid-Range', x: 165, y: 175, rx: 48, ry: 30, makes: 17, attempts: 28, hot: true },
]

function getZoneColor(makes: number, attempts: number) {
  const pct = makes / attempts
  if (pct >= 0.7) return 'rgba(59,130,246,0.85)' // hot blue
  if (pct >= 0.55) return 'rgba(59,130,246,0.55)'
  if (pct >= 0.40) return 'rgba(100,116,139,0.45)'
  return 'rgba(239,68,68,0.5)' // cold red
}

function getZoneStroke(makes: number, attempts: number) {
  const pct = makes / attempts
  if (pct >= 0.7) return 'rgba(99,179,255,0.9)'
  if (pct >= 0.55) return 'rgba(99,179,255,0.6)'
  if (pct >= 0.40) return 'rgba(100,116,139,0.6)'
  return 'rgba(239,68,68,0.7)'
}

function CourtHeatmap() {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null)
  const activeZone = courtZones.find((z) => z.id === hoveredZone)

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 330 420"
        className="w-full max-w-sm md:max-w-md"
        aria-label="Example shooting heatmap by court zone"
        role="group"
      >
        {/* Court background */}
        <rect x="0" y="0" width="330" height="420" rx="12" fill="rgba(14,14,18,0.95)" />
        {/* Court outline */}
        <rect x="8" y="8" width="314" height="404" rx="8" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

        {/* Half court line */}
        <line x1="8" y1="408" x2="322" y2="408" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

        {/* Free throw lane */}
        <rect x="105" y="260" width="120" height="148" rx="2" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* Free throw circle */}
        <ellipse cx="165" cy="260" rx="60" ry="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* Basket */}
        <rect x="148" y="395" width="34" height="8" rx="2" fill="rgba(255,255,255,0.15)" />
        <circle cx="165" cy="399" r="10" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />

        {/* 3-point arc */}
        <path
          d="M 35 408 L 35 295 Q 35 60 165 60 Q 295 60 295 295 L 295 408"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />

        {/* Restricted area arc */}
        <path
          d="M 135 408 A 30 30 0 0 1 195 408"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />

        {/* Heatmap zones */}
        {courtZones.map((zone) => {
          const isHovered = hoveredZone === zone.id
          const pct = Math.round((zone.makes / zone.attempts) * 100)

          return (
            <g
              key={zone.id}
              tabIndex={0}
              role="button"
              aria-label={`${zone.label}: ${pct}% (${zone.makes} of ${zone.attempts}), ${zone.hot ? 'hot zone' : 'needs work'}`}
              aria-pressed={isHovered}
              className="outline-none [&:focus-visible>ellipse]:stroke-white [&:focus-visible>ellipse]:[stroke-width:2.5]"
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              onFocus={() => setHoveredZone(zone.id)}
              onBlur={() => setHoveredZone(null)}
              onClick={() => setHoveredZone(zone.id)}
            >
              <ellipse
                cx={zone.x}
                cy={zone.y}
                rx={isHovered ? zone.rx + 4 : zone.rx}
                ry={isHovered ? zone.ry + 4 : zone.ry}
                fill={getZoneColor(zone.makes, zone.attempts)}
                stroke={getZoneStroke(zone.makes, zone.attempts)}
                strokeWidth={isHovered ? 2 : 1}
                opacity={isHovered ? 1 : 0.75}
                className={zone.hot && !isHovered ? 'zone-pulse' : undefined}
                style={{ transition: 'rx 0.2s ease, ry 0.2s ease, opacity 0.2s ease', cursor: 'pointer' }}
              />
              <text
                x={zone.x}
                y={zone.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9"
                fontWeight="700"
                fill="white"
                opacity={0.9}
                style={{ pointerEvents: 'none', fontFamily: 'var(--font-barlow, sans-serif)' }}
              >
                {pct}%
              </text>
            </g>
          )
        })}
      </svg>

      {/* Tooltip */}
      <div
        aria-live="polite"
        className={`mt-4 flex min-h-[56px] items-center justify-center rounded-xl border border-border/50 bg-surface-1 px-5 py-3 transition-all duration-200 ${
          activeZone ? 'opacity-100' : 'opacity-40'
        }`}
      >
        {activeZone ? (
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{activeZone.label}</p>
              <p className="text-lg font-bold text-foreground">
                {Math.round((activeZone.makes / activeZone.attempts) * 100)}%
              </p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Makes</p>
              <p className="text-sm font-bold text-primary">{activeZone.makes}/{activeZone.attempts}</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Rating</p>
              <p className={`text-sm font-bold ${activeZone.hot ? 'text-primary' : 'text-destructive'}`}>
                {activeZone.hot ? 'Hot Zone' : 'Work On'}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Hover or tap a zone to see the shot data</p>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500" aria-hidden="true" />
          <span>Hot Zone</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-slate-500" aria-hidden="true" />
          <span>Average</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />
          <span>Needs Work</span>
        </div>
      </div>
    </div>
  )
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(59,130,246,0.12) 0%, transparent 60%)',
        }}
        aria-hidden="true"
      />

      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          {/* Left — Text */}
          <div className="flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
              Now in Beta
            </div>

            <h1 className="text-balance text-5xl font-black uppercase leading-none tracking-tight md:text-6xl lg:text-7xl">
              Train Smarter.{' '}
              <span className="text-primary">Shoot Better.</span>
            </h1>

            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
              Turn every basketball workout into measurable progress with shot tracking, heatmaps, and AI performance insights.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={joinHref}
                className="rounded-xl bg-primary px-7 py-3.5 text-base font-bold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_0_24px_rgba(59,130,246,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
              >
                Join the Beta
              </a>
              <a
                href="#how-it-works"
                className="flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-7 py-3.5 text-base font-semibold text-foreground transition-all hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                See How It Works
              </a>
            </div>

            {/* Stat pills */}
            <div className="flex flex-wrap gap-3 pt-2">
              {[
                { label: 'Zones Tracked', value: '14' },
                { label: 'Avg Accuracy Lift', value: '+18%' },
                { label: 'Session Insights', value: 'AI' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 rounded-lg border border-border/60 bg-secondary/40 px-4 py-2"
                >
                  <span className="text-xl font-black text-primary">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Heatmap */}
          <div className="flex justify-center md:justify-end">
            <CourtHeatmap />
          </div>
        </div>
      </div>
    </section>
  )
}
