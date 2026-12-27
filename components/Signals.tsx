'use client'
import { createTimeline, type Timeline } from 'animejs/timeline'
import { useEffect, useRef, useState } from 'react'

type Side = 'phone' | 'laptop'
// What arrives, what Rika's screen shows, and what goes back. Checked against the firmware.
const CAN: { name: string; text: string; screen: [string, string]; from?: Side[]; sent?: string; back?: string }[] = [
  { name: 'Answer calls', from: ['phone'], sent: 'Incoming call', screen: ['Mom', 'is calling'], back: 'Answer', text: 'The caller’s name appears on the screen. Press the knob to answer on the phone, or hold it to decline.' },
  { name: 'Read messages', from: ['phone'], sent: 'Notification', screen: ['WhatsApp: Mom', 'Did you eat?'], text: 'WhatsApp, SMS, email and other notifications arrive over Bluetooth. Rika introduces itself to the phone as a smartwatch, so I didn’t need to write a phone app.' },
  { name: 'Control music', from: ['phone', 'laptop'], sent: 'Now playing', screen: ['Veridis Quo', 'Daft Punk'], back: 'Next track', text: 'This works for music on the phone, over Bluetooth, and on the laptop. Rika follows whichever is playing. Press to play or pause. Hold, then turn, to skip tracks.' },
  { name: 'Run focus sessions', screen: ['24:59', 'Focus'], text: 'The knob starts, pauses and cancels the timer. This works with nothing else connected.' },
  { name: 'React to builds', from: ['laptop'], sent: 'Build failed', screen: ['Off by one.', 'Always is.'], text: 'My VS Code extension reports each build or test, and Rika has something to say about it.' },
  { name: 'Watch the laptop', from: ['laptop'], sent: 'Readings', screen: ['CPU 34%', 'Memory 61%'], text: 'It shows processor, memory, disk and temperature, and warns me when one gets too high.' },
]

/** Pick something Rika does and watch the signal travel, over and over. */
export function Signals() {
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const running = useRef<Timeline | null>(null)
  const seen = useRef(false)
  const now = CAN[at]

  // With reduced motion nothing plays: the markup already shows the finished state.
  useEffect(() => {
    const box = root.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const screen = box.querySelector<HTMLElement>('.sig-screen')!
    const t = createTimeline({ defaults: { ease: 'inOut(3)' }, loop: true, autoplay: false })
    const travel = (dot: Element, left: string[], at?: string) =>
      t.add(dot, { left, opacity: [{ from: 0, to: 1, duration: 120 }, { to: 0, duration: 120, delay: 560 }], duration: 800 }, at)
    // Each side that can send takes a turn. Then the screen clears and it starts again.
    for (const side of now.from ?? []) {
      const wire = box.querySelector(`[data-wire=${side}]`)!
      const dot = wire.querySelector('i')!
      const inward = side === 'laptop' ? ['100%', '0%'] : ['0%', '100%']
      travel(dot, inward)
      t.add(screen, { opacity: [0, 1], scale: [0.96, 1], duration: 350 }, '-=80')
      if (now.back) {
        travel(dot, inward.toReversed(), '+=500')
        t.add(wire.querySelector('.back')!, { opacity: [0, 1], duration: 300 }, '-=300')
      }
      t.add(screen, { opacity: 0, duration: 300 }, '+=1600')
    }
    // The focus timer has nothing to send, so it counts down instead.
    const clock = screen.querySelector('b')!
    let left = 59
    if (!now.from) t.call(() => { clock.textContent = `24:${left}`; left = left > 10 ? left - 1 : 59 }, 0).add(screen, { scale: 1, duration: 1000 })
    running.current = t
    return () => { t.revert(); running.current = null }
  }, [now])

  // It only runs while it is on screen and not paused.
  useEffect(() => {
    const sync = () => { if (seen.current && !paused) running.current?.play(); else running.current?.pause() }
    const watch = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; sync() }, { threshold: 0.3 })
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [now, paused])

  const wire = (side: Side, how: string) => (
    <div className="sig-wire" data-wire={side} data-on={!!now.from?.includes(side)}>
      <span>{now.from?.includes(side) ? now.sent : ''}</span>
      <div><i /></div>
      <span className="back">{now.from?.includes(side) ? now.back : ''}</span>
      <small>{how}</small>
    </div>
  )
  return (
    <section className="signals">
      <h2>What it can do</h2>
      <div className="row" role="group" aria-label="Choose what Rika does">
        {CAN.map((c, i) => <button key={c.name} type="button" className="chip" aria-pressed={i === at} onClick={() => { setAt(i); setPaused(false) }}>{c.name}</button>)}
      </div>
      <div className="sig" ref={root} aria-hidden="true">
        <div className="sig-node">Phone</div>
        {wire('phone', 'Bluetooth')}
        <div className="sig-node rika"><div className="sig-screen"><b>{now.screen[0]}</b>{now.screen[1]}</div>Rika</div>
        {wire('laptop', 'USB')}
        <div className="sig-node">Laptop</div>
      </div>
      <button type="button" className="chip signals-pause" onClick={() => setPaused(!paused)}>{paused ? 'Play the animation' : 'Pause the animation'}</button>
      <p aria-live="polite">{now.text}</p>
    </section>
  )
}
