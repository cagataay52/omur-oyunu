# Ömür — hayat simülasyonu

Tarayıcıda çalışan, Türkiye'de geçen ve yıl yıl ilerleyen bir hayat simülasyonu. Kurulum gerekmez:
`index.html` dosyasını açman yeterli (GitHub Pages ile de yayınlanabilir).

## Neler var?

- **Yıl yıl ilerle:** `+1 Yaş` düğmesi bir yıl geçirir; her yıl 1-2 rastgele olay çıkar (bayram harçlığı, mahalle
  maçı, ilk aşk, sigara teklifi, kripto fırsatı, deprem, akraba borcu, gurbet teklifi…), bazıları seçim ister.
- **Dört gösterge ve para:** sağlık, mutluluk, zekâ, görünüş. Tutarlar 2026 Türk lirasıyla başlar, her yıl
  enflasyonla güncellenir; arada kur krizi de çıkar.
- **Eğitim:** ilkokul (6), ortaokul (10), LGS ile lise tercihi (fen, Anadolu, imam hatip, meslek), YKS ile
  üniversite ve bölüm tercihi ya da mezuna kalma, ön lisans, yüksek lisans, doktora, açık lise.
- **Askerlik:** erkek karakterlere 20 yaşından sonra çağrı gelir: askere git, bedelli öde ya da ertele.
- **Kariyer:** 30'dan fazla meslek; diploma, KPSS, ehliyet, askerlik ve sabıka koşulları; terfi, zam, kovulma,
  emeklilik. Öğrenciler yarı zamanlı çalışabilir.
- **İlişkiler:** anne, baba, kardeşler, arkadaşlar, sevgili, eş, çocuklar, evcil hayvanlar; düğün (takılar
  dahil), çocuk sahibi olma, evlat edinme, boşanma.
- **Varlıklar:** şehre göre ev fiyatları, araba, gram altın, kendi işini kurma; kira, yaşam gideri, borç, icra.
- **Banka:** vadeli mevduat (paran enflasyonda erimesin), inişli çıkışlı borsa fonu, enflasyona endeksli konut
  kredisi (%20 peşinat, 10 yıl) ve ihtiyaç kredisi; erken kapama. Nakit açığın önce bankadaki paradan kapanır.
- **Yetenek ve hobiler:** her karakterin gizli bir doğal yeteneği olabilir (müzik, resim, yazı, yemek, satranç,
  futbol). Hobilerde ustalaştıkça düğünde çalma, sergi, roman, yemek yarışması, satranç turnuvası gibi olaylar ve
  müzisyen, ressam, yazar, aşçı meslekleri açılır.
- **Hayat hedefleri:** her hayat üç rastgele hedefle başlar (ev sahibi ol, roman yayımlat, 85 yaşını gör…).
- **Ses efektleri:** menüden açılıp kapatılabilir.
- **Sağlık:** hastalıklar, devlet ya da özel hastanede tedavi, check-up, psikolog, spor, diyet.
- **Yasa dışı yollar:** yakalanırsan cezaevi; içeride spor, kitap, kavga ya da firar.
- **Ölüm ve miras:** mezar taşı ekranı; çocuğun varsa mirasla onun hayatına devam edersin. Mezarlık ve rozetler
  bütün hayatlar boyunca saklanır.
- **Sahne:** ömür bir gün gibi akar; bebeklikte şafak, yaşlılıkta gün batımı, ölümde gece.

Kayıt tarayıcının yerel deposunda tutulur.

## Dosyalar

- `index.html` — sayfa iskeleti
- `hayat.css` — görünüm
- `veri.js` — adlar, şehirler, okullar, bölümler, meslekler, hastalıklar, fiyatlar
- `olaylar.js` — yıllık rastgele olaylar
- `oyun.js` — oyun motoru ve arayüz
- `ozellik.js` — banka, yetenek ve hobiler, hayat hedefleri, ses

Bir oyundur; kişiler, kurumlar ve olaylar kurgudur.
