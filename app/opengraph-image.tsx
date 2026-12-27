import { ImageResponse } from 'next/og'

export const alt = 'Nirakar Jena. Full-stack and AI software, open and running.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#ebe9e4', background: 'linear-gradient(160deg, #0b0c0e 30%, #33383d 100%)' }}>
      <div style={{ fontSize: 36, color: '#b4c4ca' }}>Nirakar Jena</div>
      <div style={{ fontSize: 92, lineHeight: 1.02, letterSpacing: -3, maxWidth: 980 }}>Full-stack and AI software, open and running.</div>
      <div style={{ fontSize: 30, color: '#a3a5a8' }}>RepoScope, Translations, Rika, CyberFeed, PanelPath, LogLens</div>
    </div>,
    size,
  )
}
