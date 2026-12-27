'use client'
import { useState, type CSSProperties } from 'react'

export function Trace({ example, steps, samples }: { example: string; steps: [string, string][]; samples: string[] }) {
  const [at, setAt] = useState(0)
  const last = at === steps.length - 1
  return (
    <>
      <p className="example">{example} Pick a step to see the data at that point.</p>
      <div className="steps">
        {steps.map(([title, text], i) => (
          <button key={title} type="button" className={i <= at ? 'reached' : ''} aria-pressed={i === at} style={{ order: i * 2 }} onClick={() => setAt(i)}>
            <strong>{title}</strong><span>{text}</span>
          </button>
        ))}
        <div className="sample-data" style={{ '--order': at * 2 + 1 } as CSSProperties}>
          <pre aria-live="polite" tabIndex={0} aria-label={`Data at the step: ${steps[at][0]}`}>{samples[at]}</pre>
          <button type="button" className="chip" onClick={() => setAt(last ? 0 : at + 1)}>{last ? 'Start again' : `Next: ${steps[at + 1][0]}`}</button>
        </div>
      </div>
    </>
  )
}
