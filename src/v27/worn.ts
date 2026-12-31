import type { Kind } from './data'

// Nico's own photos of people wearing the Minimal pieces: the shoot of 24 October 2026 and Portugal.
// `kind` and `colour` say which piece it is, spelled as in Shopify, so a photo is never shown as another one.
// Files: public/v2/worn/<cause>-back.webp and -front.webp (4:5).
export const WORN: Record<string, { kind: Kind; colour: string; front: boolean }> = {
  'talk-about-it': { kind: 'bomber', colour: 'French Navy', front: true },
  'one-world': { kind: 'hoodie', colour: 'Black', front: true },
  'cool-down': { kind: 'hoodie', colour: 'Green Bay', front: true },
  'endangered-oceans': { kind: 'tshirt', colour: 'Black', front: false },
  'wild-at-heart': { kind: 'oversized', colour: 'Black', front: true },
  'rich-in-life': { kind: 'oversized', colour: 'Natural Raw', front: true },
}
export const wornPic = (slug: string, side: 'back' | 'front' = 'back') => `/v2/worn/${slug}-${side}.webp`
