import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Stage } from '../components/stage'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Sayfa bulunamadı — Casmara Türkiye'
  }, [])
  return (
    <div className="inner">
      <Stage crumbs={[{ label: 'Sayfa bulunamadı' }]} lines={['Bu sayfa', 'burada değil']} text="Adres değişmiş olabilir. Aradığınız ürünü koleksiyonlardan bulabilirsiniz." scene={{ hue: 'jel', image: 'dr-model', fit: 'cover', pos: '50% 4%' }}>
        <Link to="/koleksiyonlar" className="btn">
          Koleksiyonlara gidin
        </Link>
      </Stage>
    </div>
  )
}
