import { openCookieSettings } from '../consent'
import { CONTACT } from '../content'
import { cookieGroups } from '../data/cookies'

// KVKK information text about cookies, shown at /politikalar/cerez-politikasi
export default function CookieText() {
  return (
    <>
      <h3>Veri sorumlusu</h3>
      <p>
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) m. 10 uyarınca veri sorumlusu sıfatıyla Slimwell Kozmetik Medikal ve Sportif Ürünler A.Ş. tarafından hazırlanmıştır. Bu sitede hangi çerezlerin, hangi amaçla ve ne kadar süreyle kullanıldığını anlatır.
      </p>
      <h3>Çerez nedir?</h3>
      <p>
        Çerez, sitenin tarayıcınıza kaydettiği küçük bir bilgi dosyasıdır. Birinci taraf çerezleri bu sitenin adresi, üçüncü taraf çerezleri başka bir adres yerleştirir. Tarayıcınızın yerel depolama alanında tutulan benzer kayıtlar da bu metnin kapsamındadır.
      </p>
      <h3>Tercihiniz nasıl çalışır?</h3>
      <p>
        Zorunlu olan dışındaki çerezler siz izin verene kadar çalışmaz. Analiz ve reklam için ayrı ayrı izin verebilirsiniz. İzin vermemeniz siteyi kullanmanızı etkilemez.
      </p>
      <p>
        Tercihinizi istediğiniz an değiştirebilir veya izninizi geri alabilirsiniz:{' '}
        <button type="button" className="ck-foot ck-inline" onClick={openCookieSettings}>
          Çerez ayarlarını aç
        </button>
        . İzni geri aldığınızda bu sitenin yerleştirdiği analiz ve reklam çerezleri silinir. Üçüncü taraf çerezlerini tarayıcınızın ayarlarından silebilirsiniz. Tercihiniz 180 gün sonra yeniden sorulur.
      </p>
      <h3>Kullandığımız çerezler</h3>
      {cookieGroups.map(g => (
        <div key={g.title}>
          <h4>{g.title}</h4>
          <p>{g.basis}</p>
          <div className="ck-table" tabIndex={0} role="region" aria-label={`${g.title} çerezleri`}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Çerez</th>
                  <th scope="col">Amacı</th>
                  <th scope="col">Taraf</th>
                  <th scope="col">Süresi</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map(r => (
                  <tr key={r.name}>
                    <th scope="row">{r.name}</th>
                    <td>{r.purpose}</td>
                    <td>{r.party}</td>
                    <td>{r.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <h3>İşlenen veriler ve aktarım</h3>
      <p>
        Bu çerezlerle IP adresiniz, cihaz ve tarayıcı bilginiz, çerez kimliğiniz ve sitedeki hareketleriniz otomatik yolla işlenir. İzin verdiğiniz amaçla sınırlı olarak Google’a aktarılır. Google’ın sunucuları yurt dışında bulunabilir.
      </p>
      <h3>Haklarınız</h3>
      <p>
        KVKK m. 11 kapsamındaki taleplerinizi {CONTACT.address} adresine yazılı olarak veya <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> adresine e-postayla iletebilirsiniz.
      </p>
    </>
  )
}
