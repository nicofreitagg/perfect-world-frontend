import { useEffect, useMemo, useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import { MIN_DESIGNS } from '../v2/data'
import { FAQ } from '../v2/faq'
import Shell27 from './Shell27'
import Strings from './Strings'
import { CauseFields, Questions, Slide, Two } from './Bits'
import { KINDS, partnerOf, useItems, type Field } from './data'

// Home in the 2027 look: who it's for, the clothes, the people they fund, how it works.
const FILM_START_S = 1.25

const SHOP = [
  { slug: 'endangered-oceans', kind: 'tshirt', img: 'oceans', bg: 'apricot' },
  { slug: 'wild-at-heart', kind: 'hoodie', img: 'wild-hoodie', bg: 'red' },
  { slug: 'one-world', kind: 'oversized', img: 'one-world-oversized', bg: 'sky' },
  { slug: 'cool-down', kind: 'tote', img: 'cool-tote', bg: 'yellow' },
  { slug: 'rich-in-life', kind: 'women', img: 'womens-rich', bg: 'green' },
  { slug: 'talk-about-it', kind: 'bomber', img: 'talk-bomber', bg: 'lav' },
] as const

const GIVES = [
  { name: 'Tote or beanie', kind: 'tote', bg: 'yellow' },
  { name: 'T-shirt', kind: 'tshirt', bg: 'sky' },
  { name: 'Oversized shirt', kind: 'oversized', bg: 'lav' },
  { name: 'Hoodie', kind: 'hoodie', bg: 'apricot' },
  { name: 'Bomber jacket', kind: 'bomber', bg: 'paper' },
] as const

const VOICES = [
  { name: 'Ilai Bachrach', quote: 'Perfect World for me is about creating one world where we care for each other and love each other the way we are, as imperfect beings.' },
  { name: 'Sandro Gambardella', quote: 'Other than the really cool designs, I love knowing that after I buy something, it goes to a cause that fuels something positive.' },
  { name: 'Nico Higgins', quote: 'It makes it easier for people to make a difference and help charities they may not have heard of.' },
]

const FIRST_Q = ['How long will delivery take?', 'How do I find my size?', 'How does giving work?']
const QUESTIONS = [...FIRST_Q.map((q) => FAQ.find((f) => f.q === q)!), ...FAQ.filter((f) => !FIRST_Q.includes(f.q))]

// The cover: the sentence tries a few endings, the field changes colour with each, and it rests on
// "care." Tapping the word tries the next one. The threads run across the film.
const ENDINGS: { w: string; bg: Field }[] = [{ w: 'care.', bg: 'red' }, { w: 'hope.', bg: 'sky' }, { w: 'believe.', bg: 'yellow' }, { w: 'try.', bg: 'green' }]

function Hero() {
  const tr = useT()
  const [film, setFilm] = useState(false)
  const [turn, setTurn] = useState(0)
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
    if (still || film || turn >= ENDINGS.length) return
    const t = setTimeout(() => setTurn((n) => n + 1), turn ? 1700 : 2600)
    return () => clearTimeout(t)
  }, [turn, still, film])
  const now = turn % ENDINGS.length
  return (
    <section className={'y27-hero' + (film ? ' is-film' : '')} id="top">
      <div className={`y27-hero-copy is-${ENDINGS[now].bg}`}>
        <h1 aria-label="For people who still care.">
          <span aria-hidden="true">For people who <span className="y27-ends">still <button type="button" tabIndex={-1} onClick={() => setTurn((n) => n + 1)}>{ENDINGS.map((e, n) => <i key={e.w} className={n === now ? 'is-on' : undefined}>{e.w}</i>)}</button></span></span>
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
        {!film && <Strings />}
      </div>
    </section>
  )
}

export default function Home27() {
  const tr = useT()
  usePageTitle()
  const items = useItems()
  const shop = useMemo(() => SHOP.map((s) => {
    const hit = items?.find((i) => i.style === 'minimal' && i.slug === s.slug && i.kind === s.kind)
    return { ...s, name: MIN_DESIGNS.find((d) => d.slug === s.slug)!.name, partner: partnerOf(s), href: hit ? `/product/${hit.p.handle}` : `/shop?design=${s.slug}` }
  }), [items])

  return (
    <Shell27 active="/">
        <Hero />

        <section className="y27-band is-paper" aria-labelledby="y27-shop">
          <div className="y27-in">
            <h2 id="y27-shop"><Two a="Wear what" b="you hope for." /></h2>
            <p className="y27-lead">{tr('Six designs, each made with one cause. A fixed part of the price is donated to it.')}</p>
            <ul className="y27-shop">
              {shop.map((s) => (
                <li key={s.img}>
                  <A href={s.href}>
                    <span className={`y27-tile is-${s.bg}`}><img src={`/v2/img/mm-${s.img}.webp`} alt="" loading="lazy" /></span>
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
          <Strings join className="is-join" />
          <CauseFields />
        </section>

        <section className="y27-split" aria-labelledby="y27-how">
          <img src="/v2/img/y27-hug.webp" alt={tr('Two friends hugging on a Munich street')} loading="lazy" />
          <div className="is-green">
            <h2 id="y27-how"><Two a="You wear it." b="They do it." /></h2>
            <ol className="y27-steps">
              <li><b>{tr('Pick a design')}</b>{tr('Each one belongs to one of six causes.')}</li>
              <li><b>{tr('We print it for you')}</b>{tr('Made to order, so there are no piles of unsold stock.')}</li>
              <li><b>{tr('A fixed amount is donated')}</b>{tr('Already in the price of every piece.')}</li>
            </ol>
          </div>
        </section>

        <section className="y27-band is-blue" aria-labelledby="y27-gives">
          <div className="y27-in">
            <h2 id="y27-gives"><Two a="What each piece" b="gives." /></h2>
            <p className="y27-lead">{tr('This is what gets donated, not what you pay on top.')}</p>
            <div className="y27-bar">
              {GIVES.map((g) => (
                <div key={g.name} className={`is-${g.bg}`} style={{ ['--n' as string]: Number(KINDS[g.kind].give) }}><b className={`is-${g.bg}`}>€{KINDS[g.kind].give}</b><span>{tr(g.name)}</span></div>
              ))}
            </div>
            <A href="/how-giving-works" className="y27-link">{tr('How giving works')}</A>
          </div>
        </section>

        <section className="y27-band is-apricot" aria-labelledby="y27-voices">
          <div className="y27-in">
            <h2 id="y27-voices"><Two a="Why they" b="wear it." /></h2>
            <ul className="y27-voices">
              {VOICES.map((v) => <li key={v.name}><blockquote>{tr(v.quote)}</blockquote><p>{v.name}</p></li>)}
            </ul>
          </div>
        </section>

        <Slide a="Together." b="Not alone." bg="lav" />

        <section className="y27-split is-flip" aria-labelledby="y27-story">
          <img src="/v2/img/vision.webp" alt={tr('Nico, founder of Perfect World')} loading="lazy" />
          <div className="is-ink">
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
