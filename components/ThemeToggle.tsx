'use client'
import { BAR } from '@/lib/theme'

/** Switches between dark and light, and remembers the choice. CSS shows the icon and name that fit the current theme. */
export function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light'
    const apply = () => {
      root.dataset.theme = theme
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', BAR[theme])
      try { localStorage.setItem('theme', theme) } catch { /* private windows can refuse storage */ }
    }
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply)
    else apply()
  }
  return (
    <button type="button" className="theme" onClick={flip}>
      <span className="to-light"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7" /></svg><span className="sr">Switch to light mode</span></span>
      <span className="to-dark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z" /></svg><span className="sr">Switch to dark mode</span></span>
    </button>
  )
}
