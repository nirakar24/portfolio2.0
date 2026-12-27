import { aiAllowed, aiAnswer, tooMany } from '@/lib/ask-ai'

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

/** Says whether AI answers are on for this visitor, so the page only asks for them when it can get them. */
export async function GET(req: Request) {
  return reply({ on: aiAllowed(req.headers) })
}

/** The AI's answer, or a null text, in which case the page shows its own written answer. */
export async function POST(req: Request) {
  if (!aiAllowed(req.headers)) return reply({ text: null }, 403)
  if ((req.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return reply({ text: null }, 403)
  const { question, last } = (await req.json().catch(() => null)) ?? {}
  if (typeof question !== 'string' || !question.trim() || question.length > 200 || (last !== undefined && typeof last !== 'string')) return reply({ text: null }, 400)
  if (tooMany(req.headers.get('x-real-ip') ?? 'local')) return reply({ text: null }, 429)
  return reply({ text: await aiAnswer(question.trim(), last).catch(() => null) })
}
