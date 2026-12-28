import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import { useCart } from '../contexts/CartContext'
import { trackViewContent } from '../utils/metaPixel'
import { getProduct } from '../utils/shopify'
import { getCollectionKey } from '../utils/productGrouping'
import { hexOf } from '../v2/colours'
import { CAUSES, causeBySlug, impactOf } from '../v2/causes'
import { cleanDescription } from '../v2/richText'
import { useNoDeliveryHere } from '../v2/shipZone'
import FitScale from '../v2/FitScale'
import type { ShopifyProduct } from '../types/shopify.types'
import Shell27 from './Shell27'
import { Garment, Rack, Worn } from './Bits'
import { COLOUR, KINDS, SIZE, coloursOf, fieldOf, itemOf, optOf, partnerOf, shotsOf, useItems } from './data'

export default function Product27() {
  const { handle } = useParams()
  const [got, setGot] = useState<{ handle?: string; p: ShopifyProduct | null } | null>(null)
  useEffect(() => {
    let live = true
    if (handle) getProduct(handle).then((p) => { if (live) setGot({ handle, p }) }).catch(() => { if (live) setGot({ handle, p: null }) })
    return () => { live = false }
  }, [handle])
  // Meta pixel: one ViewContent per product opened.
  useEffect(() => {
    const p = got?.p
    const v = p?.variants.find((x) => x.availableForSale) ?? p?.variants[0]
    if (p && v) trackViewContent({ productId: p.id, variantId: v.id, title: p.title, price: Number(v.price.amount) })
  }, [got])

  if (!got) return <Shell27 active="/shop"><div className="y27-pd is-loading" role="status" aria-label="Loading" /></Shell27>
  if (!got.p) return <Navigate to="/shop" replace />
  // Older cause designs have no page of their own: send people to that cause's pieces.
  if (!itemOf(got.p)) {
    const cause = CAUSES.find((c) => c.name === getCollectionKey(got.p!.title))
    return <Navigate to={cause ? `/shop?design=${cause.slug}` : '/shop'} replace />
  }
  return <Sheet key={got.p.id} p={got.p} />
}

function Sheet({ p }: { p: ShopifyProduct }) {
  const tr = useT()
  const item = useMemo(() => itemOf(p)!, [p])
  usePageTitle(p.title.split('|')[0].trim())
  const { addToCart, openCart } = useCart()
  const [params, setParams] = useSearchParams()
  const [size, setSize] = useState('M')
  const [shot, setShot] = useState(0)
  const items = useItems()
  const noShip = useNoDeliveryHere(p.variants)

  const colours = coloursOf(item)
  const wanted = params.get('colour')?.toLowerCase()
  const colour = colours.find((c) => c.toLowerCase() === wanted) ?? colours[0]
  const inColour = colours.length ? p.variants.filter((v) => optOf(v, COLOUR) === colour) : p.variants
  const sizeOf = (v: (typeof p.variants)[number]) => optOf(v, SIZE) ?? v.title
  const fits = (z: string) => inColour.find((v) => sizeOf(v).toUpperCase() === z.toUpperCase() && v.availableForSale)
  const variant = fits(size) ?? fits('M') ?? inColour.find((v) => v.availableForSale)
  const price = variant ? Number(variant.price.amount) : Number(p.priceRange.minVariantPrice.amount)
  const kind = KINDS[item.kind]
  const field = fieldOf(item.slug)
  const cause = causeBySlug(item.slug)
  const partner = partnerOf(item)
  const does = impactOf(cause?.id, item.kind === 'women' ? 'tshirt' : item.kind)
  const shots = shotsOf(p, colour)
  const mates = (items ?? []).filter((i) => i.slug === item.slug && i.style === item.style && i.p.id !== p.id && item.slug)

  const pick = (c: string) => { setShot(0); setParams((q) => { q.set('colour', c); return q }, { replace: true, preventScrollReset: true }) }
  const add = () => {
    if (!variant) return
    addToCart({ variantId: variant.id, productId: p.id, title: p.title, variant: variant.title, price, image: shots[0] ?? '', quantity: 1 })
    openCart()
  }

  return (
    <Shell27 active="/shop">
      <section className="y27-pd">
        <div className={`y27-stage is-${field?.bg ?? 'sand'}`}>
          <Garment src={shots[shot] ?? shots[0]} alt={`${tr(item.name)}, ${tr(kind.name)}${colour ? `, ${colour}` : ''}`} size={900} now />
          {shots.length > 1 && (
            <div className="y27-sides" role="group" aria-label={tr('Photos')}>
              {shots.map((s, n) => <button key={s} type="button" aria-pressed={n === shot} onClick={() => setShot(n)}>{tr(/back|hinten/i.test(s) ? 'Back' : 'Front')}</button>)}
            </div>
          )}
        </div>
        <div className="y27-buy is-paper">
          <p>{item.style === 'logo' ? 'Perfect World' : <A href={`/shop?design=${item.slug}${item.style === 'og' ? '&og=1' : ''}`}>{item.style === 'og' ? 'OG' : 'Minimal'}</A>}</p>
          <h1>{tr(item.name)}</h1>
          <p className="y27-price">{tr(kind.name)}, €{price.toFixed(2)}</p>
          <div className={`y27-gives is-${field?.bg ?? 'apricot'}`}>
            <b>€{kind.give}</b>
            <p>{partner ? <>{tr('of this is donated to')} <A href={`/project/${item.slug}`}>{partner}</A>.</> : tr('of this is donated, shared by all six partners.')}{does && <span>{tr(does)}</span>}</p>
          </div>
          {colours.length > 1 && (
            <fieldset>
              <legend>{tr('Colour')}: {colour}</legend>
              <div className="y27-swatches">{colours.map((c) => <button key={c} type="button" aria-pressed={c === colour} aria-label={c} title={c} onClick={() => pick(c)} style={{ background: hexOf(c) }} />)}</div>
            </fieldset>
          )}
          {inColour.length > 1 && (
            <fieldset>
              <legend><span>{tr('Size')}</span><A href="/size-guide">{tr('Size guide')}</A></legend>
              <div className="y27-sizes">{inColour.map((v) => <button key={v.id} type="button" disabled={!v.availableForSale} aria-pressed={v === variant} onClick={() => setSize(sizeOf(v))}>{sizeOf(v)}</button>)}</div>
            </fieldset>
          )}
          <FitScale piece={item.kind} />
          <button type="button" className="y27-btn is-ink y27-add" disabled={!variant} onClick={add}>
            {variant ? `${tr('Add to cart')}, €${price.toFixed(2)}` : tr(noShip ? "We don't deliver to your country yet" : 'Sold out')}
          </button>
          {noShip && !variant && <p>{tr('Currently we only ship within the EU and Switzerland. We hope to come to you soon.')} {tr('Still keen? Write to us at')} <a href="mailto:info@perfectworld.global">info@perfectworld.global</a>{tr(', maybe we can find a way.')}</p>}
          <p className="y27-when">{tr('Made to order in about 1½ to 2 weeks. Shipping from €5.95.')}</p>
          {p.descriptionHtml ? <div className="pw-desc" dangerouslySetInnerHTML={{ __html: cleanDescription(p.descriptionHtml) }} /> : p.description && <p>{p.description}</p>}
        </div>
      </section>
      <Worn item={item} items={items} />
      {mates.length > 0 && item.slug && <Rack slug={item.slug} items={mates} />}
      {item.style !== 'logo' && (
        <section className="y27-band is-paper"><div className="y27-in y27-also">
          <A href={`/shop?design=${item.slug}${item.style === 'og' ? '' : '&og=1'}`} className="y27-link">{tr(item.style === 'og' ? 'See this cause in Minimal' : 'See this cause in OG')}</A>
          <A href="/shop" className="y27-link">{tr('See all six causes')}</A>
        </div></section>
      )}
    </Shell27>
  )
}
