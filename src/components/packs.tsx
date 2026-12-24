import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { FIELDS, SCENES, img, phrase, type Hue, type ListingProduct, type Product } from '../content'
import { all, turn, useScene } from './stage'

// Every product answers the pointer on its own: a full panel anywhere on it, a tile while the pointer is over it.
function useTurning<T extends HTMLElement>(item: string, reach: 'screen' | 'area') {
  const ref = useRef<T>(null)
  useScene(ref, el => all(...gsap.utils.toArray<HTMLElement>(item, el).map(it => turn(it, gsap.utils.toArray<HTMLElement>('img', it), item === '.sw-pic' ? 'photo' : 'pack', reach))))
  return ref
}

const Detail = ({ p }: { p: Product }) => (
  <>
    {p.tag && <span className="pk-tag">{p.tag}</span>}
    <h3>{p.name}</h3>
    {p.note && <p className="pk-note">{p.note}</p>}
    <p>{p.desc}</p>
    {!!p.features?.length && (
      <ul>
        {p.features.map(f => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    )}
    {p.inci && (
      <p className="pk-inci">
        <strong>{p.inci.label}:</strong> {p.inci.value}
      </p>
    )}
  </>
)

const HEADS: Record<string, string> = { 'EV DEVAM ÜRÜNLERİ': 'Bakımı evde sürdürün' }

// Up to four products: full panels that slide over one another. More than that (the masks): a wall of round swatches.
export function Packs({ label, items, hue }: { label: string; items: Product[]; hue: Hue }) {
  const many = items.length > 4
  const ref = useTurning<HTMLElement>(many ? '.sw-pic' : '.pk-item', many ? 'area' : 'screen')
  const title = HEADS[label] ?? phrase(label)
  const style = { '--f': FIELDS[hue] } as CSSProperties
  if (many)
    return (
      <section className="sw" ref={ref} style={style}>
        <div className="wrap">
          <h2>{title}</h2>
          <ul className="rv-stagger">
            {items.map(p => (
              <li key={p.name}>
                {p.image && (
                  <span className="sw-pic">
                    <img src={img(p.image)} alt="" loading="lazy" />
                  </span>
                )}
                <div>
                  <Detail p={p} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  return (
    <section className="pk" ref={ref} style={style}>
      <div className="wrap pk-head">
        <h2>{title}</h2>
      </div>
      {items.map((p, i) => (
        <article className="pk-item" key={p.name} style={{ '--i': i } as CSSProperties}>
          <div className="wrap pk-in">
            <div className="pk-pic">{p.image && <img src={img(p.image)} alt={p.name} loading="lazy" />}</div>
            <div className="pk-copy">
              <Detail p={p} />
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}

// Product tiles of the skin and care pages; each stands on the colour of its own collection.
export function Tiles({ items, hue }: { items: ListingProduct[]; hue: Hue }) {
  const ref = useTurning<HTMLDivElement>('.tl-item', 'area')
  return (
    <div ref={ref} className={`tl adet${items.length} rv-stagger`}>
      {items.map(p => {
        const body = (
          <>
            <span className="tl-pic">{p.image && <img src={img(p.image)} alt="" loading="lazy" />}</span>
            <strong>{p.name}</strong>
            <span>{p.desc}</span>
          </>
        )
        const style = { '--f': FIELDS[p.collection ? (SCENES[p.collection]?.hue ?? hue) : hue] } as CSSProperties
        return p.collection ? (
          <Link key={p.name} to={`/koleksiyonlar/${p.collection}`} className="tl-item" style={style}>
            {body}
          </Link>
        ) : (
          <div key={p.name} className="tl-item" style={style}>
            {body}
          </div>
        )
      })}
    </div>
  )
}
