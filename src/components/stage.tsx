import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { FIELDS, img, type Fit, type Hue, type Scene } from '../content'
import { reduced } from './motion'
import { Crumbs } from './ui'

// Scroll choreography for one section; nothing runs when the visitor prefers reduced motion (the CSS then shows the end state).
export function useScene(ref: RefObject<HTMLElement | null>, build: (el: HTMLElement) => void | (() => void)) {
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

export type BeadKind = Hue | 'cam' | 'inci' | 'damla' | 'mor' | 'mor-cam' | 'mor-inci' | 'mor-damla'
// A drop of mask gel. `depth` sets how far it moves with the pointer and the scroll.
export function Bead({ kind, className, depth = 1 }: { kind: BeadKind; className: string; depth?: number }) {
  return (
    <span className={`bead ${className}`} data-depth={depth} aria-hidden>
      <img src={img(`jel-${kind}`)} alt="" />
    </span>
  )
}

// The drops drift after the pointer, near ones further. Returns the clean-up.
export function driftBeads(el: HTMLElement) {
  if (!window.matchMedia('(hover: hover)').matches) return
  const movers = gsap.utils.toArray<HTMLElement>('.bead', el).map(b => {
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
}

// Pictures inside `area` turn towards the pointer and lean after it. How far depends on what the picture is:
// a pack or a drop turns as an object, a photograph that fills its frame only slides behind it.
type Reach = 'screen' | 'area'
const POSE = {
  pack: { x: 24, y: 14, lean: 4, yaw: 22, pitch: 9 },
  card: { x: 12, y: 8, lean: 0, yaw: 9, pitch: 6 },
  photo: { x: 16, y: 12, lean: 0, yaw: 0, pitch: 0 },
}
export function turn(area: HTMLElement, pics: HTMLElement[], kind: keyof typeof POSE | ((pic: HTMLElement) => keyof typeof POSE), reach: Reach = 'screen') {
  if (!pics.length || !window.matchMedia('(hover: hover)').matches) return
  const to = (target: HTMLElement, prop: string) => gsap.quickTo(target, prop, { duration: 0.9, ease: 'power3' })
  const movers = pics.map(pic => {
    const k = typeof kind === 'function' ? kind(pic) : kind
    gsap.set(pic, k === 'photo' ? { scale: 1.12 } : { scale: 1, transformPerspective: 900 })
    // GSAP switches the separate `scale` property off inline; the stylesheet still needs it for its own transitions
    pic.style.scale = ''
    return { p: POSE[k], x: to(pic, 'x'), y: to(pic, 'y'), lean: to(pic, 'rotation'), yaw: to(pic, 'rotationY'), pitch: to(pic, 'rotationX') }
  })
  const glass = gsap.utils.toArray<HTMLElement>('.bb-glass', area).map(g => to(g, 'rotation'))
  const frame = pics[0].parentElement!
  const pose = (dx: number, dy: number) => {
    // small frames get small steps
    const size = Math.min(1, frame.offsetWidth / 420)
    movers.forEach(({ p, x, y, lean, yaw, pitch }) => {
      x(dx * p.x * size)
      y(dy * p.y * size)
      if (!p.yaw) return
      lean(dx * p.lean)
      yaw(dx * p.yaw)
      pitch(-dy * p.pitch)
    })
    glass.forEach(go => go(dx * 9))
  }
  const clamp = gsap.utils.clamp(-1, 1)
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = frame.getBoundingClientRect()
    const [w, h] = reach === 'screen' ? [window.innerWidth, window.innerHeight] : [r.width, r.height]
    pose(clamp((e.clientX - r.left - r.width / 2) / (w / 2)), clamp((e.clientY - r.top - r.height / 2) / (h / 2)))
  }
  const rest = () => pose(0, 0)
  area.addEventListener('pointermove', move)
  area.addEventListener('pointerleave', rest)
  return () => {
    area.removeEventListener('pointermove', move)
    area.removeEventListener('pointerleave', rest)
  }
}
export const all = (...stops: (void | (() => void))[]) => () => stops.forEach(stop => stop?.())
const pictures = (el: HTMLElement) => gsap.utils.toArray<HTMLElement>('.bb-in img', el)
const bubbleKind = (pic: HTMLElement) => (pic.closest('.cover') ? 'photo' : 'pack')

export const field = (hue: Hue) => ({ '--f': FIELDS[hue] }) as CSSProperties

// A picture held inside a clear bubble of gel.
export function Bubble({ image, fit, pos, alt = '', lazy = false }: { image: string; fit: Fit; pos?: string; alt?: string; lazy?: boolean }) {
  return (
    <span className={`bb ${fit}`}>
      <span className="bb-in">
        <img src={img(image)} alt={alt} loading={lazy ? 'lazy' : undefined} style={pos ? { objectPosition: pos } : undefined} />
      </span>
      <img className="bb-glass" src={img('kabarcik')} alt="" aria-hidden />
    </span>
  )
}

// First screen of the inner pages: the ground takes the colour of the subject, its picture floats in a bubble.
export function Stage({ crumbs, lines, text, scene, hue = scene?.hue ?? 'jel', alt, children }: {
  crumbs: { to?: string; label: string }[]
  lines: [string, string?]
  text?: string
  scene?: Scene
  hue?: Hue
  alt?: string
  children?: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap
      .timeline({ delay: 0.2 })
      .fromTo('.st-line > span', { yPercent: 112 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1 }, 0)
      .fromTo('.st-pic > .bb', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.7, ease: 'elastic.out(1,0.75)' }, 0.1)
      .fromTo('.bead > img', { scale: 0 }, { scale: 1, duration: 1.3, ease: 'elastic.out(1,0.7)', stagger: 0.08 }, 0.5)
      .fromTo('.st-foot > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.5)
    const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
    gsap.to('.st-line.a', { xPercent: -7, ease: 'none', scrollTrigger: st })
    gsap.to('.st-line.b', { xPercent: 9, ease: 'none', scrollTrigger: st })
    if (scene) gsap.to('.st-pic', { yPercent: 16, scale: 1.14, ease: 'none', scrollTrigger: st })
    gsap.utils.toArray<HTMLElement>('.bead').forEach(b => gsap.to(b, { yPercent: -80 * Number(b.dataset.depth), ease: 'none', scrollTrigger: st }))
    return all(driftBeads(el), turn(el, pictures(el), bubbleKind))
  })
  const long = Math.max(...lines.map(l => l?.length ?? 0))
  return (
    <section className={`st ${scene ? '' : 'plain'}`} ref={ref} style={{ ...field(hue), '--len': long } as CSSProperties}>
      <div className="wrap st-in">
        <Crumbs items={crumbs} />
        <h1 className="st-title">
          <span className="st-line a">
            <span>{lines[0]}</span>
          </span>{' '}
          {lines[1] && (
            <span className="st-line b">
              <span>{lines[1]}</span>
            </span>
          )}
        </h1>
        {scene && (
          <div className="st-pic">
            <Bubble image={scene.image} fit={scene.fit} pos={scene.pos} alt={alt} />
          </div>
        )}
        {(text || children) && (
          <div className="st-foot">
            {text && <p>{text}</p>}
            {children}
          </div>
        )}
      </div>
      <Bead kind={hue} className="s1" depth={1.5} />
      <Bead kind="cam" className="s2" depth={0.8} />
      <Bead kind={hue} className="s3" depth={1} />
      {scene && <Bead kind="inci" className="s4" depth={1.8} />}
    </section>
  )
}

// A paragraph that lights up word by word as it is read.
export function Lit({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useScene(ref, el => {
    gsap.fromTo('.lit', { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true } })
  })
  return (
    <p className={`lit-p ${className}`} ref={ref}>
      {text.split(' ').flatMap((w, i) => [
        <span className="lit" key={i}>
          {w}
        </span>,
        ' ',
      ])}
    </p>
  )
}

// Short facts side by side; the rule above each one draws itself.
export function Facts({ items }: { items: { title: string; text?: string }[] }) {
  const ref = useRef<HTMLUListElement>(null)
  useScene(ref, el => {
    gsap
      .timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
      .fromTo('li > i', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', stagger: 0.14 }, 0)
      .fromTo('li > div', { opacity: 0 }, { opacity: 1, duration: 0.9, stagger: 0.14 }, 0.5)
  })
  return (
    <ul className={`facts adet${items.length}`} ref={ref}>
      {items.map(f => (
        <li key={f.title}>
          <i />
          <div>
            <strong>{f.title}</strong>
            {f.text && <span>{f.text}</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}

// A long index: names roll past while the bubble and the ground change to the one being read.
export function RollIndex({ title, text, crumbs, items }: { title: string; text: string; crumbs: { to?: string; label: string }[]; items: { to: string; title: string; text: string; scene: Scene }[] }) {
  const ref = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let stop: void | (() => void)
    const ctx = gsap.context(() => {
      const wide = window.matchMedia('(min-width: 901px)').matches
      const line = wide ? '56%' : '70%'
      gsap.utils.toArray<HTMLElement>('.rl-item').forEach((it, i) => ScrollTrigger.create({ trigger: it, start: `top ${line}`, end: `bottom ${line}`, onToggle: s => s.isActive && setAt(i) }))
      if (reduced()) return
      stop = all(driftBeads(el), turn(el, pictures(el), bubbleKind))
      gsap
        .timeline({ delay: 0.2 })
        .fromTo('.rl-pic > .rl-stack', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: 'elastic.out(1,0.75)' }, 0)
        .fromTo('.rl-head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.1 }, 0.1)
        .fromTo('.bead > img', { scale: 0 }, { scale: 1, duration: 1.3, ease: 'elastic.out(1,0.7)', stagger: 0.08 }, 0.5)
    }, el)
    return () => {
      stop?.()
      ctx.revert()
    }
  }, [])
  return (
    <section className="rl" ref={ref} style={field(items[at].scene.hue)}>
      <div className="rl-pic" aria-hidden>
        <div className="rl-stack">
          <span className="bb">
            <span className="bb-in">
              {items.map((it, i) => (
                <img key={it.to} src={img(it.scene.image)} alt="" className={`${it.scene.fit} ${i === at ? 'on' : ''}`} style={it.scene.pos ? { objectPosition: it.scene.pos } : undefined} />
              ))}
            </span>
            <img className="bb-glass" src={img('kabarcik')} alt="" />
          </span>
          <Bead kind={items[at].scene.hue} className="r1" depth={1.4} />
          <Bead kind="inci" className="r2" depth={0.9} />
          <Bead kind="cam" className="r3" depth={1.8} />
        </div>
      </div>
      <div className="wrap rl-body">
        <div className="rl-head">
          <Crumbs items={crumbs} />
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
        <ul className="rl-list">
          {items.map((it, i) => (
            <li key={it.to} className={`rl-item ${i === at ? 'on' : ''}`}>
              <Link to={it.to} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)}>
                <strong>{it.title}</strong>
                <span>{it.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Steps of a treatment: the figure rolls over and the picture stays until the mask goes on.
// `shots`: one product picture per step, for treatments that are made of single bottles instead of a kit.
export function Phases({ title, steps, hue, image, mask, shots }: { title: string; steps: { title: string; desc?: string }[]; hue: Hue; image: string; mask?: { image: string; at: number }; shots?: { image: string; photo?: boolean }[] }) {
  const ref = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  useScene(ref, el => {
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => setAt(Math.min(steps.length - 1, Math.floor(s.progress * steps.length))) })
    gsap.utils
      .toArray<HTMLElement>('.bead')
      .forEach(b => gsap.fromTo(b, { yPercent: 90 * Number(b.dataset.depth) }, { yPercent: -120 * Number(b.dataset.depth), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }))
    return turn(el, gsap.utils.toArray<HTMLElement>('.ph-pic', el), 'card')
  })
  const masked = mask && at === mask.at
  return (
    <section className="ph" ref={ref} style={{ ...field(hue), '--n': steps.length } as CSSProperties}>
      <div className="ph-in">
        <Bead kind={hue} className="p1" depth={1} />
        <Bead kind="inci" className="p2" depth={1.6} />
        <div className="wrap ph-grid">
          <h2>{title}</h2>
          <div className="ph-num" aria-hidden>
            <i style={{ transform: `translateY(${-at * (100 / steps.length)}%)` }}>
              {steps.map((_, i) => (
                <b key={i}>{i + 1}</b>
              ))}
            </i>
          </div>
          <ol className="ph-list">
            {steps.map((s, i) => (
              <li key={i} className={i === at ? 'on' : ''}>
                <h3>{s.title}</h3>
                {s.desc && <p>{s.desc}</p>}
              </li>
            ))}
          </ol>
          <div className="ph-pic" aria-hidden>
            {shots ? (
              shots.map((s, i) => <img key={i} src={img(s.image)} alt="" loading="lazy" className={`${s.photo ? '' : 'shot'} ${i === at ? 'on' : ''}`} />)
            ) : (
              <img src={img(image)} alt="" loading="lazy" className={masked ? '' : 'on'} />
            )}
            {mask && <img src={img(mask.image)} alt="" loading="lazy" className={masked ? 'on' : ''} />}
          </div>
          <div className="yr-dots" aria-hidden>
            {steps.map((_, i) => (
              <i key={i} className={i <= at ? 'on' : ''} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// The boxed treatment in its own landscape, edge to edge; phones get the close crop.
export function Vista({ wide, close, title, text }: { wide: string; close: string; title: string; text: string }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.fromTo('.vs img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } })
    gsap.fromTo('.vs-copy > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 55%' } })
  })
  return (
    <section className="vista" ref={ref}>
      <picture className="vs">
        <source media="(max-width: 760px)" srcSet={img(close)} />
        <img src={img(wide)} alt={title} loading="lazy" />
      </picture>
      <div className="wrap vs-copy">
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </section>
  )
}

// Closing question of a page on a full field of its colour.
export function Ask({ title, text, button, subject, hue }: { title: string; text?: string; button: string; subject?: string; hue: Hue }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.utils
      .toArray<HTMLElement>('.bead')
      .forEach(b => gsap.fromTo(b, { yPercent: 80 * Number(b.dataset.depth) }, { yPercent: -80 * Number(b.dataset.depth), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }))
    return driftBeads(el)
  })
  return (
    <section className="ask" ref={ref} style={field(hue)}>
      <Bead kind={hue} className="a1" depth={0.6} />
      <Bead kind="inci" className="a2" depth={1.2} />
      <Bead kind="cam" className="a3" depth={1.7} />
      <div className="wrap">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        <Link to={subject ? `/iletisim?konu=${encodeURIComponent(subject)}` : '/iletisim'} className="btn">
          {button}
        </Link>
      </div>
    </section>
  )
}

// The way on: the next subject already shows its colour.
export function Next({ to, label, title, scene, all }: { to: string; label: string; title: string; scene: Scene; all: { to: string; label: string } }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.fromTo('.nx-pic', { scale: 0.78, rotation: 10 }, { scale: 1, rotation: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } })
    return turn(el, pictures(el), bubbleKind)
  })
  return (
    <section className="nx" ref={ref} style={field(scene.hue)}>
      <div className="wrap nx-in">
        <Link to={to} className="nx-go">
          <span>{label}</span>
          <strong>{title}</strong>
          <span className="nx-pic" aria-hidden>
            <Bubble image={scene.image} fit={scene.fit} pos={scene.pos} lazy />
          </span>
        </Link>
        <Link to={all.to} className="link">
          {all.label}
        </Link>
      </div>
    </section>
  )
}
