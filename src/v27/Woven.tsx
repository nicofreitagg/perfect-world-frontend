import { useEffect, useRef, type RefObject } from 'react'
import { FIELDS } from './data'

// One set of seven strings for the whole page. They start on the cover, run down beside the clothes,
// pass over and under the causes, go on past the photos and end in
// the footer. They draw themselves as the page scrolls, sway a little, and swing when touched.
const RED = '#E52322' // the red of the logo
const ON_PAPER = [RED, ...FIELDS.map((f) => f.hex)]
const ON_DARK = [RED, ...FIELDS.map((f) => (f.slug === 'rich-in-life' ? '#B9785A' : f.line))]
const STEP = 9, KNOT = 7

/** A place the strings pass: how wide they braid, and if the ground is dark. */
type Stop = { x: number; y: number; braid: number; dark?: number }
type Spot = Required<Stop> & { nx: number; ny: number }

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (k: number, d: number) => {
  const a = rgb(ON_PAPER[k]), b = rgb(ON_DARK[k])
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * d)).join()})`
}

function stops(root: HTMLElement): Stop[] {
  const base = root.getBoundingClientRect(), w = base.width, small = w <= 700
  const box = (sel: string) => {
    const r = root.querySelector(sel)?.getBoundingClientRect()
    return r && { top: r.top - base.top, bottom: r.bottom - base.top, h: r.height }
  }
  const pic = box('.y27-hero-pic'), shop = box('.y27-shop'), causes = box('.y27-causes .y27-strings'), fields = box('.y27-fields, .y27-one'), single = !!root.querySelector('.y27-one')
  const [one, two] = [...root.querySelectorAll('.y27-split')].map((e) => { const r = e.getBoundingClientRect(); const p = e.querySelector('img')!.getBoundingClientRect(); return { top: r.top - base.top, bottom: r.bottom - base.top, left: p.left - base.left, right: p.right - base.left } })
  const faq = box('.y27-faq'), end = box('.y27-end'), foot = box('.y27-foot .y27-strings')
  if (!pic || !shop || !causes || !fields || !one || !two || !faq || !end || !foot) return []
  const inner = Math.min(1240, w - 2 * Math.max(w * 0.05, 20))
  const edge = (w - inner) / 4, right = w - edge
  const thin = Math.min(edge * 0.62, 34), wide = small ? 20 : 44, slim = small ? thin : Math.min(26, w * 0.018)
  // Through the causes: down one field, or over and under the six panels (on small screens between them).
  const mid = small ? edge : one.right + 38, next = small ? right : two.left - 38
  const cards = [...root.querySelectorAll('.y27-field')], cols = small ? 2 : 3
  const gap = cards.length ? (cards[cols - 1].getBoundingClientRect().left + cards[cols - 2].getBoundingClientRect().right) / 2 - base.left : 0
  const band = fields.top + fields.h * 0.37
  const through: Stop[] = single
    ? [{ x: small ? right : w * 0.53, y: fields.top + 20, braid: slim, dark: 1 }, { x: small ? right : w * 0.53, y: fields.bottom - 20, braid: slim, dark: 1 }]
    : w <= 1000
      ? [{ x: gap, y: fields.top + 40, braid: 11 }, { x: gap, y: fields.bottom, braid: 11 }]
      : [{ x: w * 0.86, y: band - 14, braid: 24 }, { x: w * 0.5, y: band + 16, braid: 24 }, { x: w * 0.15, y: band - 6, braid: 24 }, { x: edge, y: band + 150, braid: thin }, { x: edge + 20, y: fields.bottom + 10, braid: thin }]
  return [
    ...(root.querySelector('.is-c-film')
      // Under the headline that stands on the film.
      ? [-80, w * 0.3, w * 0.7].map((x, i) => ({ x, y: pic.bottom - (small ? 40 : 62) + [6, -6, 4][i], braid: small ? 13 : 24, dark: 1 }))
      : [-80, w * 0.3, w * 0.7].map((x, i) => ({ x, y: pic.bottom - pic.h * [0.2, 0.13, 0.19][i], braid: wide, dark: 1 }))),
    { x: right, y: pic.bottom + (small ? 40 : 90), braid: thin },
    { x: right, y: (shop.top + shop.bottom) / 2, braid: thin },
    { x: right, y: shop.bottom, braid: thin },
    { x: right, y: causes.top, braid: thin },
    ...through,
    ...(single || w <= 1000 ? [{ x: mid, y: one.top + (small ? 20 : 60), braid: slim, dark: 1 }] : []),
    { x: single || w <= 1000 ? mid : mid - 70, y: (one.top + one.bottom) / 2, braid: slim, dark: 1 },
    { x: mid, y: one.bottom - (small ? 24 : 120), braid: slim, dark: 1 },
    { x: next, y: two.top + (small ? 80 : 160), braid: slim },
    { x: next, y: two.bottom - 140, braid: slim },
    { x: right, y: faq.top + 20, braid: thin },
    { x: right, y: faq.bottom, braid: thin },
    { x: right - w * 0.05, y: end.bottom - 40, braid: wide, dark: 1 },
    { x: w * 0.68, y: foot.top + foot.h * 0.55, braid: wide, dark: 1 },
    { x: w * 0.3, y: foot.top + foot.h * 0.4, braid: wide, dark: 1 },
    { x: -80, y: foot.top + foot.h * 0.62, braid: wide, dark: 1 },
  ]
}

/** A smooth line through all stops, in even steps. */
function lay(list: Stop[]): Spot[] {
  const out: Spot[] = []
  const at = (i: number) => list[Math.max(0, Math.min(list.length - 1, i))]
  for (let i = 0; i < list.length - 1; i++) {
    const a = at(i), b = at(i + 1), p = at(i - 1), q = at(i + 2)
    const len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(len / STEP))
    // Tangents as long as this stretch, so uneven distances never make it loop.
    const dir = (s: Stop, e: Stop) => { const d = Math.hypot(e.x - s.x, e.y - s.y) || 1; return [((e.x - s.x) / d) * len, ((e.y - s.y) / d) * len] }
    const [tax, tay] = dir(p, b), [tbx, tby] = dir(a, q)
    for (let j = 0; j < n; j++) {
      const t = j / n, u = t * t * (3 - 2 * t)
      const h1 = 2 * t ** 3 - 3 * t * t + 1, h2 = t ** 3 - 2 * t * t + t, h3 = 1 - h1, h4 = t ** 3 - t * t
      const go = (c: number, d: number) => c + (d - c) * u
      out.push({
        x: h1 * a.x + h2 * tax + h3 * b.x + h4 * tbx, y: h1 * a.y + h2 * tay + h3 * b.y + h4 * tby,
        braid: go(a.braid, b.braid), dark: go(a.dark ?? 0, b.dark ?? 0), nx: 0, ny: 0,
      })
    }
  }
  out.forEach((s, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    s.nx = -(b.y - a.y) / d; s.ny = (b.x - a.x) / d
  })
  return out
}

export default function Woven({ root }: { root: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current, page = root.current, g = el?.getContext('2d')
    if (!el || !page || !g) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let line: Spot[] = [], cover = 0, off: Float32Array[] = [], vel: Float32Array[] = []
    let w = 0, h = 0, top = 0, raf = 0, last = 0, shown = 0, px = 0, py = 0, had = false, key = ''

    const phase = (k: number, i: number, t: number) => (i * STEP) / (105 + k * 11) + k * 2.4 + t * (0.32 + k * 0.03)
    const place = (k: number, i: number, t: number): [number, number] => {
      const s = line[i], away = s.braid * Math.sin(phase(k, i, t)) + off[k][i]
      return [s.x + s.nx * away, s.y + s.ny * away]
    }
    const measure = () => {
      const r = page.getBoundingClientRect(), now = `${Math.round(r.width)}x${Math.round(r.height)}`
      if (now === key) return
      key = now
      line = lay(stops(page))
      cover = line.findIndex((s) => s.x > r.width * 0.7)
      off = ON_PAPER.map(() => new Float32Array(line.length)); vel = ON_PAPER.map(() => new Float32Array(line.length))
      const d = Math.min(2, window.devicePixelRatio || 1)
      w = r.width; h = Math.min(r.height, Math.round(window.innerHeight * 1.5))
      el.width = Math.round(w * d); el.height = Math.round(h * d)
      el.style.height = h + 'px'
      g.setTransform(d, 0, 0, d, 0, 0)
    }
    const draw = (now: number) => {
      raf = 0
      const r = page.getBoundingClientRect(), t = still ? 0 : now / 1000
      const view = -r.top, vh = window.innerHeight
      // The canvas is a little taller than the screen and moves along with the page.
      if (view < top + vh * 0.05 || view + vh > top + h - vh * 0.05 || still) {
        top = Math.max(0, Math.min(r.height - h, view - (h - vh) / 2))
        el.style.transform = `translateY(${top}px)`
      }
      g.clearRect(0, 0, w, h)
      g.lineWidth = w <= 700 ? 2 : 2.75
      g.lineCap = g.lineJoin = 'round'
      const ticks = Math.max(1, Math.min(3, Math.round((now - last) / 16)))
      const dt = Math.min(60, now - last); last = now
      let goal = line.length
      if (!still) {
        // The cover's strings cross it by themselves; from there on they follow the scroll.
        goal = 0
        while (goal < line.length && (line[goal].y < view + vh * 0.88 || goal < cover)) goal++
        if (goal > shown) shown = Math.min(goal, shown + Math.max(dt * 0.07, (goal - shown) * 0.07))
      } else shown = goal
      let a = 0
      while (a < line.length && line[a].y < top - 150) a++
      a = Math.max(0, a - (a % KNOT) - KNOT)
      let b = a
      while (b < line.length && line[b].y < top + h + 150) b++
      const tip = Math.min(b, Math.floor(shown))
      for (let k = 0; k < 7 && !still; k++) {
        const o = off[k], v = vel[k], from = Math.max(1, a), to = Math.min(line.length - 1, b)
        for (let s = 0; s < ticks; s++) {
          for (let i = from; i < to; i++) v[i] = (v[i] + (o[i - 1] + o[i + 1] - 2 * o[i]) * 0.22 - o[i] * 0.012) * 0.965
          for (let i = from; i < to; i++) o[i] += v[i]
        }
      }
      // Knot by knot, another string lies on top: that is what weaves them.
      for (let i = a; i < tip - 1; i += KNOT) {
        const j = Math.min(tip - 1, i + KNOT), m = line[Math.min(line.length - 1, i + 3)]
        const order = [0, 1, 2, 3, 4, 5, 6].sort((p, q) => Math.cos(phase(p, i, t)) - Math.cos(phase(q, i, t)))
        for (const k of order) {
          g.strokeStyle = mix(k, m.dark)
          g.beginPath()
          const stop = Math.min(j, Math.floor(shown) - k * 5)
          for (let n = i; n <= stop; n++) { const [x, y] = place(k, n, t); if (n === i) g.moveTo(x, y - top); else g.lineTo(x, y - top) }
          g.stroke()
        }
      }
      if (!still && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const move = (e: PointerEvent) => {
      const r = page.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (had && !still) {
        const t = performance.now() / 1000
        let hit = -1, best = 120
        for (let i = 0; i < Math.min(shown, line.length); i++) {
          const d = Math.hypot(line[i].x - x, line[i].y - y)
          if (d < best) { best = d; hit = i }
        }
        if (hit > 5 && hit < line.length - 6) {
          const s = line[hit], push = Math.max(-26, Math.min(26, (x - px) * s.nx + (y - py) * s.ny))
          for (let k = 0; k < 7; k++) {
            const [sx, sy] = place(k, hit, t), gap = Math.hypot(sx - x, sy - y)
            if (gap < 50) for (let d = -5; d <= 5; d++) vel[k][hit + d] += push * 0.34 * (1 - gap / 50) * (1 - Math.abs(d) / 6)
          }
        }
      }
      px = x; py = y; had = true
    }
    const ro = new ResizeObserver(() => { measure(); wake() })
    measure(); wake(); ro.observe(page)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', wake, { passive: true })
    document.addEventListener('visibilitychange', wake)
    return () => {
      cancelAnimationFrame(raf); raf = -1; ro.disconnect()
      window.removeEventListener('pointermove', move); window.removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake)
    }
  }, [root])
  return <canvas ref={ref} className="y27-woven" aria-hidden="true" />
}
