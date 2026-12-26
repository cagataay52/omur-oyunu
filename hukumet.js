"use strict";
/* Ülkeyi yönetmek: başbakan ve cumhurbaşkanı için yönetim masası. Bütçeyi böl, kabineyi kur, yasaları meclise gönder;
   halkın tepkisi gazetede ve ankette görünür. S.siyaset.yn = { y0, pay, hz, vergi, kasa, g, bak, aday, ak, it, yasa, hab, ank }
   Partiler, gazeteler ve kişiler kurgudur. Çıkan yasalar ulke().yasa içinde kalır ve görevden sonra da işler. */

/* ad, bakanlık, renk, simge, olağan pay, iyi haber, alt satır, kötü haber, alt satır */
const YN_IS = {
  saglik: ["Sağlık", "Sağlık", "saglik", 22, "Hastanelerde sıra kısaldı", "Randevu bekleme süresi haftadan güne indi.", "Randevu bulan ekran görüntüsü alıyor", "Hastanelerde en erken muayene üç ay sonraya."],
  egitim: ["Eğitim", "Eğitim", "kitap", 22, "Sınıflar yenilendi, mevcut azaldı", "Köy okullarına da kütüphane kuruldu.", "Bir sınıfta elli dört öğrenci", "Öğretmenler tebeşiri evden getiriyor."],
  ulasim: ["Ulaşım", "Ulaştırma", "araba", 14, "Yeni tren hattı ilk seferini yaptı", "Yolculuk yarıya indi, simit hâlâ aynı istasyonda.", "Yoldaki çukur muhtarlığa aday", "Sürücüler çukurlara isim vermeye başladı."],
  guven: ["Güvenlik", "İçişleri", "kalkan", 14, "Sokaklar akşam da kalabalık", "Suç oranı son on yılın en düşüğünde.", "Mahalleler ışıksız kaldı", "Karakola giden, sırada bekleyenle tanışıyor."],
  tarim: ["Tarım", "Tarım", "agac", 10, "Tarlada bereket, pazarda ucuzluk", "Domatesin fiyatı bu kez güldürdü.", "Çiftçi traktörünü satışa çıkardı", "Mazot domatesten pahalı."],
  sosyal: ["Sosyal destek", "Aile", "kalp", 18, "Destek ödemeleri kapıya geldi", "Yalnız yaşayan yaşlılara haftalık ziyaret başladı.", "Kışlık yardımlar yazın dağıtıldı", "Kömür haziranda geldi."],
};
const YN_RENK = { saglik: "#338ced", egitim: "#e76624", ulasim: "#00a888", guven: "#d28e05", tarim: "#0aac23", sosyal: "#e24d8b" };
/* ad, hizmet ağırlıkları, nüfus ağırlığı, vergi duyarlılığı, memnun sözü, kızgın sözü */
const YN_GRUP = {
  calisan: ["Çalışanlar", { saglik: 0.3, ulasim: 0.3, sosyal: 0.25, guven: 0.15 }, 1.3, 7, ["Bu yıl ayın sonunu ay sonunda gördüm.", "Otobüste oturacak yer buldum, inanamadım.", "İlk kez maaşım benden önce bitmedi."], ["Maaş geldi, üç dakika oturdu, kalktı.", "Zam gelmiş. Bana değil, ekmeğe.", "Bayramda memlekete değil hesaba baktık."]],
  emekli: ["Emekliler", { saglik: 0.55, sosyal: 0.45 }, 1, 2, ["Torunlara harçlık verdim, bana da kaldı.", "Doktor bu sefer yüzüme baktı.", "Kahvede ilk kez çayları ben ısmarladım."], ["Emekli maaşıyla ancak emekli olunur.", "Eczaneye giriyorum, tansiyonum çıkıyor.", "Pazarın kapanış saatini ezberledim."]],
  genc: ["Gençler", { egitim: 0.65, ulasim: 0.2, sosyal: 0.15 }, 1, 3, ["Bavulu dolaptan çıkarmıştım, geri koydum.", "Bursum yattı, konser bileti aldım.", "Okulun interneti çalışıyor. Ekran görüntüsü var."], ["İki diplomam var, ikisi de duvarda.", "Yurtta yer yok, otogarda tanıdık var.", "Özgeçmişim iyi, geleceğim meçhul."]],
  esnaf: ["Esnaf", { guven: 0.4, ulasim: 0.35, tarim: 0.25 }, 0.7, 9, ["Veresiye defteri bu ay kapandı.", "Kepenk erkenden açılıyor, geç kapanıyor.", "Siftahı saat dokuzda yaptık."], ["Müşteriden çok sinek giriyor.", "Kiracı ben, dükkân sahibi ben, müşteri yok.", "Kepengi açmanın bile masrafı var."]],
  ciftci: ["Çiftçiler", { tarim: 0.75, ulasim: 0.25 }, 0.7, 2, ["Mahsul para etti, traktöre korna taktım.", "Bu yıl tarla da güldü biz de.", "Mazotu düşünmeden tarlaya indim."], ["Soğan tarlada kaldı, borç eve geldi.", "Traktör haczedilmedi, çalışmıyor çünkü.", "Yağmur yağdı, fiyat yağmadı."]],
  aile: ["Aileler", { egitim: 0.4, saglik: 0.35, guven: 0.25 }, 1.2, 5, ["Çocuk parkta oynadı, ben çay içtim.", "Okul listesi bu yıl tek sayfaydı.", "Çocuk okuldan şarkı söyleyerek döndü."], ["Beslenme çantası maaş çantasından ağır.", "Okul alışverişinde sepeti yarıda bıraktık.", "Akşam olunca çocukları balkondan çağırıyorum."]],
};
const YN_VERGI = [["Düşük", "Halk sevinir, hazine zorlanır", -8], ["Olağan", "Herkes aynı oranda şikâyetçi", 0], ["Yüksek", "Hazine dolar, en çok esnaf kızar", 8]];
const YN_MAK = { ...Object.fromEntries(Object.entries(YN_IS).map(([k, x]) => [k, x[1]])), maliye: "Maliye" };
/* ad, açıklama */
const YN_HUY = { calis: ["Çalışkan", "En son sönen ışık onun odasında"], kamera: ["Kamera meraklısı", "Kurdele makasını yanında taşıyor"], dobra: ["Dobra", "Mikrofon görünce kendini tutamıyor"], hirsli: ["Gözü yüksekte", "Senin koltuğuna biraz uzun bakıyor"], durust: ["Dürüst", "Makam aracıyla markete gitmiyor"], sessiz: ["Sessiz", "Toplantıda tek cümle kurar, o da doğrudur"], tutum: ["Tutumlu", "Bakanlığın ışıklarını kendi kapatıyor"], cevre: ["Çevresi geniş", "Rehberinde çok müteahhit var"] };
const YN_GEC = { saglik: ["Otuz yıllık başhekim", "Mahalle hastanesinin eski müdürü"], egitim: ["Köy okulundan rektörlüğe", "Emekli lise müdürü"], ulasim: ["Üç köprünün baş mühendisi", "Eski otobüs firması sahibi"], guven: ["Eski vali", "Emekli emniyet müdürü"], tarim: ["Ziraat profesörü", "Dört dönem ziraat odası başkanı"], sosyal: ["Kırk yıllık sosyal hizmet uzmanı", "Vakıf başkanı"], maliye: ["Merkez bankasından geliyor", "Eski banka müdürü"] };
/* id: [ad, açıklama, gruplar, hazine (yıllık), muhalefet desteği, manşet, karşı manşet, kendi hayatına etkisi] */
const YN_YASA = {
  yemek: ["Okullarda ücretsiz öğle yemeği", "Her öğrenciye her gün sıcak yemek", { aile: 10, genc: 6, ciftci: 4 }, -6, 0.6, "Zil çaldı, çorba hazır", "Çorba güzel, parası kimden?", "Okula giden çocuklarının masrafı azalır"],
  dortgun: ["Haftada dört iş günü", "Aynı maaş, bir gün daha az mesai", { calisan: 14, genc: 5, esnaf: -10 }, -3, 0.3, "Cuma artık cumartesi", "İşler perşembeye yetişmiyor", "Çalıştığın yıllarda stresin azalır"],
  donusum: ["Deprem dönüşüm yasası", "Riskli binalar devlet desteğiyle yenilenir", { aile: 8, emekli: 4, esnaf: 2 }, -9, 0.7, "Eski binalar yıkılıyor, yenisi sağlam", "Taşınma kuyruğu uzadı", "Kendi evlerin de güçlendirilir"],
  ikramiye: ["Emekliye bayram ikramiyesi", "Yılda iki kez ek ödeme", { emekli: 15, calisan: -2 }, -7, 0.5, "Torunlar bayramı iple çekiyor", "Hazine bayram etmiyor", "Emekli olunca sana da yatar"],
  yas: ["Emeklilik yaşını iki yıl yükselt", "Hazine rahatlar, çalışanlar kızar", { calisan: -14, genc: -5, emekli: -2 }, 10, 0.08, "Hazineye uzun nefes", "Emeklilik bir bahar daha uzakta", ""],
  otobus: ["Şehir içi otobüs ücretsiz", "Kartını evde unutabilirsin", { genc: 9, calisan: 8, emekli: 4 }, -8, 0.45, "Bin, otur, in", "Otobüs bedava, yer yok", "Aylık giderin biraz düşer"],
  kira: ["Kira artışına sınır", "Yıllık zam en fazla yüzde yirmi beş", { calisan: 8, genc: 7, aile: 4, esnaf: -5 }, 0, 0.4, "Kiracı derin nefes aldı", "Ev sahipleri apartman toplantısında", "Kiradaysan kiran azalır"],
  mazot: ["Çiftçiye yarı fiyat mazot", "Ekim zamanı tarlaya destek", { ciftci: 16, esnaf: 2 }, -6, 0.5, "Traktörler bayram etti", "Şehirde depo hâlâ aynı fiyat", ""],
  girisim: ["Genç girişimciye üç yıl vergi yok", "İlk şirketini kuran vergi ödemez", { genc: 9, esnaf: 5 }, -4, 0.5, "Garajlarda yer kalmadı", "Her apartmanda üç kurucu ortak", ""],
  pazar: ["Pazar günü marketler kapalı", "Mahalle bakkalına bir gün nefes", { esnaf: 11, calisan: 4, aile: -7 }, 0, 0.3, "Bakkalın günü geldi", "Pazar günü süt bulana aşk olsun", ""],
  ekmek: ["Ekmeğe sabit fiyat", "Bir yıl boyunca aynı etiket", { emekli: 6, calisan: 5, ciftci: -5, esnaf: -4 }, -3, 0.5, "Ekmek yerinde duruyor", "Ekmek aynı, gramajı küçük", ""],
  pati: ["Her ilçeye hayvan bakımevi", "Sokaktaki dostlara veteriner ve yuva", { genc: 6, aile: 5 }, -2, 0.65, "Patiler mecliste oy birliği aradı", "Kediler yasayı umursamadı", ""],
  ucak: ["Yangın uçağı filosu", "Ormanlar için on iki yeni uçak", { ciftci: 6, aile: 4, emekli: 3 }, -5, 0.75, "Gökyüzünde kırmızı kanatlar", "Uçak var, pilot aranıyor", ""],
  poset: ["Tek kullanımlık plastiğe yasak", "Poşet gider, file geri gelir", { genc: 7, esnaf: -6, aile: -1 }, 1, 0.4, "File çantalar geri döndü", "Evdeki poşet dolu poşetler değerlendi", ""],
  bahis: ["Şans oyunu reklamlarına yasak", "Maç aralarında artık reklam yok", { aile: 8, emekli: 2, esnaf: -2 }, -2, 0.5, "Ekranlar temizlendi", "Maç arası sessizliği başladı", ""],
  luks: ["Lüks tüketime ek vergi", "Yat, jet ve pırlanta biraz daha pahalı", { calisan: 5, emekli: 3, esnaf: -4 }, 7, 0.3, "Vergi bu kez limana demirledi", "Yat sahipleri dalgalı", "Kendi lüks eşyalarından da vergi ödersin"],
  borc: ["Vergi borcu affı", "Eski borçların faizi silinir", { esnaf: 12, calisan: -5 }, -5, 0.35, "Esnaf defteri temiz açtı", "Zamanında ödeyen kendine kızdı", ""],
  vekil: ["Milletvekili maaşını yarıya indir", "Kendi vekillerin de istemiyor", { calisan: 8, genc: 8, emekli: 7 }, 1, 0.05, "Vekiller artık öğle yemeğini evden getiriyor", "Meclis lokantasında derin sessizlik", ""],
  net: ["Köylere hızlı internet", "Yayladan görüntülü görüşme", { ciftci: 8, genc: 5 }, -4, 0.6, "Yayladan canlı yayın", "Keçiler kabloyu beğendi", ""],
  sahne: ["Her ilçeye bir tiyatro", "Perde açılsın, bilet ucuz olsun", { genc: 6, aile: 4 }, -3, 0.5, "Perde her yerde açılıyor", "Salon var, ısıtma yok", ""],
  ceza: ["Trafik cezaları iki katına", "Hız yapan iki kez düşünsün", { aile: 5, esnaf: -5, calisan: -4 }, 5, 0.35, "Yollar yavaşladı", "Radar, ülkenin en çok kazananı", ""],
  izin: ["Doğum izni bir yıl", "Babaya da üç ay izin", { aile: 11, calisan: 7, esnaf: -6 }, -4, 0.5, "Babalar bez değiştirmeyi öğreniyor", "İş yerleri beşik arıyor", ""],
  mesaj: ["Mesai sonrası mesaj yasağı", "Patron yazarsa ceza ona", { calisan: 11, genc: 4, esnaf: -5 }, 0, 0.4, "Akşam telefonlar sustu", "Patronlar sabahı zor etti", "Çalıştığın yıllarda stresin azalır"],
};

/* ---------- Durum ---------- */
const ynVar = (s = S) => !!(s && s.siyaset && s.siyaset.m >= 7 && !s.hapis);
const ynYasa = (id) => { const u = S.ulke; return !!(u && u.yasa && u.yasa[id]); };
function ynHaz() {
  if (!ynVar()) return null; const sy = S.siyaset;
  if (!sy.yn) {
    const g = {}, hz = {}; for (const k in YN_GRUP) g[k] = Math.round(kis(sy.pop * 0.6 + 22 + rnd(-8, 8), 25, 85)); for (const k in YN_IS) hz[k] = rnd(38, 56);
    sy.yn = { y0: gYil(), m0: sy.m, pay: Object.fromEntries(Object.entries(YN_IS).map(([k, x]) => [k, x[3]])), hz, vergi: 1, kasa: rnd(-12, 6), g, bak: {}, aday: {}, yasa: [], hab: [], ank: [[gYil(), Math.round(sy.pop)]], no: 0 };
    ynKoltuk(sy.yn);
    ynHaber("kabine", sy.m === 8 ? "Köşkte yeni dönem" : "Ülkenin yeni başbakanı", `${S.ad} ${S.soyad} ilk günü ayakta geçirdi: çay içmeye vakit olmadı.`, "iyi", "Bakalım kabineye kim girecek?", null, 1);
  }
  return sy.yn;
}
function ynKoltuk(h) {
  const sy = S.siyaset; h.ak = Math.round(kis(205 + sy.pop * 1.35 + rnd(-18, 18), 225, 355)); h.it = 0; h.ort = null;
  if (h.ak < 301 || sy.ittifak) { h.ort = sy.ittifak || tohum(S.ad + gYil() + "ort").sec(PARTILER.filter((p) => p !== sy.parti)); h.it = Math.max(rnd(18, 45), 303 + rnd(0, 16) - h.ak); }
  const D = PARTILER.filter((p) => p !== sy.parti && p !== h.ort), k = 600 - h.ak - h.it, w = D.map(() => rnd(5, 12)), t = w.reduce((a, b) => a + b, 0); let kal = k;
  h.mu = D.map((p, i) => { const n = i === D.length - 1 ? kal : Math.round(k * w[i] / t); kal -= n; return [p, n]; }).sort((a, b) => b[1] - a[1]);
}
function ynHaber(r, b, a, t, k, dG, sessiz) {
  const h = S.siyaset.yn; h.no++; h.hab.unshift({ i: h.no, y: gYil(), r, b, a, t, k: k || "", d: dG || null }); if (h.hab.length > 14) h.hab.length = 14;
  if (dG) ynG(dG);
  if (!sessiz) { const u = ulke(); u.tarih.push({ yil: gYil(), m: `${b}. ${a}`, tur: t === "iyi" || t === "kotu" ? t : undefined }); if (u.tarih.length > 80) u.tarih.shift(); }
}
function ynG(d) { const g = S.siyaset.yn.g; for (const k in d) if (g[k] != null) g[k] = kis(g[k] + d[k], 2, 98); }
const ynHep = (n) => Object.fromEntries(Object.keys(YN_GRUP).map((k) => [k, n]));
function ynOrt(g = S.siyaset.yn.g) { let a = 0, b = 0; for (const k in YN_GRUP) { a += g[k] * YN_GRUP[k][2]; b += YN_GRUP[k][2]; } return a / b; }
const ynTop = (p) => Object.values(p).reduce((a, b) => a + b, 0);
/* yıllık denge: gelir eksi gider, puan olarak (bir puan 25 milyar) */
function ynDenge(pay = S.siyaset.yn.pay, vergi = S.siyaset.yn.vergi) {
  const h = S.siyaset.yn, b = h.bak.maliye, d = ulke().durum;
  return Math.round(100 + YN_VERGI[vergi][2] + (d === "kriz" ? -10 : d === "buyume" ? 7 : 0) + ((b ? b.yet : 42) - 50) * 0.12 + h.yasa.reduce((a, y) => a + YN_YASA[y.id][3], 0) * 0.4 - ynTop(pay));
}
const ynPara = (n) => kisaTL(Math.round(fx(25e9) * n)).replace(/ mr$/, " milyar");
const ynHazine = (n) => (n >= 1 ? `${ynPara(n)} fazla` : n <= -1 ? `${ynPara(-n)} borç` : "Denk");

/* ---------- Yıl sonu ---------- */
function ynHedef(k, h) {
  const b = h.bak[k], ust = ynTop(h.pay) > 0 ? h.pay[k] / YN_IS[k][3] - 1 : -1;
  return kis(48 + ust * 62 + ((b ? b.yet : 40) - 50) * 0.42, 4, 97);
}
function ynYil() {
  const sy = S.siyaset, h = ynHaz(), once = { ...h.hz }, d = ulke().durum; let en = null;
  h.kasa = kis(h.kasa + ynDenge(), -100, 100);
  for (const k in YN_IS) { h.hz[k] = kis(h.hz[k] + (ynHedef(k, h) - h.hz[k]) * 0.55 + rnd(-3, 3), 3, 97); const f = h.hz[k] - once[k]; if (!en || Math.abs(f) > Math.abs(en[1])) en = [k, f]; }
  for (const k in YN_GRUP) {
    const G = YN_GRUP[k]; let T = 4; for (const x in G[1]) T += h.hz[x] * G[1][x];
    T += (1 - h.vergi) * G[3] + kis(h.yasa.reduce((a, y) => a + (YN_YASA[y.id][2][k] || 0), 0) * 0.3, -18, 18) + (d === "kriz" ? -9 : d === "buyume" ? 6 : 0) - (h.kasa < -40 ? 7 : 0);
    h.g[k] = kis(h.g[k] + (T - h.g[k]) * 0.5, 3, 97);
  }
  for (const k in h.bak) { const b = h.bak[k]; if (!b) continue; b.yil++; b.yas++; b.yet = kis(b.yet + (b.huy === "calis" ? rnd(1, 3) : rnd(-1, 2)), 10, 96); b.sad = kis(b.sad + rnd(-5, 4) + (sy.pop >= 60 ? 2 : sy.pop < 35 ? -5 : 0) - (b.huy === "hirsli" ? 3 : 0), 0, 100); if (b.huy === "tutum") h.kasa = kis(h.kasa + 1, -100, 100); }
  sy.pop = kis(sy.pop + (ynOrt() - sy.pop) * 0.42);
  h.ank.push([gYil(), Math.round(sy.pop)]); if (h.ank.length > 12) h.ank.shift(); h.aday = {};
  const x = YN_IS[en[0]], iyi = en[1] >= 0 && h.hz[en[0]] >= 45;
  if (Math.abs(en[1]) >= 4) { const m = iyi ? [x[4], x[5]] : [x[6], x[7]]; ynHaber(en[0], m[0], m[1], iyi ? "iyi" : "kotu", iyi ? "Bir de bizim sokağa bakın" : "Yıllardır yazıyoruz", null, 1); gundemYaz(`${m[0]}.`, iyi ? "iyi" : "kotu"); }
  const u = ulke();
  if (h.kasa <= -45 && u.durum === "normal" && sans(0.3)) { krizBasla(); ynHaber("para", "Borç kapıya dayandı", "Hazine ödemeleri erteleyince piyasalar bir gecede karıştı.", "kotu", "Söylemiştik", ynHep(-6), 1); }
  else if (h.kasa >= 35 && u.durum === "normal" && sans(0.16)) { u.durum = "buyume"; u.kalan = rnd(2, 3); gundemYaz("Dolu hazine yatırımcıyı çekti; ekonomi büyüyor.", "iyi", true); ynHaber("para", "Fabrikaların ışıkları gece de yanıyor", "Dolu hazine yatırımcıyı çekti.", "iyi", "Büyüme güzel, pay bize ne zaman?", ynHep(3), 1); }
}
function ynBitir(h) {
  const n = h.yasa.length, y = Math.max(1, gYil() - h.y0), p = h.ank.reduce((a, x) => a + x[1], 0) / h.ank.length;
  const s = p >= 66 ? "Sokakta hâlâ adını söyleyip el sallıyorlar." : p >= 46 ? "Seni sevenler de var, sevmeyenler de. Ama herkes hatırlıyor." : "Bir süre pazara şapka ve gözlükle gideceksin.";
  S.ynGec = { yil: y, pop: Math.round(p), kasa: Math.round(h.kasa), yasa: n + (S.ynGec ? S.ynGec.yasa : 0) }; if (h.kasa >= 30) rozetVer("denkbutce");
  dlgEkle({ b: "Görev karnen", m: `${y} yıl ülkeyi yönettin ve ${n ? `${n} yasa çıkardın` : "hiç yasa çıkarmadın"}. Hazineyi ${h.kasa >= 1 ? `${ynPara(h.kasa)} fazlayla` : h.kasa <= -1 ? `${ynPara(-h.kasa)} borçla` : "denk"} bıraktın. Ortalama halk desteğin %${Math.round(p)}. ${s}` });
}
const _siyasetYilYn = siyasetYili;
siyasetYili = function () {
  const h = ynVar() ? ynHaz() : null, m0 = h && S.siyaset.m; if (h) ynYil();
  _siyasetYilYn();
  if (h && !(S.siyaset && S.siyaset.m >= 7)) { if (S.siyaset) delete S.siyaset.yn; return ynBitir(h); }
  if (h) { if (genelSecimYili(S.dogum + S.yas - 1) || S.siyaset.m !== m0) ynKoltuk(h); return; }
  if (ynVar()) { ynHaz(); sor({ b: "Ülke artık senin masanda", m: "Bütçe bölünecek, kabine kurulacak, yasalar sırada. Halk ilk yılını yakından izliyor.", s: [{ a: "Yönetim masasına geç", ana: true, direkt: true, f: () => { ynSek = "kabine"; sayfaAc(yonetimSayfasi, true); } }, { a: "Önce bir çay", direkt: true, f: () => {} }] }); }
};
/* yasalar kendi hayatına da dokunur */
giderKanca(() => {
  const u = S.ulke; if (!u || !u.yasa || S.yas < 18 || S.gurbet) return 0; let n = 0;
  if (u.yasa.otobus) n -= 6000; if (u.yasa.yemek) n -= canli("cocuk").filter((c) => c.yas >= 6 && c.yas < 18).length * 6000;
  if (u.yasa.kira && !S.evde && !S.hapis && !evSahibi() && !(S.okul && S.okul.tur === "uni")) n -= Math.round(kiraTutar() * 12 * 0.12);
  if (u.yasa.luks) n += Math.round(S.varlik.filter((v) => v.tip === "luks").reduce((a, v) => a + v.deger, 0) * 0.02);
  return n;
}, "diger", "Yeni yasaların etkisi");
gelirKanca((f) => { if (!ynYasa("ikramiye") || !S.emekli) return null; const n = Math.round(24000 * f); return { n, not: `Bayram ikramiyen: ${tl(n)}.` }; }, "Bayram ikramiyesi");
YIL_KANCA.push(() => { if (S.ruh && S.is && !S.is.yarim) S.ruh.stres = kis(S.ruh.stres - (ynYasa("dortgun") ? 4 : 0) - (ynYasa("mesaj") ? 3 : 0)); });

/* ---------- Çizimler ---------- */
/* gazete fotoğrafı: iki renkli, mürekkep havasında */
function ynRes(r) {
  const I = "#33312d", O = "#8f897b", A = "#cfc8b6", K = "#e6e0d0", adam = (x, y, c = I, n = 1) => `<g transform="translate(${x} ${y}) scale(${n})" fill="${c}"><circle cy="-27" r="6"/><path d="M-8 0v-14q0-6 8-6t8 6V0z"/></g>`, bina = (x, w, y, c) => `<path d="M${x} 120V${y}h${w}v${120 - y}z" fill="${c}"/>`;
  const S1 = {
    saglik: () => `${bina(40, 150, 30, O)}<path d="M96 38h38v34H96z" fill="${K}"/><path d="M110 43h10v24h-10zM103 50h24v10h-24z" fill="${I}"/><path d="M98 88h34v32H98z" fill="${I}"/>${[52, 74, 142, 164].map((x) => `<path d="M${x} 44h14v14h-14zM${x} 74h14v14h-14z" fill="${K}"/>`).join("")}${[206, 226, 247, 268, 290].map((x, i) => adam(x, 119, i % 2 ? O : I)).join("")}`,
    egitim: () => `<path d="M60 120V56l70-30 70 30v64z" fill="${O}"/><circle cx="130" cy="52" r="10" fill="${K}"/><path d="M130 46v6l4 3" stroke="${I}" stroke-width="2" fill="none"/><path d="M118 82h24v38h-24z" fill="${I}"/>${[72, 94, 152, 174].map((x) => `<path d="M${x} 74h15v18H${x}z" fill="${K}"/>`).join("")}<path d="M130 26V6h24l-6 6 6 6h-22" fill="${I}"/>${[222, 240, 259, 280].map((x, i) => adam(x, 119, i % 2 ? O : I, 0.8)).join("")}`,
    ulasim: () => `<path d="M0 104h320v16H0z" fill="${O}"/><path d="M0 100h320" stroke="${I}" stroke-width="4"/><path d="M36 94V58q0-14 14-14h196q34 0 52 50z" fill="${I}"/><path d="M52 56h28v18H52zM88 56h28v18H88zM124 56h28v18h-28zM160 56h28v18h-28zM196 56h28v18h-28zM234 56h18q12 0 22 18h-40z" fill="${K}"/><path d="M36 84h258" stroke="${A}" stroke-width="3"/>`,
    guven: () => `${bina(0, 60, 40, O)}${bina(66, 50, 58, A)}${bina(240, 80, 34, O)}<path d="M150 120V30q0-10 14-10h8" stroke="${I}" stroke-width="5" fill="none"/><path d="M164 22h22l22 90h-66z" fill="${K}" opacity=".7"/><path d="M196 104v-14l10-3 9-13h34l12 13 14 4v13z" fill="${I}"/><path d="M219 78h12v9h-19zM235 78h12l8 9h-20z" fill="${K}"/><circle cx="212" cy="105" r="8" fill="${I}" stroke="${K}" stroke-width="3"/><circle cx="260" cy="105" r="8" fill="${I}" stroke="${K}" stroke-width="3"/><path d="M228 70h12v5h-12z" fill="${O}"/>`,
    tarim: () => `<circle cx="258" cy="34" r="17" fill="${K}"/><path d="M0 74q80-26 170-6t150-8v60H0z" fill="${O}"/>${[0, 1, 2, 3].map((i) => `<path d="M0 ${86 + i * 10}q80-${16 - i * 3} 170-3t150-6" stroke="${A}" stroke-width="2.5" fill="none"/>`).join("")}<path d="M96 88V62h26l6-24h34v32h30v18z" fill="${I}"/><path d="M134 44h20v22h-24z" fill="${K}"/><path d="M178 70V48" stroke="${I}" stroke-width="5"/><circle cx="118" cy="92" r="21" fill="${I}" stroke="${K}" stroke-width="5"/><circle cx="184" cy="98" r="13" fill="${I}" stroke="${K}" stroke-width="4"/>`,
    sosyal: () => `<path d="M0 98h320v22H0z" fill="${O}"/><path d="M50 98V46l42-28 42 28v52z" fill="${A}"/><path d="M80 98V66h24v32z" fill="${I}"/><path d="M178 82h92M178 68h92M188 98V60M260 98V60" stroke="${I}" stroke-width="6"/>${adam(208, 84)}${adam(238, 84, O)}<path d="M223 34c-9-15-26 0 0 15 26-15 9-30 0-15z" fill="${I}"/>`,
    para: () => `${[[60, 4], [104, 6], [148, 3], [192, 7], [236, 9]].map(([x, n]) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${108 - i * 9}" rx="19" ry="6.5" fill="${i % 2 ? O : A}" stroke="${I}" stroke-width="2"/>`).join("")).join("")}<path d="M44 56l46-18 44 26 46-30 62-22" stroke="${I}" stroke-width="4" fill="none"/>`,
    meclis: () => `<path d="M0 108h320v12H0z" fill="${O}"/><path d="M110 50q50-54 100 0z" fill="${O}"/><path d="M160 22V8" stroke="${I}" stroke-width="3"/><path d="M60 50h200v10H60z" fill="${I}"/>${[70, 96, 122, 148, 174, 200, 226].map((x) => `<path d="M${x} 60h13v44h-13z" fill="${A}"/>`).join("")}<path d="M50 102h220v8H50z" fill="${I}"/>${[20, 38, 286, 304].map((x, i) => adam(x, 119, i % 2 ? O : I, 0.8)).join("")}`,
    kabine: () => `<path d="M0 0h320v120H0z" fill="${A}"/><path d="M24 14h84v106H24zM212 14h84v106h-84z" fill="${K}"/>${albIc(avatar(S.gor, S.yas, S.cins, { bg: false, kirp: false, mutluluk: 80 }), 102, 4, 116, 116)}<path d="M92 104h136v16H92z" fill="${I}"/>${[138, 160, 182].map((x) => `<path d="M${x} 106V92" stroke="${I}" stroke-width="3"/><circle cx="${x}" cy="90" r="5" fill="${I}"/>`).join("")}`,
    halk: () => `${bina(0, 70, 26, A)}${bina(76, 60, 42, K)}${bina(190, 60, 34, K)}${bina(256, 64, 20, A)}${[["Söz", 60, 20], ["Pahalı", 142, 12], ["Buradayız", 232, 24]].map(([t, x, y]) => `<path d="M${x} ${y + 20}v62" stroke="${I}" stroke-width="3"/><path d="M${x - 34} ${y}h68v24h-68z" fill="#fbf7ea" stroke="${I}" stroke-width="2"/><text x="${x}" y="${y + 17}" text-anchor="middle" font-size="13" font-weight="800" fill="${I}">${t}</text>`).join("")}${Array.from({ length: 19 }, (_, i) => adam(8 + i * 17, 100 + (i % 2) * 6, i % 2 ? I : O, 0.95)).join("")}${Array.from({ length: 14 }, (_, i) => adam(16 + i * 23, 124, I, 1.15)).join("")}`,
  };
  return `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h320v120H0z" fill="${K}"/><path d="M0 0h320v70H0z" fill="${A}" opacity=".45"/>${(S1[r] || S1.halk)()}</svg>`;
}
/* kabine fotoğrafı: arkada beş, önde sen ve iki bakan */
function kabineCiz(h) {
  const sil = (x, y, w) => `<g fill="#8d6f4d" opacity=".55" transform="translate(${x} ${y}) scale(${w / 100})"><circle cx="50" cy="36" r="17"/><path d="M14 100V84q0-24 36-24t36 24v16z"/></g>`;
  const bak = (k, x, y, w) => { const b = h.bak[k]; return b ? albIc(avatar(b.gor, b.yas, b.cins, { bg: false, kirp: false, kiyafet: "takim", mutluluk: b.sad }), x, y, w, w) : sil(x, y, w); };
  const lv = (x, t, on) => `<g transform="translate(${x} 158)"><path d="M-33 0h66l5 17h-76z" fill="${on ? "#f4e7c6" : "#d9c49a"}"/><text y="12.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a2508">${t}</text></g>`;
  return `<svg viewBox="0 0 360 200" role="img" aria-label="Kabine toplantısı"><path d="M0 0h360v200H0z" fill="#b98d5e"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 60 + 4} 8h52v92h-52z" fill="none" stroke="#a67b4d" stroke-width="3"/>`).join("")}<path d="M146 6h68v44h-68z" fill="#cfe6f2"/><path d="M146 34q18-12 34-3t34-5v24h-68z" fill="#7fae83"/><path d="M146 6h68v44h-68zM180 6v44" fill="none" stroke="#6b4522" stroke-width="4"/><path d="M18 14h6v100h-6zM336 14h6v100h-6z" fill="#6b4522"/><path d="M24 18q22 6 20 34t-20 30z" fill="#b3282d"/><path d="M336 18q-22 6-20 34t20 30z" fill="#b3282d"/>
    ${["saglik", "egitim", "maliye", "ulasim", "tarim"].map((k, i) => bak(k, 14 + i * 66, 22, 68)).join("")}
    ${bak("guven", 40, 62, 86)}${bak("sosyal", 234, 62, 86)}${albIc(avatar(S.gor, S.yas, S.cins, { bg: false, kirp: false, kiyafet: "takim", mutluluk: S.siyaset.pop }), 128, 46, 104, 104)}
    <path d="M0 150q180-22 360 0v50H0z" fill="#6b4522"/><path d="M0 150q180-22 360 0v8q-180-22-360 0z" fill="#83582e"/>${lv(83, "İçişleri", h.bak.guven)}${lv(277, "Aile", h.bak.sosyal)}<g transform="translate(180 154)"><path d="M-40 0h80l6 20h-92z" fill="#f4e7c6"/><text y="14.5" text-anchor="middle" font-size="12" font-weight="800" fill="#3a2508">${S.siyaset.m === 8 ? "Cumhurbaşkanı" : "Başbakan"}</text></g>${[136, 224].map((x) => `<path d="M${x - 5} 176h10l-1.5 13h-7z" fill="#cfe6f2" opacity=".9"/>`).join("")}</svg>`;
}
/* yarım daire: 120 nokta, her biri beş sandalye. D = [[renk, sandalye]] */
function meclisCiz(D, etiket) {
  const N = []; [14, 19, 24, 29, 34].forEach((n, r) => { const R = 58 + r * 20.5; for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / (n - 1)); N.push([a, 160 + R * Math.cos(a), 152 - R * Math.sin(a)]); } });
  N.sort((a, b) => b[0] - a[0] || a[2] - b[2]); const L = []; let t = 0; for (const [c, n] of D) { t += n; while (L.length < Math.round(t / 5) && L.length < 120) L.push(c); } while (L.length < 120) L.push(L[L.length - 1]);
  return `<svg viewBox="0 0 320 164" role="img" aria-label="${esc(etiket)}">${N.map(([, x, y], i) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="5.6" fill="${L[i]}"/>`).join("")}<path d="M134 158v-20h52v20z" fill="#7a5233"/><path d="M128 134h64v6h-64z" fill="#5d3c22"/></svg>`;
}
const ynPR = (p) => PARTI_RENK[Math.max(0, PARTILER.indexOf(p)) % 5];
function ynYuz(v) { const c = v >= 60 ? "#0ca30c" : v >= 40 ? "#fab219" : "#ec835a", d = (v - 50) / 7; return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${c}"/><circle cx="13.5" cy="16.5" r="2.6" fill="#1a1a19"/><circle cx="26.5" cy="16.5" r="2.6" fill="#1a1a19"/><path d="M11.5 ${n1(27 - d / 2.4)}q8.5 ${n1(d * 1.7)} 17 0" stroke="#1a1a19" stroke-width="2.8" stroke-linecap="round" fill="none"/></svg>`; }
function ynGrafik(A) {
  if (A.length < 2) return ""; const x = (i) => 46 + (i * 238) / (A.length - 1), y = (v) => 92 - v * 0.8, s = A[A.length - 1];
  return `<h3>Halk desteği, yıllara göre</h3><div class="yn-gr"><svg viewBox="0 0 330 118" role="img" aria-label="${A.map(([a, b]) => `${a}: yüzde ${b}`).join(", ")}"><path d="M40 ${y(50)}h250" stroke="#56627a" stroke-width="1"/><text x="4" y="${y(50) + 4}" font-size="12" fill="#c3cbdb">%50</text><path d="${A.map(([, v], i) => `${i ? "L" : "M"}${n1(x(i))} ${n1(y(v))}`).join("")}" stroke="#5aa2f0" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${A.map(([a, v], i) => `<circle cx="${n1(x(i))}" cy="${n1(y(v))}" r="4.5" fill="#5aa2f0" stroke="#232c3f" stroke-width="2"><title>${a}: %${v}</title></circle>`).join("")}<text x="${n1(x(A.length - 1) + 9)}" y="${n1(y(s[1]) + 5)}" font-size="15" font-weight="800" fill="#fff">%${s[1]}</text><text x="40" y="113" font-size="12" fill="#c3cbdb">${A[0][0]}</text><text x="284" y="113" font-size="12" text-anchor="end" fill="#c3cbdb">${s[0]}</text></svg></div>`;
}

/* ================= Yönetim masası ================= */
let ynSek = "haber", ynTas = null, ynOy = null;
KUR_KANCA.push(() => { ynSek = "haber"; ynTas = ynOy = null; });
function yonetimSayfasi() {
  const h = ynHaz(); if (!h) return siyasetSayfasi(); const sy = S.siyaset, d = Math.round(h.kasa);
  const L = [["haber", "Haberler"], ["butce", "Bütçe"], ["kabine", "Kabine"], ["meclis", "Meclis"]];
  const g = `<div class="un-kim yn-kim"><div><small>Halk desteği</small><b>%${Math.round(sy.pop)}</b></div><div><small>Hazine</small><b class="${d <= -30 ? "kt" : ""}">${ynHazine(d)}</b></div><div><small>Mecliste</small><b>${h.ak + h.it} / 600</b></div></div>
    <div class="kf-sek" role="group" aria-label="Bölümler">${L.map(([k, a]) => `<button class="${ynSek === k ? "on" : ""}" aria-pressed="${ynSek === k}" data-a="${act(() => { ynSek = k; ses("tik"); sayfaCiz(); })}">${a}</button>`).join("")}</div>`;
  return { b: "Yönetim masası", cls: "yr yr-yn", tabela: [sy.m === 8 ? "Cumhurbaşkanlığı" : "Başbakanlık", "Yönetim masası", "bayrak"], h: g + { haber: ynHaberler, butce: ynButce, kabine: ynKabine, meclis: ynMeclis }[ynSek](h, sy) };
}
const ynGit = (k) => { ynSek = k; if (yigin[yigin.length - 1] !== yonetimSayfasi) sayfaAc(yonetimSayfasi); else sayfaCiz(); };
/* karar sonrası pencere: gazeteye geçiş düğmesiyle */
function ynSon(b, m, t) { kayit(m, t || "olay"); ses(t === "iyi" ? "iyi" : t === "kotu" ? "kotu" : "tik"); kaydet(); ciz(); sor({ b, m, s: [{ a: "Gazeteye bak", ana: true, direkt: true, f: () => ynGit("haber") }, { a: "Masaya dön", direkt: true, f: () => sayfaYenile() }] }); rozetKontrol(); sayfaYenile(); }

/* ---------- Haberler ---------- */
function ynTepki(d) {
  const L = Object.entries(d || {}).filter((x) => Math.abs(x[1]) >= 2).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); if (!L.length) return "";
  if (L.length === 6 && L.every((x) => x[1] === L[0][1])) return L[0][1] > 0 ? "Sokakta herkesin yüzü güldü." : "Sokakta herkes aynı şeye kızgın.";
  const ad = (Q) => Q.slice(0, 2).map((x) => YN_GRUP[x[0]][0].toLocaleLowerCase("tr")).join(" ve "), a = L.filter((x) => x[1] > 0), k = L.filter((x) => x[1] < 0), bu = (s) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
  return bu(`${a.length ? `${ad(a)} sevindi` : ""}${a.length && k.length ? ", " : ""}${k.length ? `${ad(k)} kızdı` : ""}.`);
}
function ynHaberler(h, sy) {
  const [B, ...R] = h.hab, T = tohum(S.ad + gYil() + "sokak");
  const gz = B ? `<article class="yn-gz"><div class="yn-bsl"><b>Kuşluk Gazetesi</b><div><span>${B.y}</span><span>Sayı ${NF.format(9400 + (B.y % 100) * 61 + B.i)}</span><span>Çay eşliğinde okunur</span></div></div>
    <h4>${esc(B.b)}</h4><p>${esc(B.a)}</p><figure>${ynRes(B.r)}</figure>${B.d && ynTepki(B.d) ? `<p class="yn-tp"><b>Sokakta ilk tepki:</b> ${ynTepki(B.d)}</p>` : ""}
    ${R.length ? `<div class="yn-iki">${R.slice(0, 2).map((x) => `<section><h5>${esc(x.b)}</h5><p>${esc(x.a)}</p></section>`).join("")}</div>` : ""}</article>
    ${B.k ? `<div class="yn-krs"><b>Köşebaşı</b><span>${esc(B.k)}</span></div>` : ""}` : "";
  const gr = Object.entries(YN_GRUP).map(([k, G]) => { const v = Math.round(h.g[k]); return `<div class="yn-g"><i>${ynYuz(v)}</i><div><b>${G[0]}<em>%${v}</em></b><span>${esc(T.sec(v >= 52 ? G[4] : G[5]))}</span></div></div>`; }).join("");
  return `${gz}<h3>Sokağın sesi</h3><div class="yn-gs">${gr}</div>${ynGrafik(h.ank)}
    ${R.length > 2 ? `<h3>Eski manşetler</h3><div class="yn-esk">${R.slice(2, 10).map((x) => `<div><small>${x.y}</small><b>${esc(x.b)}</b></div>`).join("")}</div>` : ""}`;
}

/* ---------- Bütçe ---------- */
function ynButce(h, sy) {
  const kilit = !!S.bu.ynBut; if (kilit || !ynTas) ynTas = { pay: { ...h.pay }, vergi: h.vergi };
  const t = ynTop(ynTas.pay), den = ynDenge(ynTas.pay, ynTas.vergi), b = (f) => act(() => { if (S.bu.ynBut) return; f(); ses("tik"); sayfaCiz(true); }), P = ynTas.pay;
  const st1 = Object.entries(YN_IS).map(([k, x]) => { const f = P[k] - h.pay[k]; return `<div class="yn-kl"><i style="background:${YN_RENK[k]}">${yrIk(x[2])}</i><div><b>${x[0]}</b><small>Hizmet notu ${Math.round(h.hz[k])}</small></div><div class="yn-ad"><button aria-label="${x[0]} payını azalt" ${kilit || P[k] <= 0 ? 'aria-disabled="true"' : ""} data-a="${b(() => { P[k] = Math.max(0, P[k] - 2); })}">−</button><strong>%${P[k]}${f ? `<em>${f > 0 ? "+" : "−"}${Math.abs(f)}</em>` : ""}</strong><button aria-label="${x[0]} payını artır" ${kilit || t >= 124 ? 'aria-disabled="true"' : ""} data-a="${b(() => { if (ynTop(P) < 124) P[k] += 2; })}">+</button></div></div>`; }).join("");
  return `<div class="yn-but"><div class="yn-cb" role="img" aria-label="${Object.entries(YN_IS).map(([k, x]) => `${x[0]} yüzde ${P[k]}`).join(", ")}">${Object.keys(YN_IS).filter((k) => P[k]).map((k) => `<span style="flex:${P[k]};background:${YN_RENK[k]}">${P[k] >= 12 ? P[k] : ""}</span>`).join("")}${t < 100 ? `<span class="yn-bs" style="flex:${100 - t}"></span>` : ""}</div>
    <div class="yn-top"><b>%${t} harcama</b><span>${t > 100 ? `Gelirin ${t - 100} puan üstünde` : t < 100 ? `${100 - t} puan ayırmadın` : "Gelirin tamamı dağıtıldı"}</span></div></div>
    <div class="yn-kls">${st1}</div>
    <h3>Vergiler</h3><div class="hs-sec yn-vg">${YN_VERGI.map(([a, d], i) => `<button class="${ynTas.vergi === i ? "on" : ""}" aria-pressed="${ynTas.vergi === i}" ${kilit ? 'aria-disabled="true"' : ""} data-a="${b(() => { ynTas.vergi = i; })}"><span><b>${a}</b><small>${d}</small></span></button>`).join("")}</div>
    <div class="yn-den"><div><small>Bu yıl hazineye</small><b class="${den < 0 ? "kt" : ""}">${den >= 0 ? "+" : "−"}${ynPara(Math.abs(den))}</b></div><div><small>Yıl sonunda hazine</small><b>${ynHazine(kis(h.kasa + den, -100, 100))}</b></div></div>
    <div class="yr-karar"><button class="satir yr-b yr-ana" ${kilit ? 'aria-disabled="true"' : ""} data-a="${act(ynButceOnay)}"><span class="st-m"><b>${kilit ? "Bu yılın bütçesi onaylandı" : "Bütçeyi onayla"}</b></span></button></div>
    <p class="not">Hizmetler yavaş değişir. Payını artırdığın alan birkaç yıl içinde düzelir. Borç büyürse ekonomi krize girebilir.</p>`;
}
function ynButceOnay() {
  const h = ynHaz(); if (!h || S.bu.ynBut || !ynTas) return; S.bu.ynBut = 1; const P = ynTas.pay, D = ynHep(0), F = Object.keys(YN_IS).map((k) => [k, (P[k] - h.pay[k]) / YN_IS[k][3]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  for (const [k, f] of F) for (const g in YN_GRUP) D[g] += (YN_GRUP[g][1][k] || 0) * f * 26;
  const v = ynTas.vergi - h.vergi; for (const g in YN_GRUP) D[g] = Math.round(kis(D[g] - v * YN_GRUP[g][3], -20, 20));
  h.pay = { ...P }; h.vergi = ynTas.vergi; const den = ynDenge(), [k, f] = F[0], x = YN_IS[k]; ynTas = null;
  let b, a, t = "olay", kr = "Hesap makinesi bizde de var", r = "para";
  if (v < 0) { b = "Vergiler iniyor"; a = "Esnaf haberi duyunca çayları ısmarladı."; t = "iyi"; kr = "Peki açığı kim kapatacak?"; }
  else if (v > 0) { b = "Vergiler yükseliyor"; a = "Maliye önünde kuyruk, kahvede tartışma var."; t = "kotu"; kr = "Yine cebimize uzandılar"; }
  else if (Math.abs(f) < 0.05) { b = "Bütçe geçen yılın aynısı"; a = "Mecliste tek değişiklik kapaktaki yıl oldu."; kr = "Kopyala, yapıştır, onayla"; }
  else if (f > 0) { r = k; b = `${x[0]} bütçesi büyüdü`; a = `${x[0]} payı %${P[k]} oldu. ${sec(["Bakanlıkta pasta kesildi.", "Uzun zamandır bekleniyordu.", "Hesap uzmanları gözlüklerini sildi."])}`; t = "iyi"; kr = "Büyüyen bütçe, küçülen cüzdan"; }
  else { r = k; b = `${x[0]} bütçesinde kesinti`; a = `${x[0]} payı %${P[k]} oldu. ${sec(["Bakan toplantıdan sessiz çıktı.", "Bakanlıkta ışıkların yarısı kapatıldı.", "İlgili bakan basına \"idare ederiz\" dedi."])}`; t = "kotu"; kr = "Makas yine yanlış yerde"; }
  ynHaber(r, b, a, t, kr, D); popEkle(Math.round((ynOrt(D)) / 3));
  ynSon("Bütçe onaylandı", `${a} ${ynTepki(D)} ${den < 0 ? `Bu yıl hazineden ${ynPara(-den)} açık veriyorsun.` : `${den ? `Hazine bu yıl ${ynPara(den)} fazla verecek.` : "Hazine bu yılı denk kapatacak."}`}`.replace(/  +/g, " "), t);
}

/* ---------- Kabine ---------- */
function ynAdaylar(k) {
  const h = ynHaz(); if (h.aday[k]) return h.aday[k]; const H = karis(Object.keys(YN_HUY)), var1 = new Set(Object.values(h.bak).filter(Boolean).map((b) => b.pid));
  const yeni = (yet, sad, gec, huy) => { const c = sec(["E", "K"]); return { ad: adSec(c), soyad: sec(SOYADLAR), cins: c, gor: gorunusUret(c), yas: rnd(38, 66), yet, sad, gec, huy, yil: 0 }; };
  const L = [yeni(rnd(66, 92), rnd(28, 58), YN_GEC[k][0], H[0] === "cevre" ? "durust" : H[0]), yeni(rnd(44, 68), rnd(62, 90), rnd(0, 1) ? YN_GEC[k][1] : `${S.siyaset.parti} yöneticisi`, H[1])];
  const T = S.kisiler.filter((p) => p.canli && p.gor && p.yas >= 26 && p.yas < 72 && ["arkadas", "kardes", "cocuk", "kuzen"].includes(p.tip) && !var1.has(p.id) && !Object.values(h.aday).some((A) => A.some((q) => q.pid === p.id))), p = T.length ? sec(T) : null;
  L.push(p ? { ad: p.ad, soyad: p.soyad || S.soyad, cins: p.cins, gor: p.gor, yas: p.yas, yet: Math.round(kis((p.zeka || 50) * 0.5 + rnd(5, 30), 15, 74)), sad: Math.round(kis(60 + p.yakinlik * 0.4)), gec: `${iliskiAd(p)}, bu alanda ilk işi`, huy: H[2], yil: 0, pid: p.id } : yeni(rnd(35, 80), rnd(45, 80), "Genel merkezin sürpriz ismi", H[2]));
  return (h.aday[k] = karis(L));
}
const ynOl = (a, v, c = "") => `<div class="yn-ol"><small>${a}</small>${bar(v, c)}</div>`;
function ynKabine(h) {
  const n = Object.values(h.bak).filter(Boolean).length;
  return `<div class="un-ust yn-foto">${kabineCiz(h)}</div><p class="not">${n === 7 ? "Kabine tamam. Ayrılan ya da görevden aldığın olursa yerine yenisini seç." : `${7 - n} koltuk boş. Boş bakanlığı müsteşar idare ediyor.`}</p>
    <div class="yn-bks">${Object.entries(YN_MAK).map(([k, a]) => { const b = h.bak[k]; return `<button class="yn-bk${b ? "" : " yn-bs"}" data-a="${act(() => (b ? ynBakanSor(k) : sayfaAc(() => ynAdaySayfasi(k))))}"><span>${b ? avatar(b.gor, b.yas, b.cins, { bg: "#3a465f", kiyafet: "takim", mutluluk: b.sad }) : yrIk(k === "maliye" ? "banka" : YN_IS[k][2])}</span><div><small>${a} Bakanı</small><b>${b ? `${esc(b.ad)} ${esc(b.soyad)}` : "Bakan seç"}</b>${b ? `<em>${YN_HUY[b.huy][0]}</em>${ynOl("Yetenek", b.yet)}${ynOl("Sadakat", b.sad, "yak")}` : ""}</div></button>`; }).join("")}</div>`;
}
function ynAdaySayfasi(k) {
  const h = ynHaz(); if (!h) return siyasetSayfasi(); const L = ynAdaylar(k), e = h.bak[k];
  return { b: "Bakan adayları", cls: "yr yr-yn", tabela: [`${YN_MAK[k]} Bakanlığı`, "Üç dosya masanda", "liste"], h: `${e ? `<p class="not">${esc(e.ad)} ${esc(e.soyad)} görevden alınacak.</p>` : ""}<div class="yn-ds">${L.map((b, i) => `<div class="yn-dos"><div class="yn-ku"><span>${avatar(b.gor, b.yas, b.cins, { bg: "#c9d6df", kiyafet: "takim" })}</span><div><b>${esc(b.ad)} ${esc(b.soyad)}</b><small>${b.yas} yaşında</small><small>${esc(b.gec)}</small></div></div><p><b>${YN_HUY[b.huy][0]}.</b> ${YN_HUY[b.huy][1]}.</p>${ynOl("Yetenek", b.yet)}${ynOl("Sadakat", b.sad, "yak")}<button data-a="${act(() => ynAta(k, i))}">Bakan yap</button></div>`).join("")}</div>` };
}
function ynAta(k, i) {
  const h = ynHaz(), b = h && ynAdaylar(k)[i]; if (!b) return; const e = h.bak[k]; h.bak[k] = b; delete h.aday[k]; if (yigin.length > 1) yigin.pop(); ynSek = "kabine";
  const tan = !!b.pid, iyi = b.yet >= 62, ad = `${b.ad} ${b.soyad}`;
  if (e) for (const x in h.bak) if (h.bak[x] && h.bak[x] !== b) h.bak[x].sad = kis(h.bak[x].sad - 3);
  if (tan) { const p = kisi(b.pid); if (p) yakin(p, 12); }
  ynHaber("kabine", `${YN_MAK[k]} bakanı ${ad}`, tan ? `Tanıdık bir isim: ${b.gec.split(",")[0].toLocaleLowerCase("tr")} olduğu konuşuluyor.` : `${b.gec}. ${YN_HUY[b.huy][1]}.`, tan ? "kotu" : iyi ? "iyi" : "olay", tan ? "Aile yemeği mi, kabine mi?" : e ? "Sandalyeler ısınmadan değişiyor" : "Koltuk küçük, beklenti büyük", ynHep(tan ? -2 : iyi ? 2 : 0));
  popEkle(tan ? -2 : iyi ? 1 : 0); const dolu = Object.keys(YN_MAK).every((x) => h.bak[x]);
  if (dolu && !h.foto && S.alb && typeof albEkle === "function") { h.foto = 1; albEkle(S.yas, "ofis", "Kabine fotoğrafı", `${gYil()}, ilk toplantı`, [albBen(S.yas), ...["guven", "sosyal", "maliye", "saglik"].map((x) => { const q = h.bak[x]; return { g: JSON.parse(JSON.stringify(q.gor)), y: q.yas, c: q.cins, a: q.ad }; })]); }
  ynSon("Yeni bakan", `${ad} yemin edip ${YN_MAK[k]} Bakanlığı koltuğuna oturdu.${e ? ` ${e.ad} ${e.soyad} çiçeğini alıp ayrıldı.` : ""}${tan ? " Basın, aranızdaki yakınlığı hemen fark etti." : ""}${dolu && !e ? " Kabine tamamlandı." : ""}`, "olay");
}
function ynBakanSor(k) {
  const h = ynHaz(), b = h.bak[k]; if (!b) return; const v = S.bu["ynB" + k];
  sor({ b: `${b.ad} ${b.soyad}`, m: `${YN_MAK[k]} bakanın. ${YN_HUY[b.huy][0]}: ${YN_HUY[b.huy][1].toLocaleLowerCase("tr")}. ${b.sad >= 65 ? "Senin için konuşur." : b.sad >= 35 ? "Aranız iyi ama kimseye kefil olmaz." : "Koridorda sana bakmadan yürüyor."}`, s: [
    { a: "Herkesin içinde öv", d: v ? "Bu yıl konuştunuz" : "Sadakati artar", kapali: !!v, ana: true, f: () => { if (S.bu["ynB" + k]) return null; S.bu["ynB" + k] = 1; b.sad = kis(b.sad + rnd(8, 14)); return `${ek(b.ad, "in")} çalışmasını toplantıda övdün. Kulakları kızardı, not defterine bir şey yazdı.`; } },
    { a: "Daha iyisini iste", d: v ? "Bu yıl konuştunuz" : "Yeteneği artar, kırılabilir", kapali: !!v, f: () => { if (S.bu["ynB" + k]) return null; S.bu["ynB" + k] = 1; b.yet = kis(b.yet + rnd(4, 9)); b.sad = kis(b.sad - rnd(4, 9)); return `${b.ad} odandan elinde bir liste ve biraz kırık bir gururla çıktı. O hafta bakanlıkta ışıklar geç söndü.`; } },
    { a: "Görevden al", cls: "tehlike", direkt: true, f: () => sayfaAc(() => ynAdaySayfasi(k)) }, { a: "Kapat", direkt: true, f: () => {} }] });
}

/* ---------- Meclis ---------- */
function ynTeklif() {
  const h = ynHaz(), u = ulke(), T = tohum(S.ad + gYil() + "yasa" + h.y0), L = Object.keys(YN_YASA).filter((id) => !(u.yasa && u.yasa[id]) || (S.bu.ynY || []).includes(id));
  if (S.bu.ynT) return S.bu.ynT.filter((id) => YN_YASA[id]); const R = []; while (R.length < 4 && L.length) R.push(L.splice(T.ara(0, L.length - 1), 1)[0]); return (S.bu.ynT = R);
}
/* beklenen kabul oyu */
function ynTahmin(id) {
  const h = ynHaz(), y = YN_YASA[id], sad = Object.values(h.bak).filter(Boolean), s = sad.length ? sad.reduce((a, b) => a + b.sad, 0) / sad.length : 50, k = (S.bu.ynLob || {})[id] ? 0.17 : 0;
  const ben = id === "vekil" ? 0.45 + (k ? 0.15 : 0) : kis(0.755 + s / 800 + (S.siyaset.pop - 50) / 500, 0.62, 0.98);
  return h.ak * ben + h.it * kis(ben - 0.1 + k / 2, 0, 0.97) + (600 - h.ak - h.it) * kis(y[4] * 0.3 + k, 0, 0.8);
}
function ynMeclis(h, sy) {
  const P = [[sy.parti, h.ak, "Senin partin"], ...(h.it ? [[h.ort, h.it, "Ortağın"]] : []), ...h.mu.map(([p, n]) => [p, n, "Muhalefet"])], oy = S.bu.ynY || [], T = ynTeklif(), u = ulke();
  const et = (id) => Object.entries(YN_YASA[id][2]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span class="${n > 0 ? "a" : "e"}">${YN_GRUP[k][0]} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>`).join("");
  const kart = T.map((id) => { const y = YN_YASA[id], t = ynTahmin(id), son = (S.bu.ynS || {})[id], kap = son ? "" : oy.length >= 2 ? "Bu yıl iki yasa oylandı" : "", lob = (S.bu.ynLob || {})[id];
    return `<div class="yn-ys"><h4>${esc(y[0])}</h4><p>${esc(y[1])}.</p><div class="yn-et">${et(id)}${y[3] ? `<span class="${y[3] > 0 ? "a" : "e"}">Hazine ${y[3] > 0 ? "+" : "−"}${Math.abs(y[3])}</span>` : ""}</div>${y[7] ? `<small>${esc(y[7])}.</small>` : ""}
      ${son ? `<strong class="${son[0] ? "ok" : "ret"}">${son[0] ? "Kabul edildi" : "Reddedildi"}, ${son[1]} evet</strong>` : `<small>${t >= 308 ? "Oylar yetiyor görünüyor." : t >= 280 ? "Oylama başa baş geçer." : "Bu oylarla geçmesi zor."}</small><div class="yn-ik"><button class="iki" ${lob || kap || S.bu.ynLobN >= 1 ? 'aria-disabled="true"' : ""} data-a="${act(() => ynLobi(id))}">${lob ? "Çay içildi" : "Kuliste çay iç"}</button><button ${kap ? 'aria-disabled="true"' : ""} data-a="${act(() => ynOyla(id))}">Oylamaya sun</button></div>${kap ? `<small>${kap}.</small>` : ""}`}</div>`; }).join("");
  return `<div class="yr-kagit yn-mec">${meclisCiz(P.map(([p, n]) => [ynPR(p), n]), P.map(([p, n]) => `${p} ${n}`).join(", "))}<ul>${P.map(([p, n, r]) => `<li><i style="background:${ynPR(p)}"></i><span>${esc(p)}<small>${r}</small></span><b>${n}</b></li>`).join("")}</ul></div>
    <h3>Bu yılın yasa teklifleri</h3><p class="not">Yılda iki yasa oylanır. Yılda bir kez kuliste çay içip bir teklife oy toplayabilirsin.</p><div class="yn-yss">${kart || '<p class="not">Dolapta yeni teklif kalmadı.</p>'}</div>
    ${h.yasa.length ? `<h3>Çıkardığın yasalar</h3><div class="yn-esk">${[...h.yasa].reverse().map((y) => `<div><small>${y.y}</small><b>${esc(YN_YASA[y.id][0])}</b></div>`).join("")}</div>` : ""}`;
}
function ynLobi(id) {
  if (!ynHaz() || (S.bu.ynLob || {})[id] || S.bu.ynLobN >= 1) return; S.bu.ynLob = { ...S.bu.ynLob, [id]: 1 }; S.bu.ynLobN = (S.bu.ynLobN || 0) + 1;
  yap(() => sec(["Muhalefet liderleriyle iki demlik çay içtin. Üçüncü bardakta bir madde değişti, yüzler yumuşadı.", "Meclis kulisinde ince belli bardaklar döndü. Birkaç vekil \"bir bakarız\" dedi, bu iyi bir işaret.", "Çayın yanında getirdiğin kurabiyeler konuşmadan daha ikna ediciydi."]));
}
function ynOyla(id) {
  const h = ynHaz(); if (!h || (S.bu.ynY || []).includes(id) || (S.bu.ynY || []).length >= 2 || !YN_YASA[id]) return; S.bu.ynY = [...(S.bu.ynY || []), id];
  const y = YN_YASA[id], kab = Math.round(kis(ynTahmin(id) + rnd(-16, 16), 20, 585)), cek = Math.min(600 - kab, rnd(6, 34)), ret = 600 - kab - cek, ok = kab > ret;
  S.bu.ynS = { ...S.bu.ynS, [id]: [ok ? 1 : 0, kab] }; ynOy = { id, kab, ret, cek, ok };
  if (ok) {
    const u = ulke(); u.yasa = u.yasa || {}; u.yasa[id] = gYil(); h.yasa.push({ id, y: gYil() }); ynHaber("meclis", y[5], `"${y[0]}" yasası ${kab} oyla geçti.`, ynOrt({ ...ynHep(0), ...y[2] }) >= 0 ? "iyi" : "kotu", y[6], y[2]); popEkle(Math.round(ynOrt({ ...ynHep(0), ...y[2] }) * 0.8));
    if (id === "donusum") S.varlik.forEach((v) => { if (v.tip === "ev") v.guclu = true; }); if (id === "pati") S.karma = (S.karma || 0) + 3; if (h.yasa.length >= 5) rozetVer("kanunkoyucu");
    kayit(`"${y[0]}" yasası ${kab} oyla meclisten geçti.`, "iyi");
  } else { ynHaber("meclis", "Meclisten ret çıktı", `"${y[0]}" teklifi ${kab} evette kaldı.`, "kotu", "Kendi vekilini bile ikna edemedi", null); popEkle(-2); kayit(`"${y[0]}" teklifin ${kab} oyda kaldı, meclisten geçmedi.`, "kotu"); }
  ses(ok ? "iyi" : "kotu"); kaydet(); ciz(); rozetKontrol(); sayfaAc(ynOySayfasi);
}
function ynOySayfasi() {
  const o = ynOy; if (!o || !ynHaz()) return ynHaz() ? yonetimSayfasi() : siyasetSayfasi(); const y = YN_YASA[o.id];
  return { b: "Oylama sonucu", cls: "yr yr-yn", tabela: ["Genel kurul", "Oylama sonucu", "liste"], h: `<div class="yr-kagit yn-mec yn-oy">${meclisCiz([["#00802a", o.kab], ["#9aa3b0", o.cek], ["#d03b3b", o.ret]], `${o.kab} evet, ${o.cek} çekimser, ${o.ret} hayır`)}<div class="yn-say"><div><b>${o.kab}</b><small><i style="background:#00802a"></i>Evet</small></div><div><b>${o.cek}</b><small><i style="background:#9aa3b0"></i>Çekimser</small></div><div><b>${o.ret}</b><small><i style="background:#d03b3b"></i>Hayır</small></div></div><strong class="yn-mh ${o.ok ? "" : "ret"}">${o.ok ? "Kabul" : "Ret"}</strong></div>
    <h3>${esc(y[0])}</h3><p class="yn-mt">${o.ok ? `${esc(y[5])}. ${ynTepki(y[2])}${y[7] ? ` ${esc(y[7])}.` : ""}` : "Teklif dosyasına geri döndü. Birkaç yıl sonra yeniden deneyebilirsin."}</p>
    <div class="yr-karar yr-iki"><button class="satir yr-b" data-a="${act(() => { sayfaGeri(); })}"><span class="st-m"><b>Meclise dön</b></span></button><button class="satir yr-b yr-ana" data-a="${act(() => { yigin.pop(); ynGit("haber"); })}"><span class="st-m"><b>Gazeteye bak</b></span></button></div>` };
}

/* ---------- siyaset sayfasına bağla ---------- */
const _gorevYn = gorevEylemleri;
gorevEylemleri = function (m) { return _gorevYn(m).filter((x) => x[0] !== "Kabine değişikliği yap"); };
const _devletYn = devletBolumu;
devletBolumu = function () { const h = ynHaz(); return (h ? bolum("Ülkeyi yönet", satir({ a: "Yönetim masası", d: `Bütçe, kabine, meclis ve gazeteler${S.bu.ynBut ? "" : ". Bu yılın bütçesi bekliyor"}`, f: () => sayfaAc(yonetimSayfasi) })) : "") + _devletYn(); };
ROZETLER.push({ id: "kanunkoyucu", ad: "Kanun koyucu", acik: "Ülkeyi yönetirken beş yasa çıkar" }, { id: "denkbutce", ad: "Kasa dolu", acik: "Görevini dolu bir hazineyle bitir" });

/* ================= Olaylar ================= */
const ynBk = (f) => { const h = S.siyaset && S.siyaset.yn; if (!h) return null; const L = Object.keys(h.bak).filter((k) => h.bak[k] && (!f || f(h.bak[k]))); return L.length ? sec(L) : null; };
const ynO = (s, f) => !!(ynVar(s) && s.siyaset.yn && (!f || f(s.siyaset.yn)));
const ynBad = () => { const h = ynHaz(), b = h && h.bak[S._ynB]; return b || { ad: "Bakan", soyad: "", sad: 50, yet: 50, huy: "sessiz" }; };
const ynKov = () => { const h = ynHaz(), b = h.bak[S._ynB]; if (b) h.bak[S._ynB] = null; return b; };
OLAYLAR.push(
  { id: "yn-gaf", w: 3, k: (s) => ynO(s, (h) => Object.values(h.bak).some((b) => b && (b.huy === "dobra" || b.yet < 50))), b: "Açık kalan mikrofon", m: () => { S._ynB = ynBk((b) => b.huy === "dobra" || b.yet < 50); const b = ynBad(); return `${b.ad} ${b.soyad} canlı yayın bitti sanıp "Bu soruyu kim yazdı, komşum mu?" dedi. Bütün ülke duydu.`; }, s: [
    { a: "Bakanına sahip çık", f: () => { const b = ynBad(); b.sad = kis(b.sad + 14); popEkle(-3); ynHaber("kabine", "Mikrofon açık, kapı kapalı", "Bakan görevinde kalıyor.", "kotu", "Biz de onu soruyorduk", ynHep(-2)); return `${b.ad} sana minnettar. Sokakta ise herkes o cümleyi tekrar ediyor.`; } },
    { a: "Özür diletmesini iste", f: () => { const b = ynBad(); b.sad = kis(b.sad - 6); popEkle(1); ynHaber("kabine", "Bakan özür diledi", "Bu kez mikrofonun kapandığına iki kez baktı.", "olay", "Komşusu da davet edilsin", null); return "Özür videosu kısa ve sadeydi. İki günde unutuldu."; } },
    { a: "Görevden al", f: () => { const b = ynKov(); popEkle(3); ynHaber("kabine", "Bir cümle, bir koltuk", `${b ? `${b.ad} ${b.soyad}` : "Bakan"} görevden alındı.`, "olay", "Sırada kim var?", ynHep(2)); return "Akşam haberlerinden önce karar yayımlandı. Koltuk boş, yenisini seçmen gerek."; } }] },
  { id: "yn-ihale", w: 3, k: (s) => ynO(s, (h) => Object.values(h.bak).some((b) => b && b.huy === "cevre")), b: "Dosya masanda", m: () => { S._ynB = ynBk((b) => b.huy === "cevre"); const b = ynBad(); return `${b.ad} ${b.soyad} döneminde üç ihaleyi aynı şirket almış. Şirketin adı, bakanın teknesinin adıyla aynı.`; }, s: [
    { a: "Soruşturma izni ver", f: () => { const b = ynKov(); S.karma += 5; popEkle(5); ynHaber("kabine", "Dosya savcılıkta", `${b ? `${b.ad} ${b.soyad}` : "Bakan"} istifa etti, tekne limanda kaldı.`, "iyi", "Geç kaldı ama doğru yaptı", ynHep(4)); return { m: "İmzayı attın. Koltuk boşaldı ama sokakta omuzlar dikleşti.", t: "iyi" }; } },
    { a: "Arkasında dur", f: () => { const b = ynBad(); b.sad = 95; S.karma -= 4; popEkle(-6); ynHaber("kabine", "Tekne yüzüyor, soru havada", "Hükûmet iddiaları reddetti.", "kotu", "Teknenin adı ne tesadüf", ynHep(-5)); return { m: "Basın toplantısı on dakika sürdü. Sorular iki hafta.", t: "kotu" }; } },
    { a: "Haberi durdurmaya çalış", cls: "tehlike", f: () => { S.karma -= 6; if (sans(0.6)) { popEkle(-10); ynHaber("kabine", "Haberi yazdırmadılar, herkes okudu", "Silinen haber bir saatte ülkeyi dolaştı.", "kotu", "İşte silinen haberimiz", ynHep(-8)); return { m: "Haber yayından kalktı. Ekran görüntüsü kalkmadı.", t: "kotu" }; } return "Haber ikinci sayfaya kaydı. Bu gece iyi uyuyamadın."; } }] },
  { id: "yn-istifa", w: 4, k: (s) => ynO(s, (h) => Object.values(h.bak).some((b) => b && b.sad < 28)), b: "İstifa mektubu", m: () => { S._ynB = ynBk((b) => b.sad < 28); const b = ynBad(); return `${b.ad} ${b.soyad} masana bir zarf bıraktı. "Yolumuz burada ayrılıyor" yazıyor.`; }, s: [
    { a: "İkna etmeye çalış", f: () => { const b = ynBad(); if (sans(0.55)) { b.sad = 48; return `İki saat konuştunuz. ${b.ad} zarfı geri aldı ama çöpe atmadı.`; } ynKov(); popEkle(-3); ynHaber("kabine", "Kabinede bir sandalye boş", `${b.ad} ${b.soyad} istifa etti.`, "kotu", "Gemiyi ilk kim terk eder?", null); return `${b.ad} çayını bitirdi, elini sıktı ve gitti.`; } },
    { a: "Kabul et", f: () => { const b = ynKov(); popEkle(-1); ynHaber("kabine", "Kabinede ayrılık", `${b ? `${b.ad} ${b.soyad}` : "Bakan"} görevi bıraktı.`, "olay", "Neden gittiğini biz de merak ettik", null); return "Teşekkür plaketi hazırlandı. Yerine yenisini seçmen gerek."; } }] },
  { id: "yn-grev", w: 5, k: (s) => ynO(s, (h) => h.g.calisan < 38), b: "Genel grev", m: "Otobüsler garajda, fabrikalar sessiz. Meydanda on binler var, çoğu düdük getirmiş.", s: [
    { a: "Maaşlara zam yap", d: "Hazine küçülür", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa - 9, -100, 100); ynHaber("halk", "Düdükler sustu, zam geldi", "Meydanda halay çekildi.", "iyi", "Zam güzel, para nereden?", { calisan: 16, esnaf: 3 }); popEkle(3); return "Meydandaki kalabalık bu kez kutlama için kaldı."; } },
    { a: "Sendikayla masaya otur", f: () => { if (sans(0.6)) { ynHaber("halk", "On dört saatlik pazarlık", "Sabaha karşı anlaşma çıktı.", "iyi", "Yarım zam, tam yorgunluk", { calisan: 9 }); popEkle(2); return "On dört saat, otuz bardak çay, bir anlaşma."; } ynHaber("halk", "Masadan kalkıldı", "Grev bir hafta daha sürecek.", "kotu", "Yürümek sağlıklıymış", { calisan: -4, aile: -3 }); return "Masadan kalktılar. Ülke bir hafta daha yürüdü."; } },
    { a: "Bekle, yorulurlar", f: () => { popEkle(-5); ynHaber("halk", "Grevin on ikinci günü", "Meydanda çadırlar kuruldu.", "kotu", "Hükûmet duymuyor mu?", { calisan: -8, aile: -4, genc: -3 }); return "Yorulmadılar. Çorba kazanı bile kurdular."; } }] },
  { id: "yn-traktor", w: 4, k: (s) => ynO(s, (h) => h.g.ciftci < 38), b: "Başkentte traktörler", m: "Üç yüz traktör sabah trafiğine karıştı. Biri meclisin önüne iki ton soğan döktü.", s: [
    { a: "Traktöre bin, dinle", f: () => { popEkle(4); ynHaber("tarim", "Römorkta kabine toplantısı", `${S.ad} ${S.soyad} iki saat çiftçileri dinledi.`, "iyi", "Dinlemek bedava", { ciftci: 11 }); return "Römorkta iki saat oturdun. Ceketin gitti ama gönülleri aldın."; } },
    { a: "Ürünü devlet alsın", d: "Hazine küçülür", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa - 6, -100, 100); ynHaber("tarim", "Soğan devlete emanet", "Depolar doldu, çiftçi rahatladı.", "iyi", "Devlet şimdi ne pişirecek?", { ciftci: 16 }); return "Devletin artık iki bin ton soğanı var. Kimse ne yapılacağını bilmiyor."; } },
    { a: "Trafik polisi yönlendirsin", f: () => { popEkle(-4); ynHaber("tarim", "Traktöre park cezası", "Üç yüz makbuz kesildi.", "kotu", "Soğan ağlattı, ceza daha çok", { ciftci: -10 }); return "Traktörler gitti. Soğan kokusu bir hafta kaldı."; } }] },
  { id: "yn-ogrenci", w: 4, k: (s) => ynO(s, (h) => h.g.genc < 38), b: "Kampüsten ses var", m: "Öğrenciler yurt ve burs için rektörlüğün önünde. Pankartların birinde yalnızca \"Of\" yazıyor.", s: [
    { a: "Kampüse git, soruları yanıtla", f: () => { const iyi = S.st.zeka + rnd(-20, 20) > 50; popEkle(iyi ? 4 : -2); ynHaber("egitim", iyi ? "Amfide üç saat soru cevap" : "Amfide soru çok, cevap az", iyi ? "Öğrenciler ikna oldu, en azından yarısı." : "Salondan erken çıkıldı.", iyi ? "iyi" : "kotu", "Soru defteri hâlâ dolu", { genc: iyi ? 12 : -4 }); return iyi ? "Üç saat ayakta konuştun. Çıkışta biri \"Of\" pankartını sana imzalattı." : "İkinci sorudan sonra hazırladığın kâğıt bitti."; } },
    { a: "Bursları artır", d: "Hazine küçülür", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa - 6, -100, 100); popEkle(2); ynHaber("egitim", "Burslara zam", "Pankart indirildi, konser düzenlendi.", "iyi", "Yurt hâlâ yok", { genc: 14 }); return "Burslar arttı. \"Of\" pankartının arkasına \"Oh\" yazdılar."; } },
    { a: "Görmezden gel", f: () => { popEkle(-3); ynHaber("egitim", "Kampüste ikinci hafta", "Pankart sayısı ikiye katlandı.", "kotu", "Bizi gören var mı?", { genc: -8, aile: -2 }); return "İkinci hafta bir de orkestra kurdular."; } }] },
  { id: "yn-borc", w: 6, k: (s) => ynO(s, (h) => h.kasa <= -38), b: "Hazine boşaldı", m: () => `Maliye dosyayı uzattı: ${ynPara(-ynHaz().kasa)} borç. Bir uluslararası fon kredi öneriyor, şartları on yedi sayfa.`, s: [
    { a: "Krediyi al", d: "Kemerler sıkılır", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa + 34, -100, 100); popEkle(-5); ynHaber("para", "Kredi geldi, kemer sıkıldı", "On yedi sayfalık şartlar yürürlükte.", "kotu", "Kemerde delik kalmadı", ynHep(-6)); return "İmzayı attın. Bir yıl boyunca her toplantının ilk maddesi tasarruf oldu."; } },
    { a: "Makam araçlarını sat", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa + 7, -100, 100); popEkle(4); for (const k in h.bak) if (h.bak[k]) h.bak[k].sad = kis(h.bak[k].sad - 8); ynHaber("para", "Bakanlar otobüste", "Yüz elli makam aracı açık artırmada.", "iyi", "Bir hafta sonra ne olacak?", ynHep(4)); return "Bakanların artık otobüs kartı var. Biri bakiyesinin bittiğini basının önünde öğrendi."; } },
    { a: "Kendi yağımızla kavruluruz", f: () => { const iyi = sans(0.4); if (iyi) ynHaz().kasa = kis(ynHaz().kasa + 12, -100, 100); popEkle(iyi ? 2 : -3); ynHaber("para", iyi ? "Kredisiz çıkış" : "Yağ da bitti, tava da", iyi ? "Tasarruf tedbirleri sonuç verdi." : "Ödemeler bir ay gecikti.", iyi ? "iyi" : "kotu", "Tava kimin elinde?", ynHep(iyi ? 1 : -4)); return iyi ? "Beklenmedik biçimde işe yaradı. Maliye bakanlığında ilk kez alkış koptu." : "Tavada pek yağ kalmamıştı."; } }] },
  { id: "yn-gensoru", w: 5, k: (s) => ynO(s, (h) => s.siyaset.m === 7 && !s.bu.ynGen && (h.ak + h.it < 309 || s.siyaset.pop < 32)), b: "Güven oylaması", m: () => { S.bu.ynGen = 1; const h = ynHaz(); return `Muhalefet gensoru verdi. Hükûmetin ${h.ak + h.it} oyu var, ayakta kalmak için 301 gerekiyor. Salon dolu.`; }, s: [
    { a: "Kürsüden son bir konuşma yap", f: () => ynGuven(rnd(-6, 20) + Math.round((S.st.zeka - 50) / 5)) },
    { a: "Gece boyunca vekilleri ara", f: () => { st("saglik", -2); return ynGuven(rnd(0, 18)); } }] },
  { id: "yn-tebdil", w: 2.5, k: (s) => ynO(s), b: "Şapka ve gözlük", m: "Korumalar istemiyor ama sen pazara tanınmadan gitmek istiyorsun.", s: [
    { a: "Git, pazarda dolaş", f: () => { const h = ynHaz(), [k] = Object.entries(h.g).sort((a, b) => a[1] - b[1])[0]; st("mutluluk", 3); ynG({ [k]: 4 }); popEkle(1); return sans(0.3) ? "Domates seçerken biri seni tanıdı. On dakikada pazarın yarısıyla fotoğraf çektirdin." : `Bir tezgâhta yanındakiler konuşuyordu: "${sec(YN_GRUP[k][5])}" Not defterine yazdın.`; } },
    { a: "Makamda kal", f: () => "Pencereden baktın. Pazar uzaktan da güzel görünüyordu." }] },
  { id: "yn-mektup", w: 2.5, k: (s) => ynO(s) && !s.siyaset.yn.mek, b: "Bir çocuktan mektup", m: () => { ynHaz().mek = 1; const T = tohum(S.ad + gYil()); return `Zarfın üstünde bir güneş çizili. ${T.sec(ADLAR_K)}, 9 yaşında: "Okulumuzun topu patladı. Siz büyük bakansınız, bir tane yollar mısınız?"`; }, s: [
    { a: "Topu kendin götür", f: () => { S.karma += 3; st("mutluluk", 7); popEkle(4); ynHaber("egitim", "Maç 11'e 9 bitti", `${S.ad} ${S.soyad} köy okulunda kaleye geçti.`, "iyi", "Dokuz gol yemesi düşündürücü", { aile: 6, genc: 4 }); return { m: "Kırk çocukla maç yaptın. Kaleye geçtin, dokuz gol yedin.", t: "iyi" }; } },
    { a: "Bütün köy okullarına spor malzemesi gönder", d: "Hazine biraz küçülür", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa - 2, -100, 100); S.karma += 3; popEkle(3); ynHaber("egitim", "Bir mektup, on bin top", "Her köy okuluna spor malzemesi gidiyor.", "iyi", "Çocuklar sormadan da gidebilirdi", { aile: 7, genc: 3 }); return "On bin top yola çıktı. Bir hafta sonra ikinci mektup geldi: \"Pota da var mı?\""; } },
    { a: "Sekreterya ilgilensin", f: () => "Mektup kayda alındı. Numarası 48213." }] },
  { id: "yn-kar", w: 2, k: (s) => ynO(s), b: "Kar tatili", m: "Akşam yedi. Hava raporu kararsız, bütün öğrenciler ekrana kilitli. Etiketin ülke gündeminde birinci.", s: [
    { a: "Tatil ilan et", f: () => { const kar = sans(0.5); ynHaber("egitim", kar ? "Kar geldi, okul gitti" : "Tatil var, kar yok", kar ? "Kızaklar bodrumdan çıktı." : "Çocuklar güneşin altında kardan adam bekledi.", kar ? "iyi" : "olay", "Hava durumuna bakan yok mu?", { genc: 7, aile: kar ? 2 : -5 }); return kar ? "Gece yarısı kar başladı. Yarın için bir kahramansın." : "Ertesi gün hava on dört dereceydi."; } },
    { a: "Okullar açık", f: () => { ynHaber("egitim", "Çantalar hazırlansın", "Kar tatili çıkmadı.", "olay", "Hayaller eridi", { genc: -5, aile: 3 }); return "Etiketin hâlâ birinci. Ama artık başka bir kelimeyle."; } }] },
  { id: "yn-afet", w: 7, k: (s) => ynO(s, () => !s.bu.ynAf && ulke().tarih.some((t) => t.yil === gYil() && /deprem oldu|orman yangın|sel felaketi/.test(t.m))), b: "Gözler sende", m: () => { S.bu.ynAf = 1; const t = [...ulke().tarih].reverse().find((x) => x.yil === gYil() && /deprem oldu|orman yangın|sel felaketi/.test(x.m)); return `${t ? t.m : "Büyük bir afet yaşandı."} Telefonlar susmuyor, herkes senden bir karar bekliyor.`; }, s: [
    { a: "İlk uçakla bölgeye git", f: () => { S.karma += 3; st("saglik", -2); popEkle(5); ynHaber("sosyal", "Geceyi çadırda geçirdi", `${S.ad} ${S.soyad} üç gün bölgede kaldı.`, "iyi", "Çadır yetti mi?", ynHep(4)); return { m: "Üç gün çadırda kaldın. Söz verdiğin her şeyi bir deftere yazdın.", t: "iyi" }; } },
    { a: "Bütün bütçeyi oraya kaydır", d: "Hazine küçülür", f: () => { const h = ynHaz(); h.kasa = kis(h.kasa - 12, -100, 100); popEkle(6); ynHaber("sosyal", "Kırk gün, dört bin konut", "Yardımlar ilk günden yola çıktı.", "iyi", "Hızlı iş, sağlam mı?", ynHep(6)); return "Kamyonlar konvoy oldu. İlk evin anahtarını yaşlı bir çift aldı."; } },
    { a: "Merkezden yönet", f: () => { const b = ynHaz().bak.guven, iyi = sans(b ? b.yet / 110 : 0.35); popEkle(iyi ? 2 : -7); ynHaber("sosyal", iyi ? "Yardım saatinde ulaştı" : "Yardım üç gün gecikti", iyi ? "Koordinasyon merkezi gece gündüz çalıştı." : "Köy yollarında kamyon kuyruğu var.", iyi ? "iyi" : "kotu", "Neden orada değildi?", ynHep(iyi ? 2 : -7)); return iyi ? `Harita başında kırk saat geçti.${b ? ` ${b.ad} ${b.soyad} işini iyi biliyor.` : ""}` : "Harita başında her şey yolundaydı. Köyde değildi."; } }] },
  { id: "yn-kulis", w: 3, k: (s) => ynO(s, (h) => Object.values(h.bak).some((b) => b && b.huy === "hirsli" && b.sad < 55)), b: "Kulislerde bir isim", m: () => { S._ynB = ynBk((b) => b.huy === "hirsli" && b.sad < 55); const b = ynBad(); return `${b.ad} ${b.soyad} partide akşam yemekleri veriyormuş. Tatlıdan sonra senin koltuğun konuşuluyormuş.`; }, s: [
    { a: "Yemeğe habersiz git", f: () => { const b = ynBad(); b.sad = kis(b.sad + 12); popEkle(1); return "Kapıdan girince çatallar havada kaldı. Baklavayı sen dağıttın, konu kapandı."; } },
    { a: "Görevden al", f: () => { const b = ynKov(); const h = ynHaz(); h.ak = Math.max(200, h.ak - rnd(4, 14)); ynHaber("kabine", "Yemek pahalıya geldi", `${b ? `${b.ad} ${b.soyad}` : "Bakan"} görevden alındı, birkaç vekil partiden ayrıldı.`, "olay", "Menüde istifa vardı", null); return "Koltuğun rahatladı ama meclisteki sıraların biraz seyreldi."; } },
    { a: "Bilmiyormuş gibi yap", f: () => { const b = ynBad(); b.sad = kis(b.sad - 10); return "Yemekler haftada ikiye çıktı."; } }] },
);
function ynGuven(e) {
  const h = ynHaz(), sy = S.siyaset, oy = Math.round(kis(h.ak * 0.97 + h.it * (sy.pop < 32 ? 0.7 : 0.9) + e, 180, 560));
  if (oy >= 301) { popEkle(4); st("mutluluk", 6); ynHaber("meclis", `Hükûmet ${oy} oyla ayakta`, "Güven oylaması gece yarısı bitti.", "iyi", "Bu seferlik", ynHep(2)); return { m: `${oy} evet. Salonda bir uğultu, sende uzun bir nefes. Hükûmet ayakta.`, t: "iyi" }; }
  const y = h; delete sy.yn; sy.m = 6; popEkle(-6); st("mutluluk", -14); ynBitir(y); if (yigin.length) sayfaKapat();
  return { m: `${oy} evet, 301 gerekiyordu. Hükûmetin düştü. Partinin genel başkanı olarak muhalefete geçtin.`, t: "kotu" };
}
/* aynı gün içinde görev biterse bekleyen pencere boşa düşmesin */
for (const o of OLAYLAR) if (/^yn-/.test(o.id)) for (const x of o.s) { const f = x.f; x.f = () => (ynHaz() ? f() : "Artık o masada başkası oturuyor. Karar ona kaldı."); }
