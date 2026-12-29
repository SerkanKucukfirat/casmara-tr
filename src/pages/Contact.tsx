import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CONTACT, collections } from '../content'
import { useReveal } from '../components/motion'
import { Stage } from '../components/stage'

const FIELDS = { name: 'Ad Soyad', phone: 'Telefon', email: 'E-posta', type: 'Kim olarak', message: 'Mesaj' }

// The form has no backend yet: it opens the visitor's mail app with everything filled in.
export default function Contact() {
  const [params] = useSearchParams()
  const subject = params.get('konu') ?? ''
  const page = useRef<HTMLDivElement>(null)
  const [sent, setSent] = useState(false)
  useReveal(page)
  useEffect(() => {
    document.title = 'İletişim — Casmara Türkiye'
  }, [])
  return (
    <div ref={page} className="inner">
      <Stage
        crumbs={[{ label: 'İletişim' }]}
        lines={['Casmara’yı', 'birlikte konuşalım']}
        text="Kabin protokolleri, eğitimler, bayilik ve ürünler hakkında bilgi almak için formu doldurun; ekibimiz en kısa sürede size dönsün."
        scene={{ hue: 'jel', image: 'hero-poster', fit: 'cover', pos: '50% 50%' }}
      />
      <section className="section">
        <div className="wrap contact">
          <div className="contact-info rv-stagger">
            <div>
              <span>Türkiye distribütörü</span>
              <p>{CONTACT.company}</p>
            </div>
            <div>
              <span>Adres</span>
              <p>{CONTACT.address}</p>
            </div>
            <div>
              <span>Telefon</span>
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </div>
            <div>
              <span>E-posta</span>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </div>
            <div>
              <span>Instagram</span>
              <a href={CONTACT.instagram} target="_blank" rel="noreferrer">
                @casmara.turkiye ↗
              </a>
            </div>
          </div>
          <form
            className="form rv"
            onSubmit={e => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const body = Object.entries(FIELDS)
                .map(([k, label]) => `${label}: ${f.get(k) ?? ''}`)
                .join('\n')
              window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Casmara web: ${f.get('topic')}`)}&body=${encodeURIComponent(body)}`
              setSent(true)
            }}
          >
            <label>
              <span>Ad Soyad</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              <span>Telefon</span>
              <input name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              <span>E-posta</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              <span>Kim olarak yazıyorsunuz?</span>
              <select name="type" defaultValue="Güzellik merkezi / klinik">
                <option>Güzellik merkezi / klinik</option>
                <option>Estetisyen / uzman</option>
                <option>Bireysel kullanıcı</option>
                <option>Diğer</option>
              </select>
            </label>
            <label className="full">
              <span>Konu</span>
              <select name="topic" defaultValue={subject || 'Genel bilgi'}>
                <option>Genel bilgi</option>
                <option>E-Katalog</option>
                {collections.map(c => (
                  <option key={c.slug}>{c.title}</option>
                ))}
              </select>
            </label>
            <label className="full">
              <span>Mesajınız</span>
              <textarea name="message" rows={5} />
            </label>
            <label className="consent full">
              <input type="checkbox" required />
              <span>
                Kişisel verilerimin{' '}
                <Link to="/politikalar/kisisel-verilerin-korunmasina-iliskin-aydinlatma-metni" target="_blank">
                  KVKK Aydınlatma Metni
                </Link>{' '}
                kapsamında işlenmesini kabul ediyorum.
              </span>
            </label>
            <button className="btn">
              Gönder
            </button>
            {sent && <p className="form-ok">E-posta uygulamanız açıldı. Mesajınızı oradan gönderebilirsiniz.</p>}
          </form>
        </div>
      </section>
    </div>
  )
}
