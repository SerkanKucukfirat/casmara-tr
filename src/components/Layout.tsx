import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CAREER_URL, CONTACT, HEOCADEMY_URL, collections, img, nav, policies } from '../content'
import { openCookieSettings } from '../consent'
import CookieConsent from './CookieConsent'
import { reduced } from './motion'
import { Logo, Monogram } from './ui'

let lenis: Lenis | null = null

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return
    lenis = new Lenis({ lerp: 0.085 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    const hold = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis?.stop() : lenis?.start())
    window.addEventListener('scroll-lock', hold)
    return () => {
      window.removeEventListener('scroll-lock', hold)
      gsap.ticker.remove(raf)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

// Every route starts at the top, behind a short plum curtain that lifts away.
function usePageChange(curtain: RefObject<HTMLDivElement | null>) {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    window.scrollTo(0, 0)
    lenis?.scrollTo(0, { immediate: true, force: true })
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    if (first.current) first.current = false
    else if (curtain.current && !reduced())
      gsap.fromTo(curtain.current, { yPercent: 0 }, { yPercent: -100, duration: 1.05, ease: 'expo.inOut', delay: 0.05 })
    return () => window.clearTimeout(id)
  }, [pathname, curtain])
}

type Menu = 'collections' | 'skin' | 'actives' | 'corporate' | null

function Header() {
  const ref = useRef<HTMLElement>(null)
  const [menu, setMenu] = useState<Menu>(null)
  const [mobile, setMobile] = useState(false)
  const [search, setSearch] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMenu(null)
    setMobile(false)
    setSearch(false)
  }, [pathname])

  useEffect(() => {
    const lock = mobile || search
    document.documentElement.classList.toggle('locked', lock)
    if (lock) lenis?.stop()
    else lenis?.start()
  }, [mobile, search])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: self => {
        el.classList.toggle('is-solid', self.scroll() > 40)
        el.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 500)
      },
    })
    return () => st.kill()
  }, [])

  const open = (m: Menu) => () => setMenu(m)
  const close = () => setMenu(null)

  return (
    <>
      <header ref={ref} className={`hdr ${menu ? 'has-menu' : ''}`} onMouseLeave={close}>
        <div className="hdr-bar">
          <button className={`burger ${mobile ? 'x' : ''}`} aria-label={mobile ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={mobile} onClick={() => setMobile(m => !m)}>
            <i />
            <i />
          </button>
          <nav className="hdr-nav" aria-label="Ana menü">
            <NavLink to="/koleksiyonlar" onMouseEnter={open('collections')} onFocus={open('collections')}>
              Koleksiyonlar
            </NavLink>
            <NavLink to="/cilt-endiseleri" onMouseEnter={open('skin')} onFocus={open('skin')}>
              Cilt Endişeleri
            </NavLink>
            <NavLink to="/cilt-bakimlari" onMouseEnter={open('skin')} onFocus={open('skin')}>
              Cilt Bakımları
            </NavLink>
          </nav>
          <Link to="/" className="hdr-logo" aria-label="Casmara Türkiye ana sayfa" onMouseEnter={close}>
            <Logo />
          </Link>
          <nav className="hdr-nav right" aria-label="Kurumsal menü">
            <NavLink to="/aktif-icerikler" onMouseEnter={open('actives')} onFocus={open('actives')}>
              Aktif İçerikler
            </NavLink>
            <NavLink to="/hakkimizda" onMouseEnter={open('corporate')} onFocus={open('corporate')}>
              Kurumsal
            </NavLink>
            <Heocademy onMouseEnter={close} />
          </nav>
          <button className="hdr-search" aria-label="Ara" onClick={() => setSearch(true)}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
          </button>
        </div>

        <div className={`mega ${menu ? 'open' : ''}`} aria-hidden={!menu}>
          {menu === 'collections' && (
            <div className="mega-in wrap mega-cols">
              <div className="mega-list">
                <p className="eyebrow">Profesyonel protokoller</p>
                {collections.map(c => (
                  <Link key={c.slug} to={`/koleksiyonlar/${c.slug}`} style={{ ['--a' as string]: c.accent }}>
                    <span className="dot" />
                    {c.short}
                  </Link>
                ))}
              </div>
              <div className="mega-feature">
                {['golden-age-intense-treatment', 'infinity-treatment'].map(slug => {
                  const c = collections.find(x => x.slug === slug)!
                  return (
                    <Link key={slug} to={`/koleksiyonlar/${slug}`} className="mega-card">
                      <img src={img(c.card)} alt="" />
                      <span>{c.short}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
          {menu === 'skin' && (
            <div className="mega-in wrap mega-two">
              <div className="mega-list">
                <p className="eyebrow">Cilt endişeleri</p>
                {nav.concerns.map(l => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="mega-list">
                <p className="eyebrow">Cilt bakımları</p>
                {nav.cares.map(l => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <Link to="/cilt-endiseleri" className="mega-card tall">
                <img src={img('dr-model')} alt="" />
                <span>Cildinize uygun bakımı keşfedin</span>
              </Link>
            </div>
          )}
          {menu === 'actives' && (
            <div className="mega-in wrap mega-two">
              <div className="mega-list two-col">
                <p className="eyebrow">Aktif içerikler</p>
                {nav.actives.map(l => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <Link to="/aktif-icerikler" className="mega-card tall">
                <img src={img('ic-infinity-treatment-2')} alt="" />
                <span>Formüllerin ardındaki bilim</span>
              </Link>
            </div>
          )}
          {menu === 'corporate' && (
            <div className="mega-in wrap mega-two">
              <div className="mega-list">
                <p className="eyebrow">Kurumsal</p>
                {nav.corporate.map(l => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <Link to="/hakkimizda" className="mega-card tall">
                <img src={img('poster-50')} alt="" />
                <span>50 yılı aşkın kozmetik inovasyonu</span>
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className={`drawer ${mobile ? 'open' : ''}`} aria-hidden={!mobile}>
        <div className="drawer-in">
          <MobileGroup title="Koleksiyonlar" to="/koleksiyonlar" links={nav.collections} />
          <MobileGroup title="Cilt Endişeleri" to="/cilt-endiseleri" links={nav.concerns} />
          <MobileGroup title="Cilt Bakımları" to="/cilt-bakimlari" links={nav.cares} />
          <MobileGroup title="Aktif İçerikler" to="/aktif-icerikler" links={nav.actives} />
          <MobileGroup title="Kurumsal" to="/hakkimizda" links={nav.corporate} />
          <Heocademy />
          <div className="drawer-foot">
            <a href={CAREER_URL} target="_blank" rel="noreferrer">
              Kariyer
            </a>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
      </div>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  )
}

function Heocademy({ onMouseEnter }: { onMouseEnter?: () => void }) {
  return (
    <a
      className="heo"
      href={HEOCADEMY_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Heocademy, Casmara eğitimleri (yeni sekmede açılır)"
      onMouseEnter={onMouseEnter}
      onFocus={onMouseEnter}
    >
      <i aria-hidden />
      Heocademy
    </a>
  )
}

function MobileGroup({ title, to, links }: { title: string; to: string; links: { to: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`mg ${open ? 'open' : ''}`}>
      <div className="mg-head">
        <Link to={to}>{title}</Link>
        <button aria-label={`${title} alt menüsü`} aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <span />
        </button>
      </div>
      <div className="mg-body">
        <div>
          {links.map(l => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => input.current?.focus(), 200)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('keydown', esc)
    }
  }, [open, onClose])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = input.current?.value.trim()
    if (q) navigate(`/arama?q=${encodeURIComponent(q)}`)
  }
  return (
    <div className={`search ${open ? 'open' : ''}`} aria-hidden={!open} onClick={e => e.target === e.currentTarget && onClose()}>
      <form className="search-box wrap" onSubmit={submit} role="search">
        <label htmlFor="q" className="eyebrow">
          Ne arıyorsunuz?
        </label>
        <input ref={input} id="q" name="q" placeholder="Ürün, koleksiyon veya içerik" autoComplete="off" />
        <div className="search-hints">
          {['Golden Age', 'Retinol', 'Hyaluronic Acid', 'Peel-Off', 'Kuru cilt'].map(h => (
            <button type="button" key={h} onClick={() => navigate(`/arama?q=${encodeURIComponent(h)}`)}>
              {h}
            </button>
          ))}
        </div>
        <button type="button" className="search-close" onClick={onClose} aria-label="Aramayı kapat">
          ×
        </button>
      </form>
    </div>
  )
}

function Footer() {
  // no newsletter service yet: the form prepares an e-mail, like the contact form
  const [sent, setSent] = useState(false)
  return (
    <footer className="ftr">
      <div className="wrap ftr-top">
        <p>Yeni ürünlerden ve profesyonel bakım önerilerinden haberdar olun.</p>
        <form
          onSubmit={e => {
            e.preventDefault()
            const mail = new FormData(e.currentTarget).get('email')
            window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Casmara bülten kaydı')}&body=${encodeURIComponent(`Bülten kaydı için e-posta adresim: ${mail}`)}`
            setSent(true)
          }}
        >
          <input type="email" name="email" required placeholder="E-posta adresiniz" aria-label="E-posta adresiniz" autoComplete="email" />
          <button className="btn">Abone olun</button>
          <label>
            <input type="checkbox" required /> Kişisel verilerimin işlenmesini ve ticari elektronik ileti almayı kabul ediyorum.
          </label>
          {sent && <p role="status">E-posta uygulamanız açıldı. Kaydınız, mesajı gönderdiğinizde tamamlanır.</p>}
        </form>
      </div>
      <div className="wrap ftr-grid">
        <div className="ftr-brand">
          <p>1974’ten bu yana Valencia’da geliştirilen profesyonel dermokozmetik. Türkiye’de {CONTACT.company} güvencesiyle.</p>
          <a className="ftr-ig" href={CONTACT.instagram} target="_blank" rel="noreferrer">
            @casmara.turkiye ↗
          </a>
        </div>
        <div>
          <h3>Koleksiyonlar</h3>
          {nav.collections.slice(0, 9).map(l => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
          <Link to="/koleksiyonlar" className="more">
            Tümü →
          </Link>
        </div>
        <div>
          <h3>Cildiniz için</h3>
          {nav.concerns.map(l => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </div>
        <div>
          <h3>Kurumsal</h3>
          {nav.corporate.map(l => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
          <a href={HEOCADEMY_URL} target="_blank" rel="noreferrer">
            Heocademy
          </a>
          <a href={CAREER_URL} target="_blank" rel="noreferrer">
            Kariyer
          </a>
          {policies.map(p => (
            <Link key={p.slug} to={`/politikalar/${p.slug}`}>
              {p.title}
            </Link>
          ))}
          <button type="button" className="ck-foot" onClick={openCookieSettings}>
            Çerez ayarları
          </button>
        </div>
        <div className="ftr-contact">
          <h3>İletişim</h3>
          <p>{CONTACT.address}</p>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </div>
      </div>
      <Logo />
      <div className="wrap ftr-bottom">
        <span>© {new Date().getFullYear()} Casmara Türkiye · {CONTACT.company}</span>
        <span>Cosmetics without limits</span>
      </div>
    </footer>
  )
}

// Fixed in the corner of every page; shrinks to its icon once the page is scrolled
function CareerButton() {
  const [small, setSmall] = useState(false)
  useEffect(() => {
    const on = () => setSmall(window.scrollY > 240)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <a className={`career-float ${small ? 'is-small' : ''}`} href={CAREER_URL} target="_blank" rel="noreferrer" aria-label="Kariyer: açık pozisyonlar (Kariyer.net)">
      <span className="career-label">Kariyer</span>
      <svg viewBox="0 0 24 24" aria-hidden>
        <rect x="3" y="7.5" width="18" height="12" rx="2.2" />
        <path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 12.5c5.5 2.7 12.5 2.7 18 0M12 13.2v2" />
      </svg>
    </a>
  )
}

// Hops in the bottom right corner of every page; the career button sits above it
function WhatsAppButton() {
  return (
    <a
      className="wa-float"
      href={CONTACT.whatsapp}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp’tan yazın"
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    </a>
  )
}

export default function Layout() {
  const curtain = useRef<HTMLDivElement>(null)
  useSmoothScroll()
  usePageChange(curtain)
  return (
    <>
      <div className="curtain" ref={curtain} aria-hidden>
        <Monogram />
      </div>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CareerButton />
      <WhatsAppButton />
      <CookieConsent />
    </>
  )
}
