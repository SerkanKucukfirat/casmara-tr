import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { about, img } from '../content'
import { useReveal } from '../components/motion'
import { Years } from '../components/scenes'
import { Ask, Facts, Lit, Stage, useScene } from '../components/stage'

// ge-lab is a wide scene, the others fill a square
const PICS = ['ge-lab', 'dr-maske-gold', 'golden-still', 'ge-golden']
const FACTS = [
  { title: '1974', text: 'Valencia, İspanya' },
  { title: '80+', text: 'ülkede varlık' },
  { title: '50+', text: 'yıllık deneyim' },
  { title: '2017', text: 'Türkiye’de Slimwell Group ile' },
]

// The picture of a chapter opens from a round lens while the text beside it is read.
function Chapter({ title, sub, text, pic }: { title: string; sub: string; text: string[]; pic: string }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, el => {
    gsap.fromTo('.cp-pic', { clipPath: 'circle(24% at 50% 50%)' }, { clipPath: 'circle(76% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 15%', scrub: 0.5 } })
    gsap.fromTo('.cp-pic img', { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 60%', scrub: 0.5 } })
  })
  return (
    <section className="cp" ref={ref}>
      <div className="wrap">
        <div className={pic === 'ge-lab' ? 'cp-pic yatay' : 'cp-pic'}>
          <img src={img(pic)} alt="" loading="lazy" />
        </div>
        <div className="cp-copy">
          <h2>{title}</h2>
          {sub && <p className="cp-sub">{sub}</p>}
          {text.map(t => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function About() {
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)
  useEffect(() => {
    document.title = 'Hakkımızda — Casmara Türkiye'
  }, [])
  // a chapter without text is the heading of the next one ("Tek çatı altında…" + "Uçtan uca…")
  const chapters = about.chapters.flatMap((c, i, all) =>
    c.text.length ? [{ title: all[i - 1] && !all[i - 1].text.length ? all[i - 1].title : c.title, sub: all[i - 1] && !all[i - 1].text.length ? c.title : '', text: c.text }] : [],
  )
  return (
    <div ref={page} className="inner">
      <Stage crumbs={[{ label: 'Kurumsal' }, { label: 'Hakkımızda' }]} lines={['50 yılı aşkın', 'kozmetik inovasyonu']} scene={{ hue: 'jel', image: 'dr-model', fit: 'cover', pos: '20% 40%' }} />
      <section className="say">
        <div className="wrap">
          <Lit text={about.intro} />
          <Facts items={FACTS} />
        </div>
      </section>
      {chapters.map((c, n) => (
        <Chapter key={c.title} {...c} pic={PICS[n % PICS.length]} />
      ))}
      <div className="scenes">
        <Years />
      </div>
      <Ask title="Casmara’yı merkezinizde uygulamak ister misiniz?" text="Kabin protokolleri, eğitimler ve bayilik için ekibimizle görüşün." button="Bize yazın" hue="golden" />
    </div>
  )
}
