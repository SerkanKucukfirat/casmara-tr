// The cookies of the two Google tags in consent.ts (seen on www.casmaratr.com on 29 December 2026).
// Update this, and raise VERSION in consent.ts, when a tag is added.
export type CookieRow = { name: string; purpose: string; party: string; time: string }
export const cookieGroups: { title: string; basis: string; rows: CookieRow[] }[] = [
  {
    title: 'Zorunlu',
    basis: 'Hukuki sebep: KVKK m. 5/2 (f), veri sorumlusunun meşru menfaati. Sitenin çalışması ve tercihinizin hatırlanması içindir.',
    rows: [
      { name: 'casmara-cerez-tercihi', purpose: 'Çerez tercihinizi ve tarihini tarayıcınızda saklar.', party: 'Birinci taraf', time: '180 gün' },
      { name: 'casmara-acilis', purpose: 'Açılış animasyonunun aynı ziyarette tekrar oynamasını önler.', party: 'Birinci taraf', time: 'Sekme kapanana kadar' },
    ],
  },
  {
    title: 'Analiz',
    basis: 'Hukuki sebep: KVKK m. 5/1, açık rızanız. İzin vermezseniz çalışmaz.',
    rows: [
      { name: '_ga', purpose: 'Google Analytics: ziyaretçileri birbirinden ayırarak sayar.', party: 'Birinci taraf (Google)', time: '13 ay' },
      { name: '_ga_RB9BMV0EY6, _ga_2HP8YD36WK', purpose: 'Google Analytics: ziyaretin durumunu tutar. İkincisi yalnız reklam izni de verirseniz oluşur.', party: 'Birinci taraf (Google)', time: '13 ay' },
    ],
  },
  {
    title: 'Reklam',
    basis: 'Hukuki sebep: KVKK m. 5/1, açık rızanız. İzin vermezseniz çalışmaz.',
    rows: [
      { name: '_gcl_au, _gcl_ls', purpose: 'Google Ads: reklamlarımızın sonucunu ölçer.', party: 'Birinci taraf (Google)', time: '90 gün' },
      { name: 'test_cookie, IDE', purpose: 'Google reklam ağı: ilgi alanınıza göre reklam gösterir ve ölçer.', party: 'Üçüncü taraf (doubleclick.net)', time: '15 dakika – 2 yıl' },
    ],
  },
]
