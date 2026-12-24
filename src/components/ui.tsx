import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { img, type Faq } from '../content'
import { reduced } from './motion'

// The wordmark (a vector trace of the brand file) and the swirl are drawn as CSS masks so they take the colour of the text around them.
export function Logo({ tagline = false }: { tagline?: boolean }) {
  return (
    <span className={`logo ${tagline ? 'with-tag' : ''}`} role="img" aria-label={tagline ? 'Casmara — Cosmetics without limits' : 'Casmara'}>
      <span className="logo-mark" style={{ ['--src' as string]: `url(${import.meta.env.BASE_URL}img/logo.svg)` }} />
      {tagline && (
        <span className="logo-tag" aria-hidden>
          Cosmetics without limits
        </span>
      )}
    </span>
  )
}

export function Monogram({ className = '' }: { className?: string }) {
  return <span className={`monogram ${className}`} style={{ ['--src' as string]: `url(${img('swirl')})` }} aria-hidden />
}

export function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Konum">
      <Link to="/">Ana sayfa</Link>
      {items.map(i => (
        <span key={i.label}>
          <i>/</i>
          {i.to ? <Link to={i.to}>{i.label}</Link> : <em>{i.label}</em>}
        </span>
      ))}
    </nav>
  )
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 12" aria-hidden>
      <path d="M0 6h22M17 1l5 5-5 5" />
    </svg>
  )
}

export function Faqs({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="faqs rv-stagger">
      {items.map((f, i) => (
        <div key={f.q} className={`faq ${open === i ? 'open' : ''}`}>
          <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span>{f.q}</span>
            <i aria-hidden />
          </button>
          <div className="faq-a">
            <div>
              <p>{f.a}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items, ...items, ...items]
  return (
    <div className="marquee" aria-label={items.join(', ')}>
      <div className="marquee-track" aria-hidden>
        {row.map((t, i) => (
          <span key={i}>
            {t}
            <Monogram />
          </span>
        ))}
      </div>
    </div>
  )
}

// Decorative clip: loads and plays only while it is on screen, stays a still when motion is reduced.
export function AutoVideo({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || reduced()) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { rootMargin: '10%' })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} src={`${import.meta.env.BASE_URL}video/${name}.mp4`} poster={img(`vk-${name}`)} muted loop playsInline preload="none" aria-hidden />
}

// The full protocol film; it starts loading only when opened.
export function FilmLightbox({ open, onClose, title }: { open: boolean; onClose: () => void; title: string }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const back = document.activeElement as HTMLElement | null
    document.documentElement.classList.add('locked')
    window.dispatchEvent(new CustomEvent('scroll-lock', { detail: true }))
    box.current?.querySelector('button')?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => {
      document.documentElement.classList.remove('locked')
      window.dispatchEvent(new CustomEvent('scroll-lock', { detail: false }))
      window.removeEventListener('keydown', esc)
      back?.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  if (!open) return null
  return createPortal(
    <div className="lightbox" ref={box} role="dialog" aria-modal="true" aria-label={title} onClick={e => e.target === e.currentTarget && onClose()}>
      <video src={`${import.meta.env.BASE_URL}video/golden-age-protokol.mp4`} poster={img('vid-salon')} controls autoPlay playsInline />
      <button className="lightbox-x" onClick={onClose} aria-label="Kapat">
        ×
      </button>
    </div>,
    document.body,
  )
}
