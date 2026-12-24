import { type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { FIELDS, SCENES, img, phrase, type Hue, type ListingProduct, type Product } from '../content'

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
  const title = HEADS[label] ?? phrase(label)
  const style = { '--f': FIELDS[hue] } as CSSProperties
  if (items.length > 4)
    return (
      <section className="sw" style={style}>
        <div className="wrap">
          <h2>{title}</h2>
          <ul className="rv-stagger">
            {items.map(p => (
              <li key={p.name}>
                {p.image && <img src={img(p.image)} alt="" loading="lazy" />}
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
    <section className="pk" style={style}>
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
  return (
    <div className={`tl adet${items.length} rv-stagger`}>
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
