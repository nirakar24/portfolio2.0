// Copied from PanelPath (packages/shared/src/recommend.ts) so the demo runs the real rules.
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export interface WizardAnswers {
  familiarity: 'MOVIES' | 'FEW' | 'FAMILIAR' | 'NEW'
  interests: string[]
  scope: 'SHORT' | 'BALANCED' | 'COMPREHENSIVE'
  goal: string
}

/**
 * Deterministic, rule-based recommendation (PRD 4.2). Paths opt into wizard answers through
 * editorial tags: `interest:XMEN`, `goal:SECRET_WARS`, etc.
 */
export interface Candidate {
  id: number
  slug: string
  title: string
  difficulty: Difficulty
  tags: string[]
  issueCount: number
  continuity: string | null // continuity identifier, e.g. earth-616
}

export interface Recommendation<C extends Candidate = Candidate> { path: C; score: number; reasons: string[] }

const INTEREST_LABEL: Record<string, string> = {
  AVENGERS: 'the Avengers and superhero teams',
  STREET: 'Spider-Man and street-level heroes',
  XMEN: 'the X-Men and mutants',
  COSMIC: 'the Fantastic Four and cosmic stories',
  VILLAINS: 'villains like Thanos and Doctor Doom',
  MULTIVERSE: 'the multiverse and alternate realities',
  EVERYTHING: 'a broad tour of Marvel',
}
const GOAL_LABEL: Record<string, string> = {
  FIRST_COMIC: 'finding your first Marvel comic',
  UNDERSTAND: 'understanding the Marvel Universe',
  EVENTS: 'following major events',
  CHARACTERS: 'following specific characters',
  SECRET_WARS: 'building up to Secret Wars (2015)',
  MULTIVERSE: 'exploring the multiverse',
}

export function scopeOf(issueCount: number) {
  return issueCount <= 30 ? 'SHORT' : issueCount <= 120 ? 'BALANCED' : 'COMPREHENSIVE'
}
const SCOPE_RANK = { SHORT: 0, BALANCED: 1, COMPREHENSIVE: 2 } as const

function score(a: WizardAnswers, p: Candidate): Recommendation {
  const reasons: string[] = []
  const tags = new Set(p.tags)
  let s = 0

  for (const i of a.interests) {
    if (tags.has(`interest:${i}`)) { s += 3; reasons.push(`Covers ${INTEREST_LABEL[i]}, which you picked.`) }
  }
  if (a.interests.includes('EVERYTHING')) s += 1
  if (tags.has(`goal:${a.goal}`)) { s += 4; reasons.push(`Built for ${GOAL_LABEL[a.goal]}.`) }

  const gap = Math.abs(SCOPE_RANK[scopeOf(p.issueCount)] - SCOPE_RANK[a.scope])
  if (gap === 0) { s += 2; reasons.push(`Its length (about ${p.issueCount} issues) fits how much you want to read.`) }
  if (gap === 2) s -= 2

  const newcomer = a.familiarity === 'NEW' || a.familiarity === 'MOVIES'
  if (newcomer) {
    if (p.difficulty === 'BEGINNER') { s += 3; reasons.push('Beginner-friendly: no prior comics knowledge needed.') }
    if (p.difficulty === 'ADVANCED') s -= 4
  } else if (a.familiarity === 'FEW') {
    if (p.difficulty === 'INTERMEDIATE') { s += 2; reasons.push('A good next step after your first few comics.') }
    if (p.difficulty === 'ADVANCED') s -= 1
  } else {
    if (p.difficulty === 'ADVANCED') { s += 2; reasons.push('Rewards your existing Marvel knowledge.') }
    if (p.difficulty === 'BEGINNER') s -= 1
  }

  // Continuity compatibility: multiverse goals favour non-616 paths, everyone else the main universes.
  const mainline = p.continuity === 'earth-616' || p.continuity === 'earth-1610'
  if (a.goal === 'MULTIVERSE' && !mainline && p.continuity) { s += 2; reasons.push('Explores realities beyond the main universe.') }
  if (a.goal !== 'MULTIVERSE' && mainline) s += 1

  return { path: p, score: s, reasons }
}

export function recommend<C extends Candidate>(answers: WizardAnswers, paths: C[]) {
  const ranked = paths
    .map((p) => score(answers, p) as Recommendation<C>)
    .sort((x, y) => y.score - x.score || x.path.issueCount - y.path.issueCount || x.path.slug.localeCompare(y.path.slug))
  const [primary, ...rest] = ranked
  if (primary && primary.reasons.length === 0) primary.reasons.push('The closest match to your answers in our current catalogue.')
  return { primary: primary ?? null, alternatives: rest.slice(0, 2) }
}
