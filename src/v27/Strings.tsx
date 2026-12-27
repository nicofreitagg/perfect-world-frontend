import { useEffect, useRef } from 'react'
import { FIELDS } from './data'

// Seven threads: the first red one and the six causes. They sway on their own, and a pointer or
// finger that crosses them plucks them, so they swing and settle again.
const COLOURS = ['#FF5A4E', ...FIELDS.map((f) => f.line)]
// On paper the light strands would vanish, so they run a shade deeper there.
const ON_PAPER = ['#D22F27', '#9F82EE', '#4DB8F5', '#0B7F50', '#1D55B8', '#566A88', '#9A583C']
const STEP = 14
// The opening: the red thread crosses alone, then the six leave it one after the other.
const ALONE = 1700, EACH = 260, JOIN = 1700
export const THREADS_MS = ALONE + EACH * 5 + JOIN
const ease = (s: number) => s * s * (3 - 2 * s)

export default function Strings({ join = false, opening = false, light = false, className = '' }: { join?: boolean; light?: boolean; opening?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    const g = el?.getContext('2d')
    if (!el || !g) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, n = 0, raf = 0, last = 0, born = 0, on = false
    let off: Float32Array[] = [], vel: Float32Array[] = []
    let px = 0, py = 0, had = false

    const level = (k: number) => h * [0.5, 0.32, 0.64, 0.42, 0.75, 0.22, 0.56][k]
    const from = (k: number) => (join && k ? (w / 6) * (k - 1) + w * 0.05 : 0)
    const rest = (k: number, x: number, t: number) => {
      const calm = level(k) + Math.min(h * 0.09, 20) * Math.sin(x / (110 + k * 13) + k * 1.9 + t * (0.45 + k * 0.05))
      if (!join || !k) return calm
      // Each cause climbs out of its own field below and joins the first thread.
      const s = Math.max(0, Math.min(1, (x - from(k)) / (w * 0.15)))
      return h + 8 + (calm - h - 8) * ease(s)
    }
    const size = () => {
      const r = el.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1)
      w = r.width; h = r.height
      el.width = Math.round(w * d); el.height = Math.round(h * d)
      g.setTransform(d, 0, 0, d, 0, 0)
      n = Math.ceil(w / STEP) + 2
      off = COLOURS.map(() => new Float32Array(n)); vel = COLOURS.map(() => new Float32Array(n))
    }
    const draw = (now: number) => {
      const t = still ? 0 : now / 1000
      if (!born) born = now
      const age = now - born
      const grow = still ? 1 : Math.min(1, age / (opening ? ALONE : 2200))
      const reach = (w + STEP) * (1 - Math.pow(1 - grow, 3))
      const steps = Math.max(1, Math.min(3, Math.round((now - last) / 16))); last = now
      g.clearRect(0, 0, w, h)
      g.lineWidth = w < 700 ? 4 : 5
      g.lineJoin = 'round'
      // The red one is drawn last, so it stays in front while the others leave it.
      ;[1, 2, 3, 4, 5, 6, 0].forEach((k) => {
        const c = (light ? ON_PAPER : COLOURS)[k], o = off[k], v = vel[k]
        const left = still || !opening || !k ? 1 : Math.max(0, Math.min(1, (age - ALONE - EACH * (k - 1)) / JOIN))
        if (!left) return
        const out = ease(left)
        for (let s = 0; s < steps; s++) {
          for (let i = 1; i < n - 1; i++) v[i] = (v[i] + (o[i - 1] + o[i + 1] - 2 * o[i]) * 0.22 - o[i] * 0.012) * 0.965
          for (let i = 1; i < n - 1; i++) o[i] += v[i]
        }
        g.strokeStyle = c
        g.beginPath()
        let begun = false
        for (let i = 0; i < n; i++) {
          const x = i * STEP
          if (x < from(k)) continue
          if (x > reach) break
          const own = rest(k, x, t)
          const y = (out < 1 ? rest(0, x, t) * (1 - out) + own * out : own) + o[i]
          if (begun) g.lineTo(x, y); else { g.moveTo(x, y); begun = true }
        }
        g.stroke()
      })
    }
    const loop = (now: number) => { draw(now); if (on && !still) raf = requestAnimationFrame(loop) }
    const move = (e: PointerEvent) => {
      if (!on || still) return
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      if (had && y > -80 && y < h + 80) {
        const push = Math.max(-26, Math.min(26, y - py)) + Math.max(-10, Math.min(10, (x - px) * 0.12))
        const at = Math.round(x / STEP)
        COLOURS.forEach((_, k) => {
          const gap = Math.abs(rest(k, x, performance.now() / 1000) + (off[k][at] ?? 0) - y)
          if (gap > 46) return
          for (let d = -5; d <= 5; d++) if (at + d > 0 && at + d < n - 1) vel[k][at + d] += push * 0.34 * (1 - gap / 46) * (1 - Math.abs(d) / 6)
        })
      }
      px = x; py = y; had = true
    }
    const io = new IntersectionObserver((e) => {
      const now = e[0].isIntersecting
      if (now === on) return
      on = now
      cancelAnimationFrame(raf)
      if (on) raf = requestAnimationFrame(loop)
    }, { threshold: 0.05 })
    const ro = new ResizeObserver(() => { size(); if (still) draw(0) })
    size(); io.observe(el); ro.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', move) }
  }, [join, opening, light])
  return <canvas ref={ref} className={'y27-strings ' + className} aria-hidden="true" />
}
