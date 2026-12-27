'use client'
import { Children, useRef, useState, type ReactNode } from 'react'

/** A stack of pictures with one in front. Buttons or a sideways swipe bring up the others. */
export function Deck({ name, notes, children }: { name: string; notes: string[]; children: ReactNode }) {
  const cards = Children.toArray(children)
  const n = cards.length
  const [front, setFront] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const move = (by: number) => setFront(f => (f + by + n) % n)

  return (
    <figure className="deck" role="group" aria-roledescription="carousel" aria-label={`Pictures of ${name}`}>
      <div
        className="deck-cards"
        onTouchStart={e => { start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null }}
        onTouchEnd={e => {
          if (!start.current) return
          const x = e.changedTouches[0].clientX - start.current.x, y = e.changedTouches[0].clientY - start.current.y
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1)
        }}
      >
        {cards.map((card, i) => {
          const place = (i - front + n) % n
          return <div key={i} data-place={Math.min(place, 3)} inert={place !== 0}>{card}</div>
        })}
      </div>
      <div className="deck-bar">
        <figcaption aria-live="polite">{notes[front]}</figcaption>
        <div className="row">
          <span className="muted">{front + 1} of {n}</span>
          <button type="button" className="chip" aria-label="Previous picture" onClick={() => move(-1)}>Previous</button>
          <button type="button" className="chip" aria-label="Next picture" onClick={() => move(1)}>Next</button>
        </div>
      </div>
    </figure>
  )
}
