import { useEffect, useMemo, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useEur, useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import { MIN_DESIGNS } from '../v2/data'
import { FAQ } from '../v2/faq'
import Shell27 from './Shell27'
import { CauseFields, Questions, Two } from './Bits'
import { FIELDS, KINDS, inText, linkOf, partnerOf, useItems, type Field } from './data'
import { WORN, wornPic } from './worn'

// Home in the 2027 look: who it's for, the clothes, the people they fund, how it works.
const FILM_START_S = 1.25

const FIRST_Q = ['How long will delivery take?', 'How do I find my size?', 'How does giving work?']
const QUESTIONS = [...FIRST_Q.map((q) => FAQ.find((f) => f.q === q)!), ...FAQ.filter((f) => !FIRST_Q.includes(f.q))]

// The cover: the film, with the sentence on it. It holds still while the first screens of scrolling
// go through four endings, each in its own colour and for the same stretch, so the scroll alone decides the word.
const ENDINGS: { w: string; bg: Field }[] = [{ w: 'care.', bg: 'sky' }, { w: 'hope.', bg: 'lavender' }, { w: 'believe.', bg: 'apricot' }, { w: 'try.', bg: 'green' }]

function Hero() {
  const tr = useT()
  const [film, setFilm] = useState(false)
  const [step, setStep] = useState(0)
  const cover = useRef<HTMLDivElement>(null)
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
    if (still || film) return
    const onScroll = () => {
      const r = cover.current?.getBoundingClientRect()
      if (r) setStep(Math.max(0, Math.min(ENDINGS.length - 1, Math.floor((-r.top / (r.height - window.innerHeight)) * ENDINGS.length))))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [still, film])
  // A tap on the word goes to the next one, by scrolling there.
  const go = () => {
    const el = cover.current, next = (step + 1) % ENDINGS.length
    if (still || film || !el) return setStep(next)
    const from = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: next ? from + (el.offsetHeight - window.innerHeight) * ((next + 0.5) / ENDINGS.length) : 0, behavior: 'smooth' })
  }
  const play = () => {
    setFilm(true)
    window.scrollTo({ top: 0 })
  }
  return (
    <div ref={cover} className={film || still ? undefined : 'y27-pin'}>
    <section className={'y27-hero' + (film ? ' is-film' : '')} id="top">
      <div className={`y27-hero-copy ends-${ENDINGS[step].bg}`}>
        <h1 aria-label="For people who still care.">
          <span aria-hidden="true">For people who <span className="y27-ends">still <button type="button" tabIndex={-1} onClick={go}>{ENDINGS.map((e, n) => <i key={e.w} className={n === step ? 'is-on' : undefined}>{e.w}</i>)}</button></span></span>
        </h1>
        <div>
          <p>{tr('We make clothes that fund people doing something about it.')}</p>
          <div className="y27-acts">
            <A href="/shop" className="y27-btn">{tr('Shop the clothes')}</A>
            <button type="button" className="y27-link" onClick={play} disabled={film}>{tr('Watch the film')}</button>
          </div>
        </div>
      </div>
      <div className="y27-hero-pic" style={{ backgroundImage: `url(/v2/img/home-loop${size}.webp)` }}>
        {film
          ? <video key="film" src={`/assets/videos/home-film-1111${size}.mp4#t=${FILM_START_S}`} controls autoPlay playsInline aria-label={tr('The Perfect World film')} />
          : <video key="loop" ref={loop} src={still ? undefined : `/assets/videos/home-loop${size}.mp4`} poster={`/v2/img/home-loop${size}.webp`} loop muted playsInline preload="auto" aria-label={tr('Friends laughing and hugging in Munich, wearing Perfect World')} />}
      </div>
    </section>
    </div>
  )
}

export default function Home27() {
  const tr = useT()
  const eur = useEur()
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
            <p className="y27-lead">{tr('Six designs for six causes. Each one helps the people behind it keep going.')}</p>
            <ul className="y27-shop is-worn">
              {shop.map((s) => (
                <li key={s.slug}>
                  <A href={s.href}>
                    <span className="y27-tile">
                      <img src={wornPic(s.slug)} alt={`${s.name}, ${tr(KINDS[s.kind].name)}`} loading="lazy" />
                      {s.front && <img src={wornPic(s.slug, 'front')} alt="" loading="lazy" />}
                    </span>
                    <span className="y27-name">{s.name}</span>
                    <span className="y27-piece">{tr(KINDS[s.kind].name)}, {eur(KINDS[s.kind].price)}</span>
                    <span className="y27-give">{eur(KINDS[s.kind].give)} {tr('donated to')} {inText(tr, s.partner)}</span>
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
            <p className="y27-lead">{tr('It started with a single thread. Then others took hold of it.')}</p>
          </div></div>
          <div className="y27-strings" />
          <CauseFields />
        </section>

        <section className="y27-split" aria-labelledby="y27-how">
          <img src="/v2/img/y27-hug.webp" alt={tr('Two friends hugging on a Munich street')} loading="lazy" />
          <div className="is-green">
            <h2 id="y27-how"><Two a="You wear it." b="They make it happen." /></h2>
            <ol className="y27-steps">
              <li><b>{tr('You choose what matters to you')}</b>{tr('The ocean, a child in Lviv, a friend who needs to talk.')}</li>
              <li><b>{tr('We make it just for you')}</b>{tr('Once you order, and not before. Nothing waits in a warehouse.')}</li>
              <li><b>{tr('They keep going')}</b>{tr('€7.77 to €33.33 from every piece is donated to the people doing the work.')}</li>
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
