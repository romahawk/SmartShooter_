import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1d8cf8',
        }}
      >
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: 55,
            border: '12px solid #fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 6, background: '#fff' }} />
        </div>
      </div>
    ),
    size,
  )
}
