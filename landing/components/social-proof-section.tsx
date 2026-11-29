const partners = [
  'Elite Hoops Academy',
  'NextGen Basketball',
  'Pro Skill Training',
  'Court Vision Sports',
  'Apex Athletics',
  'Rise Performance Lab',
]

const stats = [
  { value: '2,400+', label: 'Beta Athletes' },
  { value: '180K+', label: 'Shots Logged' },
  { value: '94%', label: 'Coach Approval' },
  { value: '4.9 / 5', label: 'Athlete Rating' },
]

export function SocialProofSection() {
  return (
    <section className="border-y border-border/50 bg-secondary/20 py-16">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Headline */}
        <p className="mb-10 text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Built for serious athletes and coaches who want real performance data
        </p>

        {/* Stats row */}
        <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <span className="text-4xl font-black tracking-tight text-foreground">
                {stat.value}
              </span>
              <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="mx-auto mb-10 h-px w-full max-w-2xl bg-border/50" />

        {/* Partner logos */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {partners.map((partner) => (
            <span
              key={partner}
              className="text-sm font-semibold uppercase tracking-widest text-muted-foreground/50 transition-colors hover:text-muted-foreground"
            >
              {partner}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
