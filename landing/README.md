# SmartShooter landing page

Marketing site for SmartShooter. Standalone Next.js app, separate from the tracker app at the repo root.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm build
```

## Environment

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this site. Used for canonical, Open Graph, robots and sitemap URLs. Set it in production. |
| `NEXT_PUBLIC_APP_URL` | URL of the tracker app. When set, the navbar shows a "Sign In" link to `<APP_URL>/login`. |

## Deploy

Deploy as its own Vercel project with **Root Directory = `landing`**.

## Waitlist

All "Join the Beta" / "Request Coach Access" CTAs point to `#join` (the CTA section, `components/cta-section.tsx`). The waitlist form goes there.
