// The keyword half of RepoScope's search (BM25, k1 = 1.5, b = 0.75), run over this portfolio.
type Doc = { src: string; text: string; tags: string; href: string }

const DOCS: Doc[] = [
  { src: 'chesssaga/verify-payment.js', text: 'Payments are checked on the server with Razorpay signatures before a purchase is saved.', tags: 'payment pay checkout money secure security client react freelance node', href: '/work/chesssaga' },
  { src: 'chesssaga/site', text: 'Client website in React with a CMS, so the coaching team can publish news and blogs.', tags: 'react frontend cms sanity client freelance chess website tailwind', href: '/work/chesssaga' },
  { src: 'chesssaga/lessons', text: 'Video lessons that stop for a chess puzzle. The student’s move decides which part plays next.', tags: 'lms learning platform education course video student react supabase interactive', href: '/work/chesssaga' },
  { src: 'reposcope/retrieval.py', text: 'Finds the most relevant code using BM25 ranking, with optional search by meaning.', tags: 'ai llm python search machine learning rag embeddings', href: '/work/reposcope' },
  { src: 'reposcope/answer.py', text: 'Sends the best matches to an AI model, which writes an answer with sources.', tags: 'ai llm claude gemini openai python rag', href: '/work/reposcope' },
  { src: 'translations/api', text: 'A .NET and C# API that serves app text in many languages, with caching and API keys.', tags: 'c# dotnet .net backend api mysql sql database jwt language security', href: '/work/translations' },
  { src: 'panelpath/api', text: 'Express and PostgreSQL REST API with shared TypeScript types and automated tests.', tags: 'backend database sql node testing typescript', href: '/work/panelpath' },
  { src: 'panelpath/web', text: 'React 19 front end with reading paths, recommendations and progress tracking.', tags: 'react frontend typescript tailwind marvel comics superheroes', href: '/work/panelpath' },
  { src: 'timeguard/dst', text: 'A Go command-line tool that converts time zones and warns about clock changes.', tags: 'go golang cli time timezone dst open source tool', href: '/work/timeguard' },
  { src: 'rika/firmware', text: 'MicroPython firmware for a desk companion on a Raspberry Pi Pico W.', tags: 'electronics hardware gadget embedded iot python bluetooth', href: '/work/rika' },
  { src: 'rika/enclosure', text: 'A device case designed in OpenSCAD for 3D printing and laser cutting.', tags: 'electronics hardware 3d design', href: '/work/rika' },
  { src: 'flixio/recommend', text: 'Recommends films by comparing their descriptions with TF-IDF and cosine similarity.', tags: 'ai machine learning ml recommendation recommender movie python django scikit-learn nlp', href: '/work/flixio' },
  { src: 'loglens/tui', text: 'A terminal app for browsing and filtering Linux system logs, published on the AUR.', tags: 'linux arch cli python tool log logs files textual package open source', href: '/work/loglens' },
  { src: 'cyberfeed/analyser', text: 'Matches cyber incidents to known attack techniques.', tags: 'security cyber threat crawler scraping django flask python', href: '/work/cyberfeed' },
  { src: 'experience/engineer', text: 'Full-stack applications at work with React, .NET and RabbitMQ.', tags: 'job professional experience c# dotnet', href: '/#experience' },
  { src: 'about/education', text: 'B.E. in Artificial Intelligence and Data Science, University of Mumbai, 2021 to 2025.', tags: 'degree college education study ai university', href: '/#experience' },
  { src: 'about/hackathons', text: 'Finalist at Smart India Hackathon 2024 and runner-up at Logithon 2024.', tags: 'hackathon award competition win', href: '/#experience' },
]

const STOP = new Set('a an and are the you your do does did how what which with for in of to is have can on me i show any handle use used know about'.split(' '))
const tokens = (s: string) =>
  (s.toLowerCase().replace(/['’]s\b/g, '').match(/[a-z0-9#.+]+/g) ?? [])
    .map(w => w.replace(/^\.+|\.+$/g, ''))
    .filter(w => w && !STOP.has(w))
    .map(w => (w.length > 4 ? w.replace(/(ing|s)$/, '') : w))

const index = DOCS.map(d => tokens(`${d.src} ${d.text} ${d.tags}`))
const avg = index.reduce((n, d) => n + d.length, 0) / index.length

export function rank(query: string, limit = 3) {
  const terms = [...new Set(tokens(query))]
  const scored = index
    .map((doc, i) => {
      let score = 0
      for (const t of terms) {
        const tf = doc.filter(w => w === t).length
        if (!tf) continue
        const df = index.filter(d => d.includes(t)).length
        const idf = Math.log(1 + (index.length - df + 0.5) / (df + 0.5))
        score += (idf * tf * 2.5) / (tf + 1.5 * (0.25 + (0.75 * doc.length) / avg))
      }
      return { ...DOCS[i], score }
    })
    .filter(d => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
  return scored.map(d => ({ ...d, share: Math.round((100 * d.score) / scored[0].score) }))
}
