import { useEffect, useMemo, useRef, useState } from 'react'
import './home27.css'
import { A } from './A'
import { useT } from './t'
import { useLocale } from '../contexts/LocaleContext'
import { useCart } from '../contexts/CartContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { getAllProducts } from '../utils/shopify'
import type { ShopifyProduct } from '../types/shopify.types'
import { joinList } from '../utils/waitlist'
import CartDrawer from './CartDrawerV2'
import LangNotice from './LangNotice'
import { causeBySlug } from './causes'
import { MIN_DESIGNS, NEW_PIECES, PIECES, minDesignOf, pieceOf } from './data'
import { FAQ } from './faq'

// The home page in the 2027 look (Nico, 27 Dec 2026: "can we adapt this to the website?").
// A trial: only previews show it, at /?look=2027. See HomeGate.
const HOME = '/?look=2027'
const FILM_START_S = 1.25

const women = NEW_PIECES.find((p) => p.id === 'women')!
const bomber = NEW_PIECES.find((p) => p.id === 'bomber')!
const beanie = NEW_PIECES.find((p) => p.id === 'beanie')!

const SHOP = [
  { slug: 'endangered-oceans', kind: 'tshirt', img: 'oceans', piece: 'T-shirt', p: PIECES.shirt, bg: 'apricot' },
  { slug: 'wild-at-heart', kind: 'hoodie', img: 'wild-hoodie', piece: 'Hoodie', p: PIECES.hoodie, bg: 'red' },
  { slug: 'one-world', kind: 'oversized', img: 'one-world-oversized', piece: 'Oversized shirt', p: PIECES.oversized, bg: 'sky' },
  { slug: 'cool-down', kind: 'tote', img: 'cool-tote', piece: 'Tote bag', p: PIECES.tote, bg: 'yellow' },
  { slug: 'rich-in-life', kind: 'women', img: 'womens-rich', piece: "Women's T-shirt", p: women, bg: 'green' },
  { slug: 'talk-about-it', kind: 'bomber', img: 'talk-bomber', piece: 'Bomber jacket', p: bomber, bg: 'lav' },
]

// One field per cause. `line` is the colour of its strand in the thread above.
const FIELDS = [
  { slug: 'talk-about-it', a: 'Talk', b: 'about it.', bg: 'apricot', line: '#F6A04D' },
  { slug: 'one-world', a: 'One', b: 'world.', bg: 'sky', line: '#8FD0F0' },
  { slug: 'cool-down', a: 'Cool', b: 'down.', bg: 'green', line: '#4CC37F' },
  { slug: 'endangered-oceans', a: 'Endangered', b: 'oceans.', bg: 'blue', line: '#4F92DB' },
  { slug: 'wild-at-heart', a: 'Wild', b: 'at heart.', bg: 'lav', line: '#B9A6E8' },
  { slug: 'rich-in-life', a: 'Rich', b: 'in life.', bg: 'yellow', line: '#F2C230' },
]

const GIVES = [
  { name: 'Tote or beanie', give: beanie.give, bg: 'yellow' },
  { name: 'T-shirt', give: PIECES.shirt.give, bg: 'sky' },
  { name: 'Oversized shirt', give: PIECES.oversized.give, bg: 'lav' },
  { name: 'Hoodie', give: PIECES.hoodie.give, bg: 'apricot' },
  { name: 'Bomber jacket', give: bomber.give, bg: 'paper' },
]

const VOICES = [
  { name: 'Ilai Bachrach', quote: 'Perfect World for me is about creating one world where we care for each other and love each other the way we are, as imperfect beings.' },
  { name: 'Sandro Gambardella', quote: 'Other than the really cool designs, I love knowing that after I buy something, it goes to a cause that fuels something positive.' },
  { name: 'Nico Higgins', quote: 'It makes it easier for people to make a difference and help charities they may not have heard of.' },
]

const FIRST_Q = ['How long will delivery take?', 'How do I find my size?', 'How does giving work?']
const QUESTIONS = [...FIRST_Q.map((q) => FAQ.find((f) => f.q === q)!), ...FAQ.filter((f) => !FIRST_Q.includes(f.q))]

/** Plain words, then the ones that carry the feeling, in the serif italic. */
function Two({ a, b }: { a: string; b: string }) {
  const tr = useT()
  return <>{tr(a)} <i>{tr(b)}</i></>
}

// One red line is there from the start; each cause joins it from its own field below.
const W = 1200, H = 200
function strand(k: number) {
  const level = [104, 66, 128, 84, 146, 50, 112][k]
  const from = k === 0 ? 0 : (k - 1) * 200 + 70
  let d = ''
  for (let x = from; x <= W; x += 10) {
    const calm = level + 15 * Math.sin(x / (74 + k * 9) + k * 1.9)
    const t = k === 0 ? 1 : Math.min(1, (x - from) / 170)
    const y = H + 6 + (calm - H - 6) * (t * t * (3 - 2 * t))
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`
  }
  return d
}
const STRANDS = ['#E5483F', ...FIELDS.map((f) => f.line)].map((c, k) => ({ c, d: strand(k) }))

function Thread() {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setOn(true); return }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={'y27-thread' + (on ? ' is-on' : '')} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">{STRANDS.map((s) => <path key={s.c} d={s.d} stroke={s.c} />)}</svg>
    </div>
  )
}

function Hero() {
  const tr = useT()
  const [film, setFilm] = useState(false)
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
  return (
    <section className={'y27-hero' + (film ? ' is-film' : '')} id="top">
      <div className="y27-hero-copy is-red">
        <h1><Two a="For people who" b="still care." /></h1>
        <p>{tr('We make clothes that fund people doing something about it.')}</p>
        <div className="y27-acts">
          <A href="/shop" className="y27-btn">{tr('Shop the clothes')}</A>
          <button type="button" className="y27-link" onClick={() => setFilm(true)} disabled={film}>{tr('Watch the film')}</button>
        </div>
      </div>
      <div className="y27-hero-pic" style={{ backgroundImage: `url(/v2/img/home-loop${size}.webp)` }}>
        {film
          ? <video key="film" src={`/assets/videos/home-film-1111${size}.mp4#t=${FILM_START_S}`} controls autoPlay playsInline aria-label={tr('The Perfect World film')} />
          : <video key="loop" ref={loop} src={still ? undefined : `/assets/videos/home-loop${size}.mp4`} poster={`/v2/img/home-loop${size}.webp`} loop muted playsInline preload="auto" aria-label={tr('Friends laughing and hugging in Munich, wearing Perfect World')} />}
      </div>
    </section>
  )
}

function Signup() {
  const tr = useT()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || state === 'sending') return
    setState('sending')
    setState((await joinList(email)) ? 'done' : 'error')
  }
  if (state === 'done') return <p className="y27-signup-ok">{tr("You're in. Thanks for being here.")}</p>
  return (
    <form className="y27-signup" onSubmit={submit}>
      <label htmlFor="y27-mail">{tr('Stay in the loop.')}</label>
      <div>
        <input id="y27-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tr('Your email')} />
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? tr('Sending…') : tr('Sign me up')}</button>
      </div>
      {state === 'error' && <p role="alert">{tr("That didn't work. Please try again.")}</p>}
      <p>{tr('Unsubscribe any time.')} <A href="/privacy-policy">{tr('Privacy')}</A></p>
    </form>
  )
}

export default function Home27() {
  const tr = useT()
  usePageTitle()
  const { language, setLanguage } = useLocale()
  const { cartCount, isCartOpen, openCart, closeCart } = useCart()
  const [live, setLive] = useState<ShopifyProduct[]>([])
  const [allQ, setAllQ] = useState(false)
  useEffect(() => { getAllProducts().then((all) => setLive(all.filter((p) => /minimal/i.test(p.title)))).catch(() => {}) }, [])
  const shop = useMemo(() => SHOP.map((s) => {
    const hit = live.find((p) => minDesignOf(p.title)?.slug === s.slug && pieceOf(p.title) === s.kind)
    return { ...s, name: MIN_DESIGNS.find((d) => d.slug === s.slug)!.name, partner: causeBySlug(s.slug)!.partner, href: hit ? `/product/${hit.handle}` : `/shop?design=${s.slug}` }
  }), [live])
  const nav = [['/shop', 'Shop'], ['/how-giving-works', 'Giving'], ['/projects', 'Causes'], ['/about', 'Our story']]

  return (
    <div className="y27">
      <header className="y27-top">
        <A href={HOME} aria-label="Perfect World, home" className="y27-logo"><img src="/v2/img/logo-black.png" alt="Perfect World" /></A>
        <nav aria-label={tr('Main')}>{nav.map(([href, name]) => <A key={href} href={href}>{href === '/about' && language === 'de' ? 'Über uns' : tr(name)}</A>)}</nav>
        <div className="y27-tools">
          <button type="button" onClick={() => setLanguage(language === 'de' ? 'en' : 'de')} aria-label={language === 'de' ? 'Switch to English' : 'Auf Deutsch lesen'}>{language === 'de' ? 'EN' : 'DE'}</button>
          <button type="button" onClick={openCart}>{tr('Cart')} ({cartCount})</button>
        </div>
        <LangNotice />
      </header>

      <main>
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
                    <span className="y27-piece">{tr(s.piece)}, €{s.p.price}</span>
                    <span className="y27-give">€{s.p.give} {tr('donated to')} {s.partner}</span>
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
          <Thread />
          <div className="y27-fields">
            {FIELDS.map((f) => {
              const c = causeBySlug(f.slug)!
              return (
                <A key={f.slug} href={`/project/${f.slug}`} className={`y27-field is-${f.bg}`}>
                  <h3>{f.a} <i>{f.b}</i></h3>
                  <p><b>{c.partner}</b>{tr(c.place)}</p>
                  <span className="y27-more">{tr('Meet them')}</span>
                </A>
              )
            })}
          </div>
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
                <div key={g.name} className={`is-${g.bg}`} style={{ ['--n' as string]: Number(g.give) }}><b className={`is-${g.bg}`}>€{g.give}</b><span>{tr(g.name)}</span></div>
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
            <div className="y27-faq">
              {QUESTIONS.slice(0, allQ ? undefined : 3).map((f) => <details key={f.q}><summary>{tr(f.q)}</summary><p>{tr(f.a)}</p></details>)}
            </div>
            {!allQ && <button type="button" className="y27-link" onClick={() => setAllQ(true)}>{tr('More questions')} ({QUESTIONS.length - 3})</button>}
          </div>
        </section>
      </main>

      <footer>
        <div className="y27-end">
          <img src="/v2/img/y27-friends.webp" alt={tr('Five friends in Perfect World clothes in Munich')} loading="lazy" />
        </div>
        <div className="y27-foot">
          <div className="y27-in">
            <h2>Together. <i>Not alone.</i></h2>
            <div className="y27-foot-row">
              <Signup />
              <nav aria-label={tr('Footer')}>
                <A href="/shop">{tr('Shop')}</A><A href="/size-guide">{tr('Size guide')}</A><A href="/shipping-policy">{tr('Shipping and delivery')}</A><A href="/refund-policy">{tr('Returns and exchanges')}</A>
                <a href="mailto:hello@perfectworld.global">{tr('Contact')}</a>
                <A href="/legal-notice">{tr('Imprint')}</A><A href="/privacy-policy">{tr('Privacy')}</A><A href="/terms-of-service">{tr('Terms')}</A>
              </nav>
              <img src="/v2/img/logo-white.png" alt="Perfect World" className="y27-foot-logo" />
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </div>
  )
}
