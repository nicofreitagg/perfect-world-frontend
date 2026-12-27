import { isPublicHost } from '../v2/launch'

// The 2027 look (Nico, 27 Dec 2026). A trial until he says go: previews show it after opening
// any page with ?look=2027 (kept for the visit; ?look=now goes back). The public site never does.
const KEY = 'pw-look'

export function isLook27(): boolean {
  if (typeof window === 'undefined' || isPublicHost()) return false
  try {
    const asked = new URLSearchParams(window.location.search).get('look')
    if (asked) sessionStorage.setItem(KEY, asked)
    return sessionStorage.getItem(KEY) === '2027'
  } catch {
    return new URLSearchParams(window.location.search).get('look') === '2027'
  }
}
