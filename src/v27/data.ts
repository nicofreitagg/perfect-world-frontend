import { useEffect, useState } from 'react'
import { getAllProducts } from '../utils/shopify'
import { getCollectionKey } from '../utils/productGrouping'
import type { ShopifyProduct, ShopifyVariant } from '../types/shopify.types'
import { CAUSES, causeBySlug, causeTitle } from '../v2/causes'
import { MIN_DESIGNS, NEW_PIECES, PIECES, isNewOG, minDesignOf, pieceOf } from '../v2/data'
import { hexOf, rankColours, variantColours } from '../v2/colours'

export type Field = 'paper' | 'ink' | 'red' | 'apricot' | 'lavender' | 'green' | 'blue' | 'grey' | 'brown' | 'sky'

// Each cause has one colour field, and one strand in the thread.
export const FIELDS: { slug: string; a: string; b: string; bg: Field; hex: string; line: string; says: string }[] = [
  { slug: 'talk-about-it', a: 'Talk', b: 'about it.', bg: 'lavender', hex: '#9A7CEB', line: '#BBA4F6', says: 'Nobody should have to carry it alone.' },
  { slug: 'one-world', a: 'One', b: 'world.', bg: 'sky', hex: '#3A9FE3', line: '#86D2FF', says: 'A childhood, even in the middle of a war.' },
  { slug: 'cool-down', a: 'Cool', b: 'down.', bg: 'green', hex: '#118C59', line: '#3CCB86', says: "Planted today, for people we'll never meet." },
  { slug: 'endangered-oceans', a: 'Endangered', b: 'oceans.', bg: 'blue', hex: '#2C66D0', line: '#5C97F5', says: "The sea looks after us. It's our turn." },
  { slug: 'wild-at-heart', a: 'Wild', b: 'at heart.', bg: 'grey', hex: '#64799A', line: '#A3B4CC', says: 'Room enough for elephants and for us.' },
  { slug: 'rich-in-life', a: 'Rich', b: 'in life.', bg: 'brown', hex: '#AB6445', line: '#D48A68', says: "Some wealth doesn't fit in a pocket." },
]
// The six cause icons, the same set the carousels use.
export const ICON: Record<string, string> = { 'talk-about-it': 'talk', 'one-world': 'one-world', 'cool-down': 'cool', 'endangered-oceans': 'oceans', 'wild-at-heart': 'wild', 'rich-in-life': 'rich' }
export const PLACE: Record<string, string> = { 'talk-about-it': 'Munich, Germany', 'one-world': 'Lviv, Ukraine', 'cool-down': 'Tutzing, Germany', 'endangered-oceans': 'Curaçao, Caribbean', 'wild-at-heart': 'Botswana, Africa', 'rich-in-life': 'Paya, Colombia' }
export const fieldOf = (slug?: string) => FIELDS.find((f) => f.slug === slug)

const np = (id: string) => NEW_PIECES.find((n) => n.id === id)!
export type Kind = 'tshirt' | 'women' | 'oversized' | 'hoodie' | 'bomber' | 'tote' | 'beanie'
export const KINDS: Record<Kind, { name: string; many: string; price: string; give: string }> = {
  tshirt: { name: 'T-shirt', many: 'T-shirts', price: PIECES.shirt.price, give: PIECES.shirt.give },
  women: { name: "Women's T-shirt", many: "Women's", price: np('women').price, give: np('women').give },
  oversized: { name: 'Oversized shirt', many: 'Oversized', price: PIECES.oversized.price, give: PIECES.oversized.give },
  hoodie: { name: 'Hoodie', many: 'Hoodies', price: PIECES.hoodie.price, give: PIECES.hoodie.give },
  bomber: { name: 'Bomber jacket', many: 'Bombers', price: np('bomber').price, give: np('bomber').give },
  tote: { name: 'Tote bag', many: 'Totes', price: PIECES.tote.price, give: PIECES.tote.give },
  beanie: { name: 'Beanie', many: 'Beanies', price: np('beanie').price, give: np('beanie').give },
}
export const KIND_ORDER = Object.keys(KINDS) as Kind[]

export type Style = 'minimal' | 'og' | 'logo'
export interface Item { p: ShopifyProduct; style: Style; slug?: string; kind: Kind; name: string }

/** What a Shopify listing is: which collection, which cause and which piece. Null for anything the shop doesn't show. */
export function itemOf(p: ShopifyProduct): Item | null {
  const k = pieceOf(p.title)
  const kind = (k in KINDS ? k : 'tshirt') as Kind
  if (/minimal/i.test(p.title)) {
    const d = minDesignOf(p.title)
    return d ? { p, style: 'minimal', slug: d.slug, kind, name: MIN_DESIGNS.find((x) => x.slug === d.slug)!.name } : null
  }
  if (isNewOG(p.title)) {
    const c = CAUSES.find((x) => x.name === getCollectionKey(p.title))
    return c ? { p, style: 'og', slug: c.slug, kind, name: causeTitle(c.name) } : null
  }
  if (/embroider|beanie/i.test(p.title)) return { p, style: 'logo', kind, name: kind === 'beanie' ? 'Logo beanie' : /embroider/i.test(p.title) ? 'Embroidered logo' : 'Logo' }
  return null
}

/** Everything in the shop, in a steady order. Undefined while loading, empty when Shopify can't be reached. */
export function useItems() {
  const [items, setItems] = useState<Item[] | undefined>(undefined)
  useEffect(() => {
    let live = true
    getAllProducts().then((all) => {
      const seen = new Set<string>()
      const list = all.map(itemOf).filter((i): i is Item => {
        if (!i || (i.style === 'logo' && !i.p.availableForSale)) return false
        // The black embroidered tee is listed twice in Shopify.
        const key = i.p.title.trim().toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      list.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || FIELDS.findIndex((f) => f.slug === a.slug) - FIELDS.findIndex((f) => f.slug === b.slug))
      if (live) setItems(list)
    }).catch(() => { if (live) setItems([]) })
    return () => { live = false }
  }, [])
  return items
}

/** The partner inside a sentence: one of the six needs its article. */
export const inText = (tr: (en: string) => string, partner?: string) => (partner === 'Mental Health Initiative' ? `${tr('the')} ${partner}` : partner)
export const partnerOf = (i: { slug?: string }) => causeBySlug(i.slug)?.partner

export const COLOUR = /colou?r|farbe/i
export const SIZE = /size|gr(ö|oe)(ß|ss)e/i
export const optOf = (v: ShopifyVariant, re: RegExp) => v.selectedOptions?.find((o) => re.test(o.name))?.value

/** A product's photos in one colour, the side with the design first. */
export function shotsOf(p: ShopifyProduct, colour?: string): string[] {
  const own = p.variants.find((v) => optOf(v, COLOUR) === colour)?.image?.url ?? p.images[0]?.url
  if (!own) return []
  // Mockup files carry the colour's code and the side: mockup-c088-back_….jpg
  const code = own.match(/mockup-(c\d+)/i)?.[1]
  const one = variantColours(p.variants).length < 2
  const same = p.images.map((i) => i.url).filter((u) => (code ? u.includes(`mockup-${code}-`) : one))
  const set = [...new Set([own, ...same])]
  // On embroidered pieces the logo sits on the front.
  const lead = /embroider/i.test(p.title) ? /front/i : /back|hinten/i
  const back = (u: string) => (lead.test(u) ? 0 : 1)
  return set.sort((a, b) => back(a) - back(b))
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const apart = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot((x[0] - y[0]) * 0.9, (x[1] - y[1]) * 1.3, (x[2] - y[2]) * 0.7) }

export const coloursOf = (i: Item) => rankColours(causeBySlug(i.slug)?.name ?? '', variantColours(i.p.variants), (x) => x)

/** The colour a card opens on: the design's own where it stands out on the field, otherwise the next that does. */
export function leadOf(i: Item, on: string, turn = 0): string | undefined {
  const all = coloursOf(i)
  // The natural Wild at Heart tote looks empty in its Shopify photo (white lines on natural).
  const blank = (c: string) => i.kind === 'tote' && i.slug === 'wild-at-heart' && /natural/i.test(c)
  const good = all.filter((c) => !blank(c) && apart(hexOf(c), on) > 105)
  const list = good.length ? good : [...all].sort((a, b) => apart(hexOf(b), on) - apart(hexOf(a), on))
  return list[turn % Math.max(1, list.length)]
}
export const linkOf = (i: Item, colour?: string) => `/product/${i.p.handle}${colour ? `?colour=${encodeURIComponent(colour)}` : ''}`

/** The garment that stands for each cause, on its own colour. */
export const GARMENT: Record<string, string> = { 'talk-about-it': 'talk-bomber', 'one-world': 'one-world', 'cool-down': 'cool-tote', 'endangered-oceans': 'oceans', 'wild-at-heart': 'wild-hoodie', 'rich-in-life': 'rich' }
