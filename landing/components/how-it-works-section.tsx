const steps = [
  {
    number: '01',
    title: 'Log your shooting session',
    description:
      'Open SmartShooter before your workout. Log each drill by zone, round, and shot result in real time — or enter data after your session.',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Analyze your performance',
    description:
      'SmartShooter instantly processes your session data into heatmaps, accuracy charts, and zone-by-zone breakdowns. No setup required.',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Improve with AI insights',
    description:
      'Your AI coach reviews your patterns and sends prioritized recommendations — so every next session targets the areas that matter most.',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-y border-border/50 bg-secondary/10 py-20 md:py-28">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-16 flex flex-col items-center text-center">
          <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            How It Works
          </span>
          <h2 className="text-balance text-4xl font-black uppercase tracking-tight md:text-5xl">
            Three steps to{' '}
            <span className="text-primary">data-driven</span> improvement
          </h2>
        </div>

        {/* Steps */}
        <div className="relative grid gap-8 md:grid-cols-3">
          {/* Connector line */}
          <div className="absolute top-8 left-1/6 right-1/6 hidden h-px bg-border/50 md:block" aria-hidden="true" />

          {steps.map((step, i) => (
            <div key={step.number} className="flex flex-col items-center gap-5 text-center">
              {/* Step icon */}
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
                {step.icon}
                <span aria-hidden="true" className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
                  {i + 1}
                </span>
              </div>

              {/* Big number background */}
              <div className="flex flex-col gap-2">
                <span className="text-7xl font-black leading-none tracking-tighter text-border/30 select-none" aria-hidden="true">
                  {step.number}
                </span>
                <h3 className="-mt-4 text-xl font-bold tracking-tight">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
