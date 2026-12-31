import { useParams } from 'react-router-dom'
import NotFound from '../pages/NotFound'
import { A } from '../v2/A'
import { useEur, useT } from '../v2/t'
import { CAUSES, IMPACT, SITES, ext, type GiveKind } from '../v2/causes'
import { usePageTitle } from '../hooks/usePageTitle'
import Shell27 from './Shell27'
import { CauseIcon, HopeOf, Moments, Rack, Two } from './Bits'
import { FIELDS, GARMENT, KINDS, fieldOf, inText, useItems } from './data'
import { WORDS } from './words'

const BLOCKS: [string, string, 'why' | 'us' | 'them'][] = [['Why it', 'matters.', 'why'], ['What we do', 'together.', 'us'], ['', '', 'them']]
const GIVES: GiveKind[] = ['tote', 'tshirt', 'oversized', 'hoodie', 'bomber']

export default function Cause27() {
  const tr = useT()
  const eur = useEur()
  const { slug } = useParams()
  const items = useItems()
  const f = fieldOf(slug)
  const c = CAUSES.find((x) => x.slug === slug)
  usePageTitle(f ? `${f.a} ${f.b}`.replace('.', '') : undefined)
  if (!f || !c) return <NotFound />
  const next = FIELDS[(FIELDS.indexOf(f) + 1) % FIELDS.length]
  const impact = IMPACT[c.id]
  const words = WORDS[f.slug]
  const site = SITES[c.id]
  return (
    <Shell27 active="/projects">
      <section className={`y27-chero is-${f.bg}`}>
        <div>
          <CauseIcon slug={f.slug} />
          <h1>{f.a} <i>{f.b}</i></h1>
          <p className="y27-lead">{tr(f.says)}</p>
          <p><b>{c.partner}</b><br />{tr(c.place)}</p>
          <div className="y27-acts">
            <A href={`/shop?design=${c.slug}`} className="y27-btn">{tr('Wear this cause')}</A>
            {site && <a href={site} {...ext} className="y27-link">{tr('Visit')} {inText(tr, c.partner)}{'\u00a0↗'}</a>}
          </div>
        </div>
        <img src={`/v2/img/mm-${GARMENT[c.slug]}.webp`} alt="" />
      </section>

      <HopeOf key={c.slug} slug={c.slug} />

      <section className="y27-band is-paper"><div className="y27-in y27-blocks">
        {BLOCKS.map(([a, b, part]) => (
          <div key={part}>
            <h2>{part === 'them' ? <>{tr('This is')}{inText(tr, c.partner) !== c.partner && ` ${tr('the')}`} <i>{c.partner}.</i><img src={c.logo} alt={`${c.partner} logo`} className="y27-plogo" /></> : <Two a={a} b={b} />}</h2>
            <div>{words[part].map((p) => <p key={p}>{tr(p)}</p>)}</div>
          </div>
        ))}
      </div></section>

      <Moments key={`m-${c.slug}`} slug={c.slug} />

      <section className={`y27-panel y27-band is-${f.bg}`} aria-labelledby="y27-does"><div className="y27-in">
        <h2 id="y27-does"><Two a="What you" b="pass on." /></h2>
        <p className="y27-lead">{tr('With every piece, this much is donated to')} {inText(tr, c.partner)}.</p>
        <ul className="y27-does">
          {GIVES.map((k) => <li key={k}><b>{eur(KINDS[k].give)}</b><span>{tr(KINDS[k].name)}</span>{impact?.items[k] && <p>{tr(impact.items[k]!)}</p>}</li>)}
        </ul>
        {impact && <p className="y27-note">{tr(impact.note)}</p>}
      </div></section>

      {items && <Rack slug={c.slug} items={items.filter((i) => i.slug === c.slug && i.style === 'minimal')} head={false} />}

      <A href={`/project/${next.slug}`} className={`y27-panel y27-next is-${next.bg}`}>
        <span>{tr('Next')}</span>
        <h2>{next.a} <i>{next.b}</i></h2>
      </A>
    </Shell27>
  )
}
