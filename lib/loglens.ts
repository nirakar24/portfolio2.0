// LogLens's filter rules (loglens/filtering.py and tui/state.py) over sample log lines.
export const LEVELS = ['EMERG', 'ALERT', 'CRIT', 'ERROR', 'WARNING', 'NOTICE', 'INFO', 'DEBUG']
export type Log = { id: number; time: string; level: number; unit: string; pid?: number; message: string; raw?: unknown }
type Line = [level: number, unit: string, pid: number, message: string]

const START: Line[] = [
  [6, 'sshd.service', 2210, 'Accepted publickey for dev from 192.168.1.20 port 51514'],
  [4, 'nginx.service', 901, 'upstream response is buffered to a temporary file'],
  [3, 'nginx.service', 901, 'connect() failed (111: Connection refused) while connecting to upstream'],
  [6, 'systemd', 1, 'Started Daily package database refresh'],
  [3, 'sshd.service', 2198, 'Failed password for invalid user admin from 203.0.113.7 port 40022'],
  [5, 'sudo', 2154, 'dev : TTY=pts/1 ; COMMAND=/usr/bin/pacman -Syu'],
  [2, 'kernel', 0, 'Out of memory: Killed process 1893 (node) total-vm:4194304kB'],
  [4, 'kernel', 0, 'CPU2: Core temperature is above threshold, cpu clock is throttled'],
  [6, 'nginx.service', 901, 'signal process started'],
  [7, 'systemd', 1, 'app-worker.service: Installed new job as 1204'],
]
const STREAM: Line[] = [
  [6, 'nginx.service', 901, 'GET /api/health 200 3ms'],
  [4, 'sshd.service', 2241, 'Connection closed by 203.0.113.7 port 40110 [preauth]'],
  [6, 'systemd', 1, 'app-worker.service: Scheduled restart job, restart counter is at 1'],
  [3, 'nginx.service', 901, 'upstream timed out (110: Connection timed out) while reading response header'],
  [5, 'kernel', 0, 'usb 1-2: new high-speed USB device number 7'],
  [3, 'sshd.service', 2260, 'Failed password for root from 203.0.113.7 port 40188'],
]

const clock = (s: number) => [s / 3600, (s / 60) % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':')
const make = (id: number, [level, unit, pid, message]: Line): Log => ({ id, level, unit, pid, message, time: clock(34867 + id * 7) })

/** Newest first, as LogLens shows them. */
export const sampleLogs = START.map((l, i) => make(START.length - i, l))
export const nextLog = (logs: Log[]) => make(logs[0].id + 1, STREAM[logs[0].id % STREAM.length])

export const MAX_LINES = 1000
const WORDS: Record<string, number> = { emerg: 0, emergency: 0, panic: 0, alert: 1, crit: 2, critical: 2, fatal: 2, err: 3, error: 3, warn: 4, warning: 4, notice: 5, info: 6, debug: 7, trace: 7 }
const LEVEL_WORD = new RegExp(`\\b(${Object.keys(WORDS).join('|')})\\b`, 'i')
const SYSLOG = /^(?:\w{3} [ \d]\d \d\d:\d\d:\d\d|\d{4}-\d\d-\d\dT\S+) \S+ ([^\s:[\]]+)(?:\[(\d+)\])?: (.*)$/
const hms = (v: unknown) => /\d\d:\d\d:\d\d/.exec(String(v ?? ''))?.[0] ?? ''
const stamp = (ms: number) => (Number.isFinite(ms) && Math.abs(ms) < 8e15 ? hms(new Date(ms)) : '')
const valid = (n: unknown) => (n !== null && n !== '' && Number.isInteger(Number(n)) && Number(n) >= 0 && Number(n) <= 7 ? Number(n) : 6)

function parseLine(line: string, id: number): Log {
  let d: Record<string, unknown> | undefined
  try { const v = JSON.parse(line); if (v && typeof v === 'object' && !Array.isArray(v)) d = v } catch { /* plain text */ }
  if (d && ('MESSAGE' in d || 'PRIORITY' in d)) {
    return { id, raw: d, message: String(d.MESSAGE ?? ''), level: valid(d.PRIORITY ?? 6), unit: String(d._SYSTEMD_UNIT ?? d.SYSLOG_IDENTIFIER ?? ''), pid: Number(d._PID) || undefined, time: stamp(Number(d._SOURCE_REALTIME_TIMESTAMP ?? d.__REALTIME_TIMESTAMP) / 1000) }
  }
  if (d) {
    const level = d.level ?? d.severity
    const time = d.timestamp ?? d.time ?? d['@timestamp']
    return { id, raw: d, message: String(d.message || d.msg || d.log || ''), level: typeof level === 'string' ? WORDS[level.toLowerCase()] ?? 6 : valid(level ?? 6), unit: String(d.service ?? d.logger ?? ''), time: hms(time) || (time ? stamp(Number(time) * 1000) : '') }
  }
  // LogLens calls every plain line INFO. Here the level comes from the first level word in the line.
  const [, unit = '', pid, message = line] = SYSLOG.exec(line) ?? []
  return { id, raw: line, message, unit, pid: Number(pid) || undefined, level: WORDS[LEVEL_WORD.exec(message)?.[1].toLowerCase() ?? 'info'], time: hms(line) }
}

/** A pasted log: journalctl -o json, JSON lines, or plain text. Newest first, up to the last MAX_LINES. */
export const parseLog = (text: string) => text.split(/\r?\n/).filter(l => l.trim()).slice(-MAX_LINES).map(parseLine).reverse()

/** Every filter must match. A lower level number is more severe. */
export const filterLogs = (logs: Log[], f: { level: number; unit: string; keyword: string }) =>
  logs.filter(l => l.level <= f.level && (!f.unit || l.unit === f.unit) && l.message.toLowerCase().includes(f.keyword.toLowerCase()))
