'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ask, followUps, type Answer } from '@/lib/ask'
import { EMAIL } from '@/lib/site'

const IDEAS = ['Which project should I open first?', 'What is Rika?', 'What was the hardest one?', 'Who is Nirakar?']
const NONE: Answer = { text: 'I’m not sure about that one. I mostly know Nirakar’s projects, so try me on those.', about: 'your work' }
type Turn = { question: string; answer: Answer; waiting?: boolean }

async function fromAI(question: string, last?: string): Promise<string | null> {
  const res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, last }), signal: AbortSignal.timeout(9000) })
  return res.ok ? (await res.json()).text : null
}

export function Ask() {
  const box = useRef<HTMLDialogElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [ai, setAI] = useState<boolean>() // unknown until the server says so, and off until then

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [turns])

  const open = () => {
    box.current?.showModal()
    if (ai === undefined) fetch('/api/ask').then(r => r.json()).then(r => setAI(r.on === true)).catch(() => {})
  }
  const last = turns.findLast(t => t.answer.slug)?.answer.slug
  const waiting = turns.at(-1)?.waiting
  const send = async (question: string) => {
    const q = question.trim()
    if (!q || waiting) return
    const answer = ask(q, { last, said: turns.map(t => t.answer.text) }) ?? NONE
    const thinking = !!ai && !answer.fixed
    setTurns(t => [...t, { question: q, answer, waiting: thinking }])
    setText('')
    if (!thinking) return
    // If the AI is busy, slow or strays from the facts, the written answer is shown instead.
    const better = await fromAI(q, last).catch(() => null)
    setTurns(t => t.map((turn, i) => (i === t.length - 1 ? { ...turn, waiting: false, answer: better ? { ...answer, text: better } : answer } : turn)))
  }
  const close = () => box.current?.close()
  const ideas = !turns.length ? IDEAS : !waiting && last ? followUps(last, turns.map(t => t.question)) : []

  return (
    <>
      <button type="button" className="ask-open" aria-label="Ask Nirakar’s assistant" title="Ask me anything" onClick={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.6-2.7A7.5 7.5 0 1 1 20 11.5Z" /><path d="M9.2 11.5h.01M12.5 11.5h.01M15.8 11.5h.01" /></svg>
      </button>
      <dialog ref={box} className="ask" aria-labelledby="ask-title" onClick={e => { if (e.target === box.current) close() }}>
        <div className="ask-in">
          <div className="titlebar"><b id="ask-title">Nirakar’s assistant</b><button type="button" className="chip" onClick={close}>Close</button></div>
          <div className="ask-log" role="log" aria-label="Conversation" tabIndex={0}>
            <p>Hi, I’m a small guide to this site. I keep it short, and the project pages have the details. When I’m stuck, I search with <Link href="/work/reposcope" onClick={close}>RepoScope</Link>.</p>
            {turns.map(({ question, answer, waiting }, i) => (
              <div key={i} className="turn">
                <p className="asked">{question}</p>
                <p className={waiting ? 'muted' : undefined}>{waiting ? 'Thinking…' : answer.text}</p>
                {!waiting && <div className="links">
                  {answer.from && <Link href={answer.from.href} onClick={close}>{answer.from.label}</Link>}
                  <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`A question about ${answer.about}`)}`}>Ask Nirakar</a>
                </div>}
              </div>
            ))}
            <div ref={end} />
          </div>
          {ideas.length > 0 && <div className="row ask-ideas">{ideas.map(t => <button key={t} type="button" className="chip" onClick={() => send(t)}>{t}</button>)}</div>}
          <form onSubmit={e => { e.preventDefault(); send(text) }}>
            <input className="field" aria-label="Your question" aria-describedby="ask-note" placeholder="Type a question" value={text} maxLength={200} autoComplete="off" autoFocus onChange={e => setText(e.target.value)} />
            <button className="btn" disabled={!text.trim() || waiting}>Ask</button>
          </form>
          <p id="ask-note" className="ask-note">This assistant can get things wrong. For a detailed answer, <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('A question from your portfolio')}`}>contact me</a>.</p>
        </div>
      </dialog>
    </>
  )
}
