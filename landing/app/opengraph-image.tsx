import { ImageResponse } from 'next/og'
import { siteDescription } from '@/lib/site'

export const alt = 'SmartShooter — Train Smarter. Shoot Better.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Placeholder social card generated at build time. Replace with a designed
// image (real product shot) before launch.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, #10284a 0%, #0a0a0a 70%)',
          color: '#f5f5f5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: '#1d8cf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 20, border: '5px solid #fff' }} />
          </div>
          SmartShooter
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 48, fontSize: 92, fontWeight: 900, lineHeight: 1 }}>
          <span>TRAIN SMARTER.</span>
          <span style={{ color: '#1d8cf8' }}>SHOOT BETTER.</span>
        </div>
        <div style={{ marginTop: 36, fontSize: 32, color: '#a3a3a3', maxWidth: 900 }}>{siteDescription}</div>
      </div>
    ),
    size,
  )
}
