"use strict";
/* Aile şirketi: atölyeden uluslararası holdinge, kuşaktan kuşağa.
   Zengin ailede doğanın anne ya da babası şirketi yönetir (S.asir); başa geçince şirket senin olur (S.varlik, tip "sirket").
   Para tutarları 2026 sonu fiyatıyladır ve S.fiyat ile çarpılmamıştır.
   Ölümde satılmaz: isAktar / isAktarBitir öteki işletmelerle birlikte yeni hayata taşır. */

const IS_TIP = new Set(["isletme", "otel", "kumarhane", "kulup", "sirket"]);
/* büyüklük: olağan yıllık ciro, çalışan, müdür maaşı (aylık), yönetim giderinden önceki kâr oranı */
const SR_KAD = [
  { ad: "Atölye", ciro: 12e6, kisi: 14, maas: 32e3, brut: 0.335 }, { ad: "Fabrika", ciro: 60e6, kisi: 70, maas: 55e3, brut: 0.215 }, { ad: "Orta ölçekli şirket", ciro: 280e6, kisi: 310, maas: 100e3, brut: 0.165 },
  { ad: "Büyük şirket", ciro: 1.2e9, kisi: 1250, maas: 180e3, brut: 0.145 }, { ad: "Holding", ciro: 5e9, kisi: 4800, maas: 330e3, brut: 0.135 }, { ad: "Uluslararası holding", ciro: 2e10, kisi: 17500, maas: 600e3, brut: 0.13 },
];
const SR_YAT = 0.36; // bir üst büyüklüğe geçmenin bedeli: yeni cironun oranı
/* k: ilk iki büyüklüğün bu işteki adı; u: geliştirilebilecek ürünler; iyi/kotu: yılın haberi */
const SR_SEK = {
  gida: { ad: "Gıda", r: "#b5421c", k: ["İmalathane", "Gıda fabrikası"], risk: 0.07, marj: -0.01, u: ["ev yapımı reçel", "yulaflı bisküvi", "tam buğday makarna", "nar ekşisi", "çocuklar için meyve püresi"], iyi: "Bir market zinciri ürünlerinizi bütün şubelerine koydu.", kotu: "Buğday ve şeker fiyatı bir yılda ikiye katlandı." },
  tekstil: { ad: "Tekstil", r: "#7a3b78", k: ["Dikim atölyesi", "Tekstil fabrikası"], risk: 0.11, marj: 0, u: ["organik pamuk tişört", "yıkanınca bozulmayan gömlek", "hafif mont", "ev tekstili serisi", "spor çorap"], iyi: "Bir Avrupa mağazası sezonun bütün gömleklerini sizden istedi.", kotu: "Yurt dışından gelen ucuz mal siparişleri kesti." },
  insaat: { ad: "İnşaat", r: "#8a5a1c", k: ["Küçük müteahhitlik", "İnşaat şirketi"], risk: 0.17, marj: 0.02, u: ["depreme dayanıklı konut projesi", "bahçeli site", "öğrenci yurdu", "eski binaları güçlendirme hizmeti", "ahşap ev"], iyi: "Site daha temelden bitmeden satıldı.", kotu: "Demir ve çimento zamlandı, iki şantiye yavaşladı." },
  lojistik: { ad: "Lojistik", r: "#1f5f8a", k: ["Üç kamyonluk filo", "Lojistik merkezi"], risk: 0.09, marj: -0.01, u: ["soğuk zincir taşımacılığı", "aynı gün teslimat", "elektrikli dağıtım filosu", "liman deposu", "köy köy kargo ağı"], iyi: "İki büyük mağaza taşıma işini size verdi.", kotu: "Akaryakıt zammı bütün hesapları bozdu." },
  teknoloji: { ad: "Teknoloji", r: "#2b57b0", k: ["Küçük yazılım ekibi", "Yazılım şirketi"], risk: 0.2, marj: 0.05, u: ["esnaf için stok programı", "akıllı ev sistemi", "okul uygulaması", "fabrikalar için arıza tahmini", "sesli asistan"], iyi: "Uygulamanız bir ayda bir milyon telefona indi.", kotu: "Üç kıdemli yazılımcı aynı hafta yurt dışına gitti." },
  mobilya: { ad: "Mobilya", r: "#6d4a2a", k: ["Marangoz atölyesi", "Mobilya fabrikası"], risk: 0.09, marj: 0, u: ["küçük evler için katlanır masa", "geri dönüşümlü sandalye", "çocuk odası serisi", "el oyması kapı", "ofis koltuğu"], iyi: "Bir otel zinciri bütün odalarını sizin mobilyanızla döşedi.", kotu: "Kereste fiyatı yükseldi, siparişler gecikti." },
  kozmetik: { ad: "Kozmetik", r: "#a53a5c", k: ["Sabun atölyesi", "Kozmetik fabrikası"], risk: 0.13, marj: 0.03, u: ["zeytinyağlı sabun", "güneş kremi", "lavanta kolonyası", "saç bakım serisi", "alerjisi olanlar için krem"], iyi: "Bir güzellik videosu yüzünden stoklar iki günde bitti.", kotu: "Bir ürününüz hakkında çıkan şikâyetler satışı düşürdü." },
  enerji: { ad: "Enerji", r: "#2f6f4f", k: ["Güneş paneli ekibi", "Güneş enerjisi şirketi"], risk: 0.14, marj: 0.02, u: ["çatı için güneş paneli", "köy bataryası", "rüzgâr türbini bakımı", "araç şarj istasyonu", "sulama için güneş pompası"], iyi: "Üç belediye çatılarını sizin panellerinizle kapladı.", kotu: "Panel ithalatına yeni vergi geldi." },
  turizm: { ad: "Turizm", r: "#13747d", k: ["Aile pansiyonu", "Otel işletmesi"], risk: 0.16, marj: 0.02, u: ["kış tatili paketi", "sessiz tatil köyü", "gastronomi turu", "yatla koy gezisi", "yayla evleri"], iyi: "Sezon mayısta başladı, ekimde bitti. Boş oda kalmadı.", kotu: "Turizm sezonu kötü geçti, rezervasyonların üçte biri iptal oldu." },
};
const SR_ROL = {
  gm: { ad: "Genel müdür", kat: 1.6, kad: 0, d: "Her bölümü biraz iyi eder, sen yokken şirketi yürütür" },
  uretim: { ad: "Üretim müdürü", kat: 1, kad: 0, d: "Kaliteyi yükseltir, malzeme israfını keser" }, satis: { ad: "Satış müdürü", kat: 1, kad: 0, d: "Müşteri bulur, pazar payını büyütür" },
  mali: { ad: "Mali işler müdürü", kat: 1, kad: 0, d: "Kârı korur, borcu ucuza bulur, hırsızlığı fark eder" }, ik: { ad: "İnsan kaynakları müdürü", kat: 1, kad: 1, d: "Çalışanı mutlu tutar, aile kavgasını şirketten uzak tutar" },
  arge: { ad: "Ürün geliştirme müdürü", kat: 1, kad: 2, d: "Yeni ürünleri o çıkarır" },
};
const SR_AGIR = ["Gece yarısı depoda yangın çıktı. Kimseye bir şey olmadı ama üç aylık mal kül oldu.", "En büyük müşteriniz iflas etti, alacağınız bir dosyada kaldı.", "Döviz bir haftada fırladı, yabancı parayla alınan her şey ikiye katlandı.", "Ülkede işler durdu. Siparişlerin yarısı iptal edildi.", "Rakipleriniz birleşti ve fiyatları maliyetin altına çekti."];
const SR_TEM = [["Dağıtma", 0, "Kârın hepsi şirkette kalır, büyüme hızlanır"], ["Az", 0.25, "Kârın dörtte biri ortaklara"], ["Yarı yarıya", 0.5, "Kârın yarısı ortaklara"], ["Çoğunu dağıt", 0.75, "Cebin dolar, şirket yavaş büyür"]];
/* başkanın kendi maaşı: katı, çalışanların morali (hedef puanı) */
const SR_MK = [["Sembolik", 0.4, 3], ["Piyasa ayarında", 1, 0], ["Yüksek", 1.7, -5], ["Dudak uçuklatan", 2.8, -13]], SR_HUZUR = 0.35;
const SR_BABA = { "iş insanı": ["gida", "tekstil", "teknoloji", "kozmetik", "lojistik"], "müteahhit": ["insaat"], "fabrika sahibi": ["gida", "tekstil", "mobilya", "kozmetik"], "otel sahibi": ["turizm"], "ihracatçı": ["tekstil", "gida", "mobilya", "lojistik"] };
/* başkanın işi: iş listesinde görünmez */
if (!MESLEKLER.some((m) => m.id === "sirbas")) MESLEKLER.push({ id: "sirbas", ad: "Şirket başkanı", eg: 9, gizli: 1, secim: 1, maas: 95000, un: ["Yönetim kurulu başkanı"], kurum: ["Aile şirketi"] });
const SR_BMAAS = [60e3, 120e3, 190e3, 360e3, 700e3, 1.3e6];

/* ================= küçük sorgular ================= */
const srL = () => (S && S.varlik ? S.varlik.filter((v) => v.tip === "sirket") : []);
const srBenim = () => srL().find((v) => v.bas === "ben");
const srYil = () => S.dogum + S.yas;
const srHisse = (v) => Math.max(0, Math.round((100 - v.ort.reduce((t, o) => t + o.o, 0)) * 10) / 10);
const srKadAd = (v) => (v.kad < 2 ? SR_SEK[v.sek].k[v.kad] : SR_KAD[v.kad].ad);
const srBaz = (v) => SR_KAD[v.kad].ciro * v.ramp;
const srRol = (v, r) => v.ekip.find((p) => p.rol === r);
const srRoller = (v) => Object.keys(SR_ROL).filter((r) => SR_ROL[r].kad <= v.kad);
/* oyuncu şirketin başında ve işini yapabiliyor mu */
const srBasta = (v) => v.bas === "ben" && !v.vekil && S.yas >= 18 && !S.hapis && !S.asker;
const srTam = () => !!(S.is && S.is.id === "sirbas");
const srKidem = (v) => Math.max(0, S.yas - (v.basYas == null ? S.yas : v.basYas));
const srBenYt = (v) => kis(Math.round(22 + S.st.zeka * 0.36 + Math.min(20, srKidem(v) * 1.5) + S.egitim * 1.6 + (["isletme", "iktisat", "ekonomi"].includes(S.bolum) ? 6 : 0) + (v.haz || 0) * 0.12), 10, 97);
const srTamB = (v) => srTam() && S.is.sid === v.sid;
const srBasYt = (v) => (srBasta(v) ? Math.round(srBenYt(v) * (srTamB(v) ? 1 : 0.8)) : v.bas !== "ben" && v.bk ? v.bk.yt : 0);
function srYt(v, r) {
  const p = srRol(v, r);
  if (r === "gm") { const b = srBasYt(v), g = p ? p.yt : 0; return b || g ? kis(Math.max(b, g) + (b && g ? Math.min(b, g) * 0.08 : 0)) : 28; }
  return p ? kis(p.yt * (0.86 + kis(p.sad) / 700)) : 25;
}
const srAdil = (v, r, yt) => Math.round((SR_KAD[v.kad].maas * SR_ROL[r].kat * (0.62 + yt / 130)) / 500) * 500;
const srBosK = (v) => (v.kad ? 0.022 : 0.014); // boş koltuğun cirodan götürdüğü
const srBMaas = (v) => SR_BMAAS[v.kad];
/* oyuncunun aylığı: tam zamanlı başkansa maaş, başka işi varsa daha küçük bir başkanlık ücreti */
const srMaasim = (v) => Math.round((srBMaas(v) * SR_MK[v.mk == null ? 1 : v.mk][1]) / 500) * 500, srUcret = (v) => (!srBasta(v) || srTamB(v) ? 0 : Math.round((srMaasim(v) * SR_HUZUR) / 500) * 500);
const srMaasY = (v) => (v.ekip.reduce((t, p) => t + p.maas, 0) + (srBasta(v) ? (srTamB(v) ? S.is.maas : srUcret(v)) : v.bas !== "ben" ? srBMaas(v) : 0)) * 15; // vergi ve primle on beş ay
const srOrtKar = (v) => { const g = v.gecmis.slice(-3); return g.length ? g.reduce((t, x) => t + x.kar, 0) / g.length : 0; };
const srToplam = (v) => Math.max(0, srBaz(v) * 0.22 + Math.max(0, srOrtKar(v)) * 2.4 + v.kasa - v.borc);
const srDeg = (v) => (v.deger = Math.round((srToplam(v) * srHisse(v)) / 100));
const srLimit = (v) => srBaz(v) * SR_YAT * 0.75; // bankaların verebileceği en çok toplam borç
const srOran = (v) => v.borc / (srBaz(v) * SR_YAT);
const srTL = (n) => (n < 0 ? "−" : "") + kisaTL(Math.abs(n) * S.fiyat);
const srKimlik = (p) => ({ ad: p.ad, soyad: p.soyad, cins: p.cins, gor: p.gor });
const srKisiMi = (p) => (p.kid ? kisi(p.kid) : null);
const srYas = (p) => srYil() - p.dog;
/* çalışanın oyuncuya göre akrabalığı */
const srBag = (p) => { const k = srKisiMi(p); return k ? (typeof iliskiAd === "function" ? iliskiAd(k) : "") : p.bag || ""; };
const srAileMi = (p) => !!(p.kid || p.bag);
const srBaskan = (v) => (v.bas === "ben" ? { ad: S.ad, soyad: S.soyad, cins: S.cins, gor: S.gor } : v.bk);
const srNesil = (n) => ["", "Birinci", "İkinci", "Üçüncü", "Dördüncü", "Beşinci", "Altıncı", "Yedinci", "Sekizinci"][n] || `${n}.`;

/* ================= kuruluş ================= */
function srYeni(o) {
  const v = { tip: "sirket", sid: "s" + Math.random().toString(36).slice(2, 8), ad: o.ad, sek: o.sek, kur: o.kur == null ? srYil() : o.kur, bas: "ben", tb: srYil(), nes: 1, kad: o.kad || 0, ramp: 1, kasa: 0, borc: 0, itibar: 42, kalite: 48, moral: 60, pazar: 32, kol: [], ort: [], ekip: [], tem: 2, s2: 1, kriz: 0, tar: [], gecmis: [], not: [], toplam: 0, deger: 0, pn: 0, ...o.ek };
  return v;
}
function srProf(v, rol, yt) { const cins = sans(0.5) ? "E" : "K", y = kis(Math.round(yt), 20, 96); return { id: ++v.pn, ad: adSec(cins), soyad: sec(SOYADLAR), cins, gor: gorunusUret(cins), dog: srYil() - rnd(30, 56), rol, yt: y, tav: kis(y + rnd(4, 18), 0, 98), sad: rnd(52, 76), maas: srAdil(v, rol, y), yil: 0 }; }
/* aileden biri işe ne kadar yatkın: zekâ, eğitim, yaş */
function srKisiYt(k) { const e = k.egitim != null ? k.egitim : k.tip === "es" || k.tip === "kardes" ? 3 : 2, y = Math.max(0, k.yas - 22); return kis(Math.round(16 + (k.zeka || 50) * 0.34 + e * 2.6 + Math.min(16, y * 0.45)), 8, 88); }
function srAileden(v, k, rol) { const yt = srKisiYt(k); return { id: ++v.pn, kid: k.id, ad: k.ad, soyad: k.soyad, cins: k.cins, gor: k.gor, dog: srYil() - k.yas, rol, yt, tav: kis(Math.round(46 + (k.zeka || 50) * 0.5), yt + 5, 98), sad: kis(Math.round(k.yakinlik * 0.7 + 20)), maas: srAdil(v, rol, Math.max(yt, 45)), yil: 0 }; }
/* işe başlayan aile üyesinin eski işi saklanır, ayrılırsa ona döner */
const SR_IS_AD = { gm: "genel müdürü", uretim: "üretim müdürü", satis: "satış müdürü", mali: "mali işler müdürü", ik: "insan kaynakları müdürü", arge: "ürün geliştirme müdürü" };
function srIseBagla(v, p) { const k = srKisiMi(p); if (!k) return; if (!k.sir) k.esIs = { meslek: k.meslek, maas: k.maas, isId: k.isId, unvanI: k.unvanI }; k.sir = v.sid; k.meslek = `${v.ad} ${SR_IS_AD[p.rol]}`; k.issiz = 0; k.emekli = 0; if (k.tip === "es" || k.tip === "cocuk") k.maas = p.maas; if (k.tip === "cocuk") k.isId = null; }
function srIstenAyir(v, p) { v.ekip = v.ekip.filter((q) => q !== p); const k = srKisiMi(p); if (!k || k.sir !== v.sid) return; const e = k.esIs || {}; delete k.sir; delete k.esIs; k.meslek = e.meslek || "işsiz"; if (k.tip === "es" || k.tip === "cocuk") k.maas = e.maas || 0; if (k.tip === "cocuk") { k.isId = e.isId || null; if (e.unvanI != null) k.unvanI = e.unvanI; if (!k.isId) k.issiz = 1; } }
/* şirket kapanınca ya da satılınca herkes eski işine döner */
const srDagit = (v) => { for (const p of [...v.ekip]) srIstenAyir(v, p); if (S.is && S.is.sid === v.sid) isBirak(); };
/* çalışabilecek akrabalar */
const srAdaylar = (v) => S.kisiler.filter((k) => k.canli && ["es", "cocuk", "kardes", "anne", "baba"].includes(k.tip) && k.yas >= 18 && k.yas < 70 && !k.sir && !k.okuyor && !k.isletme && !v.ekip.some((p) => p.kid === k.id) && !(v.bk && v.bk.kid === k.id));
const srRandevu = (k) => k.tip === "anne" || k.tip === "baba" ? 0.12 : 0;
/* teklifi kabul eder mi: yakınlık, bugünkü maaşı ve hâli */
const srKabul = (v, k, rol) => kis(0.34 + (k.yakinlik - 40) / 90 + (!k.meslek || /işsiz|ev hanımı|emekli/.test(k.meslek) ? 0.25 : 0) + (k.maas ? (srAdil(v, rol, Math.max(45, srKisiYt(k))) / k.maas - 1.1) * 0.3 : 0.05) + v.kad * 0.06 - srRandevu(k), 0.03, 0.98);

/* ================= yönetime geçme ================= */
function srIsim(v) { return v.ad; }
/* başkanlık işini ver: yarı zamanlı iş dışındaki işini bırakır */
function srIsAl(v) { if (S.is && S.is.id === "sirbas") { S.is.kurum = v.ad; S.is.sid = v.sid; S.is.maas = srMaasim(v); return; } if (S.is) isBirak(); const m = meslekBul("sirbas"); S.is = { id: m.id, unvan: m.un[0], kurum: v.ad, sid: v.sid, sv: 0, maas: srMaasim(v), perf: 60, yil: 0, yarim: false }; }
function srBasKapat(v, neden) { const b = srBaskan(v); if (!b) return; v.tar.push({ ...srKimlik(b), bas: v.tb, son: srYil(), neden }); v.tar = v.tar.slice(-14); }
/* k: "ben" | kişi | { ad, soyad, cins, gor, yt } (dışarıdan) */
function srBasYap(v, k, neden, sus) {
  if (!sus) srBasKapat(v, neden); v.tb = srYil();
  if (k === "ben") { v.bas = "ben"; v.bk = null; v.basYas = S.yas; v.vekil = 0; return; }
  const e = k.id ? v.ekip.find((q) => q.kid === k.id) : null; if (e) v.ekip = v.ekip.filter((q) => q !== e);
  v.bas = "oteki"; v.bk = { ...srKimlik(k), kid: k.id || null, dog: srYil() - (k.yas || 45), yt: e ? kis(e.yt + 4) : k.yt || srKisiYt(k) };
  if (k.id) { if (!k.sir) k.esIs = { meslek: k.meslek, maas: k.maas, isId: k.isId, unvanI: k.unvanI }; k.sir = v.sid; k.meslek = `${v.ad} başkanı`; if (k.tip === "cocuk" || k.tip === "es") k.maas = srBMaas(v); if (k.tip === "cocuk") k.isId = null; }
}

/* ================= aile büyüğünün yönettiği şirket ================= */
const srPatron = () => aileBuyuk().find((p) => p.tip === "baba" && AL_PATRON.includes(p.meslek)) || aileBuyuk().find((p) => AL_PATRON.includes(p.meslek));
function asirKur(o = {}) {
  const p = o.p || srPatron(); if (!p) return null; const sek = sec(SR_BABA[p.meslek] || SR_BABA["iş insanı"]), y = srYil(), Q = SR_SEK[sek], r = Math.random(), kad = o.kad != null ? o.kad : r < 0.45 ? 1 : r < 0.86 ? 2 : 3;
  const dede = !o.yeni && kad >= 2 ? sans(0.75) : !o.yeni && sans(0.35), gen = o.yeni ? 1 : dede ? 2 : 1, pb = o.yeni ? y - rnd(3, 8) : y - rnd(6, Math.max(7, Math.min(24, p.yas - 24))), kur = dede ? pb - rnd(18, 34) : pb;
  const v = srYeni({ ad: o.ad || `${S.soyad} ${sec([Q.ad, Q.ad, kad >= 3 ? "Holding" : Q.ad, "Kardeşler"])}`, sek, kad, kur, ek: { bas: "oteki", tem: 1, tb: pb, nes: gen, kalite: rnd(50, 66), moral: rnd(50, 68), pazar: rnd(44, 60), itibar: rnd(48, 66), borc: Math.round(SR_KAD[kad].ciro * rnd(2, 9) / 100), kasa: Math.round(SR_KAD[kad].ciro * rnd(2, 6) / 100) } });
  v.bk = { ...srKimlik(p), kid: p.id, dog: y - p.yas, yt: rnd(54, 74) };
  if (dede) { const c = sans(0.8) ? "E" : "K"; v.tar.push({ ad: adSec(c), soyad: S.soyad, cins: c, gor: gorunusUret(c, p.gor), bas: kur, son: pb, neden: "emekli" }); }
  for (const rl of srRoller(v)) if (rl !== "gm" && sans(0.85)) { const q = srProf(v, rl, rnd(48, 68)); q.yil = rnd(1, 9); v.ekip.push(q); }
  for (let i = 5; i > 0; i--) { const c = SR_KAD[kad].ciro * (0.86 + Math.random() * 0.28); v.gecmis.push({ y: y - i, ciro: Math.round(c), kar: Math.round(c * (0.03 + Math.random() * 0.09)) }); }
  srDeg(v); return (S.asir = v);
}
/* yeni hayat ve eski kayıtlar: zengin, işi olan ailenin gerçek bir şirketi olsun */
KUR_KANCA.push((s) => {
  if (s !== S) return; for (const v of srL()) { srDuzelt(v); if (!v.s2) {
    v.s2 = 1; const n = v.bas === "ben" ? Math.round(v.gecmis.reduce((t, g) => t + (g.y > v.tb && g.kar > 0 ? g.kar * SR_TEM[v.tem][1] : 0), 0)) : 0;
    if (n >= 1000) { /* v33'te ödenmeyen kâr payları kasaya döner */ v.kasa += n; srDeg(v); kayit(`${ek(v.ad, "in")} ödenmemiş kâr payları kasaya kondu: ${srTL(n)}. Şirket sayfasından kendine alabilirsin.`, "para"); } if (v.tem === 1) v.tem = 2; } } if (s.asir) srDuzelt(s.asir);
  if (s.asirB) return; s.asirB = 1; const ai = s.is && s.is.id === "aileis";
  if (!(s.nesil > 1 && !ai) && s.sinif === "varlikli" && aileBuyuk().length) { let p = srPatron(); if (!p && ai) { p = aileBuyuk()[0]; p.meslek = "iş insanı"; } if (p) { const v = asirKur({ p, ad: ai ? s.is.kurum : null }); if (v && ai) { s.is.sid = v.sid; } } }
});
function srDuzelt(v) { for (const [a, b] of [["kol", []], ["ort", []], ["ekip", []], ["tar", []], ["gecmis", []], ["not", []], ["kriz", 0], ["pn", 0], ["tem", 1], ["ramp", 1]]) if (v[a] == null) v[a] = b; if (v.bas !== "ben" && !v.bk) v.bas = "ben"; }

/* ================= yıl hesabı ================= */
/* şirketin bir yılı; kim yönetirse yönetsin aynı hesap */
function srYilHesap(v) {
  const K = SR_KAD[v.kad], Q = SR_SEK[v.sek], not = [], yon = (h, x, k = 0.34) => kis(Math.round(x + (h - x) * k + rnd(-3, 3)), 3, 100), gm = srYt(v, "gm"), u = srYt(v, "uretim"), s = srYt(v, "satis"), m = srYt(v, "mali"), ik = v.kad >= 1 ? srYt(v, "ik") : 52, ar = v.kad >= 2 ? srYt(v, "arge") : 50;
  if (!srBasta(v) && sans(0.3)) v.sonU = srYil(); const esk = srYil() - (v.sonU || v.tb) > 5; if (esk && (srYil() - (v.sonU || v.tb)) % 4 === 2) not.push("Ürünleriniz eskidi. Müşteriler yenisini rakipte buluyor.");
  v.kalite = yon(18 + u * 0.44 + ar * 0.18 + gm * 0.1 - (esk ? 14 : 0), v.kalite); v.moral = yon(24 + ik * 0.4 + gm * 0.18 + (v.kriz ? -10 : 0) + (srBasta(v) ? SR_MK[v.mk == null ? 1 : v.mk][2] : 0), v.moral); v.pazar = yon(6 + s * 0.42 + v.kalite * 0.24 + v.itibar * 0.14 + gm * 0.08 - v.kad * 1.5 - (esk ? 14 : 0), v.pazar); v.itibar = yon(12 + v.kalite * 0.48 + v.moral * 0.22 + (v.kad > 2 ? 4 : 0), v.itibar);
  let sok = 1; const az = 1 - Math.min(0.45, v.kol.length * 0.15), r = Math.random(); if (r < 0.13) { sok = 1.09 + Math.random() * 0.09; not.push(Q.iyi); } else if (r < 0.25) { sok = 1 - (0.08 + Math.random() * 0.12) * az; not.push(Q.kotu); }
  else if (r < 0.31) { sok = 1 - (0.22 + Math.random() * 0.2) * az * (1.25 - m / 200); not.push(sec(SR_AGIR)); v.agir = srYil(); }
  const tal0 = (0.5 + v.pazar / 108) * (0.87 + v.kalite / 380), tal = (tal0 > 1 ? 1 + (tal0 - 1) * 0.55 : tal0) * (1 + (Math.random() * 2 - 1) * Q.risk * az) * sok * (1 + 0.05 * v.kol.length) * (esk ? 0.95 : 1), ciro = srBaz(v) * tal, maas = srMaasY(v), sabit = 0.42, bos = srRoller(v).filter((q) => q !== "gm" && !srRol(v, q)).length;
  const marj = K.brut + Q.marj + (m - 50) * 0.0009 + (u - 50) * 0.0008 + (gm - 50) * 0.0008 + (v.moral - 50) * 0.0006 + (v.kalite - 50) * 0.0004; let kar = ciro * (marj + sabit) - srBaz(v) * (sabit + bos * srBosK(v)) - maas - v.borc * (0.13 - m * 0.0004);
  if (!srRol(v, "mali") && sans(0.07)) { const n = srBaz(v) * 0.03; kar -= n; not.push(`Defterlere bakan kimse yoktu. Kasadan ${srTL(n)} eksildiği yıl sonunda anlaşıldı.`); }
  const brutKar = kar; if (kar > 0) kar *= 0.75; let tem = kar > 0 && v.kriz < 2 ? kar * SR_TEM[v.tem][1] : 0; v.ciro = Math.round(ciro); v.kar = Math.round(kar); v.toplam += v.kar; v.kasa += kar - tem;
  /* koltukta başkası varken kasada biriken para da ortaklara dağıtılır */ if (S.asir !== v && !srBasta(v) && !v.kriz) { const x = Math.min(v.kasa * 0.5, (v.kasa - v.borc - srBaz(v) * 0.12) * 0.5); if (x > srBaz(v) * 0.003) { tem += x; v.kasa -= x; } }
  if (v.kasa < 0) { v.borc += -v.kasa * 1.02; v.kasa = 0; } v.kasa = Math.round(v.kasa); v.borc = Math.round(v.borc); v.ramp = Math.min(1, v.ramp + 0.15);
  v.gecmis = [...v.gecmis, { y: srYil(), ciro: v.ciro, kar: v.kar }].slice(-14); if (v.kar < 0) v.zar = (v.zar || 0) + 1; else v.zar = 0;
  const o = srOran(v); if (o > 0.8) v.kriz++; else if (o < 0.55 && v.kriz) v.kriz--;
  srEkipYil(v, not); srDeg(v); return { ciro, kar, tem, brutKar, not, bat: v.kriz >= 4 || o > 1.7 };
}
function srEkipYil(v, not) {
  for (const p of [...v.ekip]) {
    const k = srKisiMi(p); if (p.kid && (!k || !k.canli)) { v.ekip = v.ekip.filter((q) => q !== p); continue; }
    p.yil++; if (k) { p.ad = k.ad; p.soyad = k.soyad; p.gor = k.gor; } const y = srYas(p); if (p.yt < p.tav) p.yt = Math.min(p.tav, p.yt + rnd(0, 3) + (p.yil <= 3 ? 1 : 0)); if (p.egt) { p.egt--; p.yt = kis(p.yt + 3); }
    p.sad = kis(Math.round(p.sad + (p.maas / srAdil(v, p.rol, p.yt) - 1) * 26 + (v.moral - 52) / 14 + (k ? (k.yakinlik - 55) / 12 : 0) + rnd(-4, 3)));
    if (y >= (srAileMi(p) ? 74 : 66)) { srIstenAyir(v, p); if (k) k.meslek = "emekli"; not.push(`${SR_ROL[p.rol].ad} ${p.ad} ${p.yil} yılın ardından emekli oldu.`); }
    else if (p.sad < 22 && sans(k ? 0.35 : 0.6)) { srIstenAyir(v, p); if (k) yakin(k, -8); not.push(k ? `${srBag(p)} ${p.ad} "Bu şirkette bana yer yokmuş" deyip kartını masaya bıraktı.` : `${SR_ROL[p.rol].ad} ${p.ad} ${p.soyad} rakibe geçti.`); }
  }
  /* genel müdür ya da başka bir başkan boş kalan koltukları doldurur */
  if ((v.bas !== "ben" || v.vekil || !srBasta(v)) && (srRol(v, "gm") || v.bas !== "ben")) for (const r of srRoller(v)) if (r !== "gm" && !srRol(v, r) && sans(0.7)) { const q = srProf(v, r, rnd(42, 64)); v.ekip.push(q); }
}

/* ---- yıl akışı: öncesi (hesap), gelir (temettü), sonrası (kriz ve koltuk) ---- */
let srSon = [];
ONCE_KANCA.push(() => {
  srSon = []; if (S.is && S.is.id === "sirbas") { S.is.perf = Math.max(55, S.is.perf); const v = srL().find((q) => q.sid === S.is.sid); if (!v || v.bas !== "ben") isBirak(); else S.is.maas = srMaasim(v); }
  for (const v of [...srL()]) { const o = srHisse(v), R = srYilHesap(v); v.not = R.not; srSon.push({ v, o, R, u: srUcret(v) }); if (srBasta(v)) v.haz = Math.max(0, (v.haz || 0) - 1); if (R.kar > 0 && v.bas === "ben") rozetVer("patron"); }
  if (S.asir) { const v = S.asir, k = kisi(v.bk && v.bk.kid); if (k) v.bk.yt = kis(v.bk.yt + (k.yas < 58 ? rnd(0, 1) : -rnd(0, 1)), 20, 90); const R = srYilHesap(v); v.not = R.not; if (v.kad < 4 && v.kasa > SR_KAD[v.kad + 1].ciro * SR_YAT * 0.5 && v.pazar > 58 && !v.kriz && sans(0.35)) { srBuyut(v, Math.max(0, SR_KAD[v.kad + 1].ciro * SR_YAT - v.kasa)); kayit(`${v.ad} büyüdü: artık ${srKadAd(v).toLocaleLowerCase("tr")}.`, "iyi"); } if (v.kriz && v.borc > v.kasa) { const n = Math.min(v.kasa, v.borc); v.kasa -= n; v.borc -= n; } asirAkis(v, R); }
});
gelirKanca((f) => {
  let n = 0; const L = []; for (const { v, o, R, u } of srSon) {
    const t = R.bat ? 0 : (R.tem * o) / 100; n += t; v.cep = { y: srYil(), t: Math.round(t), m: (srTamB(v) ? S.is.maas : u) * 12 };
    L.push(`${v.ad}: ciro ${srTL(R.ciro)}, ${R.kar >= 0 ? "net kâr" : "zarar"} ${srTL(Math.abs(R.kar))}. ${t >= 1 ? `Kâr payı olarak cebine ${tl(t * f)} girdi.` : R.kar <= 0 ? "Bu yıl kâr payı yok." : v.kriz >= 2 ? "Borç alarmı yüzünden kâr dağıtılmadı." : v.tem ? "" : "Kâr dağıtılmadı, hepsi kasada kaldı."}`.trim()); R.not.forEach((x) => kayit(`${v.ad}: ${x}`, "olay"));
  } return L.length ? { n: n * f, not: L.join(" ") } : null;
}, "Şirketten kâr payın");
gelirKanca((f) => { const n = srSon.reduce((t, x) => t + x.u * 12, 0); srSon = []; return n ? { n: n * f } : null; }, "Şirketten başkanlık ücretin");
YIL_KANCA.push(() => { for (const { v, R } of srSon) if (S.varlik.includes(v)) { if (R.bat) srBatti(v); else if (v.kriz && v.bas === "ben" && srBasta(v)) srKrizSor(v); else srYilOlay(v); } /* srSon burada silinmez: gelir hesabı bundan sonra yapılır */ });

/* ================= büyüme, para, ortaklar ================= */
const srBuyutF = (v) => (v.kad < SR_KAD.length - 1 ? SR_KAD[v.kad + 1].ciro * SR_YAT : 0);
function srBuyut(v, kredi) { const f = srBuyutF(v); v.borc += Math.round(kredi); v.kasa = Math.max(0, Math.round(v.kasa + kredi - f)); v.kad++; v.ramp = 0.55; v.pazar = kis(Math.round(v.pazar * 0.86)); v.moral = kis(v.moral - 2); if (S.is && S.is.sid === v.sid && S.is.id === "sirbas") S.is.maas = srMaasim(v); srDeg(v); }
/* hisse ekleme: aynı kişiye ait paylar birleşir */
function srOrtEkle(v, o) { const e = v.ort.find((x) => (o.kid ? x.kid === o.kid : !x.kid && x.t === o.t && x.ad === o.ad)); if (e) e.o = Math.round((e.o + o.o) * 10) / 10; else v.ort.push({ ...o, o: Math.round(o.o * 10) / 10 }); v.ort = v.ort.filter((x) => x.o >= 0.1); }
/* kişisel borç yüzünden haciz: şirket kapanmaz, hissenin bir bölümü satılır */
function srHaciz(v) {
  const T = srToplam(v), h = srHisse(v); if (T < 1000 || h < 0.2) return false; const ger = (-S.para / S.fiyat / 0.75 / T) * 100, o = Math.min(h, Math.max(0.2, Math.ceil(ger * 10) / 10)); srOrtEkle(v, { t: "ortak", ad: "İcradan alan ortak", o }); para(Math.round(T * (o / 100) * 0.75 * S.fiyat)); srDeg(v);
  if (srHisse(v) < 0.2) { srDagit(v); S.varlik = S.varlik.filter((x) => x !== v); kayit(`İcra, ${ek(v.ad, "de")}ki bütün hisseni sattı. Tabelada hâlâ soyadın var ama şirket artık senin değil.`, "kotu"); } else kayit(`İcra, ${ek(v.ad, "de")}ki hissenin yüzde ${NF1.format(o)} kadarını borcuna karşılık sattı.`, "kotu"); return true;
}
function srBatti(v) {
  const n = srNesil(v.nes).toLocaleLowerCase("tr"); srBasKapat(v, "iflas"); srDagit(v); S.varlik = S.varlik.filter((x) => x !== v); S.batan = [...(S.batan || []), { ad: v.ad, kur: v.kur, son: srYil(), nes: v.nes }].slice(-6); st("mutluluk", -20);
  const m = `${v.ad} iflas etti. ${srYil() - v.kur} yıllık şirketin kapısına mühür vuruldu${v.nes > 1 ? `, defter ${n} kuşakta kapandı` : ""}.`; kayit(m, "kotu"); kuyruk.push({ b: "İflas", m: `${m} Borçlar şirketin malıyla ödendi, senin evine ve hesabına dokunulmadı.` });
}
/* kriz: her yıl bir karar */
function srKrizSor(v) {
  const T = srToplam(v), koy = Math.round(v.borc * 0.35), kucul = v.kad > 0; const s = [];
  s.push({ a: `Kendi cebinden ${srTL(koy)} koy`, d: `Nakdin ${tl(S.para)}`, kapali: S.para < koy * S.fiyat ? "Paran yetmiyor" : null, f: () => { para(-Math.round(koy * S.fiyat)); v.borc -= koy; v.kriz = Math.max(0, v.kriz - 1); srDeg(v); return { m: `Hesabındaki parayı şirkete aktardın. Banka müdürü o akşam ilk kez sana "geçmiş olsun" dedi.`, t: "iyi" }; } });
  if (kucul) s.push({ a: "Küçül: fabrikanın bir kısmını sat", d: "İşten çıkarmalar olur", f: () => { const n = srBaz(v) * SR_YAT * 0.62; v.borc = Math.max(0, Math.round(v.borc - n)); v.kad--; v.ramp = 1; v.moral = kis(v.moral - 16); v.itibar = kis(v.itibar - 6); v.kriz = srOran(v) > 0.8 ? v.kriz : 0; for (const p of [...v.ekip]) if (SR_ROL[p.rol].kad > v.kad) srIstenAyir(v, p); if (S.is && S.is.id === "sirbas") S.is.maas = srMaasim(v); srDeg(v); st("mutluluk", -6); return { m: `Makineler tırlara yüklendi. Kapıda vedalaşırken herkesin elini tek tek sıktın. ${v.ad} artık ${srKadAd(v).toLocaleLowerCase("tr")}, ama ayakta.`, t: "olay" }; } });
  if (srHisse(v) > 45) s.push({ a: "Yüzde yirmi beşini bir ortağa sat", d: "Para doğrudan borca gider", f: () => { const n = Math.max(srBaz(v) * SR_YAT * 0.3, (T + v.borc) * 0.25); srOrtEkle(v, { t: "ortak", ad: `${sec(SOYADLAR)} Yatırım`, o: 25 }); v.borc = Math.max(0, Math.round(v.borc - n)); v.kriz = Math.max(0, v.kriz - 1); srDeg(v); return { m: `Ortaklık sözleşmesini imzaladın. Yönetim masasında artık soyadı farklı biri de oturuyor.`, t: "olay" }; } });
  s.push({ a: "Mahkemeden konkordato iste", d: "Borcun bir bölümü silinir, adınız zedelenir", kapali: v.konk && srYil() - v.konk < 12 ? "Yakın zamanda kullandın" : null, f: () => { v.konk = srYil(); if (sans(0.55 + v.itibar / 300)) { v.borc = Math.round(v.borc * 0.62); v.itibar = kis(v.itibar - 16); v.pazar = kis(v.pazar - 6); v.kriz = Math.max(0, v.kriz - 1); srDeg(v); return { m: "Mahkeme süre verdi, bankalar borcun üçte birinden vazgeçti. Tedarikçiler artık peşin çalışıyor.", t: "olay" }; } v.itibar = kis(v.itibar - 10); return { m: "Mahkeme talebi reddetti. Haber akşam bültenine çıktı.", t: "kotu" }; } });
  s.push({ a: "Dişini sık, bekle", d: "Belki seneye düzelir", f: () => { st("mutluluk", -4); return "Işıkları erken söndürdünüz, çayı evden getirdiniz. Bu yıl da geçti."; } });
  kuyruk.push({ b: v.kriz >= 3 ? "Son uyarı" : "Banka arıyor", m: `${ek(v.ad, "in")} borcu ${srTL(v.borc)} oldu. ${v.kriz >= 3 ? "Bankalar bu yıl da düzelmezse kapıya kilit vuracak." : "Banka kredi hattını kapatmakla tehdit ediyor."}`, s: s.filter((x) => !x.kapali || x.a.startsWith("Kendi")).slice(0, 5) });
}

/* ================= kuşaktan kuşağa ================= */
/* yaşa bağlı alanlar yeni hayatın yaşına kaydırılır (mirasçı daha gençtir) */
function isKaydir(v, d) {
  if (!d) return v; const k = (o, ...A) => { if (o) for (const a of A) if (typeof o[a] === "number") o[a] += d; }, E = (L) => (L || []).forEach((p) => k(p, "kurs"));
  if (v.tip === "isletme") { k(v, "reklamYil", "yenileYil"); if (v.lok) E(v.lok.ekip); } else if (v.tip === "kumarhane") { k(v.gece, "yil"); k(v, "reklam"); E(v.ekip); } else if (v.tip === "otel") { k(v.gun, "yil"); k(v, "reklam"); E(v.ekip); } else if (v.tip === "kulup") { k(v, "sezon", "cekti"); v.pazar = null; } else if (v.tip === "sirket") k(v, "basYas");
  return v;
}
/* mirasçı seçilmeden önce: neler taşınır, kardeşlere ne kalır */
function isAktar(c) {
  const kc = canli("cocuk"), n = kc.length || 1, vs = S.vasiyet || { tip: "esit" }, tk = vs.tip === "tek" ? kisi(vs.id) : null, tek = tk && tk.canli ? tk : null, baska = tek && tek !== c ? tek : null, L = S.varlik.filter((v) => IS_TIP.has(v.tip) && !(v.tip === "kumarhane" && c.yas < 18)), D = (v) => Math.max(0, v.deger || 0) * S.fiyat, deg = L.reduce((t, v) => t + D(v), 0), es = canli("es")[0];
  const nakit = mirasPayi(c, Math.max(0, Math.round((netServet() - deg) * (es ? 0.5 : 1)))), sd = L.filter((v) => v.tip === "sirket").reduce((t, v) => t + D(v), 0), hak = tek || n < 2 ? 0 : (deg * (n - 1)) / n, denk = Math.round(Math.min(Math.max(0, nakit) * 0.5, hak)), oran = sd > 0 && n > 1 && !tek ? Math.min(0.4, Math.max(0, hak - denk) / sd) : 0, v = L.find((x) => x.tip === "sirket"), ot = L.filter((x) => x.tip !== "sirket").length;
  let yazi = ""; if (v) yazi = baska ? ` · ${ek(v.ad, "i")} ${baska.ad} yönetir, sende küçük bir pay kalır` : v.bas !== "ben" && !(v.bk && v.bk.kid === c.id) ? ` · ${ek(v.ad, "de")} hissesi olur` : c.yas < 18 ? ` · ${v.ad} 18 yaşına kadar vekilde` : ` · ${v.ad} başkanı olur`; else if (ot && !baska) yazi = ot > 1 ? " · işletmeler ona kalır" : " · işletme ona kalır";
  return { L: baska ? L.filter((x) => x.tip === "sirket") : L, deg, denk, oran, baska, yazi, asir: S.asir || null, cid: c.id };
}
/* eski kuşaktaki akrabalığın yeni kuşaktaki adı */
function srBagYeni(k, bag, eski) {
  if (!k) return !bag ? "Akraban" : /^Büyük/.test(bag) ? "Akraban" : /^(Amcan|Halan|Dayın|Teyzen)$/.test(bag) ? `Büyük ${bag.toLocaleLowerCase("tr")}` : "Akraban";
  const an = eski.cins === "K"; if (k.tip === "anne") return an ? "Anneannen" : "Babaannen"; if (k.tip === "baba") return "Deden"; if (k.tip === "kardes") return k.cins === "E" ? (an ? "Dayın" : "Amcan") : an ? "Teyzen" : "Halan"; return "Akraban";
}
function isAktarBitir(T, c, eski) {
  const d = S.yas - eski.yas, bul = (ad, yas, tip) => S.kisiler.find((k) => tip.includes(k.tip) && k.ad === ad && Math.abs(k.yas - yas) < 1), ES = (id) => eski.kisiler.find((k) => k.id === id), y = srYil();
  /* eski kişi → yeni kişi ya da akraba */
  const cevir = (o) => { const k = o.kid ? ES(o.kid) : null; if (k && k.id === T.cid) return "ben"; const yk = k && (k.tip === "cocuk" ? bul(k.ad, k.yas, ["kardes"]) : k.tip === "es" ? bul(k.ad, k.yas, ["anne", "baba"]) : null); if (yk) { o.kid = yk.id; delete o.bag; if (k.sir) { yk.sir = k.sir; yk.esIs = k.esIs; } return yk; } if (o.kid || o.bag) { o.bag = srBagYeni(k, o.bag, eski); if (k) o.dog = y - k.yas; o.kid = null; } return null; };
  const say = []; let koltuk = null, is = null;
  const L = [...T.L]; if (T.asir) { /* dede ya da nine hâlâ başında: pay sana geçti */
    const v = T.asir, kd = eski.kisiler.filter((k) => k.tip === "kardes" && k.canli); for (const k of kd) srOrtEkle(v, { t: "kisi", kid: k.id, ad: k.ad, soyad: k.soyad, cins: k.cins, gor: k.gor, o: 100 / (kd.length + 1) }); L.push(v); v._dede = 1; }
  for (const v of L) {
    isKaydir(v, d); S.varlik.push(v); if (v.tip !== "sirket") { say.push(v.tip === "otel" ? `${v.ad} Otel` : v.ad); continue; }
    const H = srHisse(v), dede = v._dede; delete v._dede; for (const p of [...v.ekip]) if (cevir(p) === "ben") { v.ekip = v.ekip.filter((q) => q !== p); v.haz = Math.min(100, (v.haz || 0) + p.yt * 0.6 + p.yil * 2); is = v; }
    for (const o of [...v.ort]) if (o.t === "kisi" && cevir(o) === "ben") v.ort = v.ort.filter((q) => q !== o);
    const kr = canli("kardes"), H1 = dede ? 0 : H; if (T.baska) { const k = bul(T.baska.ad, T.baska.yas, ["kardes"]); if (k && H1) srOrtEkle(v, { t: "kisi", kid: k.id, ...srKimlik(k), o: H1 * 0.9 }); } else if (T.oran && H1) kr.forEach((k) => srOrtEkle(v, { t: "kisi", kid: k.id, ...srKimlik(k), o: (H1 * T.oran) / kr.length }));
    if (v.vh && v.vh.ad === c.ad && v.vh.dog === S.dogum) v.haz = Math.min(100, (v.haz || 0) + v.vh.y); else if (v.vh && !dede && v.bas === "ben") { v.moral = kis(v.moral - 5); const k = S.kisiler.find((q) => q.tip === "kardes" && q.ad === v.vh.ad); if (k) yakin(k, -14); } v.vh = null; v.basYas = S.yas;
    if (dede && kr.length) { const h = srHisse(v); kr.forEach((k) => srOrtEkle(v, { t: "kisi", kid: k.id, ...srKimlik(k), o: h / (kr.length + 1) })); }
    if (v.bas === "ben") { v.tar.push({ ...srKimlik(eski), bas: v.tb, son: y, neden: "vefat" }); v.nes++; const k = T.baska && bul(T.baska.ad, T.baska.yas, ["kardes"]); if (k) srBasYap(v, k, "", 1); else koltuk = koltuk || v; v.tb = y; }
    else if (v.bk) { const r = cevir(v.bk); if (r === "ben") { v.bas = "ben"; v.bk = null; v.haz = Math.min(100, (v.haz || 0) + 40); srIsAl(v); } }
    delete v.cep; delete v.ck; delete v.krY; v.vekil = 0; if (v.bas === "ben" && S.yas < 18) { v.vekil = 1; if (!srRol(v, "gm")) v.ekip.push(srProf(v, "gm", rnd(56, 70))); }
    v.tar = v.tar.slice(-14); srDeg(v);
    kayit(v.bas !== "ben" ? `${ek(v.ad, "de")} yüzde ${NF1.format(srHisse(v))} hissen var. Şirketi ${v.bk.ad} yönetiyor.` : v.vekil ? `${v.ad} sana kaldı. Sen on sekizine basana kadar koltukta vekil genel müdür ${srRol(v, "gm").ad} oturacak.` : `${v.ad} artık senin. ${srNesil(v.nes)} kuşak başlıyor.`, "iyi");
  }
  if (say.length) kayit(`${say.join(", ")} ${say.length > 1 ? "da" : ""} satılmadı; ailenin ${say.length > 1 ? "işleri" : "işi"} seninle devam ediyor.`.replace("  ", " "), "sistem");
  S.asirB = 1;
  if (is && is !== koltuk && is.bas !== "ben" && !S.is) { const m = meslekBul("aileis"); S.is = { id: m.id, unvan: m.un[1], kurum: is.ad, sid: is.sid, sv: 1, maas: m.maas * 1.35, perf: 60, yil: 0, yarim: false }; }
  if (koltuk && !koltuk.vekil) { if (c.sir === koltuk.sid || !S.is || S.is.yarim) { srIsAl(koltuk); kuyruk.push({ b: "Koltuk senin", m: `${ek(koltuk.ad, "in")} yönetim katında bütün kapılar açık. Masanın üstünde ${eski.cins === "K" ? "annenin" : "babanın"} gözlüğü duruyor, yanında henüz imzalanmamış bir dosya.`, s: [{ a: "Koltuğa otur", ana: true, direkt: true, f: () => sayfaAc(() => srSayfasi(koltuk), true) }] }); } else srIsSor(koltuk); }
}
/* başka işi olan mirasçı: bırakıp geçer mi, ikisini birden mi yürütür */
function srIsSor(v) { kuyruk.push({ b: "İki iş, bir sen", m: `${v.ad} artık senin. Ama sabahları hâlâ ${S.is.kurum} yolunu tutuyorsun.`, s: [{ a: "İşini bırak, şirketin başına geç", ana: true, f: () => { srIsAl(v); return { m: `Masanı topladın. Pazartesi sabahı ${ek(v.ad, "in")} kapısında adın yazıyordu.`, t: "iyi" }; } }, { a: "İkisini birden yürüt", d: "Şirketi biraz daha zayıf yönetirsin", f: () => "Akşamları dosyaları eve götürüyorsun. Mutfak masası artık ikinci ofisin." }, { a: "Bir genel müdür tut", d: "Sen yalnızca başkan olursun", f: () => { srGmTut(v); return `${srRol(v, "gm").ad} ${srRol(v, "gm").soyad} pazartesi işe başladı. Sana her ay iki sayfalık bir özet yolluyor.`; } }] }); }
function srGmTut(v) { const e = srRol(v, "gm"); if (e && e.yt > 55) return; if (e) srIstenAyir(v, e); v.ekip.push(srProf(v, "gm", rnd(58, 78))); }

/* ---- anne ya da babanın koltuğu ---- */
/* paylar: hayattaki büyükler %30 tutar, kalanı kardeşlerle bölüşürsünüz; başa geçen çoğunluğu alır */
function srDevral(v, kim, neden) {
  const kr = canli("kardes").slice(0, 6), B = aileBuyuk(), dis = v.ort.reduce((t, o) => t + o.o, 0), bos = 100 - dis, be = B.length ? bos * 0.3 : 0, kal = bos - be, n = kr.length + 1; let ben = kal / n; if (kim === "ben" && n > 1) ben = Math.max(ben, Math.min(kal * 0.75, 51));
  if (be) { const p = B.find((q) => v.bk && q.id === v.bk.kid) || B[0]; srOrtEkle(v, { t: "kisi", kid: p.id, ...srKimlik(p), o: be }); } kr.forEach((k) => srOrtEkle(v, { t: "kisi", kid: k.id, ...srKimlik(k), o: (kal - ben) / kr.length }));
  v.tem = 2; v.s2 = 1; const p0 = v.bk && kisi(v.bk.kid); srBasYap(v, kim, neden); if (p0 && p0.canli) { delete p0.sir; p0.meslek = "emekli"; } v.nes++; if (S.asir === v) S.asir = null; if (S.is && S.is.sid === v.sid && S.is.id === "aileis" && kim === "ben") { v.haz = Math.min(100, (v.haz || 0) + 20 + S.is.sv * 12 + S.is.yil * 2); }
  if (!S.varlik.includes(v)) S.varlik.push(v); srDeg(v); if (kim === "ben") rozetVer("aibaskan");
}
function srKoltukSor(v, neden) {
  const p = v.bk ? kisi(v.bk.kid) : null, eAd = v.bk ? v.bk.ad : "Başkan", oldu = neden === "vefat", B = aileBuyuk().find((q) => !p || q.id !== p.id), asir = S.asir === v, gec = (k, n) => (asir ? srDevral(v, k, n) : srBasYap(v, k, n));
  if (S.yas < 18 || S.hapis) { if (B && B.yas < 74 && asir) { srBasYap(v, B, neden); return kayit(`${ek(v.ad, "in")} başına ${iliskiAd(B).toLocaleLowerCase("tr")} ${B.ad} geçti.`); } gec("ben", neden); v.vekil = 1; if (!srRol(v, "gm")) v.ekip.push(srProf(v, "gm", rnd(55, 70))); return kayit(`${v.ad} sana kaldı. ${S.yas < 18 ? "Sen on sekizine basana kadar" : "Sen dönene kadar"} koltukta vekil genel müdür ${srRol(v, "gm").ad} oturacak.`); }
  const is0 = S.is && !S.is.yarim && S.is.sid !== v.sid ? S.is : null, k = canli("kardes").filter((q) => q.yas >= 21 && q.yas < 66).sort((a, b) => srKisiYt(b) - srKisiYt(a))[0], s = [];
  s.push({ a: is0 ? "İşini bırak, başa geç" : "Başa ben geçerim", ana: true, f: () => { gec("ben", neden); srIsAl(v); st("mutluluk", 7); canliSahne("koltuk", { v, p: oldu ? null : p }); return { b: "Başkan sensin", m: `${ek(v.ad, "in")} başındasın. ${srNesil(v.nes)} kuşak ${S.soyad} artık bu odada.`, t: "iyi" }; } });
  if (is0) s.push({ a: "Başa geç, işine de devam et", d: "Şirketi biraz daha zayıf yönetirsin", f: () => { gec("ben", neden); return { m: "Gündüz bir masa, akşam öteki. Takvimin iki renk kalemle doluyor.", t: "iyi" }; } });
  if (k) s.push({ a: `${k.ad} geçsin`, d: `${iliskiAd(k)}. Sana her yıl kâr payı düşer`, f: () => { gec(k, neden); yakin(k, 14); return `${ek(k.ad, "e")} anahtarı sen uzattın. "Seni utandırmam" dedi.`; } });
  if (!oldu && asir) s.push({ a: "Henüz hazır değilim", f: () => { v.sorY = srYil() + 3; if (p) yakin(p, -3); return `${p ? p.ad : "Başkan"} "Beklerim" dedi, ama saatine baktı.`; } });
  else if (B && B.yas < 72 && asir) s.push({ a: `${B.ad} yönetsin`, d: iliskiAd(B), f: () => { srBasYap(v, B, neden); return `${B.ad} ertesi sabah ilk kez o masaya oturdu. Çekmeceleri açmaya bir hafta cesaret edemedi.`; } });
  s.push({ a: "Bir genel müdür bulalım", d: "Sen başkan olursun, işleri o yürütür", f: () => { gec("ben", neden); srGmTut(v); return `${srRol(v, "gm").ad} ${srRol(v, "gm").soyad} göreve başladı. Kapıdaki tabelada senin soyadın, masada onun kahvesi.`; } });
  s.push({ a: "Payımı satıp çıkarım", d: "Şirketle bağın kalmaz", f: () => { gec(k || { ad: adSec("E"), soyad: sec(SOYADLAR), cins: "E", gor: gorunusUret("E"), yas: 48, yt: 60 }, neden); return srHisseSat(v, 100); } });
  kuyruk.push({ b: oldu ? "Boş koltuk" : "Artık sıra sende", m: oldu ? `${eAd} gidince ${ek(v.ad, "in")} yönetim katı sessizleşti. Müdürler koridorda bekliyor, kimse o odaya girmek istemiyor.` : `${eAd} seni ofisine çağırdı. Pencereden bahçedeki kamyonlara baktı: "Ben bu koltukta yoruldum. Artık sıra sende."`, s: s.slice(0, 5) });
}
/* kendi hissesini satmak (oran: payının yüzdesi) */
function srHisseSat(v, oran) { const h = (srHisse(v) * oran) / 100, n = Math.round(srToplam(v) * (h / 100) * 0.9 * S.fiyat); srOrtEkle(v, { t: "ortak", ad: `${sec(SOYADLAR)} Yatırım`, o: h }); para(n); if (srHisse(v) < 0.3) { if (v.bas === "ben") srBasKapat(v, "satış"); srDagit(v); S.varlik = S.varlik.filter((x) => x !== v); if (S.asir === v) S.asir = null; return { m: `${ek(v.ad, "de")}ki payını sattın, hesabına ${tl(n)} geçti. Kapıdan son kez çıkarken güvenlik ayağa kalktı.`, t: "para" }; } srDeg(v); return { m: `Hissenin bir bölümünü sattın, hesabına ${tl(n)} geçti. Artık yüzde ${NF1.format(srHisse(v))} senin.`, t: "para" }; }
/* anne baba şirketinin yılı: devir, iflas, çalışan evlat */
function asirAkis(v, R) {
  const p = kisi(v.bk && v.bk.kid); if (R.bat) { S.asir = null; if (S.is && S.is.sid === v.sid) isBirak(); S.batan = [...(S.batan || []), { ad: v.ad, kur: v.kur, son: srYil(), nes: v.nes }].slice(-6); if (S.sinif === "varlikli" && p) return _aileOlaySr("orta"); return kayit(`${v.ad} iflas etti.`, "kotu"); }
  if (S.is && S.is.sid === v.sid && S.is.id === "aileis") v.haz = Math.min(80, (v.haz || 0) + 4);
  if (p && p.canli && S.yas >= 22 && !S.hapis && !S.asker && !(S.okul && S.okul.tur) && srYil() >= (v.sorY || 0) && (p.yas >= 68 || (p.yas >= 60 && sans(0.22 + (S.is && S.is.sid === v.sid ? 0.2 : 0))))) { v.sorY = srYil() + 2; srKoltukSor(v, "emekli"); }
}
const _aileOlaySr = aileOlay;
aileOlay = function (yon) {
  const eski = S.sinif; if (eski === "varlikli" && yon === "orta") { if (srL().length) return; if (S.asir) { const v = S.asir; S.asir = null; if (S.is && S.is.sid === v.sid) isBirak(); S.batan = [...(S.batan || []), { ad: v.ad, kur: v.kur, son: srYil(), nes: v.nes }].slice(-6); } }
  const r = _aileOlaySr(yon); if (yon === "varlikli" && !S.asir && !srL().length && srPatron()) { const v = asirKur({ yeni: 1, kad: 1 }); if (v) kayit(`${ek(v.bk.ad, "in")} işinin artık bir adı var: ${v.ad}.`, "iyi"); } return r;
};
/* ölüm: koltuk, hisse ve oda */
const _kisiOlduSr = kisiOldu;
kisiOldu = function (p, sebep) {
  const r = _kisiOlduSr(p, sebep); if (S.olu || p.tip === "pet") return r;
  for (const v of [...srL(), ...(S.asir ? [S.asir] : [])]) {
    const o = v.ort.find((x) => x.kid === p.id); if (o) { v.ort = v.ort.filter((x) => x !== o); const B = aileBuyuk()[0], kr = canli("kardes"); if (["anne", "baba"].includes(p.tip) && B) srOrtEkle(v, { t: "kisi", kid: B.id, ...srKimlik(B), o: o.o }); else if (["anne", "baba", "kardes"].includes(p.tip)) { if (p.tip === "kardes") srOrtEkle(v, { t: "akraba", ad: "Yeğenlerin", o: o.o }); else { kr.forEach((k) => srOrtEkle(v, { t: "kisi", kid: k.id, ...srKimlik(k), o: o.o / (kr.length + 1) })); kayit(`${ek(p.ad, "in")} ${ek(v.ad, "de")}ki hisseleri ${kr.length ? "kardeşlerinle aranızda paylaşıldı" : "sana geçti"}. Artık yüzde ${NF1.format(srHisse(v))} senin.`, "para"); } } }
    if (v.ekip.some((x) => x.kid === p.id)) { v.ekip = v.ekip.filter((x) => x.kid !== p.id); kayit(`${ek(p.ad, "in")} ${ek(v.ad, "de")}ki odası boş kaldı. Kapıdaki isimliği kimse sökmedi.`); }
    if (v.vh && v.vh.id === p.id) v.vh = null; if (v.bas !== "ben" && v.bk && v.bk.kid === p.id) srKoltukSor(v, "vefat"); srDeg(v);
  } return r;
};
/* her yıl: vekilden koltuğu alma, yaşlanan başkan */
function srYilOlay(v) {
  if (v.bas === "ben" && v.vekil && S.yas >= 18 && !S.hapis) { const p = srRol(v, "gm"); v.vekil = 0; v.basYas = S.yas; v.tb = srYil(); kuyruk.push({ b: "Koltuk seni bekliyor", m: `On sekizine bastığın sabah ${p ? `vekil genel müdür ${p.ad}` : "vekil"} seni kapıda karşıladı ve yolu gösterdi: "Bu oda artık sizin." ${v.ad} ${srYil() - v.kur} yaşında, sen ${S.yas}.`, s: [{ a: "Başına geç", ana: true, f: () => { if (S.okul && !S.is) { return { m: "Derslerden sonra şirkete uğruyorsun. Genel müdür kalmayı kabul etti.", t: "iyi" }; } srIsAl(v); st("mutluluk", 6); return { m: `Sandalye biraz büyük geldi ama kimse gülmedi. ${v.ad} artık senin.`, t: "iyi" }; } }, { a: "Genel müdür yönetmeye devam etsin", f: () => "İmzaları sen atıyorsun, işleri o yürütüyor. Şimdilik böylesi iyi." }] }); return; }
  if (v.bas !== "ben" && v.bk) { const k = kisi(v.bk.kid), y = srYil() - v.bk.dog; if (!v.bk.kid && y >= 72 && sans(0.3 + (y - 72) * 0.06)) return srKoltukSor(v, sans(0.5) ? "vefat" : "emekli"); if (k && y >= 72 && k.tip !== "cocuk" && sans(0.4)) return srKoltukSor(v, "emekli"); if (k && k.canli) v.bk.yt = kis(v.bk.yt + (y < 55 ? rnd(0, 2) : 0), 0, 95); }
}

/* ================= yönetim kurulu ================= */
/* gündem maddesi: konuşan bölüm (r), öneri (m), seçenekler: [yazı, etki(v, p) → sonuç] */
const srEt = (v, o) => { for (const k in o) if (k === "kasa") { v.kasa += Math.round(o.kasa * srBaz(v)); if (v.kasa < 0) { v.borc += -v.kasa; v.kasa = 0; } } else v[k] = kis(Math.round(v[k] + o[k]), 0, 100); srDeg(v); };
const srAlt = (p, n) => { p.sad = kis(p.sad + n); const k = srKisiMi(p); if (k) yakin(k, Math.round(n / 3)); };
const SR_GUNDEM = [
  { id: "urun", r: ["arge", "uretim"], m: (v) => `Yeni bir ürün istiyorum: ${v.gu}. Numunesi çantamda.`, s: [["Hemen yapalım", (v, p) => { v.sonU = srYil(); const ok = sans(0.42 + p.yt / 190); srEt(v, { kasa: -0.018, kalite: ok ? 7 : 1, pazar: ok ? 6 : -1, itibar: ok ? 4 : 0 }); srAlt(p, 8); return ok ? `${v.gu[0].toLocaleUpperCase("tr")}${v.gu.slice(1)} raflarda tutundu, ikinci parti yolda.` : `${v.gu[0].toLocaleUpperCase("tr")}${v.gu.slice(1)} beklediğiniz kadar satmadı.`; }], ["Önce küçük bir deneme", (v, p) => { v.sonU = srYil(); srEt(v, { kasa: -0.005, kalite: 3, pazar: 1 }); srAlt(p, 1); return "Yüz tane yapılıp üç şehirde denendi. Sonuç umut verici."; }], ["Şimdi sırası değil", (v, p) => { srAlt(p, -9); return `${p.ad} numuneyi çantasına geri koydu.`; }]] },
  { id: "zam", r: ["ik", "uretim"], m: () => "Çalışanlar bu yıl zor geçindi. Hepsine zam yapalım derim.", s: [["Yüzde on beş verelim", (v, p) => { srEt(v, { kasa: -0.022, moral: 15, kalite: 3, itibar: 3 }); srAlt(p, 7); return "Zam haberi yemekhaneye bir dakikada ulaştı. Alkış yukarıdan duyuldu."; }], ["Bir kerelik ikramiye", (v, p) => { srEt(v, { kasa: -0.009, moral: 7 }); srAlt(p, 3); return "İkramiyeler cuma günü yattı."; }], ["Kasa buna izin vermiyor", (v, p) => { srEt(v, { moral: -9 }); srAlt(p, -6); return "O hafta öğle yemekleri sessiz geçti."; }]] },
  { id: "reklam", r: ["satis"], m: (v) => `Rakip bizden çok konuşuluyor. ${v.kad > 1 ? "Televizyona çıkalım." : "Bütün şehre ilan verelim."}`, s: [["Büyük bir kampanya yapalım", (v, p) => { const ok = sans(0.4 + p.yt / 170); srEt(v, { kasa: -0.02, pazar: ok ? 10 : 3, itibar: ok ? 6 : 1 }); srAlt(p, 7); return ok ? "Reklamdaki şarkı herkesin diline dolandı." : "Reklam döndü, ama kimse markayı hatırlamadı."; }], ["Sosyal medya yeter", (v, p) => { srEt(v, { kasa: -0.006, pazar: 4, itibar: 1 }); return "Kısa videolar iyi izlendi. En çok da depodaki kedi beğenildi."; }], ["Ürün kendini anlatır", (v, p) => { srEt(v, { pazar: -2 }); srAlt(p, -6); return "Satış ekibi toplantıdan notlarını kapatarak çıktı."; }]] },
  { id: "borc", r: ["mali"], k: (v) => v.borc > srBaz(v) * 0.04, m: (v) => `Borcumuz ${srTL(v.borc)}. Faiz her yıl kârımızı yiyor.`, s: [["Kasadaki parayla kapatalım", (v, p) => { const n = Math.min(v.kasa, v.borc); v.kasa -= n; v.borc -= n; srDeg(v); srAlt(p, 5); return n ? `${srTL(n)} borç kapandı. Banka müdürü teşekkür çiçeği yolladı.` : "Kasada kapatacak para yokmuş. Herkes bir an tavana baktı."; }], ["Vadeyi uzatalım", (v, p) => { v.borc = Math.round(v.borc * 1.03); srDeg(v); return "Taksitler küçüldü, toplam biraz büyüdü."; }], ["Büyürken borç normaldir", (v, p) => { srAlt(p, -5); return `${p.ad} dosyanın kapağını sessizce kapattı.`; }]] },
  { id: "robot", r: ["uretim"], k: (v) => v.kad >= 1, m: () => "Yeni makineler alırsak aynı işi yarı sürede yaparız. Ama kırk kişinin işi değişir.", s: [["Alalım, çalışanları eğitelim", (v, p) => { srEt(v, { kasa: -0.035, kalite: 9, moral: 4 }); srAlt(p, 8); return "Makineler geldi, kimse işinden olmadı. Ustalar artık ekran başında."; }], ["Alalım, kadroyu azaltalım", (v, p) => { srEt(v, { kasa: -0.012, kalite: 7, moral: -15, itibar: -5 }); srAlt(p, 1); return "Verim arttı. Kapıdaki veda ise uzun sürdü."; }], ["Eski usul devam", (v, p) => { srEt(v, { moral: 3, kalite: -2 }); srAlt(p, -6); return "Eski makine o hafta iki kere bozuldu."; }]] },
  { id: "cevre", r: ["uretim", "ik"], k: (v) => v.kad >= 1, m: () => "Dereye giden suyu arıtmıyoruz. Kimse sormadı, ama sormadan yapalım.", s: [["Arıtma tesisi kuralım", (v, p) => { srEt(v, { kasa: -0.02, itibar: 11, moral: 5 }); S.karma += 4; srAlt(p, 9); return "Bir yıl sonra derede yeniden balık görüldü. Haberi gazeteye köylüler verdi."; }], ["Zorunlu olunca yaparız", (v, p) => { S.karma -= 3; srAlt(p, -9); if (sans(0.45)) { srEt(v, { kasa: -0.02, itibar: -12 }); return "Denetim ekipleri sizden önce geldi. Ceza büyük, fotoğraf kötüydü."; } return "Konu tutanağa yazıldı, sonra unutuldu."; }]] },
  { id: "ihrac", r: ["satis"], k: (v) => v.kad >= 1 && !v.ihr, m: () => "Almanya'dan bir alıcı buldum. Şartları ağır ama kapı bir kez açılır.", s: [["İmzalayalım", (v, p) => { v.ihr = srYil(); const ok = sans(0.35 + (v.kalite + p.yt) / 260); srEt(v, ok ? { pazar: 12, itibar: 8 } : { kasa: -0.02, pazar: 2, itibar: -4 }); srAlt(p, 9); return ok ? "İlk tır sınırı geçti. Ofistekiler haritaya bir raptiye taktı." : "İlk parti kalite kontrolünden döndü. Alıcı ikinci bir şans verdi."; }], ["Önce kaliteyi yükseltelim", (v, p) => { srEt(v, { kasa: -0.008, kalite: 6 }); return "Alıcı bir yıl beklemeyi kabul etti."; }], ["Bize burası yeter", (v, p) => { srAlt(p, -8); return "Alıcının kartviziti çekmecede kaldı."; }]] },
  { id: "aile", r: ["ik", "mali", "satis"], k: (v) => v.ekip.filter(srAileMi).length >= 1 && v.ekip.length >= 2, dis: 1, m: () => "Aileden olanlarla olmayanlar aynı kuralla mı çalışıyor? Koridorda bunu konuşuyorlar.", s: [["Herkese aynı kural", (v, p) => { srEt(v, { moral: 9, itibar: 4 }); v.ekip.filter(srAileMi).forEach((q) => srAlt(q, -3)); return "Ertesi gün aileden biri de kart basmak için sıraya girdi."; }], ["Aile ailedir", (v, p) => { srEt(v, { moral: -8 }); v.ekip.filter(srAileMi).forEach((q) => srAlt(q, 5)); srAlt(p, -7); return "Konu kapandı. Koridordaki konuşma kapanmadı."; }]] },
  { id: "kar", r: ["mali"], k: (v) => v.kar > 0 && v.kasa > srBaz(v) * 0.05, m: (v) => `Kasada ${srTL(v.kasa)} var. Ortaklara mı dağıtalım, işe mi yatıralım?`, s: [["Yarısını ortaklara dağıt", (v, p) => { const n = v.kasa / 2, b = Math.round((n * srHisse(v)) / 100 * S.fiyat); v.kasa = Math.round(v.kasa - n); para(b); v.ort.forEach((o) => { const k = o.kid && kisi(o.kid); if (k) yakin(k, 4); }); srDeg(v); return `Payına ${tl(b)} düştü. Toplantı güler yüzle bitti.`; }], ["Hepsi işte kalsın", (v, p) => { srEt(v, { kasa: -0.02, kalite: 5, pazar: 4 }); srAlt(p, 4); return "Yeni depo için temel atıldı."; }]] },
  { id: "kapi", r: ["satis", "uretim"], k: (v) => v.nes >= 2, m: (v) => `Şirketi ${v.kur} yılında kuranın fotoğrafı depoda tozlanıyor. Girişe asalım mı?`, s: [["Asalım, küçük bir tören de yapalım", (v, p) => { srEt(v, { kasa: -0.001, moral: 8, itibar: 3 }); st("mutluluk", 3); srAlt(p, 4); return "Eski ustalar da geldi. Biri fotoğrafın önünde şapkasını çıkardı."; }], ["Geçmişe değil geleceğe bakalım", (v, p) => { srEt(v, { moral: -3 }); return "Fotoğraf depoda kaldı. Birisi yine de tozunu almış."; }]] },
];
function srGundem(v) {
  const L = SR_GUNDEM.filter((g) => (!g.k || g.k(v)) && !(v.gs || []).includes(g.id)).map((g) => { const p = g.r.map((r) => srRol(v, r)).filter((q) => q && !(g.dis && srAileMi(q)))[0] || (srRol(v, "gm") && !g.dis ? srRol(v, "gm") : null) || v.ekip.filter((q) => !(g.dis && srAileMi(q)))[0]; return p ? { g, p } : null; }).filter(Boolean);
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } const R = [], say = new Map(); for (const x of L) { if (R.length >= 3) break; if ((say.get(x.p.id) || 0) >= 2) continue; say.set(x.p.id, (say.get(x.p.id) || 0) + 1); R.push(x); }
  const u = SR_SEK[v.sek].u.filter((q) => q !== v.gu); v.gu = sec(u); v.gs = [...(v.gs || []), ...R.map((x) => x.g.id)].slice(-5); return R;
}
/* karar: aynı sonuç sahnede de pencerede de verilir */
const srKarar = (v, x, i) => { const r = x.g.s[i][1](v, x.p); x.son = r; return r; };
function srKurul(v) {
  if (S.bu["srk" + v.sid]) return; S.bu["srk" + v.sid] = 1; const G = srGundem(v), a = anlik(); if (!G.length) return yap(() => "Masada senden başka kimse yok. Önce birkaç müdür bulman gerekiyor.");
  const bit = () => { const k = G.filter((x) => x.son == null); if (!k.length) { srEt(v, { moral: 2 }); return cnSonuc(a, { b: "Toplantı tutanağı", m: G.map((x) => x.son).join(" "), t: "olay" }); } const x = k[0]; dlgEkle({ b: `${x.p.ad}, ${SR_ROL[x.p.rol].ad.toLocaleLowerCase("tr")}`, m: x.g.m(v), s: x.g.s.map(([ad], i) => ({ a: ad, direkt: true, f: () => { srKarar(v, x, i); setTimeout(bit, 0); } })) }); };
  if (cnVar()) return cnOyna({ id: "kurul", veri: { v, G } }, bit); bit();
}

/* ================= sayfalar ================= */
const srLogo = (v, b = 44) => `<i class="asr-logo" style="--r:${SR_SEK[v.sek].r};--b:${b}px" aria-hidden="true">${esc(v.ad.split(" ").slice(0, 2).map((x) => x[0]).join("").toLocaleUpperCase("tr"))}</i>`;
/* iş kollarının simgeleri */
const SR_SIM = { gida: "M12 21V9M12 9c0-3-2-5-5-5 0 3 2 5 5 5Zm0 0c0-3 2-5 5-5 0 3-2 5-5 5Zm0 6c0-3-2-4.500-5-4.500 0 3 2 4.500 5 4.500Zm0 0c0-3 2-4.500 5-4.500 0 3-2 4.500-5 4.500Z", tekstil: "M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3c-.8 1.400-1.700 2-3 2s-2.200-.6-3-2Z", insaat: "M5 21V8h5v13M10 12h9v9M3 21h18M7.500 12v.01M7.500 16v.01M14.500 16v.01M5 8l2.500-4L10 8", lojistik: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", teknoloji: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", mobilya: "M7 12V5h10v7M4 10v7h16v-7M7 17v-4h10v4M6 17v3M18 17v3", kozmetik: "M8 21h8V11H8zM10 11V6l4-3v8M8 15h8", enerji: "M13 3 5 14h6l-1 7 8-11h-6l1-7Z", turizm: "M12 21V10M12 10c-2-4-6-4-8-2 3 0 5 0 8 2Zm0 0c2-4 6-4 8-2-3 0-5 0-8 2Zm0 0c-1-4 1-6 3-7 0 3-1 5-3 7ZM6 21h12" };
const srSim = (sek, b = 44) => `<i class="asr-logo" style="--r:${SR_SEK[sek].r};--b:${b}px" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${SR_SIM[sek]}"/></svg></i>`;
const srYuz = (p, b = 40, y) => `<i class="sn-yuz" style="--b:${b}px">${avatar(p.gor, y == null ? kis(srYas(p), 16, 95) : y, p.cins, { bg: "#e4ded2" })}</i>`;
const srGos = (a, n) => `<div class="asr-g"><span>${a}</span>${bar(n, n < 35 ? "kotu" : n < 60 ? "orta" : "")}<b>${Math.round(n)}</b></div>`;
/* fotoğraf: şirketin girişinde başkan ve ailesi */
function srPlan(v) {
  const L = [], ek1 = (p) => { if (p && p.canli && p.gor && p.yas >= 12 && !L.includes(p)) L.push(p); }; if (S.asir === v) aileBuyuk().forEach(ek1); if (v.bk && v.bk.kid) ek1(kisi(v.bk.kid)); v.ekip.forEach((p) => ek1(srKisiMi(p))); canli("es").forEach(ek1); if (v.vh) ek1(kisi(v.vh.id)); canli("cocuk").forEach(ek1); L.length = Math.min(L.length, 2); if (S.yas >= 3 || !L.length) L.splice(1, 0, S);
  const n = L.length, ar = n > 2 ? 4.7 : 5.2, bas = (-(n - 1) * ar) / 2 - (n === 1 ? 1.4 : 0); return { yer: "sirket", K: L.map((p, i) => { const s = bas + i * ar, res = p.yas >= 18; return snKi(p, { ...snYer("sirket", s, p === S ? -0.3 : -1.3, -s * 0.02), poz: p.yas >= 14 ? (i % 2 ? "ayakta" : "onde") : "ayakta", yuz: (p === S ? S.st.mutluluk : p.yakinlik) > 35 ? "sicak" : "normal", no: i * 1.7, net: p === S ? 1 : 0, ...(res ? { av: { ...(p === S && typeof bedenPortre === "function" ? bedenPortre() : {}), kiyafet: "takim" } } : {}) }); }) };
}
function srSayfasi(v) {
  const asir = S.asir === v; if (!asir && !S.varlik.includes(v)) return { b: "Aile şirketi", cls: "sn-sf", h: `<div class="sf-kart"><p class="not">Bu şirket artık sizin değil.</p></div>`, bagla: snSayfaBagla(null) };
  const ben = v.bas === "ben", bs = srBaskan(v), H = srHisse(v), P = srPlan(v), y = srYil(), yet = srBasta(v), mal = (ik, a, d, s = "") => `<div class="sf-mal">${ik}<span><b>${a}</b><small>${d}</small></span><strong>${s}</strong></div>`;
  let ust = `<div class="asr-ust">${srLogo(v, 54)}<div><b>${esc(v.ad)}</b><small>${srKadAd(v)}, ${v.kur} yılından beri. ${srNesil(v.nes)} kuşak</small></div></div>`;
  if (v.kriz) ust += `<p class="not asr-kriz"><b>${v.kriz >= 3 ? "Son yıl." : "Borç alarmı."}</b> Borç şirketin taşıyabileceğinden fazla. ${v.kriz >= 3 ? "Bu yıl düzelmezse iflas eder." : "Düşmezse banka kapıya dayanır."}</p>`;
  if (ben && v.vekil) ust += `<p class="not">${S.yas < 18 ? "On sekizine basana kadar" : "Sen dönene kadar"} şirketi vekil genel müdür yönetiyor.</p>`;
  let g = `<div class="beden-kart"><div><span class="etiket">Yıllık ciro</span><b>${v.ciro != null || v.gecmis.length ? srTL(v.ciro != null ? v.ciro : v.gecmis[v.gecmis.length - 1].ciro) : "Yeni açıldı"}</b></div><div><span class="etiket">Net kâr</span><b class="${v.kar < 0 ? "kotu" : "iyi"}">${v.kar != null || v.gecmis.length ? srTL(v.kar != null ? v.kar : v.gecmis[v.gecmis.length - 1].kar) : "Yıl sonunda"}</b></div><div><span class="etiket">Kasa</span><b>${srTL(v.kasa)}</b></div><div><span class="etiket">Borç</span><b class="${v.kriz ? "kotu" : ""}">${srTL(v.borc)}</b></div></div>`;
  if (!asir) g += srKazanc(v, yet) + "<h3>Şirketin durumu</h3>";
  g += srGos("Ürün kalitesi", v.kalite) + srGos("Pazar payı", v.pazar) + srGos("Çalışan morali", v.moral) + srGos("İtibar", v.itibar) + karGrafik(v);
  g += mal(srYuz(bs, 42, ben ? S.yas : srYil() - v.bk.dog), esc(`${bs.ad} ${bs.soyad}`), `Başkan, ${v.tb} yılından beri${ben ? "" : v.bk.kid && kisi(v.bk.kid) ? `. ${iliskiAd(kisi(v.bk.kid))}` : v.bk.bag ? `. ${v.bk.bag}` : ""}`);
  if (!asir) g += mal(snSimge("cuzdan"), "Senin payın", `Yüzde ${NF1.format(H)} hisse`, tl(v.deger * S.fiyat));
  if (v.kol.length) g += `<p class="not">Yan işler: ${v.kol.map((k) => SR_SEK[k].ad).join(", ")}.</p>`;
  const L = [{ id: "genel", ad: "Genel", h: g + (asir ? srAsirIs(v) : yet ? srSahipIs(v) : bolum("Sen", srUzakIs(v).join(""))) }, { id: "ekip", ad: "Ekip", h: srEkipSek(v, yet) }];
  if (yet) L.push({ id: "karar", ad: "Kararlar", h: srKararSek(v) }); L.push({ id: "aile", ad: "Kuşaklar", h: srKusakSek(v, yet) });
  return { b: v.ad, cls: "sn-sf asr-say", h: `${snFoto(P)}<div class="sf-kart">${ust}${sekmeli("sirket", "", L, 99)}</div>`, bagla: (el) => { const f = snSayfaBagla({ ad: "sirket" + v.sid, P, ust: 118, alt: `${v.ad} ve ailen` }); if (f) f(el); if (v.tar.length && b3Var()) b3SvgHazir(() => v.tar.slice(-3).map((t) => avatar(t.gor, 62, t.cins, { bg: "#cfc7b8" })).join(""), 1).catch(() => {}); } };
}
const srBu = (v, k) => S.bu[`sr${k}${v.sid}`], srIs = (v, k) => (S.bu[`sr${k}${v.sid}`] = 1);
/* kasadan alınabilecek: bir aylık işletme parası ve bu yıl çekilen kredi kasada kalır */
const srCek = (v) => (v.kriz ? 0 : Math.max(0, Math.floor(v.kasa - srBaz(v) * 0.015 - (v.krY && v.krY.y === srYil() ? v.krY.n : 0))));
function srCekSor(v) {
  const c = srCek(v), H = srHisse(v), ort = v.ort.filter((o) => o.o > 0).length, yuv = (n) => { const b = 10 ** Math.max(3, Math.floor(Math.log10(Math.max(1, n))) - 2); return Math.floor(n / b) * b; };
  sor({ b: "Kasadan para al", m: `Kasada ${srTL(v.kasa)} var. ${ort ? `Payın yüzde ${NF1.format(H)}; ortaklar da kendi paylarını alır.` : "Şirketin tamamı senin, alınan para olduğu gibi sana geçer."} Kasa boşalırsa büyümek ve kötü yılı atlatmak zorlaşır.`, s: [0.25, 0.5, 1].map((o) => yuv((c * o * H) / 100)).filter((n, i, L) => n > 0 && L.indexOf(n) === i).map((ben) => { const n = Math.min(c, Math.round((ben * 100) / H)); return { a: `${tl(ben * S.fiyat)} al`, d: `Kasada ${srTL(v.kasa - n)} kalır`, f: () => {
    const b = n > c * 0.8; v.kasa -= n; para(Math.round(ben * S.fiyat)); v.ck = { y: srYil(), n: (v.ck && v.ck.y === srYil() ? v.ck.n : 0) + ben }; for (const x of v.ort) { const k = x.kid && kisi(x.kid); if (k) yakin(k, 2); } if (b) srEt(v, { moral: -3 }); srDeg(v);
    return { m: `${ek(v.ad, "in")} kasasından hesabına ${tl(ben * S.fiyat)} geçti.${ort ? ` Ortaklara da ${srTL(n - ben)} dağıtıldı.` : ""}${b ? " Muhasebeci boş kasaya bakıp bir şey demedi." : ""}`, t: "para" };
  } }; }).concat([{ a: "Vazgeç" }]) });
}
/* genel sekmesinin başı: şirket sana ne kazandırıyor */
function srKazanc(v, yet) {
  const c = v.cep, cek = srCek(v), H = srHisse(v), tam = srTamB(v), ay = tam ? S.is.maas : srUcret(v), L = [], bos = yet ? srRoller(v).filter((q) => q !== "gm" && !srRol(v, q)).length : 0, ck = v.ck && v.ck.y === srYil() ? v.ck.n : 0;
  let h = `<h3>Sana kazandırdığı</h3><div class="beden-kart"><div><span class="etiket">Geçen yıl cebine</span><b class="iyi">${c ? tl((c.t + c.m) * S.fiyat) : "Yıl sonunda"}</b></div><div><span class="etiket">${tam || !yet ? "Aylık maaşın" : "Başkanlık ücretin"}</span><b>${ay ? tl(ay * S.fiyat) : "Yok"}</b></div></div>`;
  if (c) h += `<p class="not">${tl(c.t * S.fiyat)} kâr payı${c.m ? `, ${tl(c.m * S.fiyat)} ${tam ? "maaş" : "ücret"}` : ""}.${ck ? ` Bu yıl kasadan ${tl(ck * S.fiyat)} aldın.` : ""}</p>`; else if (ck) h += `<p class="not">Bu yıl kasadan ${tl(ck * S.fiyat)} aldın.</p>`;
  if (bos) h += `<p class="not asr-kriz"><b>${bos} koltuk boş.</b> Boş her müdürlük yılda ${srTL(srBaz(v) * srBosK(v))} kâr kaybettiriyor. Ekip bölümünden birini bul.</p>`;
  if (yet) {
    L.push(satir({ sol: snSimge("cuzdan"), a: "Kasadan para al", d: cek > 0 ? `En çok ${tl(((cek * H) / 100) * S.fiyat)} alabilirsin` : "Kârdan kasada kalan parayı kendine al", kapali: v.kriz ? "Borç alarmı varken alınmaz" : cek < srBaz(v) * 0.001 ? "Kasada ayıracak para yok" : null, f: () => srCekSor(v) }));
    L.push(satir({ a: "Kâr payı", d: `${SR_TEM[v.tem][0]}. ${SR_TEM[v.tem][2]}`, f: () => sor({ b: "Kâr payı", m: "Her yıl kârın ne kadarı ortaklara dağıtılsın?", s: SR_TEM.map(([a, , d], i) => ({ a: `${a}${i === v.tem ? " (şimdiki)" : ""}`, d, f: () => { v.tem = i; return `Kâr payı kararı deftere geçti: ${a.toLocaleLowerCase("tr")}.`; } })) }) }));
    const mk = v.mk == null ? 1 : v.mk; L.push(satir({ a: "Maaşını belirle", d: `${SR_MK[mk][0]}${tam ? "" : ". Başka işin olduğu için bir bölümünü alırsın"}`, f: () => sor({ b: "Kendi maaşın", m: "Maaş şirketin kasasından çıkar. Çok yükselirse çalışanların morali düşer.", s: SR_MK.map(([a, x], i) => ({ a: `${a}${i === mk ? " (şimdiki)" : ""}`, d: `Ayda ${tl(Math.round((srBMaas(v) * x * (tam ? 1 : SR_HUZUR)) / 500) * 500 * S.fiyat)}`, f: () => { v.mk = i; if (srTamB(v)) S.is.maas = srMaasim(v); return i > mk && i > 1 ? `Yeni maaşın ${tl((tam ? S.is.maas : srUcret(v)) * S.fiyat)}. Haber yemekhaneye senden önce indi.` : `Yeni maaşın ${tl((tam ? S.is.maas : srUcret(v)) * S.fiyat)}.`; } })) }) }));
  } else if (v.bas !== "ben" && v.tem < 3 && S.yas >= 18 && !S.hapis) L.push(satir({ a: "Daha çok kâr payı iste", d: `Şu an: ${SR_TEM[v.tem][0].toLocaleLowerCase("tr")}`, kapali: srBu(v, "kp") ? "Bu yıl istedin" : null, f: () => yap(() => { srIs(v, "kp"); const p = v.bk && kisi(v.bk.kid); if (sans(0.25 + (p ? p.yakinlik / 170 : 0.15) + H / 300)) { v.tem++; return { m: `${v.bk.ad} hesap makinesini önüne çekti, sonra başını salladı. Artık kârın daha büyük bir bölümü ortaklara dağıtılacak.`, t: "iyi" }; } if (p) yakin(p, -2); return `${v.bk.ad} "Önce makineleri yenileyelim" dedi. Bu yıl değişen bir şey yok.`; }) }));
  return h + (L.length ? `<div class="asr-kz">${bolumHam("", L.join(""))}</div>` : "");
}
/* genel sekmesindeki işler: şirketin başındayken */
function srSahipIs(v) {
  const L = [satir({ a: "Yönetim kurulunu topla", d: "Müdürler önerilerini getirir, sen karar verirsin", kapali: srBu(v, "k") || S.bu["srk" + v.sid] ? "Bu yıl toplandınız" : !v.ekip.length ? "Önce en az bir müdür bul" : null, f: () => { srKurul(v); } })];
  if (!srTamB(v)) L.push(satir({ a: "Tam zamanlı başına geç", d: `${S.is ? `${S.is.unvan} işini bırakırsın. ` : ""}Aylık maaşın ${tl(srMaasim(v) * S.fiyat)} olur`, f: () => yap(() => { srIsAl(v); return { m: `Artık bütün günün ${ek(v.ad, "de")}. Çaycı ilk sabah şekerini sordu, ikinci sabah sormadı.`, t: "iyi" }; }) }));
  L.push(satir({ a: "Fabrikayı gez, çalışanlarla konuş", d: "Moral yükselir, sorunları ilk ağızdan duyarsın", kapali: srBu(v, "gez") ? "Bu yıl gezdin" : null, f: () => yap(() => { srIs(v, "gez"); srEt(v, { moral: 6, kalite: 2 }); return sec(["Gece vardiyasında çay içtin. Usta, on yıldır söylediği arızayı nihayet birine anlatabildi.", "Depoda bir saat koli taşıdın. Kimse bir şey demedi ama ertesi gün herkes selam verdi.", "Yemekhanede sıraya girdin. Aşçı mercimeği iki kepçe koydu."]); }) }));
  const cu = canli("cocuk").filter((c) => c.yas >= 5 && c.yas < 18 && !v.vh); if (v.vh) { const c = kisi(v.vh.id); if (c) L.push(satir({ a: `${ek(c.ad, "i")} yanına al`, d: `Veliahdın. Hazırlığı ${Math.round(v.vh.y)}/100`, kapali: srBu(v, "vh") ? "Bu yıl götürdün" : v.vh.y >= 100 ? "Hazır" : null, f: () => yap(() => { srIs(v, "vh"); v.vh.y = Math.min(100, v.vh.y + rnd(9, 15) + (c.zeka > 65 ? 4 : 0)); yakin(c, 4); return c.yas < 12 ? `${c.ad} bütün gün döner sandalyede döndü, sonra "Bu tabelada neden bizim adımız var?" diye sordu.` : `${c.ad} toplantıda köşede oturdu, akşam yemeğinde üç soru sordu. Üçü de iyi soruydu.`; }) })); } else if (cu.length) L.push(satir({ a: "Çocuklarını şirkete getir", d: "Makineleri, depoyu görsünler", kapali: srBu(v, "ck") ? "Bu yıl getirdin" : null, f: () => yap(() => { srIs(v, "ck"); cu.forEach((c) => yakin(c, 4)); srEt(v, { moral: 2 }); return `${cu.map((c) => c.ad).join(" ve ")} forklift sürmek istedi. Müdür direksiyona oturttu, anahtarı cebine koydu.`; }) }));
  return bolum("Bu yıl", L.join(""));
}
const srUzakIs = (v) => { const L = [], bk = v.bk && kisi(v.bk.kid); if (v.bas === "ben") return []; if (S.yas >= 23 && !S.hapis) L.push(satir({ a: "Koltuğu iste", d: bk ? `${bk.ad} şu an başkan` : "Yönetim kuruluna başvur", kapali: srBu(v, "ist") ? "Bu yıl sordun" : null, f: () => yap(() => srKoltukIste(v)) })); return L; };
/* aile büyüğünün yönettiği şirket: çocukken ziyaret, gençken staj, büyüyünce iş ve koltuk */
function srAsirIs(v) {
  const L = [], p = kisi(v.bk.kid), y = S.yas, is = S.is && S.is.sid === v.sid; if (!p) return "";
  if (y >= 4 && y < 18) L.push(satir({ a: "Şirketi gez", d: `${p.ad} seni yanında götürür`, kapali: srBu(v, "gz") ? "Bu yıl gittin" : null, f: () => yap(() => { srIs(v, "gz"); v.haz = Math.min(80, (v.haz || 0) + 5); yakin(p, 5); st("mutluluk", 3); if (sans(0.4)) st("zeka", 1); return y < 10 ? sec([`${p.ad} seni kendi sandalyesine oturttu. Ayakların yere değmiyordu.`, "Paketleme bandını izledin. Yüz on ikiye kadar saydın, sonra karıştırdın.", "Güvenlik görevlisi sana ziyaretçi kartı yazdı. Kart hâlâ çantanda."]) : sec([`${p.ad} bir faturayı önüne koydu, "Nerede hata var?" diye sordu. Buldun.`, "Usta sana makinenin sesinden arızayı nasıl anladığını gösterdi.", `Toplantıda sessizce oturdun. Çıkışta ${p.ad} "Sen ne düşündün?" dedi.`]); }) }));
  if (y >= 14 && y < 18) L.push(satir({ a: "Yazın staj yap", d: "Depodan başlarsın", kapali: S.bu.alyaz ? "Bu yaz çalıştın" : null, f: () => yap(() => { S.bu.alyaz = 1; v.haz = Math.min(80, (v.haz || 0) + 9); yakin(p, 4); const n = fx(rnd(22, 34) * 1000); para(n); return `Bir yaz boyunca koli etiketledin. Kimse patronun çocuğu diye kolay iş vermedi. Hesabına ${tl(n)} yattı.`; }) }));
  if (y >= 18 && !S.hapis) { L.push(is ? satir({ a: "Aile şirketinde çalışıyorsun", d: `${S.is.unvan}. Performansın ${Math.round(S.is.perf)}`, ok: false }) : satir({ a: "Şirkette çalışmaya başla", d: "Yönetici adayı olarak girersin", kapali: S.okul && S.okul.tur ? "Önce okulunu bitir" : S.asker ? "Askerdesin" : null, f: () => yap(() => { const m = meslekBul("aileis"); if (S.is) isBirak(); S.is = { id: m.id, unvan: m.un[0], kurum: v.ad, sid: v.sid, sv: 0, maas: m.maas, perf: 55, yil: 0, yarim: false }; yakin(p, 9); return { m: `${p.ad} seni kapıda karşıladı: "Burada soyadın işe yaramaz, erken gelmek yarar."`, t: "iyi" }; }) }));
    L.push(satir({ a: "Şirketin başına geçmek istediğini söyle", d: { 0: `${p.ad} şimdilik yerinden memnun`, 1: `${p.ad} düşünebilir`, 2: `${p.ad} seni hazır görüyor` }[srIstek(v) > 0.6 ? 2 : srIstek(v) > 0.3 ? 1 : 0], kapali: y < 21 ? "En az 21 yaşında olmalısın" : srBu(v, "ist") ? "Bu yıl sordun" : null, f: () => yap(() => srKoltukIste(v)) })); }
  return bolum("Sen ve şirket", L.join(""));
}
/* koltuk isteyince ihtimal: yakınlık, şirketteki deneyim, okul, başkanın yaşı */
const srIstek = (v) => { const p = v.bk && kisi(v.bk.kid), is = S.is && S.is.sid === v.sid ? S.is : null; return kis(-0.22 + (p ? p.yakinlik / 210 : 0.2) + (is ? 0.12 + is.sv * 0.09 + Math.min(6, is.yil) * 0.03 : 0) + (v.haz || 0) / 330 + (S.egitim >= 5 ? 0.09 : 0) + (S.st.zeka - 50) / 260 + (srYil() - v.bk.dog - 54) * 0.024, 0.02, 0.95); };
function srKoltukIste(v) {
  srIs(v, "ist"); const p = v.bk && kisi(v.bk.kid), ad = v.bk.ad, is = S.is && S.is.sid === v.sid;
  if (sans(srIstek(v))) { if (S.asir === v) srDevral(v, "ben", "emekli"); else srBasYap(v, "ben", "emekli"); srIsAl(v); st("mutluluk", 9); if (p) yakin(p, 5); canliSahne("koltuk", { v, p }); return { b: "Başkan sensin", m: `${ad} anahtarı masanın üstünden sana doğru itti. "Hata yap ama aynısını iki kere yapma" dedi. ${ek(v.ad, "in")} başındasın.`, t: "iyi" }; }
  if (p) yakin(p, -2); return !is && S.asir === v ? `${ad} gülümsedi: "Önce bir yıl depoda, bir yıl satışta çalış. Sonra konuşuruz."` : S.egitim < 4 ? `${ad} "Okulunu bitirseydin bu konuşma kolay olurdu" dedi.` : p && p.yakinlik < 50 ? `${ad} konuyu değiştirdi. Aranız iyi olmadan bu iş olmayacak.` : `${ad} "Birkaç yıl daha" dedi. "O sandalye göründüğünden ağır."`;
}
/* ---- ekip ---- */
function srEkipSek(v, yet) {
  const R = srRoller(v), L = R.map((r) => { const p = srRol(v, r), T = SR_ROL[r]; if (!p) return satir({ sol: '<span class="mini asr-bos">?</span>', a: T.ad, d: yet ? `Boş. ${T.d}` : "Boş", r: "", kapali: yet ? null : true, f: () => sayfaAc(() => srAdaySayfasi(v, r)) }); const b = srBag(p); return satir({ sol: `<span class="mini">${avatar(p.gor, kis(srYas(p), 16, 95), p.cins, { bg: "#e4ded2" })}</span>`, a: `${p.ad} ${p.soyad}`, d: `${T.ad}${b ? `, ${b.toLocaleLowerCase("tr")}` : ""}`, r: String(Math.round(p.yt)), ek: bar(p.yt), f: () => sayfaAc(() => srMudurSayfasi(v, p.id)) }); });
  const n = v.ekip.filter(srAileMi).length; return `<p class="not">${v.ekip.length ? `${v.ekip.length} müdürün ${n ? `${n} tanesi aileden` : "hiçbiri aileden değil"}. ` : ""}Sağdaki sayı yeteneği gösterir. Fabrikada toplam ${NF.format(Math.round(SR_KAD[v.kad].kisi * (0.6 + v.ramp * 0.4)))} kişi çalışıyor.</p>` + bolum("Müdürler", L.join(""));
}
function srAdaySayfasi(v, r) {
  const T = SR_ROL[r], k = "ad" + r; if (!v.aday || v.aday.y !== srYil()) v.aday = { y: srYil() }; if (!v.aday[r]) v.aday[r] = [rnd(36, 52), rnd(50, 66), rnd(66, 88)].map((y) => srProf(v, r, y)); const eski = srRol(v, r), A = srAdaylar(v).sort((a, b) => srKisiYt(b) - srKisiYt(a));
  const cik = () => { if (eski) srIstenAyir(v, eski); }, al = (q) => () => yap(() => { cik(); v.aday[r] = v.aday[r].filter((x) => x !== q); v.ekip.push(q); yigin.pop(); return `${q.ad} ${q.soyad} artık ${ek(v.ad, "in")} ${SR_IS_AD[r]}.`; });
  const aile1 = A.map((p) => { const s = srKabul(v, p, r), y = srKisiYt(p); return satir({ sol: `<span class="mini">${kisiAvatar(p)}</span>`, a: `${p.ad} ${p.soyad}`, d: `${iliskiAd(p)}${p.meslek ? `, ${p.meslek}` : ""}. ${s > 0.7 ? "Seve seve gelir" : s > 0.4 ? "İkna olabilir" : "Pek istekli değil"}`, r: String(y), ek: bar(y), kapali: srBu(v, "t" + p.id) ? "Bu yıl teklif ettin" : null, f: () => yap(() => { srIs(v, "t" + p.id); if (!sans(s)) { yakin(p, -1); return p.meslek && !/işsiz|emekli/.test(p.meslek) ? `${p.ad} "Benim işim var, akrabayla iş olmaz" dedi, sonra çay koydu.` : `${p.ad} biraz düşündü: "Aile yemeğinde iş konuşmak istemiyorum."`; } cik(); const q = srAileden(v, p, r); v.ekip.push(q); srIseBagla(v, q); yakin(p, 9); yigin.pop(); return { m: `${iliskiAd(p)} ${p.ad} artık ${ek(v.ad, "in")} ${SR_IS_AD[r]}. İlk gün yanında ${p.cins === "K" ? "bir saksı çiçek" : "kendi kahve bardağını"} getirdi.`, t: "iyi" }; }) }); }).join("");
  return { b: T.ad, h: `<p class="not">${T.d}. ${eski ? `Şu an bu koltukta ${eski.ad} ${eski.soyad} oturuyor; yeni gelen onun yerine geçer.` : "Koltuk boş."}</p>` + (aile1 ? bolum("Ailenden", aile1) : `<p class="not">Ailende şu an çalışabilecek biri yok. On sekiz yaşını dolduran, okulu biten ve başka işin başında olmayanlar burada çıkar.</p>`) + bolum("Dışarıdan", v.aday[r].map((q) => satir({ sol: `<span class="mini">${avatar(q.gor, srYas(q), q.cins, { bg: "#e4ded2" })}</span>`, a: `${q.ad} ${q.soyad}`, d: `${srYas(q)} yaşında, aylık ${tl(q.maas * S.fiyat)} istiyor`, r: String(q.yt), ek: bar(q.yt), f: al(q) })).join("")) };
}
function srMudurSayfasi(v, id) {
  const p = v.ekip.find((q) => q.id === id); if (!p) return srAdaySayfasi(v, "gm"); const T = SR_ROL[p.rol], k = srKisiMi(p), yet = srBasta(v), adil = srAdil(v, p.rol, p.yt), b = srBag(p), egt = Math.round(SR_KAD[v.kad].maas * 1.6), L = [];
  if (yet) {
    L.push(satir({ a: "Zam yap", d: `Maaşı ${tl(Math.round(p.maas * 1.15) * S.fiyat)} olur`, kapali: srBu(v, "z" + p.id) ? "Bu yıl yaptın" : null, f: () => yap(() => { srIs(v, "z" + p.id); p.maas = Math.round((p.maas * 1.15) / 500) * 500; srAlt(p, 12); if (k && (k.tip === "es" || k.tip === "cocuk")) k.maas = p.maas; return `${p.ad} zarfı açtı, bir an yüzüne baktı, sonra "Hak etmeye çalışacağım" dedi.`; }) }));
    L.push(satir({ a: "Yöneticilik eğitimine gönder", d: `${srTL(egt)} şirket kasasından, iki yıl boyunca yeteneği artar`, kapali: p.egt ? "Eğitimi sürüyor" : v.kasa < egt ? "Kasada para yok" : p.yt >= 94 ? "Öğreneceği kalmamış" : null, f: () => yap(() => { v.kasa -= egt; p.egt = 2; p.tav = kis(p.tav + 5, 0, 98); srAlt(p, 5); srDeg(v); return `${p.ad} iki hafta sonu kayıptı. Döndüğünde tahtaya bir şema çizdi, kimse silmeye kıyamadı.`; }) }));
    if (p.rol !== "gm" && !srRol(v, "gm")) L.push(satir({ a: "Genel müdür yap", d: SR_ROL.gm.d, f: () => yap(() => { p.rol = "gm"; p.maas = Math.max(p.maas, srAdil(v, "gm", p.yt)); srAlt(p, 14); if (k) srIseBagla(v, p); return `${p.ad} artık genel müdür. Eski odası hâlâ boş, yeni odasında iki pencere var.`; }) }));
    for (const r of srRoller(v)) if (r !== p.rol && r !== "gm" && !srRol(v, r) && L.length < 6) L.push(satir({ a: `${SR_ROL[r].ad} yap`, d: "Başka bölüme geçir", f: () => yap(() => { p.rol = r; if (k) srIseBagla(v, p); return `${p.ad} eşyalarını bir koliye koyup koridorun öteki ucuna taşındı.`; }) }));
    if (k && k.tip === "cocuk" && (!v.vh || v.vh.id !== k.id)) L.push(satir({ a: "Veliahdın yap", d: "Senden sonra koltuğa o oturur", f: () => yap(() => srVeliaht(v, k)) }));
    if (srYas(p) >= 21 && S.yas >= 45) L.push(satir({ a: "Başkanlığı ona devret", d: "Hisselerin sende kalır, kâr payı almaya devam edersin", f: () => sor({ b: "Koltuğu devret", m: `${ek(v.ad, "in")} başkanlığını ${p.ad} ${ek(p.soyad, "e")} bırakıyorsun. Emin misin?`, s: [{ a: "Devret", ana: true, f: () => { const is = S.is && S.is.sid === v.sid; if (k) srBasYap(v, k, "emekli"); else { srIstenAyir(v, p); srBasYap(v, { ...srKimlik(p), yas: srYas(p), yt: p.yt }, "emekli"); } if (k) { v.nes++; yakin(k, 16); } if (is) isBirak(); return { b: "Devir teslim", m: `Anahtarları ${ek(p.ad, "e")} verdin. Kapıdan çıkarken eline eski kartvizitini aldın, cebine koydun.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) }));
    L.push(satir({ a: "İşten çıkar", cls: "tehlike", d: k ? `${iliskiAd(k)} bunu kolay unutmaz` : `Tazminatı ${srTL(p.maas * 4)}`, f: () => sor({ b: "İşten çıkar", m: `${p.ad} ${p.soyad} ile yollarınızı ayırıyorsun.`, s: [{ a: "Çıkar", f: () => { srIstenAyir(v, p); v.kasa = Math.max(0, v.kasa - p.maas * 4); srDeg(v); yigin.pop(); if (k) { yakin(k, -24); st("mutluluk", -4); srEt(v, { moral: p.yt < 45 ? 3 : -3 }); return `${p.ad} konuşmadı. Bayramda masada bir sandalye boş kaldı.`; } srEt(v, { moral: -3 }); return `${p.ad} kutusunu toplayıp çıktı.`; } }, { a: "Vazgeç", ana: true }] }) }));
  }
  return { b: T.ad, h: `<div class="kisi"><span class="buyuk">${avatar(p.gor, kis(srYas(p), 16, 95), p.cins, { bg: "#e4ded2" })}</span><div><b>${esc(p.ad)} ${esc(p.soyad)}</b><span>${T.ad}</span><small>${b ? `${b}, ` : ""}${srYas(p)} yaşında. ${p.yil ? `${p.yil} yıldır burada` : "Yeni başladı"}</small></div></div>` + srGos("Yetenek", p.yt) + srGos("Memnuniyet", p.sad) + `<p class="not">Aylık maaşı ${tl(p.maas * S.fiyat)}. ${p.maas < adil * 0.9 ? "Benzer işte çalışanlar daha çok kazanıyor." : p.maas > adil * 1.12 ? "Piyasanın üstünde kazanıyor." : "Piyasaya uygun."}</p>` + bolum("Ne yapmak istersin?", L.join("")) };
}
function srVeliaht(v, c) { const e = v.vh; v.vh = { id: c.id, ad: c.ad, dog: srYil() - c.yas, y: e && e.id === c.id ? e.y : c.sir === v.sid ? 40 : 0 }; yakin(c, 8); canli("cocuk").filter((k) => k !== c && k.yas >= 12).forEach((k) => yakin(k, -7)); return `Akşam yemeğinde söyledin: senden sonra koltuğa ${c.ad} oturacak.${canli("cocuk").length > 1 ? " Masanın öteki ucunda bir çatal tabağa sertçe bırakıldı." : ""}`; }
/* ---- kararlar ---- */
function srKararSek(v) {
  const B = srBaz(v), f = srBuyutF(v), lim = Math.max(0, srLimit(v) - v.borc), L = [], G = [], O = [], y = (o, k, ad, d, m) => satir({ a: ad, d: `${srTL(B * o)}. ${d}`, kapali: srBu(v, k) ? "Bu yıl yaptın" : v.kasa < B * o ? "Kasada para yok" : null, f: () => yap(() => { srIs(v, k); v.kasa -= Math.round(B * o); return m(); }) });
  if (f) { const kr = Math.min(lim, Math.max(0, f - v.kasa)), ek0 = f - v.kasa - kr; L.push(satir({ a: `Büyüt: ${v.kad + 1 < 2 ? SR_SEK[v.sek].k[v.kad + 1] : SR_KAD[v.kad + 1].ad}`, d: `Yatırım ${srTL(f)}${kr > 0 ? `, ${srTL(kr)} kısmı krediyle` : ", hepsi kasadan"}`, kapali: ek0 > 0 ? `${srTL(ek0)} daha gerekiyor` : v.pazar < 45 ? "Önce pazar payını 45'e çıkar" : v.kriz ? "Borç alarmı varken olmaz" : v.ramp < 1 ? "Son yatırım henüz tam çalışmıyor" : null, f: () => sor({ b: "Büyük yatırım", m: `${v.ad} artık ${(v.kad + 1 < 2 ? SR_SEK[v.sek].k[v.kad + 1] : SR_KAD[v.kad + 1].ad).toLocaleLowerCase("tr")} olacak. Yatırım ${srTL(f)}.${kr > 0 ? ` Bankaya ${srTL(kr)} borçlanacaksınız.` : ""}`, s: [{ a: "İmzala", ana: true, f: () => { srBuyut(v, kr); st("mutluluk", 7); if (v.kad >= 4) rozetVer("holding"); return { b: "Kurdele kesildi", m: `${v.ad} artık ${srKadAd(v).toLocaleLowerCase("tr")}. Açılışta makası sana uzattılar; yanında ${canli("es")[0] ? canli("es")[0].ad : canli("cocuk")[0] ? canli("cocuk")[0].ad : "eski ustabaşı"} vardı.`, t: "iyi" }; } }, { a: "Henüz değil" }] }) })); }
  L.push(y(0.02, "urun", "Yeni ürün geliştir", "Kalite artar", () => { v.sonU = srYil(); const a = v.kad >= 2 ? srYt(v, "arge") : srYt(v, "uretim"), u = sec(SR_SEK[v.sek].u), ok = sans(0.35 + a / 170); srEt(v, { kalite: ok ? 7 : 2, pazar: ok ? 5 : 0, itibar: ok ? 3 : 0 }); return ok ? { m: `Yeni ürün çıktı: ${u}. İlk ay sipariş telefonları susmadı.`, t: "iyi" } : `Yeni ürün çıktı: ${u}. Müşteriler biraz mesafeli.`; }), y(0.02, "rek", "Reklam kampanyası", "Pazar payı ve itibar artar", () => { srEt(v, { pazar: 6, itibar: 4 }); return "Şehrin girişindeki panoda artık sizin adınız var."; }), y(0.012, "prim", "Çalışanlara prim dağıt", "Moral artar", () => { srEt(v, { moral: 11 }); return "Primler bayramdan önce yattı. Servis otobüsünde türkü söylenmiş."; }), y(0.008, "hay", "Bölgene yatırım yap", "Okul, burs, park. İtibar artar", () => { srEt(v, { itibar: 8, moral: 2 }); S.karma += 5; return sec([`${v.ad} Ortaokulu'nun kapısını sen açtın. Müdür adını yanlış okudu, kimse düzeltmedi.`, "Kırk öğrenciye burs verdiniz. Biri teşekkür mektubunda fabrikada çalışmak istediğini yazmış."]); }));
  if (v.kad >= 2 && v.kol.length < 4) L.push(satir({ a: "Yeni bir sektöre gir", d: `${srTL(B * 0.09)}. Ciro büyür, kötü yıllar yumuşar`, kapali: v.kasa < B * 0.09 ? "Kasada para yok" : srBu(v, "kol") ? "Bu yıl girdin" : null, f: () => sor({ b: "Yeni sektör", m: "Hangi alana girelim?", s: Object.keys(SR_SEK).filter((q) => q !== v.sek && !v.kol.includes(q)).sort(() => Math.random() - 0.5).slice(0, 4).map((q) => ({ a: SR_SEK[q].ad, f: () => { srIs(v, "kol"); v.kasa -= Math.round(B * 0.09); v.kol.push(q); srDeg(v); return { m: `${v.ad} artık ${SR_SEK[q].ad.toLocaleLowerCase("tr")} işinde de var.`, t: "iyi" }; } })) }) }));
  const kd = Math.min(lim, B * 0.1); G.push(satir({ a: "Kredi çek", d: `${srTL(kd)} kasaya girer`, kapali: kd < B * 0.01 ? "Bankalar daha fazla vermiyor" : null, f: () => yap(() => { v.borc += Math.round(kd); v.kasa += Math.round(kd); v.krY = { y: srYil(), n: (v.krY && v.krY.y === srYil() ? v.krY.n : 0) + Math.round(kd) }; srDeg(v); return `Banka ${srTL(kd)} krediyi onayladı.`; }) }));
  const od = Math.min(v.kasa, v.borc); if (v.borc > 0) G.push(satir({ a: "Borç öde", d: `${srTL(od)} kapanır`, kapali: od < 1000 ? "Kasada para yok" : null, f: () => yap(() => { v.kasa -= od; v.borc -= od; srDeg(v); return v.borc < 1 ? { m: "Son taksit de ödendi. Muhasebe bir pasta aldı.", t: "iyi" } : `${srTL(od)} borç ödendi.`; }) }));
  G.push(satir({ a: "Kendi cebinden para koy", d: `Nakdin ${tl(S.para)}`, kapali: S.para < fx(100000) ? "Paran yetmiyor" : null, f: () => sor({ b: "Sermaye koy", m: "Şirkete ne kadar aktaralım?", s: [0.1, 0.25, 0.5, 0.9].map((o) => Math.floor((S.para * o) / 1e4) * 1e4).filter((n) => n >= 1e4).map((n) => ({ a: tl(n), f: () => { para(-n); v.kasa += Math.round(n / S.fiyat); srDeg(v); return `${tl(n)} şirket kasasına geçti.`; } })).concat([{ a: "Vazgeç" }]) }) }));
  const H = srHisse(v), T = srToplam(v); O.push(satir({ a: "Hissenin beşte birini sat", d: `Yaklaşık ${srTL((T * H * 0.2 * 0.9) / 100)}, senin hesabına`, kapali: H < 10 ? "Payın zaten az" : null, f: () => sor({ b: "Hisse sat", m: `Payının beşte biri bir yatırımcıya geçecek. Yüzde ${NF1.format(H * 0.8)} sende kalır.`, s: [{ a: "Sat", f: () => srHisseSat(v, 20) }, { a: "Vazgeç", ana: true }] }) }));
  if (v.kad >= 3 && !v.halka) O.push(satir({ a: "Halka arz et", d: `Yüzde 25 borsada satılır, ${srTL(T * 0.3)} kasaya girer`, kapali: v.itibar < 55 ? "İtibarın en az 55 olmalı" : H < 40 ? "Payın yetmiyor" : null, f: () => sor({ b: "Halka arz", m: "Şirketin bir bölümünü herkes alabilecek. Kararlarını artık gazeteler de konuşacak.", s: [{ a: "Gongu çal", ana: true, f: () => { const o = 25; v.ort.forEach((x) => (x.o = Math.round(x.o * (100 - o)) / 100)); srOrtEkle(v, { t: "halk", ad: "Borsadaki yatırımcılar", o }); v.kasa += Math.round(T * 0.3); v.halka = srYil(); srEt(v, { itibar: 8, pazar: 4 }); st("mutluluk", 8); rozetVer("gong"); return { b: "Gong çaldı", m: `${v.ad} artık borsada. Gongu çaldığında ekranda soyadın kayıyordu.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) }));
  v.ort.filter((o) => o.t !== "halk").slice(0, 5).forEach((o) => { const k = o.kid && kisi(o.kid), n = Math.round(T * (o.o / 100) * (k ? 1.05 : 1.2) * S.fiyat); O.push(satir({ a: `${o.ad} payını satın al`, d: `Yüzde ${NF1.format(o.o)}, ${tl(n)}`, kapali: S.para < n ? "Paran yetmiyor" : srBu(v, "ha" + o.ad) ? "Bu yıl sordun" : null, f: () => yap(() => { srIs(v, "ha" + o.ad); if (k && !sans(0.3 + k.yakinlik / 160)) { yakin(k, -3); return `${k.ad} "Bu hisse bana kaldı, bende kalsın" dedi.`; } para(-n); v.ort = v.ort.filter((x) => x !== o); srDeg(v); if (k) yakin(k, 3); return { m: `Yüzde ${NF1.format(o.o)} pay da sana geçti. Artık yüzde ${NF1.format(srHisse(v))} senin.`, t: "iyi" }; }) })); });
  O.push(satir({ a: "Şirketi sat", cls: "tehlike", d: "Bütün payını satar, çıkarsın", f: () => sor({ b: "Şirketi sat", m: `${v.kur} yılında kurulan ${ek(v.ad, "i")} satıyorsun. ${v.nes > 1 ? `${srNesil(v.nes)} kuşakta bitecek.` : "Geri dönüşü yok."}`, s: [{ a: "Sat", f: () => { sayfaKapat(); return srHisseSat(v, 100); } }, { a: "Vazgeç", ana: true }] }) }));
  return bolum("Büyüme", L.join("")) + bolum("Para", G.join("")) + bolum("Ortaklık", O.join(""));
}
/* ---- kuşaklar: başkanların portreleri, ortaklar, veliaht ---- */
function srKusakSek(v, yet) {
  const bs = srBaskan(v), D = [...v.tar.map((t) => ({ t, y: `${t.bas}–${t.son}` })), { t: bs, y: `${v.tb} yılından beri`, son: 1 }];
  let h = `<div class="asr-duvar">${D.map(({ t, y, son }) => `<figure class="${son ? "simdi" : ""}"><span>${avatar(t.gor, son ? (v.bas === "ben" ? S.yas : srYil() - v.bk.dog) : 62, t.cins, { bg: son ? "#e4ded2" : "#cfc7b8" })}</span><figcaption><b>${esc(t.ad)}</b><small>${y}</small></figcaption></figure>`).join("")}</div>`;
  const H = srHisse(v), P = [...(S.asir === v ? [{ ad: `${v.bk.ad} ${v.bk.soyad}`, o: H, k: iliskiAd(kisi(v.bk.kid) || {}) }] : [{ ad: "Sen", o: H }]), ...v.ort.map((o) => ({ ad: o.soyad ? `${o.ad} ${o.soyad}` : o.ad, o: o.o, k: o.kid && kisi(o.kid) ? iliskiAd(kisi(o.kid)) : o.bag || (o.t === "ortak" ? "Yatırımcı" : "") }))].filter((x) => x.o > 0);
  h += `<h3>Ortaklar</h3><div class="asr-ort"><div class="asr-cubuk">${P.map((x, i) => `<i style="flex:${x.o};--r:${["#c2471a", "#2f57ad", "#b8860b", "#2f6f4f", "#7a3b78", "#4b5160", "#13747d"][i % 7]}"></i>`).join("")}</div>${P.map((x, i) => `<div><i style="--r:${["#c2471a", "#2f57ad", "#b8860b", "#2f6f4f", "#7a3b78", "#4b5160", "#13747d"][i % 7]}"></i><span>${esc(x.ad)}${x.k ? `<small>${esc(x.k)}</small>` : ""}</span><b>%${NF1.format(x.o)}</b></div>`).join("")}</div>`;
  if (yet) { const c = canli("cocuk"), kd = v.vh && kisi(v.vh.id); h += bolum("Senden sonra", c.length ? c.map((k) => satir({ sol: `<span class="mini">${kisiAvatar(k)}</span>`, a: k.ad, d: kd === k ? `Veliahdın. Hazırlığı ${Math.round(v.vh.y)}/100` : `${k.yas} yaşında${k.sir === v.sid ? ", şirkette çalışıyor" : ""}`, kapali: kd === k ? "Seçili" : null, f: () => yap(() => srVeliaht(v, k)) })).join("") : "") + (c.length ? `<p class="not">Çocuğunla devam ettiğinde şirket satılmaz, koltuk ona geçer. Hazırlığı yüksek veliaht işe güçlü başlar.</p>` : `<p class="not">Çocuğun olursa şirket ona kalır ve yeni kuşakta devam eder.</p>`); }
  return h;
}

/* ================= şirket kurmak ================= */
const SR_KUR = Math.round(SR_KAD[0].ciro * SR_YAT); let srTas = null;
function srKurSayfasi() {
  const T = srTas || (srTas = { sek: "gida", ad: `${S.soyad} Gıda`, kendi: 0, kr: 0 }), pes = SR_KUR * (T.kr ? 0.5 : 1), Q = SR_SEK[T.sek], var2 = srL().length >= 2;
  return { b: "Şirketini kur", cls: "asr-kur", h: `<div class="asr-ust">${srLogo({ ad: T.ad || "Ş", sek: T.sek }, 60)}<div><b class="asr-onad">${esc(T.ad)}</b><small>${Q.k[0]} olarak başlar</small></div></div>
    <label class="asr-ad"><span>Tabelada ne yazsın?</span><input maxlength="26" value="${esc(T.ad)}" autocomplete="off" spellcheck="false"></label>
    <h3>Hangi işi yapacaksın?</h3><div class="asr-sek">${Object.entries(SR_SEK).map(([k, q]) => `<button class="${k === T.sek ? "on" : ""}" aria-pressed="${k === T.sek}" data-a="${act(() => { T.sek = k; if (!T.kendi) T.ad = `${S.soyad} ${q.ad}`; ses("tik"); sayfaCiz(true); })}">${srSim(k, 40)}<span>${q.ad}</span></button>`).join("")}</div>
    <p class="not">${Q.risk >= 0.16 ? "Yılları çok oynak: iyi yılı çok iyi, kötü yılı çok kötü." : Q.risk >= 0.11 ? "Orta riskli bir iş." : "Sakin bir iş, büyük sürpriz az olur."} İlk ürünün: ${Q.u[0]}.</p>
    <h3>Sermaye</h3><div class="asr-para">${[0, 1].map((k) => `<button class="${T.kr === k ? "on" : ""}" aria-pressed="${T.kr === k}" data-a="${act(() => { T.kr = k; ses("tik"); sayfaCiz(true); })}"><b>${k ? "Yarısı krediyle" : "Hepsi benden"}</b><span>${tl(fx(SR_KUR * (k ? 0.5 : 1)))}</span><small>${k ? `Şirket ${tl(fx(SR_KUR / 2))} borçla başlar` : "Borçsuz başlarsın"}</small></button>`).join("")}</div>
    <button class="btn ana asr-tamam" data-a="${act(() => { if (S.para < fx(pes) || var2 || !T.ad.trim()) return; const v = srKurul0(T); srTas = null; sayfaKapat(); yap(() => { st("mutluluk", 8); rozetVer("patron"); return { b: "Kurdele senin", m: `${v.ad} kuruldu: ${srKadAd(v).toLocaleLowerCase("tr")}, on dört çalışan ve bir çay ocağı. Şimdi üç müdür bulman gerekiyor. Ailenden biri işe başlamak ister belki.`, t: "iyi" }; }); sayfaAc(() => srSayfasi(v), true); })}" ${S.para < fx(pes) || var2 ? 'aria-disabled="true"' : ""}>${var2 ? "Zaten iki şirketin var" : S.para < fx(pes) ? `${tl(fx(pes) - S.para)} eksiğin var` : `Kur: ${tl(fx(pes))}`}</button>`,
    bagla: (el) => { const i = el.querySelector(".asr-ad input"); if (i) i.addEventListener("input", () => { T.ad = i.value; T.kendi = 1; el.querySelector(".asr-onad").textContent = i.value; }); } };
}
function srKurul0(T) { const pes = SR_KUR * (T.kr ? 0.5 : 1); para(-fx(pes)); const v = srYeni({ ad: T.ad.trim().slice(0, 26), sek: T.sek, ek: { basYas: S.yas, borc: T.kr ? SR_KUR / 2 : 0, kasa: Math.round(SR_KAD[0].ciro * 0.05) } }); S.varlik.push(v); if (!S.okul && !(S.is && !S.is.yarim)) srIsAl(v); srDeg(v); rozetVer("tabela"); return v; }
/* büyüyen işletme şirkete dönüşür: şube zinciri tek çatı altında toplanır */
const SR_ISL = { bufe: "gida", firin: "gida", kafe: "gida", market: "gida", restoran: "gida", yazilim: "teknoloji", eticaret: "lojistik", kuafor: "kozmetik", galeri: "lojistik" };
const _isletmeYonetSr = isletmeYonet;
isletmeYonet = function (v) { const r = _isletmeYonetSr(v); if (S.varlik.includes(v) && v.tip === "isletme" && S.yas >= 20 && srL().length < 2) r.h += bolum("Büyük düşün", satir({ a: "Şirkete dönüştür", d: "Aileni işe al, kuşaktan kuşağa kalsın", kapali: (v.sube || 1) < 3 ? "En az üç şuben olmalı" : null, f: () => sor({ b: "Şirkete dönüştür", m: `${ek(v.ad, "in")} ${v.sube} şubesi tek şirket altında toplanacak. Artık müdürlerin, yönetim kurulun ve ortakların olacak.`, s: [{ a: "Dönüştür", ana: true, f: () => { const q = srYeni({ ad: `${v.ad}`, sek: SR_ISL[v.tur] || "gida", kur: v.kurulus || srYil(), kad: v.deger > 15e6 ? 1 : 0, ek: { basYas: S.yas, itibar: v.itibar, kalite: v.kalite, pazar: 40, kasa: Math.round(Math.max(0, v.deger - (v.deger > 15e6 ? SR_KAD[1].ciro : SR_KAD[0].ciro) * 0.3)) } }); S.varlik = S.varlik.filter((x) => x !== v); S.varlik.push(q); if (!(S.is && !S.is.yarim)) srIsAl(q); srDeg(q); rozetVer("tabela"); sayfaAc(() => srSayfasi(q), true); return { m: `Tabelalar aynı kaldı, altlarına küçük harflerle "Anonim Şirketi" yazıldı. ${v.ad} artık bir şirket.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) })); return r; };

/* ================= menülere bağlama ================= */
const srSatir = (v) => satir({ sol: srLogo(v), a: v.ad, d: S.asir === v ? `Aile şirketi, başında ${v.bk.ad} var` : `${v.bas === "ben" ? "Başkanı sensin" : `Başkanı ${v.bk.ad}`}, payın %${NF1.format(srHisse(v))}`, r: S.asir === v ? srTL(srToplam(v)) : tl(v.deger * S.fiyat), f: () => sayfaAc(() => srSayfasi(v)) });
const _aileSayfasiSr = aileSayfasi;
aileSayfasi = function () { const r = _aileSayfasiSr(), v = S.asir; if (v) r.h = r.h.replace(/<\/div>$/, "") + bolum("Aile şirketi", satir({ sol: srLogo(v), a: v.ad, d: `${srKadAd(v)}, ${v.kur} yılından beri`, r: srTL(srToplam(v)), f: () => sayfaAc(() => srSayfasi(v)) })) + "</div>"; else if (srL().length) r.h = r.h.replace(/<\/div>$/, "") + bolum("Aile şirketi", srL().map(srSatir).join("")) + "</div>"; return r; };
const _iliskiSr = iliskiSayfasi;
iliskiSayfasi = function () { const r = _iliskiSr(), v = S.asir; if (v && !S.hapis) r.h += bolum("Ailenin durumu", satir({ sol: srLogo(v), a: v.ad, d: `Aile şirketi, başında ${v.bk.ad} var`, f: () => sayfaAc(() => srSayfasi(v)) })); return r; };
ROZETLER.push({ id: "tabela", ad: "Tabelada soyadın", acik: "Kendi şirketini kur" }, { id: "aibaskan", ad: "Büyük koltuk", acik: "Aile şirketinin başına geç" }, { id: "holding", ad: "Asansörde kırk düğme", acik: "Şirketini holdinge dönüştür" }, { id: "gong", ad: "Gong sesi", acik: "Şirketini halka arz et" }, { id: "kusak3", ad: "Üç kuşak, bir tabela", acik: "Aile şirketini üçüncü kuşağa taşı" }, { id: "asir", ad: "Yüz yıllık defter", acik: "Şirketin yüzüncü yaşını kutlasın" });
const _rozetSr = rozetKontrol;
rozetKontrol = function () { _rozetSr(); if (!S) return; for (const v of srL()) { if (v.nes >= 3 && v.bas === "ben") rozetVer("kusak3"); if (srYil() - v.kur >= 100) rozetVer("asir"); if (v.kad >= 4 && v.bas === "ben") rozetVer("holding"); } };

/* ================= olaylar ================= */
const srO = () => { const v = srBenim(); return v && srBasta(v) ? v : null; }, srAk = (v, f) => v.ekip.filter((p) => { const k = srKisiMi(p); return k && k.canli && (!f || f(k, p)); }), srTut = (p, a = "") => (S["_srp" + a] = p.id), srP = (a = "") => { const v = srO(); return (v && v.ekip.find((p) => p.id === S["_srp" + a])) || null; };
const srW = (w, f) => ({ w, k: () => { const v = srO(); return !!v && (!f || !!f(v)); } });
OLAYLAR.push(
  { id: "sr-iki", ...srW(6, (v) => srAk(v).length >= 2), b: "İki sandalye, tek masa", m: () => { const v = srO(), [a, b] = srAk(v).sort(() => Math.random() - 0.5); S._srp = a.id; S._srq = b.id; return `${a.ad} ile ${b.ad} toplantıda tartıştı. Şimdi ikisi de ayrı ayrı kapını çalıyor.`; }, s: [
    { a: "İkisini aynı odaya kapat", f: () => { const v = srO(), a = srP(), b = v.ekip.find((p) => p.id === S._srq); if (a) srAlt(a, 3); if (b) srAlt(b, 3); srEt(v, { moral: 4 }); return "Bir saat sonra çaylar bitmiş, sorun da bitmişti."; } },
    { a: "Haklı olanı seç", d: "Bölümünün sayılarına bakarsın", f: () => { const v = srO(), a = srP(), b = v.ekip.find((p) => p.id === S._srq); if (!a || !b) return null; const [x, y] = a.yt >= b.yt ? [a, b] : [b, a]; srAlt(x, 8); srAlt(y, -14); srEt(v, { kalite: 3 }); return `Sayılar ${ek(x.ad, "i")} haklı çıkardı. ${y.ad} o akşam yemeğe gelmedi.`; } },
    { a: "Aile işi, evde konuşuruz", f: () => { const v = srO(), a = srP(); if (a) srAlt(a, -4); srEt(v, { moral: -6 }); return "Evde de konuşulmadı. Koridorda iki ayrı grup oluştu."; } }] },
  { id: "sr-zam", ...srW(5, (v) => srAk(v, (k, p) => p.maas < srAdil(v, p.rol, p.yt) * 1.2).length), b: "Kapı aralığından", m: () => { const v = srO(), p = sec(srAk(v, (k, q) => q.maas < srAdil(v, q.rol, q.yt) * 1.2)); srTut(p, "z"); return `${p.ad} kapını araladı: "Ben buraya soyadım için gelmedim. Ama dışarıda daha çok veriyorlar."`; }, s: [
    { a: "Maaşını artır", f: () => { const p = srP("z"); if (!p) return null; p.maas = Math.round((p.maas * 1.25) / 500) * 500; srAlt(p, 15); const k = srKisiMi(p); if (k && (k.tip === "es" || k.tip === "cocuk")) k.maas = p.maas; return `Yeni maaşı ${tl(p.maas * S.fiyat)}. ${p.ad} teşekkür etti ve kapıyı bu kez kapattı.`; } },
    { a: "Hisse ver", d: "Yüzde iki senin payından", f: () => { const v = srO(), p = srP("z"); if (!p || srHisse(v) < 12) return "Payın hisse vermeye yetmedi."; srOrtEkle(v, { t: "kisi", kid: p.kid, ad: p.ad, soyad: p.soyad, cins: p.cins, gor: p.gor, o: 2 }); srDeg(v); srAlt(p, 22); return `${p.ad} artık şirketin yüzde ikisine ortak. O günden sonra ışıkları da kendisi kapatıyor.`; } },
    { a: "Seneye bakarız", f: () => { const p = srP("z"); if (p) srAlt(p, -13); return "Başını salladı. Masasına dönerken adımları biraz sertti."; } }] },
  { id: "sr-kaza", ...srW(4), b: "Siren", m: () => "Öğleden sonra üretimde bir çalışanın eli makineye sıkıştı. Ambulans yolda.", s: [
    { a: "Hastaneye onunla git", f: () => { const v = srO(); srEt(v, { kasa: -0.004, moral: 9, itibar: 3 }); S.karma += 3; return "Gece yarısına kadar koridorda bekledin. Parmakları kurtuldu. Annesi sana bir termos çay verdi."; } },
    { a: "Bütün makinelere koruma taktır", d: "Üretim bir hafta durur", f: () => { const v = srO(); srEt(v, { kasa: -0.012, moral: 7, kalite: 4 }); S.karma += 2; return "Bir hafta üretim durdu. Bir daha kimsenin canı yanmadı."; } },
    { a: "Tutanağı avukata bırak", f: () => { const v = srO(); srEt(v, { moral: -13, itibar: -8 }); S.karma -= 5; return "Tutanakta \"dikkatsizlik\" yazıyordu. Yemekhanede kimse sana bakmadı."; } }] },
  { id: "sr-ihale", ...srW(5, (v) => v.kad >= 1), b: "Kapalı zarf", m: () => "Büyük bir devlet ihalesi açıldı. Aracı biri de aradı: \"Rakibin teklifini görmek ister misiniz?\"", s: [
    { a: "Kendi teklifini ver", f: () => { const v = srO(); if (sans(0.28 + (v.kalite + v.itibar) / 330)) { srEt(v, { kasa: 0.05, pazar: 8, itibar: 5 }); return { m: "Zarflar açıldı, kazanan siz oldunuz. Kimse size bir şey borçlu değil, siz de kimseye.", t: "iyi" }; } srEt(v, { kasa: -0.003 }); return "İhaleyi başka biri aldı. Dosyanız iyiydi, fiyatınız yüksekti."; } },
    { a: "Rakibin zarfına bak", d: "Suç", f: () => { const v = srO(); S.karma -= 9; if (sans(0.45)) { srEt(v, { kasa: -0.05, itibar: -24 }); st("mutluluk", -9); return { m: "Aracı telefonları kayda alınıyormuş. İhale iptal edildi, ceza kesildi, haber her yerde.", t: "kotu" }; } srEt(v, { kasa: 0.06, pazar: 8 }); return "İhaleyi aldınız. O gece uyku tutmadı."; } },
    { a: "Girme", f: () => "Zarfı açmadan geri yolladın." }] },
  { id: "sr-teklif", ...srW(4, (v) => v.kad >= 1 && srHisse(v) > 30), b: "Yabancı misafir", m: () => { const v = srO(); return `Yabancı bir grup ${ek(v.ad, "i")} almak istiyor. Masaya ${srTL(srToplam(v) * 1.35)} yazan bir kâğıt koydular.`; }, s: [
    { a: "Tabela satılık değil", f: () => { const v = srO(); srEt(v, { moral: 9, itibar: 5 }); return "Kâğıdı geri ittin. Haber kapıdan önce yemekhaneye ulaştı, alkış koptu."; } },
    { a: "Bir kısmını sat", d: "Payının dörtte biri", f: () => { const v = srO(), h = srHisse(v) * 0.25, n = Math.round(srToplam(v) * 1.35 * (h / 100) * S.fiyat); srOrtEkle(v, { t: "ortak", ad: "Yabancı ortak", o: h }); para(n); srDeg(v); return { m: `Hesabına ${tl(n)} geçti. Artık toplantılar iki dilde yapılıyor.`, t: "para" }; } },
    { a: "Hepsini sat", d: "Şirket aileden çıkar", f: () => { const v = srO(), n = Math.round(srToplam(v) * 1.35 * (srHisse(v) / 100) * S.fiyat); para(n); srBasKapat(v, "satış"); srDagit(v); S.varlik = S.varlik.filter((x) => x !== v); return { m: `${ek(v.ad, "i")} sattın, hesabına ${tl(n)} geçti. Ertesi ay tabela değişti.`, t: "para" }; } }] },
  { id: "sr-usta", ...srW(4), b: "Yeşil defter", m: () => "Otuz yıllık ustabaşı emekli oluyor. Elinde yeşil bir defter var: makinelerin bütün huyları içinde yazılı.", s: [
    { a: "Ona bir tören yap", f: () => { const v = srO(); srEt(v, { kasa: -0.001, moral: 9, kalite: 3 }); return "Defteri yeni ustaya kendi eliyle verdi. Son sayfada \"Yağını unutma\" yazıyordu."; } },
    { a: "Danışman olarak kalmasını iste", f: () => { const v = srO(); srEt(v, { kasa: -0.003, kalite: 7 }); return "Haftada iki gün geliyor. Diğer beş gün de telefonla arıyor."; } },
    { a: "İmzala, yolla", f: () => { const v = srO(); srEt(v, { moral: -7, kalite: -4 }); return "Defteri çantasına koyup gitti. İlk arıza cuma günü çıktı."; } }] },
  { id: "sr-grev", ...srW(5, (v) => v.moral < 42 && v.kad >= 1), b: "Kapıda davul", m: () => "Sabah fabrikanın kapısında davul vardı. Çalışanlar iş bıraktı: \"Zam yoksa üretim yok.\"", s: [
    { a: "Aşağı in, masaya otur", f: () => { const v = srO(); srEt(v, { kasa: -0.025, moral: 24, itibar: 3 }); return "Kaldırımda, plastik sandalyelerde anlaştınız. Davul bu kez kutlama için çaldı."; } },
    { a: "Bekle, yorulurlar", f: () => { const v = srO(); srEt(v, { kasa: -0.05, moral: -8, pazar: -6 }); return "On sekiz gün sürdü. Siparişlerin bir kısmı rakibe gitti."; } },
    { a: "Yerlerine başkasını al", f: () => { const v = srO(); srEt(v, { kasa: -0.02, moral: -20, itibar: -14 }); S.karma -= 7; return "Kapı açıldı, makineler çalıştı. Kimse kimsenin adını bilmiyordu."; } }] },
  { id: "sr-yil", ...srW(40, (v) => { const n = srYil() - v.kur; return n >= 25 && n % 25 === 0 && v.kut !== n; }), b: "Mum sayısı", m: () => { const v = srO(), n = srYil() - v.kur; v.kut = n; return `${v.ad} ${n} yaşında. ${n >= 100 ? "Bir asır. Müzeden bile aradılar." : n >= 50 ? "Yarım yüzyıldır aynı tabela." : "Çeyrek asır oldu."}`; }, s: [
    { a: "Bütün çalışanlarla kutla", f: () => { const v = srO(), n = srYil() - v.kur; srEt(v, { kasa: -0.004, moral: 14, itibar: 6 }); st("mutluluk", 6); S.kisiler.filter((k) => k.canli && ["anne", "baba", "es", "cocuk", "kardes"].includes(k.tip)).forEach((k) => yakin(k, 4)); if (n >= 100) rozetVer("asir"); return { m: `Uzun masalar kuruldu, pasta fabrikanın şeklindeydi. ${v.tar.length ? `Konuşmanda ${ek(v.tar[0].ad, "in")} adını söyleyince bir sessizlik oldu.` : "En eski çalışan ilk dilimi sana uzattı."}`, t: "iyi" }; } },
    { a: "Bir belgesel çektir", d: "İtibar artar", f: () => { const v = srO(); srEt(v, { kasa: -0.012, itibar: 15 }); return "Belgeselde eski bir fotoğraf vardı: üç kişi, bir tezgâh ve bir kedi."; } },
    { a: "Bugün de çalışıyoruz", f: () => { const v = srO(); srEt(v, { moral: -4 }); return "Takvimden bir yaprak daha koptu."; } }] },
  { id: "sr-cocuk", ...srW(6, (v) => canli("cocuk").some((c) => c.yas >= 17 && c.yas <= 30 && !c.sir && !c.cvp)), b: "Başka bir yol", m: () => { const v = srO(), c = sec(canli("cocuk").filter((q) => q.yas >= 17 && q.yas <= 30 && !q.sir && !q.cvp)); S._src = c.id; c.cvp = 1; return `${c.ad} yemekten sonra söyledi: "Ben ${ek(v.ad, "de")} çalışmak istemiyorum. Kendi yolumu seçeceğim."`; }, s: [
    { a: "Yolun açık olsun", f: () => { const c = kisi(S._src); yakin(c, 16); st("mutluluk", 1); return `${c.ad} rahat bir nefes aldı. "Kapı hep açık" dedin, o da biliyordu.`; } },
    { a: "Bir yıl dene, sonra karar ver", f: () => { const v = srO(), c = kisi(S._src), r = srRoller(v).find((q) => q !== "gm" && !srRol(v, q)); if (c.yas >= 18 && r && !c.okuyor && !c.isletme && sans(0.3 + c.yakinlik / 160)) { const p = srAileden(v, c, r); v.ekip.push(p); srIseBagla(v, p); return { m: `${c.ad} denemeyi kabul etti. Artık ${SR_IS_AD[r]} koltuğunda oturuyor.`, t: "iyi" }; } yakin(c, -3); return `${c.ad} "Bir yıl uzun" dedi.`; } },
    { a: "Bu şirket senin için kuruldu", f: () => { const c = kisi(S._src); yakin(c, -15); return `${c.ad} tabağını kaldırdı ve odasına gitti. Kapıyı çarpmadı, bu daha kötüydü.`; } }] },
  { id: "sr-gazete", ...srW(4, (v) => v.itibar > 55), b: "Kayıt düğmesi", m: () => { const v = srO(); return `Bir gazeteci "${v.nes > 1 ? `${srNesil(v.nes).toLocaleLowerCase("tr")} kuşak` : "sıfırdan kurmak"}" üzerine röportaj istiyor. Kayıt düğmesine bastı: "En büyük hatanız neydi?"`; }, s: [
    { a: "Dürüstçe anlat", f: () => { const v = srO(); srEt(v, { itibar: 9, moral: 4 }); return "Röportaj çok paylaşıldı. En çok da hatanı anlattığın bölüm."; } },
    { a: "Aileni öv", f: () => { const v = srO(); srEt(v, { itibar: 3 }); srAk(v).forEach((p) => srAlt(p, 6)); return "Gazeteyi annen gibi kesip saklayanlar oldu."; } },
    { a: "Rakibine laf at", f: () => { const v = srO(); srEt(v, sans(0.5) ? { pazar: 6, itibar: -4 } : { itibar: -10 }); return "Başlık tam da istediğin gibi değildi."; } }] },
  { id: "sr-calan", ...srW(3, (v) => v.ekip.some((p) => !srAileMi(p) && p.sad < 50) || !srRol(v, "mali")), b: "Eksik fatura", m: () => "Muhasebe aynı faturanın iki kez ödendiğini buldu. İmza tanıdık birinin.", s: [
    { a: "Onunla baş başa konuş", f: () => { const v = srO(); if (sans(0.5)) { srEt(v, { kasa: 0.004, moral: 2 }); return "Başını öne eğdi, parayı taksitle geri ödemeye söz verdi. Eşi hastaymış."; } srEt(v, { kasa: -0.012 }); return "\"Yanlışlık olmuş\" dedi. Ertesi hafta istifa edip kayboldu."; } },
    { a: "Denetçi çağır", f: () => { const v = srO(); srEt(v, { kasa: -0.004, itibar: 3, moral: -3 }); return "Üç yıllık defter tarandı, açık kapatıldı. Artık her faturada iki imza var."; } },
    { a: "Görmezden gel", f: () => { const v = srO(); srEt(v, { kasa: -0.02 }); return "Fatura sayısı ertesi ay arttı."; } }] },
  { id: "sr-torun", ...srW(5, () => (S.yas >= 55 && canli("cocuk").some((c) => (c.torunlar || []).some((t) => srYil() - t.dogum >= 5 && srYil() - t.dogum <= 14)))), b: "Küçük müdür", m: () => { const c = canli("cocuk").find((q) => (q.torunlar || []).some((t) => srYil() - t.dogum >= 5 && srYil() - t.dogum <= 14)), t = c.torunlar.find((q) => srYil() - q.dogum >= 5 && srYil() - q.dogum <= 14); S._src = c.id; S._srt = t.ad; return `Torunun ${t.ad} bugün şirkette. Koltuğuna oturdu, telefonu kaldırdı: "Alo, burası patron."`; }, s: [
    { a: "Ona küçük bir kartvizit bastır", f: () => { const v = srO(), c = kisi(S._src); yakin(c, 7); srEt(v, { moral: 4 }); st("mutluluk", 7); return `Kartta "${S._srt}, Geleceğin Başkanı" yazıyor. Bir tane de güvenliğe verdi.`; } },
    { a: "Fabrikayı birlikte gezin", f: () => { const v = srO(); srEt(v, { moral: 6 }); st("mutluluk", 6); return `${S._srt} her makineye bir isim taktı. Ustalar isimleri kullanmaya başladı.`; } }] },
  { id: "sr-eski", ...srW(5, (v) => v.ekip.some((p) => { const k = srKisiMi(p); return k && k.tip === "eski"; })), b: "Aynı asansör", m: () => { const v = srO(), p = v.ekip.find((q) => { const k = srKisiMi(q); return k && k.tip === "eski"; }); srTut(p, "e"); return `Boşandınız ama ${p.ad} hâlâ ${ek(srO().ad, "de")} çalışıyor. Bu sabah asansörde ikiniz kaldınız.`; }, s: [
    { a: "İşini iyi yapıyor, kalsın", f: () => { const p = srP("e"); if (p) srAlt(p, 9); return "Dördüncü kata kadar hava durumunu konuştunuz."; } },
    { a: "Tazminatını verip ayrıl", f: () => { const v = srO(), p = srP("e"); if (p) { srIstenAyir(v, p); srEt(v, { kasa: -0.006 }); } return "Son iş gününde masasındaki saksıyı sekretere bıraktı."; } }] },
);

/* ================= canlı sahneler: yönetim kurulu ve koltuk devri ================= */
/* duvardaki portre: daha önce çizilmiş yüz varsa çerçevenin içine o konur */
async function srTablo(C, t, x, y, z, o = {}) {
  let url = null; try { const an = b3Anahtar(t.gor, o.yas || 62, t.cins, { bg: "#cfc7b8" }); url = B3F.get(an) || (await b3Depo.al(an)); } catch (e) {} C.kontrol(); let r = null; if (url) r = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; setTimeout(() => ok(null), 1500); }); C.kontrol();
  const W = 256, H = 320, c = b3Tuv(W, H), k = c.getContext("2d"), g = k.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9a8f7c"); g.addColorStop(1, "#5f574b"); k.fillStyle = g; k.fillRect(0, 0, W, H); if (r) k.drawImage(r, 10, 4, 236, 236); else { k.fillStyle = "#4a4338"; k.beginPath(); k.ellipse(W / 2, 118, 46, 58, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(W / 2, 262, 98, 92, 0, Math.PI, 0); k.fill(); } k.fillStyle = "#efe7d6"; k.fillRect(0, 240, W, 80); k.fillStyle = "#3a322a"; k.textAlign = "center"; k.font = '800 30px "Manrope","Helvetica Neue",Arial,sans-serif'; k.fillText(`${t.ad} ${t.soyad}`, W / 2, 276, 236); k.font = '600 22px "Manrope","Helvetica Neue",Arial,sans-serif'; k.fillText(t.bas ? `${t.bas}–${t.son}` : String(t.y || ""), W / 2, 305, 236);
  const M = b3M.M, d = M.doku(k.getImageData(0, 0, W, H), {}); (cn.sil = cn.sil || []).push(d); const p = b3MYap((q) => q.mal("metal", "#c9a04c").kutu(0, 0, -0.2, 5.4, 6.7, 0.36, 0.12, 1)), q = b3EYap(); q.mal("boya", "#ffffff").levha(0, 0, 0.02, 4.8, 6); const e = b3EParca(M, q, { tur: "deri", renkD: d, renk: [1, 1, 1, 1], renk2: [1, 1, 1, 0], boya: 0, puruz: 0.8, yansi: 0.3 }); b3M.sil.push(...e.map((n) => n.ag)); return b3MSabit([...p, ...e], b3EMat(x, z, 0, y), { mer: [x, y, z], yar: 5, kapsiz: 1 });
}
CN_SET.kurul = async function (C, v) {
  const L = cnOda(C, { w: 66, d: 74, yuk: 27, zemin: ["parke", "#7d5638"], duvar: ["siva", "#dcd3c1"], tavan: "#f1ece2", fon: "#3a322c", ac: [{ yan: "b", u: -12, en: 20, alt: 3, ust: 23, tip: "pencere" }, { yan: "b", u: 14, en: 20, alt: 3, ust: 23, tip: "pencere" }, { yan: "d", u: 24, en: 9, alt: 0, ust: 21, tip: "dis", renk: "#7a5233" }] }); cnIsik("gunduz"); const z = -36.9;
  L.push(C.koy((y) => { y.mal("ahsap", "#6a4630").k(0, 0, 0.35, 44, 27, 0.7, 0.05, 1); y.mal("ahsap", "#59392a"); for (let i = 0; i <= 11; i++) y.k(-22 + i * 4, 0, 0.8, 0.28, 27, 0.3, 0.05, 1); }, 0, z, 0, 0, { yar: 30, yuk: 13 }));
  const T = v.tar.slice(-3), n = T.length; for (let i = 0; i < n; i++) await srTablo(C, T[i], (i - (n - 1) / 2) * 7.4, 18.6, z + 1.5); if (!n) cnPano(C, [[v.ad, 250, 92], [`${v.kur} yılından beri`, 350, 48]], 15, 7.5, 0, 18.4, z + 1.4, 0, "#efe7d6", "#3a322a");
  L.push(C.koy((y) => { y.mal("ahsap", "#7a5233").k(0, 7, 0, 10.4, 0.6, 31, 0.3, 2); y.mal("mat", "#2b2e34"); for (const q of [-10.5, 0, 10.5]) y.k(0, 0, q, 4.6, 7, 1.4, 0.1, 1); for (const q of [-8, 0, 8]) for (const s of [-1, 1]) { y.mal("boya", "#f6f3ea").k(s * 3.4, 7.6, q, 2.8, 0.1, 2.1, 0.03, 1); y.mal("cam", "#cfe3ee").torna(s * 3.1, 7.6, q - 2, [[0.36, 0], [0.42, 1.2]], 14); } y.mal("boya", "#f6f3ea").k(0, 7.6, -13.2, 2.1, 0.1, 2.8, 0.03, 1); y.mal("lake", "#26282e").k(2.4, 7.6, -13, 1.5, 0.28, 2.2, 0.08, 1); cnVazo(y, 0, 7.6, 3.4, "#e9e2d4", 0.8); }, 0, -4, 0, 0, { yar: 18, yuk: 6 }));
  C.bas1 = C.esya("ofis", 0, -23.4, 0, { r: "#2a2320" }); C.san = [[-8, 1], [-8, -1], [0, 1], [0, -1], [8, 1], [8, -1]].map(([q, s]) => C.esya("ofis", s * -8.3, -4 + q, (s * Math.PI) / 2, { r: "#3b2f2a" })); L.push(C.bas1, ...C.san, C.esya("bitki", -27, -31, 0, { q: 2 }), C.esya("bitki", 27, -31, 0, { q: 1 }));
  C.koy((y) => { y.mal("mat", "#26282e").boru([[0, 27, -14], [0, 21.4, -14]], 0.07, 5).boru([[0, 27, 6], [0, 21.4, 6]], 0.07, 5); y.mal("metal", "#c9a04c").k(0, 20.9, -4, 1.1, 0.7, 26, 0.2, 2); y.mal("isik", "#ffe9c4").k(0, 20.6, -4, 0.8, 0.35, 25, 0.1, 1); }, 0, 0, 0, 0, { kapsiz: 1, golsuz: 1, yar: 20, yuk: 21 }); cnGolge(L, 50);
};
const srGiy = (p) => (p.yas >= 16 ? "gunduz" : 0);
const srSahneKisi = (q) => { const k = srKisiMi(q); return k && k.gor ? k : { gor: q.gor, yas: kis(srYas(q), 18, 95), cins: q.cins, ad: q.ad, id: q.id }; };
CN_SAHNE.kurul = {
  ad: ({ v }) => `${v.ad} yönetim kurulu`, alt: ({ v }) => `${srKadAd(v)}, ${srNesil(v.nes).toLocaleLowerCase("tr")} kuşak`,
  async kur(C, { v, G }) {
    await CN_SET.kurul(C, v); C.kisi("ben", S, { giy: S.cins === "E" ? "davet" : "gunduz", yuz: "sicak" }); const E = [], hafif = b3M.yavas || b3Kad.n > 1; for (const x of G) if (!E.includes(x.p)) E.push(x.p); for (const q of v.ekip) if (!E.includes(q) && E.length < (hafif ? 3 : 5)) E.push(q);
    C.uye = E.map((q, i) => { const p = srSahneKisi(q); C.kisi("u" + i, p, { giy: srGiy(p), mut: q.sad, yuz: q.sad > 55 ? "sicak" : "normal" }); return "u" + i; }); C.kim = (q) => "u" + E.indexOf(q);
  },
  gorunum(C) { cnOtur(C, "ben", C.bas1, 0, "masada"); C.uye.forEach((k, i) => cnOtur(C, k, C.san[i], 0, i % 2 ? "masada" : "otur")); C.bak(C.uye, "ben"); C.bak("ben", C.uye[0]); C.kam({ h: [0, 10.6, -14], en: 46, enD: 23.5, don: 0.22, eg: 0.16, sur: { uz: -1.3 } }); },
  async oyna(C, { v, G }) {
    const kisa = (m) => m.replace(/^"|"$/g, ""); await C.de("ben", cnHangi(["Herkes geldiyse başlayalım.", "Çaylar geldi mi? O zaman başlıyoruz.", "Günaydın. Bugün konuşacak çok şey var."]), { poz: 0, s: 2 });
    for (let i = 0; i < G.length; i++) {
      const x = G[i], k = C.kim(x.p), B = C.k(k); B.ad = `${x.p.ad}, ${SR_ROL[x.p.rol].ad.toLocaleLowerCase("tr")}`; C.yakin(k, { en: 12, enD: 9.8, sur: { uz: -0.6 } }); C.bak("ben", k); await C.de(k, kisa(x.g.m(v)), { poz: "konusOtur", yuz: "normal", kime: "ben" }); if (i % 2) C.omuz(k, "ben", { en: 15, enD: 12 }); else C.yakin("ben", { yan: B.x < 0 ? -0.5 : 0.5, en: 12, enD: 10.4 });
      const s0 = x.p.sad, m0 = v.moral, s = await C.sec(x.g.s.map((q) => q[0]), i === G.length - 1 ? "Son konu. Kararın ne?" : "Kararın ne?"), r = srKarar(v, x, s), iyi = x.p.sad - s0, d = v.moral - m0; C.yuz(k, iyi > 3 ? "gul" : iyi < -3 ? "uzgun" : "normal"); if (iyi > 6) C.poz(k, "alkisOtur"); C.yuz(C.uye.filter((u) => u !== k), d > 6 ? "gul" : d < -6 ? "uzgun" : "normal");
      C.kam(i % 2 ? { h: [0, 10, -8], en: 40, enD: 22, don: -0.6, eg: 0.18, sur: { uz: -1.1 } } : { h: [0, 10.4, -12], en: 42, enD: 23, don: 0.42, eg: 0.17, sur: { uz: -1.1 } }); await C.anlat(r); if (iyi > 6) C.poz(k, "otur");
    }
    C.yakin("ben", { yan: 0.3, en: 12, enD: 10.4 }); await C.de("ben", cnHangi(["Tamam. Tutanağı imzalıyorum, herkese kolay gelsin.", "Bitti bile. Kimse çayını soğutmasın.", "Teşekkür ederim. Seneye yine aynı masada."]), { poz: 0, yuz: "gul" }); C.kam({ h: [0, 13, -20], en: 44, enD: 24, don: 0.1, eg: 0.05, sur: { uz: -2 } }); await C.bekle(1.2, 1);
  },
};
CN_SAHNE.koltuk = {
  ad: ({ v }) => `${v.ad}, yeni başkan`, alt: ({ v }) => `${srNesil(v.nes)} kuşak`,
  async kur(C, d) {
    const { v, p } = d; await CN_SET.kurul(C, v); C.kisi("ben", S, { giy: S.cins === "E" ? "davet" : "gunduz", yuz: "ciddi" }); if (p && p.gor && p.canli) C.kisi("o", p, { giy: srGiy(p), yuz: "sicak" }); else { const q = v.ekip.find((x) => !srAileMi(x)) || v.ekip[0]; if (q) { const k = srSahneKisi(q); C.kisi("o", k, { giy: srGiy(k), yuz: "ciddi" }); C.ekip = q; } else { const c = cnHangi(["E", "K"]); C.kisi("o", { gor: gorunusUret(c), yas: 61, cins: c, ad: "Eski muhasebeci" }, { giy: "gunduz", yuz: "ciddi" }); } } C.eski = p && p.gor && p.canli ? p : null;
  },
  gorunum(C) { C.yer("ben", 14, 14, Math.PI + 0.5, "ayakta"); C.yer("o", 5.2, -25.2, 0.7, "onde"); C.bak("o", "ben"); C.bak("ben", "o"); C.kam({ h: [0, 11, -20], en: 46, enD: 26, don: 0.2, eg: 0.1, sur: { uz: -1.6 } }); cnMuzik("agir", 14, 0.5); },
  async oyna(C, { v, p }) {
    const T = v.tar[v.tar.length - 1], e = C.eski; C.yaz("", e ? `${p.ad} seni masanın başında bekliyordu.` : "Oda bıraktıkları gibiydi. Kalemin kapağı bile açıktı."); await C.yuru("ben", [[14, -10], [12.4, -21]], { hiz: 11 }); await C.don("ben", C.baki("ben", "o"), 0.4); C.ikili("o", "ben", { payD: 5.4 });
    if (e) { await C.de("o", cnHangi([`Bu sandalyede çok uykusuz kaldım. Şimdi sıra sende.`, "Ben buraya ilk geldiğimde bu masa yoktu. Sen geldiğinde her şey vardı. Kıymetini bil."]), { yuz: "sicak", kime: "ben" }); C.yakin("ben", { en: 12, enD: 9.6 }); C.yuz("ben", "sicak"); await C.bekle(0.8, 1); C.yakin("o", { en: 12, enD: 9.6 }); await C.de("o", "Anahtar bu. Kapıyı en son çıkan kapatır.", { yuz: "gul" }); }
    else { C.yakin("o", { en: 12, enD: 9.6 }); await C.de("o", T ? `${T.ad} ${T.cins === "K" ? "Hanım" : "Bey"} her sabah önce o pencereyi açardı. Başınız sağ olsun.` : "Hoş geldiniz. Herkes sizi bekliyordu.", { yuz: "uzgun", kime: "ben" }); if (T) { C.bak("ben", null); C.don("ben", Math.PI, 0.6).catch(() => {}); C.kam({ h: [0, 18.4, -35], en: 26, enD: 14, don: 0.12, eg: -0.02, sur: { uz: -0.8 } }); await C.anlat(`Duvarda ${ek(T.ad, "in")} fotoğrafı asılıydı. Yanında bir kişilik boş yer vardı.`); } }
    C.kam({ h: [0, 10.4, -20], en: 34, enD: 19, don: 0.24, eg: 0.09 }); C.sus(); C.bak("ben", null); if (e) C.yuru("o", [[11, -31]], { hiz: 7 }).then(() => C.don("o", -0.9, 0.4)).catch(() => {}); else C.yer("o", 11, -25.5, -0.9, "onde"); await C.yuru("ben", [[7, -28], [0, -28.4]], { hiz: 9 }); await C.don("ben", 0, 0.4); cnOtur(C, "ben", C.bas1, 0, "masada"); C.bak("o", "ben"); await C.bekle(0.6);
    C.yakin("ben", { yan: 0.3, en: 12, enD: 10.2 }); const s = await C.sec(["Bu şirket hepimizin", "Önce herkesi tek tek dinleyeceğim", "Artık bazı şeyler değişecek"], "İlk sözün ne olacak?"), a = [["Bu şirket benim değil, hepimizin. Birlikte büyüteceğiz.", { moral: 6 }], ["Önce susup dinleyeceğim. Kapım bu hafta herkese açık.", { moral: 3, kalite: 3 }], ["Artık bazı şeyler değişecek. Yarın sabah sekizde başlıyoruz.", { pazar: 5, moral: -2 }]][s]; srEt(v, a[1]); if (C.ekip) srAlt(C.ekip, s === 2 ? -3 : 5); await C.de("ben", a[0], { poz: 0, yuz: s === 2 ? "ciddi" : "sicak", kime: "o" });
    C.yuz("o", s === 2 ? "normal" : "gul"); if (s !== 2) C.alkis(["o"], 2.4); C.kam({ h: [0, 13.4, -22], en: 40, enD: 22, don: 0.12, eg: 0.05, sur: { uz: -2.2 } }); await C.bekle(2.2, 1);
  },
};
