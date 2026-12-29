import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bySlug, policies } from '../content'
import { Stage } from '../components/stage'
import CookieText from '../components/CookieText'
import { Blocks } from './Blog'
import NotFound from './NotFound'

export default function PolicyPage() {
  const { slug } = useParams()
  const p = bySlug(policies, slug)
  useEffect(() => {
    if (p) document.title = `${p.title} — Casmara Türkiye`
  }, [p])
  if (!p) return <NotFound />
  return (
    <div key={p.slug} className="inner">
      <Stage crumbs={[{ label: 'Kurumsal' }, { label: p.title }]} lines={[p.title]} />
      <section className="section">
        <div className="wrap policy">
          <aside className="policy-nav">
            {policies.map(x => (
              <Link key={x.slug} to={`/politikalar/${x.slug}`} className={x.slug === p.slug ? 'on' : ''}>
                {x.title}
              </Link>
            ))}
          </aside>
          <div className="prose">
            {p.slug === 'cerez-politikasi' ? <CookieText /> : <Blocks blocks={p.blocks} />}
          </div>
        </div>
      </section>
    </div>
  )
}
