import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Contact, Header } from '@/components/chrome'
import { Out } from '@/components/Out'
import { Stage } from '@/components/Stage'
import { cases, DESCRIPTION, EMAIL, GITHUB, journey, LINKEDIN, more, shots, SITE_URL, skills } from '@/lib/site'

export const metadata: Metadata = { alternates: { canonical: '/' } }

// Google takes the site's name in search results from this.
const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Nirakar Jena', alternateName: 'Nirakar', url: `${SITE_URL}/` }
const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: 'Nirakar Jena', url: SITE_URL, email: EMAIL,
  description: DESCRIPTION, jobTitle: 'Software Engineer', sameAs: [GITHUB, LINKEDIN],
}

function Shot({ slug }: { slug: string }) {
  const shot = shots[slug]?.[0]
  return shot && <Image className="shot" src={`/shots/${shot.file}.webp`} width={2560} height={1600} quality={90} sizes="(max-width: 800px) 100vw, 640px" alt={shot.alt} />
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([site, person]) }} />
      <div className="lit">
        <Header />
        <section id="main" className="wrap-in hero">
          <h1><span className="keep">Full-stack</span> and AI software, open and running.</h1>
          <p>I’m Nirakar, a software engineer. These are my projects. Open one and try it.</p>
        </section>
        <Stage />
      </div>
      <main>
        <section id="work" className="wrap-in block">
          <h2>The projects</h2>
          <ul className="rows">
            {cases.map(p => (
              <li key={p.slug}>
                <Shot slug={p.slug} />
                <div><h3>{p.fullName}</h3><p className="label">{p.label}</p><p>{p.summary}</p><p className="stack">{p.stack}</p></div>
                <div className="links">
                  <Link href={`/work/${p.slug}`} aria-label={`Read the ${p.name} case study`}>Read the case study</Link>
                  {'demoNote' in p && <a href={`#app-${p.slug}`} aria-label={`Open the ${p.name} app`}>Open the app</a>}
                  {p.links.map(l => <Out key={l.href} href={l.href} label={`${l.label}: ${p.name}`}>{l.label}</Out>)}
                </div>
              </li>
            ))}
          </ul>
          <h2 id="more" className="sub">Also built</h2>
          <ul className="rows">
            {more.map(p => (
              <li key={p.name}>
                <Shot slug={p.slug} />
                <div><h3>{p.name}</h3><p>{p.text}</p><p className="stack">{p.stack}</p></div>
                <div className="links"><Out href={p.link.href} label={`${p.link.label}: ${p.name}`}>{p.link.label}</Out></div>
              </li>
            ))}
          </ul>
        </section>

        <section id="about" className="wrap-in block split">
          <div>
            <h2>About me</h2>
            <p>I’m a software engineer. The projects here are what I’ve built outside my day job: some for clients, some because I wanted them to exist.</p>
            <p>My degree is in AI and data science, and I like the part where a model has to become a tool someone can rely on. Lately I’ve been learning electronics too, which is how Rika ended up on my desk.</p>
          </div>
          <dl className="skills">
            {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </section>

        <section id="journey" className="wrap-in block after">
          <h2>How I learned to build software</h2>
          <ol className="years">
            {journey.map(({ year, title, text, items }) => (
              <li key={year}>
                <div className="chapter">
                  <p className="when">{year}</p>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
                <ol>
                  {items.map(({ month, name, text, learned, link }) => (
                    <li key={name}>
                      <p className="when">{month}</p>
                      <h4>{name}</h4>
                      <p>{text}</p>
                      <p className="learned"><b>What I learned</b> {learned}</p>
                      {link && (link.href.startsWith('/') ? <Link href={link.href} aria-label={`${link.label}: ${name}`}>{link.label}</Link> : <Out href={link.href} label={`${link.label}: ${name}`}>{link.label}</Out>)}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>

        <section id="experience" className="band">
          <div className="wrap-in split">
            <div>
              <h2>Experience</h2>
              <h3>Software Engineer, Iraje Software</h3>
              <p className="when">July 2025 to present</p>
              <p>Full-stack applications with React, .NET, RabbitMQ and IIS.</p>
              <h3>Freelance full-stack developer</h3>
              <p className="when">2023 to present</p>
              <p>ChessSaga and CreatorSaga, from first design to launch and upkeep.</p>
              <h3>B.E. in AI and Data Science</h3>
              <p className="when">2021 to 2025</p>
              <p>Datta Meghe College of Engineering, University of Mumbai.</p>
            </div>
            <div>
              <h2>Hackathons</h2>
              <h3>Finalist, Smart India Hackathon 2024</h3>
              <h3>Runner-up, Logithon 2024</h3>
              <p>Warehouse management API, at a national-level hackathon.</p>
              <h3>Top 5, Codethon 2023</h3>
              <p>Social collaboration platform.</p>
            </div>
          </div>
        </section>
      </main>
      <Contact />
    </>
  )
}
