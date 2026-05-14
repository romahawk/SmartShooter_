'use client'

import { Activity, BarChart3, Crosshair, Flame, Target, TrendingUp } from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { type Range } from '@/lib/data'
import { aggregateDashboardStats } from '@/lib/sessions'
import type { ActivityDay as ActivityDayType, DashboardStats, SessionWithRounds, ZoneStats } from '@/lib/types'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { MetricCard } from '@/components/ui/metric-card'

const RANGE_TABS: Range[] = ['Paint', 'Midrange', '3PT']
const TIME_FILTERS = [
  { value: '7d', label: '7D', days: 7 },
  { value: '30d', label: '30D', days: 30 },
  { value: 'all', label: 'All', days: null },
] as const

type TimeFilter = (typeof TIME_FILTERS)[number]['value']

// Badge positions as percentages {left%, top%} relative to the court image
// The court.png image layout (top to bottom):
//   - Half-court arc at very top (~0-7%)
//   - Open court area (~7-30%)
//   - 3PT arc peak (~30%)
//   - Midrange zone (~35-55%)
//   - Free throw line / circle (~48%)
//   - Paint/key rectangle (~48-85%)
//   - Restricted area + basket (~85-95%)
//   - Baseline at bottom (~97%)
// Left-right:
//   - Sideline left edge ~2%, right edge ~98%
//   - 3PT corner lines at ~8% and ~92%
//   - Paint left ~35%, right ~65%
//
// Paint:    all 5 inside the key
// Midrange: between key and 3PT arc; corners near baseline
// 3PT:      just outside arc; corners in sideline-to-3PT pocket
const BADGE_POSITIONS: Record<Range, Record<string, { left: number; top: number }>> = {
  Paint: {
    // All 5 badges inside the key, below the free throw line (55-90% vert)
    'Left Corner':  { left: 38, top: 88 },
    'Right Corner': { left: 62, top: 88 },
    'Left Wing':    { left: 38, top: 74 },
    'Right Wing':   { left: 62, top: 74 },
    'Top Key':      { left: 50, top: 62 },
  },
  Midrange: {
    // Between key and 3PT arc; corners near baseline outside the key
    'Left Corner':  { left: 20, top: 85 },
    'Right Corner': { left: 80, top: 85 },
    'Left Wing':    { left: 24, top: 58 },
    'Right Wing':   { left: 76, top: 58 },
    'Top Key':      { left: 50, top: 42 },
  },
  '3PT': {
    // Just outside 3PT arc; corners in sideline-to-3PT-line pocket
    'Left Corner':  { left: 5, top: 75 },
    'Right Corner': { left: 95, top: 75 },
    'Left Wing':    { left: 12, top: 42 },
    'Right Wing':   { left: 88, top: 42 },
    'Top Key':      { left: 50, top: 25 },
  },
}

// Color based on accuracy: red (low) -> yellow (mid) -> green (high)
function getBadgeColor(accuracy: number): string {
  const a = Math.max(0, Math.min(100, accuracy))
  if (a < 35) return '#c0392b'
  if (a < 45) return '#d4a017'
  if (a < 55) return '#bdb76b'
  if (a < 65) return '#a4b96a'
  return '#7da668'
}

function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function filterSessionsByTime(sessions: SessionWithRounds[], filter: TimeFilter) {
  const selectedFilter = TIME_FILTERS.find((item) => item.value === filter)

  if (!selectedFilter?.days) return sessions

  const cutoff = new Date()
  cutoff.setHours(0, 0, 0, 0)
  cutoff.setDate(cutoff.getDate() - (selectedFilter.days - 1))
  const cutoffKey = toDateKey(cutoff)

  return sessions.filter((session) => session.session_date >= cutoffKey)
}

function CourtHeatmap({ zoneDataByRange }: { zoneDataByRange: DashboardStats['zoneStatsByRange'] }) {
  const [selectedRange, setSelectedRange] = useState<Range>('3PT')

  const zoneData = (zoneDataByRange[selectedRange] ?? []) as ZoneStats[]
  const positions = BADGE_POSITIONS[selectedRange]
  const rangeAttempts = zoneData.reduce((sum, zone) => sum + zone.attempts, 0)

  return (
    <div className="court-surface rounded-card p-4 border">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Court Heatmap
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {rangeAttempts > 0 ? `${rangeAttempts} shots mapped for ${selectedRange}` : `No ${selectedRange} shots yet`}
          </p>
        </div>
        <Crosshair className="size-4 shrink-0 text-analytics" />
      </div>

      {/* Range Filter Tabs */}
      <div className="flex gap-1.5 mb-4">
        {RANGE_TABS.map((range) => (
          <button
            key={range}
            onClick={() => setSelectedRange(range)}
            className={`flex-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              selectedRange === range
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {range}
          </button>
        ))}
      </div>

      {/* Court with image background and badge overlays */}
      <div className="relative w-full rounded-xl bg-secondary/60 p-2 ring-1 ring-border" aria-label={`Court heatmap - ${selectedRange}`}>
        {/* Court image adapts through blend/inversion in CSS theme layers */}
        <img
          src="/courts/court.png"
          alt="Basketball half-court"
          className="court-lines w-full h-auto block opacity-80"
          draggable={false}
        />

        {/* Zone Badges */}
        {zoneData.map((zone) => {
          const pos = positions[zone.zone]
          if (!pos) return null
          const hasAttempts = zone.attempts > 0
          const color = getBadgeColor(zone.accuracy)

          return (
            <div
              key={zone.zone}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
              role="img"
              aria-label={`${zone.zone}: ${zone.accuracy}% on ${zone.makes} of ${zone.attempts}`}
            >
              <div
                className="rounded-lg border px-2.5 py-1 text-center font-mono text-sm font-bold shadow-lg backdrop-blur"
                style={{
                  backgroundColor: hasAttempts ? color : 'rgba(28, 28, 28, 0.86)',
                  borderColor: hasAttempts ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.12)',
                  color: hasAttempts ? 'var(--primary-foreground)' : 'var(--text-disabled)',
                }}
              >
                {hasAttempts ? `${zone.accuracy}%` : '--'}
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend bar */}
      <div className="flex items-center gap-2 mt-3">
        <span className="text-[10px] text-muted-foreground">Low</span>
        <div
          className="flex-1 h-3 rounded-full"
          style={{
            background: 'linear-gradient(to right, #c0392b, #d4a017, #bdb76b, #a4b96a, #7da668)',
          }}
        />
        <span className="text-[10px] text-muted-foreground">High</span>
      </div>

      <div className="mt-4 grid gap-2">
        {zoneData.map((zone) => (
          <div key={zone.zone} className="grid grid-cols-[minmax(0,1fr)_3.5rem_4rem] items-center gap-3 rounded-lg bg-secondary/60 px-3 py-2">
            <span className="truncate text-xs font-semibold text-foreground">{zone.zone}</span>
            <span className="text-center font-mono text-xs text-muted-foreground">{zone.makes}/{zone.attempts}</span>
            <span className="text-right font-mono text-sm font-bold text-primary">{zone.attempts > 0 ? `${zone.accuracy}%` : '--'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="text-sm font-bold font-mono text-primary">{payload[0].value}%</p>
    </div>
  )
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

function getCellColor(shots: number): string {
  if (shots === 0) return '#1c1c1c'
  if (shots <= 30) return '#7c2d12'   // very light session
  if (shots <= 60) return '#c2410c'   // moderate
  if (shots <= 90) return '#e8691c'   // solid
  return '#fb923c'                     // heavy session
}

function ActivityCalendar({ activityCalendar }: { activityCalendar: ActivityDayType[] }) {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; shots: number; x: number; y: number } | null>(null)

  const { weeks, monthMarkers } = useMemo(() => {
    const data = activityCalendar
    if (data.length === 0) return { weeks: [], monthMarkers: [] }

    // Figure out what day of the week the first entry falls on (0=Sun, 1=Mon, ..., 6=Sat)
    const firstDate = new Date(data[0].date + 'T00:00:00')
    const startDow = firstDate.getDay()

    // Build a padded array so the first column lines up correctly
    const padded: (typeof data[number] | null)[] = []
    for (let i = 0; i < startDow; i++) padded.push(null)
    for (const d of data) padded.push(d)

    // Split into weeks (columns of 7)
    const wks: (typeof padded)[] = []
    for (let i = 0; i < padded.length; i += 7) {
      wks.push(padded.slice(i, i + 7))
    }

    // Month markers: find first week index where a new month starts
    const markers: { label: string; weekIdx: number }[] = []
    let prevMonth = -1
    wks.forEach((week, wi) => {
      for (const cell of week) {
        if (cell) {
          const m = new Date(cell.date + 'T00:00:00').getMonth()
          if (m !== prevMonth) {
            markers.push({ label: MONTH_LABELS[m], weekIdx: wi })
            prevMonth = m
          }
          break
        }
      }
    })

    return { weeks: wks, monthMarkers: markers }
  }, [activityCalendar])

  const cellSize = 11
  const cellGap = 2
  const labelWidth = 28
  const headerHeight = 16

  const totalWidth = labelWidth + weeks.length * (cellSize + cellGap)
  const totalHeight = headerHeight + 7 * (cellSize + cellGap)

  const totalSessions = activityCalendar.filter((d) => d.shots > 0).length

  return (
    <div className="premium-card rounded-card p-4 border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Training Activity
        </h3>
        <span className="text-[10px] text-muted-foreground font-mono">
          {totalSessions} sessions in {activityCalendar.length} days
        </span>
      </div>

      <div className="overflow-x-auto -mx-1 px-1 relative">
        <svg
          width={totalWidth}
          height={totalHeight}
          className="block"
          aria-label="Training activity calendar"
        >
          {/* Month labels */}
          {monthMarkers.map((m, i) => (
            <text
              key={i}
              x={labelWidth + m.weekIdx * (cellSize + cellGap)}
              y={10}
              fill="var(--text-disabled)"
              fontSize={9}
              fontFamily="sans-serif"
            >
              {m.label}
            </text>
          ))}

          {/* Day labels */}
          {DAY_LABELS.map((label, di) => (
            label ? (
              <text
                key={di}
                x={0}
                y={headerHeight + di * (cellSize + cellGap) + cellSize - 1}
                fill="#525252"
                fontSize={8}
                fontFamily="sans-serif"
              >
                {label}
              </text>
            ) : null
          ))}

          {/* Grid cells */}
          {weeks.map((week, wi) =>
            week.map((cell, di) => {
              if (!cell) return null
              const x = labelWidth + wi * (cellSize + cellGap)
              const y = headerHeight + di * (cellSize + cellGap)
              return (
                <rect
                  key={`${wi}-${di}`}
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  rx={2}
                  fill={getCellColor(cell.shots)}
                  className="transition-opacity cursor-pointer"
                  onMouseEnter={(e) => {
                    const rect = (e.target as SVGRectElement).getBoundingClientRect()
                    setHoveredDay({ date: cell.date, shots: cell.shots, x: rect.left, y: rect.top })
                  }}
                  onMouseLeave={() => setHoveredDay(null)}
                />
              )
            })
          )}
        </svg>

        {/* Tooltip */}
        {hoveredDay && (
          <div
            className="fixed z-50 bg-card border border-border rounded-lg px-3 py-2 shadow-xl pointer-events-none"
            style={{ left: hoveredDay.x - 40, top: hoveredDay.y - 48 }}
          >
            <p className="text-[10px] text-muted-foreground">
              {new Date(hoveredDay.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <p className="text-xs font-bold font-mono text-foreground">
              {hoveredDay.shots > 0 ? `${hoveredDay.shots} shots` : 'Rest day'}
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3">
        <span className="text-[9px] text-muted-foreground mr-1">Less</span>
        {[0, 30, 60, 90, 120].map((v) => (
          <div
            key={v}
            className="w-[10px] h-[10px] rounded-sm"
            style={{ backgroundColor: getCellColor(v) }}
          />
        ))}
        <span className="text-[9px] text-muted-foreground ml-1">More</span>
      </div>
    </div>
  )
}

function InsightCards({ stats }: { stats: DashboardStats }) {
  const bestZone = stats.bestZone ?? 'No data'
  const weakestZone = stats.weakestZone ?? 'No data'
  const volumeTone = stats.totalShotsAttempted >= stats.weeklyShotGoal ? 'Goal pace' : `${stats.weeklyProgress}% of weekly goal`

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="premium-card premium-card-hover rounded-card border p-4">
        <div className="mb-2 flex items-center gap-2 text-success">
          <Target className="size-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Hot Zone</span>
        </div>
        <p className="text-sm font-bold text-foreground">{bestZone}</p>
        <p className="mt-1 text-xs text-muted-foreground">Lean into what is working.</p>
      </div>
      <div className="premium-card premium-card-hover rounded-card border p-4">
        <div className="mb-2 flex items-center gap-2 text-warning">
          <Crosshair className="size-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Focus Zone</span>
        </div>
        <p className="text-sm font-bold text-foreground">{weakestZone}</p>
        <p className="mt-1 text-xs text-muted-foreground">Good next target for reps.</p>
      </div>
      <div className="premium-card premium-card-hover rounded-card border p-4">
        <div className="mb-2 flex items-center gap-2 text-primary">
          <Flame className="size-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Volume</span>
        </div>
        <p className="text-sm font-bold text-foreground">{volumeTone}</p>
        <p className="mt-1 text-xs text-muted-foreground">{stats.totalSessions} sessions in this view.</p>
      </div>
    </div>
  )
}

export function Analytics({
  stats,
  sessions,
  hasSessions,
}: {
  stats: DashboardStats
  sessions: SessionWithRounds[]
  hasSessions: boolean
}) {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d')
  const filteredSessions = useMemo(() => filterSessionsByTime(sessions, timeFilter), [sessions, timeFilter])
  const filteredStats = useMemo(
    () => aggregateDashboardStats(filteredSessions, stats.weeklyShotGoal),
    [filteredSessions, stats.weeklyShotGoal],
  )
  const hasFilteredSessions = filteredSessions.length > 0
  const maxRangeAttempts = Math.max(1, ...filteredStats.rangeStats.map((s) => s.attempts))

  return (
    <div className="flex flex-col pb-20">
      {/* Header */}
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">Progress</h1>
        </div>
        <p className="text-xs text-muted-foreground">Heatmap, trends, and shooting feedback</p>
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-card bg-secondary p-1">
          {TIME_FILTERS.map((filter) => (
            <Button
              key={filter.value}
              type="button"
              size="sm"
              variant={timeFilter === filter.value ? 'default' : 'ghost'}
              className="h-9"
              onClick={() => setTimeFilter(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Hero KPIs */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-5 md:grid-cols-4">
        <MetricCard label="Accuracy" value={filteredStats.overallAccuracy} unit="%" tone="primary" icon={<TrendingUp className="size-4" />} />
        <MetricCard label="Shots" value={filteredStats.totalShotsAttempted} tone="analytics" icon={<BarChart3 className="size-4" />} />
        <MetricCard label="Sessions" value={filteredStats.totalSessions} icon={<Activity className="size-4" />} />
        <MetricCard label="Streak" value={filteredStats.currentStreak} helper="training days" icon={<Flame className="size-4" />} />
      </div>

      {!hasSessions && (
        <div className="px-5 mb-5">
          <EmptyState
            icon={<BarChart3 className="size-5" />}
            title="Log your first session to unlock analytics."
            description="Accuracy trends, heatmaps, volume, and zone insights will appear after you save training data."
          />
        </div>
      )}

      {hasSessions && !hasFilteredSessions && (
        <div className="px-5 mb-5">
          <EmptyState
            icon={<Activity className="size-5" />}
            title="No sessions in this range."
            description="Switch to all time or log a new session to see fresh performance feedback."
          />
        </div>
      )}

      {hasFilteredSessions && (
        <div className="px-5 mb-5">
          <InsightCards stats={filteredStats} />
        </div>
      )}

      {/* Zone Heatmap */}
      <div className="px-5 mb-5">
        <CourtHeatmap zoneDataByRange={filteredStats.zoneStatsByRange} />
      </div>

      {/* Activity Calendar */}
      <div className="px-5 mb-5">
        <ActivityCalendar activityCalendar={filteredStats.activityCalendar} />
      </div>

      {/* Trend Chart */}
      <div className="px-5 mb-5">
        <div className="premium-card rounded-card p-4 border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Accuracy Trend
            </h3>
            <div className="flex items-center gap-1 text-primary">
              <TrendingUp className="w-3 h-3" />
              <span className="text-[10px] font-medium">{filteredStats.lastSessionAccuracy}% last</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={filteredStats.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis
                dataKey="week"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-disabled)', fontSize: 10 }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-disabled)', fontSize: 10 }}
                width={30}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#e8691c"
                strokeWidth={2}
                dot={{ fill: '#e8691c', r: 3, strokeWidth: 0 }}
                activeDot={{ fill: 'var(--primary)', r: 5, strokeWidth: 2, stroke: 'var(--background)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance by Range */}
      <div className="px-5 mb-5">
        <div className="premium-card rounded-card p-4 border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            By Range
          </h3>
          <div className="flex flex-col gap-3">
            {filteredStats.rangeStats.map((r) => {
              const barWidth = (r.attempts / maxRangeAttempts) * 100
              return (
                <div key={r.range} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-secondary-foreground">{r.range}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {r.makes}/{r.attempts}
                      </span>
                      <span className="text-sm font-bold font-mono text-primary">{r.accuracy}%</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor:
                          r.accuracy >= 55 ? '#e8691c' : r.accuracy >= 40 ? '#f59e0b' : '#c2410c',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Performance by Training Type */}
      <div className="px-5 mb-5">
        <div className="premium-card rounded-card p-4 border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            By Training Type
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={filteredStats.trainingTypeStats} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-disabled)', fontSize: 10 }}
              />
              <YAxis
                dataKey="type"
                type="category"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a3a3a3', fontSize: 10 }}
                width={85}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl">
                      <p className="text-sm font-bold font-mono text-primary">{payload[0].value}%</p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="accuracy" fill="#e8691c" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Volume */}
      <div className="px-5 mb-5">
        <div className="premium-card rounded-card p-4 border">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Daily Volume
          </h3>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={filteredStats.weeklyTrend}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-disabled)', fontSize: 10 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl">
                      <p className="text-[10px] text-muted-foreground uppercase">{label}</p>
                      <p className="text-sm font-bold font-mono text-foreground">{payload[0].value} shots</p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="shots" fill="#e8691c" opacity={0.6} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
