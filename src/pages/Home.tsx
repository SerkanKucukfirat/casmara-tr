import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { bySlug, cares, collections, concerns, featured, focus, img, milestones, section, type Collection } from '../content'
import { reduced, useReveal } from '../components/motion'
import { Arrow, AutoVideo, FilmLightbox } from '../components/ui'
import '../home.css'

const golden = bySlug(collections, 'golden-age-intense-treatment') as Collection

// Scroll choreography for one section; nothing runs when the visitor prefers reduced motion (home.css then shows the end state).
function useScene(ref: RefObject<HTMLElement | null>, build: (el: HTMLElement) => void | (() => void)) {
  useEffect(() => {
    const el = ref.current
    if (!el || reduced()) return
    let clean: void | (() => void)
    const ctx = gsap.context(() => {
      clean = build(el)
    }, el)
    return () => {
      clean?.()
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

type BeadKind = 'jel' | 'cam' | 'inci' | 'damla'
// A drop of mask gel. `depth` sets how far it moves with the pointer and the scroll.
function Bead({ kind, className, depth = 1 }: { kind: BeadKind; className: string; depth?: number }) {
  return (
    <span className={`bead ${className}`} data-depth={depth} aria-hidden>
      <img src={img(`jel-${kind}`)} alt="" />
    </span>
  )
}

// First visit of a session: six drops circle while the counter runs, melt into one and fill the screen with mask pink.
const SEEN = 'casmara-acilis'
function Opening({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    root.classList.add('locked')
    const finish = () => {
      root.classList.remove('locked')
      sessionStorage.setItem(SEEN, '1')
      onDone()
    }
    const n = { v: 0 }
    const ctx = gsap.context(() => {
      const drops = gsap.utils.toArray<HTMLElement>('.op-drop')
      const R = Math.min(window.innerWidth, window.innerHeight) * 0.17
      drops.forEach((d, i) => {
        const a = (i / drops.length) * Math.PI * 2
        gsap.set(d, { x: Math.cos(a) * R, y: Math.sin(a) * R, scale: 0 })
      })
      gsap
        .timeline({ onComplete: finish })
        .to(drops, { scale: 1, duration: 0.6, stagger: 0.06, ease: 'back.out(1.8)' }, 0)
        .to('.op-ring', { rotation: 200, duration: 1.9, ease: 'power2.inOut' }, 0)
        .to(n, { v: 100, duration: 1.6, ease: 'power1.inOut', onUpdate: () => count.current && (count.current.textContent = String(Math.round(n.v))) }, 0)
        .to(drops, { x: 0, y: 0, duration: 0.7, ease: 'power3.in' }, 1.1)
        .to('.op-count', { opacity: 0, duration: 0.25 }, 1.55)
        .to('.op-fill', { scale: 1, duration: 0.9, ease: 'power4.inOut' }, 1.6)
        .to(el, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, 2.4)
    }, el)
    return () => {
      root.classList.remove('locked')
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="opening" ref={ref} aria-hidden>
      <div className="op-ring">
        {(['jel', 'inci', 'jel', 'cam', 'jel', 'inci'] as BeadKind[]).map((k, i) => (
          <img key={i} className="op-drop" src={img(`jel-${k}`)} alt="" />
        ))}
      </div>
      <span className="op-fill" />
      <span className="op-count" ref={count}>
        0
      </span>
    </div>
  )
}

// What the drops around the bottle stand for: three actives of the Golden Age formula.
const NOTES = [
  { name: 'Exosome Technology', text: 'yenilenme desteği', className: 'n1' },
  { name: 'Pro-Collagen', text: 'sıkılık ve elastikiyet görünümü', className: 'n2' },
  { name: 'HyalFirm®', text: 'yoğun nem ve dolgunluk', className: 'n3' },
]

function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [film, setFilm] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !ready || reduced()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .fromTo('.h-line > span', { yPercent: 112 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0)
        .fromTo('.h-bottle img', { y: 160, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.1)
        .fromTo('.bead > img', { scale: 0 }, { scale: 1, duration: 1.3, ease: 'elastic.out(1,0.7)', stagger: 0.07 }, 0.45)
        .fromTo('.h-note', { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.14 }, 1)
        .fromTo('.h-note i', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.out', stagger: 0.14 }, 1)
        .fromTo('.h-foot > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.8)
    }, el)
    return () => ctx.revert()
  }, [ready])

  useScene(ref, el => {
    const beads = gsap.utils.toArray<HTMLElement>('.bead')
    const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
    gsap.to('.h-line.a', { xPercent: -16, ease: 'none', scrollTrigger: st })
    gsap.to('.h-line.b', { xPercent: 16, ease: 'none', scrollTrigger: st })
    gsap.to('.h-bottle', { yPercent: 12, rotation: 14, ease: 'none', scrollTrigger: st })
    beads.forEach(b => gsap.to(b, { yPercent: -70 * Number(b.dataset.depth), ease: 'none', scrollTrigger: st }))
    if (!window.matchMedia('(hover: hover)').matches) return
    // the drops drift after the pointer, near ones further
    const movers = beads.map(b => {
      const pic = b.firstElementChild as HTMLElement
      return { d: Number(b.dataset.depth), x: gsap.quickTo(pic, 'x', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo(pic, 'y', { duration: 1.4, ease: 'power3' }) }
    })
    const move = (e: PointerEvent) => {
      const dx = e.clientX / window.innerWidth - 0.5
      const dy = e.clientY / window.innerHeight - 0.5
      movers.forEach(m => {
        m.x(dx * -46 * m.d)
        m.y(dy * -46 * m.d)
      })
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  })

  return (
    <section className={`h ${ready ? '' : 'waiting'}`} ref={ref}>
      <h1 className="h-title">
        <span className="h-line a">
          <span>Kozmetikte</span>
        </span>{' '}
        <span className="h-line b">
          <span>sınır yok.</span>
        </span>
      </h1>
      <Bead kind="inci" className="b1" depth={0.5} />
      <Bead kind="cam" className="b2" depth={0.9} />
      <Bead kind="jel" className="b3" depth={0.7} />
      <div className="h-bottle">
        <img src={img('sise-golden-cream')} alt="Casmara Golden Age Intense Cream şişesi" width="368" height="1492" />
      </div>
      <Bead kind="damla" className="b4" depth={1.3} />
      <Bead kind="jel" className="b5" depth={1.7} />
      <Bead kind="cam" className="b6" depth={1.5} />
      <ul className="h-notes">
        {NOTES.map(n => (
          <li key={n.name} className={`h-note ${n.className}`}>
            <i />
            <strong>{n.name}</strong>
            <span>{n.text}</span>
          </li>
        ))}
      </ul>
      <div className="wrap h-foot">
        <p>1974’ten bu yana Valencia’da geliştirilen profesyonel cilt bakımı. Yeni nesil protokol: Golden Age.</p>
        <div className="h-act">
          <Link to={`/koleksiyonlar/${golden.slug}`} className="btn">
            Golden Age’i inceleyin
          </Link>
          <button className="playlink" onClick={() => setFilm(true)}>
            <span className="ico-play" /> Uygulama filmi
          </button>
        </div>
      </div>
      <FilmLightbox open={film} onClose={() => setFilm(false)} title={golden.title} />
    </section>
  )
}

// The brand sentence lights up word by word; three of its nouns are shown instead of only told.
const Pill = ({ children }: { children: ReactNode }) => <span className="pill lit">{children}</span>
const words = (t: string) =>
  t.split(' ').flatMap((w, i) => [
    <span className="lit" key={i}>
      {w}
    </span>,
    ' ',
  ])

const PILLARS = [
  { title: 'Tek çatı altında', text: 'Ürün geliştirme sürecinin tüm aşamaları marka bünyesinde yönetilir; kalite, güvenlik ve etkinlik her aşamada kontrol edilir.' },
  { title: 'İlklerin markası', text: '1978’de ilk tek doz kit bakımı, 1979’da Algae Peel-Off maskeler, 2017’de dünyanın ilk pro ve prebiyotik kit bakımı.' },
  { title: 'Akdeniz ruhu', text: 'Akdeniz’in doğallığından ve güzellik anlayışından ilham alır, 50 yılı aşkın deneyimi bilimsel yeniliklerle birleştirir.' },
]

function Premise() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, () => {
    gsap.fromTo(
      '.lit',
      { opacity: 0.14 },
      { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.pr-text', start: 'top 78%', end: 'bottom 52%', scrub: true } },
    )
    gsap.fromTo(
      '.pill',
      { width: '0.4em' },
      { width: '1.9em', stagger: 0.25, ease: 'none', scrollTrigger: { trigger: '.pr-text', start: 'top 72%', end: 'bottom 60%', scrub: true } },
    )
  })
  return (
    <section className="premise" id="marka" ref={ref}>
      <div className="wrap">
        <p className="pr-text">
          {words('Casmara 1974’te Valencia’da')}
          <Pill>
            <img src={img('golden-still')} alt="" loading="lazy" />
          </Pill>{' '}
          {words('doğdu. Ürünlerini kendi Ar-Ge ve üretim tesislerinde')}
          <Pill>
            <AutoVideo name="asama-2" />
          </Pill>{' '}
          {words('geliştiriyor, bugün 80’den fazla ülkede profesyonellerin')}
          <Pill>
            <AutoVideo name="asama-1" />
          </Pill>{' '}
          {words('elinde.')}
        </p>
        <div className="pr-cols rv-stagger">
          {PILLARS.map(p => (
            <div key={p.title}>
              <h2>{p.title}</h2>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// The catalogue writes these in capitals.
const NAMES: Record<string, string> = {
  'EXOSOME TECHNOLOGY': 'Exosome Technology',
  POLYNUCLEOTIDES: 'Polynucleotides',
  'PRO-COLLAGEN': 'Pro-Collagen',
  'HYALFIRM®': 'HyalFirm®',
  'AMINO CORE': 'Amino Core',
}

// The bottle comes closer, a round lens opens on it and grows until the gel itself fills the screen.
function Closer() {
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
                <strong>{NAMES[i.name] ?? i.name}</strong>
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
const STEP_TITLES = ['Peeling', 'Yenileyici bakım', 'Onarıcı bakım', 'Yoğun nemlendirme', 'Maske', 'Koruma']

function Protocol() {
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
                <h3>{STEP_TITLES[i] ?? s.title}</h3>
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

// Every professional treatment has its own peel-off mask colour; the wall is made of the real masks.
const FACES = [
  ['goji', 'goji-treatment'],
  ['q10', 'q10-rescue-nutri-treatment'],
  ['sensations', 'skin-sensations-treatment'],
  ['nacar', 'advanced-nacar-treatment'],
  ['ocean', 'ocean-miracle-treatment'],
  ['infinity', 'infinity-treatment'],
  ['rgnerin', 'rgnerin-treatment'],
  ['shine', 'shine-stop-beautyplan-treatment'],
] as const

function Masks() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, () => {
    gsap.fromTo(
      '.mk > span',
      { yPercent: 101 },
      { yPercent: 0, ease: 'power2.out', stagger: { each: 0.08, from: 'center' }, scrollTrigger: { trigger: '.mk-row', start: 'top 92%', end: 'top 25%', scrub: 0.6 } },
    )
  })
  return (
    <section className="masks" ref={ref}>
      <div className="wrap mk-head">
        <h2>Her bakımın kendi maskesi, her maskenin kendi rengi</h2>
        <div>
          <p>Casmara, 1979’da geliştirdiği Algae Peel-Off maskelerle tanınır. Deniz yosunu bazlı maske yüze uyum sağlar, tek parça halinde soyulur.</p>
          <Link to="/koleksiyonlar/algae-peel-off-maske-koleksiyonu" className="link">
            Maske koleksiyonu
          </Link>
        </div>
      </div>
      <div className="mk-row">
        {FACES.map(([pic, slug]) => {
          const c = bySlug(collections, slug)!
          return (
            <Link to={`/koleksiyonlar/${slug}`} className="mk" key={slug}>
              <span>
                <img src={img(`yuz-${pic}`)} alt="" loading="lazy" />
                <strong>{c.short}</strong>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

// Eight firsts: the year rolls over like an odometer while the pink field stays put.
function Years() {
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

const SHELF = ['golden-serum', 'hq-powerlift', 'marine-fresh', 'sensations-shot', 'infinity-cream', 'hq-rosedtox', 'rgnerin-serum', 'q10-pack']

function Shelf() {
  const list = SHELF.map(i => featured.find(f => f.image === i)!)
  return (
    <section className="shelf">
      <div className="wrap">
        <div className="sh-head rv">
          <h2>Bakım evde devam eder</h2>
          <Link to="/koleksiyonlar" className="link">
            {collections.length} koleksiyonun tamamı
          </Link>
        </div>
        <div className="sh-grid rv-stagger">
          {list.map(f => {
            const c = bySlug(collections, f.slug)!
            return (
              <Link key={f.name} to={`/koleksiyonlar/${f.slug}`} className="sh" style={{ '--t': c.tint, '--a': c.accent } as CSSProperties}>
                <span className="sh-pic">
                  <img src={img(f.image)} alt="" loading="lazy" />
                </span>
                <strong>{f.name}</strong>
                <span>{c.short}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Skin() {
  const [at, setAt] = useState(0)
  const pics = ['hero-pink', 'gold-mask-model', 'ocean-pro', 'q10-treatment', 'sensations-hydronutri', 'eye-pro', 'shine-treatment', 'nacar-treatment']
  return (
    <section className="skin">
      <div className="wrap sk-grid">
        <div className="sk-pic" aria-hidden>
          {pics.slice(0, concerns.length).map((p, n) => (
            <img key={p} src={img(p)} alt="" className={n === at ? 'on' : ''} loading="lazy" style={{ objectPosition: focus(p) }} />
          ))}
        </div>
        <div>
          <h2 className="rv">Cildiniz ne istiyor?</h2>
          <div className="sk-list rv-stagger">
            {concerns.map((c, n) => (
              <Link key={c.slug} to={`/cilt-endiseleri/${c.slug}`} className={n === at ? 'on' : ''} onMouseEnter={() => setAt(n)} onFocus={() => setAt(n)}>
                {c.title}
                <Arrow />
              </Link>
            ))}
          </div>
          <div className="sk-care rv">
            {cares.map(c => (
              <Link key={c.slug} to={`/cilt-bakimlari/${c.slug}`} className="chip">
                {c.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// A small portrait between two words grows until the treatment room is all around.
function Hands() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    const w = window.innerWidth
    const h = window.innerHeight
    const tall = h >= w
    // wide screens: a 0.62 portrait, 52% of the height, exactly between the two words
    const side = tall ? 27 : 50 - (16 * h) / w
    gsap
      .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, defaults: { ease: 'none' } })
      .fromTo('.hd-vid', { '--y': tall ? 33 : 24, '--x': side, '--c': 28 }, { '--y': 0, '--x': 0, '--c': 0, duration: 3, ease: 'power1.inOut' }, 0.3)
      .fromTo('.hd-vid video', { scale: 0.62 }, { scale: 1, duration: 3, ease: 'power1.inOut' }, 0.3)
      .to('.hd-title .a', { xPercent: -45, opacity: 0, duration: 1.6 }, 0.5)
      .to('.hd-title .b', { xPercent: 45, opacity: 0, duration: 1.6 }, 0.5)
      .fromTo('.hd-shade', { opacity: 0 }, { opacity: 1, duration: 1 }, 2.6)
      .fromTo('.hd-copy > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.2 }, 3)
      .to({}, { duration: 0.7 })
  })
  return (
    <section className="hands" ref={ref}>
      <div className="hd-in">
        <h2 className="hd-title">
          <span className="a">Bakım,</span> <span className="b">uzman ellerde.</span>
        </h2>
        <div className="hd-vid">
          <AutoVideo name="dokunus" />
          <span className="hd-shade" />
        </div>
        <div className="hd-copy">
          <p>Casmara’yı merkezinizde uygulamak ister misiniz?</p>
          <span>Kabin protokolleri, eğitimler ve bayilik için ekibimizle görüşün.</span>
          <Link to="/iletisim" className="btn light">
            Bize yazın
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const page = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(() => reduced() || sessionStorage.getItem(SEEN) === '1')
  useReveal(page)
  useEffect(() => {
    document.title = 'Casmara Türkiye — Cosmetics without limits'
  }, [])
  return (
    <div ref={page} className="home">
      {!ready && <Opening onDone={() => setReady(true)} />}
      <Hero ready={ready} />
      <Premise />
      <Closer />
      <Protocol />
      <Masks />
      <Years />
      <Shelf />
      <Skin />
      <Hands />
    </div>
  )
}
