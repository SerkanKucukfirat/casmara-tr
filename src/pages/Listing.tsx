import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { LISTING_SCENES, bySlug, cares, concerns, type Listing } from '../content'
import { useReveal } from '../components/motion'
import { Tiles } from '../components/packs'
import { Ask, Lit, Next, RollIndex, Stage, field } from '../components/stage'
import { Faqs } from '../components/ui'
import NotFound from './NotFound'

const GROUPS = {
  concerns: {
    list: concerns,
    base: '/cilt-endiseleri',
    label: 'Cilt Endişeleri',
    title: 'Cildiniz ne istiyor?',
    text: 'Atopik, kuru, yağlı ya da lekeli… Her cilt tipinin ihtiyacı farklıdır. Cildinizi tanıyın, size uygun Casmara bakımını keşfedin.',
    next: 'Sıradaki cilt tipi',
    all: 'Tüm cilt endişeleri',
  },
  cares: {
    list: cares,
    base: '/cilt-bakimlari',
    label: 'Cilt Bakımları',
    title: 'Günlük bakımın temel adımları',
    text: 'Temizleyicilerden serumlara, nemlendiricilerden göz çevresi bakımına: rutininizi tamamlayan Casmara ürünleri.',
    next: 'Sıradaki bakım',
    all: 'Tüm cilt bakımları',
  },
}

type Group = keyof typeof GROUPS

export function ListingIndex({ group }: { group: Group }) {
  const g = GROUPS[group]
  useEffect(() => {
    document.title = `${g.label} — Casmara Türkiye`
  }, [g])
  return (
    <div className="inner" key={group}>
      <RollIndex title={g.title} text={g.text} crumbs={[{ label: g.label }]} items={g.list.map(l => ({ to: `${g.base}/${l.slug}`, title: l.title, text: l.tagline, scene: LISTING_SCENES[l.slug] }))} />
    </div>
  )
}

// "Kuru Ciltler İçin Yüz Kremleri" breaks after "İçin", shorter headings after their first half.
const breakTitle = (t: string): [string, string?] => {
  const w = t.split(' ')
  const i = w.indexOf('İçin')
  const at = i > 0 ? i + 1 : Math.ceil(w.length / 2)
  return [w.slice(0, at).join(' '), w.slice(at).join(' ') || undefined]
}

const ORDER = ['Temizleyiciler', 'Serumlar', 'Kremler', 'Göz Çevresi']

export function ListingPage({ group }: { group: Group }) {
  const g = GROUPS[group]
  const { slug } = useParams()
  const l = bySlug<Listing>(g.list, slug)
  const page = useRef<HTMLDivElement>(null)
  useReveal(page, [slug])
  useEffect(() => {
    if (l) document.title = `${l.heading} — Casmara Türkiye`
  }, [l])
  if (!l) return <NotFound />

  const scene = LISTING_SCENES[l.slug]
  const kinds = [...new Set(l.products.map(p => p.kind))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
  const next = g.list[(g.list.indexOf(l) + 1) % g.list.length]
  return (
    <div ref={page} key={l.slug} className="inner" style={field(scene.hue)}>
      <Stage crumbs={[{ to: g.base, label: g.label }, { label: l.title }]} lines={breakTitle(l.heading)} text={l.tagline} scene={scene} />
      <section className="say">
        <div className="wrap">
          <Lit text={l.intro} />
        </div>
      </section>
      {kinds.map(k => (
        <section className="kind" key={k}>
          <div className="wrap kind-row">
            <h2>{k}</h2>
            <Tiles items={l.products.filter(p => p.kind === k)} hue={scene.hue} />
          </div>
        </section>
      ))}
      {l.extra && (
        <section className="tip" style={field(scene.hue)}>
          <div className="wrap">
            <h2>{l.extra.title}</h2>
            <div>
              <p className="tip-sub">{l.extra.subtitle}</p>
              <p>{l.extra.text}</p>
            </div>
          </div>
        </section>
      )}
      {l.faqs.length > 0 && (
        <section className="read">
          <div className="wrap">
            <h2>Merak edilenler</h2>
            <Faqs items={l.faqs} />
          </div>
        </section>
      )}
      <Ask title="Hangi ürünün size uygun olduğundan emin değil misiniz?" button="Bize sorun" hue={scene.hue} />
      <Next to={`${g.base}/${next.slug}`} label={g.next} title={next.title} scene={LISTING_SCENES[next.slug]} all={{ to: g.base, label: g.all }} />
    </div>
  )
}
