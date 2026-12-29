import { useEffect, useRef, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { activeHue, actives, bySlug, collections, img, type Active, type Scene } from '../content'
import { useReveal } from '../components/motion'
import { Lit, Next, Stage, field } from '../components/stage'
import { Arrow } from '../components/ui'
import NotFound from './NotFound'

const line = (a: Active) => a.tagline.replace(/^[^:]+: /, '')
const sceneOf = (a: Active): Scene => ({ hue: activeHue(a), image: a.image ?? `jel-${activeHue(a)}`, fit: 'drop' })

// Three collections the content file names but does not link.
const UNLINKED: Record<string, string> = {
  'SUPER KONSANTRE SERUMLAR': 'super-konsantre-serumlar',
  'Q 10 RESCUE NUTRI TREATMENT': 'q10-rescue-nutri-treatment',
  'TEMİZLEME SERİSİ': 'temizleme-serisi',
}

export function ActiveIndex() {
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)
  useEffect(() => {
    document.title = 'Aktif İçerikler — Casmara Türkiye'
  }, [])
  return (
    <div ref={page} className="inner">
      <Stage
        crumbs={[{ label: 'Aktif İçerikler' }]}
        lines={['Formüllerin', 'ardındaki bilim']}
        text="Casmara formüllerinde yer alan aktif içerikleri, nasıl çalıştıklarını ve hangi ürünlerde bulunduklarını keşfedin."
        scene={{ hue: 'jel', image: 'ge-lab-kare', fit: 'cover', pos: '50% 50%' }}
      />
      <section className="ac">
        <ul className="wrap rv-stagger">
          {actives.map((a, i) => (
            <li key={a.slug} style={{ ...field(activeHue(a)), '--d': `${-i * 1.7}s` } as CSSProperties}>
              <Link to={`/aktif-icerikler/${a.slug}`}>
                <span className="ac-pic">
                  <img src={img(a.image ?? `jel-${activeHue(a)}`)} alt="" loading="lazy" />
                </span>
                <strong>{a.name}</strong>
                <span>{line(a)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function ActivePage() {
  const { slug } = useParams()
  const a = bySlug(actives, slug)
  const page = useRef<HTMLDivElement>(null)
  useReveal(page, [slug])
  useEffect(() => {
    if (a) document.title = `${a.name} — Casmara Türkiye`
  }, [a])
  if (!a) return <NotFound />
  const next = actives[(actives.indexOf(a) + 1) % actives.length]
  const w = a.name.replace(/ \(.*\)$/, '').split(' ')
  const at = Math.ceil(w.length / 2)
  return (
    <div ref={page} key={a.slug} className="inner" style={field(activeHue(a))}>
      <Stage crumbs={[{ to: '/aktif-icerikler', label: 'Aktif İçerikler' }, { label: a.name }]} lines={[w.slice(0, at).join(' '), w.slice(at).join(' ') || undefined]} text={line(a)} scene={sceneOf(a)} />
      <section className="say">
        <div className="wrap">
          <Lit text={a.desc} />
        </div>
      </section>
      <section className="us">
        <div className="wrap">
          <h2>Hangi üründe var?</h2>
          <ul className="rv-stagger">
            {a.used.map(u => {
              // "OCEAN MIRACLE TREATMENT Marine Plasma Fresh Serum": the collection stands beside the product, not in front of it
              const [, prefix = '', name] = /^(.*?(?:TREATMENT|SERİSİ|SERUMLAR) )?(.*)$/.exec(u.text)!
              const c = bySlug(collections, u.collection ?? UNLINKED[prefix.trim()])
              return (
                <li key={u.text}>
                  {c ? (
                    <Link to={`/koleksiyonlar/${c.slug}`}>
                      <strong>{name}</strong>
                      <span>{c.short}</span>
                      <Arrow />
                    </Link>
                  ) : (
                    <div>
                      <strong>{name}</strong>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
      <Next to={`/aktif-icerikler/${next.slug}`} label="Sıradaki içerik" title={next.name.replace(/ \(.*\)$/, '')} scene={sceneOf(next)} all={{ to: '/aktif-icerikler', label: 'Tüm aktif içerikler' }} />
    </div>
  )
}
