import { isPublicHost } from '../v2/launch'

// The 2027 look (Nico, 27 Dec 2026). A trial until he says go: previews show it after opening
// any page with ?look=2027 (kept for the visit; ?look=now goes back). The public site never does.
const KEY = 'pw-look'

function asked(): string | null {
  if (typeof window === 'undefined' || isPublicHost()) return null
  try {
    const look = new URLSearchParams(window.location.search).get('look')
    if (look) sessionStorage.setItem(KEY, look)
    return sessionStorage.getItem(KEY)
  } catch {
    return new URLSearchParams(window.location.search).get('look')
  }
}

export const isLook27 = () => ['2027', 'woven'].includes(asked() ?? '')

// The looser version (28 Dec): colours fade into each other and one set of strings runs through
// the whole page. Home only so far, with ?look=woven, so it can sit next to the current one.
export const isWoven = () => asked() === 'woven'
