const features = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    title: 'Smart Session Logging',
    description:
      'Track drills, rounds, shots, and accuracy in seconds. Log by court zone, drill type, or custom routine.',
    badge: 'Core',
    highlight: false,
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
    title: 'Shot Heatmaps',
    description:
      'Visualize your strongest and weakest court zones with color-coded heatmaps. See exactly where you score — and where you struggle.',
    badge: 'Visual',
    highlight: true,
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Performance Analytics',
    description:
      "Track accuracy trends, volume, and progress over time. Drill down by session, week, or drill type to see what's improving.",
    badge: 'Analytics',
    highlight: false,
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'AI Training Insights',
    description:
      'Get AI-generated recommendations on what to practice next based on your weak zones, trends, and session history.',
    badge: 'AI',
    highlight: true,
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-28">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-14 flex flex-col items-center text-center">
          <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            Platform Features
          </span>
          <h2 className="text-balance text-4xl font-black uppercase tracking-tight md:text-5xl">
            Everything you need to{' '}
            <span className="text-primary">outperform</span>
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
            SmartShooter gives you the same level of analytics that pro organizations use — designed for the serious individual athlete.
          </p>
        </div>

        {/* Feature grid — bento layout */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border p-6 transition-all hover:border-primary/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.08)] ${
                feature.highlight
                  ? 'border-primary/20 bg-primary/5'
                  : 'border-border bg-secondary/30'
              }`}
            >
              {/* Badge */}
              <span
                className={`self-start rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                  feature.highlight
                    ? 'bg-primary/20 text-primary'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {feature.badge}
              </span>

              {/* Icon */}
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                  feature.highlight
                    ? 'border-primary/30 bg-primary/15 text-primary'
                    : 'border-border bg-secondary text-muted-foreground group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary'
                } transition-all`}
              >
                {feature.icon}
              </div>

              {/* Text */}
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold tracking-tight">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>

              {/* Glow accent for highlighted cards */}
              {feature.highlight && (
                <div
                  className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
