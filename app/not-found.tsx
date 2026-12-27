import Link from 'next/link'
import { Header } from '@/components/chrome'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="lit full">
      <Header />
      <main id="main" className="wrap-in hero">
        <h1>This page isn’t here.</h1>
        <p>The link may be old or mistyped.</p>
        <Link className="btn" href="/">Go to the projects</Link>
      </main>
    </div>
  )
}
