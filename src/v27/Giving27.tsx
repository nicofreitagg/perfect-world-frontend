import { useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { CAUSES, SITES, ext } from '../v2/causes'
import { FAQ } from '../v2/faq'
import { usePageTitle } from '../hooks/usePageTitle'
import Shell27 from './Shell27'
import { Questions, Two } from './Bits'
import Count from './Count'
import { FIELDS, KINDS, KIND_ORDER, type Field, type Kind } from './data'

const BG: Record<Kind, Field> = { tshirt: 'sky', women: 'green', oversized: 'grey', hoodie: 'apricot', bomber: 'lavender', tote: 'brown', beanie: 'blue' }
const QS = ['How does giving work?', 'How do I know the money really arrives?', 'Can I choose a different cause for a piece?', 'Why a fixed amount instead of 100% of profits?', 'Does the shipping fee go to the cause?', 'Is Perfect World a charity?'].map((q) => FAQ.find((f) => f.q === q)!)

export default function Giving27() {
  const tr = useT()
  usePageTitle('How giving works')
  const [kind, setKind] = useState<Kind>('tshirt')
  const k = KINDS[kind]
  const share = (Number(k.give) / Number(k.price)) * 100
  return (
    <Shell27 active="/how-giving-works">
      <section className="y27-band is-paper"><div className="y27-in">
        <h1><Two a="Every piece" b="gives." /></h1>
        <p className="y27-lead">{tr('A fixed amount, already in the price and the same every time. Pick a piece and see.')}</p>
        <div className="y27-chips" role="group" aria-label={tr('Pick a piece')}>
          {KIND_ORDER.map((x) => <button key={x} type="button" aria-pressed={x === kind} onClick={() => setKind(x)}>{tr(KINDS[x].name)}</button>)}
        </div>
      </div></section>
      {/* The whole strip is the price; the coloured part is what is donated. */}
      <section className="y27-panel y27-share is-ink" aria-live="polite" style={{ ['--share' as string]: `${share}%` }}>
        <div className={`is-${BG[kind]}`}><b><Count to={k.give} /></b><span>{tr(kind === 'beanie' ? 'donated, shared by all six partners' : "donated to your design's partner")}</span></div>
        <div><b><Count to={k.price} /></b><span>{tr('is what you pay')}</span></div>
      </section>

      <section className="y27-band is-paper" id="where"><div className="y27-in">
        <h2><Two a="Where it" b="goes." /></h2>
        <p className="y27-lead">{tr('Every design is made with one of six partners, and its amount always goes to that partner. We pass it on directly, and you can ask us any time what a cause has received.')}</p>
        <div className="y27-logos">
          {FIELDS.map((f) => {
            const c = CAUSES.find((x) => x.slug === f.slug)!
            return <a key={f.slug} href={SITES[c.id]} {...ext} aria-label={`${c.partner}, ${tr('website')}`}><span><img src={c.logo} alt="" loading="lazy" /></span><b>{c.partner}{'\u00a0↗'}</b></a>
          })}
        </div>
        <A href="/projects" className="y27-link">{tr('Meet the six causes')}</A>
      </div></section>

      <section className="y27-split" aria-labelledby="y27-why">
        <img src="/v2/img/y27-hug.webp" alt={tr('Two friends hugging on a Munich street')} loading="lazy" />
        <div className="is-green">
          <h2 id="y27-why"><Two a="From profits to a" b="fixed amount." /></h2>
          <p className="y27-lead">{tr('From day one, 100% of profits was the mission behind Perfect World: proof that buying and business can exist to help, not to take.')}</p>
          <p className="y27-lead">{tr("Since 11.11, that mission has a number: every piece gives a fixed amount, shown next to the price and passed on to the partner. It's our next step in transparency.")}</p>
        </div>
      </section>

      <section className="y27-band is-paper"><div className="y27-in">
        <h2><Two a="Good" b="questions." /></h2>
        <Questions list={QS} />
        <A href="/shop" className="y27-btn is-ink">{tr('Shop the clothes')}</A>
      </div></section>
    </Shell27>
  )
}
