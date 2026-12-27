import { useEffect, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { useCutout } from '../v2/cutout'
import { hexOf } from '../v2/colours'
import { CAUSES } from '../v2/causes'
import { MOMENTS, type Moment } from './moments'
import { calm, useScrollShare } from './motion'
import { WORN, wornPic } from './worn'
import { HOPE } from './hope'
import { FIELDS, GARMENT, ICON, KINDS, type Field, type Item, coloursOf, fieldOf, leadOf, linkOf, partnerOf, shotsOf } from './data'

/** Plain words, then the ones that carry the feeling, in the serif italic. */
export function Two({ a, b }: { a: string; b: string }) {
  const tr = useT()
  return <>{tr(a)} <i>{tr(b)}</i></>
}

/** A cause's icon, drawn in the colour of the text around it. */
export function CauseIcon({ slug }: { slug: string }) {
  return <span className="y27-ico" aria-hidden="true" style={{ ['--ico' as string]: `url(/v2/icons/${ICON[slug]}-a.svg)` }} />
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
  const lead = leadOf(item, f?.hex ?? '#F2ECE2', turn)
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
export function Rack({ slug, items, head = true, photo = false }: { slug: string; items: Item[]; head?: boolean; photo?: boolean }) {
  const tr = useT()
  const f = fieldOf(slug)!
  if (!items.length) return null
  const w = photo ? WORN[slug] : undefined
  const worn = w && items.find((i) => i.style === 'minimal' && i.kind === w.kind)
  return (
    <section className={`y27-rack is-${f.bg}${worn ? ' has-photo' : ''}`} aria-label={`${f.a} ${f.b}`}>
      {worn && w && (
        <A href={linkOf(worn, w.colour)} className="y27-rack-pic">
          <img src={wornPic(slug)} alt={`${tr(worn.name)}, ${tr(KINDS[w.kind].name)}, ${w.colour}`} loading="lazy" />
          {w.front && <img src={wornPic(slug, 'front')} alt="" loading="lazy" />}
        </A>
      )}
      {head && (
        <header className="y27-rack-head">
          <h2><CauseIcon slug={slug} /><span>{f.a} <i>{f.b}</i></span></h2>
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
          <CauseIcon slug={f.slug} />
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

/** Two photos of someone wearing this design, and which piece it is. */
export function Worn({ item, items }: { item: Item; items?: Item[] }) {
  const tr = useT()
  const w = item.style === 'minimal' && item.slug ? WORN[item.slug] : undefined
  if (!w || !item.slug) return null
  const f = fieldOf(item.slug)!
  const same = item.kind === w.kind
  const piece = same ? item : items?.find((i) => i.style === 'minimal' && i.slug === item.slug && i.kind === w.kind)
  const label = `${tr(KINDS[w.kind].name)}, ${w.colour}`
  return (
    <section className={`y27-worn is-${f.bg}`} aria-label={tr('Worn')}>
      <img src={wornPic(item.slug)} alt={`${tr(item.name)}, ${label}`} loading="lazy" />
      {w.front ? <img src={wornPic(item.slug, 'front')} alt={label} loading="lazy" /> : <h2>{tr(f.says)}</h2>}
      <p>{tr('In the photo')}: {same || !piece ? label : <A href={linkOf(piece, w.colour)}>{label}</A>}</p>
    </section>
  )
}

/** A film with a quiet cover: the question and the partner's logo. A tap plays the answer, with sound, and stops any other film. */
export function Face({ slug }: { slug: string }) {
  const tr = useT()
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  const h = HOPE[slug]
  const partner = partnerOf({ slug })
  const play = () => {
    document.querySelectorAll<HTMLVideoElement>('.y27-face video').forEach((v) => { if (v !== ref.current) v.pause() })
    setOn(true)
    ref.current?.play().catch(() => {})
  }
  return (
    <div className="y27-face">
      <video ref={ref} src={`/v2/video/hope-${slug}.mp4`} preload="none" playsInline controls={on} onEnded={(e) => { setOn(false); e.currentTarget.load() }} aria-label={`${h.name}: ${tr('What gives you')} ${tr('hope?')}`} />
      {!on && <button type="button" onClick={play} aria-label={`${tr('What gives you')} ${tr('hope?')} ${tr('Answer from')} ${tr(h.from)}, ${partner}. ${tr('Play the video')}`} style={{ ['--g1' as string]: h.glow[0], ['--g2' as string]: h.glow[1] }}>
        <span className="y27-ask"><Two a="What gives you" b="hope?" /></span>
        <img src={CAUSES.find((c) => c.slug === slug)?.logo} alt="" loading="lazy" />
        <span className="y27-answer"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0v14l12-7z" /></svg>{tr('Answer from')} {tr(h.from)}</span>
      </button>}
    </div>
  )
}

/** One partner's answer, large: the film beside their words. */
export function HopeOf({ slug }: { slug: string }) {
  const tr = useT()
  const h = HOPE[slug]
  if (!h) return null
  return (
    <section className="y27-hope is-paper" aria-label={`${tr('What gives you')} ${tr('hope?')}`}>
      <Face slug={slug} />
      <div>
        <blockquote>“{tr(h.says)}”</blockquote>
        <p><b>{tr(h.name)}</b><br />{h.role && `${tr(h.role)}, `}{partnerOf({ slug })}</p>
        {h.note && <p>{tr(h.note)}</p>}
      </div>
    </section>
  )
}

/** All six answers side by side. */
export function HopeAll() {
  const tr = useT()
  return (
    <section className="y27-hopes is-paper" aria-labelledby="y27-hopes">
      <div className="y27-pad"><div className="y27-in">
        <h2 id="y27-hopes"><Two a="We asked all six" b="one question." /></h2>
      </div></div>
      <ul>{FIELDS.map((f) => <li key={f.slug}><Face slug={f.slug} /><p><b>{tr(HOPE[f.slug].name)}</b><br />{partnerOf(f)}</p></li>)}</ul>
    </section>
  )
}

/** One photo, or one silent loop that plays only while it is on screen. A tap stops and starts it. */
function MomentPic({ src, m }: { src: string; m: Moment }) {
  const tr = useT()
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(() => !calm())
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!on) { v.pause(); return }
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: .25 })
    io.observe(v)
    return () => io.disconnect()
  }, [on])
  return (
    <figure>
      {m.film
        ? <button type="button" onClick={() => setOn(!on)} aria-label={`${tr(on ? 'Pause the video' : 'Play the video')}: ${tr(m.says)}`}>
            <video ref={ref} src={`${src}.mp4`} poster={`${src}.webp`} loop muted playsInline preload="none" />
          </button>
        : <img src={`${src}.webp`} alt="" loading="lazy" />}
      <figcaption>{tr(m.says)}</figcaption>
    </figure>
  )
}

/** Two real moments from a partner's work. */
export function Moments({ slug }: { slug: string }) {
  const two = MOMENTS[slug]
  if (!two) return null
  return (
    <section className="y27-moments is-paper" aria-labelledby="y27-moments">
      <h2 id="y27-moments"><Two a="What caring" b="looks like." /></h2>
      <div>{two.map((m, i) => <MomentPic key={m.says} src={`/v2/moments/${slug}-${i + 1}`} m={m} />)}</div>
    </section>
  )
}
