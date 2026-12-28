import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import './v27.css'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { useLocale } from '../contexts/LocaleContext'
import { useCart } from '../contexts/CartContext'
import { joinList } from '../utils/waitlist'
import CartDrawer from '../v2/CartDrawerV2'
import LangNotice from '../v2/LangNotice'
import Strings from './Strings'
import Woven from './Woven'
import { isOneField, isWoven } from './look'
import { useReveal } from './motion'

const NAV = [['/shop', 'Shop', 'Shop'], ['/how-giving-works', 'Giving', 'Geben'], ['/projects', 'Causes', 'Projekte'], ['/about', 'Our story', 'Über uns']]

function Signup() {
  const tr = useT()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const submit = async (e: FormEvent) => {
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

/** Header, footer and cart around every page in the 2027 look. */
export default function Shell27({ children, active }: { children: ReactNode; active?: string }) {
  const tr = useT()
  const { language, setLanguage } = useLocale()
  const { cartCount, isCartOpen, openCart, closeCart } = useCart()
  const de = language === 'de'
  const woven = active === '/' && isWoven()
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  // The cart, cookie note and signup sit outside the page; this class dresses them too.
  useEffect(() => {
    document.documentElement.classList.add('y27-on')
    return () => document.documentElement.classList.remove('y27-on')
  }, [])
  // Links such as /how-giving-works#where land on their section.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className={'y27' + (woven ? ' is-woven' + (isOneField() ? ' is-one' : ' is-six') : '')} ref={root}>
      {woven && <Woven root={root} />}
      <header className="y27-top">
        <A href="/" aria-label="Perfect World, home" className="y27-logo"><img src="/v2/img/logo-black.png" alt="Perfect World" /></A>
        <nav aria-label={tr('Main')}>{NAV.map(([href, en, ger]) => <A key={href} href={href} aria-current={active === href ? 'page' : undefined}>{de ? ger : en}</A>)}</nav>
        <div className="y27-tools">
          <button type="button" onClick={() => setLanguage(de ? 'en' : 'de')} aria-label={de ? 'Switch to English' : 'Auf Deutsch lesen'}>{de ? 'EN' : 'DE'}</button>
          <button type="button" onClick={openCart}>{tr('Cart')} ({cartCount})</button>
        </div>
      </header>
      <LangNotice />
      <main>{children}</main>
      <footer className="y27-foot">
        {woven ? <div className="y27-strings" /> : <Strings />}
        <div className="y27-in">
          <h2>Together. <i>Not alone.</i></h2>
          <div className="y27-foot-row">
            <Signup />
            <nav aria-label={tr('Footer')}>
              <A href="/shop">{tr('Shop')}</A><A href="/size-guide">{tr('Size guide')}</A>
              <A href="/shipping-policy">{tr('Shipping and delivery')}</A><A href="/refund-policy">{tr('Returns and exchanges')}</A>
              <A href="/#faq">{tr('Questions')}</A><A href="/contact">{tr('Contact')}</A>
              <A href="/legal-notice">{tr('Imprint')}</A><A href="/privacy-policy">{tr('Privacy')}</A>
              <A href="/terms-of-service">{tr('Terms')}</A><A href="/refund-policy">{tr('Right of withdrawal')}</A>
            </nav>
            <img src="/v2/img/logo-white.png" alt="Perfect World" className="y27-foot-logo" />
          </div>
        </div>
      </footer>
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </div>
  )
}

/** Title and a readable column: legal pages, contact, size guide. */
export function Text27({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="y27-band is-paper">
      <div className="y27-in y27-text">
        <h1>{title}</h1>
        {sub && <p className="y27-lead">{sub}</p>}
        <div className="pw-prose">{children}</div>
      </div>
    </section>
  )
}
