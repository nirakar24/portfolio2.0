// The assistant's own answers. It talks like a friendly guide, not an engineer:
// a line or two in plain words, no commands, then the page to open or Nirakar to ask.
import { KNOWS, type Topic } from './knowledge.ts'
import { rank } from './rank.ts'
import { cases, more, skills } from './site.ts'

type Case = (typeof cases)[number]
/** `fixed` answers are always shown as written, even when the AI is on. */
export type Answer = { text: string; from?: { label: string; href: string }; about: string; slug?: Case['slug']; fixed?: boolean }
/** What has been said so far: the project being talked about, and the answers already given. */
export type Talk = { last?: string; said?: string[] }

const page = (c: Case) => ({ label: `Read the ${c.name} page`, href: `/work/${c.slug}` })
const project = (slug: Case['slug']) => cases.find(c => c.slug === slug)!
const list = (items: string[]) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

export const madeBy = (c: Case) => c.slug === 'cyberfeed'
  ? 'That was a team project. Nirakar did most of the back end and most of the architecture.'
  : `Nirakar did. ${c.name} was built from start to finish by one person.`
const getIt = (c: Case) => c.links.length ? `Sure, the ${c.name} page has the links near the top.`
  : c.slug === 'cyberfeed' ? KNOWS.cyberfeed.status! : `There’s no public link for ${c.name}, but its page shows you around.`
const howItWorks = (c: Case) => `I’ll be honest, I’m not the technical one here. The ${c.name} page walks you through how it works.`

// What a question about a project is after. The first match wins, and anything else gets the general line.
const ASKS: [RegExp, Topic | 'made' | 'link' | 'how'][] = [
  [/\b(parts?|components?|hardware|sensors?|inside|made of|assembled?)\b/, 'parts'],
  [/\b(music|songs?|tracks?|spotify)\b/, 'music'],
  [/\b(role|did (you|he|she|they|nirakar) do|your part|contribut\w*|responsib\w*|led?|leader|who (made|built|created|wrote)|alone|team)\b/, 'made'],
  [/\b(free|cost|price|pay|paid|expensive|how much)\b/, 'price'],
  [/\b(safe|safety|private|privacy|secure|upload\w*|leaks?)\b/, 'safe'],
  [/\b(who|whom)\b.*\bfor\b|\bfor who(m)?\b|\bwho (uses?|needs?|would)\b|\baudience\b/, 'who'],
  [/\b(you|nirakar|they)\b.*\blearn\b|\b(learned|learnt|taught)\b|\bteach (you|nirakar)\b/, 'learned'],
  [/^\s*(but |and |so )?why\b|\b(reason|inspir\w*|motivat\w*|idea (behind|for|come)|purpose|come up with)\b|\bproblems?\b.*\b(solves?|fix(es)?)\b|\bsolves?\b/, 'why'],
  [/\b(hard(est)?|difficult\w*|challeng\w*|tough\w*|tricky|struggl\w*|problems?)\b/, 'hard'],
  [/\b(next|improve\w*|future|missing|plans?|add|better|limit\w*|weak\w*|wrong with)\b/, 'next'],
  [/\b(when|what year|how old|how long ago|date)\b/, 'when'],
  [/\b(offline|internet|browser|platforms?)\b|\b(on|for|supports?|needs?)\b.*\b(windows|mac(os)?|linux|android|iphone|ios|phone|laptop|device)\b|\b(runs?|works?) on\b/, 'runs'],
  [/\b(finished|done|complete[d]?|live|online|running|released?|published|available|ready|real|still|exists?|status)\b/, 'status'],
  [/\b(link|github|repo|repository|source|install|download|demo|try|url|website|site|get it|get one|buy|see it|use it|open it)\b|\b(see|view|show|read|where)\b.*\bcode\b/, 'link'],
  [/\b(stack|tech\w*|languages?|frameworks?|built with|made with|written in|tools?|uses?|architecture|algorithm|api|database|commands?)\b|\bhow\b.*\b(works?|built|build|made|does|do)\b/, 'how'],
]

// The words that carry a question's meaning, cut down so that "films" also finds "film".
const PLAIN = new Set('the and for are you your was were what whats does did how who which this that these can could would should tell show know about used use uses like have has had get give please some something any anything more really just explain describe project projects app thing one its it\'s with from into there here nirakar they them not but all long much many kind sort very good time something build built made read'.split(' '))
const meaningful = (s: string) => (s.toLowerCase().replace(/['’]s\b/g, '').match(/[a-z0-9#+']+/g) ?? []).filter(w => (w.length > 2 || w === 'ai') && !PLAIN.has(w))
const content = (s: string) => new Set(meaningful(s).map(w => (w.length > 3 ? w.replace(/(ing|ed|es|s)$/, '') : w)))

/** The line of a project's that shares the most words with the question, if any does. */
function closest(c: Case, question: string) {
  const wanted = content(question)
  const scored = Object.values(KNOWS[c.slug]).map(line => ({ line, score: [...content(line)].filter(w => wanted.has(w)).length }))
  const best = scored.reduce((a, b) => (b.score > a.score ? b : a))
  return { line: best.score ? best.line : undefined, score: best.score, asked: wanted.size }
}

const tell = (c: Case, { said = [] }: Talk): Answer => ({
  text: [KNOWS[c.slug].about, KNOWS[c.slug].more].find(line => !said.includes(line)) ?? `That’s about all I know on ${c.name}. The page has the rest, or you can ask Nirakar.`,
  from: page(c), about: c.name, slug: c.slug,
})

function answerAbout(c: Case, rest: string, talk: Talk): Answer {
  const topic = ASKS.find(([when, t]) => when.test(rest) && (!['parts', 'music'].includes(t) || KNOWS[c.slug][t as Topic]))?.[1]
  const base = { from: page(c), about: c.name, slug: c.slug }
  if (!topic) {
    const { line, asked } = closest(c, rest)
    if (!asked) return tell(c, talk)
    return { ...base, text: line ?? `I’m not sure about that one. The ${c.name} page might say, and Nirakar certainly can.` }
  }
  if (topic === 'made') return { ...base, text: madeBy(c), fixed: true }
  if (topic === 'link') return { ...base, text: getIt(c), fixed: true }
  if (topic === 'how') return { ...base, text: howItWorks(c) }
  return { ...base, text: KNOWS[c.slug][topic] ?? 'Good question, but I don’t know that one. Nirakar will.' }
}

const FOLLOW: [string, Topic | null][] = [['Why was it made?', 'why'], ['Can I try it?', null], ['What was hard about it?', 'hard'], ['Who is it for?', 'who'], ['What’s next for it?', 'next']]
/** Two things worth asking next about a project. */
export const followUps = (slug: Case['slug'], asked: string[]) =>
  FOLLOW.filter(([q, topic]) => !asked.includes(q) && (!topic || KNOWS[slug][topic])).slice(0, 2).map(([q]) => q)

// Single technologies named in the skills list, such as "Docker" or "C#".
const tools = skills.flatMap(([, v]) => v.split(/, | and /)).filter(t => !/ (LE|Core|APIs)$|^[A-Z][a-z]+ and|retrieval|embeddings|^Search/.test(t))
const has = (text: string, tool: string) => new RegExp(`(^|[^a-z0-9.#+])${tool.toLowerCase().replace(/[.+]/g, '\\$&')}($|[^a-z0-9#+])`).test(text.toLowerCase())

const work = { label: 'See the projects', href: '/#work' }
const SMALL_TALK: [RegExp, Answer][] = [
  [/\b(salary|ctc|wages?|income|earn(s|ing|ings)?|net worth|rich|charge|married|are you single|wife|husband|girlfriend|boyfriend|religio\w*|caste|politic\w*|password|how (old|tall) (are|is) (you|nirakar)|(your|nirakar's) (age|address|birthday|family|weight|height)|where (do|does) (you|nirakar) live)\b/, { text: 'That’s a personal one, so I’ll leave it to Nirakar. I’m much better on the projects.', from: work, about: 'something on your portfolio' }],
  [/^(hi|hello|hey|yo|namaste|good (morning|afternoon|evening))\b(?!.*\b(what|who|how|which|can|does|is)\b)/, { text: 'Hello! Nice to have you here. Pick a project and I’ll tell you about it.', about: 'your work' }],
  [/\bhow are you\b|\bhow( i|.?)s it going\b|\bwhat.?s up\b/, { text: 'Doing well, thanks. It’s quiet in here, so ask me about any of the projects.', about: 'your work' }],
  [/^(thanks?|thank you|thx|cool|nice|great|awesome|ok(ay)?|bye|goodbye)\b/, { text: 'Any time. Have a look around, and shout if something catches your eye.', about: 'your work' }],
  [/\b(are|r) (you|u)\b.*\b(real|human|person|bot|robot|ai|nirakar|chatgpt|gemini)\b|\b(who|what) are you$|\byour name\b|\bis this (an? )?(ai|bot|real|human|person|program)\b/, { text: 'I’m a small program that lives on this page and points people the right way. The projects are the real thing.', from: work, about: 'your work' }],
  [/\bwhat (can|do) you (do|know)\b|\bhelp me\b|^help$/, { text: 'I can tell you what each project is, why it exists and where to look. For anything deeper, Nirakar is the one to ask.', from: work, about: 'your work' }],
  [/\bjokes?\b|\bfunny\b|\bmake me laugh\b/, { text: 'I had a good one about time zones, but you’d get it an hour late.', from: page(project('timeguard')), about: 'TimeGuard' }],
  [/\b(contact|e-?mail|reach|message (you|nirakar)|get in touch|linkedin|talk to|phone number|call (you|nirakar)|(build|make|design) (me|us|something for))\b/, { text: 'Email is best, and there’s a phone number too. Both are at the bottom of every page.', from: { label: 'Go to contact', href: '/#contact' }, about: 'your work' }],
]
const GENERAL: [RegExp, Answer][] = [
  [/\b(hardest|toughest|biggest challenge|most (difficult|complex|complicated|challenging|ambitious))\b/, { text: 'CyberFeed was one of the hardest. There was a lot to figure out along the way.', from: page(project('cyberfeed')), about: 'CyberFeed', slug: 'cyberfeed' }],
  [/\b(first (project|thing|program|app)|(start|began|begin|learn)\w* (to )?(program|cod)\w*|get into)\b/, { text: 'A music player, back in March 2022. Nirakar loves music and wanted a first project that was fun to use.', from: { label: 'See the whole journey', href: '/#journey' }, about: 'how you learned' }],
  [/\b(open|start|see|look|try|check)\w* (at )?first\b|\b(best|favou?rite|coolest)( (one|project|work|thing|app)\b|$)|\b(proud|you recommend|recommend (me )?(a|one)|most (useful|interesting|impressive)|where (do|should) i start)\b/, { text: 'Start with RepoScope if you like code, or Rika if you like gadgets. You can’t go wrong with either.', from: work, about: 'your projects' }],
  [/\b(resume|résumé|cv)\b/, { text: 'There’s no résumé here, but the experience section tells the same story.', from: { label: 'See experience', href: '/#experience' }, about: 'your experience' }],
  [/\b(jobs?|works? (as|at|for)|where (do|does) \w+ work|experience|career|company|employ\w*|day job|do for a living)\b/, { text: 'Nirakar is a software engineer, and has been building websites for clients on the side since 2023.', from: { label: 'See experience', href: '/#experience' }, about: 'your experience', fixed: true }],
  [/\b(latest|newest|most recent|working on|these days|right now|currently|lately)\b/, { text: 'Electronics, lately. Rika is the newest project here.', from: page(project('rika')), about: 'Rika', slug: 'rika' }],
  [/\b(hobb(y|ies)|free time|for fun|interests?|music|enjoys?|passion\w*)\b/, { text: 'Music, for one. The very first project was a music player.', from: { label: 'See the whole journey', href: '/#journey' }, about: 'how you learned' }],
  [/\b(fun|play with|bored|games?|interactive|puzzle)\b/, { text: 'Try the ChessSaga window on the home page. There’s a puzzle waiting for you.', from: work, about: 'your projects' }],
  [/\b(this|the|your) (web)?(site|page|portfolio)\b/, { text: 'Nirakar built this site too. The windows on the home page are small working versions of the projects, so go ahead and press things.', from: work, about: 'this site' }],
  [/\b(teach\w*|taught|students?|mentor\w*)\b/, { text: 'Yes, a little. Nirakar wrote material for students who were building their first web app.', from: { label: 'See the whole journey', href: '/#journey' }, about: 'your teaching' }],
  [/\b(clients?|freelanc\w*|businesses)\b/, { text: 'Nirakar has been building websites for clients on the side since 2023. ChessSaga is the biggest one here.', from: page(project('chesssaga')), about: 'your client work', slug: 'chesssaga' }],
  [/\b(hackathons?|awards?|competitions?|prizes?)\b/, { text: 'A few! Finalist at Smart India Hackathon 2024, runner-up at Logithon 2024 and top 5 at Codethon 2023.', from: { label: 'See the results', href: '/#experience' }, about: 'your hackathons', fixed: true }],
  [/\b(education|degree|college|university|stud(y|ied))\b/, { text: 'Nirakar studied AI and data science at the University of Mumbai and finished in 2025.', from: { label: 'See education', href: '/#experience' }, about: 'your degree' }],
  [/\b(skills?|tech|tech stack|technolog(y|ies)|good at|languages?)\b/, { text: 'Websites, the systems behind them, AI and, lately, electronics. The full list is on the home page.', from: { label: 'See the skills', href: '/#about' }, about: 'your skills' }],
  [/\bwho\b.*\b(nirakar|this|made|built)\b|\babout (you|nirakar|yourself)\b|\bintroduce\b|\bwho is (he|she)\b|\bwhat kind of person\b|\bdescribe nirakar\b|\bwhat.?s nirakar like\b/, { text: 'Nirakar is a software engineer who likes building things people can actually open and use. Lately that includes gadgets.', from: { label: 'Read more', href: '/#about' }, about: 'your work' }],
  [/\bprojects?\b.*\b(ai|llms?|machine learning)\b|\bai projects?\b/, { text: 'RepoScope, CyberFeed and Translations all have some AI in them.', from: work, about: 'your AI projects' }],
  [/\b(all|which|what|list|main|your|how many)\b.*\bprojects?\b( (are|have|did|do) (you|there|here)( (built?|made?|have|done?))?)?$/, { text: `There are ${cases.length} with their own page: ${list(cases.map(c => c.name))}.`, from: work, about: 'your projects' }],
]
/** Every general line, for the AI to draw on. */
export const generalLines = GENERAL.map(([, a]) => a.text)

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const names = (c: Case) => [c.slug, c.name, c.fullName].map(squash)

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++)
    row = row.reduce<number[]>((next, up, j) => [...next, j ? Math.min(up + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], [])
  return row[b.length]
}

/** The project a question names, even with a typo, and the question without that name. */
function findProject(q: string): { c: Case; rest: string } | undefined {
  // The name is taken out so that "repo" in "how does Repo Scope work" isn't read as asking for the repository.
  const flat = squash(q)
  const exact = cases.find(c => names(c).some(n => flat.includes(n)))
  if (exact) return { c: exact, rest: q.replace(new RegExp(names(exact).map(n => [...n].join('[\\s-]*')).join('|'), 'g'), ' ') }
  const words = q.split(/[^a-z0-9]+/).filter(Boolean)
  for (const size of [1, 2]) for (let i = 0; i + size <= words.length; i++) {
    const guess = words.slice(i, i + size).join('')
    const c = cases.find(({ slug }) => slug.length > 5 && slug !== 'translations' && distance(guess, slug) <= (slug.length > 8 ? 2 : 1))
    if (c) return { c, rest: [...words.slice(0, i), ...words.slice(i + size)].join(' ') }
  }
  const c = /\btranslat/.test(q) ? project('translations') : undefined
  return c && { c, rest: q }
}

export function ask(question: string, talk: Talk = {}): Answer | null {
  const q = question.toLowerCase().replace(/’/g, "'").replace(/[?!.\s]+$/, '')
  const both = cases.filter(c => names(c).some(n => squash(q).includes(n)))
  if (both.length > 1) return { text: 'Those are two very different things. Ask me about one at a time and I’ll keep up.', from: work, about: list(both.map(c => c.name)) }
  const named = findProject(q)
  if (named) return answerAbout(named.c, named.rest, talk)
  const other = more.find(m => squash(q).includes(squash(m.name)))
  if (other) return { text: `${other.name} is another website Nirakar built for a client. It’s online, so have a look.`, from: other.link, about: other.name }

  const small = SMALL_TALK.find(([when]) => when.test(q))?.[1]
  if (small) return { ...small, fixed: true }

  // "Why was it made?" and "tell me more" are about the project we were just talking about.
  const last = cases.find(c => c.slug === talk.last)
  const again = /^((tell|show) me |anything |something |and |what |any )?(more|else)\b|^go on$/.test(q)
  if (last && (again || /\b(it|its|it's|(this|that) (one|project))\b|^(but |and |so )?(why|when|how|how come)$/.test(q))) return again ? tell(last, talk) : answerAbout(last, q, talk)
  if (again) return { text: 'Happy to. Which project?', from: work, about: 'your projects', fixed: true }

  const tool = tools.find(t => has(q, t))
  if (tool) {
    const using = cases.filter(c => has(c.stack, tool))
    return {
      text: using.length ? `Yes, Nirakar uses ${tool}. You can see it in ${list(using.map(c => c.name))}.` : `Yes, ${tool} is on Nirakar’s list of skills.`,
      from: using.length ? page(using[0]) : { label: 'See the skills', href: '/#about' },
      about: tool, slug: using[0]?.slug,
    }
  }
  const general = GENERAL.find(([when]) => when.test(q))?.[1]
  if (general) return general

  // Nothing matched by name or topic, so search the site, then the assistant's own lines, for the closest project.
  // Most of the words must fit it. One loose match would answer "write me a poem" with a project.
  const asked = [...new Set(meaningful(q))]
  const hit = rank(asked.join(' '), 6).find(h => h.share >= 45 && h.href.startsWith('/work/')
    && asked.filter(w => rank(w, 99).some(r => r.href === h.href)).length > asked.length / 2)
  const found = cases.find(c => `/work/${c.slug}` === hit?.href)
    ?? cases.map(c => ({ c, ...closest(c, q) })).filter(m => m.score > 1 && m.score > m.asked / 2).sort((a, b) => b.score - a.score)[0]?.c
  return found ? tell(found, talk) : null
}
