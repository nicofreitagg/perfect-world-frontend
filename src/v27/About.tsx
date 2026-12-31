import type { ShopifyProduct } from '../types/shopify.types'
import { useT } from '../v2/t'
import { WORDS } from './words'
import type { Item, Kind } from './data'

// What a product page says about its piece, in English and German. Shopify only holds one language,
// so the site writes this itself; the fabric facts are the ones in the Shopify descriptions.
const HOOK: Record<string, string> = {
  'talk-about-it': 'Sometimes the bravest thing is starting the conversation.',
  'one-world': 'A quiet reminder that we all share the same home.',
  'cool-down': 'For a planet that deserves to breathe a little easier.',
  'endangered-oceans': 'For the reefs that keep our oceans alive.',
  'wild-at-heart': 'For the wild that lives in all of us.',
  'rich-in-life': 'What does it really mean to be rich?',
}
const FEEL: Record<Kind, string> = {
  tshirt: 'Soft from the first day, and made to stay with you for years.',
  women: 'A closer cut that sits well without clinging, in soft organic cotton.',
  oversized: 'Wide, relaxed and a little heavier. Big on purpose.',
  hoodie: "Heavy, warm and brushed on the inside. The one you'll reach for every cold morning.",
  bomber: 'Light on the shoulders, warm all winter, and roomy enough for a tee or a sweater underneath.',
  tote: 'Sturdy enough for books, groceries and a day at the beach.',
  beanie: 'Ribbed, snug and easy to wear every day.',
}
const WASH = "Wash at 30°C inside out with similar colours. Don't tumble dry, and don't iron directly on the print."
const MADE = ['Made by Stanley/Stella, a Fair Wear member', 'Printed to order']
const DETAILS: Record<Kind, string[]> = {
  tshirt: ['100% organic cotton, 180 g/m²', 'Classic unisex fit', 'Ribbed collar', ...MADE, WASH],
  women: ['100% organic cotton, 180 g/m²', "Women's medium fit", 'Ribbed collar', ...MADE, WASH],
  oversized: ['100% organic cotton, 200 g/m²', 'Oversized fit with dropped shoulders', 'Ribbed collar', ...MADE, WASH],
  hoodie: ['100% organic cotton, 350 g/m², brushed inside', 'Double-layered hood', 'Kangaroo pocket', ...MADE, WASH],
  bomber: ['Shell and padded lining made from 100% recycled polyester', 'Medium fit', 'Metal zip, inside pocket and zipped sleeve pocket', ...MADE, "Wash at 30°C. Don't bleach, tumble dry or dry clean. Iron on low heat, never directly on the print."],
  tote: ['80% recycled cotton, 20% recycled polyester, 300 g/m²', 'Long handles with reinforced stitching', ...MADE, WASH],
  beanie: ['Fisherman beanie by AS Colour', 'Ribbed knit with a foldable brim', 'One size', 'Made to order'],
}
// The embroidered pieces come from different makers, so each says only what its own listing says.
const logoDetails = (p: ShopifyProduct, kind: Kind): string[] => {
  if (kind === 'beanie') return DETAILS.beanie
  const cotton = kind === 'hoodie'
    ? /black/i.test(p.title) ? 'Outside 100% organic cotton, inside 80% organic cotton and 20% recycled polyester' : '100% organic cotton, 350 g/m²'
    : /organic cotton/i.test(p.description ?? '') ? 'Organic cotton' : ''
  return [cotton, 'Embroidered logo on the front', 'Made to order'].filter(Boolean)
}

export default function About({ item }: { item: Item }) {
  const tr = useT()
  const logo = item.style === 'logo'
  const words = item.slug ? WORDS[item.slug] : undefined
  const feel = item.kind === 'tshirt' && logo ? 'Quiet enough for every day.' : FEEL[item.kind]
  const list = logo ? logoDetails(item.p, item.kind) : item.style === 'og' && item.kind === 'oversized' ? DETAILS.oversized.map((d) => (d.includes('200 g') ? '100% organic cotton, heavy jersey' : d)) : DETAILS[item.kind]
  return (
    <div className="y27-about">
      <p className="y27-lead">{tr(logo ? "For everyone who can't choose just one." : HOOK[item.slug!])}</p>
      <p>{tr(words ? words.us[1] : 'Mental health, reefs, forests, elephants, and children in Ukraine and Colombia. This one stands with all six.')}</p>
      <p>{tr(feel)}</p>
      <details>
        <summary>{tr('Fabric and care')}</summary>
        <ul>{list.map((d) => <li key={d}>{tr(d)}</li>)}</ul>
      </details>
      <details>
        <summary>{tr('Delivery and returns')}</summary>
        <p>{tr("Every piece is made just for you, so we can't exchange pieces that simply don't fit. Please check the size guide first. If something arrives faulty, write to support@perfectworld.global and we'll make it right.")}</p>
      </details>
    </div>
  )
}
