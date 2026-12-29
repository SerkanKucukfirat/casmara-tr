import data from './data/content.json'

export type Ingredient = { name: string; sub?: string; desc: string; image?: string | null }
export type Step = { n: string; title: string; desc: string }
export type Product = {
  name: string
  note?: string
  tag?: string
  desc: string
  features?: string[]
  inci?: { label: string; value: string }
  image?: string | null
}
export type Section =
  | { kind: 'hero'; eyebrow: string; title: string; subtitle: string; desc: string[]; benefits: string[] }
  | { kind: 'ingredients'; items: Ingredient[] }
  | { kind: 'protocol'; steps: Step[] }
  | { kind: 'products'; label: string; items: Product[] }
  | { kind: 'effects'; items: { title: string; desc: string }[] }
  | { kind: 'cta'; text: string; button: string }
  | { kind: 'usp'; items: string[] }

type Look = { slug: string; title: string; short: string; tagline: string; accent: string; tint: string; hero: string; card: string; wide?: string; vista?: string }
export type Collection = Look & { kind: 'collection'; sections: Section[]; gallery?: string[]; ing?: string }
export type Device = Look & {
  kind: 'device'
  eyebrow: string
  desc: string
  features: [string, string][]
  effects: [string, string][]
  about: string[]
  steps: string[]
  note: string
  uses: string[]
  cta: [string, string, string]
  faqs: Faq[]
}
export type Faq = { q: string; a: string }
export type ListingProduct = { name: string; desc: string; kind: string; collection: string | null; image: string | null }
export type Listing = {
  title: string
  slug: string
  heading: string
  tagline: string
  intro: string
  products: ListingProduct[]
  extra?: { title: string; subtitle: string; text: string } | null
  faqs: Faq[]
}
export type Active = { name: string; slug: string; tagline: string; desc: string; image?: string | null; used: { text: string; collection: string | null }[] }
export type Block = { t: 'h2' | 'h3' | 'p' | 'ul'; x: string | string[] }
export type Post = { slug: string; title: string; excerpt: string; blocks: Block[] }
export type Policy = { slug: string; title: string; blocks: Block[] }

export const collections = data.collections as unknown as (Collection | Device)[]
export const concerns = data.concerns as unknown as Listing[]
export const cares = data.cares as unknown as Listing[]
export const actives = data.actives as unknown as Active[]
export const posts = data.blog as unknown as Post[]
export const policies = data.policies as unknown as Policy[]
export const about = data.about as unknown as { title: string; intro: string; chapters: { title: string; text: string[] }[] }

const BASE = import.meta.env.BASE_URL
export const img = (name: string) => `${BASE}img/${name}.webp`
// Treatment still-lifes put the model's face at the far left; keep it in frame when cropped.
export const focus = (name: string) => (/-(treatment|pro)$/.test(name) ? '6% 50%' : '50% 50%')

export const bySlug = <T extends { slug: string }>(list: T[], slug?: string) => list.find(x => x.slug === slug)
export const section = <K extends Section['kind']>(c: Collection, kind: K) =>
  c.sections.find(s => s.kind === kind) as Extract<Section, { kind: K }> | undefined

// Ingredient pictures come from the printed catalogue; a few ingredients have none.
export const ingredientImage = (c: Collection, i: number) => {
  const pic = section(c, 'ingredients')?.items[i]?.image
  return pic ? img(pic) : null
}

// Casmara courses on the Slimwell Group training platform
// The company's page on Kariyer.net, with its open positions
export const CAREER_URL = 'https://www.kariyer.net/firma-profil/slimwell-group-a-s-171009-182553'
export const HEOCADEMY_URL = 'https://slimwell.heocademy.com/kategori/14-slimwell-group--casmara-'

export const CONTACT = {
  company: 'Slimwell Group',
  address: 'İçerenköy Mah. Karaman Çiftlik Yolu Cad. Karakum Sokak No:2 Ataşehir / İstanbul',
  phone: '+90 216 369 1 369',
  phoneHref: 'tel:+902163691369',
  // the WhatsApp number of www.casmaratr.com
  whatsapp: 'https://wa.me/905413691369?text=Merhaba%20bilgi%20almak%20istiyorum',
  email: 'info@slimwell.com.tr',
  instagram: 'https://www.instagram.com/casmara.turkiye/',
  web: 'www.casmaratr.com',
}

export const nav = {
  collections: collections.map(c => ({ to: `/koleksiyonlar/${c.slug}`, label: c.short })),
  concerns: concerns.map(c => ({ to: `/cilt-endiseleri/${c.slug}`, label: c.title })),
  cares: cares.map(c => ({ to: `/cilt-bakimlari/${c.slug}`, label: c.title })),
  actives: actives.map(a => ({ to: `/aktif-icerikler/${a.slug}`, label: a.name })),
  corporate: [
    { to: '/hakkimizda', label: 'Hakkımızda' },
    { to: '/blog', label: 'Blog' },
    { to: '/politikalar/gizlilik-politikasi', label: 'Politikalarımız' },
    { to: '/iletisim', label: 'İletişim' },
  ],
}

// Home: hero slides and favourites follow the site map in the brief.
export const heroSlides = [
  { slug: 'golden-age-intense-treatment', eyebrow: 'Yeni nesil profesyonel bakım', title: 'Golden Age', em: 'Intense Treatment', image: 'golden-still', pos: '50% 50%' },
  { slug: 'ocean-miracle-treatment', eyebrow: 'Hydra Lifting Beautyplan', title: 'Ocean', em: 'Miracle', image: 'ocean-pro', pos: '12% 50%' },
  { slug: 'super-konsantre-serumlar', eyebrow: 'Konsantre serum koleksiyonu', title: 'Süper Konsantre', em: 'Serumlar', image: 'serum-lightening', pos: '30% 50%' },
]
export const favourites = ['golden-age-intense-treatment', 'skin-sensations-treatment', 'goji-treatment', 'infinity-treatment']

export const milestones = [
  { year: '1974', text: 'Valencia’da kuruluş' },
  { year: '1978', text: 'İlk tek doz, kişiye özel kit bakım uygulamaları' },
  { year: '1979', text: 'Markanın simgesi Algae Peel-Off Maskeler' },
  { year: '1998', text: 'Coenzyme Q10 içeren ilk profesyonel uygulama' },
  { year: '2002', text: 'Argireline® profesyonel bakımda' },
  { year: '2009', text: 'Avrupa’nın ilk ECOCERT® sertifikalı Goji Berry dermokozmetiği' },
  { year: '2014', text: 'İlk iyonize maske' },
  { year: '2017', text: 'Dünyanın ilk pro ve prebiyotik kit bakımı' },
]

// Home "öne çıkanlar" rail: only products we have a real packshot for; the alt picture shows on hover.
export const featured = [
  { name: 'Power Lift 4D Super Concentrate', tab: 'Serumlar', slug: 'super-konsantre-serumlar', image: 'dr-powerlift', alt: 'stock-actives' },
  { name: 'Rose D-Tox Super Concentrate', tab: 'Serumlar', slug: 'super-konsantre-serumlar', image: 'dr-rosedtox', alt: 'stock-collections' },
  { name: 'Golden Age Intense Serum', tab: 'Serumlar', slug: 'golden-age-intense-treatment', image: 'golden-serum', alt: 'golden-still' },
  { name: 'Golden Age Intense Cream', tab: 'Kremler', slug: 'golden-age-intense-treatment', image: 'golden-cream', alt: 'vid-lineup' },
  { name: 'Infinity Cream', tab: 'Kremler', slug: 'infinity-treatment', image: 'dr-infinity', alt: 'dr-set-infinity' },
  { name: 'Sensations Vitamin Shot', tab: 'Serumlar', slug: 'skin-sensations-treatment', image: 'sensations-shot', alt: 'sensations-hydronutri' },
  { name: 'RGnerin Wrinkle Serum', tab: 'Serumlar', slug: 'rgnerin-treatment', image: 'dr-rg-serum', alt: 'dr-set-rgnerin' },
  { name: 'Marine Plasma Fresh Serum', tab: 'Serumlar', slug: 'ocean-miracle-treatment', image: 'dr-ocean-fresh', alt: 'ocean-pro' },
  { name: 'Q10 Rescue Intensive Nutri Cream', tab: 'Kremler', slug: 'q10-rescue-nutri-treatment', image: 'q10-pack', alt: 'q10-treatment' },
  { name: 'Clarifying Concentrated Serum', tab: 'Serumlar', slug: 'advanced-nacar-treatment', image: 'dr-light-serum', alt: 'nacar-treatment' },
  { name: '3 in 1 Deep Cleanser', tab: 'Temizleyiciler', slug: 'temizleme-serisi', image: 'dr-deep', alt: 'dr-temizleyiciler' },
  { name: 'Three Action Peel Renewal Serum', tab: 'Temizleyiciler', slug: 'temizleme-serisi', image: 'dr-three', alt: 'dr-temizleyiciler' },
  { name: 'Hydra Lifting Nutri Firming Cream', tab: 'Kremler', slug: 'ocean-miracle-treatment', image: 'hq-nutri-firming', alt: 'dr-set-ocean' },
  { name: 'RGnerin Nutri+ Rich Wrinkle Cream', tab: 'Kremler', slug: 'rgnerin-treatment', image: 'dr-rg-nutri', alt: 'dr-set-rgnerin' },
  { name: 'Purifying Cleanser', tab: 'Temizleyiciler', slug: 'purifying-beautyplan-treatment', image: 'purifying-cleanser', alt: 'purifying-still' },
  { name: 'Eye Contour', tab: 'Kremler', slug: 'eye-perfection-beautyplan-treatment', image: 'eye-retail', alt: 'eye-pro' },
]

// ---------- the look of the scenes: every treatment brings the colour of its own mask ----------
export const FIELDS = {
  jel: '#ee8ca6',
  golden: '#e79aa0',
  infinity: '#c493c6',
  goji: '#ee7a68',
  sensations: '#efb14d',
  rgnerin: '#ada0e2',
  agedefense: '#dcb99c',
  ocean: '#76c1d3',
  shine: '#b3b8c2',
  nacar: '#d8c3a2',
  q10: '#e9bb52',
  purifying: '#8bccaa',
  retinol: '#c67faa',
  eye: '#aebad0',
  serum: '#ae8ce0',
  temizleme: '#a2d2b2',
  peeling: '#dba271',
  maske: '#e8be3f',
  gozluk: '#e6b0a0',
} as const
export type Hue = keyof typeof FIELDS
export type Fit = 'pack' | 'cover' | 'drop'
export type Scene = { hue: Hue; image: string; fit: Fit; pos?: string }

// `lines`: how the long name breaks over the hero; `mask`: the picture that shows the mask of this treatment on a face
export const SCENES: Record<string, Scene & { lines: [string, string?]; mask?: string }> = {
  'golden-age-intense-treatment': { hue: 'golden', image: 'golden-cream', fit: 'pack', lines: ['Golden Age', 'Intense Treatment'] },
  'infinity-treatment': { hue: 'infinity', image: 'dr-infinity', fit: 'pack', lines: ['Infinity', 'Treatment'], mask: 'infinity-pro' },
  'goji-treatment': { hue: 'goji', image: 'dr-goji-nutri', fit: 'pack', lines: ['Goji', 'Treatment'], mask: 'goji-treatment' },
  'skin-sensations-treatment': { hue: 'sensations', image: 'sensations-shot', fit: 'pack', lines: ['Skin Sensations', 'Treatment'] },
  'rgnerin-treatment': { hue: 'rgnerin', image: 'dr-rg-serum', fit: 'pack', lines: ['RGnerin', 'Treatment'], mask: 'rgnerin-treatment' },
  'age-defense-treatment': { hue: 'agedefense', image: 'dr-agedef', fit: 'pack', lines: ['Age Defense', 'Treatment'], mask: 'age-defense-pro' },
  'ocean-miracle-treatment': { hue: 'ocean', image: 'dr-ocean-rich', fit: 'pack', lines: ['Ocean Miracle', 'Treatment'], mask: 'ocean-pro' },
  'shine-stop-beautyplan-treatment': { hue: 'shine', image: 'ct-shine-matte', fit: 'pack', lines: ['Shine Stop', 'Beautyplan Treatment'], mask: 'shine-treatment' },
  'advanced-nacar-treatment': { hue: 'nacar', image: 'dr-light-aile', fit: 'pack', lines: ['Advanced Nácar', 'Treatment'], mask: 'nacar-treatment' },
  'q10-rescue-nutri-treatment': { hue: 'q10', image: 'q10-pack', fit: 'pack', lines: ['Q10 Rescue', 'Nutri Treatment'], mask: 'q10-treatment' },
  'purifying-beautyplan-treatment': { hue: 'purifying', image: 'dr-oxy-hydronutri', fit: 'pack', lines: ['Purifying', 'Beautyplan Treatment'] },
  'retinol-proage-treatment': { hue: 'retinol', image: 'dr-retinol-gunduz', fit: 'pack', lines: ['Retinol Proage', 'Treatment'] },
  'eye-perfection-beautyplan-treatment': { hue: 'eye', image: 'eye-retail', fit: 'pack', lines: ['Eye Perfection', 'Beautyplan Treatment'], mask: 'eye-pro' },
  'super-konsantre-serumlar': { hue: 'serum', image: 'dr-powerlift', fit: 'pack', lines: ['Süper Konsantre', 'Serumlar'] },
  'temizleme-serisi': { hue: 'temizleme', image: 'dr-deep', fit: 'pack', lines: ['Temizleme', 'Serisi'] },
  'profesyonel-kimyasal-peeling': { hue: 'peeling', image: 'peel-case', fit: 'pack', lines: ['Profesyonel', 'Kimyasal Peeling'] },
  'algae-peel-off-maske-koleksiyonu': { hue: 'maske', image: 'dr-maske-gold', fit: 'cover', pos: '50% 50%', lines: ['Algae Peel-Off', 'Maske Koleksiyonu'] },
  'masaj-gozlugu': { hue: 'gozluk', image: 'ct-glasses', fit: 'cover', pos: '60% 20%', lines: ['Masaj', 'Gözlüğü'] },
}

export const LISTING_SCENES: Record<string, Scene> = {
  'atopik-cilt': { hue: 'jel', image: 'dr-model', fit: 'cover', pos: '50% 22%' },
  'kuru-cilt': { hue: 'ocean', image: 'dr-maske-rgnerin', fit: 'cover', pos: '50% 50%' },
  'yagli-cilt': { hue: 'purifying', image: 'dr-maske-re6tense', fit: 'cover', pos: '50% 50%' },
  'karma-cilt': { hue: 'sensations', image: 'dr-maske-vitamin', fit: 'cover', pos: '50% 50%' },
  'hassas-cilt': { hue: 'golden', image: 'dr-maske-sensitive', fit: 'cover', pos: '50% 50%' },
  'olgun-cilt': { hue: 'q10', image: 'dr-maske-gold', fit: 'cover', pos: '50% 50%' },
  'akneye-egilimli-cilt': { hue: 'temizleme', image: 'dr-maske-green', fit: 'cover', pos: '50% 50%' },
  'lekeli-cilt': { hue: 'rgnerin', image: 'dr-maske-novanew', fit: 'cover', pos: '50% 50%' },
  'goz-cevresi-bakimi': { hue: 'eye', image: 'eye-banner', fit: 'cover', pos: '18% 50%' },
  'nemlendirici-yuz-kremleri': { hue: 'ocean', image: 'hq-hydro-firming', fit: 'pack' },
  'besleyici-yuz-kremleri': { hue: 'q10', image: 'q10-pack', fit: 'pack' },
  'yuz-temizleyicileri': { hue: 'temizleme', image: 'dr-detox', fit: 'pack' },
  serumlar: { hue: 'serum', image: 'dr-powerlift', fit: 'pack' },
}
const ACTIVE_HUES: Hue[] = ['ocean', 'golden', 'q10', 'goji', 'purifying', 'sensations', 'jel', 'nacar', 'golden', 'retinol', 'rgnerin', 'agedefense', 'sensations', 'eye', 'infinity']
export const activeHue = (a: Active) => ACTIVE_HUES[actives.indexOf(a) % ACTIVE_HUES.length]

// ---------- the catalogue writes many labels in capitals; these bring them back to reading case ----------
const KEEP = /^(SPF|GPS|SMS|GS|Q10|24K|C8G|C)$/
const up = (w: string) => w.charAt(0).toLocaleUpperCase('en') + w.slice(1)
const latin = (w: string) => (KEEP.test(w) ? w : w.replace(/İ/g, 'I').toLowerCase().replace(/(^|[-+(/])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()))
const SPELT: Record<string, string> = { 'HYALFIRM®': 'HyalFirm®', 'YENİ GENÇLİK': 'Yeni Gençlik', 'B-TECH KOMPLEKSİ': 'B-Tech Kompleksi' }

export const actName = (s: string) => SPELT[s] ?? (s === s.toLocaleUpperCase('tr') || s === s.toUpperCase() ? s.split(' ').map(latin).join(' ') : s)

const FOREIGN = /^(GROWTH|FACTOR|TECHNOLOGY|SENOLYTIC|ALGAE|PEEL-OFF|PURE|RETINOL|RETI-BOOST|SMART|MARINE|PRO|PREBIOTIC|COMPLEX|ANTI-AGING)$/
export const phrase = (s: string) => {
  const t = s
    .split(' ')
    .map(w => {
      if (KEEP.test(w)) return w
      if (FOREIGN.test(w)) return latin(w)
      return /^(PREMIUM|PEELING)$/.test(w) ? w.toLowerCase() : w.toLocaleLowerCase('tr')
    })
    .join(' ')
  return /^i/.test(t) && s.startsWith('İ') ? `İ${t.slice(1)}` : up(t)
}
