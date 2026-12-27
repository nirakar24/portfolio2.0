'use client'
import { useEffect, useRef, type ReactNode } from 'react'

const FRAMES = 40

// Plays the frames in public/shots/rika-apart as the reader scrolls, then shows the numbered picture passed in.
// With reduced motion, or before the frames load, only that picture shows.
export function TakeApart({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const box = track.current!, view = canvas.current!, ctx = view.getContext('2d')!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const files: (Blob | undefined)[] = []
    const ready = new Map<number, ImageBitmap | null>() // null while it is being unpacked
    let shown = -1, queued = 0, over = false

    // Unpack the frames around n off the main thread, so scrolling never waits, and let go of the far ones to save memory.
    const prepare = (n: number) => {
      for (const [i, bitmap] of ready) if (Math.abs(i - n) > 6) { bitmap?.close(); ready.delete(i) }
      for (let i = n - 4; i <= n + 4; i++) {
        const file = files[i]
        if (!file || ready.has(i)) continue
        ready.set(i, null)
        createImageBitmap(file).then(bitmap => {
          if (over || ready.get(i) !== null) return bitmap.close()
          ready.set(i, bitmap)
          queue()
        }).catch(() => {})
      }
    }

    const draw = () => {
      queued = 0
      const { top, height } = box.getBoundingClientRect()
      const pin = box.firstElementChild!.getBoundingClientRect()
      const at = Math.max(0, Math.min(1, (pin.top - top) / (height - pin.height)))
      const n = Math.round(Math.min(1, at / 0.85) * (FRAMES - 1)) // the last stretch holds the finished view
      view.classList.toggle('done', at > 0.9)
      prepare(n)
      // On a fast scroll, show the closest frame that is ready.
      const [best] = [...ready].filter(([, b]) => b).sort(([a], [b]) => Math.abs(a - n) - Math.abs(b - n))
      if (!best || best[0] === shown) return
      ctx.drawImage(best[1]!, 0, 0, view.width, view.height)
      shown = best[0]
      view.classList.add('on')
    }
    const queue = () => { queued ||= requestAnimationFrame(draw) }

    // Fetch the frames only when the reader gets close.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      for (let i = 0; i < FRAMES; i++)
        fetch(`/shots/rika-apart/${String(i).padStart(2, '0')}.webp`).then(r => (r.ok ? r.blob() : undefined)).then(b => { files[i] = b; queue() }).catch(() => {})
    }, { rootMargin: '1500px' })
    near.observe(box)
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => {
      over = true
      near.disconnect()
      cancelAnimationFrame(queued)
      ready.forEach(b => b?.close())
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
    }
  }, [])

  return (
    <div className="apart" ref={track}>
      <div className="apart-pin">{children}<canvas ref={canvas} width={1920} height={1200} aria-hidden="true" /></div>
    </div>
  )
}
