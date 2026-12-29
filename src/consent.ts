// Cookie consent (KVKK): nothing that measures or advertises is loaded before the visitor allows it.
// The choice is kept in this browser and asked again after 180 days, or when VERSION goes up
// (raise it when a new kind of cookie or a new purpose is added).
export type Choice = { analytics: boolean; ads: boolean }

const KEY = 'casmara-cerez-tercihi'
const VERSION = 1
const DAYS = 180
// The two tags of www.casmaratr.com: Google Analytics 4 and Google Ads remarketing
const GA = 'G-RB9BMV0EY6'
const ADS = 'AW-823239470'
// Real visitors only: previews and local builds send nothing
const isLive = () => /(^|\.)casmaratr\.com$/.test(location.hostname)

const ANALYTICS_STORAGE = /^(_ga|_gid|_gat)/
const ADS_STORAGE = /^(_gcl|_gac)/

type Win = Window & { dataLayer?: unknown[] }

export function readChoice(): Choice | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!v || v.version !== VERSION || Date.now() - v.time > DAYS * 864e5) return null
    return { analytics: v.analytics === true, ads: v.ads === true }
  } catch {
    return null
  }
}

let loaded = false

export function saveChoice(c: Choice) {
  const before = readChoice()
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, time: Date.now(), ...c }))
  } catch {
    // storage closed: the choice holds for this page only
  }
  // scripts that already run cannot be taken back, so a changed choice starts the page afresh
  if (loaded && before && (before.analytics !== c.analytics || before.ads !== c.ads)) {
    clean(c)
    location.reload()
    return
  }
  applyChoice(c)
}

/** Runs on every page load: removes what is not allowed (also cookies from before this window existed), loads what is. */
export function applyChoice(c: Choice | null) {
  clean(c)
  if (!c || loaded || !isLive() || (!c.analytics && !c.ads)) return
  loaded = true
  loadGoogle(c)
}

function clean(c: Choice | null) {
  const drop = (name: string) => (!c?.analytics && ANALYTICS_STORAGE.test(name)) || (!c?.ads && ADS_STORAGE.test(name))
  const parts = location.hostname.split('.')
  const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)]
  for (const pair of document.cookie.split('; ')) {
    const name = pair.split('=')[0]
    if (drop(name)) for (const d of domains) document.cookie = `${name}=; path=/; max-age=0${d}`
  }
  try {
    for (const name of Object.keys(localStorage)) if (drop(name)) localStorage.removeItem(name)
  } catch {
    // storage closed: nothing to remove
  }
}

function loadGoogle(c: Choice) {
  const w = window as Win
  const layer = (w.dataLayer = w.dataLayer ?? [])
  // Google reads the commands only as an "arguments" object
  const gtag: (...a: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments)
  }
  const ads = c.ads ? 'granted' : 'denied'
  gtag('consent', 'default', { ad_storage: ads, ad_user_data: ads, ad_personalization: ads, analytics_storage: c.analytics ? 'granted' : 'denied' })
  gtag('set', 'ads_data_redaction', !c.ads)
  // the Google accounts are linked and call each other even without cookies: switch off the one not allowed
  const off = window as unknown as Record<string, boolean>
  for (const id of [GA, 'G-2HP8YD36WK']) off[`ga-disable-${id}`] = !c.analytics
  off[`ga-disable-${ADS}`] = !c.ads
  gtag('js', new Date())
  const ids = [c.analytics && GA, c.ads && ADS].filter(Boolean)
  for (const id of ids) gtag('config', id)
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`
  document.head.appendChild(s)
}

const OPEN = 'cerez-ayarlari'
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN))
export const onCookieSettings = (fn: () => void) => {
  window.addEventListener(OPEN, fn)
  return () => window.removeEventListener(OPEN, fn)
}
