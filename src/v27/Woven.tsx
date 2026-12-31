import { useEffect, useRef, type RefObject } from 'react'
import { FIELDS } from './data'

// One set of seven strings for the whole page. At home they start on the cover, run down beside the clothes,
// pass over and under the causes, go on past the photos and end in
// the footer. They draw themselves as the page scrolls, sway a little, and swing when touched.
const RED = '#E52322' // the red of the logo
const ON_PAPER = [RED, ...FIELDS.map((f) => f.hex)]
const ON_DARK = [RED, ...FIELDS.map((f) => (f.slug === 'rich-in-life' ? '#B9785A' : f.line))]
const STEP = 9, KNOT = 7

/** A place the strings pass: how wide they braid, and if the ground is dark. */
type Stop = { x: number; y: number; braid: number; dark?: number; hold?: number }
type Spot = Required<Stop> & { nx: number; ny: number }

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (k: number, d: number) => {
  const a = rgb(ON_PAPER[k]), b = rgb(ON_DARK[k])
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * d)).join()})`
}

/** Any page but home: in through the open right side, then down the free margin beside each part. */
function pageStops(root: HTMLElement): Stop[] {
  const base = root.getBoundingClientRect(), w = base.width, small = w <= 700
  const foot = root.querySelector('.y27-foot .y27-strings')?.getBoundingClientRect()
  const parts = [...root.querySelectorAll<HTMLElement>('main>*')].filter((e) => e.offsetHeight > 40)
  if (!foot || !parts.length) return []
  const inner = Math.min(1720, w - 2 * Math.max(w * 0.05, 20))
  const edge = (w - inner) / 4, right = w - edge, thin = Math.min(edge * 0.55, 30), wide = small ? 20 : 44
  const out: Stop[] = []
  parts.forEach((e, n) => {
    const r = e.getBoundingClientRect(), top = r.top - base.top, bottom = r.bottom - base.top
    let x = right, braid = thin, dark = 0
    if (e.matches('.y27-split') && !small) {
      const p = e.querySelector('img')!.getBoundingClientRect()
      x = e.matches('.is-flip') ? p.left - base.left - 38 : p.right - base.left + 38
      braid = Math.min(26, w * 0.018); dark = e.matches('.is-flip') ? 0.5 : 1
    } else if (e.matches('.y27-panel')) {
      const l = r.left - base.left, free = w - r.right + base.left
      x = free > l ? w - free / 2 : l / 2
      braid = Math.max(free, l) * 0.22
    } else if (e.matches('.y27-chero')) dark = 1
    // Beside the size buttons there is only a slim margin.
    if (e.matches('.y27-pd')) { x = w - Math.min(30, w * 0.022); braid = small ? 4 : 12 }
    if (!n) {
      const open = !small && w > 1000 && !e.matches('.y27-split,.y27-pd')
      // Clear of the headline, however long it is.
      const text = document.createRange(), h1 = e.querySelector('h1')
      if (h1) text.selectNodeContents(h1)
      const clear = Math.min(w * 0.9, Math.max(w * 0.76, (h1 ? text.getBoundingClientRect().right - base.left : 0) + 110))
      if (open) out.push({ x: w + 80, y: top + 70, braid: wide, dark }, { x: clear, y: top + Math.min(r.height * 0.5, 230), braid: wide, dark })
      else out.push({ x, y: top - 60, braid, dark })
      if (!open || r.height > 700) out.push({ x, y: top + Math.min(r.height * 0.6, 520), braid, dark })
    } else out.push({ x, y: top + Math.min(24, r.height / 4), braid, dark })
    out.push({ x, y: bottom - Math.min(24, r.height / 4), braid, dark })
  })
  const f = foot.top - base.top
  return [...out,
    { x: w * 0.7, y: f + foot.height * 0.55, braid: wide, dark: 1 },
    { x: w * 0.3, y: f + foot.height * 0.4, braid: wide, dark: 1 },
    { x: -80, y: f + foot.height * 0.62, braid: wide, dark: 1 },
  ]
}

function homeStops(root: HTMLElement): Stop[] {
  const base = root.getBoundingClientRect(), w = base.width, small = w <= 700
  const box = (sel: string) => {
    const r = root.querySelector(sel)?.getBoundingClientRect()
    return r && { top: r.top - base.top, bottom: r.bottom - base.top, h: r.height }
  }
  const pin = root.querySelector('.y27-pin')?.getBoundingClientRect()
  // The line is laid as the cover looks when it lets go; `hold` moves its first part along until then.
  // Measured from the headline itself, so a notice bar above the page can't push the two together.
  const hero = root.querySelector('.y27-hero')?.getBoundingClientRect(), copy = root.querySelector('.y27-hero-copy')?.getBoundingClientRect()
  const low = pin && hero && copy ? pin.bottom - base.top - (hero.bottom - copy.bottom) : 0
  const pic = box('.y27-hero-pic'), shop = box('.y27-shop'), causes = box('.y27-causes .y27-strings'), fields = box('.y27-fields')
  const [one, two] = [...root.querySelectorAll('.y27-split')].map((e) => { const r = e.getBoundingClientRect(); const p = e.querySelector('img')!.getBoundingClientRect(); return { top: r.top - base.top, bottom: r.bottom - base.top, left: p.left - base.left, right: p.right - base.left } })
  const faq = box('.y27-faq'), end = box('.y27-end'), foot = box('.y27-foot .y27-strings')
  if (!pic || !shop || !causes || !fields || !one || !two || !faq || !end || !foot) return []
  const inner = Math.min(1720, w - 2 * Math.max(w * 0.05, 20))
  const edge = (w - inner) / 4, right = w - edge
  const thin = Math.min(edge * 0.62, 34), wide = small ? 20 : 44, slim = small ? thin : Math.min(26, w * 0.018)
  // Through the causes: over and under the six panels (on small screens between them).
  const mid = small ? edge : one.right + 38, next = small ? right : two.left - 38
  const cards = [...root.querySelectorAll('.y27-field')], cols = small ? 2 : 3
  const gap = cards.length ? (cards[cols - 1].getBoundingClientRect().left + cards[cols - 2].getBoundingClientRect().right) / 2 - base.left : 0
  const band = fields.top + fields.h * 0.37
  const through: Stop[] = w <= 1000
    ? [{ x: gap, y: fields.top + 40, braid: 11 }, { x: gap, y: fields.bottom, braid: 11 }]
    : [{ x: w * 0.86, y: band - 14, braid: 24 }, { x: w * 0.5, y: band + 16, braid: 24 }, { x: w * 0.15, y: band - 6, braid: 24 }, { x: edge, y: band + 150, braid: thin }, { x: edge + 20, y: fields.bottom + 10, braid: thin }]
  return [
    // Under the headline that stands on the film.
    ...[-80, w * 0.3, w * 0.68, right - thin].map((x, i) => ({ x, y: (low || pic.bottom) - (small ? 42 : 56) + [6, -4, 4, 10][i], braid: [1, 1, 1, 0.6][i] * (small ? 12 : 21), dark: 1, hold: 1 })),
    { x: right, y: (pin ? pin.bottom - base.top : pic.bottom) + (small ? 40 : 90), braid: thin },
    { x: right, y: (shop.top + shop.bottom) / 2, braid: thin },
    { x: right, y: shop.bottom, braid: thin },
    { x: right, y: causes.top, braid: thin },
    ...through,
    ...(w <= 1000 ? [{ x: mid, y: one.top + (small ? 20 : 60), braid: slim, dark: 1 }] : []),
    { x: w <= 1000 ? mid : mid - 70, y: (one.top + one.bottom) / 2, braid: slim, dark: 1 },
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
        braid: go(a.braid, b.braid), dark: go(a.dark ?? 0, b.dark ?? 0), hold: go(a.hold ?? 0, b.hold ?? 0), nx: 0, ny: 0,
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
    let line: Spot[] = [], cover = 0, held = 0, way = 0, off: Float32Array[] = [], vel: Float32Array[] = []
    let w = 0, h = 0, top = 0, raf = 0, last = 0, shown = 0, stuck = false, px = 0, py = 0, had = false, key = ''

    const phase = (k: number, i: number, t: number) => (i * STEP) / (105 + k * 11) + k * 2.4 + t * (0.32 + k * 0.03)
    const place = (k: number, i: number, t: number): [number, number] => {
      const s = line[i], away = s.braid * Math.sin(phase(k, i, t)) + off[k][i]
      return [s.x + s.nx * away, s.y + s.hold * (held - way) + s.ny * away]
    }
    const measure = () => {
      const r = page.getBoundingClientRect(), now = `${Math.round(r.width)}x${Math.round(r.height)}`
      if (now === key) return
      key = now
      line = lay(page.querySelector('.y27-hero') ? homeStops(page) : pageStops(page))
      cover = Math.max(0, line.findIndex((s) => s.x > 0 && s.x > r.width * 0.9))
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
      const pin = page.querySelector('.y27-pin')?.getBoundingClientRect()
      way = pin ? pin.height - vh : 0
      held = pin ? Math.max(0, Math.min(way, -pin.top)) : 0
      const at = (i: number) => line[i].y + line[i].hold * (held - way)
      // While the cover holds still, so does the canvas; otherwise the strings would tremble on the film.
      const fixed = held > 0 && held < way
      if (fixed !== stuck) { stuck = fixed; el.style.position = fixed ? 'fixed' : ''; top = -1e6 }
      if (fixed) {
        top = view - (h - vh) / 2
        el.style.transform = `translateY(${(vh - h) / 2}px)`
      } else if (view < top + vh * 0.05 || view + vh > top + h - vh * 0.05 || still) {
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
        while (goal < line.length && (at(goal) < view + vh * 0.88 || goal < cover)) goal++
        if (goal > shown) shown = Math.min(goal, shown + Math.max(dt * 0.07, (goal - shown) * 0.07))
      } else shown = goal
      let a = 0
      while (a < line.length && at(a) < top - 150) a++
      a = Math.max(0, a - (a % KNOT) - KNOT)
      let b = a
      while (b < line.length && at(b) < top + h + 150) b++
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
          const d = Math.hypot(line[i].x - x, line[i].y + line[i].hold * (held - way) - y)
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
