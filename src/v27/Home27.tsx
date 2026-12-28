import { useEffect, useMemo, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import { MIN_DESIGNS } from '../v2/data'
import { FAQ } from '../v2/faq'
import Shell27 from './Shell27'
import Strings, { THREADS_MS } from './Strings'
import { CauseFields, Questions, Two } from './Bits'
import { FIELDS, KINDS, linkOf, partnerOf, useItems, type Field } from './data'
import { WORN, wornPic } from './worn'
import OneField from './OneField'
import { coverOf, isOneField, isWoven } from './look'

// Home in the 2027 look: who it's for, the clothes, the people they fund, how it works.
const FILM_START_S = 1.25

const FIRST_Q = ['How long will delivery take?', 'How do I find my size?', 'How does giving work?']
const QUESTIONS = [...FIRST_Q.map((q) => FAQ.find((f) => f.q === q)!), ...FAQ.filter((f) => !FIRST_Q.includes(f.q))]

// The cover: the sentence tries a few endings, the field changes colour with each, and it rests on
// "care." Tapping the word tries the next one. The threads run across the film.
const ENDINGS: { w: string; bg: Field }[] = [{ w: 'care.', bg: 'red' }, { w: 'hope.', bg: 'sky' }, { w: 'believe.', bg: 'apricot' }, { w: 'try.', bg: 'green' }]
// The looser version starts calm, without the red (Nico, 28 Dec), and the words also change with the scroll.
const CALM: typeof ENDINGS = [{ w: 'care.', bg: 'sky' }, { w: 'hope.', bg: 'lavender' }, { w: 'believe.', bg: 'apricot' }, { w: 'try.', bg: 'green' }]

function Hero() {
  const tr = useT()
  const [film, setFilm] = useState(false)
  const [turn, setTurn] = useState(0)
  const [step, setStep] = useState(0)
  const [kind] = useState(coverOf)
  const woven = isWoven(), endings = woven ? CALM : ENDINGS
  const cover = useRef<HTMLElement>(null)
  const [size] = useState(() => (window.matchMedia('(max-width:700px)').matches ? '-43' : ''))
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const loop = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = loop.current
    if (!v || still || film) return
    v.muted = true
    v.setAttribute('muted', '')
    v.play().catch(() => {})
  }, [still, film])
  useEffect(() => {
    // One round by itself, then it stays put.
    if (still || film || step || turn >= ENDINGS.length) return
    const t = setTimeout(() => setTurn((n) => n + 1), turn ? 1700 : woven ? 1500 : THREADS_MS)
    return () => clearTimeout(t)
  }, [turn, step, still, film, woven])
  useEffect(() => {
    // While the band stays on screen, every stretch of scrolling brings the next word and colour.
    if (!woven || still || film) return
    const onScroll = () => {
      const el = cover.current
      if (!el) return
      const copy = (el.firstElementChild as HTMLElement).offsetHeight
      const way = kind === 'band' ? el.offsetHeight - copy : kind === 'word' ? copy + 60 : el.offsetHeight * 0.7
      setStep(Math.max(0, Math.min(ENDINGS.length, Math.ceil((window.scrollY - 24) / (way / ENDINGS.length)))))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [woven, still, film, kind])
  const now = (turn + step) % ENDINGS.length
  return (
    <section ref={cover} className={'y27-hero' + (woven ? ` is-c-${kind}` : '') + (film ? ' is-film' : '')} id="top">
      <div className={`y27-hero-copy is-${endings[now].bg}`}>
        <h1 aria-label="For people who still care.">
          <span aria-hidden="true">For people who <span className="y27-ends">still <button type="button" tabIndex={-1} onClick={() => setTurn((n) => n + 1)}>{endings.map((e, n) => <i key={e.w} className={n === now ? 'is-on' : undefined}>{e.w}</i>)}</button></span></span>
        </h1>
        <div>
          <p>{tr('We make clothes that fund people doing something about it.')}</p>
          <div className="y27-acts">
            <A href="/shop" className="y27-btn">{tr('Shop the clothes')}</A>
            <button type="button" className="y27-link" onClick={() => setFilm(true)} disabled={film}>{tr('Watch the film')}</button>
          </div>
        </div>
      </div>
      <div className="y27-hero-pic" style={{ backgroundImage: `url(/v2/img/home-loop${size}.webp)` }}>
        {film
          ? <video key="film" src={`/assets/videos/home-film-1111${size}.mp4#t=${FILM_START_S}`} controls autoPlay playsInline aria-label={tr('The Perfect World film')} />
          : <video key="loop" ref={loop} src={still ? undefined : `/assets/videos/home-loop${size}.mp4`} poster={`/v2/img/home-loop${size}.webp`} loop muted playsInline preload="auto" aria-label={tr('Friends laughing and hugging in Munich, wearing Perfect World')} />}
        {!film && !woven && <Strings opening />}
      </div>
    </section>
  )
}

export default function Home27() {
  const tr = useT()
  usePageTitle()
  const items = useItems()
  const shop = useMemo(() => FIELDS.map(({ slug }) => {
    const w = WORN[slug]
    const hit = items?.find((i) => i.style === 'minimal' && i.slug === slug && i.kind === w.kind)
    return { slug, ...w, name: MIN_DESIGNS.find((d) => d.slug === slug)!.name, partner: partnerOf({ slug }), href: hit ? linkOf(hit, w.colour) : `/shop?design=${slug}` }
  }), [items])

  return (
    <Shell27 active="/">
        <Hero />

        <section className="y27-band is-paper" aria-labelledby="y27-shop">
          <div className="y27-in">
            <h2 id="y27-shop"><Two a="Wear what" b="you hope for." /></h2>
            <p className="y27-lead">{tr('Six designs, each made with one cause. A fixed part of the price is donated to it.')}</p>
            <ul className="y27-shop is-worn">
              {shop.map((s) => (
                <li key={s.slug}>
                  <A href={s.href}>
                    <span className="y27-tile">
                      <img src={wornPic(s.slug)} alt={`${s.name}, ${tr(KINDS[s.kind].name)}`} loading="lazy" />
                      {s.front && <img src={wornPic(s.slug, 'front')} alt="" loading="lazy" />}
                    </span>
                    <span className="y27-name">{s.name}</span>
                    <span className="y27-piece">{tr(KINDS[s.kind].name)}, €{KINDS[s.kind].price}</span>
                    <span className="y27-give">€{KINDS[s.kind].give} {tr('donated to')} {s.partner}</span>
                  </A>
                </li>
              ))}
            </ul>
            <A href="/shop" className="y27-btn is-ink">{tr('See everything')}</A>
          </div>
        </section>

        <section className="y27-causes" aria-labelledby="y27-causes">
          <div className="y27-pad"><div className="y27-in">
            <h2 id="y27-causes"><Two a="Look what we’re" b="capable of." /></h2>
            <p className="y27-lead">{tr('It started as one line. Then six causes joined, and the people who wear them.')}</p>
          </div></div>
          {isWoven() ? <div className="y27-strings" /> : <Strings join light className="is-join" />}
          {isOneField() ? <OneField /> : <CauseFields />}
        </section>

        <section className="y27-split" aria-labelledby="y27-how">
          <img src="/v2/img/y27-hug.webp" alt={tr('Two friends hugging on a Munich street')} loading="lazy" />
          <div className="is-green">
            <h2 id="y27-how"><Two a="You wear it." b="They do it." /></h2>
            <ol className="y27-steps">
              <li><b>{tr('Pick a design')}</b>{tr('Each one belongs to one of six causes.')}</li>
              <li><b>{tr('We print it for you')}</b>{tr('Made to order, so there are no piles of unsold stock.')}</li>
              <li><b>{tr('A fixed amount is donated')}</b>{tr('Between €7.77 and €33.33, already in the price.')}</li>
            </ol>
            <A href="/how-giving-works" className="y27-link">{tr('How giving works')}</A>
          </div>
        </section>

        <section className="y27-split is-flip" aria-labelledby="y27-story">
          <img src="/v2/img/vision.webp" alt={tr('Nico, founder of Perfect World')} loading="lazy" />
          <div className="is-sand">
            <h2 id="y27-story"><Two a="Perfect World isn’t mine anymore." b="It’s ours." /></h2>
            <p className="y27-lead">{tr("I built this movement because I've received more love in my life than I ever deserved. This is my way of giving some of it back.")}</p>
            <p>{tr('Nico, founder')}</p>
            <A href="/about" className="y27-link">{tr('Our story')}</A>
          </div>
        </section>

        <section className="y27-band is-paper" id="faq" aria-labelledby="y27-faq">
          <div className="y27-in">
            <h2 id="y27-faq"><Two a="Good" b="questions." /></h2>
            <Questions list={QUESTIONS} first={3} />
          </div>
        </section>
        <img className="y27-end" src="/v2/img/y27-friends.webp" alt={tr('Five friends in Perfect World clothes in Munich')} loading="lazy" />
    </Shell27>
  )
}
