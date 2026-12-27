import Link from 'next/link'
import { EMAIL, GITHUB, LINKEDIN, PHONE } from '@/lib/site'
import { Ask } from './Ask'
import { CopyEmail } from './CopyEmail'
import { Out } from './Out'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="wrap-in top">
      <Link href="/" className="name">Nirakar Jena</Link>
      <nav aria-label="Main">
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/#experience">Experience</Link>
        <Out href={GITHUB}>GitHub</Out>
        <Link href="/#contact">Contact</Link>
      </nav>
      <div className="top-end"><ThemeToggle /><Ask /></div>
    </header>
  )
}

export function Contact() {
  return (
    <footer id="contact" className="contact">
      <div className="wrap-in">
        <h2>There’s more on GitHub</h2>
        <p>Code, experiments and works in progress. If you have a question about any of it, write to me.</p>
        <div className="reach">
          <a className="mail" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}`}>{EMAIL}</a>
          <a className="mail" href={`tel:${PHONE.replaceAll(' ', '')}`} aria-label={`Call ${PHONE}`}>{PHONE}</a>
        </div>
        <div className="row">
          <Out className="btn" href={GITHUB}>Open GitHub</Out>
          <CopyEmail />
          <Out className="btn alt" href={LINKEDIN}>LinkedIn</Out>
        </div>
      </div>
    </footer>
  )
}
