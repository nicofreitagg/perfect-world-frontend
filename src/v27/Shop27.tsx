import { useSearchParams } from 'react-router-dom'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import Shell27 from './Shell27'
import { Card, Rack, Two } from './Bits'
import { FIELDS, KINDS, KIND_ORDER, fieldOf, useItems, type Kind } from './data'

// The shop: six fields, one per cause, with its pieces on them. Pick a piece and it becomes a plain grid.
export default function Shop27() {
  const tr = useT()
  usePageTitle(tr('Shop'))
  const items = useItems()
  const [params, setParams] = useSearchParams()
  const og = params.has('og') || window.location.hash === '#og'
  const cause = fieldOf(params.get('design') ?? undefined)
  const inLine = (items ?? []).filter((i) => i.style === (og ? 'og' : 'minimal') && (!cause || i.slug === cause.slug))
  const logos = (items ?? []).filter((i) => i.style === 'logo')
  const kinds = KIND_ORDER.filter((k) => inLine.some((i) => i.kind === k))
  const asked = params.get('piece') as Kind | null
  const piece = asked && kinds.includes(asked) ? asked : null
  const set = (next: Record<string, string | null>) => setParams((q) => {
    for (const [k, v] of Object.entries(next)) if (v === null) q.delete(k); else q.set(k, v)
    return q
  }, { replace: true, preventScrollReset: true })
  const line = (toOg: boolean) => {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    set({ og: toOg ? '1' : null })
  }

  return (
    <Shell27 active="/shop">
      <section className="y27-band is-paper y27-shophead">
        <div className="y27-in">
          <h1>{cause ? <>{cause.a} <i>{cause.b}</i></> : <Two a="What matters" b="to you?" />}</h1>
          <p className="y27-lead">{tr(og ? 'OG says it out loud. This is where it all began.' : 'Minimal says it quietly: one fine line and a small logo.')}</p>
          <div className="y27-tabs" role="group" aria-label={tr('Collection')}>
            <button type="button" aria-pressed={!og} onClick={() => line(false)}>Minimal</button>
            <button type="button" aria-pressed={og} onClick={() => line(true)}>OG</button>
          </div>
          <div className="y27-chips" role="group" aria-label={tr('Pick a piece')}>
            <button type="button" aria-pressed={!piece} onClick={() => set({ piece: null })}>{tr('Everything')}</button>
            {kinds.map((k) => <button key={k} type="button" aria-pressed={piece === k} onClick={() => set({ piece: k })}>{tr(KINDS[k].many)}</button>)}
          </div>
          {cause && <button type="button" className="y27-link" onClick={() => set({ design: null })}>{tr('Show all six causes')}</button>}
        </div>
      </section>

      {!items && <p className="y27-wait is-paper" role="status">{tr('Loading the pieces…')}</p>}
      {items && !items.length && <p className="y27-wait is-paper">{tr("The shop didn't load. Please try again in a moment.")}</p>}

      {piece
        ? <section className="y27-band is-paper y27-gridband"><div className="y27-in y27-shop">{inLine.filter((i) => i.kind === piece).map((i) => <Card key={i.p.id} item={i} />)}</div></section>
        : FIELDS.map((f) => <Rack key={f.slug} photo slug={f.slug} items={inLine.filter((i) => i.slug === f.slug)} />)}

      {!cause && !piece && logos.length > 0 && (
        <section className="y27-band is-paper" aria-labelledby="y27-logo">
          <div className="y27-in">
            <h2 id="y27-logo"><Two a="For all" b="six." /></h2>
            <p className="y27-lead">{tr("Can't choose just one? What these pieces donate is shared by all six.")}</p>
            <div className="y27-shop">{logos.map((i) => <Card key={i.p.id} item={i} />)}</div>
          </div>
        </section>
      )}

      <section className="y27-panel y27-band is-sand" aria-labelledby="y27-made">
        <div className="y27-in">
          <h2 id="y27-made"><Two a="Made for you," b="not for a shelf." /></h2>
          <ul className="y27-facts">
            <li><b>{tr('Organic cotton')}</b>{tr('T-shirts and hoodies')}</li>
            <li><b>{tr('Recycled fabric')}</b>{tr('Bomber and tote bag')}</li>
            <li><b>{tr('Fair Wear')}</b>{tr('Stanley/Stella is a member')}</li>
            <li><b>{tr('1½ to 2 weeks')}</b>{tr('Shipping from €5.95, within Europe')}</li>
          </ul>
          <A href="/size-guide" className="y27-link">{tr('Size guide')}</A>
        </div>
      </section>
    </Shell27>
  )
}
