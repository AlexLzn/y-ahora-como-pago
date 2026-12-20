// Piezas de interfaz compartidas: números animados, sonido, botones.
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { fmt } from '../game/format'

/** Número que se anima hacia su nuevo valor y parpadea al cambiar. */
export function Money({ value, className = '' }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value)
  const [flash, setFlash] = useState(0)
  const from = useRef(value)
  useEffect(() => {
    const start = from.current
    if (start === value) return
    setFlash((f) => f + 1)
    const t0 = performance.now()
    const dur = 700
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      const e = 1 - (1 - k) ** 3
      setShown(start + (value - start) * e)
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return <span key={flash} className={`${flash ? 'flash' : ''} rounded px-0.5 tabular-nums ${className}`}>{fmt(shown)}</span>
}

let ctx: AudioContext | null = null
let muted = false
export const setMuted = (m: boolean) => { muted = m }
export const isMuted = () => muted

/** Pequeños efectos de sonido sintetizados (sin archivos). */
export function sfx(kind: 'click' | 'coin' | 'alert' | 'bad' | 'good') {
  if (muted) return
  try {
    ctx = ctx || new AudioContext()
    const notes: Record<typeof kind, [number, number][]> = {
      click: [[520, 0.05]],
      coin: [[880, 0.07], [1320, 0.12]],
      alert: [[440, 0.12], [330, 0.12], [440, 0.12], [330, 0.18]],
      bad: [[300, 0.15], [220, 0.25]],
      good: [[523, 0.1], [659, 0.1], [784, 0.2]],
    }
    let t = ctx.currentTime
    for (const [f, d] of notes[kind]) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = kind === 'alert' || kind === 'bad' ? 'square' : 'triangle'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t + d)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + d + 0.02)
      t += d * 0.9
    }
  } catch { /* audio no disponible */ }
}

export function BigButton({ children, onClick, color = 'rosa', className = '', id }: { children: ReactNode; onClick: () => void; color?: 'rosa' | 'oro' | 'turq' | 'paper'; className?: string; id?: string }) {
  const map = {
    rosa: 'bg-rosa text-white [--sh:#8f1a4d]',
    oro: 'bg-oro text-plum [--sh:#b37a00]',
    turq: 'bg-turq text-white [--sh:#095e5b]',
    paper: 'bg-paper text-plum [--sh:#c9b8a6]',
  }
  return (
    <button id={id} onClick={() => { sfx('click'); onClick() }} className={`btn-3d min-h-12 rounded-2xl px-6 py-3 font-display text-lg font-extrabold ${map[color]} ${className}`}>
      {children}
    </button>
  )
}
