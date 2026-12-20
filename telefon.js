"use strict";
/* Telefon: yakınlarından, patronundan ve bankadan gelen mesajlar.
   Cevabın yakınlığı ve göstergeleri etkiler; cevapsız kalan mesajlar kırgınlık yaratır. */

const hitap = () => (S.cins === "K" ? "kızım" : "oğlum");
const ebHitap = () => (S.cins === "K" ? "Anne" : "Baba");
const esHitap = () => sec(["canım", "aşkım", "hayatım"]);
const kimdenAd = (p) => (p ? p.ad : "");

/* şablon: { id, kim, w, k(p), m(p), s:[{a, f(p) -> dönüş metni ya da null}], bilgi } */
const MESAJ_SABLON = [
  /* ---------- anne baba ---------- */
  { id: "yemek", kim: ["anne", "baba"], w: 3, k: (p) => S.yas >= 18 && !S.evde, m: (p) => `${sec(["Akşam yemeğe gelir misin? Dolma yaptım.", "Pazar günü kahvaltıya bekliyoruz, kardeşin de gelecek.", "Bu akşam fırında tavuk var, senin sevdiğin gibi."])}`, s: [
    { a: "Gelirim, sabırsızlanıyorum", f: (p) => { yakin(p, 6); st("mutluluk", 2); return "Bekliyorum, tatlı da yaptım."; } },
    { a: "Bu akşam olmaz, işim var", f: (p) => { yakin(p, -3); return "Peki, sen bilirsin. Kendine iyi bak."; } },
  ] },
  { id: "nerede", kim: ["anne", "baba"], w: 3, k: (p) => S.yas >= 13 && S.yas <= 17, m: () => sec(["Neredesin? Arıyorum, açmıyorsun.", "Saat dokuz oldu, hâlâ dışarıdasın. Hemen eve!", "Okuldan çıktın mı? Haber vermedin."]), s: [
    { a: "Arkadaşlardayım, birazdan geliyorum", f: (p) => { yakin(p, 1); return "Tamam ama geç kalma."; } },
    { a: "Bana karışmayın!", f: (p) => { yakin(p, -8); st("mutluluk", 1); return "Eve gelince konuşacağız."; } },
  ] },
  { id: "ders", kim: ["anne", "baba"], w: 2, k: (p) => S.okul && S.yas >= 10 && S.yas <= 18, m: () => sec(["Ödevini yaptın mı? Öğretmenin aradı.", "Bu hafta deneme sınavı var, telefonu bırak biraz.", "Karne ne zaman veriliyor?"]), s: [
    { a: "Yaptım, merak etme", f: (p) => { yakin(p, 2); return "Aferin benim akıllıma."; } },
    { a: "Sonra yaparım", f: (p) => { yakin(p, -2); if (S.okul) S.okul.notu = kis((S.okul.notu || 50) - 2); return "Hep sonra, hep sonra…"; } },
  ] },
  { id: "ilac", kim: ["anne", "baba"], w: 3, k: (p) => p.yas >= 63 && S.yas >= 25, m: () => sec([`Tansiyon ilacım bitmiş ${hitap()}, eczaneye uğrayabilir misin?`, "Dizlerim yine ağrıyor, hastaneden randevu alabilir misin? Ben o sistemden anlamıyorum.", "Kombi çalışmıyor, ev buz gibi."]), s: [
    { a: "Hemen hallediyorum", f: (p) => { yakin(p, 9); para(-fx(600)); S.karma += 1; return "Allah senden razı olsun."; } },
    { a: "Bu hafta çok yoğunum", f: (p) => { yakin(p, -6); return "Tamam, komşudan rica ederim."; } },
  ] },
  { id: "evlen", kim: ["anne", "baba"], w: 2, k: (p) => S.yas >= 27 && S.yas <= 42 && !canli("es").length, m: () => sec(["Komşunun oğlu da evlendi. Sen ne zaman bir yuva kuracaksın?", "Teyzen sordu, \"Hâlâ yalnız mı?\" diye. Ne diyeyim?", "Sana tanıştırmak istediğim biri var, çok terbiyeli."]), s: [
    { a: "Zamanı gelince", f: (p) => { return "Biz de torun görmek istiyoruz ama."; } },
    { a: "Yine mi bu konu!", f: (p) => { yakin(p, -4); st("mutluluk", -1); return "Tamam, sustum."; } },
  ] },
  { id: "bayram", kim: ["anne", "baba"], w: 2, k: (p) => S.yas >= 18 && !S.evde, m: () => "Bayramda geliyorsun değil mi? Herkes toplanacak.", s: [
    { a: "Tabii ki, el öpmeye geleceğim", f: (p) => { yakin(p, 6); st("mutluluk", 3); return "Seni çok özledik."; } },
    { a: "Bu bayram tatile gidiyoruz", f: (p) => { yakin(p, -5); return "Peki… Bir telefon açarsın bari."; } },
  ] },
  { id: "aile-para", kim: ["anne", "baba"], w: 2, k: (p) => S.yas >= 25 && S.para > fx(80000) && S.sinif !== "varlikli", m: () => `Bu ay faturalar biraz zorladı ${hitap()}… Söylemeye utanıyorum ama.`, s: [
    { a: () => `${tl(fx(10000))} gönderdim`, f: (p) => { para(-fx(10000)); yakin(p, 10); S.karma += 2; return "Ne diyeceğimi bilemedim. Sağ ol."; } },
    { a: "Şu an benim de durumum yok", f: (p) => { yakin(p, -3); return "Tamam, sen dert etme."; } },
  ] },
  { id: "aile-gurbet", kim: ["anne", "baba"], w: 3, k: (p) => !!S.gurbet, m: () => `Orada sıcak yemek yiyor musun? Gözümüzde tütüyorsun.`, s: [
    { a: "Görüntülü arayalım mı?", f: (p) => { yakin(p, 7); st("mutluluk", 3); return "Ara hemen, baban da yanımda."; } },
    { a: "İyiyim, merak etmeyin", f: (p) => { yakin(p, 1); return "Biz yine de merak ediyoruz."; } },
  ] },

  /* ---------- eş ve sevgili ---------- */
  { id: "gec", kim: ["es", "sevgili"], w: 3, k: (p) => S.is && !S.is.yarim, m: () => sec(["Saat on bir oldu, hâlâ yok musun?", "Yemek soğudu, nerede kaldın?", "Bu hafta her gün geç geldin."]), s: [
    { a: () => `Yoldayım ${esHitap()}`, f: (p) => { yakin(p, 2); return "Tamam, dikkatli gel."; } },
    { a: "Mesai uzadı, bekleme", f: (p) => { yakin(p, -4); return "Hep aynı bahane…"; } },
  ] },
  { id: "market", kim: ["es"], w: 2, k: () => true, m: () => sec(["Eve gelirken ekmek ve süt alır mısın?", "Çamaşır makinesi yine su akıtıyor, usta çağırdın mı?", "Akşam ne pişireyim?"]), s: [
    { a: "Tamam, hallederim", f: (p) => { yakin(p, 2); return "Teşekkürler."; } },
    { a: "Sen halletsene", f: (p) => { yakin(p, -4); return "Her şeyi ben mi yapacağım?"; } },
  ] },
  { id: "yildonumu", kim: ["es"], w: 2, k: () => true, m: () => "Bugün ne günü biliyor musun?", s: [
    { a: "Yıldönümümüz! Akşama sürpriz var", f: (p) => { yakin(p, 10); para(-fx(4000)); st("mutluluk", 4); return "Seni seviyorum."; } },
    { a: "Hatırlatsana…", f: (p) => { yakin(p, -10); st("mutluluk", -2); return "Evlilik yıldönümümüz. Unuttun yine."; } },
  ] },
  { id: "kiskan", kim: ["sevgili", "es"], w: 2, k: () => S.yas >= 16, m: () => sec(["Dünkü fotoğraftaki kimdi?", "Telefonun neden hep sessizde?", "Bu akşam kiminle buluşuyorsun?"]), s: [
    { a: "İş arkadaşım, merak etme", f: (p) => { yakin(p, sans(0.6) ? 1 : -3); return "Peki… Sana güveniyorum."; } },
    { a: "Hesap mı soruyorsun?", f: (p) => { yakin(p, -9); st("mutluluk", -2); return "Sadece sordum. Unut."; } },
  ] },
  { id: "ozledim", kim: ["sevgili"], w: 3, k: () => true, m: () => sec(["Seni özledim.", "Bu hafta sonu bir yere kaçalım mı?", "Az önce şarkımız çaldı radyoda."]), s: [
    { a: "Ben de seni", f: (p) => { yakin(p, 6); st("mutluluk", 3); return "Yarın görüşelim mi?"; } },
    { a: "Hı hı", f: (p) => { yakin(p, -5); return "Ne kadar romantiksin…"; } },
  ] },

  /* ---------- çocuklar ---------- */
  { id: "cocuk-para", kim: ["cocuk"], w: 3, k: (p) => p.yas >= 14 && p.yas <= 25, m: (p) => sec([`${ebHitap()}, biraz para atabilir misin? Arkadaşlarla çıkacağız.`, `${ebHitap()}, kitap almam lazım, kartım boş.`, `${ebHitap()}, telefonumun ekranı kırıldı…`]), s: [
    { a: () => `${tl(fx(1500))} gönderdim`, f: (p) => { para(-fx(1500)); yakin(p, 4); return `Sen dünyanın en iyi ${S.cins === "K" ? "annesisin" : "babasısın"}!`; } },
    { a: "Harçlığını idareli kullan", f: (p) => { yakin(p, -2); return "Tamam…"; } },
  ] },
  { id: "cocuk-not", kim: ["cocuk"], w: 3, k: (p) => p.yas >= 10 && p.yas <= 17, m: () => sec(["Matematikten 45 aldım… Kızmazsın değil mi?", "Öğretmen seni okula çağırıyor.", "Kimyadan sözlüye kaldırıldım, rezil oldum."]), s: [
    { a: "Önemli değil, birlikte çalışırız", f: (p) => { yakin(p, 6); p.zeka = kis((p.zeka || 50) + 2); return "Sağ ol, söz bir dahakine daha iyi olacak."; } },
    { a: "Bu ne rezalet!", f: (p) => { yakin(p, -8); return "Tamam, anladım."; } },
  ] },
  { id: "cocuk-gece", kim: ["cocuk"], w: 2, k: (p) => p.yas >= 15 && p.yas <= 18, m: () => "Bu gece arkadaşımda kalabilir miyim? Herkes kalıyor.", s: [
    { a: "Tamam ama adresi at", f: (p) => { yakin(p, 4); if (sans(0.1)) { st("mutluluk", -4); return "Aslında partideydim… Özür dilerim."; } return "Atıyorum. Teşekkürler!"; } },
    { a: "Hayır, eve gel", f: (p) => { yakin(p, -4); return "Hep böylesin!"; } },
  ] },
  { id: "cocuk-is", kim: ["cocuk"], w: 2, k: (p) => p.yas >= 22 && p.yas <= 40 && p.meslek, m: () => sec(["İşte terfi aldım! İlk sana yazmak istedim.", "Müdürümle aram bozuk, istifa etmeyi düşünüyorum.", "Yeni ev bakıyoruz, bir fikrin var mı?"]), s: [
    { a: "Seninle gurur duyuyorum", f: (p) => { yakin(p, 6); st("mutluluk", 3); return "Her şeyi sana borçluyum."; } },
    { a: "Sonra konuşalım", f: (p) => { yakin(p, -3); return "Tamam, müsait olunca ara."; } },
  ] },
  { id: "cocuk-torun", kim: ["cocuk"], w: 3, k: (p) => (p.torunSay || 0) > 0, m: () => sec(["Torununun ilk adımlarının videosunu attım!", "Bugün torunun sana resim çizdi, fotoğrafını gönderiyorum.", "Torunun seni sordu, \"dedem/anneannem ne zaman gelecek\" diyor."]).replace("dedem/anneannem", S.cins === "K" ? "anneannem" : "dedem"), s: [
    { a: "Gözlerinden öperim", f: (p) => { yakin(p, 5); st("mutluluk", 5); return "Hafta sonu getiriyoruz."; } },
  ] },
  { id: "cocuk-ziyaret", kim: ["cocuk"], w: 3, k: (p) => S.yas >= 65 && p.yas >= 25, m: () => sec(["Bu hafta sonu sana uğrayalım mı?", "İlaçlarını içiyor musun? Bugün uğrayacağım.", "Seni bizim yanımıza almayı düşünüyoruz, ne dersin?"]), s: [
    { a: "Gelin, çok özledim", f: (p) => { yakin(p, 6); st("mutluluk", 6); return "Börek de getiriyoruz."; } },
    { a: "Yorgunum, sonra", f: (p) => { yakin(p, -4); st("mutluluk", -2); return "Peki, sen bilirsin."; } },
  ] },

  /* ---------- kardeş ve arkadaş ---------- */
  { id: "kardes-dert", kim: ["kardes"], w: 2, k: (p) => p.yas >= 14 && S.yas >= 14, m: () => sec(["Annemle yine tartıştık, biraz konuşabilir miyiz?", "İşten çıkarıldım, kimseye söyleme.", "Doğum günün kutlu olsun! Bu yıl hediyeni ben seçtim."]), s: [
    { a: "Hemen arıyorum", f: (p) => { yakin(p, 7); return "İyi ki varsın."; } },
    { a: "Şimdi sırası değil", f: (p) => { yakin(p, -4); return "Peki."; } },
  ] },
  { id: "ark-cik", kim: ["arkadas"], w: 3, k: () => S.yas >= 15, m: () => sec(["Bu akşam maç var, kahveye gelsene.", "Cumartesi sinemaya gidelim mi?", "Sahilde balık ekmek yiyelim mi?", "Doğum günüme geliyorsun değil mi?"]), s: [
    { a: "Geliyorum", f: (p) => { yakin(p, 6); st("mutluluk", 3); return "Süper, görüşürüz!"; } },
    { a: "Bu sefer olmaz", f: (p) => { yakin(p, -2); return "Hep bir bahanen var."; } },
  ] },
  { id: "ark-borc", kim: ["arkadas"], w: 2, k: () => S.yas >= 20 && S.para > fx(20000), m: () => "Ay sonuna kadar biraz borç verebilir misin? Maaş yatınca ilk iş öderim.", s: [
    { a: () => `${tl(fx(8000))} gönderdim`, f: (p) => { para(-fx(8000)); yakin(p, 6); S.tel.alacak.push({ id: p.id, n: fx(8000), yas: S.yas + 1 }); return "Sana borçlandım, unutmayacağım."; } },
    { a: "Kusura bakma, olmaz", f: (p) => { yakin(p, -6); return "Anladım."; } },
  ] },
  { id: "ark-bulusma", kim: ["arkadas"], w: 1, k: () => S.yas >= 35, m: () => sec(["Liseden sınıf grubunu kurduk! 20. yıl buluşması yapıyoruz.", "Eski mahalleden herkesi topluyoruz, sen de gel."]), s: [
    { a: "Varım!", f: (p) => { yakin(p, 5); st("mutluluk", 5); return "Herkes seni soruyordu."; } },
    { a: "Gelemem", f: (p) => { return "Fotoğrafları atarız."; } },
  ] },

  /* ---------- iş ---------- */
  { id: "patron-cmt", kim: ["patron"], w: 3, k: () => S.is && !S.is.yarim && !["futbolcu", "oyuncu", "muzisyen", "ressam", "yazar", "icerik"].includes(S.is.id), m: () => sec(["Cumartesi ofise gelebilir misin? Acil bir iş çıktı.", "Yarın sabah toplantıdan önce raporu bitirebilir misin?", "Pazartesi müşteriye sunum var, hazır mısın?"]), s: [
    { a: "Hallederim", f: () => { if (S.is) S.is.perf = kis(S.is.perf + 5); st("mutluluk", -3); st("saglik", -1); return "Teşekkürler, bunu unutmayacağım."; } },
    { a: "Ailemle planım var", f: () => { if (S.is) S.is.perf = kis(S.is.perf - 4); st("mutluluk", 1); return "Anlaşıldı."; } },
  ] },
  { id: "patron-tebrik", kim: ["patron"], w: 1.5, k: () => S.is && !S.is.yarim && S.is.perf >= 70, m: () => "Bu çeyrekteki performansın yönetimin dikkatini çekti. Tebrikler.", s: [
    { a: "Teşekkür ederim", f: () => { st("mutluluk", 4); return "Böyle devam."; } },
  ] },

  /* ---------- bildirimler (cevapsız) ---------- */
  { id: "maas", kim: ["banka"], w: 3, bilgi: true, k: () => S.is && S.is.maas > 0 && !S.hapis, m: () => `Hesabınıza ${tl(Math.round(S.is.maas * S.fiyat))} maaş ödemesi yapılmıştır.` },
  { id: "kira", kim: ["banka"], w: 2, bilgi: true, k: () => !S.evde && !evSahibi() && S.yas >= 18 && !S.gurbet, m: () => `Kira ödemeniz ${tl(Math.round(GIDER.kira * sehirBul(S.sehir).k * S.fiyat))} olarak hesabınızdan çekilmiştir.` },
  { id: "kart", kim: ["banka"], w: 3, bilgi: true, k: () => S.para < 0, m: () => `Kredi kartı son ödeme tarihiniz yaklaşıyor. Dönem borcunuz ${tl(-S.para)}.` },
  { id: "dolandirici", kim: ["bilinmeyen"], w: 0.35, k: () => S.yas >= 18 && S.para > fx(5000), m: () => sec(["Tebrikler! Çekilişte 50.000 TL kazandınız. Hediyenizi almak için bağlantıya tıklayın: bit.ly/hd-kz", "Kargonuz adres eksikliği nedeniyle teslim edilemedi. Bilgilerinizi güncelleyin: kargo-takip.top", "Hesabınızda şüpheli işlem tespit edildi. Hemen doğrulayın: guvenli-giris.xyz"]), s: [
    { a: "Bağlantıya tıkla", f: () => { const n = Math.min(Math.max(S.para, 0), fx(rnd(5, 30) * 1000)); para(-n); kayit(`Telefonuna gelen sahte bir bağlantıya tıkladın; hesabından ${tl(n)} çekildi.`, "kotu"); st("mutluluk", -6); return null; } },
    { a: "Sil ve engelle", f: () => null },
  ] },
];

function telefonVar() { return S && S.yas >= 12 && !S.hapis && !S.olu; }
function telKisi(kim) {
  if (kim === "patron" || kim === "banka" || kim === "bilinmeyen") return null;
  return sec(S.kisiler.filter((p) => p.canli && p.tip === kim && p.tip !== "pet"));
}
function mesajGonder(sab, p) {
  const t = S.tel;
  const m = { id: ++t.nid, sab: sab.id, kim: p ? p.id : sab.kim[0], y: S.yas, m: typeof sab.m === "function" ? sab.m(p) : sab.m, ok: false, c: null, d: null, bitti: !!sab.bilgi };
  if (sab.s) m.sec = sab.s.map((x) => (typeof x.a === "function" ? x.a() : x.a));
  t.m.push(m);
  if (t.m.length > 300) t.m.splice(0, t.m.length - 300);
  return m;
}
function telefonYili() {
  if (!S.tel) return;
  const t = S.tel;
  // borçlar geri gelir (ya da gelmez)
  t.alacak = (t.alacak || []).filter((a) => {
    if (S.yas < a.yas) return true;
    const p = kisi(a.id);
    if (p && p.canli && sans(0.7)) { para(a.n); yakin(p, 3); kayit(`${p.ad} borcunu ödedi: ${tl(a.n)}.`, "para"); }
    else if (p) { yakin(p, -10); kayit(`${p.ad} verdiğin borcu hiç ödemedi.`, "kotu"); }
    return false;
  });
  // cevapsız kalanlar
  const kirgin = new Set();
  for (const m of t.m) {
    if (m.bitti || m.c != null || m.y >= S.yas) continue;
    m.bitti = true;
    const p = typeof m.kim === "number" ? kisi(m.kim) : null;
    if (p && p.canli && ["anne", "baba", "es", "sevgili", "cocuk", "kardes"].includes(p.tip)) { yakin(p, -4); kirgin.add(p); }
    if (m.kim === "patron" && S.is) S.is.perf = kis(S.is.perf - 2);
  }
  if (kirgin.size) kayit(`Telefondaki mesajlarına cevap vermediğin için ${[...kirgin].map((p) => p.ad).join(", ")} biraz kırıldı.`, "kotu");
  if (!telefonVar()) return;
  // yeni mesajlar
  const n = S.yas < 15 ? rnd(1, 2) : rnd(2, 4);
  const kullan = new Set();
  for (let i = 0; i < n; i++) {
    const aday = [];
    for (const sab of MESAJ_SABLON) {
      if (kullan.has(sab.id)) continue;
      for (const kim of sab.kim) {
        const p = telKisi(kim);
        if (kim !== "patron" && kim !== "banka" && kim !== "bilinmeyen" && !p) continue;
        if (safe(() => sab.k(p))) aday.push({ sab, p, w: sab.w });
      }
    }
    if (!aday.length) break;
    const x = agirlikli(aday);
    kullan.add(x.sab.id);
    mesajGonder(x.sab, x.p);
  }
}
const okunmamis = () => (S && S.tel ? S.tel.m.filter((m) => !m.ok).length : 0);
const bekleyenCevap = () => (S && S.tel ? S.tel.m.filter((m) => !m.bitti && m.c == null && m.sec).length : 0);

/* ---------- görünüm ---------- */
const TEL_AD = { patron: "İş yeri", banka: "Banka", bilinmeyen: "Bilinmeyen numara" };
function sohbetAnahtar(m) { return typeof m.kim === "number" ? "p" + m.kim : m.kim; }
function sohbetBaslik(k) {
  if (k[0] === "p") { const p = kisi(+k.slice(1)); return p ? { ad: `${p.ad} ${p.soyad}`, alt: p.canli ? iliskiAd(p) : `${iliskiAd(p)} · vefat etti`, av: `<span class="mini">${kisiAvatar(p)}</span>`, p } : { ad: "Silinmiş kişi", alt: "", av: "" }; }
  const ik = { patron: ["canta", "mavi"], banka: ["para", "altin"], bilinmeyen: ["uyari", "nar"] }[k] || ["bilgi", "gri"];
  return { ad: k === "patron" && S.is ? S.is.kurum : TEL_AD[k] || k, alt: k === "patron" ? "Yöneticin" : k === "banka" ? "Bildirim" : "Kayıtlı değil", av: simgeKutu(ik[0], ik[1], "st-i") };
}
function telefonSayfasi() {
  const gruplar = new Map();
  for (const m of S.tel.m) { const k = sohbetAnahtar(m); if (!gruplar.has(k)) gruplar.set(k, []); gruplar.get(k).push(m); }
  const sira = [...gruplar.entries()].sort((a, b) => b[1][b[1].length - 1].id - a[1][a[1].length - 1].id);
  if (!sira.length) return { b: "Mesajlar", h: `<p class="not">Henüz mesaj yok. Yıllar geçtikçe yakınların sana yazacak.</p>` };
  const h = `<div class="liste sohbetler">${sira.map(([k, ms]) => {
    const b = sohbetBaslik(k), son = ms[ms.length - 1], yeni = ms.filter((m) => !m.ok).length, bekl = ms.some((m) => !m.bitti && m.c == null && m.sec);
    return satir({ sol: b.av, ik: false, a: b.ad, d: (b.p ? iliskiAd(b.p) + ": " : "") + son.m, r: yeni ? String(yeni) : `${son.y} yaş`, cls: `sohbet${yeni ? " yeni" : ""}${bekl ? " bekliyor" : ""}`, f: () => sayfaAc(() => sohbetSayfasi(k)) });
  }).join("")}</div>`;
  return { b: "Mesajlar", h: `<p class="not">Cevapsız bıraktığın mesajlar seneye kırgınlık olarak döner.</p>` + h };
}
function sohbetSayfasi(k) {
  const ms = S.tel.m.filter((m) => sohbetAnahtar(m) === k);
  ms.forEach((m) => (m.ok = true));
  const b = sohbetBaslik(k);
  let h = `<div class="sohbet-bas">${b.av}<div><b>${esc(b.ad)}</b><small>${esc(b.alt)}</small></div></div><div class="balonlar">`;
  let sonY = null;
  for (const m of ms) {
    if (m.y !== sonY) { h += `<div class="tarih-ayr"><span>${m.y} yaş · ${S.dogum + m.y}</span></div>`; sonY = m.y; }
    h += `<div class="balon gelen">${esc(m.m)}</div>`;
    if (m.c != null && m.sec) h += `<div class="balon giden">${esc(m.sec[m.c])}</div>`;
    if (m.d) h += `<div class="balon gelen">${esc(m.d)}</div>`;
    if (m.c == null && m.sec && m.bitti) h += `<div class="balon-not">Cevap vermedin</div>`;
  }
  h += "</div>";
  const acik = ms.filter((m) => !m.bitti && m.c == null && m.sec);
  if (acik.length && !S.olu) {
    const m = acik[0];
    h += `<div class="cevaplar">${m.sec.map((a, i) => `<button class="cevap" data-a="${act(() => cevapla(m, i))}">${esc(a)}</button>`).join("")}</div>`;
  }
  kaydet();
  ciz();
  return { b: "Sohbet", h, bagla: (el) => { const g = el.querySelector(".gov"); if (g) g.scrollTop = g.scrollHeight; } };
}
function cevapla(m, i) {
  const sab = MESAJ_SABLON.find((x) => x.id === m.sab);
  if (!sab || m.bitti || m.c != null) return;
  const p = typeof m.kim === "number" ? kisi(m.kim) : null;
  const once = anlik(), yakOnce = p ? p.yakinlik : null;
  m.c = i;
  let d = null;
  try { d = sab.s[i].f(p); } catch (e) { d = null; }
  m.d = d || null; m.bitti = true;
  const fark = [];
  if (p && p.yakinlik !== yakOnce) fark.push(`Yakınlık ${p.yakinlik > yakOnce ? "+" : "−"}${Math.abs(p.yakinlik - yakOnce)}`);
  for (const k2 of Object.keys(STATAD)) { const df = S.st[k2] - once[k2]; if (df) fark.push(`${STATAD[k2]} ${df > 0 ? "+" : "−"}${Math.abs(df)}`); }
  if (S.para !== once.para) fark.push(`${S.para > once.para ? "+" : "−"}${tl(Math.abs(S.para - once.para))}`);
  if (fark.length) tost(fark.join(" · "), "sade");
  olumKontrol(); rozetKontrol(); hedefKontrol();
  kaydet(); ciz(); sayfaYenile();
}
function telRozet() {
  const b = $("telBtn");
  if (!b) return;
  const n = S && !S.olu ? okunmamis() : 0;
  b.hidden = !S || S.yas < 12;
  const r = b.querySelector(".sayi");
  r.textContent = n > 9 ? "9+" : n;
  r.hidden = !n;
}
