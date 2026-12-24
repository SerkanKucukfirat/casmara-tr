import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { actName, bySlug, collections, img, milestones, phrase, section, type Collection } from '../content'
import { Bead, turn, useScene } from './stage'
import { AutoVideo, FilmLightbox } from './ui'

const golden = bySlug(collections, 'golden-age-intense-treatment') as Collection

// The bottle comes closer, a round lens opens on it and grows until the gel itself fills the screen.
export function Closer() {
  const ref = useRef<HTMLElement>(null)
  const items = section(golden, 'ingredients')!.items.filter(i => i.image)
  useScene(ref, el => {
    gsap
      .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, defaults: { ease: 'none' } })
      .to('.cl-bottle', { scale: 2.1, duration: 4 }, 0)
      .to('.cl-title .a', { xPercent: -30, opacity: 0, duration: 2 }, 1.4)
      .to('.cl-title .b', { xPercent: 30, opacity: 0, duration: 2 }, 1.4)
      .fromTo('.cl-gel', { '--r': 0 }, { '--r': 13, duration: 1.4, ease: 'power2.out' }, 0.6)
      .fromTo('.cl-gel video', { scale: 1.7 }, { scale: 1, duration: 4 }, 0.6)
      .to('.cl-gel', { '--r': 76, duration: 2.2, ease: 'power2.in' }, 2.2)
      .fromTo('.cl-copy h3', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 4.4)
      .fromTo('.cl-ing', { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.35 }, 4.7)
      .to({}, { duration: 0.8 })
    return turn(el, gsap.utils.toArray<HTMLElement>('.cl-bottle', el), 'pack')
  })
  return (
    <section className="closer" ref={ref} aria-label="Golden Age aktif içerikleri">
      <div className="cl-in">
        <h2 className="cl-title">
          <span className="a">Yakından</span> <span className="b">bakın.</span>
        </h2>
        <img className="cl-bottle" src={img('sise-golden-cream')} alt="" loading="lazy" />
        <div className="cl-gel">
          <AutoVideo name="makro" />
        </div>
        <div className="cl-copy wrap">
          <h3>Golden Age’in içinde ne var?</h3>
          <ul>
            {items.map(i => (
              <li className="cl-ing" key={i.name}>
                <img src={img(i.image!)} alt="" loading="lazy" />
                <strong>{actName(i.name)}</strong>
                <span>{i.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

// Six steps of one treatment, each with its own moment from the protocol film. Wide screens slide it sideways, touch screens swipe.
export function Protocol() {
  const ref = useRef<HTMLElement>(null)
  const [film, setFilm] = useState(false)
  const steps = section(golden, 'protocol')!.steps
  useScene(ref, el => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px)', () => {
      const track = el.querySelector<HTMLElement>('.pt-track')!
      const run = () => track.scrollWidth - window.innerWidth
      gsap.to(track, { x: () => -run(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
      gsap.to('.pt-bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    })
    return () => mm.revert()
  })
  return (
    <section className="protocol" ref={ref}>
      <div className="pt-in">
        <div className="pt-track">
          <div className="pt-head">
            <h2>Bir bakım, altı adım</h2>
            <p>Golden Age protokolü kabinde bu sırayla ilerler. Görüntüler gerçek uygulamadan.</p>
          </div>
          {steps.map((s, i) => (
            <article className="pt-step" key={s.n}>
              <div className="pt-vid">
                <AutoVideo name={`asama-${i + 1}`} />
              </div>
              <div className="pt-copy">
                <span className="pt-n">{i + 1}</span>
                <h3>{phrase(s.title)}</h3>
                <p>{s.desc}</p>
              </div>
            </article>
          ))}
          <button className="pt-film" onClick={() => setFilm(true)}>
            <img src={img('vid-touch')} alt="" loading="lazy" />
            <span>
              <span className="ico-play" />
              Uygulamanın tamamını izleyin
            </span>
          </button>
        </div>
        <div className="pt-bar" aria-hidden>
          <i />
        </div>
      </div>
      <FilmLightbox open={film} onClose={() => setFilm(false)} title={golden.title} />
    </section>
  )
}

// Eight firsts: the year rolls over like an odometer while the pink field stays put.
export function Years() {
  const ref = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  useScene(ref, el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: s => setAt(Math.min(milestones.length - 1, Math.floor(s.progress * milestones.length))),
    })
    gsap.utils
      .toArray<HTMLElement>('.bead')
      .forEach(b => gsap.fromTo(b, { yPercent: 90 * Number(b.dataset.depth) }, { yPercent: -120 * Number(b.dataset.depth), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }))
  })
  return (
    <section className="years" ref={ref}>
      <div className="yr-in">
        <Bead kind="jel" className="y1" depth={1} />
        <Bead kind="inci" className="y2" depth={1.6} />
        <Bead kind="damla" className="y3" depth={0.7} />
        <h2>İlklerin markası</h2>
        <div className="yr-num" aria-hidden>
          {milestones[at].year.split('').map((d, i) => (
            <span key={i}>
              <i style={{ transform: `translateY(${-Number(d) * 10}%)`, transitionDelay: `${i * 60}ms` }}>
                {'0123456789'.split('').map(n => (
                  <b key={n}>{n}</b>
                ))}
              </i>
            </span>
          ))}
        </div>
        <ol className="yr-list">
          {milestones.map((m, i) => (
            <li key={m.year} className={i === at ? 'on' : ''}>
              <strong>{m.year}</strong>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>
        <div className="yr-dots" aria-hidden>
          {milestones.map((m, i) => (
            <i key={m.year} className={i <= at ? 'on' : ''} />
          ))}
        </div>
      </div>
    </section>
  )
}
