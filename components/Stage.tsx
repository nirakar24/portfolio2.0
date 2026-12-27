'use client'
import { useEffect, useRef, useState } from 'react'
import { projects, type Slug } from '@/lib/site'
import { AppWindow } from './apps'

export function Stage() {
  const [front, setFront] = useState(0)
  const ref = useRef<HTMLElement>(null)

  // Links such as /#app-rika bring that window to the front.
  useEffect(() => {
    const open = () => {
      const i = projects.findIndex(p => `#app-${p.slug}` === location.hash)
      if (i < 0) return
      setFront(i)
      ref.current?.scrollIntoView()
    }
    open()
    addEventListener('hashchange', open)
    return () => removeEventListener('hashchange', open)
  }, [])

  const show = (i: number) => {
    setFront(i)
    history.replaceState(history.state, '', `#app-${projects[i].slug}`)
  }

  return (
    <section ref={ref} className="stage" aria-label="Project apps">
      <div className="windows">
        {projects.map((p, i) => {
          // 0 is in front, 1 and 2 to the right, -1 and -2 to the left, anything further is hidden.
          const n = projects.length
          const step = (i - front + n) % n
          const place = step > n / 2 ? step - n : step
          return (
            <section key={p.slug} className="win" data-place={place} aria-label={p.name}>
              <div className="win-in" inert={place !== 0}><AppWindow slug={p.slug as Slug} linked /></div>
              {place !== 0 && <button type="button" className="cover" tabIndex={-1} aria-label={`Bring ${p.name} to the front`} onClick={() => show(i)} />}
            </section>
          )
        })}
      </div>
      <div role="group" aria-label="Choose an app" className="dock">
        {projects.map((p, i) => (
          <button key={p.slug} type="button" className="chip" aria-pressed={i === front} onClick={() => show(i)}>{p.name}</button>
        ))}
      </div>
    </section>
  )
}
