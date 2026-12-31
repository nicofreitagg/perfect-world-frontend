import { useRef, useState } from 'react'
import { A } from '../v2/A'
import { useT } from '../v2/t'
import { usePageTitle } from '../hooks/usePageTitle'
import Shell27 from './Shell27'
import { Say, Two } from './Bits'

const VOICES = [
  { name: 'Ilai Bachrach', quote: 'Perfect World for me is about creating one world where we care for each other and love each other the way we are, as imperfect beings.' },
  { name: 'Sandro Gambardella', quote: 'Other than the really cool designs, I love knowing that after I buy something, it goes to a cause that fuels something positive.' },
  { name: 'Nico Higgins', quote: 'It makes it easier for people to make a difference and help charities they may not have heard of.' },
]

export default function Story27() {
  const tr = useT()
  usePageTitle(tr('Our story'))
  const film = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  return (
    <Shell27 active="/about">
      <section className="y27-split y27-me">
        <img src="/v2/img/vision.webp" alt={tr('Nico, founder of Perfect World, smiling')} />
        <div className="is-apricot">
          <h1><Two a="Hi, I’m" b="Nico." /></h1>
          <p className="y27-lead">{tr("Perfect World started long before the brand ever existed. I spent nine months in a hospital, long enough to realize that my pain wasn't unique. Everyone around me was carrying something.")}</p>
        </div>
      </section>

      <section className="y27-band is-paper"><div className="y27-in y27-tell">
        <h2><Two a="From pain to" b="purpose." /></h2>
        <div>
          <p>{tr('And yet, even in all that heaviness, I saw something else: people helping each other. People caring. People trying. It changed me.')}</p>
          <p>{tr('I had always lived a privileged life. South Africa, Germany, California, Spain. I saw beautiful places, met incredible people, and learned what opportunity feels like. But I also learned what responsibility feels like.')}</p>
        </div>
      </div></section>

      <Say a="Privilege without action is just" b="comfort." bg="blue" />

      <section className="y27-band is-paper"><div className="y27-in y27-tell">
        <h2><Two a="Just one" b="belief." /></h2>
        <div>
          <p>{tr("During that time in the hospital, I realized something simple but important: my pain isn't special. But what I do with it can be. I wanted to give back. I wanted to create something that didn't just exist, but helped.")}</p>
          <p>{tr("I didn't have the perfect business plan. I didn't know anything about fashion. I didn't have an investor. I just had one belief:")}</p>
        </div>
      </div></section>

      <Say a="Money should help people," b="not hurt them." bg="green" />

      <section className="y27-panel y27-film is-ink" aria-label={tr('Founder video')}>
        <video ref={film} src="/v2/video/founder.mp4" poster="/v2/img/founder-poster.jpg" controls={playing} playsInline preload="none" aria-label={tr('A message from Nico')} />
        {!playing && <button type="button" className="y27-btn" onClick={() => { setPlaying(true); film.current?.play().catch(() => {}) }}>{tr('Play the video')}</button>}
      </section>

      <section className="y27-split is-flip">
        <img src="/v2/img/y27-hug.webp" alt={tr('Two friends hugging on a Munich street')} loading="lazy" />
        <div className="is-lavender">
          <h2><Two a="Help," b="not take." /></h2>
          <p className="y27-lead">{tr('From day one, Perfect World was my way of showing that buying and business can exist to help, not to take.')}</p>
          <p className="y27-lead">{tr('Because I believe we are stronger together. Change happens and hope grows when we join forces.')}</p>
        </div>
      </section>

      <section className="y27-panel y27-band is-sky" aria-labelledby="y27-voices"><div className="y27-in">
        <h2 id="y27-voices"><Two a="Why they" b="wear it." /></h2>
        <ul className="y27-voices">
          {VOICES.map((v) => <li key={v.name}><blockquote>{tr(v.quote)}</blockquote><p>{v.name}</p></li>)}
        </ul>
      </div></section>

      <section className="y27-band is-paper"><div className="y27-in">
        <h2><Two a="Perfect World isn’t mine anymore." b="It’s ours." /></h2>
        <p className="y27-lead">{tr("I built this movement because I've received more love in my life than I ever deserved. This is my way of giving some of it back.")}</p>
        <p className="y27-lead">{tr('Thanks for being here. Truly.')} Nico</p>
        <div className="y27-acts"><A href="/projects" className="y27-btn is-ink">{tr('Meet the six causes')}</A><A href="/shop" className="y27-link">{tr('Shop the clothes')}</A></div>
      </div></section>
    </Shell27>
  )
}
