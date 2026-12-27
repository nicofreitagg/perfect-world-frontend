import { useEffect, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { useCutout } from '../v2/cutout'
import { hexOf } from '../v2/colours'
import { useScrollShare } from './motion'
import { FIELDS, GARMENT, KINDS, type Field, type Item, coloursOf, fieldOf, leadOf, linkOf, partnerOf, shotsOf } from './data'

/** Plain words, then the ones that carry the feeling, in the serif italic. */
export function Two({ a, b }: { a: string; b: string }) {
  const tr = useT()
  return <>{tr(a)} <i>{tr(b)}</i></>
}

/** A big sentence whose words light up as it moves through the screen. */
export function Say({ a, b, bg }: { a: string; b: string; bg: Field }) {
  const tr = useT()
  const ref = useRef<HTMLElement>(null)
  useScrollShare(ref)
  const words = [...tr(a).split(/\s+/).map((w) => [w, false] as const), ...tr(b).split(/\s+/).map((w) => [w, true] as const)]
  return (
    <section ref={ref} className={`y27-say is-${bg}`}>
      <p>{words.map(([w, em], n) => {
        const st = { ['--at' as string]: (0.26 + (n / words.length) * 0.26).toFixed(3) }
        return <span key={n}>{em ? <i style={st}>{w}</i> : <span style={st}>{w}</span>} </span>
      })}</p>
    </section>
  )
}

/** One line of large type that slides sideways with the scroll. */
export function Slide({ a, b, bg }: { a: string; b: string; bg: Field }) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollShare(ref)
  return <div ref={ref} className={`y27-slide is-${bg}`} aria-hidden="true"><p>{[0, 1, 2, 3].map((n) => <span key={n}>{a} <i>{b}</i> </span>)}</p></div>
}

/** A Shopify photo without its white studio background, cut only once it comes near the screen. */
export function Garment({ src, alt = '', size = 600, now = false }: { src?: string; alt?: string; size?: number; now?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [near, setNear] = useState(now)
  useEffect(() => {
    const el = ref.current
    if (near || !el) return
    if (!('IntersectionObserver' in window)) { const t = setTimeout(() => setNear(true)); return () => clearTimeout(t) }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: '500px 300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  const url = src ? src + (src.includes('?') ? '&' : '?') + 'width=' + size : undefined
  const cut = useCutout(near ? url : undefined)
  return <span ref={ref} className="y27-garment">{near && url && <img key={url} src={cut || url} alt={alt} className={cut ? 'is-cut' : 'is-plain'} />}</span>
}

/** A piece in the shop: the garment on its cause's colour, then what it costs and what is donated. */
export function Card({ item, turn = 0, bare = false }: { item: Item; turn?: number; bare?: boolean }) {
  const tr = useT()
  const f = fieldOf(item.slug)
  const bg: Field = f?.bg ?? 'paper'
  const colours = coloursOf(item)
  const lead = leadOf(item, f?.hex ?? '#E4DDCF', turn)
  const [over, setOver] = useState<string | undefined>(undefined)
  const kind = KINDS[item.kind]
  const partner = partnerOf(item)
  return (
    <div className={'y27-card' + (bare ? ' is-bare' : '')}>
      <A href={linkOf(item, lead)}>
        <span className={bare ? 'y27-tile' : `y27-tile is-${item.slug ? bg : 'sand'}`}><Garment src={shotsOf(item.p, over ?? lead)[0]} size={bare ? 420 : 640} /></span>
        <span className="y27-name">{bare ? tr(kind.name) : tr(item.name)}</span>
        <span className="y27-piece">{bare ? '' : `${tr(kind.name)}, `}€{Number(item.p.priceRange.minVariantPrice.amount).toFixed(2)}</span>
        {bare ? <span className="y27-give">€{kind.give} {tr('donated')}</span> : <span className="y27-give">€{kind.give} {partner ? `${tr('donated to')} ${partner}` : tr('donated, shared by all six')}</span>}
      </A>
      {!bare && colours.length > 1 && (
        <span className="y27-dots">
          {colours.map((c) => <A key={c} href={linkOf(item, c)} aria-label={c} title={c} style={{ background: hexOf(c) }} onMouseEnter={() => setOver(c)} onMouseLeave={() => setOver(undefined)} />)}
        </span>
      )}
    </div>
  )
}

/** One cause as a field of colour with all its pieces standing on it. */
export function Rack({ slug, items, head = true }: { slug: string; items: Item[]; head?: boolean }) {
  const tr = useT()
  const f = fieldOf(slug)!
  if (!items.length) return null
  return (
    <section className={`y27-rack is-${f.bg}`} aria-label={`${f.a} ${f.b}`}>
      {head && (
        <header className="y27-rack-head">
          <h2>{f.a} <i>{f.b}</i></h2>
          <p>{partnerOf({ slug })}<A href={`/project/${slug}`} className="y27-more">{tr('Meet them')}</A></p>
        </header>
      )}
      <div className="y27-rail" tabIndex={0} role="group" aria-label={tr('All pieces')}>{items.map((i, n) => <Card key={i.p.id} item={i} turn={n} bare />)}</div>
    </section>
  )
}

/** Six fields in the causes' colours, straight under the thread. */
export function CauseFields() {
  const tr = useT()
  return (
    <div className="y27-fields">
      {FIELDS.map((f) => (
        <A key={f.slug} href={`/project/${f.slug}`} className={`y27-field is-${f.bg}`}>
          <h3>{f.a} <i>{f.b}</i></h3>
          <img src={`/v2/img/mm-${GARMENT[f.slug]}.webp`} alt="" loading="lazy" />
          <p><b>{partnerOf(f)}</b>{tr(PLACE[f.slug])}</p>
          <span className="y27-more">{tr('Meet them')}</span>
        </A>
      ))}
    </div>
  )
}
const PLACE: Record<string, string> = { 'talk-about-it': 'Munich, Germany', 'one-world': 'Lviv, Ukraine', 'cool-down': 'Tutzing, Germany', 'endangered-oceans': 'Curaçao, Caribbean', 'wild-at-heart': 'Botswana, Africa', 'rich-in-life': 'Paya, Colombia' }

/** Questions as plain rows that open. */
export function Questions({ list, first }: { list: { q: string; a: string }[]; first?: number }) {
  const tr = useT()
  const [all, setAll] = useState(!first)
  return (
    <>
      <div className="y27-faq">{(all ? list : list.slice(0, first)).map((f) => <details key={f.q}><summary>{tr(f.q)}</summary><p>{tr(f.a)}</p></details>)}</div>
      {!all && <button type="button" className="y27-link" onClick={() => setAll(true)}>{tr('More questions')} ({list.length - (first ?? 0)})</button>}
    </>
  )
}
