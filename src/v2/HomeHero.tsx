import { useEffect, useRef, useState } from 'react'
import { A } from './A'
import { useT } from './t'

// Home, first screen (25 Dec 2026): what Perfect World is in one line, one button, and a short silent
// clip from the launch film. The full film only loads when someone asks for it.
const FILM_START_S = 1.25 // skips the 11.11 card the film opens on

export default function HomeHero() {
  const tr = useT()
  const [film, setFilm] = useState(false)
  const [phone] = useState(() => window.matchMedia('(max-width:700px)').matches)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const loop = useRef<HTMLVideoElement>(null)
  // Browsers only autoplay a clip that is muted as an attribute too (React sets just the property).
  useEffect(() => {
    const v = loop.current
    if (!v || still || film) return
    v.muted = true
    v.setAttribute('muted', '')
    v.play().catch(() => {})
  }, [still, film])
  const size = phone ? '-43' : ''

  return (
    <section id="top" className="pwh pw-iso">
      <div className="pwh-copy">
        <h1 className="pwl-head">
          <span className="pw-hand pwl-head-a">{/* Capital S: in this hand font the small s closes into a loop and reads like @ */}{tr('For people who Still')}</span>
          <span className="pwl-head-row"><span className="pwl-hope pw-fat">{tr('CARE.')}<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path className="pw-draw pw-loop" pathLength={1000} d="M306 20 C 236 0, 104 4, 44 46 C -2 80, 6 148, 88 176 C 172 204, 318 198, 372 152 C 408 120, 398 60, 330 32 C 282 12, 222 10, 160 22" /></svg></span></span>
        </h1>
        <p className="pwh-lede">{tr('We make clothes that fund people doing something about it.')}</p>
        <div className="pwh-acts">
          <A href="/shop" className="pwh-btn">{tr('SHOP HOPE')}</A>
          <button type="button" className="pwh-film" onClick={() => setFilm(true)} disabled={film}>{tr('Watch the film')}</button>
        </div>
      </div>
      <div className="pwh-stage" style={{ backgroundImage: `url(/v2/img/home-loop${size}.webp)` }}>
        {film
          ? <video key="film" src={`/assets/videos/home-film-1111${size}.mp4#t=${FILM_START_S}`} controls autoPlay playsInline aria-label={tr('The Perfect World film')} />
          : <video key="loop" ref={loop} src={still ? undefined : `/assets/videos/home-loop${size}.mp4`} poster={`/v2/img/home-loop${size}.webp`} loop muted playsInline preload="auto" aria-label={tr('Friends laughing and hugging in Munich, wearing Perfect World')} />}
      </div>
    </section>
  )
}
