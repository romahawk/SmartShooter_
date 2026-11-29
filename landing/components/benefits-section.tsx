import { joinHref } from '@/lib/site'

const before = [
  'Guessing your progress after every workout',
  'Random practice with no structure',
  'No data on which zones are hurting your game',
  'Relying on memory to track improvement',
  'Practicing hard without practicing smart',
]

const after = [
  'Clear progress tracked across every session',
  'Structured drills built around your weaknesses',
  "Heatmap data showing every zone's accuracy",
  'Full performance history at a glance',
  'AI-directed sessions that maximize improvement',
]

export function BenefitsSection() {
  return (
    <section id="coaches" className="py-20 md:py-28">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-14 flex flex-col items-center text-center">
          <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            The Difference
          </span>
          <h2 className="text-balance text-4xl font-black uppercase tracking-tight md:text-5xl">
            What changes when you{' '}
            <span className="text-primary">use real data</span>
          </h2>
        </div>

        {/* Before / After grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Before */}
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10">
                <svg className="h-5 w-5 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-lg font-black uppercase tracking-wide text-destructive">
                Before SmartShooter
              </h3>
            </div>
            <ul className="flex flex-col gap-3">
              {before.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-destructive/20">
                    <svg className="h-2.5 w-2.5 text-destructive" fill="currentColor" viewBox="0 0 8 8" aria-hidden="true">
                      <path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-black uppercase tracking-wide text-primary">
                With SmartShooter
              </h3>
            </div>
            <ul className="flex flex-col gap-3">
              {after.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                    <svg className="h-2.5 w-2.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Coach callout */}
        <div className="mt-8 rounded-2xl border border-border/50 bg-secondary/30 p-8">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10">
              <svg className="h-7 w-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold">Built for coaches too</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Track athlete rosters, review individual session data, assign drill targets, and monitor team-wide progress from a single coach dashboard.
              </p>
            </div>
            <a
              href={joinHref}
              className="whitespace-nowrap rounded-xl border border-primary/30 bg-primary/10 px-6 py-3 text-sm font-bold text-primary transition-all hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Request Coach Access
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
