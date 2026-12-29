import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { bySlug, cares, collections, concerns, featured, focus, img, type Collection } from '../content'
import { reduced, useReveal } from '../components/motion'
import { Closer, Protocol, Years } from '../components/scenes'
import { Bead, driftBeads, useScene, type BeadKind } from '../components/stage'
import { Arrow, AutoVideo, FilmLightbox } from '../components/ui'

const golden = bySlug(collections, 'golden-age-intense-treatment') as Collection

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

// The bottle leans after the pointer, turns towards it and catches the light on that side.
// Its notes keep their distance: each moves as far as the glass beside it does.
const TURN = { x: 26, y: 14, lean: 3, yaw: 20, pitch: 7 }
function turnBottle(el: HTMLElement) {
  if (!window.matchMedia('(hover: hover)').matches) return
  const to = (target: gsap.TweenTarget, prop: string) => gsap.quickTo(target, prop, { duration: 0.9, ease: 'power3' })
  const tilt = el.querySelector<HTMLElement>('.h-tilt')!
  gsap.set(tilt, { transformPerspective: 900 })
  const [x, y, lean, yaw, pitch] = ['x', 'y', 'rotation', 'rotationY', 'rotationX'].map(p => to(tilt, p))
  const [shineX, shine] = [to('.h-shine', '--sx'), to('.h-shine', 'opacity')]
  const notes = gsap.utils.toArray<HTMLElement>('.h-note', el).map(n => ({ n, x: to(n, 'x') }))
  const lines = gsap.utils.toArray<HTMLElement>('.h-line', el).map(l => to(l, 'x'))
  const pose = (dx: number, dy: number, lit: number) => {
    x(dx * TURN.x)
    y(dy * TURN.y)
    lean(dx * TURN.lean)
    yaw(dx * TURN.yaw)
    pitch(-dy * TURN.pitch)
    shineX(50 + dx * 60)
    shine(lit)
    notes.forEach(({ n, x: go }) => go(dx * (TURN.x + (el.offsetHeight * 0.545 - n.offsetTop) * TURN.lean * (Math.PI / 180))))
    lines.forEach(go => go(dx * TURN.x * 0.6))
  }
  const move = (e: PointerEvent) => pose((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1, 1)
  const rest = () => pose(0, 0, 0)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerleave', rest)
  return () => {
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', rest)
  }
}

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
        .fromTo('.h-rise', { y: 160, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.1)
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
    const stops = [driftBeads(el), turnBottle(el)]
    return () => stops.forEach(stop => stop?.())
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
        <div className="h-tilt">
          <div className="h-rise">
            <img src={img('sise-golden-cream')} alt="Casmara Golden Age Intense Cream şişesi" width="368" height="1492" />
            <span className="h-shine" style={{ maskImage: `url(${img('sise-golden-cream')})`, WebkitMaskImage: `url(${img('sise-golden-cream')})` }} />
          </div>
        </div>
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
          <button className="playlink" onClick={() => setFilm(true)} aria-label="Uygulama filmi">
            <span className="ico-play" />
            <span className="long">Uygulama filmi</span>
            <span className="short">Film</span>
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

const SHELF = ['golden-serum', 'dr-powerlift', 'dr-ocean-fresh', 'sensations-shot', 'dr-infinity', 'dr-rosedtox', 'dr-rg-serum', 'q10-pack']

// The boxed cabin treatments, side by side, each in its own landscape. Swipe, drag the bar or use the arrows.
function Sets() {
  const rail = useRef<HTMLDivElement>(null)
  const kits = collections.filter((c): c is Collection => c.kind === 'collection' && c.hero.startsWith('dr-set-'))
  const go = (dir: 1 | -1) => {
    const el = rail.current
    const card = el?.firstElementChild as HTMLElement | null
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: reduced() ? 'auto' : 'smooth' })
  }
  return (
    <section className="sets">
      <div className="wrap set-head rv">
        <h2>Kabinde {kits.length} profesyonel bakım seti</h2>
        <div className="set-nav">
          <button type="button" aria-label="Önceki set" onClick={() => go(-1)}>
            <Arrow />
          </button>
          <button type="button" aria-label="Sonraki set" onClick={() => go(1)}>
            <Arrow />
          </button>
        </div>
      </div>
      <div className="set-rail" ref={rail}>
        {kits.map(c => (
          <Link to={`/koleksiyonlar/${c.slug}`} className="set" key={c.slug}>
            <span>
              <img src={img(c.hero)} alt="" loading="lazy" width="1600" height="896" />
            </span>
            <strong>{c.short}</strong>
          </Link>
        ))}
      </div>
    </section>
  )
}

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
  const pics = ['dr-model', 'dr-maske-rgnerin', 'dr-maske-re6tense', 'dr-maske-vitamin', 'dr-maske-sensitive', 'dr-maske-gold', 'dr-maske-green', 'dr-maske-novanew']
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
    <div ref={page} className="scenes">
      {!ready && <Opening onDone={() => setReady(true)} />}
      <Hero ready={ready} />
      <Premise />
      <Closer />
      <Protocol />
      <Masks />
      <Sets />
      <Years />
      <Shelf />
      <Skin />
      <Hands />
    </div>
  )
}
