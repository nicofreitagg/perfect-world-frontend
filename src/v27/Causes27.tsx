import { A } from '../v2/A'
import { useT } from '../v2/t'
import { CAUSES } from '../v2/causes'
import { usePageTitle } from '../hooks/usePageTitle'
import Shell27 from './Shell27'
import Strings from './Strings'
import { CauseIcon, HopeAll, Two } from './Bits'
import { FIELDS, GARMENT } from './data'

export default function Causes27() {
  const tr = useT()
  usePageTitle('Causes')
  return (
    <Shell27 active="/projects">
      <section className="y27-causes">
        <div className="y27-pad"><div className="y27-in">
          <h1><Two a="The people doing" b="the work." /></h1>
          <p className="y27-lead">{tr('Six causes, six partners. Each design is made with one of them, and its amount always goes there.')}</p>
        </div></div>
        <Strings join light className="is-join" />
      </section>
      {FIELDS.map((f, n) => {
        const c = CAUSES.find((x) => x.slug === f.slug)!
        return (
          <A key={f.slug} href={`/project/${f.slug}`} className={`y27-wide is-${f.bg}${n % 2 ? ' is-flip' : ''}`}>
            <span className="y27-wide-pic"><img src={`/v2/img/mm-${GARMENT[f.slug]}.webp`} alt="" loading="lazy" /></span>
            <span className="y27-wide-copy">
              <CauseIcon slug={f.slug} />
              <h2>{f.a} <i>{f.b}</i></h2>
              <b>{c.partner}</b>
              <span>{tr(c.place)}</span>
              <p>{tr(f.says)}</p>
              <span className="y27-more">{tr('Meet them')}</span>
            </span>
          </A>
        )
      })}
      <HopeAll />
      <section className="y27-band is-paper"><div className="y27-in">
        <h2><Two a="Pick a piece." b="We pass it on." /></h2>
        <div className="y27-acts"><A href="/shop" className="y27-btn is-ink">{tr('Shop the clothes')}</A><A href="/how-giving-works" className="y27-link">{tr('How giving works')}</A></div>
      </div></section>
    </Shell27>
  )
}
