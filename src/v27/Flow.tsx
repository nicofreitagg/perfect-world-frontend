import { useEffect, useRef } from 'react'
import { FIELDS } from './data'

// The six causes' colours, crisp and full, but cut along flowing lines instead of straight ones.
// The lines drift slowly, like the strings, and follow the fields when one opens under the pointer.
const STEP = 12

export default function Flow() {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const el = ref.current, home = el?.parentElement
    if (!el || !home) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const paths = [...el.querySelectorAll(':scope > path')]
    const fields = [...home.querySelectorAll('.y27-field')]
    let raf = 0, on = false
    const draw = (now: number) => {
      raf = 0
      const t = still ? 0 : now / 1000, box = home.getBoundingClientRect(), w = box.width
      const deep = box.height + 90, big = w > 700 ? 1 : 0.6
      fields.forEach((f, k) => {
        const r = f.getBoundingClientRect(), left = r.left - box.left, top = r.top - box.top
        const row = Math.round(top)
        const shore = (x: number) => top - 6 + big * (13 * Math.sin(x / 190 + row + t * 0.32) + 6 * Math.sin(x / 83 + 1 + t * 0.21))
        const bank = (y: number) => left - 9 + big * (11 * Math.sin((y - top) / 72 + k * 2.1 + t * 0.4) + 4 * Math.sin((y - top) / 31 + k + t * 0.27))
        let d = ''
        if (left < 4) d = `M-2 ${deep}L-2 ${shore(0).toFixed(1)}`
        else for (let y = deep; y > top - 24; y -= STEP) if (y > shore(bank(y))) d += `${d ? 'L' : 'M'}${bank(y).toFixed(1)} ${y.toFixed(1)}`
        for (let x = Math.max(0, left + 4); x <= w + STEP; x += STEP) d += `L${x.toFixed(1)} ${shore(x).toFixed(1)}`
        paths[k].setAttribute('d', `${d}L${w + STEP} ${deep}Z`)
      })
      if (on && !still) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw) }, { rootMargin: '80px' })
    const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw) })
    draw(0); io.observe(home); ro.observe(home)
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [])
  return (
    <svg ref={ref} className="y27-flow" aria-hidden="true">
      {/* How the photos next to the colours are cut */}
      <defs>
        <clipPath id="y27-cut-l" clipPathUnits="objectBoundingBox"><path d="M0 .035C.16 .005 .3 .002 .46 .024S.76 .052 .88 .04C.95 .034 .958 .07 .95 .13C.935 .24 .925 .3 .94 .42S.995 .62 .965 .76S.93 .92 .96 1L0 1Z" /></clipPath>
        <clipPath id="y27-cut-r" clipPathUnits="objectBoundingBox"><path d="M1 .02C.84 .055 .7 .045 .54 .02S.26 .01 .13 .032C.05 .046 .036 .08 .045 .15C.06 .25 .07 .32 .055 .43S.005 .64 .035 .78S.07 .93 .04 1L1 1Z" /></clipPath>
        <clipPath id="y27-cut-t" clipPathUnits="objectBoundingBox"><path d="M0 .055C.12 .01 .26 0 .4 .035S.66 .085 .8 .045S.95 .005 1 .02L1 1L0 1Z" /></clipPath>
      </defs>
      {FIELDS.map((f) => <path key={f.slug} fill={f.hex} />)}
    </svg>
  )
}
