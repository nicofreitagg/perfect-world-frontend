import { useEffect, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { CauseIcon } from './Bits'
import { FIELDS, PLACE, partnerOf } from './data'
import { wornPic } from './worn'

// One field that takes the colour of the cause you look at. It moves on by itself until someone picks one;
// on a phone the first tap shows the cause, the second opens it.
const TURN_MS = 3600

export default function OneField() {
  const tr = useT()
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(0)
  const [seen, setSeen] = useState(false)
  const [auto, setAuto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !seen) return
    const t = setTimeout(() => setNow((n) => (n + 1) % FIELDS.length), TURN_MS)
    return () => clearTimeout(t)
  }, [auto, seen, now])
  const pick = (n: number) => { setAuto(false); setNow(n) }
  const f = FIELDS[now]
  return (
    <div ref={box} className={`y27-one is-${f.bg}`}>
      <ul>
        {FIELDS.map((c, n) => (
          <li key={c.slug} className={n === now ? 'is-on' : undefined}>
            <A href={`/project/${c.slug}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') pick(n) }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) pick(n) }} onClick={(e) => { if (n !== now) { e.preventDefault(); pick(n) } }}><h3>{c.a} <i>{c.b}</i></h3></A>
          </li>
        ))}
      </ul>
      <div className="y27-one-pic">
        {FIELDS.map((c, n) => <img key={c.slug} src={wornPic(c.slug)} alt="" loading="lazy" className={n === now ? 'is-on' : undefined} />)}
      </div>
      <div className="y27-one-who" key={f.slug}>
        <CauseIcon slug={f.slug} />
        <p><b>{partnerOf(f)}</b>{tr(PLACE[f.slug])}</p>
        <A href={`/project/${f.slug}`} className="y27-more">{tr('Meet them')}</A>
      </div>
    </div>
  )
}
