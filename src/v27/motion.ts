import { useEffect, type RefObject } from 'react'

export const calm = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(.16,.8,.24,1)'

// What moves as it scrolls into view. Nothing is hidden beforehand, so a page never stays blank.
const UP = [{ transform: 'translateY(48px)', opacity: 0 }, { transform: 'none', opacity: 1 }]
const WIPE = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]
const RISE = [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]
const MOVES: [string, Keyframe[], number, number][] = [
  ['h2:not(aside *)', UP, 700, 0],
  ['h2 i', [{ transform: 'translateX(-.35em) skewX(8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 900, 0],
  ['.y27-bar > div', WIPE, 800, 110],
  ['.y27-tile:not(.y27-card.is-bare *)', RISE, 800, 90],
  ['.y27-steps li, .y27-voices li, .y27-does li, .y27-facts li', UP, 650, 90],
  ['.y27-logos a', UP, 600, 70],
]

/** Animates the pieces above once, the first time each one is seen. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el || calm() || !('IntersectionObserver' in window)) return
    const seen = new WeakSet<Element>()
    const plan = new WeakMap<Element, [Keyframe[], KeyframeAnimationOptions][]>()
    const io = new IntersectionObserver((list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue
        io.unobserve(e.target)
        plan.get(e.target)?.forEach(([k, o]) => e.target.animate(k, o))
      }
    })
    const scan = () => {
      for (const [sel, keys, duration, gap] of MOVES) for (const x of el.querySelectorAll(sel)) {
        if (seen.has(x)) continue
        seen.add(x)
        const n = gap ? [...x.parentElement!.children].indexOf(x) % 6 : 0
        plan.set(x, [[keys, { duration, delay: n * gap + (sel === 'h2 i' ? 160 : 0), easing: EASE, fill: 'backwards' }]])
        io.observe(x)
      }
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(el, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [root])
}

/** How far an element has travelled up the screen, 0 to 1, handed to CSS as --p. */
export function useScrollShare(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (calm()) { el.style.setProperty('--p', '1'); return }
    let raf = 0
    const set = () => {
      raf = 0
      const r = el.getBoundingClientRect(), v = window.innerHeight
      el.style.setProperty('--p', Math.max(0, Math.min(1, (v - r.top) / (v + r.height))).toFixed(4))
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(set) }
    set()
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', go); window.removeEventListener('resize', go) }
  }, [ref])
}
