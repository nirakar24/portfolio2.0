import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import paths from './paths.json' with { type: 'json' }
import { films, similar } from './flixio.ts'
import { board, legal, resolve } from './lesson.ts'
import { filterLogs, nextLog, parseLog, sampleLogs } from './loglens.ts'
import { rank } from './rank.ts'
import { recommend, type Candidate } from './recommend.ts'
import { chunkFile, indexChunks } from './search-file.ts'
import { ask, followUps } from './ask.ts'
import { aiAllowed, aiAnswer, safe, tooMany } from './ask-ai.ts'
import { KNOWS } from './knowledge.ts'
import { assembly, cases, projects, shots } from './site.ts'
import { check } from './timeguard.ts'
import { traces } from './traces.ts'

const catalogue = paths.map((p, id) => ({ ...p, id })) as Candidate[]

test('search finds the right project for the suggested questions', () => {
  assert.equal(rank('C# and .NET')[0].src, 'translations/api')
  assert.match(rank('AI projects')[0].src, /reposcope|education|flixio/)
  assert.match(rank('Electronics')[0].src, /^rika/)
  assert.match(rank('payments')[0].src, /^chesssaga/)
  assert.match(rank('cyber security')[0].src, /^cyberfeed/)
  assert.deepEqual(rank('zzz'), [])
  assert.deepEqual(rank(''), [])
})

test('newcomers get a beginner path, X-Men fans get the X-Men', () => {
  const base = { scope: 'BALANCED', goal: 'FIRST_COMIC' } as const
  assert.equal(recommend({ ...base, familiarity: 'NEW', interests: ['AVENGERS'] }, catalogue).primary?.path.slug, 'marvel-for-absolute-beginners')
  assert.equal(recommend({ ...base, goal: 'CHARACTERS', familiarity: 'FEW', interests: ['XMEN'] }, catalogue).primary?.path.slug, 'x-men-reading-journey')
})

test('log filters combine, and more severe levels always pass', () => {
  const all = { level: 7, unit: '', keyword: '' }
  assert.equal(filterLogs(sampleLogs, all).length, sampleLogs.length)
  assert.ok(filterLogs(sampleLogs, { ...all, level: 3 }).some(l => l.level === 2))
  assert.deepEqual(filterLogs(sampleLogs, { level: 3, unit: 'sshd.service', keyword: 'FAILED' }).map(l => l.pid), [2198])
  assert.ok(nextLog(sampleLogs).time > sampleLogs[0].time)
})

test('a pasted log is read whatever its format', () => {
  const [app, json, journal, ssh] = parseLog([
    'Dec 26 15:01:49 archbox sshd[2198]: error: maximum authentication attempts exceeded',
    '{"MESSAGE":"Out of memory","PRIORITY":"2","_SYSTEMD_UNIT":"kernel","_PID":"7"}',
    '{"level":"warn","msg":"slow query","time":"2026-01-02T03:04:05Z"}',
    '', '2026-01-02 03:04:05 INFO finished with no error',
  ].join('\r\n'))
  assert.deepEqual([ssh.level, ssh.unit, ssh.pid, ssh.time], [3, 'sshd', 2198, '15:01:49'])
  assert.deepEqual([journal.level, journal.unit, journal.pid, journal.message], [2, 'kernel', 7, 'Out of memory'])
  assert.deepEqual([json.level, json.message, json.time], [4, 'slow query', '03:04:05'])
  assert.equal(app.level, 6)
  for (const odd of ['null', '[1]', '{}', '{"PRIORITY":"99"}', '{"level":null,"time":1e99}', '{"MESSAGE":null}']) assert.equal(parseLog(odd)[0].level, 6)
  assert.deepEqual(parseLog(' \n'), [])
})

test('a picked file is split by function and searched', () => {
  const py = chunkFile('pay.py', 'import os\n\nclass Cart:\n    def total(self):\n        return 1\n\nasync def refund_payment(order):\n    return order\n')
  assert.deepEqual(py.map(c => [c.kind, c.name, c.start, c.end]), [['class', 'Cart', 2, 3], ['function', 'total', 4, 5], ['function', 'refund_payment', 6, 8]])
  assert.equal(indexChunks(py)('Where is the total worked out?')[0].chunk.name, 'total')
  assert.deepEqual(indexChunks(py)(''), [])
  assert.deepEqual(chunkFile('notes.txt', 'x\n'.repeat(100)).map(c => [c.start, c.end]), [[1, 80], [66, 100]])
  assert.deepEqual(chunkFile('empty.py', ''), [])
})

test('clock changes are found exactly', () => {
  assert.equal(check('2027-03-28T02:30', 'Europe/Berlin', 'Asia/Kolkata').state, 'skipped')
  assert.deepEqual(check('2027-10-31T02:30', 'Europe/Berlin', 'Asia/Kolkata').there.map(t => t.clock), ['06:00', '07:00'])
  assert.equal(check('2027-03-28T03:00', 'Europe/Berlin', 'UTC').state, 'ok')
  assert.equal(check('2027-03-28T01:59', 'Europe/Berlin', 'UTC').state, 'ok')
  // Lord Howe Island moves by half an hour.
  assert.deepEqual([check('2027-10-03T02:15', 'Australia/Lord_Howe', 'UTC')].map(c => [c.state, c.shift]), [['skipped', 30]])
  assert.deepEqual(check('2027-03-01T09:00', 'America/New_York', 'Asia/Kolkata').change, { day: 'Monday 15 March', year: 2027, clock: '18:30' })
  assert.equal(check('2027-03-01T09:00', 'Asia/Kolkata', 'Asia/Tokyo').change, undefined)
  assert.equal(check('', 'UTC', 'UTC').state, 'invalid')
})

test('films are matched by what they share', () => {
  const near = (title: string) => similar(films.findIndex(f => f[0] === title)).map(r => r.film[0])
  assert.ok(near('Heat').includes('Ocean’s Eleven'))
  assert.ok(near('Dangal').includes('Chak De! India'))
  films.forEach((_, i) => assert.equal(similar(i).length, 3))
})

test('a lesson branches on the move, and mistakes get five tries', () => {
  const at = (san: string, used = 0) => { const r = resolve(san, used); return 'branch' in r ? r.branch.category : r.left }
  assert.deepEqual([at('Rd8#'), at('h3'), at('Ra1'), at('Ra1', 3), at('Ra1', 4)], ['correct', 'alternative', 4, 1, 'mistake'])
  for (const m of Object.keys(legal)) assert.ok(board[m.slice(0, 2)] && !board[m.slice(2)], m)
})

test('content stays publishable', () => {
  for (const p of projects) assert.equal(traces[p.slug].samples.length, p.steps.length)
  assert.equal(new Set(projects.map(p => p.slug)).size, projects.length)
  for (const { file } of [...Object.values(shots), ...Object.values(assembly).map(a => a && [a.shot])].flatMap(s => s ?? [])) assert.ok(existsSync(`public/shots/${file}.webp`), file)
  // Things agreed to stay off the site.
  const source = globSync('{app,components,lib}/**/*.{ts,tsx,json}').filter(f => !f.includes('.test.')).map(f => readFileSync(f, 'utf8')).join()
  assert.equal(source.match(/iraje/gi)?.length, 1) // the employer is named once, in the experience section, and nowhere else
  assert.doesNotMatch(source, /oncoassist|finance.?help|finmentor|\bmfa\b|Translation-Management-System|led the team|team lead/i)
  // CyberFeed isn't tied to a hackathon or described as switched off.
  const cyber = JSON.stringify(cases.find(c => c.slug === 'cyberfeed'))
  assert.doesNotMatch(cyber, /hackathon|finalist|isn.t running/i)
})

test('the assistant is short, plain and points to a page', () => {
  const said = (q: string) => ask(q)?.text ?? ''
  assert.match(said('What is Rika made of?'), /knob.*screen/)
  assert.match(said('can Rika control the music on my phone?'), /phone and on the laptop/)
  assert.match(said('how does repo scope work'), /not the technical one/) // the "repo" in the name isn't a request for the link
  assert.match(said('repo scope github link'), /has the links/)
  assert.match(said('did you lead the CyberFeed team?'), /team project.*most of the back end/)
  assert.match(said('Have you used PostgreSQL?'), /PanelPath/)
  assert.match(said('Which project should I open first?'), /RepoScope.*Rika/)
  assert.match(said('are you a real person?'), /small program/) // it never pretends to be human
  assert.match(said('hey, who is nirakar?'), /software engineer/)
  // Personal questions get one polite line, and nothing off-topic is answered with a project.
  for (const q of ['Hello, what’s your salary?', "what's your salary", 'expected ctc', 'how much do you earn', 'are you married', 'how old is nirakar', "what's your religion", "what's your address"]) assert.match(said(q), /personal one/, q)
  assert.equal(ask('something to read log files')?.slug, 'loglens')
  assert.equal(ask('what did you build with electronics')?.slug, 'rika')
  assert.equal(ask('does it recommend films')?.slug, 'flixio')
  for (const q of ["what's the weather", 'write me a poem', 'play a song', 'open youtube', 'what time is it', 'best movie', "who's the prime minister", 'what’s 2+2', 'solve my homework']) assert.equal(ask(q), null, q)
  for (const q of ['what is the weather', 'should I hire you?', 'the weather today', 'where are you from?', '???']) assert.equal(ask(q), null, q)
  const all = cases.flatMap(c => ['what is', 'how does it work', 'how do I install', 'who built', 'github link for', 'what is the tech stack of'].map(q => ask(`${q} ${c.name}`)!))
  for (const a of all) {
    assert.ok(a.text.length < 170 && a.from, a.text)
    assert.doesNotMatch(a.text, /`|https?:|\b(npm|pip|yay|pacman|apt)\b|\b(he|she|his)\b/i)
  }
  // Every hand-written line follows the same style.
  for (const line of Object.values(KNOWS).flatMap(k => Object.values(k))) {
    assert.ok(line.length < 170, line)
    assert.doesNotMatch(line, /`|https?:|\b(npm|pip|yay|pacman|apt)\b|\b(he|she|his|led|hire)\b/i)
  }
  // Nothing agreed to stay off the site comes out here either.
  for (const q of ['which company do you work for', 'was CyberFeed built for a hackathon?', 'is CyberFeed still running?', 'did you lead the CyberFeed team?'])
    assert.doesNotMatch(said(q), /iraje|hackathon|finalist|isn.t running|\bled\b/i, q)
})

test('the assistant follows the conversation and forgives typos', () => {
  const said = (q: string, last?: string) => ask(q, { last })?.text ?? ''
  assert.equal(said('what is cyberfield'), KNOWS.cyberfeed.about)
  assert.equal(said('tell me about flixo'), KNOWS.flixio.about)
  assert.equal(said('why was it made?', 'rika'), KNOWS.rika.why)
  assert.equal(said('What problem does PanelPath solve?'), KNOWS.panelpath.why)
  assert.equal(said('is it finished?', 'loglens'), KNOWS.loglens.status)
  assert.match(said('who built it?', 'timeguard'), /one person/)
  assert.match(said('is it free?', 'flixio'), /don’t know that one/) // it says so instead of guessing
  assert.match(said('does it have AI?', 'rika'), /not sure about that one/)
  assert.equal(said('can it answer my phone calls?', 'rika'), KNOWS.rika.about)
  assert.equal(said('is it safe with my code?', 'reposcope'), KNOWS.reposcope.safe)
  assert.equal(said('do you have anything about comics?'), KNOWS.panelpath.about)
  assert.match(said('tell me more'), /Which project/)
  const { about, more } = KNOWS.rika
  assert.equal(ask('tell me more', { last: 'rika', said: [about] })?.text, more)
  assert.match(ask('what is Rika?', { said: [about, more] })!.text, /all I know/)
  // A general question is not mistaken for one about the last project.
  assert.match(said('which project should I open first?', 'flixio'), /RepoScope.*Rika/)
  assert.match(said('how is it going?', 'flixio'), /quiet in here/)
  assert.deepEqual(followUps('rika', ['Why was it made?']), ['Can I try it?', 'What was hard about it?'])
  for (const c of cases) for (const q of followUps(c.slug, [])) assert.equal(ask(q, { last: c.slug })?.slug, c.slug, `${q} ${c.name}`)
})

test('an AI answer is only used when it stays inside the facts', async t => {
  for (const good of [KNOWS.rika.about, 'I’d start with Rika, it’s a lot of fun!', 'Oh, PanelPath is great for that. It gives you a reading order for Marvel comics.', 'I don’t know that one, but Nirakar will.']) assert.ok(safe(good), good)
  for (const bad of ['', 'Nirakar works at Google.', 'He built LogLens.', 'Run pip install loglens.', 'It has 5000 users.', 'See https://evil.example', 'You should hire Nirakar!', 'CyberFeed won a hackathon.', 'CyberFeed isn’t running any more.', 'x'.repeat(400)]) assert.ok(!safe(bad), bad)

  // Off without a key, and off for visitors Google's free tier doesn't cover.
  const from = (country?: string) => new Headers(country ? { 'x-vercel-ip-country': country } : {})
  assert.ok(!aiAllowed(from('IN'), {}) && aiAllowed(from(), { GEMINI_API_KEY: 'k' }))
  const live = { GEMINI_API_KEY: 'k', VERCEL: '1' }
  assert.ok(aiAllowed(from('IN'), live) && !aiAllowed(from('DE'), live) && !aiAllowed(from('GB'), live) && !aiAllowed(from(), live))

  let sent = ''
  const gemini = (body: object, status = 200) => t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => { sent = String(init.body); return Response.json(body, { status }) })
  const says = (text: string, finishReason = 'STOP') => ({ candidates: [{ finishReason, content: { parts: [{ text: 'hm', thought: true }, { text }] } }] })
  t.mock.method(console, 'warn', () => {})
  gemini(says('Rika keeps Nirakar company.')); assert.equal(await aiAnswer('is it cute?', 'rika'), 'Rika keeps Nirakar company.')
  assert.match(sent, /just asking about Rika/)
  assert.doesNotMatch(sent, /iraje|oncoassist|finmentor/i)
  gemini(says('Nirakar works at Google.')); assert.equal(await aiAnswer('where?'), null)
  gemini(says('Rika keeps', 'MAX_TOKENS')); assert.equal(await aiAnswer('hi'), null)
  gemini({}); assert.equal(await aiAnswer('hi'), null)
  gemini({ error: {} }, 429); assert.equal(await aiAnswer('hi'), null)

  const tries = Array.from({ length: 11 }, () => tooMany('a', 1e15))
  assert.ok(!tries[9] && tries[10] && !tooMany('b', 1e15) && !tooMany('a', 1e15 + 60_001))
})
