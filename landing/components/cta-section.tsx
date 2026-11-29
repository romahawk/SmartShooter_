import { joinHref } from '@/lib/site'

export function CTASection() {
  return (
    <section id="join" className="relative overflow-hidden border-t border-border/50 py-24 md:py-32">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 100%, rgba(59,130,246,0.1) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="container relative mx-auto max-w-3xl px-4 text-center">
        <span className="mb-4 inline-block text-xs font-semibold uppercase tracking-widest text-primary">
          Beta Access Open
        </span>
        <h2 className="text-balance text-4xl font-black uppercase leading-none tracking-tight md:text-6xl">
          Start training with{' '}
          <span className="text-primary">real performance data.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
          Join hundreds of serious athletes already using SmartShooter to identify weak zones, track progress, and level up their shooting game.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {/* TODO(waitlist): replace both buttons with the waitlist form (email + player/coach + age group). */}
          <a
            href={joinHref}
            className="w-full rounded-xl bg-primary px-8 py-4 text-base font-black uppercase tracking-wide text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_0_32px_rgba(59,130,246,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 sm:w-auto"
          >
            Join the Beta — Free
          </a>
          <a
            href={joinHref}
            className="w-full rounded-xl border border-border bg-secondary/50 px-8 py-4 text-base font-semibold text-foreground transition-all hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 sm:w-auto"
          >
            Request Coach Access
          </a>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          No credit card required &bull; Limited beta spots available
        </p>
      </div>
    </section>
  )
}
