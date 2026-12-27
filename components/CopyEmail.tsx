'use client'
import { useState } from 'react'
import { EMAIL } from '@/lib/site'

export function CopyEmail() {
  const [label, setLabel] = useState('Copy email')
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => setLabel('Copied'), () => setLabel('Copy failed'))
  return <button type="button" className="btn alt" onClick={copy}><span aria-live="polite">{label}</span></button>
}
