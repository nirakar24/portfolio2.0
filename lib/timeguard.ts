// TimeGuard's clock-change check, worked out exactly from the browser's own time zone data.
const formats = new Map<string, Intl.DateTimeFormat>()

/** What a wall clock in `zone` shows at an instant, written as if it were UTC. */
function wall(at: number, zone: string) {
  let f = formats.get(zone)
  if (!f) formats.set(zone, (f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })))
  const p = Object.fromEntries(f.formatToParts(at).map(x => [x.type, Number(x.value)]))
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
}

const HOUR = 3600e3
/** Every instant when clocks in `zone` show `local`: none if it is skipped, two if it repeats. */
function instants(local: number, zone: string) {
  const [before, after] = [local - 24 * HOUR, local + 24 * HOUR].map(t => wall(t, zone) - t)
  return { found: [...new Set([local - before, local - after])].filter(t => wall(t, zone) === local).sort((a, b) => a - b), shift: Math.abs(after - before) / 60e3 }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const clock = (t: number) => new Date(t).toISOString().slice(11, 16)
const day = (t: number) => { const d = new Date(t); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` }

export type Check = {
  state: 'ok' | 'skipped' | 'twice' | 'invalid'
  shift: number // minutes the clocks move
  there: { clock: string; day: string }[]
  change?: { day: string; year: number; clock: string } // first week a weekly meeting lands at another time there
}

export function check(value: string, zone: string, other: string): Check {
  const local = Date.parse(`${value}Z`)
  const year = new Date(local).getUTCFullYear()
  if (!(year >= 1970 && year <= 2099)) return { state: 'invalid', shift: 0, there: [] }
  const { found, shift } = instants(local, zone)
  const there = found.map(t => wall(t, other)).map(t => ({ clock: clock(t), day: day(t) }))
  const state = !found.length ? 'skipped' : found.length > 1 ? 'twice' : 'ok'
  if (state !== 'ok') return { state, shift, there }
  for (let week = 1; week <= 52; week++) {
    const next = local + week * 7 * 24 * HOUR
    const [at] = instants(next, zone).found
    if (at === undefined) continue
    const now = clock(wall(at, other))
    if (now !== there[0].clock) return { state, shift: 0, there, change: { day: day(next), year: new Date(next).getUTCFullYear(), clock: now } }
  }
  return { state, shift: 0, there }
}
