"use strict";
/* Gelir ve gider: faturalar, araba masrafları, vergiler, günlük harcama.
   Yıl sonu hesabı da "Gelir ve gider" ekranı da aynı listeyi kullanır; ekranda ne yazıyorsa o kesilir.
   Tutarlar 2026 sonu Türkiye fiyatlarına yakındır, yıllıktır ve S.fiyat ile çarpılmamıştır.
   Durum S.gid = { y: yaşam düzeyi 0-3, tel: 0-2, net: 0-2, bas: trafik sigortası basamağı 0-8, kaza }
   S.hesap = son yılın dökümü { y, gl: [[ad, n]], gd: [[grup, ad, n]] } */

/* sıra renk sırasıdır: yan yana gelen dilimler renk körlüğünde de ayrılır */
const GD_GRUP = { ev: ["Ev", "ev"], yasam: ["Günlük yaşam", "tencere"], araba: ["Araba", "araba"], fatura: ["Faturalar", "simsek"], cocuk: ["Çocuklar", "bebek"], diger: ["Diğer", "para"], kredi: ["Kredi taksitleri", "banka"], saglik: ["Sağlık", "saglik"] };
const GD_DUZEY = [["Tasarruflu", 0.72, -2, "Evde yemek, indirim takibi. Mutluluk biraz düşer."], ["Dengeli", 1, 0, "Ne kısarsın ne saçarsın."], ["Rahat", 1.2, 1, "Dışarıda yemek, yeni kıyafet. Biraz mutlu eder."], ["Bol keseden", 1.42, 2, "Canın ne isterse. Kenara az kalır."]];
const GD_TEL = [["5 GB hat", 290, "Ayın yirmisinde internet biter"], ["25 GB hat", 520, "Çoğu kişiye yeter"], ["Sınırsız hat", 890, "Video izlerken paket düşünmezsin"]];
const GD_NET = [["Ev interneti yok", 0, "Telefonun internetiyle idare edersin"], ["100 Mbps", 690, "Dizi, oyun, görüntülü arama"], ["Fiber 1000 Mbps", 1190, "Evde herkes aynı anda yayın izler"]];
/* ısınma (doğal gaz) ve serinleme (elektrik) şehre göre */
const GD_ISI = { Erzurum: 1.9, Van: 1.7, Sivas: 1.7, Kayseri: 1.5, Ankara: 1.35, Eskişehir: 1.35, Konya: 1.3, Malatya: 1.3, Edirne: 1.15, Bursa: 1.05, Trabzon: 0.95, Rize: 0.95, Gaziantep: 0.9, Diyarbakır: 1, Mardin: 0.85, Şanlıurfa: 0.7, Manisa: 0.8, Denizli: 0.8, İzmir: 0.6, Aydın: 0.55, Muğla: 0.5, Hatay: 0.5, Adana: 0.45, Mersin: 0.4, Antalya: 0.4 };
const GD_SICAK = new Set(["Adana", "Mersin", "Antalya", "Hatay", "Şanlıurfa", "Diyarbakır", "Mardin", "Aydın", "Muğla", "Gaziantep", "İzmir"]);
const GD_EV = { "1+1": 0.8, "2+1": 1, "3+1": 1.2, mustakil: 1.6, villa: 2.6 };
/* trafik sigortası basamakları: 4 yeni sürücü, 8 yıllarca hasarsız, 0 çok hasarlı */
const GD_BASAMAK = [3, 2.35, 1.8, 1.4, 1, 0.88, 0.76, 0.64, 0.5];
/* motorlu taşıtlar vergisi: motor hacmi (cm³) üst sınırı; yaş 1-3, 4-6, 7-11, 12-15, 16 ve üstü */
const GD_MTV = [[1300, 5750, 4010, 2240, 1690, 595], [1600, 10016, 7510, 4355, 3075, 1180], [1800, 19460, 15220, 8960, 5460, 2110], [2000, 30660, 23610, 13880, 8260, 3250], [2500, 45990, 33390, 20850, 12455, 4925], [3000, 64130, 55790, 34850, 18740, 6870], [3500, 97670, 87880, 52940, 26420, 9690], [4000, 153570, 132600, 78090, 34850, 13880], [1e9, 251350, 188490, 111620, 50160, 19460]];
const GD_KW = [70, 85, 105, 120, 150, 180, 210, 240, 1e9];
const GD_YAKIT = { Benzin: 77.4, Dizel: 89.2, "Benzin ve LPG": 46.5, Hibrit: 77.4, Elektrik: 7 };

function gdHaz() { const g = S.gid || (S.gid = {}); if (g.y == null) g.y = 1; if (g.tel == null) g.tel = 1; if (g.net == null) g.net = 1; if (g.bas == null) g.bas = 4; return g; }

/* ================= araba ================= */
/* o yıl kaç kilometre yapılır: aynı yıl içinde hep aynı sonucu verir; işe gidip gelmeyen az kullanır */
function yilKm(v) {
  const i = S.varlik.filter((x) => x.tip === "araba").indexOf(v), r = tohum(`${v.vid || v.ad}${v.yil}${S.yas}km`);
  return Math.round(r.ara(7000, 18000) * (S.is ? 1 : 0.55) * (i <= 0 ? 1 : i === 1 && canli("es").length ? 0.6 : 0.15));
}
function gdMotor(q, M) {
  if (/kWh/.test(M[6])) return { kw: M[1] * 0.7355 };
  const cc = /^(\d+) cc/.exec(M[0]), l = /^(\d+\.\d+)/.exec(M[0]); if (cc) return { cc: +cc[1], iki: 1 };
  return { cc: l ? Math.round(+l[1] * 1000) : { "xDrive30d": 3000, "xDrive50e": 3000, "35 TFSI": 1500, "T8 AWD": 2000 }[M[0]] || 1600 };
}
function gdMtv(q, M, yas) {
  const m = gdMotor(q, M), s = yas <= 3 ? 1 : yas <= 6 ? 2 : yas <= 11 ? 3 : yas <= 15 ? 4 : 5;
  if (m.iki) return m.cc > 650 ? [0, 4900, 2900, 1800, 1450, 700][s] : [0, 2450, 1500, 1100, 700, 700][s];
  return m.kw ? Math.round(GD_MTV[GD_KW.findIndex((k) => m.kw <= k)][s] / 4) : GD_MTV.find((r) => m.cc <= r[0])[s];
}
const gdSigorta = (q, M) => { const m = gdMotor(q, M); return Math.round(((9000 + 6100 * sehirBul(S.sehir).k) * GD_BASAMAK[gdHaz().bas] * (m.iki ? 0.35 : m.kw ? 0.9 : 1)) / 10) * 10; };
function gdYakit(M, km) { const t = parseFloat(String(M[6]).replace(",", ".")) || 6.5, y = M[2]; return Math.round((km / 100) * (y === "Hibrit" ? Math.max(3.4, t) : y === "Benzin ve LPG" ? t * 1.2 : t) * (GD_YAKIT[y] || 77.4)); }
/* bir arabanın yıllık masrafı; km verilmezse bu yılın kilometresi */
function gdAraba(v, o = {}) {
  const q = otoTani(v), M = otoMt(q, v.mt || 0), yas = Math.max(1, S.dogum + S.yas - (v.my || v.yil) + 1), km = o.km == null ? yilKm(v) : o.km, k = sehirBul(S.sehir).k, L = [["Zorunlu trafik sigortası", gdSigorta(q, M)], ["MTV", gdMtv(q, M, yas)]];
  if (v.kasko) L.push(["Kasko", Math.round(kaskoUcret(v))]);
  if (S.hapis) return L;
  L.push([M[2] === "Elektrik" ? "Şarj" : "Yakıt", gdYakit(M, km)]); if (yas > 3 && (o.ort ? 1 : S.yas % 2 === 0)) L.push(["Muayene ve egzoz ölçümü", o.ort ? 1874 : 3748]);
  L.push(["Otopark, köprü ve otoyol", Math.round((2500 + 3600 * k) * (km > 5000 ? 1 : 0.3))]); return L;
}
/* ilandaki araba için ortalama yıllık masraf */
const gdIlan = (i) => { const M = otoMt(i.q, i.mt), yas = Math.max(1, yrYil() - i.yil + 1); return { sig: gdSigorta(i.q, M), mtv: gdMtv(i.q, M, yas), yak: gdYakit(M, 12500) }; };

/* ================= gelir vergisi dilimi ================= */
/* maaş ocak ayının net tutarıdır; yıl içinde dilim yükseldikçe kesinti artar */
const gdVergi = (m) => { const D = [[190000, 0.15], [400000, 0.2], [1500000, 0.27], [5300000, 0.35], [Infinity, 0.4]]; let t = 0, a = 0; for (const [u, r] of D) { if (m <= a) break; t += (Math.min(m, u) - a) * r; a = u; } return t; };
function gdDilim(net) { if (net <= 28100) return 0; const m = ((net - 4211) / 0.85) * 12; return Math.max(0, Math.round(gdVergi(m) - gdVergi(336906) - (m * 0.15 - 50535))); }

const gdDilimYil = () => (S.is && !S.is.yarim && !S.gurbet && !S.hapis ? gdDilim(S.is.maas) : 0);

/* ================= giderler ================= */
const gdOgr = () => !!(S.okul && (S.okul.tur === "uni" || (["hazirlik", "acik"].includes(S.okul.tur) && !(S.is && !S.is.yarim))));
/* günlük yaşam dışındaki her şey */
function giderKalem() {
  const L = [], e = (g, ad, n) => { if (Math.abs(n) >= 1) L.push([g, ad, Math.round(n)]); }, X = S.gurbet ? S.gurbet.giderX : 1, D = gdHaz();
  const ebev = canli("anne").length + canli("baba").length > 0, aile = S.evde && ebev, ogr = gdOgr(), es = canli("es")[0], huzur = S.emekli && S.emekli.huzur, buyuk = S.yas >= 18 && !S.hapis;
  const kisi = 1 + (es ? 1 : 0) + canli("cocuk").filter((c) => c.yas < 18 && c.velayet !== "es").length, v = evinV(), ke = S.kiraEv && !S.gurbet && S.kiraEv.sehir === S.sehir ? S.kiraEv : null, isi = S.gurbet ? 1.2 : GD_ISI[S.sehir] || 1;
  if (buyuk && !aile && !ogr && !huzur) {
    if (!evSahibi()) e("ev", "Kira", kiraTutar() * 12 * X);
    const b = GD_EV[(v && v.tur) || (ke && ke.tur)] || 1, k = 0.76 + 0.24 * kisi;
    e("fatura", "Elektrik", 640 * 12 * b * k * (S.gurbet || !GD_SICAK.has(S.sehir) ? 1 : 1.25) * X); e("fatura", "Su", 330 * 12 * Math.sqrt(b) * (0.6 + 0.4 * kisi) * X); e("fatura", "Doğal gaz", 880 * 12 * b * (0.9 + 0.1 * kisi) * isi * X); if (D.net) e("fatura", "Ev interneti", GD_NET[D.net][1] * 12 * X);
  }
  if (buyuk && ((!aile && !ogr) || (S.is && !S.is.yarim) || S.emekli)) e("fatura", es && !es.maas ? "Cep telefonları" : "Cep telefonu", GD_TEL[D.tel][1] * 12 * (es && !es.maas ? 2 : 1) * X);
  if (buyuk && aile && S.is && !S.is.yarim) e("ev", "Eve katkın", Math.min(20000, S.is.maas * 0.15) * 12);
  for (const h of S.varlik) if (h.tip === "ev") { e("ev", "Emlak vergisi", h.deger * 0.001); e("ev", "Ev bakımı ve onarım", h.deger * 0.0025); }
  for (const a of S.varlik) if (a.tip === "araba") for (const [ad, n] of gdAraba(a)) e("araba", ad, n);
  for (const l of S.varlik) if (l.tip === "luks") { const q = LUKSLER.find((x) => x.id === l.tur); if (q && q.bakim) e("diger", `${l.ad} bakımı`, q.bakim); }
  // velayeti eski eşte olan çocuğun ev gideri sende değildir, ortaksa yarısı sendedir
  e("cocuk", "Çocuk masrafları", canli("cocuk").filter((c) => c.yas < 18).reduce((t, c) => t + (c.velayet === "es" ? 0 : c.velayet === "ortak" ? 0.5 : 1), 0) * GIDER.cocuk * 12);
  if (typeof cocukGider === "function") e("cocuk", "Özel okul ve üniversite", cocukGider());
  if (typeof ruhGider === "function") e("saglik", "Terapi ve ilaç", ruhGider());
  if (S.beden && S.beden.spor) e("saglik", "Spor salonu", 15000);
  if (S.bayrak.sigara) e("diger", "Sigara", 1500 * 12);
  if (S.beden && S.beden.alkol >= 25) e("diger", "İçki", (S.beden.alkol >= 50 ? 3000 : 1200) * 12);
  for (const f of GIDER_KANCA) { const n = f() || 0; if (n) e(f.grup || "diger", f.ad || "Diğer", n); }
  for (const k of S.krediler || []) e("kredi", k.ad, k.taksit);
  // aynı adlı kalemler tek satırda toplanır (iki araba, iki ev)
  const T = []; for (const x of L) { const y = T.find((q) => q[0] === x[0] && q[1] === x[1]); if (y) y[2] += x[2]; else T.push(x); } return T;
}
/* günlük harcama elde kalana göre büyür: az kazanan zorunluyu alır, çok kazanan çok harcar */
function yasamKalem(gelir, L) {
  if (S.yas < 18 || S.hapis) return [];
  const D = gdHaz(), X = S.gurbet ? S.gurbet.giderX : 1, es = canli("es")[0], ebev = canli("anne").length + canli("baba").length > 0, aile = S.evde && ebev, e = S.emekli || {}, kemer = S.borc && S.borc.kemer, kk = kisilikVar("tutumlu") ? 0.88 : kisilikVar("savurgan") ? 1.12 : 1;
  if (gdOgr()) { const n = GIDER.yasam * 12 * (es ? 1.6 : 1) * (aile ? 0 : ebev ? 0.2 : 0.55) * X * kk; return n ? [["yasam", "Yemek, yol, fatura", Math.round(n)]] : []; }
  const kendi = (S.is && !S.is.yarim) || S.emekli || gelir > 60000, W = X * (es ? 1.5 : 1), taban = (aile ? (S.yas <= 24 && !kendi ? 0 : 3600) : 6500) * (es ? 1.6 : 1) * X, kal = Math.max(0, (gelir - L.reduce((t, x) => t + x[2], 0)) / 12);
  let y = 0, a = 0; if (kendi) for (const [u, r] of [[30000, 0.6], [80000, 0.5], [280000, 0.42], [1000000, 0.28], [Infinity, 0.12]]) { if (kal <= a * W) break; y += (Math.min(kal, u * W) - a * W) * r; a = u; }
  y = Math.max(taban, y * GD_DUZEY[D.y][1]) * kk * (aile ? 0.75 : 1) * (kemer ? 0.75 : 1) * (e.huzur ? 0.25 : e.koy ? 0.8 : 1); if (y < 1) return [];
  const mut = aile ? 0 : Math.min(y * 0.74, taban * 0.95) + Math.max(0, y - taban) * 0.12, r = y - mut, oto = S.varlik.some((v) => v.tip === "araba") && S.ehliyet, P = [["Yol, taksi, toplu taşıma", oto ? 0 : 0.24], ["Giyim, bakım", 0.22], ["Dışarıda yemek, eğlence", 0.36], [aile ? "Harçlık ve hediyeler" : "Ev ihtiyaçları", 0.18]], t = P.reduce((s, x) => s + x[1], 0);
  return [["Mutfak alışverişi", mut], ...P.map(([ad, p]) => [ad, (r * p) / t])].filter((x) => x[1] >= 1).map(([ad, n]) => ["yasam", ad, Math.round(n * 12)]);
}

/* ================= gelecek yılın tahmini ================= */
function gdGelir() {
  const L = [], e = (ad, n) => { if (n >= 1) L.push([ad, Math.round(n)]); }, es = canli("es")[0];
  if (S.is) { e("Maaşın", S.is.maas * 12); const d = gdDilimYil(); if (d) L.push(["Vergi dilimi kesintisi", -d]); } if (S.emekli) e("Emekli maaşın", S.emekli.maas * 12); if (es && es.maas) e(`${es.ad} (maaş)`, es.maas * 12);
  e("İşsizlik maaşı", gdIssiz());
  if (S.okul && S.okul.tur === "uni") { if (S.sinif !== "varlikli") e("Öğrenim kredisi", GIDER.kyk * 12); const u = S.okul.un; if (u) e("Aile harçlığı ve burs", (u.aile + u.burs) * 12); }
  for (const v of S.varlik) if (v.tip === "ev" && v !== evinV() && v.kir !== "bos") e("Kira gelirin", v.kir && v.kir.ad ? kiraTam(v) * 12 * v.kir.oran : v.deger * 0.045);
  // işletme ve benzerlerinde en iyi tahmin geçen yılın sonucudur
  for (const [ad, n] of (S.hesap && S.hesap.gl) || []) if (GD_ISLER.has(ad) && S.varlik.some((v) => ["isletme", "kumarhane", "otel", "kulup"].includes(v.tip))) e(ad, n);
  const T = []; for (const x of L) { const y = T.find((q) => q[0] === x[0]); if (y) y[1] += x[1]; else T.push(x); } return T;
}
/* işini kaybedene (istifa edene değil) sekiz ay işsizlik maaşı; en çok asgari ücretin beşte dördü */
const gdIssiz = () => (S.isz && !S.is && !S.emekli && !S.hapis && !S.okul ? Math.min(S.isz * 0.5, 22800) * 8 * (S.gurbet ? S.gurbet.gelirX : 1) : 0);
const _isBirakGd = isBirak;
isBirak = function () { const i = S.is; if (i && !i.yarim && S.calismaYil >= 2) S.isz = i.maas / (S.gurbet ? S.gurbet.gelirX : 1); return _isBirakGd(); };
const GD_ISLER = new Set(["İşletmelerin", "Kumarhanen", "Otelin"]);
function butce() { const G = gdGelir(), g = G.reduce((t, x) => t + x[1], 0), K = giderKalem(), C = K.concat(yasamKalem(g, K)); return { G, C, gelir: g, gider: C.reduce((t, x) => t + x[2], 0) }; }

/* ================= beklenmedik masraf ================= */
const GD_SURPRIZ = [
  [() => !S.evde, 14000, 34000, "Buzdolabı bozuldu, yenisini aldın"], [() => !S.evde, 4000, 9000, "Çamaşır makinesi su kaçırdı, usta geldi"], [() => 1, 6000, 16000, "Telefonunun ekranı kırıldı"], [() => 1, 9000, 24000, "Dişine kanal tedavisi ve kaplama yapıldı"],
  [() => S.yas >= 22, 8000, 26000, "Aynı yaz üç düğüne gidip altın taktın"], [() => S.yas >= 22, 5000, 14000, "Yakın bir arkadaşının bebeğine çeyrek altın aldın"], [() => arabalar().length, 4500, 9000, "Arabanın aküsü bitti"], [() => arabalar().length, 6000, 15000, "Arabanın camına taş geldi"],
  [() => 1, 6000, 12000, "Gözlüğün kırıldı, yenisini yaptırdın"], [() => evSahibi() && !S.evde, 7000, 19000, "Alt kata su sızdı, boruları değiştirttin"], [() => canli("cocuk").some((c) => c.yas >= 7 && c.yas < 18), 7000, 18000, "Çocuğun okul masrafı bitmedi: forma, kitap, gezi"], [() => canli("anne").length + canli("baba").length > 0 && !S.evde, 5000, 13000, "Bayramda memlekete gidip geldin"], [() => 1, 3500, 8000, "Dizüstü bilgisayarının pili şişti, değiştirttin"],
];
function gdSurpriz(gelir) {
  if (S.yas < 20 || S.hapis || gelir < 150000 || (S.okul && S.okul.tur === "uni") || !sans(0.6)) return null;
  const L = GD_SURPRIZ.filter((x) => x[0]() && x[3] !== S._gdSon), x = sec(L); S._gdSon = x[3]; return [x[3], Math.round((rnd(x[1], x[2]) * Math.min(3, 0.75 + gelir / 3e6)) / 100) * 100];
}

/* yıl sonu satırına en büyük üç kalem eklenir */
function gdOzet(K) {
  if (S.yas < 18 || S.hapis || K.reduce((t, x) => t + x[2], 0) < 60000) return "";
  const L = K.filter((x) => x[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 3).map((x) => `${x[1] === "MTV" ? "MTV" : x[1][0].toLocaleLowerCase("tr") + x[1].slice(1)} (${kisaTL(x[2] * S.fiyat)})`);
  return L.length < 3 ? "" : ` En çok ${L.join(", ")} tuttu.`;
}

YIL_KANCA.push(() => {
  const g = gdHaz(); if (S.yas < 18 || S.hapis) return;
  if (!gdOgr() && (S.is || S.emekli) && GD_DUZEY[g.y][2]) st("mutluluk", GD_DUZEY[g.y][2]);
  if (S.ehliyet && S.varlik.some((v) => v.tip === "araba")) { if (g.kaza) g.kaza = 0; else g.bas = Math.min(8, g.bas + 1); }
});
/* kusurlu kaza trafik sigortasını pahalandırır */
function gdKaza() { const g = gdHaz(), e = gdBasT(); g.bas = Math.max(0, g.bas - 2); g.kaza = 1; return gdBasT() > e ? ` Hasar kaydı yüzünden trafik sigortan gelecek yıl ${tl(fx(gdBasT()))} civarında olacak.` : ""; }
const gdBasT = () => Math.round((9000 + 6100 * sehirBul(S.sehir).k) * GD_BASAMAK[gdHaz().bas] / 10) * 10;

/* ================= ekran: Gelir ve gider ================= */
let gdYil = 0;
const gdT = (n) => tl(fx(gdYil ? n : n / 12)), gdYuv = (n) => { const y = gdYil ? n : n / 12, b = Math.abs(y) >= 20000 ? 100 : 10; return tl(fx(Math.round(y / b) * b)); };
const gdgSim = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad] || SIMGE.para || ""}</svg>`;
const gdgSat = (ad, n, eksi) => `<div><dt>${esc(ad)}</dt><dd>${(eksi ? n > 0 : n < 0) ? "−" : ""}${gdYuv(Math.abs(n))}</dd></div>`;
const gdgSec = (ad, L, i, f, yaz) => `<div class="gg-sec" role="group" aria-label="${ad}">${L.map((x, k) => `<button class="${k === i ? "on" : ""}" aria-pressed="${k === i}" data-a="${act(() => { if (k === i) return; f(k); ses("tik"); kaydet(); sayfaCiz(true); })}"><span><b>${x[0]}</b><small>${yaz ? x[2] : x[3]}</small></span>${yaz ? `<strong>${x[1] ? tl(fx(x[1])) : "Ücretsiz"}</strong>` : ""}</button>`).join("")}</div>`;
function gelirGiderSayfasi() {
  const D = gdHaz(); if (S.yas < 18) return { b: "Gelir ve gider", cls: "gg-p", h: `<p class="not">Faturaları şimdilik ailen ödüyor. 18 yaşına gelince burası senin olacak.</p>` };
  const B = butce(), net = B.gelir - B.gider, G = Object.keys(GD_GRUP).map((k) => { const L = B.C.filter((x) => x[0] === k); return { k, L, n: L.reduce((t, x) => t + x[2], 0) }; }).filter((g) => g.L.length), top = G.reduce((t, g) => t + Math.max(0, g.n), 0) || 1, h = S.hesap, yas = (L) => L.reduce((t, x) => t + x[1], 0);
  const once = h && h.y >= yrYil() - 1 ? { g: yas(h.gl), c: h.gd.reduce((t, x) => t + x[2], 0), s: h.gd.filter((x) => x[1] === "Beklenmedik masraf").reduce((t, x) => t + x[2], 0) } : null;
  const ev = !S.hapis && !(S.evde && canli("anne").length + canli("baba").length) && !gdOgr(), hat = B.C.some((x) => /^Cep tel/.test(x[1])), duz = !S.hapis && !gdOgr() && B.C.some((x) => x[0] === "yasam");
  return { b: "Gelir ve gider", cls: "gg-p", h: `<div class="gg"><div class="gg-ust"><div><small>${net >= 0 ? (gdYil ? "Yıl sonunda kalan" : "Ay sonunda kalan") : gdYil ? "Yıllık açığın" : "Aylık açığın"}</small><b class="${net < 0 ? "eksi" : ""}">${gdYuv(Math.abs(net))}</b></div><div class="gg-tus" role="group" aria-label="Süre">${["Aylık", "Yıllık"].map((a, i) => `<button class="${gdYil === i ? "on" : ""}" aria-pressed="${gdYil === i}" data-a="${act(() => { gdYil = i; ses("tik"); sayfaCiz(true); })}">${a}</button>`).join("")}</div></div>
    <p class="gg-iki"><span>Eline geçen<b>${gdYuv(B.gelir)}</b></span><span>Giden<b>${gdYuv(B.gider)}</b></span></p>
    ${G.length ? `<div class="gg-cubuk" role="img" aria-label="${G.map((g) => `${GD_GRUP[g.k][0]} yüzde ${Math.round((Math.max(0, g.n) / top) * 100)}`).join(", ")}">${G.filter((g) => g.n > 0).map((g) => `<i class="k-${g.k}" style="flex:${(g.n / top).toFixed(4)}"></i>`).join("")}</div>` : ""}
    <h3>Nereye gidiyor?</h3><div class="gg-l">${G.map((g) => `<details class="gg-g k-${g.k}"${g.k === gdAcik ? " open" : ""}><summary><i>${gdgSim(GD_GRUP[g.k][1])}</i><span><b>${GD_GRUP[g.k][0]}</b><small>${esc([...g.L].sort((a, b) => b[2] - a[2]).slice(0, 3).map((x) => x[1]).join(", "))}</small></span><strong>${g.n < 0 ? "+" : ""}${gdYuv(Math.abs(g.n))}</strong></summary><dl>${[...g.L].sort((a, b) => b[2] - a[2]).map((x) => gdgSat(x[1], x[2])).join("")}</dl></details>`).join("") || `<p class="not">${S.hapis ? "İçeride masrafın yok." : "Masraflarını ailen karşılıyor."}</p>`}</div>
    <p class="not">Gelecek yılın tahmini. Bozulan buzdolabı, düğün altını gibi masraflar ayrıca çıkar.</p>
    <h3>Eline geçen</h3><dl class="gg-dl">${B.G.map((x) => gdgSat(x[0], x[1])).join("") || "<div><dt>Düzenli gelirin yok</dt><dd></dd></div>"}</dl>${B.G.some((x) => /^Vergi/.test(x[0])) ? `<p class="not">Maaşın ocak ayının tutarıdır. Yıl içinde vergi dilimin yükseldikçe kesinti artar.</p>` : ""}
    ${duz ? `<h3>Nasıl yaşıyorsun?</h3>${gdgSec("Yaşam düzeyi", GD_DUZEY, D.y, (k) => { D.y = k; })}` : ""}
    ${hat ? `<h3>Telefon hattın</h3>${gdgSec("Telefon hattı", GD_TEL, D.tel, (k) => { D.tel = k; }, 1)}` : ""}${ev ? `<h3>Ev internetin</h3>${gdgSec("Ev interneti", GD_NET, D.net, (k) => { D.net = k; }, 1)}` : ""}
    ${once ? `<h3>${h.y} yılı</h3><dl class="gg-dl">${[["Gelir", once.g], ["Gider", once.c], ...(once.s ? [["Bunun beklenmedik kısmı", once.s]] : []), [once.g >= once.c ? "Kenara kalan" : "Açık", Math.abs(once.g - once.c)]].map(([a, n], i, L) => `<div${i === L.length - 1 ? ' class="top"' : ""}><dt>${a}</dt><dd>${tl(fx(n))}</dd></div>`).join("")}</dl>` : ""}</div>`, bagla: (el) => el.querySelectorAll(".gg-g").forEach((d) => d.addEventListener("toggle", () => { const k = (/k-(\w+)/.exec(d.className) || [])[1]; if (d.open) { gdAcik = k; for (const o of el.querySelectorAll(".gg-g[open]")) if (o !== d) o.open = false; } else if (gdAcik === k) gdAcik = ""; })) };
}
let gdAcik = "";
/* arabanın sayfasındaki yıllık masraf dökümü */
function gdArabaKart(v) { const L = gdAraba(v, { ort: 1 }), t = L.reduce((a, x) => a + x[1], 0), b = gdHaz().bas; return `<h3>Yıllık masrafı</h3><dl class="gg-dl gg-ar">${L.map(([a, n]) => `<div><dt>${a}</dt><dd>${tl(fx(Math.round(n)))}</dd></div>`).join("")}<div class="top"><dt>Toplam</dt><dd>${tl(fx(Math.round(t)))}</dd></div></dl><p class="not">Sigorta basamağın ${b}. ${b < 8 ? "Kusurlu kaza yapmadığın her yıl bir basamak çıkar, prim ucuzlar." : "En üst basamak, en ucuz prim."}</p>`; }

/* bankadaki otomatik ödemeler: her fatura ayın aynı gününde çekilir */
const GD_GUN = { Kira: 1, "Eve katkın": 1, "Apartman aidatı": 5, Elektrik: 12, Su: 18, "Doğal gaz": 15, "Ev interneti": 8, "Cep telefonu": 22, "Cep telefonları": 22, "Spor salonu": 3, "Sağlık sigortası": 10 };
const gdOto = () => giderKalem().filter((x) => x[2] > 0 && (GD_GUN[x[1]] || x[0] === "kredi")).map((x) => [x[1], GD_GUN[x[1]] || 20, x[2] / 12]).sort((a, b) => a[1] - b[1]);
function gdBanka() {
  if (S.yas < 18 || S.hapis) return ""; const L = gdOto(); if (!L.length) return ""; const t = L.reduce((a, x) => a + x[2], 0), g = (n) => (bkGizli ? "₺ ••••" : tl(fx(Math.round(n / 10) * 10)));
  const ik = (a) => (a === "Kira" || /^Apart|^Eve/.test(a) ? ["ev", "#60a5fa"] : /^Cep/.test(a) ? ["tel", "#a78bfa"] : ["takvim", "#fbbf24"]);
  return `<h3>Otomatik ödemeler</h3>${L.map(([a, d, n]) => { const [i, c] = ik(a); return `<div class="sr"><i class="yuv" style="--c:${c}">${oik(i)}</i><span class="sr-m"><b>${esc(a)}</b><small>Her ayın ${d}. günü</small></span><b class="tut">−${g(n)}</b></div>`; }).join("")}<button class="sr" data-a="${act(() => sayfaAc(gelirGiderSayfasi))}"><i class="yuv" style="--c:#ff9f6b">${oik("kivrim")}</i><span class="sr-m"><b>Gelir ve gider</b><small>Bütün kalemler, paketler, yaşam düzeyi</small></span><b class="tut">−${g(t)}</b></button>`;
}

/* ================= olaylar ================= */
const gdKendi = (s) => s.yas >= 18 && !s.hapis && !s.evde && !gdOgr() && !s.gurbet, gdOt = (s) => s.ehliyet && !s.hapis && s.varlik.some((v) => v.tip === "araba");
const gdEs = () => canli("es")[0] || { ad: "Eşin", yakinlik: 50 };
const gdDost = () => canli("arkadas")[0] || { ad: "Eski bir arkadaşın" };
const gdOd = (n) => { const x = fx(Math.round(n / 50) * 50); para(-x); return tl(x); };
OLAYLAR.push(
  { id: "gd-elektrik", w: 1.1, k: gdKendi, b: "Fatura şoku", m: () => { S._gdF = rnd(28, 52) * 100; return `Elektrik faturası geldi: ${tl(fx(S._gdF))}. Geçen ay üçte biriydi. Zarfı bir de ters çevirip baktın, yine aynı.`; }, s: [
    { a: "Öde gitsin", f: () => `${gdOd(S._gdF)} ödedin. O akşam evde yalnızca buzdolabı çalıştı.` },
    { a: "Sayacı kontrol ettir", f: () => { if (sans(0.5)) { st("mutluluk", 3); return `Görevli sayacı söktü, inceledi, geri taktı. Bozukmuş. Faturan ${gdOd(S._gdF / 3)} olarak düzeltildi.`; } return `Sayaç sağlam çıktı. Üstüne inceleme ücretiyle birlikte ${gdOd(S._gdF + 450)} ödedin.`; } },
    { a: "Suçluyu evde ara", f: () => { st("zeka", 1); return `Banyodaki elektrikli ısıtıcıyı bir aydır açık unutmuşsun. ${gdOd(S._gdF)} ödedin, ısıtıcıyı dolabın en arkasına kaldırdın.`; } },
  ] },
  { id: "gd-taahhut", w: 1, k: (s) => gdKendi(s) && gdHaz().net > 0, b: "Taahhüdün bitti", m: "Ev internetinin bir yıllık taahhüdü dolmuş. Yeni fatura eskisinin iki katı.", s: [
    { a: "Ara, gideceğini söyle", f: () => (sans(0.7) ? (st("mutluluk", 2), "\"Sizi kaybetmek istemeyiz\" dediler ve eski fiyatı verdiler. Kırk dakika bekleme müziği dinledin, şarkı hâlâ aklında.") : `Müşteri temsilcisi iyi günler diledi ve hattı kapattı. İki ay zamlı ödedin: ${gdOd(1400)}.`) },
    { a: "Başka firmaya geç", f: () => { st("mutluluk", -1); return `Yeni firma dokuz günde bağlandı. Bu arada telefonun interneti bitti, ek paket ${gdOd(350)} tuttu. Yeni fatura daha ucuz.`; } },
    { a: "Uğraşma, devam et", f: () => `Yıl boyunca fazladan ${gdOd(690 * 6)} ödedin.` },
  ] },
  { id: "gd-ucuz-sigorta", w: 1, k: gdOt, b: "Yarı fiyatına poliçe", m: () => `Trafik sigortanın bitmesine üç gün var. Telefondaki ses çok samimi: "Abi sana ${tl(fx(gdBasT() * 0.45))} yaparım, hemen havale at."`, s: [
    { a: "Kendi acentene git", f: () => { S.karma += 1; return "Acenten çay söyledi, poliçeni gerçek fiyatından yeniledi. O telefon numarası ertesi gün kullanım dışıydı."; } },
    { a: "Havaleyi yap", f: () => { const n = gdOd(gdBasT() * 0.45); st("mutluluk", -5); return { m: `${n} gönderdin. Poliçe sahte çıktı. Bunu bir çevirmede öğrendin; araç bağlandı, çekici ve otopark için ${gdOd(6200)} daha verdin.`, t: "kotu" }; } },
    { a: "Poliçe numarasını sor", f: () => { st("zeka", 1); return "\"Sistem şu an yavaş\" dedi. Devletin sitesinden kendin sorguladın, öyle bir acente yoktu."; } },
  ] },
  { id: "gd-muayene", w: 0.9, k: gdOt, b: "Muayenesi geçmiş", m: "Çevirmede memur ruhsata baktı, sonra sana baktı: \"Muayeneniz iki ay önce dolmuş.\"", s: [
    { a: "Cezayı kabul et", f: () => `${gdOd(2200)} ceza yedin. Ertesi sabah istasyonda ilk sıradaydın.` },
    { a: "Yarına randevum var de", f: () => (sans(0.4) ? "Gerçekten randevun vardı, telefondan gösterdin. Memur \"Geç kalma\" dedi." : `"Randevu cezayı silmiyor" dedi. ${gdOd(2200)} yazdı, bir de emniyet kemerini hatırlattı.`) },
  ] },
  { id: "gd-abonelik", w: 1.1, k: (s) => s.yas >= 18 && !s.hapis && s.para > 0 && (s.is || s.emekli), b: "Unutulan üyelikler", m: "Kart ekstresini ilk kez satır satır okudun. İki yıldır girmediğin bir dizi sitesi, bir meditasyon uygulaması ve hiç gitmediğin bir spor salonu var.", s: [
    { a: "Hepsini iptal et", f: () => { const n = fx(3600); para(n); st("mutluluk", 2); return `Son ayların bir kısmını geri aldın: ${tl(n)}. Spor salonunun iptal formu faksla isteniyormuş, onu da buldun.`; } },
    { a: "Diziyi tut, gerisini sil", f: () => { const n = fx(1800); para(n); return `${tl(n)} geri döndü. O akşam diziye baktın, iki yıl önce bıraktığın sahneden devam ettin.`; } },
    { a: "Pazartesi başlarım", f: () => `Pazartesi başlamadın. Yıl boyunca ${gdOd(5400)} daha gitti.` },
  ] },
  { id: "gd-dugun", w: 1, k: (s) => s.yas >= 23 && !s.hapis && canli("arkadas").length > 1, b: "Düğün sezonu", m: () => `Buzdolabının üstünde dört davetiye var. Çeyrek altın ${tl(altinFiyat() * 1.75)} olmuş. Biri ${gdDost().ad}, ötekileri annenin tanıdıkları.`, s: [
    { a: "Hepsine git, altın tak", f: () => { const n = Math.round(altinFiyat() * 1.75 * 4); para(-n); for (const p of canli("arkadas").slice(0, 4)) yakin(p, 6); st("mutluluk", 4); return `Dört düğün, dört çeyrek: ${tl(n)}. Halay başında herkes seni tanıyor artık.`; } },
    { a: () => `Yalnız ${gdDost().ad} için git`, f: () => { const p = gdDost(), n = Math.round(altinFiyat() * 1.75); para(-n); if (p.id != null) yakin(p, 8); return `${ek(p.ad, "e")} bir çeyrek taktın: ${tl(n)}. Ötekiler için annen gitti ve bunu bir ay anlattı.`; } },
    { a: "Hepsine mesaj at", f: () => { for (const p of canli("arkadas").slice(0, 2)) yakin(p, -4); return "\"Mutluluklar, çok isterdim ama\" diye başlayan dört mesaj attın. Dördü de tek kalple cevap verdi."; } },
  ] },
  { id: "gd-kesik", w: 9, k: (s) => gdKendi(s) && s.para < -fx(20000), b: "Elektrik kesildi", m: "Akşam eve geldin, düğmeye bastın, bir şey olmadı. Kapıda bir kâğıt: borcundan dolayı elektriğin kesilmiş.", s: [
    { a: "Borcu hemen öde", f: () => `Gecikme ve açma ücretiyle ${gdOd(4300)} ödedin. Işık gelince buzdolabı derin bir nefes aldı.` },
    { a: "Birinden iste", f: () => { const p = [...canli("anne"), ...canli("baba"), ...canli("kardes"), ...canli("arkadas")].sort((a, b) => b.yakinlik - a.yakinlik)[0]; if (!p || p.yakinlik < 35) return `Arayacak kimse bulamadın. ${gdOd(4300)} kartla ödendi, borç büyüdü.`; yakin(p, -3); return `${p.ad} sormadan ödedi, sonra sordu: "Her şey yolunda mı?"`; } },
    { a: "Üç gün mumla idare et", f: () => { st("mutluluk", -5); return `Üçüncü gün buzdolabındakileri attın. Açtırmak ${gdOd(4600)} tuttu, mumlar hariç.`; } },
  ] },
  { id: "gd-hat", w: 6, k: (s) => s.yas >= 18 && !s.hapis && s.para < -fx(8000), b: "Hattın aramaya kapandı", m: "\"Ödenmemiş faturanız bulunmaktadır.\" Bunu sana söyleyen kendi telefonun.", s: [
    { a: "Faturayı öde", f: () => `${gdOd(1250)} ödedin. Hat açılınca yedi mesaj birden geldi, altısı reklamdı.` },
    { a: "Bir ay internetsiz yaşa", f: () => { st("mutluluk", -2); st("zeka", 1); return `Bir ay kafelerin internetiyle yaşadın, bir kitap bitirdin. Sonra ${gdOd(1400)} ödeyip açtırdın.`; } },
  ] },
  { id: "gd-es-hesap", w: 1, k: (s) => canli("es").length > 0 && !s.hapis && !!s.hesap, b: "Mutfak masasında hesap", m: () => { const e = gdEs(), h = ((S.hesap && S.hesap.gd) || []).filter((x) => x[2] > 0).sort((a, b) => b[2] - a[2])[0]; return `${e.ad} faturaları masaya dizdi, hesap makinesini açtı: "Geçen yıl ${kisaTL((h ? h[2] : 100000) * S.fiyat)} yalnızca ${h ? h[1].toLocaleLowerCase("tr") : "markete"} gitmiş."`; }, s: [
    { a: "Birlikte bütçe yapalım", f: () => { const D = gdHaz(), e = gdEs(); yakin(e, 5); if (D.y > 0) D.y--; return `Buzdolabına bir liste astınız. Yaşam düzeyiniz artık "${GD_DUZEY[D.y][0].toLocaleLowerCase("tr")}". ${e.ad} listeye bir de "haftada bir dondurma" ekledi.`; } },
    { a: "Biz bu parayı hak ediyoruz", f: () => { const e = gdEs(); st("mutluluk", 2); yakin(e, e.yakinlik > 60 ? 2 : -4); return e.yakinlik > 60 ? `${e.ad} güldü, faturaları çekmeceye koydu. O akşam dışarıda yediniz.` : `${e.ad} hesap makinesini kapattı. Akşam televizyonun sesi biraz fazla açıktı.`; } },
    { a: "Sen ne aldın ki?", f: () => { yakin(gdEs(), -9); st("mutluluk", -3); return "Bu cümleyi söylediğin anda pişman oldun. Liste uzun çıktı, çoğu da senin içinmiş."; } },
  ] },
  { id: "gd-zam", w: 1, k: gdOt, b: "Gece yarısı zam", m: "Haberde alt yazı geçti: Bu gece yarısından itibaren akaryakıta zam. Saat 22.40, deponun yarısı boş.", s: [
    { a: "İstasyona koş", f: () => { const n = fx(rnd(8, 16) * 10); para(n); st("mutluluk", -1); return `Kırk arabalık kuyrukta bir saat bekledin. Kazancın ${tl(n)}. Sıradaki amcayla memleket meselelerini çözdünüz.`; } },
    { a: "Boş ver, yat", f: () => { st("mutluluk", 1); return "Sabah pompa başında biraz fazla ödedin ama uykunu almıştın."; } },
  ] },
  { id: "gd-zeytin", w: 0.9, k: (s) => gdKendi(s) && s.yas >= 22, b: "Beş litre zeytinyağı", m: "Marketin indirim kitapçığı gelmiş. Beş litre zeytinyağı yarı fiyatına, kişi başı iki teneke. Kapıda şimdiden kuyruk var.", s: [
    { a: "Sıraya gir", f: () => { const n = fx(900); para(n); return sans(0.75) ? `İki tenekeyle çıktın, bütçen ${tl(n)} rahatladı. Taksiyle dönmeseydin daha da rahatlardı.` : (para(-n), "Sıra sana geldiğinde bitti. Elin boş çıkmadın: hiç lazım olmayan bir matkap aldın."); } },
    { a: "Annene haber ver", f: () => { const p = canli("anne")[0]; if (!p) return "Eskiden annene haber verirdin. Kitapçığı katlayıp çekmeceye koydun."; yakin(p, 3); return `${p.ad} sabah altıda oradaydı. Bir teneke de sana bıraktı.`; } },
  ] },
);
