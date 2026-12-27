import type { Metadata, Viewport } from 'next'
import { Host_Grotesk, JetBrains_Mono, Noto_Sans_Devanagari } from 'next/font/google'
import { Ask } from '@/components/Ask'
import { DESCRIPTION, SITE_URL } from '@/lib/site'
import { BAR, REMEMBER } from '@/lib/theme'
import './globals.css'

const sans = Host_Grotesk({ subsets: ['latin'], variable: '--sans' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--mono', preload: false })
const hindi = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--hindi', preload: false })

const title = 'Nirakar Jena, full-stack and AI developer'
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | Nirakar Jena' },
  description: DESCRIPTION,
  openGraph: { type: 'website', siteName: 'Nirakar Jena', title, description: DESCRIPTION },
  twitter: { card: 'summary_large_image' },
  verification: { google: 'gyM_PMpsCzStN4G09BkhAZ5c8C97zJilEECzvCusHS4' },
}
export const viewport: Viewport = { themeColor: BAR.dark }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} ${hindi.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: REMEMBER }} />
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Ask />
      </body>
    </html>
  )
}
