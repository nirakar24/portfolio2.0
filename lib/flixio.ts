// Flixio's recommender (movies/views.py): TF-IDF over each film's text, then cosine similarity.
// The descriptions are written for this demo, and common words are left out.
export const films: [title: string, genre: string, about: string][] = [
  ['Interstellar', 'Science Fiction, Drama', 'A pilot leaves his daughter behind and travels through space to find humanity a new home.'],
  ['The Martian', 'Science Fiction, Adventure', 'An astronaut stranded alone on Mars uses science to survive until a rescue mission returns.'],
  ['Gravity', 'Science Fiction, Thriller', 'Two astronauts drift in space after debris destroys their shuttle.'],
  ['Arrival', 'Science Fiction, Drama', 'A linguist learns the language of alien visitors before nations go to war.'],
  ['Inception', 'Science Fiction, Action', 'A thief who steals secrets from dreams plans one last heist inside a mind.'],
  ['The Matrix', 'Science Fiction, Action', 'A hacker learns that reality is a simulation run by machines and joins the war against them.'],
  ['Dhoom 2', 'Action, Thriller', 'Police chase a master thief who plans each heist in disguise.'],
  ['Ocean’s Eleven', 'Crime, Thriller', 'A thief gathers a team for a heist on three casinos in one night.'],
  ['Heat', 'Crime, Drama', 'A detective hunts a careful thief as his team plans a final bank heist.'],
  ['Andhadhun', 'Crime, Thriller', 'A pianist who pretends to be blind becomes tangled in a murder.'],
  ['Drishyam', 'Crime, Thriller', 'A father builds a perfect alibi to protect his family from a murder investigation.'],
  ['Kahaani', 'Mystery, Thriller', 'A pregnant woman searches Kolkata for her missing husband.'],
  ['Gone Girl', 'Mystery, Thriller', 'A wife goes missing and her husband becomes the suspect in a murder investigation.'],
  ['Dangal', 'Drama, Sport', 'A father trains his daughters to become champion wrestlers.'],
  ['Chak De! India', 'Drama, Sport', 'A disgraced hockey captain trains the national women’s team to become world champions.'],
  ['Bhaag Milkha Bhaag', 'Drama, Sport', 'A runner who lost his family becomes a national champion.'],
  ['Rocky', 'Drama, Sport', 'A small-time boxer trains for one fight against the world champion.'],
  ['Taare Zameen Par', 'Drama, Family', 'An art teacher sees that a struggling boy at school has dyslexia.'],
  ['3 Idiots', 'Comedy, Drama', 'Two friends search for a college classmate who taught them to think for themselves.'],
  ['Dead Poets Society', 'Drama', 'A teacher inspires his students to think for themselves at a strict school.'],
  ['Zindagi Na Milegi Dobara', 'Comedy, Adventure', 'Three friends take a road trip across Spain and face their fears.'],
  ['Dil Chahta Hai', 'Comedy, Romance', 'Three friends drift apart after college as they fall in love.'],
  ['Whiplash', 'Drama, Music', 'A young drummer is pushed to the edge by a ruthless music teacher.'],
  ['Rockstar', 'Drama, Music', 'A college singer finds fame in music and heartbreak in love.'],
]

const STOP = new Set('a after against an and apart are as at be before behind by each for from go goes has he her his in inside is it of on one or that the their them themselves then they three to two until up was who with'.split(' '))
const words = (s: string) => (s.toLowerCase().match(/\w\w+/g) ?? []).filter(w => !STOP.has(w))

const docs = films.map(f => words(f.join(' ')))
const spread = new Map<string, number>()
for (const d of docs) for (const w of new Set(d)) spread.set(w, (spread.get(w) ?? 0) + 1)
// Same weighting as scikit-learn's TfidfVectorizer: smoothed idf, then each film scaled to length 1.
const vectors = docs.map(d => {
  const v = new Map<string, number>()
  for (const w of d) v.set(w, (v.get(w) ?? 0) + Math.log((1 + docs.length) / (1 + spread.get(w)!)) + 1)
  const size = Math.hypot(...v.values())
  return new Map([...v].map(([w, x]) => [w, x / size]))
})

/** The most similar films, with the shared words that counted most. */
export const similar = (i: number, limit = 3) =>
  vectors
    .map((v, j) => {
      const shared = [...vectors[i]].flatMap(([w, x]) => (v.has(w) ? [[w, x * v.get(w)!] as const] : [])).sort((a, b) => b[1] - a[1])
      return { film: films[j], j, score: shared.reduce((n, [, x]) => n + x, 0), shared: shared.slice(0, 4).map(([w]) => w) }
    })
    .filter(r => r.j !== i && r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
