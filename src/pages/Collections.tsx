import { useEffect } from 'react'
import { SCENES, collections } from '../content'
import { RollIndex } from '../components/stage'

// Two taglines are missing in the catalogue and three are whole paragraphs; the index needs one line.
const LINES: Record<string, string> = {
  'advanced-nacar-treatment': 'Advanced Nácar Beautyplan Premium',
  'retinol-proage-treatment': 'Retinol Proage Beautyplan',
  'super-konsantre-serumlar': 'Süper konsantre formüller',
  'temizleme-serisi': 'Günlük arındırma, dengeleme ve oksijen desteği',
  'profesyonel-kimyasal-peeling': 'Profesyonel kimyasal peeling sistemi',
  'algae-peel-off-maske-koleksiyonu': '1979’dan beri orijinal maske teknolojisi',
}

export default function Collections() {
  useEffect(() => {
    document.title = 'Koleksiyonlar — Casmara Türkiye'
  }, [])
  return (
    <div className="inner">
      <RollIndex
        title="Koleksiyonlar"
        text="Valencia’daki Ar-Ge ve üretim tesislerinde geliştirilen kabin protokolleri, ev devam ürünleri ve markanın simgesi Algae Peel-Off maskeler."
        crumbs={[{ label: 'Koleksiyonlar' }]}
        items={collections.map(c => ({ to: `/koleksiyonlar/${c.slug}`, title: c.short, text: LINES[c.slug] ?? c.tagline, scene: SCENES[c.slug] }))}
      />
    </div>
  )
}
