import { useEffect, useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { Link, useParams } from 'react-router-dom'
import { SCENES, actName, bySlug, collections, img, phrase, section, type Collection, type Device, type Hue, type Ingredient } from '../content'
import { useReveal } from '../components/motion'
import { Packs } from '../components/packs'
import { Closer, Protocol } from '../components/scenes'
import { Ask, Facts, Lit, Next, Phases, Vista, Stage, field, useScene } from '../components/stage'
import { Faqs, Marquee } from '../components/ui'
import NotFound from './NotFound'

const CRUMB = { to: '/koleksiyonlar', label: 'Koleksiyonlar' }

// The ingredients come up through the page like drops, each at its own pace.
function Drops({ items, hue }: { items: Ingredient[]; hue: Hue }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.utils
      .toArray<HTMLElement>('.dr-pic')
      .forEach((d, i) => gsap.fromTo(d, { y: 90 + (i % 3) * 70, scale: 0.55 }, { y: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: el.querySelector('ul'), start: 'top 100%', end: 'top 30%', scrub: 0.6 } }))
  })
  return (
    <section className="dr" ref={ref} style={field(hue)}>
      <div className="wrap">
        <h2>İçinde ne var?</h2>
        <ul className={`adet${items.length}`}>
          {items.map(it => (
            <li key={it.name}>
              <span className="dr-pic">
                <img src={img(it.image ?? `jel-${hue}`)} alt="" loading="lazy" />
              </span>
              <strong>{actName(it.name)}</strong>
              {it.sub && <em>{it.sub}</em>}
              <span>{it.desc}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Effects({ title, items, hue }: { title: string; items: { title: string; text: string }[]; hue: Hue }) {
  return (
    <section className="ef" style={field(hue)}>
      <div className="wrap">
        <h2>{title}</h2>
        <Facts items={items} />
      </div>
    </section>
  )
}

// Photographs of the range drift sideways against the scroll.
// Every picture keeps its own proportions, so nothing is cut off: the row shares its width by them.
// Pack shots on white (dr-) stand whole on the tint of the page.
// `edge`: something reaches the sides of the picture, so phones keep its full width too.
const GALLERY: Record<string, [name: string, ratio: number, edge?: boolean][]> = {
  'golden-age-intense-treatment': [['golden-still', 882 / 1300], ['dr-golden-uclu', 1], ['golden-lab', 640 / 1140]],
  'infinity-treatment': [['ge-infinity', 2400 / 988]],
  'goji-treatment': [['ge-goji', 2400 / 988]],
  'age-defense-treatment': [['ge-agedefense', 2400 / 988]],
  'shine-stop-beautyplan-treatment': [['ge-shine', 2400 / 988]],
  'q10-rescue-nutri-treatment': [['q10-banner', 1600 / 500]],
  'temizleme-serisi': [['dr-deep-500', 1], ['dr-three-500', 1], ['dr-oksijen-150', 1]],
  'profesyonel-kimyasal-peeling': [['dr-peel-ikili', 2400 / 988]],
  'algae-peel-off-maske-koleksiyonu': ['ge-vitamin', 'ge-sensitive', 'ge-novanew', 'ge-greentea'].map(n => [n, 1660 / 730, true]),
}

function Gallery({ slug }: { slug: string }) {
  const pics = GALLERY[slug]
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.utils
      .toArray<HTMLElement>('.gl img')
      .forEach(p => gsap.fromTo(p, { scale: 1.06 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 60%', scrub: true } }))
  })
  if (!pics) return null
  return (
    <section className={`gl adet${pics.length}`} ref={ref}>
      {pics.map(([p, ratio, edge]) => (
        <span key={p} className={p.startsWith('dr-') ? 'whole' : edge ? 'edge' : undefined} style={{ '--r': ratio } as CSSProperties}>
          <img src={img(p)} alt="" loading="lazy" />
        </span>
      ))}
    </section>
  )
}

const nextOf = (c: Collection | Device) => {
  const n = collections[(collections.indexOf(c) + 1) % collections.length]
  return <Next to={`/koleksiyonlar/${n.slug}`} label="Sıradaki koleksiyon" title={n.short} scene={SCENES[n.slug]} all={{ to: '/koleksiyonlar', label: 'Tüm koleksiyonlar' }} />
}

function DevicePage({ d }: { d: Device }) {
  const s = SCENES[d.slug]
  return (
    <>
      <Stage crumbs={[CRUMB, { label: d.short }]} lines={s.lines} text={d.tagline} scene={s} alt={d.title}>
        <Link to={`/iletisim?konu=${encodeURIComponent(d.title)}`} className="btn">
          Bilgi alın
        </Link>
      </Stage>
      <section className="say">
        <div className="wrap">
          <Lit text={d.desc} />
          <Facts items={d.features.map(([title, text]) => ({ title, text }))} />
        </div>
      </section>
      <Phases title="Nasıl kullanılır?" steps={d.steps.map(t => ({ title: t }))} hue={s.hue} image="ct-glasses-yuz" />
      <section className="read">
        <div className="wrap">
          <h2>Göz çevresine özel ilgi</h2>
          <div>
            {d.about.map(p => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <p>
              <strong>{d.note}</strong>
            </p>
            <h3>Kullanım alanları</h3>
            <div className="chips">
              {d.uses.map(u => (
                <span key={u} className="chip">
                  {u}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Effects title="Göz çevresinde ne değişir?" items={d.effects.map(([title, text]) => ({ title, text }))} hue={s.hue} />
      <section className="read">
        <div className="wrap">
          <h2>Merak edilenler</h2>
          <Faqs items={d.faqs} />
        </div>
      </section>
      <Ask title={d.cta[0]} text={d.cta[1]} button="Detaylı bilgi alın" subject={d.title} hue={s.hue} />
      {nextOf(d)}
    </>
  )
}

// one bottle per step, in the order the protocol names them
const PEEL_SHOTS = [
  { image: 'dr-peel-lotion' },
  { image: 'dr-peel-ikili' },
  { image: 'dr-peel-notr' },
  { image: 'dr-peel-hs' },
  { image: 'dr-maske-sensitive', photo: true },
  { image: 'dr-light-spf' },
]

function TreatmentPage({ c }: { c: Collection }) {
  const s = SCENES[c.slug]
  const hero = section(c, 'hero')
  const ingredients = section(c, 'ingredients')
  const protocol = section(c, 'protocol')
  const products = section(c, 'products')
  const effects = section(c, 'effects')
  const cta = section(c, 'cta')
  const usp = section(c, 'usp')
  const golden = c.slug === 'golden-age-intense-treatment'
  const [first = '', ...rest] = hero?.desc ?? []
  const sub = hero?.subtitle || c.tagline
  const at = protocol?.steps.findIndex(x => x.title === 'MASKE') ?? -1
  const kit = c.hero.startsWith('dr-set-') || !protocol ? c.hero : (c.wide ?? c.hero)
  return (
    <>
      <Stage crumbs={[CRUMB, { label: c.short }]} lines={s.lines} text={sub} scene={s} alt={c.title}>
        <Link to={`/iletisim?konu=${encodeURIComponent(c.title)}`} className="btn">
          Bilgi alın
        </Link>
      </Stage>
      <section className="say">
        <div className="wrap">
          <Lit text={first} />
          {rest.map(t => (
            <p className="say-more" key={t.slice(0, 20)}>
              {t}
            </p>
          ))}
          {!!hero?.benefits.length && <Facts items={hero.benefits.map(b => ({ title: b }))} />}
        </div>
      </section>
      {c.vista && (
        <Vista
          wide={c.vista}
          close={c.hero.startsWith('dr-') ? c.hero : c.wide ?? c.vista}
          title={c.short}
          text={c.hero.startsWith('dr-set-') ? 'Profesyonel bakım seti' : c.slug === 'temizleme-serisi' ? 'Günlük kullanım ve kabin boyları' : 'Profesyonel peeling seti'}
        />
      )}
      {golden ? (
        <div className="scenes">
          <Closer />
          <Protocol />
        </div>
      ) : (
        <>
          {ingredients && <Drops items={ingredients.items} hue={s.hue} />}
          {protocol && (
            <Phases
              title={`${protocol.steps.length} adımda kabin bakımı`}
              steps={protocol.steps.map(x => ({ title: phrase(x.title), desc: x.desc }))}
              hue={s.hue}
              image={kit}
              mask={s.mask && at >= 0 ? { image: s.mask, at } : undefined}
              shots={c.slug === 'profesyonel-kimyasal-peeling' ? PEEL_SHOTS : undefined}
            />
          )}
        </>
      )}
      {products && <Packs label={products.label} items={products.items} hue={s.hue} />}
      {effects && <Effects title="Neyi destekler?" items={effects.items.map(e => ({ title: e.title, text: e.desc }))} hue={s.hue} />}
      <Gallery slug={c.slug} />
      {usp && <Marquee items={usp.items.map(phrase)} />}
      {cta && <Ask title={cta.text} button="İletişime geçin" subject={c.title} hue={s.hue} />}
      {nextOf(c)}
    </>
  )
}

export default function CollectionPage() {
  const { slug } = useParams()
  const c = bySlug(collections, slug)
  const page = useRef<HTMLDivElement>(null)
  useReveal(page, [slug])
  useEffect(() => {
    if (c) document.title = `${c.title} — Casmara Türkiye`
  }, [c])
  if (!c) return <NotFound />
  return (
    <div ref={page} key={c.slug} className="inner" style={field(SCENES[c.slug].hue)}>
      {c.kind === 'device' ? <DevicePage d={c} /> : <TreatmentPage c={c} />}
    </div>
  )
}
