'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { films, similar } from '@/lib/flixio'
import { board, legal, lesson, resolve } from '@/lib/lesson'
import { filterLogs, LEVELS, MAX_LINES, nextLog, parseLog, sampleLogs } from '@/lib/loglens'
import paths from '@/lib/paths.json'
import { rank } from '@/lib/rank'
import { recommend, type Candidate, type WizardAnswers } from '@/lib/recommend'
import { chunkFile, indexChunks, type Chunk } from '@/lib/search-file'
import { projects, type Slug } from '@/lib/site'
import { check } from '@/lib/timeguard'
import { Out } from './Out'

function Chips<T extends string>({ label, options, on, pick }: { label: string; options: [T, string][]; on: (v: T) => boolean; pick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="row">
      {options.map(([v, text]) => (
        <button key={v} type="button" className="chip" aria-pressed={on(v)} onClick={() => pick(v)}>{text}</button>
      ))}
    </div>
  )
}

const MAX_BYTES = 500_000

function RepoScope() {
  const [q, setQ] = useState('React frontend')
  const [file, setFile] = useState<{ name: string; chunks: Chunk[] } | null>(null)
  const [error, setError] = useState('')
  const search = useMemo(() => file && indexChunks(file.chunks), [file])
  const hits = file ? [] : rank(q)
  const found = search ? search(q) : []
  const ideas = file ? [...new Set(file.chunks.map(c => c.name))].filter(n => n !== 'block').slice(0, 3) : ['C# and .NET', 'AI projects', 'React frontend', 'Electronics']

  async function open(picked?: File) {
    if (!picked) return
    const text = picked.size > MAX_BYTES ? '' : await picked.text().catch(() => '')
    const chunks = text.includes('\0') ? [] : chunkFile(picked.name, text)
    if (!chunks.length) return setError(picked.size > MAX_BYTES ? `${picked.name} is over 500 KB. Try a smaller file.` : `${picked.name} has no text to search.`)
    setError(''); setFile({ name: picked.name, chunks }); setQ(chunks[0].name === 'block' ? '' : chunks[0].name)
  }
  return (
    <>
      <input className="field" aria-label={file ? `Search ${file.name}` : 'Search my work'} placeholder="Type a word or a question" value={q} maxLength={200} autoComplete="off" onChange={e => setQ(e.target.value)} />
      <div className="row">
        {ideas.map(t => <button key={t} type="button" className="chip clip" onClick={() => setQ(t)}>{t}</button>)}
      </div>
      <div aria-live="polite" className="hits">
        {hits.map(h => (
          <div key={h.src}>
            <div className="hit-top mono"><Link href={h.href}>{h.src}</Link><span>{h.score.toFixed(2)}</span></div>
            <div className="bar"><div style={{ width: `${h.share}%` }} /></div>
            <p>{h.text}</p>
          </div>
        ))}
        {found.map(({ chunk: c, score }) => (
          <details key={`${c.start}-${c.name}`}>
            <summary>
              <span className="hit-top mono"><span className="wrap">{c.path}:{c.start}-{c.end}</span><span>{score.toFixed(2)}</span></span>
              <span className="bar"><span style={{ width: `${(100 * score) / found[0].score}%` }} /></span>
              {c.kind === 'block' ? 'Show these lines' : `${c.kind} ${c.name}`}
            </summary>
            <pre className="mono" tabIndex={0}>{c.text}</pre>
          </details>
        ))}
        {!hits.length && !found.length && <p className="muted">{!q.trim() ? 'Type something to search for.' : file ? 'No match in this file.' : 'No match. Try “payments”, “C#” or “electronics”.'}</p>}
      </div>
      <div className="note">
        <p role="status">{error || (file ? `${file.name}, split into ${file.chunks.length} ${file.chunks.length === 1 ? 'part' : 'parts'}. It stays in your browser.` : 'Search a code or text file of your own. It isn’t uploaded.')}</p>
        <div className="row">
          {file && <button type="button" className="chip" onClick={() => { setFile(null); setQ('React frontend') }}>Back to my work</button>}
          <label className="chip file">{file ? 'Another file' : 'Choose or drop a file'}<input type="file" onChange={e => { open(e.target.files?.[0]); e.target.value = '' }} /></label>
        </div>
      </div>
    </>
  )
}

const REAL = 'pay_demo_77'
async function sign(message: string) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode('demo-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return Array.from(new Uint8Array(mac), b => b.toString(16).padStart(2, '0')).join('')
}

function Checkout() {
  const [s, set] = useState({ sent: 'Nothing yet', got: 'Press a button above', made: 'Waiting', state: '', message: 'Ready when you are' })
  const [saved, setSaved] = useState(false)
  async function pay(sent: string) {
    try {
      const [got, made] = await Promise.all([sign(`order_demo_01|${REAL}`), sign(`order_demo_01|${sent}`)])
      const ok = got === made
      set({
        sent, got: got.slice(0, 32), made: made.slice(0, 32), state: ok ? 'ok' : 'bad',
        message: !ok ? 'Rejected. The signatures differ.' : saved ? 'Already saved. The same purchase comes back.' : 'Accepted. The signatures match.',
      })
      if (ok) setSaved(true)
    } catch {
      set({ sent, got: 'Not available', made: 'Not available', state: '', message: 'This demo needs a secure (https) page.' })
    }
  }
  return (
    <>
      <div className="cells">
        <div className="cell"><span>Order</span><b className="mono">order_demo_01</b></div>
        <div className="cell"><span>Payment sent to server</span><b className="mono">{s.sent}</b></div>
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={() => pay(REAL)}>{saved ? 'Send it again' : 'Pay normally'}</button>
        <button type="button" className="btn alt" onClick={() => pay('pay_fake_99')}>Fake the payment</button>
      </div>
      <dl className="sigs mono">
        <dt>Signature received</dt><dd>{s.got}</dd>
        <dt>Signature the server works out</dt><dd>{s.made}</dd>
      </dl>
      <div className={`result ${s.state}`} aria-live="polite">{s.message}</div>
    </>
  )
}

const NAMES: Record<string, string> = { '♔': 'white king', '♖': 'white rook', '♙': 'white pawn', '♚': 'black king', '♜': 'black rook', '♟': 'black pawn' }
const SQUARES = [8, 7, 6, 5, 4, 3, 2, 1].flatMap(r => [...'abcdefgh'].map(f => f + r))
const minutes = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Lesson() {
  const fresh = { from: '', move: '', used: 0, note: '', stage: 'ask' as 'ask' | 'explain' | 'resume' }
  const [s, set] = useState(fresh)
  const answer = s.move ? resolve(legal[s.move], s.used) : null
  const branch = answer && 'branch' in answer ? answer.branch : null
  useEffect(() => {
    if (s.stage !== 'explain') return
    const t = setTimeout(() => set(old => ({ ...old, stage: 'resume' })), 4000)
    return () => clearTimeout(t)
  }, [s.stage])

  function press(sq: string) {
    const move = s.from + sq
    if (!legal[move]) return set({ ...s, from: s.from === sq ? '' : sq })
    const r = resolve(legal[move], s.used)
    if ('branch' in r) return set({ ...s, move, from: '', stage: 'explain' })
    set({ ...s, from: '', used: s.used + 1, note: `${legal[move]} isn’t the strongest move here. Look for a better one. ${r.left} ${r.left === 1 ? 'attempt' : 'attempts'} left.` })
  }
  const pieces = { ...board }
  if (s.move) { pieces[s.move.slice(2)] = pieces[s.move.slice(0, 2)]; delete pieces[s.move.slice(0, 2)] }
  const [at, until] = s.stage === 'explain' && branch ? [branch.from, branch.to] : s.stage === 'resume' ? [lesson.resume, lesson.resume] : [lesson.pause, lesson.pause]
  const pct = (n: number) => `${(100 * n) / lesson.length}%`
  return (
    <div className="lesson">
      <div className="board" role="group" aria-label="Chess board, White to move">
        {SQUARES.map((sq, i) => {
          const piece = pieces[sq]
          const target = !!legal[s.from + sq]
          const mine = s.stage === 'ask' && Object.keys(legal).some(m => m.startsWith(sq))
          return (
            <button key={sq} type="button" disabled={!target && !mine} aria-pressed={mine ? s.from === sq : undefined} onClick={() => press(sq)}
              className={`${(i + (i >> 3)) % 2 ? 'dark' : ''}${target ? ' target' : ''}${piece && NAMES[piece].startsWith('white') ? ' white' : ''}`}
              aria-label={target ? `Move to ${sq}${piece ? `, takes ${NAMES[piece]}` : ''}` : piece ? `${sq}, ${NAMES[piece]}` : sq}>
              {/* Both sides use the solid symbols, and the colour tells them apart. */}
              {piece && <span aria-hidden="true">{String.fromCharCode(piece.charCodeAt(0) + (piece < '♚' ? 6 : 0))}{'\uFE0E'}</span>}
            </button>
          )
        })}
      </div>
      <div className="lesson-side">
        <p className="muted">{s.stage === 'ask' ? `The video paused at ${minutes(lesson.pause)}` : s.stage === 'explain' ? `Playing ${minutes(at)} to ${minutes(until)}` : `The lesson carries on from ${minutes(lesson.resume)}`}</p>
        <div className="film" aria-hidden="true"><i style={{ left: pct(at), width: pct(until - at) }} /><b style={{ left: pct(at) }} /></div>
        <div aria-live="polite">
          <p className="big">{branch ? `You played ${legal[s.move]}` : 'White to move. Finish the game.'}</p>
          <p className="muted">{branch ? branch.label : s.note || 'Pick a white piece, then a marked square. Your move decides which part of the video plays next.'}</p>
        </div>
        <div className="row">
          {s.stage === 'ask'
            ? <button type="button" className="btn alt" onClick={() => set({ ...s, note: lesson.hint })}>Hint</button>
            : <button type="button" className="btn alt" onClick={() => set(fresh)}>Try another move</button>}
        </div>
      </div>
    </div>
  )
}

function ChessSaga() {
  const [tab, setTab] = useState<'lesson' | 'checkout'>('lesson')
  return (
    <>
      <Chips label="ChessSaga view" options={[['lesson', 'A lesson'], ['checkout', 'The checkout']]} on={v => v === tab} pick={setTab} />
      {tab === 'lesson' ? <Lesson /> : <Checkout />}
    </>
  )
}

function Flixio() {
  const [i, setI] = useState(films.findIndex(f => f[0] === 'Heat'))
  const near = similar(i)
  return (
    <>
      <label className="pick">You liked
        <select value={i} onChange={e => setI(Number(e.target.value))}>
          {films.map(([title], n) => <option key={title} value={n}>{title}</option>)}
        </select>
      </label>
      <p className="muted">{films[i][2]}</p>
      <div className="hits" aria-live="polite">
        {near.map(r => (
          <div key={r.j}>
            <div className="hit-top"><button type="button" className="linky" onClick={() => setI(r.j)}>{r.film[0]}</button><span className="mono">{r.score.toFixed(2)}</span></div>
            <div className="bar"><div style={{ width: `${(100 * r.score) / near[0].score}%` }} /></div>
            <p>In common: {r.shared.join(', ')}</p>
          </div>
        ))}
      </div>
    </>
  )
}

const ALL = { level: 7, unit: '', keyword: '' }

function LogLens() {
  const [logs, setLogs] = useState(sampleLogs)
  const [own, setOwn] = useState(false)
  const [draft, setDraft] = useState<string | null>(null) // null while the paste box is closed
  const [f, setF] = useState(ALL)
  const [picked, setPicked] = useState(sampleLogs[2].id)
  const [raw, setRaw] = useState(false)
  const [follow, setFollow] = useState(false)
  useEffect(() => {
    if (!follow) return
    const t = setInterval(() => setLogs(old => [nextLog(old), ...old].slice(0, 60)), 1500)
    return () => clearInterval(t)
  }, [follow])
  const units = [...new Set(logs.map(l => l.unit))].filter(Boolean)
  const shown = filterLogs(logs, f)
  const log = shown.find(l => l.id === picked) ?? shown[0]
  const load = (next: typeof logs, mine: boolean) => { setLogs(next); setOwn(mine); setFollow(false); setDraft(null); setF(ALL); setPicked(next[mine ? 0 : 2].id) }
  const arrows = (e: KeyboardEvent) => {
    const step = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key] as 'nextElementSibling' | undefined
    if (!step) return
    e.preventDefault()
    const to = document.activeElement?.[step] as HTMLElement | null
    to?.focus(); to?.click()
  }
  if (draft !== null) {
    const read = parseLog(draft)
    return (
      <>
        <label className="pick">Paste journalctl output, JSON lines or plain text
          <textarea className="field paste mono" autoFocus spellCheck={false} value={draft} onChange={e => setDraft(e.target.value)} />
        </label>
        <div className="note">
          <p>It stays in your browser. The last {MAX_LINES.toLocaleString('en')} lines are read.</p>
          <div className="row">
            <button type="button" className="chip" onClick={() => setDraft(null)}>Cancel</button>
            <button type="button" className="btn" disabled={!read.length} onClick={() => load(read, true)}>Read the log</button>
          </div>
        </div>
      </>
    )
  }
  return (
    <>
      <div className="log-tools">
        <input className="field" aria-label="Search log messages" placeholder="Search messages" value={f.keyword} maxLength={100} autoComplete="off" onChange={e => setF({ ...f, keyword: e.target.value })} />
        <div className="pick"><select aria-label="Severity" value={f.level} onChange={e => setF({ ...f, level: Number(e.target.value) })}>
          <option value={7}>Every level</option><option value={4}>Warning and worse</option><option value={3}>Error and worse</option>
        </select></div>
        {!own && <button type="button" className="chip" aria-pressed={follow} onClick={() => setFollow(!follow)}>Follow</button>}
        <button type="button" className="chip" aria-pressed={raw} onClick={() => setRaw(!raw)}>Raw</button>
      </div>
      <div className="log mono">
        <div role="group" aria-label="Services" className="log-units">
          {units.map(u => <button key={u} type="button" aria-pressed={f.unit === u} onClick={() => setF({ ...f, unit: f.unit === u ? '' : u })}>{u.replace('.service', '')}</button>)}
        </div>
        <div role="group" aria-label="Logs" className="log-rows" onKeyDown={arrows}>
          {shown.map(l => (
            <button key={l.id} type="button" aria-pressed={l === log} onClick={() => setPicked(l.id)}>
              <span>{l.time}</span><span className={`lv lv${l.level}`}>{LEVELS[l.level]}</span><span>{l.message}</span>
            </button>
          ))}
          {!shown.length && <p>No logs match these filters.</p>}
        </div>
        <div className="log-detail" aria-live="polite">
          {log && (raw
            ? <pre>{typeof log.raw === 'string' ? log.raw : JSON.stringify(log.raw ?? { PRIORITY: String(log.level), SYSLOG_IDENTIFIER: log.unit.replace('.service', ''), _PID: String(log.pid), _HOSTNAME: 'archbox', MESSAGE: log.message }, null, 1)}</pre>
            : <><p className={`lv${log.level}`}>{LEVELS[log.level]} ({log.level})</p><p>{log.message}</p><p>{[log.unit, log.pid !== undefined && `PID ${log.pid}`].filter(Boolean).join(', ')}</p></>)}
        </div>
      </div>
      <div className="row">
        {own && <button type="button" className="chip" onClick={() => load(sampleLogs, false)}>Back to the sample</button>}
        <button type="button" className="chip" onClick={() => setDraft('')}>Paste your own log</button>
      </div>
      <p className="log-get"><code>yay -S loglens</code><Out href="https://aur.archlinux.org/packages/loglens">Open the AUR page</Out></p>
    </>
  )
}

type Lang = 'en' | 'hi' | 'es' | 'fr'
const TEXT: Record<Lang, Partial<Record<'title' | 'body' | 'save' | 'cancel', string>>> = {
  en: { title: 'Your profile', body: 'Changes are saved to your account.', save: 'Save', cancel: 'Cancel' },
  hi: { title: 'आपकी प्रोफ़ाइल', body: 'बदलाव आपके खाते में सहेजे जाते हैं।', save: 'सहेजें' },
  es: { title: 'Tu perfil', body: 'Los cambios se guardan en tu cuenta.', save: 'Guardar', cancel: 'Cancelar' },
  fr: { title: 'Votre profil', body: 'Les modifications sont enregistrées dans votre compte.', save: 'Enregistrer', cancel: 'Annuler' },
}

function Translations() {
  const [lang, setLang] = useState<Lang>('hi')
  const [added, setAdded] = useState(false)
  const own = lang === 'hi' && added ? { ...TEXT.hi, cancel: 'रद्द करें' } : TEXT[lang]
  const t = { ...TEXT.en, ...own }
  return (
    <>
      <Chips label="Language" options={[['en', 'English'], ['hi', 'हिन्दी'], ['es', 'Español'], ['fr', 'Français']]} on={v => v === lang} pick={setLang} />
      <div className="mono muted wrap">GET /api/translations?lang={lang}</div>
      <div lang={lang} className="sample">
        <strong>{t.title}</strong>
        <p>{t.body}</p>
        <div className="row"><span className="fake">{t.save}</span><span className="fake alt" lang={own.cancel ? lang : 'en'}>{t.cancel}</span></div>
      </div>
      <div className="note" aria-live="polite">
        {lang !== 'hi' ? <p>Nothing is missing here. Hindi has a gap.</p> : (
          <>
            <p>{added ? 'The Hindi word is saved, so the API serves it from now on.' : '“Cancel” has no Hindi text yet, so the English word fills in.'}</p>
            <button type="button" className="chip" onClick={() => setAdded(!added)}>{added ? 'Remove the Hindi word' : 'Add the Hindi word'}</button>
          </>
        )}
      </div>
    </>
  )
}

const CATALOGUE = paths.map((p, id) => ({ ...p, id })) as Candidate[]
const ISSUES = [
  ...[1, 2, 3, 4, 5, 6, 7].map(n => ({ id: `cw${n}`, n: String(n), label: `Civil War issue ${n}`, optional: false })),
  { id: 'fl1', n: 'FL', label: 'Front Line issue 1, optional', optional: true },
]

function PanelPath() {
  const [tab, setTab] = useState<'find' | 'track'>('find')
  const [a, setA] = useState<WizardAnswers>({ interests: ['AVENGERS'], familiarity: 'NEW', goal: 'FIRST_COMIC', scope: 'BALANCED' })
  const [read, setRead] = useState(['cw1', 'cw2', 'cw3'])
  const best = recommend(a, CATALOGUE)
  const needed = ISSUES.filter(i => !i.optional)
  const left = needed.filter(i => !read.includes(i.id))
  const percent = Math.round((100 * (needed.length - left.length)) / needed.length)
  const select = (label: string, key: 'familiarity' | 'goal' | 'scope', options: [string, string][]) => (
    <label className="pick">{label}
      <select value={a[key]} onChange={e => setA({ ...a, [key]: e.target.value } as WizardAnswers)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
  return (
    <>
      <Chips label="PanelPath view" options={[['find', 'Find a start'], ['track', 'Track progress']]} on={v => v === tab} pick={setTab} />
      {tab === 'find' ? (
        <>
          <Chips
            label="What do you like?"
            options={[['AVENGERS', 'Avengers'], ['XMEN', 'X-Men'], ['COSMIC', 'Cosmic'], ['STREET', 'Street level'], ['VILLAINS', 'Villains']]}
            on={v => a.interests.includes(v)}
            pick={v => {
              const next = a.interests.includes(v) ? a.interests.filter(x => x !== v) : [...a.interests, v]
              if (next.length) setA({ ...a, interests: next }) // PanelPath needs at least one
            }}
          />
          <div className="picks">
            {select('You have read', 'familiarity', [['NEW', 'No comics yet'], ['MOVIES', 'Only seen the films'], ['FEW', 'A few comics'], ['FAMILIAR', 'Plenty']])}
            {select('You want', 'goal', [['FIRST_COMIC', 'A first comic'], ['UNDERSTAND', 'The big picture'], ['EVENTS', 'Major events'], ['CHARACTERS', 'One character']])}
            {select('Length', 'scope', [['SHORT', 'Short'], ['BALANCED', 'Medium'], ['COMPREHENSIVE', 'Long']])}
          </div>
          <div className="sample" aria-live="polite">
            <span className="muted">Start with</span>
            <strong>{best.primary?.path.title}</strong>
            <ul>{best.primary?.reasons.map(r => <li key={r}>{r}</li>)}</ul>
            <p className="muted">Or try {best.alternatives.map(x => x.path.title).join(' or ')}</p>
          </div>
        </>
      ) : (
        <>
          <div className="hit-top"><strong className="big">Civil War</strong><span aria-live="polite">{percent}% read</span></div>
          <div className="bar"><div style={{ width: `${percent}%` }} /></div>
          <div className="issues">
            {ISSUES.map(i => {
              const on = read.includes(i.id)
              return <button key={i.id} type="button" className={i.optional ? 'optional' : ''} aria-pressed={on} aria-label={i.label} onClick={() => setRead(on ? read.filter(x => x !== i.id) : [...read, i.id])}>{i.n}</button>
            })}
          </div>
          <p className="big">{left.length ? `Next up: issue ${left[0].n}` : 'Finished. Time for a new path.'}</p>
          <p className="muted">Click an issue to mark it as read. FL is an optional side story, so it never changes the percentage.</p>
        </>
      )}
    </>
  )
}

// The browser's full list replaces this once the page has loaded.
const ZONES = ['America/Los_Angeles', 'America/New_York', 'America/Sao_Paulo', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/Berlin', 'Europe/London', 'UTC']
const city = (zone: string) => zone.split('/').pop()!.replaceAll('_', ' ')
const MEETINGS = {
  weekly: ['A weekly meeting', '2027-03-01T09:00', 'America/New_York'],
  skipped: ['A skipped hour', '2027-03-28T02:30', 'Europe/Berlin'],
  twice: ['A repeated hour', '2027-10-31T02:30', 'Europe/Berlin'],
} as const

function TimeGuard() {
  const [zones, setZones] = useState(ZONES)
  const [m, setM] = useState({ at: MEETINGS.weekly[1] as string, zone: MEETINGS.weekly[2] as string, other: 'Asia/Kolkata' })
  useEffect(() => setZones([...new Set([...ZONES, ...Intl.supportedValuesOf('timeZone')])].sort()), [])
  const r = check(m.at, m.zone, m.other)
  const clock = m.at.slice(11, 16)
  const zone = (label: string, key: 'zone' | 'other') => (
    <label className="pick">{label}<select value={m[key]} onChange={e => setM({ ...m, [key]: e.target.value })}>{zones.map(z => <option key={z} value={z}>{z.replaceAll('_', ' ')}</option>)}</select></label>
  )
  return (
    <>
      <Chips label="Examples" options={Object.entries(MEETINGS).map(([k, v]) => [k as keyof typeof MEETINGS, v[0]])} on={k => m.at === MEETINGS[k][1] && m.zone === MEETINGS[k][2]} pick={k => setM({ ...m, at: MEETINGS[k][1], zone: MEETINGS[k][2] })} />
      <div className="picks">
        <label className="pick">Meeting time<input type="datetime-local" value={m.at} min="1970-01-01T00:00" max="2099-12-31T23:59" onChange={e => setM({ ...m, at: e.target.value })} /></label>
        {zone('Set in', 'zone')}
        {zone('Joining from', 'other')}
      </div>
      <div className="sample" aria-live="polite">
        {r.state === 'invalid' && <><strong>Enter a full date and time</strong><p>Any year from 1970 to 2099 works.</p></>}
        {r.state === 'skipped' && <><strong>{clock} doesn’t happen that day</strong><p>Clocks in {city(m.zone)} jump forward by {r.shift} minutes and skip over it. Pick an earlier or later time.</p></>}
        {r.state === 'twice' && <><strong>{clock} happens twice that day</strong><p>Clocks in {city(m.zone)} go back by {r.shift} minutes, so this could mean {r.there[0].clock} or {r.there[1].clock} in {city(m.other)}. Say which one you mean, or pick another time.</p></>}
        {r.state === 'ok' && <><strong>{r.there[0].clock} in {city(m.other)}</strong><p>{r.there[0].day}.</p>
          <p>{r.change ? `If it repeats every week, it moves to ${r.change.clock} there from ${r.change.day} ${r.change.year}, because the clocks change.` : 'If it repeats every week, it stays at this time for the next year.'}</p></>}
      </div>
    </>
  )
}

// Lines from the device's firmware.
const LINES = {
  pass: ['It runs. Don’t get cocky.', 'Clean. I’m almost bored.', 'The code lives. For now.'],
  fail: ['Off by one. Always is.', 'Read the error, mortal.'],
}

function Rika() {
  const [left, setLeft] = useState(1500)
  const [end, setEnd] = useState<number | null>(null)
  const [line, setLine] = useState('...You called?')
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (!end) return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setEnd(null); setLine('Rest. You earned a sliver.') }
    }, 250)
    return () => clearInterval(t)
  }, [end])
  const say = (kind: keyof typeof LINES) => { setLine(LINES[kind][turn % LINES[kind].length]); setTurn(turn + 1) }
  const toggle = () => {
    if (end) return setEnd(null)
    const from = left || 1500
    setLeft(from); setEnd(Date.now() + from * 1000); setLine('Focus. I’ll guard the door.')
  }
  const two = (n: number) => String(n).padStart(2, '0')
  return (
    <>
      <div className="oled">
        <img src="/rika-curse.svg" width={190} height={164} alt="Rika’s Curse Form, a long-haired spirit in black and white pixel art" />
        <div className="mono">
          <p aria-live="polite">{line}</p>
          <div className="clock" role="timer">{two(Math.floor(left / 60))}:{two(left % 60)}</div>
        </div>
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={toggle}>{end ? 'Pause' : 'Start focus'}</button>
        <button type="button" className="btn alt" onClick={() => { setEnd(null); setLeft(1500) }}>Reset</button>
        <button type="button" className="btn alt" onClick={() => say('pass')}>Build passes</button>
        <button type="button" className="btn alt" onClick={() => say('fail')}>Build breaks</button>
      </div>
    </>
  )
}

const APPS: Record<Slug, () => React.ReactNode> = { reposcope: RepoScope, chesssaga: ChessSaga, flixio: Flixio, loglens: LogLens, translations: Translations, panelpath: PanelPath, timeguard: TimeGuard, rika: Rika }

/** `linked` makes the title open the project's page. The page itself leaves it out. */
export function AppWindow({ slug, linked }: { slug: Slug; linked?: boolean }) {
  const p = projects.find(x => x.slug === slug)!
  const App = APPS[slug]
  return (
    <>
      <div className="titlebar">
        <b>{linked ? <Link className="to-page" href={`/work/${slug}`}>{p.name}</Link> : p.name}</b>
        <span>{p.task}</span>
      </div>
      <div className="app"><App /></div>
    </>
  )
}
