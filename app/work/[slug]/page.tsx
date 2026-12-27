import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AppWindow } from '@/components/apps'
import { Contact, Header } from '@/components/chrome'
import { Deck } from '@/components/Deck'
import { Out } from '@/components/Out'
import { Signals } from '@/components/Signals'
import { TakeApart } from '@/components/TakeApart'
import { Trace } from '@/components/Trace'
import { assembly, cases, shots } from '@/lib/site'
import { traces } from '@/lib/traces'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => cases.map(p => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = cases.find(x => x.slug === slug)
  if (!p) return {}
  return { title: p.fullName, description: p.summary, alternates: { canonical: `/work/${slug}` }, openGraph: { title: p.headline, description: p.summary } }
}

const Part = ({ title, text }: { title: string; text: string[] }) => (
  <section className="part"><h2>{title}</h2><div>{text.map(t => <p key={t}>{t}</p>)}</div></section>
)

type Shot = NonNullable<(typeof shots)[string]>[number]
const Picture = ({ shot }: { shot: Shot }) => (
  <Image className="shot" src={`/shots/${shot.file}.webp`} width={2560} height={1600} quality={90} sizes="(max-width: 1200px) 100vw, 1152px" alt={shot.alt} />
)
export default async function CaseStudy({ params }: Props) {
  const { slug } = await params
  const i = cases.findIndex(x => x.slug === slug)
  if (i < 0) notFound()
  const p = cases[i]
  const demo = 'demoNote' in p
  const built = assembly[slug]
  const pictures = shots[slug] ?? []
  const next = cases[(i + 1) % cases.length]
  return (
    <>
      <div className="lit">
        <Header />
        <section id="main" className={`wrap-in case-top${demo ? '' : ' solo'}`}>
          <div>
            <h1>{p.headline}</h1>
            <p>{p.intro}</p>
            {p.links.length > 0 && <div className="row">{p.links.map((l, n) => <Out key={l.href} className={n ? 'btn alt' : 'btn'} href={l.href}>{l.label}</Out>)}</div>}
          </div>
          {demo && <div>
            <section className="win still" aria-label={`${p.name} demo`}><div className="win-in"><AppWindow slug={p.slug} /></div></section>
            <p className="demo-note">{p.demoNote}</p>
          </div>}
        </section>
      </div>
      <dl className="band facts"><div className="wrap-in">{p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</div></dl>
      <main className="wrap-in case">
        {pictures.length > 1
          ? <Deck name={p.name} notes={pictures.map(s => s.note)}>{pictures.map(s => <Picture key={s.file} shot={s} />)}</Deck>
          : pictures.map(s => <figure key={s.file}><Picture shot={s} /><figcaption>{s.note}</figcaption></figure>)}
        {slug === 'rika' && <Signals />}
        <Part title="The problem" text={p.problem} />
        <Part title="What I did" text={p.role} />
        <section>
          <h2>How it works</h2>
          {demo
            ? <Trace {...traces[p.slug]} steps={p.steps} />
            : <ol className="steps">{p.steps.map(([title, text]) => <li key={title} className="reached"><strong>{title}</strong><span>{text}</span></li>)}</ol>}
        </section>
        {built && <section className="assembly">
          <h2>How it fits together</h2>
          <figure><TakeApart><Picture shot={built.shot} /></TakeApart><figcaption>{built.shot.note}</figcaption></figure>
          <ol>{built.parts.map(([name, text]) => <li key={name}><strong>{name}</strong><span>{text}</span></li>)}</ol>
        </section>}
        <Part title="The decision that shaped it" text={p.decision} />
        <Part title="Where it stands" text={p.status} />
        <nav className="next" aria-label="More projects">
          <Link href={`/work/${next.slug}`}>Next: {next.fullName}</Link>
          <Link href="/#work">Back to all work</Link>
        </nav>
      </main>
      <Contact />
    </>
  )
}
