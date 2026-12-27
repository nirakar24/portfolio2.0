// RepoScope's file splitting and keyword ranking (reposcope/chunker.py and retrieval.py), for a file the visitor picks.
export type Chunk = { path: string; language: string; kind: string; name: string; start: number; end: number; text: string }

const LANGUAGES: Record<string, string> = {
  py: 'python', js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', cs: 'csharp', md: 'markdown', json: 'json',
  yaml: 'yaml', yml: 'yaml', toml: 'toml', css: 'css', scss: 'scss', html: 'html', txt: 'text', csproj: 'xml', sql: 'sql',
}
const JS = /^\s*(?:export\s+)?(?:default\s+)?(?:(?<kind>class|function)\s+(?<name>[A-Za-z_$][\w$]*)|(?:const|let|var)\s+(?<var>[A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>)/gm
const SYMBOLS: Record<string, RegExp> = {
  python: /^\s*(?<kind>def|async\s+def|class)\s+(?<name>[A-Za-z_][A-Za-z0-9_]*)/gm,
  javascript: JS,
  typescript: JS,
  csharp: /^\s*(?:\[[^\]]+\]\s*)*(?:(?:public|private|protected|internal|static|sealed|abstract|async|partial|virtual|override|readonly|required)\s+)*(?:(?<kind>class|interface|record|struct|enum)\s+(?<name>[A-Za-z_][A-Za-z0-9_]*)|[A-Za-z_][A-Za-z0-9_<>,[\]?.]*\s+(?<method>[A-Za-z_][A-Za-z0-9_]*)\s*\([^;{}]*\)\s*(?:where\s+[^{]+)?\{?)/gm,
}
const lineOf = (text: string, at: number) => text.slice(0, at).split('\n').length

export function chunkFile(path: string, source: string): Chunk[] {
  const text = source.replace(/\r\n?/g, '\n')
  const lines = text.replace(/\n$/, '').split('\n')
  const language = LANGUAGES[path.split('.').pop()!.toLowerCase()] ?? 'text'
  const chunks: Chunk[] = []
  const add = (kind: string, name: string, start: number, end: number) => {
    const body = lines.slice(start - 1, end).join('\n').trim()
    if (body) chunks.push({ path, language, kind, name, start, end, text: body })
  }

  const found = SYMBOLS[language] ? [...text.matchAll(SYMBOLS[language])] : []
  found.forEach((m, i) => {
    const g = m.groups!
    const kind = g.method ? 'method' : !g.kind || /def$/.test(g.kind) ? 'function' : g.kind
    add(kind, g.name ?? g.var ?? g.method, lineOf(text, m.index), i + 1 < found.length ? lineOf(text, found[i + 1].index) - 1 : lines.length)
  })
  // No functions or classes: blocks of 80 lines that overlap by 15.
  if (!chunks.length) for (let i = 0; i < lines.length; i += 65) add('block', 'block', i + 1, Math.min(i + 80, lines.length))
  return chunks
}

function tokenize(text: string) {
  const out: string[] = []
  for (const raw of text.replace(/(?<=[a-z0-9])(?=[A-Z])/g, ' ').match(/[A-Za-z_][A-Za-z0-9_]*|[0-9]+/g) ?? []) {
    const t = raw.toLowerCase()
    if (t.length <= 1) continue
    out.push(t)
    if (t.endsWith('ing') && t.length > 5) out.push(t.slice(0, -3), `${t.slice(0, -3)}e`)
    if (t.endsWith('ed') && t.length > 4) out.push(t.slice(0, -2), `${t.slice(0, -2)}e`)
    if (t.endsWith('s') && t.length > 3) out.push(t.slice(0, -1))
  }
  return out
}

/** Splitting the words is the slow part, so it happens once per file and not on every key press. */
export function indexChunks(chunks: Chunk[]) {
  const docs = chunks.map(chunk => {
    const words = tokenize([chunk.path, chunk.language, chunk.kind, chunk.name, chunk.text].join('\n'))
    const counts = new Map<string, number>()
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1)
    const boosts = ([[chunk.name, 2], [chunk.path, 1], [chunk.kind, 0.5], [chunk.language, 0.5]] as const).map(([s, n]) => [new Set(tokenize(s)), n] as const)
    return { chunk, counts, boosts, size: words.length }
  })
  const seen = new Map<string, number>()
  for (const d of docs) for (const w of d.counts.keys()) seen.set(w, (seen.get(w) ?? 0) + 1)
  const avg = docs.reduce((n, d) => n + d.size, 0) / Math.max(docs.length, 1)

  return (query: string, limit = 3) => {
    const terms = tokenize(query)
    return docs
      .map(({ chunk, counts, boosts, size }) => {
        let score = 0
        for (const t of terms) {
          const tf = counts.get(t)
          if (tf) score += (Math.log(1 + (docs.length - seen.get(t)! + 0.5) / (seen.get(t)! + 0.5)) * tf * 2.5) / (tf + 1.5 * (0.25 + (0.75 * size) / Math.max(avg, 1)))
          for (const [words, n] of boosts) if (words.has(t)) score += n
        }
        return { chunk, score }
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
  }
}
