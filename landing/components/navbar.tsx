import { Button } from '@/components/ui/button'
import { LogoMark } from '@/components/logo-mark'
import { appUrl, joinHref } from '@/lib/site'
import Link from 'next/link'

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#demo', label: 'Product' },
  { href: '#coaches', label: 'For Coaches' },
]

export function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav
        aria-label="Main"
        className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4"
      >
        <Link href="/" className="flex items-center space-x-2" aria-label="SmartShooter home">
          <LogoMark />
          <span className="text-xl font-bold tracking-tight">SmartShooter</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {appUrl && (
            <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
              <a href={`${appUrl}/login`}>Sign In</a>
            </Button>
          )}
          <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
            <a href={joinHref}>Join the Beta</a>
          </Button>
        </div>
      </nav>
    </header>
  )
}
