import { LogoMark } from '@/components/logo-mark'
import { joinHref } from '@/lib/site'

// Only links with a real destination. Add Privacy / Terms / Imprint and social
// profiles here once those pages and accounts exist (needed before collecting
// waitlist emails).
const links = [
  {
    heading: 'Product',
    items: [
      { label: 'Features', href: '#features' },
      { label: 'Product Tour', href: '#demo' },
      { label: 'How It Works', href: '#how-it-works' },
    ],
  },
  {
    heading: 'Get Started',
    items: [
      { label: 'Join the Beta', href: joinHref },
      { label: 'For Coaches', href: '#coaches' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-secondary/10 pb-10 pt-16">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand */}
          <div className="flex flex-col gap-4 md:col-span-2">
            <div className="flex items-center gap-2">
              <LogoMark />
              <span className="text-lg font-bold tracking-tight">SmartShooter</span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Basketball shooting practice intelligence for serious athletes and coaches.
            </p>
          </div>

          {/* Link columns */}
          {links.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="flex flex-col gap-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {col.heading}
              </h2>
              <ul className="flex flex-col gap-2">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 md:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} SmartShooter. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Turn every workout into measurable improvement.
          </p>
        </div>
      </div>
    </footer>
  )
}
