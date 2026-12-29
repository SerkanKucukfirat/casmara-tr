import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bySlug, img, posts, type Block, type Post } from '../content'
import { useReveal } from '../components/motion'
import { Stage } from '../components/stage'
import NotFound from './NotFound'

// Where a long headline breaks on the first screen, and the picture that goes with it.
const LOOKS: Record<string, { lines: [string, string]; image: string }> = {
  'casmaranin-tarihcesi': { lines: ['İspanya’dan dünyaya', 'uzanan yolculuk'], image: 'golden-still' },
  'casmara-teknolojisi': { lines: ['Casmara', 'teknolojisi'], image: 'ge-lab-kare' },
  'peel-off-mask-nedir': { lines: ['Peel-off mask', 'nedir?'], image: 'dr-maske-reaffirming' },
}

const Cards = ({ list }: { list: Post[] }) => (
  <div className="bl rv-stagger">
    {list.map(p => (
      <Link key={p.slug} to={`/blog/${p.slug}`}>
        <span className="bl-pic">
          <img src={img(LOOKS[p.slug]?.image ?? 'golden-still')} alt="" loading="lazy" />
        </span>
        <h2>{p.title}</h2>
        <p>{p.excerpt}</p>
      </Link>
    ))}
  </div>
)

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === 'ul')
          return (
            <ul key={i}>
              {(b.x as string[]).map(li => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )
        const Tag = b.t
        return (
          <Tag key={i}>
            {b.x as string}
          </Tag>
        )
      })}
    </>
  )
}

export function BlogIndex() {
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)
  useEffect(() => {
    document.title = 'Blog — Casmara Türkiye'
  }, [])
  return (
    <div ref={page} className="inner">
      <Stage crumbs={[{ label: 'Blog' }]} lines={['Güzelliğin', 'bilimi üzerine']} text="Casmara’nın hikâyesi, teknolojisi ve profesyonel bakım dünyasından yazılar." />
      <section className="kind">
        <div className="wrap">
          <Cards list={posts} />
        </div>
      </section>
    </div>
  )
}

export function BlogPost() {
  const { slug } = useParams()
  const p = bySlug(posts, slug)
  const page = useRef<HTMLDivElement>(null)
  useReveal(page, [slug])
  useEffect(() => {
    if (p) document.title = `${p.title} — Casmara Türkiye`
  }, [p])
  if (!p) return <NotFound />
  const look = LOOKS[p.slug]
  return (
    <div ref={page} key={p.slug} className="inner">
      <Stage crumbs={[{ to: '/blog', label: 'Blog' }, { label: 'Yazı' }]} lines={look?.lines ?? [p.title]} text={p.title} scene={{ hue: 'jel', image: look?.image ?? 'golden-still', fit: 'cover' }} />
      <article className="art">
        <div className="wrap prose">
          <Blocks blocks={p.blocks} />
        </div>
      </article>
      <section className="kind">
        <div className="wrap">
          <h2>Diğer yazılar</h2>
          <Cards list={posts.filter(x => x.slug !== p.slug)} />
        </div>
      </section>
    </div>
  )
}
