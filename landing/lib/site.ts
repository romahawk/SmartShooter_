// Central place for URLs the landing page depends on.
// Set these per environment (e.g. in Vercel project settings).

/** Public URL of this landing page, used for canonical/OG/sitemap URLs. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

/** URL of the SmartShooter tracker app. When unset, "Sign in" links are hidden. */
export const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || null

export const siteName = 'SmartShooter'
export const siteTitle = 'SmartShooter — Train Smarter. Shoot Better.'
export const siteDescription =
  'Turn every basketball workout into measurable progress with shot tracking, heatmaps, and AI performance insights.'

/** In-page anchor that every primary CTA points to until the waitlist form exists. */
export const joinHref = '#join'
