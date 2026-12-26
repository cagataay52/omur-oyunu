/* ÖMÜR: futbol kulübün. Kulüp, kadro, lig, transfer, tesis, taraftar ve kulüp kasası.
   S.varlik içinde: { tip: "kulup", ad, r1, r2, des, arma: [biçim, simge], lig, kadro: [...], td, tes, tar, itibar, soz, taban, kasa,
     dunya: dört ligin takımları, sira, tab, hafta, son, sponsor, bilet, pazar, gelen, gecmis, deger }
   Kulübün parası ayrı bir kasadadır; senin cebinden ancak sen istersen çıkar. Bütün takım ve oyuncular kurgudur. */

const FK_BEN = 99, FK_HAFTA = 22;
const FK_LIG = [
  { ad: "Amatör lig", g: 40, yayin: 0.25e6, spon: 0.9e6, forma: 0.12e6, odul: 1.6e6, bilet: 40, taban: 700, kap: 0 },
  { ad: "2. Lig", g: 52, yayin: 2.6e6, spon: 4.2e6, forma: 0.9e6, odul: 8e6, bilet: 120, taban: 4200, kap: 1 },
  { ad: "1. Lig", g: 63, yayin: 20e6, spon: 19e6, forma: 5.5e6, odul: 38e6, bilet: 240, taban: 14000, kap: 2 },
  { ad: "Süper Lig", g: 75, yayin: 105e6, spon: 72e6, forma: 32e6, odul: 140e6, bilet: 420, taban: 36000, kap: 3 },
];
/* ad, iki renk, desen (0 düz, 1 çubuklu, 2 parçalı, 3 yatay), arma biçimi, simge */
const FK_TAKIM = [
  ["Boğaziçi FK", "#0b3c8c", "#f2c230", 1, 0, "gemi"], ["Anadolu Kartalları", "#1a1a1f", "#ffffff", 1, 1, "kartal"], ["Liman Spor", "#0a7f8c", "#ffffff", 3, 0, "capa"], ["Başkent SK", "#c81e2c", "#101018", 2, 2, "yildiz"], ["Yakamoz FK", "#1b2a6b", "#7fd3ff", 0, 1, "ay"], ["Kuzey Yıldızı", "#0f5fa8", "#ffffff", 0, 3, "yildiz"], ["Kalekapı SK", "#7a1530", "#e8c36a", 2, 0, "kale"], ["Poyraz Spor", "#2e9bd6", "#10204a", 1, 2, "ruzgar"], ["Haliç Martıları", "#ffffff", "#17529c", 3, 1, "marti"], ["Saray SK", "#5b1a86", "#f1d27a", 0, 0, "tac"], ["Demirköprü FK", "#d9541e", "#1b1b22", 1, 3, "kopru"], ["Şafak Spor", "#f07a1a", "#ffffff", 2, 1, "gunes"],
  ["Toros Spor", "#127a3e", "#ffffff", 0, 0, "dag"], ["Karadeniz Gücü", "#13386f", "#c3202e", 1, 1, "dalga"], ["Ege Yıldızı", "#19a0a8", "#ffe07a", 3, 3, "yildiz"], ["Marmara Demirspor", "#24519b", "#e33b3b", 2, 2, "cark"], ["Kapadokya FK", "#c9672f", "#ffe9c9", 0, 1, "balon"], ["Çınar SK", "#1e6b34", "#f0d24a", 1, 0, "agac"], ["Zeytindalı Spor", "#6a7f2c", "#ffffff", 3, 2, "agac"], ["Lodos FK", "#3c4aa8", "#ffb03a", 2, 1, "ruzgar"], ["Körfez Martıları", "#e8eef5", "#1d74b8", 1, 0, "marti"], ["Tuzgölü SK", "#f2f2f2", "#d64f86", 0, 3, "gunes"], ["Üzüm Vadisi SK", "#6c1f5e", "#b9d65a", 2, 0, "agac"], ["Rüzgârlı FK", "#3fae8c", "#10323a", 3, 1, "ruzgar"],
  ["Yamaç Gençlik", "#23803f", "#e4342f", 2, 0, "dag"], ["Nehir SK", "#1c86c9", "#ffffff", 3, 1, "dalga"], ["Kavaklı Spor", "#2c6e2f", "#f7f0d0", 1, 2, "agac"], ["Değirmen FK", "#b5392b", "#f5e6cf", 0, 1, "cark"], ["Kervan SK", "#b9812d", "#3a1f12", 1, 0, "yildiz"], ["Ihlamur Spor", "#8fae2e", "#1e3b1f", 0, 3, "agac"], ["Taşocağı SK", "#4e5866", "#f0b429", 2, 2, "dag"], ["Göl Yıldızı", "#20639b", "#8ee3d1", 3, 0, "yildiz"], ["Pamuk Ovası SK", "#ffffff", "#b3202c", 2, 1, "gunes"], ["Sınır Gücü", "#1f3d2b", "#d7b45a", 1, 3, "kale"], ["Leylek FK", "#f4f4f4", "#16161c", 2, 0, "marti"], ["Mermer SK", "#5a6b8c", "#ffffff", 0, 2, "kopru"],
  ["Mahalle Gençlik", "#c62839", "#ffffff", 0, 0, "yildiz"], ["Sanayi Spor", "#f28a1c", "#1c2733", 1, 1, "cark"], ["Köprübaşı SK", "#1d5f9e", "#f3d34c", 2, 0, "kopru"], ["İskele Spor", "#0c6f86", "#ffffff", 3, 2, "capa"], ["Dolmuş Durağı FK", "#f2c21a", "#1a4fa0", 0, 1, "cark"], ["Fırın Spor", "#c46a25", "#fff1d6", 1, 0, "gunes"], ["Pazaryeri Gençlik", "#2a8b57", "#ffd84d", 3, 3, "yildiz"], ["Tepe SK", "#69499a", "#ffffff", 2, 2, "dag"], ["Okul Arkası FK", "#e0466e", "#1a2550", 0, 1, "yildiz"], ["Yeşil Vadi Spor", "#1f7a45", "#bfe37a", 1, 0, "agac"], ["Çay Bahçesi SK", "#a3282b", "#2d6e3e", 2, 1, "ay"], ["Posta Spor", "#f5cf2e", "#1b1b20", 3, 0, "marti"],
];
const FK_MEVKI = ["Kaleci", "Defans", "Orta saha", "Forvet"], FK_KISA = ["KL", "DF", "OS", "FV"];
const FK_DIZ = { "4-4-2": [4, 4, 2], "4-3-3": [4, 3, 3], "4-5-1": [4, 5, 1], "3-5-2": [3, 5, 2], "5-3-2": [5, 3, 2], "3-4-3": [3, 4, 3] };
const FK_TARZ = { savunma: ["Kapanıp bekler", 0.8, 0.76, ["5-3-2", "4-5-1"]], denge: ["Dengeli oynatır", 1, 1, ["4-4-2", "3-5-2"]], hucum: ["Hep ileri ister", 1.24, 1.2, ["4-3-3", "3-4-3"]] };
/* ad, düzey fiyatları, açıklamalar */
const FK_TESIS = {
  kap: { ad: "Tribün", f: [3e6, 14e6, 48e6, 130e6, 320e6], d: ["Tahta sıralar", "Tek tribün", "Dört tribün", "Çatılı stat", "İki katlı stat", "Dev arena"] },
  cim: { ad: "Çim zemin", f: [0.5e6, 2e6, 8e6], d: ["Toprak ve ot", "Düzgün çim", "Isıtmalı çim", "Halı gibi"] },
  isik: { ad: "Projektör", f: [1.5e6], d: ["Gündüz maçı", "Gece maçı"] },
  antren: { ad: "Antrenman tesisi", f: [1e6, 5e6, 20e6, 70e6], d: ["Mahalle sahası", "Kondisyon salonu", "Kapalı saha", "Tam tesis", "Bilim merkezi"] },
  akademi: { ad: "Altyapı", f: [0.8e6, 4e6, 16e6, 55e6], d: ["Yaz okulu", "Genç takım", "Yatılı akademi", "Ülke taraması", "Yıldız fabrikası"] },
  magaza: { ad: "Forma mağazası", f: [0.5e6, 3e6, 15e6], d: ["Tezgâh", "Dükkân", "Büyük mağaza", "Şehirde beş şube"] },
  loca: { ad: "Loca ve büfe", f: [2e6, 12e6, 45e6], d: ["Bir çay ocağı", "Büfeler", "Localar", "Restoranlı localar"] },
};
const FK_KAP = [800, 4000, 12000, 26000, 45000, 65000], FK_KAPGID = [0.15e6, 0.7e6, 2.8e6, 8e6, 20e6, 38e6];
const FK_SPON = [["Çıtır Simit", 0.72, 3, "Mahallenin fırını, taraftar bayılır"], ["Baraka Yapı", 1, 0, "Her yerde tabelası var"], ["Damla Su", 0.94, 1, "Temiz, sessiz, düzenli öder"], ["Uçan Kargo", 1.06, 0, "Sözleşmesi de paketi de bazen gecikir"], ["Şans Kapısı Bahis", 1.55, -6, "Çok verir, yasal mı pek belli değil"], ["Yayla Süt", 0.9, 2, "Altyapıya da süt gönderir"], ["Kuzey Telefon", 1.12, 0, "Formaya kocaman logo ister"]];
const FK_KURUS = 6e6;

/* ---------- Kısa yollar ---------- */
const fkVar = () => S.varlik.find((v) => v.tip === "kulup") || null;
const fkL = (v) => FK_LIG[v.lig];
const fkT = (v, n) => (n === FK_BEN ? [v.ad, v.r1, v.r2, v.des, v.arma[0], v.arma[1]] : FK_TAKIM[n]);
const fkBir = (g) => 0.4e6 * Math.exp((g - 40) / 7.6);
/* oyuncunun piyasa değeri */
function fkDeger(p) { const y = p.y, yk = y < 20 ? 1.25 : y < 24 ? 1.15 : y < 29 ? 1 : y < 31 ? 0.78 : y < 33 ? 0.5 : 0.24; return Math.round((fkBir(p.g + Math.max(0, p.p - p.g) * (y < 24 ? 0.32 : 0.12)) * yk) / 1e4) * 1e4; }
const fkMaas = (g) => Math.round((fkBir(g) * kis(0.2 + (g - 40) * 0.0076, 0.16, 0.7)) / 1000) * 1000; // yıllık
function fkOyuncu(v, m, g, y, o = {}) {
  const p = Math.round(kis(g + (y < 19 ? rnd(8, 26) : y < 22 ? rnd(5, 18) : y < 26 ? rnd(1, 9) : rnd(0, 2)), g, 97));
  return { id: (v.no = (v.no || 0) + 1), ad: adSec("E"), s: sec(SOYADLAR), m, g: Math.round(kis(g, 18, 97)), p, y, f: rnd(48, 66), mo: rnd(55, 75), u: Math.round(fkMaas(g) * (0.8 + Math.random() * 0.4)), k: rnd(1, 4), x: 0, no: 0, gol: 0, gor: gorunusUret("E"), ...o };
}
const fkAdS = (p) => `${p.ad[0]}. ${p.s}`;
function fkNumara(v) { const D = new Set(v.kadro.map((p) => p.no).filter(Boolean)); for (const p of v.kadro) if (!p.no) { const L = [[1, 23, 34], [2, 3, 4, 5, 15, 22, 24, 33], [6, 8, 10, 14, 16, 18, 20, 21, 26], [9, 7, 11, 17, 19, 27, 29, 77]][p.m]; let n = L.find((x) => !D.has(x)); if (!n) for (n = 30; D.has(n); n++); p.no = n; D.add(n); } }
function fkTdUret(g, tarz) { const c = sans(0.12) ? "K" : "E", t = tarz || sec(Object.keys(FK_TARZ)); return { ad: adSec(c), s: sec(SOYADLAR), cins: c, yas: rnd(38, 63), gor: gorunusUret(c), g: Math.round(kis(g, 20, 96)), tarz: t, diz: sec(FK_TARZ[t][3]), u: Math.round((fkMaas(g) * 0.75) / 1000) * 1000, yil: 0 }; }

/* ---------- Kurmak ya da satın almak ---------- */
const fkKurEngel = () => (S.yas < 25 ? "En az 25 yaşında olmalısın" : S.hapis ? "Cezaevindesin" : fkVar() ? "Zaten bir kulübün var" : null);
function fkFiyat(lig) { return [FK_KURUS, 34e6, 148e6, 590e6][lig]; }
/* satılık kulüpler: her yıl değişir, her ligden biri */
function fkSatilik() { const r = tohum("fks" + yrYil() + S.ad); return [1, 2, 3].map((l) => { const n = (3 - l) * 12 + r.ara(0, 11); return { n, lig: l, f: Math.round((fkFiyat(l) * (0.88 + r() * 0.26)) / 1e5) * 1e5 }; }); }
function fkDunya() { return [0, 1, 2, 3].map((l) => Array.from({ length: 12 }, (_, i) => ({ n: (3 - l) * 12 + i, g: Math.round(FK_LIG[l].g + (Math.random() + Math.random() - 1) * 9) }))); }
function fkKur(o) {
  const l = o.lig || 0, L = FK_LIG[l], v = { tip: "kulup", ad: o.ad, r1: o.r1, r2: o.r2, des: o.des, arma: o.arma, lig: l, no: 0, kadro: [], td: null, tes: { kap: L.kap, cim: l ? 1 : 0, isik: l > 1 ? 1 : 0, antren: Math.max(0, l - 1), akademi: Math.max(0, l - 1), magaza: Math.max(0, l - 1), loca: Math.max(0, l - 2) }, tar: l ? rnd(38, 52) : 50, itibar: [18, 34, 52, 68][l], soz: 50, taban: L.taban, kasa: [0.6e6, 3e6, 14e6, 50e6][l], dunya: fkDunya(), bilet: L.bilet, sponsor: null, gelen: [], gecmis: [], son: [], kupa: 0, kurulus: yrYil(), yil: yrYil(), haber: [], deger: 0 };
  const kendi = v.dunya[l], i = o.n == null ? rnd(0, 11) : kendi.findIndex((t) => t.n === o.n); kendi.splice(i, 1);
  for (const [m, n] of [[0, 2], [1, 6], [2, 6], [3, 4]]) for (let j = 0; j < n; j++) v.kadro.push(fkOyuncu(v, m, L.g + rnd(-7, 6) + (j ? 0 : 2), rnd(19, 33)));
  v.td = fkTdUret(L.g + rnd(-6, 4)); fkNumara(v); fkSezonKur(v); v.deger = fkKulupDeger(v); S.varlik.push(v); return v;
}
function fkKulupDeger(v) { return Math.round(fkFiyat(v.lig) * 0.3 + v.kadro.reduce((a, p) => a + fkDeger(p), 0) * 0.3 + Object.entries(v.tes).reduce((a, [k, d]) => a + FK_TESIS[k].f.slice(0, d).reduce((x, y) => x + y, 0), 0) * 0.25 + (v.kasa > 0 ? v.kasa * 0.8 : v.kasa)); }
function fkSezonKur(v) {
  const L = [FK_BEN, ...v.dunya[v.lig].map((t) => t.n)]; for (let i = L.length - 1; i > 0; i--) { const j = rnd(0, i); [L[i], L[j]] = [L[j], L[i]]; }
  Object.assign(v, { kasa0: v.kasa, koydu: 0, trf: 0, sira: L, tab: Object.fromEntries(L.map((n) => [n, [0, 0, 0, 0, 0, 0, 0]])), hafta: 0, sezon: S.yas, son: [], canli: 0, pazar: null, gelen: [] });
  const D = v.dunya[v.lig].map((t) => t.n); if (!D.includes(v.ezeli)) v.ezeli = sec(D); for (const p of v.kadro) p.gol = 0; fkGelen(v); v.sponTek = null;
}
/* haftanın eşleşmeleri: [ev, deplasman] */
function fkFiks(v, w) { const L = v.sira, r = w % 11, R = []; for (let i = 0; i < 6; i++) { let a = L[(r + i) % 11], b = i ? L[(r - i + 11) % 11] : L[11]; if ((i ? i : r) % 2) [a, b] = [b, a]; R.push(w >= 11 ? [b, a] : [a, b]); } return R; }
const fkBenim = (v, w = v.hafta) => { const e = fkFiks(v, w).find((x) => x.includes(FK_BEN)); return { ev: e[0] === FK_BEN, n: e[0] === FK_BEN ? e[1] : e[0] }; };
function fkTablo(v) { return Object.entries(v.tab).map(([n, t]) => ({ n: +n, t })).sort((a, b) => b.t[6] - a.t[6] || b.t[4] - b.t[5] - (a.t[4] - a.t[5]) || b.t[4] - a.t[4] || a.n - b.n); }
const fkYer = (v) => fkTablo(v).findIndex((x) => x.n === FK_BEN) + 1;
const fkGucN = (v, n) => (n === FK_BEN ? fkGuc(v).g : (v.dunya[v.lig].find((t) => t.n === n) || { g: fkL(v).g }).g);

/* ---------- Kadro ve güç ---------- */
/* hocanın dizilişine göre en iyi on bir */
function fkOnbir(v, diz = v.td ? v.td.diz : "4-4-2") {
  const D = [1, ...FK_DIZ[diz]], bos = v.kadro.filter((p) => !p.x), R = [[], [], [], []], e = (p) => p.g * (0.9 + p.f / 500) + (p.mo - 60) / 14;
  for (let m = 0; m < 4; m++) { const L = bos.filter((p) => p.m === m && !R.flat().includes(p)).sort((a, b) => e(b) - e(a)); R[m] = L.slice(0, D[m]); }
  for (let m = 0; m < 4; m++) while (R[m].length < D[m]) { const L = bos.filter((p) => !R.flat().includes(p)).sort((a, b) => Math.abs(a.m - m) - Math.abs(b.m - m) || e(b) - e(a)); if (!L.length) break; R[m].push(L[0]); }
  return R;
}
function fkGuc(v) {
  const R = fkOnbir(v), H = R.map((L, m) => { const n = [1, ...FK_DIZ[v.td ? v.td.diz : "4-4-2"]][m]; return (L.reduce((a, p) => a + (p.g * (0.9 + p.f / 500) + (p.mo - 60) / 14) * (p.m === m ? 1 : m === 0 || p.m === 0 ? 0.5 : 0.86), 0) + (n - L.length) * 12) / n; });
  const td = v.td ? kis((v.td.g - fkL(v).g) / 9, -3, 4) : -4; return { g: H[0] * 0.14 + H[1] * 0.28 + H[2] * 0.32 + H[3] * 0.26 + td, H, R, td };
}
const fkBeklenen = (v) => { const g = fkGuc(v).g; return 1 + v.dunya[v.lig].filter((t) => t.g > g).length; };

/* ---------- Taraftar ---------- */
const FK_KALEM = { sonuc: ["Sonuçlar", 0.34], kadro: ["Kadro", 0.18], bilet: ["Bilet fiyatı", 0.14], stat: ["Stat", 0.14], soz: ["Başkanın sözü", 0.12], genc: ["Altyapıdan çıkanlar", 0.08] };
function fkTar(v) {
  const L = fkL(v), g = fkGuc(v).g, s5 = v.son.slice(-5), pu = s5.reduce((a, x) => a + [0, 1, 3][x], 0), oyn = v.tab[FK_BEN][0], star = Math.max(0, ...v.kadro.map((p) => p.g)) - L.g;
  const F = {
    sonuc: kis(50 + (oyn > 2 ? (fkBeklenen(v) - fkYer(v)) * 5 + (7 - fkYer(v)) * 2.5 : 0) + (s5.length ? (pu / s5.length - 1.35) * 17 : 0)),
    kadro: kis(46 + (g - L.g) * 3.6 + kis(star - 6, 0, 14) * 1.6), bilet: kis(100 - Math.max(0, v.bilet / L.bilet - 0.45) * 52),
    stat: kis(48 + (v.tes.kap - L.kap) * 20 + v.tes.loca * 6 + v.tes.isik * 5 + v.tes.cim * 3), soz: v.soz, genc: kis(18 + v.kadro.filter((p) => p.oz).length * 15),
  };
  let h = 0; for (const k in F) h += F[k] * FK_KALEM[k][1]; if (v.kasa < -fkL(v).odul * 0.3) h -= 8; return { F, h: kis(h) };
}
const fkDurumT = (n) => (n >= 82 ? "Tribün ayakta" : n >= 66 ? "Arkanda" : n >= 50 ? "Bekliyor" : n >= 34 ? "Homurdanıyor" : n >= 18 ? "Islıklıyor" : "Yönetim istifa diyor");
/* maça gelecek seyirci */
function fkSeyirci(v, n) { const L = fkL(v), k = FK_KAP[v.tes.kap], t = v.taban * (0.32 + (v.tar / 100) * 0.95) * Math.pow(L.bilet / Math.max(5, v.bilet), 0.85) * (n === v.ezeli ? 1.5 : 1) * (v.tes.isik ? 1.06 : 1); return Math.round(Math.min(k, t)); }
const fkBiletG = (v, s) => s * v.bilet * (1 + v.tes.loca * 0.16 + v.tes.kap * 0.02);

/* ---------- Kulübün parası ---------- */
/* bir sezonda bilet dışında giren ve çıkan */
function fkButce(v) {
  const L = fkL(v), ma = v.kadro.reduce((a, p) => a + p.u, 0), tes = Object.entries(v.tes).reduce((a, [k, d]) => a + (k === "kap" ? 0 : FK_TESIS[k].f.slice(0, d).reduce((x, y) => x + y, 0) * 0.045), 0) + FK_KAPGID[v.tes.kap];
  return { yayin: L.yayin, sponsor: L.spon * (0.55 + v.itibar / 130) * (v.sponsor ? v.sponsor.k : 0.55), forma: L.forma * (0.4 + v.tar / 90) * (1 + v.tes.magaza * 0.45) * (0.6 + v.taban / L.taban * 0.4), maas: -ma, hoca: v.td ? -v.td.u : 0, tesis: -tes };
}
const fkMacSay = (v) => Array.from({ length: FK_HAFTA }, (_, w) => fkBenim(v, w)).filter((x) => x.ev).length;
function fkYilTah(v) { const B = fkButce(v), bilet = Array.from({ length: FK_HAFTA }, (_, w) => fkBenim(v, w)).filter((x) => x.ev).reduce((a, x) => a + fkBiletG(v, fkSeyirci(v, x.n)), 0), od = fkOdul(v, fkYer(v)); return { ...B, bilet, odul: od, top: Object.values(B).reduce((a, b) => a + b, 0) + bilet + od }; }
const fkOdul = (v, yer) => Math.round(fkL(v).odul * Math.pow((13 - yer) / 12, 1.9));

/* ---------- Transfer ---------- */
const fkDonem = (v) => (v.hafta <= 2 ? "yaz" : v.hafta >= 11 && v.hafta <= 13 ? "kis" : null);
function fkPazar(v) {
  const d = `${v.sezon}${fkDonem(v)}`; if (v.pazar && v.pazar.d === d) return v.pazar.L; const L = fkL(v), R = [];
  for (let i = 0; i < 12; i++) { const m = i < 1 ? 0 : i < 5 ? 1 : i < 9 ? 2 : 3, y = sec([18, 19, 20, 21, 23, 25, 26, 27, 28, 30, 32, 34]), g = L.g + (y < 21 ? rnd(-12, 1) : rnd(-5, 9) + (sans(0.14) ? 7 : 0)), p = fkOyuncu(v, m, g, y, { k: 0 }); p.kl = sec(v.dunya[Math.min(3, Math.max(0, v.lig + (p.g > L.g + 5 ? 1 : 0)))]).n; p.fi = Math.round((fkDeger(p) * (0.95 + Math.random() * 0.4)) / 1e4) * 1e4; p.dip = 0.78 + Math.random() * 0.17; p.de = 0; R.push(p); }
  v.pazar = { d, L: R }; return R;
}
/* başka kulüplerden oyuncularına gelen teklifler */
function fkGelen(v) { v.gelen = []; const L = [...v.kadro].sort((a, b) => fkDeger(b) - fkDeger(a)); for (let i = 0; i < rnd(1, 3); i++) { const p = L[Math.min(L.length - 1, rnd(0, 8))]; if (!p || v.gelen.some((g) => g.id === p.id)) continue; v.gelen.push({ id: p.id, n: sec(v.dunya[Math.min(3, v.lig + (sans(0.5) ? 1 : 0))]).n, f: Math.round((fkDeger(p) * (0.9 + Math.random() * 0.75)) / 1e4) * 1e4 }); } }
function fkCik(v, p) { const ilk = [...v.kadro].sort((a, b) => b.g - a.g).slice(0, 3).includes(p); v.kadro = v.kadro.filter((x) => x !== p); v.gelen = v.gelen.filter((g) => g.id !== p.id); if (ilk) v.tar = kis(v.tar - (p.oz ? 9 : 6)); else if (p.oz) v.tar = kis(v.tar - 3); }

/* ---------- Maç hesabı: canlı maç da "sonucu gör" de aynı dakikaları işler ---------- */
function fkMac(v) {
  const { ev, n } = fkBenim(v), G = fkGuc(v), T = FK_TARZ[v.td ? v.td.tarz : "denge"], r = tohum("fkm" + v.sezon + "-" + v.hafta + n), XI = G.R.flat();
  const rk = Array.from({ length: 11 }, (_, i) => ({ ad: ADLAR_E[Math.floor(tohum("fko" + n + i)() * ADLAR_E.length)], s: SOYADLAR[Math.floor(tohum("fkp" + n + i)() * SOYADLAR.length)], m: i < 1 ? 0 : i < 5 ? 1 : i < 9 ? 2 : 3, no: [1, 2, 4, 5, 3, 6, 8, 10, 7, 9, 11][i] }));
  return { n, ev, derbi: n === v.ezeli, A: G.g, B: fkGucN(v, n) + (r() - 0.5) * 3, dz: v.td ? v.td.diz : "4-4-2", XI, rk, tz: 1, hT: T, cos: 0, dk: 0, sk: [0, 0], sut: [0, 0], isa: [0, 0], sari: [0, 0], ol: [], ek: 0, hava: sec(["açık", "açık", "bulutlu", "yağmurlu"]), sey: ev ? fkSeyirci(v, n) : Math.round(FK_KAP[Math.min(5, v.lig + (n % 3 === 0 ? 1 : 0))] * (0.5 + r() * 0.45)), atm: ev ? 2.4 + (v.tar - 50) / 26 + v.tes.isik * 0.4 : -2.2 };
}
const FK_TZ = [[0.7, 0.68], [1, 1], [1.34, 1.36]];
function fkOran(M) { const d = kis((M.A + M.ek - M.B + M.atm) / 19, -2, 2), t = FK_TZ[M.tz], h = M.hT; return [1.3 * Math.exp(d) * t[0] * h[1] * (1 + M.cos * 0.35), 1.3 * Math.exp(-d) * t[1] * h[2] * (1 - M.cos * 0.12)]; }
function fkDak(M) {
  if (M.dk >= 90) return null; M.dk++; const O = fkOran(M), sut = (l) => 3.4 + l * 5.4;
  for (const t of Math.random() < 0.5 ? [0, 1] : [1, 0]) if (Math.random() < sut(O[t]) / 90) {
    const L = t ? M.rk : M.XI, W = L.map((p) => [0, 0.35, 1.1, 3][p.m] * (p.g ? Math.pow(p.g / 60, 2) : 1)); let r = Math.random() * W.reduce((a, b) => a + b, 0), o = L.find((_, i) => (r -= W[i]) <= 0) || L[L.length - 1]; const g = O[t] / sut(O[t]), z = Math.random();
    return { dk: M.dk, t, tip: z < g ? "gol" : z < g + 0.36 ? "kurt" : z < g + 0.4 ? "direk" : "dis", o };
  }
  const z = Math.random(); if (z < 0.034) { const t = Math.random() < 0.5 ? 0 : 1, o = sec(t ? M.rk : M.XI); return { dk: M.dk, t, tip: "sari", o }; } if (z < 0.0352) { const t = Math.random() < 0.5 ? 0 : 1; return { dk: M.dk, t, tip: "kir", o: sec((t ? M.rk : M.XI).slice(1)) }; } if (z < 0.0382 && M.XI.length) return { dk: M.dk, t: 0, tip: "sakat", o: sec(M.XI) };
  return null;
}
function fkIsle(M, e) {
  if (!e || e.bit) return; e.bit = 1; M.ol.push(e); if (["gol", "kurt", "direk", "dis"].includes(e.tip)) { M.sut[e.t]++; if (e.tip === "gol" || e.tip === "kurt") M.isa[e.t]++; }
  if (e.tip === "gol") { M.sk[e.t]++; e.sk = [...M.sk]; } if (e.tip === "sari") M.sari[e.t]++; if (e.tip === "kir") M.ek += e.t ? 5 : -5; if (e.tip === "sakat") { M.ek -= 0.8; M.sakat = e.o; }
}
/* öbür maçlar ve tablo */
function fkYaz2(v, a, b, x, y) { const A = v.tab[a], B = v.tab[b]; A[0]++; B[0]++; A[4] += x; A[5] += y; B[4] += y; B[5] += x; if (x > y) { A[1]++; A[6] += 3; B[3]++; } else if (x < y) { B[1]++; B[6] += 3; A[3]++; } else { A[2]++; B[2]++; A[6]++; B[6]++; } }
const fkPois = (l) => { let k = 0, p = Math.exp(-l), s = p, u = Math.random(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
/* maç bitince: tablo, kasa, taraftar, form. Rapor döner */
function fkMacBitir(v, M) {
  const [x, y] = M.sk, s = x > y ? 2 : x === y ? 1 : 0, L = fkL(v), R = { M, s, hafta: v.hafta + 1, diger: [], once: fkYer(v), tar0: v.tar };
  for (const [a, b] of fkFiks(v, v.hafta)) { if (a === FK_BEN) fkYaz2(v, a, b, x, y); else if (b === FK_BEN) fkYaz2(v, a, b, y, x); else { const d = (fkGucN(v, a) - fkGucN(v, b) + 2.4) / 19, g1 = fkPois(1.3 * Math.exp(d)), g2 = fkPois(1.3 * Math.exp(-d)); fkYaz2(v, a, b, g1, g2); R.diger.push([a, b, g1, g2]); } }
  const B = fkButce(v), hf = Object.values(B).reduce((a, b) => a + b, 0) / FK_HAFTA; R.bilet = M.ev ? fkBiletG(v, M.sey) : 0; R.hafta2 = hf; v.kasa += R.bilet + hf; v.akis = (v.akis || 0) + R.bilet; if (hf) v.ciroH = (v.ciroH || 0) + hf;
  v.son.push(s); v.hafta++; const T = fkTar(v), fark = M.B - M.A, sok = (s === 2 ? 2.4 + kis(fark / 6, 0, 3) : s === 1 ? (fark > 4 ? 1 : fark < -5 ? -1.6 : 0) : -2.4 + kis(fark / 8, 0, 1.8)) * (M.derbi ? 2.4 : 1);
  v.tar = kis(v.tar + sok + (T.h - v.tar) * 0.11); v.taban = Math.round(kis(v.taban * (1 + (s - 0.9) * 0.004 + (v.tar - 50) * 0.00012), 300, 160000)); v.soz = kis(v.soz + (50 - v.soz) * 0.03);
  for (const p of v.kadro) { const o = M.XI.includes(p); if (p.x) p.x--; p.f = kis(p.f + (o ? (s - 1) * 2.4 + rnd(-3, 3) : -0.7), 20, 98); p.mo = kis(p.mo + (s - 1) * 1.1 + (o ? 0.4 : -0.45) + (v.kasa < 0 ? -0.8 : 0)); if (o && p.y < 24 && p.p > p.g && Math.random() < 0.03 + v.tes.antren * 0.012) p.g++; }
  for (const e of M.ol) if (e.tip === "gol" && !e.t) e.o.gol++; if (M.sakat) M.sakat.x = rnd(2, 7) - Math.min(2, v.tes.cim); R.sakat = M.sakat; for (const e of M.ol) if (e.tip === "kir" && !e.t) { e.o.x = Math.max(e.o.x, 2); R.ceza = e.o; }
  if (v.hafta === 11) fkGelen(v); R.yer = fkYer(v); v.haber.unshift(fkManset(v, M, s, R)); v.haber = v.haber.slice(0, 6); v.deger = fkKulupDeger(v); R.tar = v.tar; return R;
}
function fkManset(v, M, s, R) {
  const r = fkT(v, M.n)[0], [x, y] = M.sk, g = M.ol.filter((e) => e.tip === "gol" && !e.t).map((e) => e.o), k = g.length ? g.find((p) => g.filter((q) => q === p).length > 1) || g[g.length - 1] : null, a = k ? k.s : "";
  const t = s === 2 ? (M.derbi ? [`Şehir bizim: ${x}-${y}`, `${r} bu geceyi unutmayacak`] : x - y > 2 ? [`${v.ad} acımadı: ${x}-${y}`, `${r} kaleyi bulamadı, biz bulduk`] : k ? [`${a} attı, ${v.ad} güldü`, `Üç puan ${ek(a, "in")} ayağından`] : [`${v.ad} kazandı`]) : s === 1 ? (x ? [`${x}-${y}: iki tarafa da yetmedi`, "Bir puan, bir ah"] : ["Gol yok, çekirdek çok", `90 dakika, 0 gol, ${M.sut[0] + M.sut[1]} şut`]) : M.derbi ? [`Derbi ${ek(r, "in")}`, "Tribün maçtan önce boşaldı"] : y - x > 2 ? [`${v.ad} dağıldı: ${x}-${y}`, "Defans tatilde"] : [`${v.ad} takıldı`, `${r} deplasmanı ${M.ev ? "bize" : "yine"} yaramadı`.replace("deplasmanı bize", "maçı bize")];
  return { m: sec(t), a: `${M.ev ? `${v.ad} ${x}-${y} ${r}` : `${r} ${y}-${x} ${v.ad}`}, ${R.hafta}. hafta`, s };
}
/* bir maçı izlemeden oynat */
function fkHizli(v) { const M = fkMac(v); while (M.dk < 90) fkIsle(M, fkDak(M)); return fkMacBitir(v, M); }

/* ---------- Sezon sonu ---------- */
let fkNot = null;
ONCE_KANCA.push(() => {
  fkNot = null; const v = fkVar(); if (!v) return; if (v.mac) v.mac = null; const kal = FK_HAFTA - v.hafta; while (v.hafta < FK_HAFTA) fkHizli(v);
  const T = fkTablo(v), yer = fkYer(v), od = fkOdul(v, yer), not = [], L = v.lig, ad = fkL(v).ad; v.kasa += od; const vergi = Math.max(0, v.kasa - (v.kasa0 || 0) - (v.koydu || 0)) * 0.22; v.kasa -= vergi; const kr = [...v.kadro].sort((a, b) => b.gol - a.gol)[0];
  not.push(`${v.ad} ${ek(ad, "i")} ${yer}. bitirdi${kr && kr.gol ? `, en golcü oyuncun ${kr.gol} golle ${kr.ad} ${kr.s}` : ""}. Kulübün kasasında ${v.kasa < 0 ? "−" : ""}${kisaTL(Math.abs(v.kasa) * S.fiyat)} var.`);
  v.gecmis = [...v.gecmis, { y: yrYil(), l: L, yer, p: v.tab[FK_BEN][6], t: Math.round(v.tar) }].slice(-14);
  // yükselme ve düşme: ligler arasında ikişer takım
  const sira = v.dunya.map((D, l) => (l === L ? T.map((x) => x.n) : [...D].map((t) => [t.n, t.g + Math.random() * 14]).sort((a, b) => b[1] - a[1]).map((x) => x[0]))), bul = (n) => { for (const D of v.dunya) { const t = D.find((x) => x.n === n); if (t) return t; } return { n: FK_BEN, g: 0 }; }, yeni = [[], [], [], []];
  for (let l = 0; l < 4; l++) sira[l].forEach((n, i) => { const h = i < 2 && l < 3 ? l + 1 : i > 9 && l > 0 ? l - 1 : l; yeni[h].push(bul(n)); });
  for (let l = 0; l < 4; l++) { if (yeni[l].some((t) => t.n === FK_BEN)) v.lig = l; v.dunya[l] = yeni[l].filter((t) => t.n !== FK_BEN).map((t) => ({ n: t.n, g: Math.round(kis(t.g + (FK_LIG[l].g - t.g) * 0.36 + rnd(-3, 3), 20, 94)) })); }
  if (v.lig > L) { v.itibar = kis(v.itibar + 11); v.tar = kis(v.tar + 14); v.taban = Math.round(v.taban * 1.5); const pr = fkL(v).odul * 0.55; v.kasa += pr; st("mutluluk", 12); not.push(`${v.ad} ${ek(fkL(v).ad, "e")} yükseldi! Şehir sabaha kadar korna çaldı, kasaya ${kisaTL(pr * S.fiyat)} yükselme primi girdi.`); rozetVer("fk-yuksel"); }
  else if (v.lig < L) { v.itibar = kis(v.itibar - 10); v.tar = kis(v.tar - 16); v.taban = Math.round(v.taban * 0.75); st("mutluluk", -9); not.push(`${v.ad} küme düştü. Son maçtan sonra stadın ışıklarını sen kapattın.`); }
  else if (yer === 1) { v.kupa++; v.itibar = kis(v.itibar + 9); v.tar = kis(v.tar + 15); st("mutluluk", 15); not.push(`${v.ad} ${ek(ad, "de")} şampiyon! Kupayı otobüsün üstünde sen de tuttun.`); if (L === 3) rozetVer("fk-kupa"); }
  else v.itibar = kis(v.itibar + (6 - yer) * 0.6);
  if (yer === 1 && L < 3) v.kupa++;
  if (yer === 1) { const D = [...v.dunya[v.lig]].sort((a, b) => b.g - a.g).slice(0, 4), g = fkGuc(v).g; for (const t of D) t.g = Math.round(kis(t.g + kis((g - t.g) * 0.4, 1, 6), 20, 94)); }
  // kadro: yaş, gelişim, sözleşme, emeklilik
  const A = v.tes.antren; for (const p of [...v.kadro]) {
    p.y++; p.x = 0; const f = Math.random(); if (p.y < 25) p.g = Math.round(kis(p.g + (p.p - p.g) * (0.12 + f * 0.24 + A * 0.03), 18, 97)); else if (p.y < 30) p.g = Math.round(kis(p.g + (p.p > p.g ? f * 2 : (f - 0.5) * 2), 18, 97)); else p.g = Math.round(kis(p.g - (p.y - 29) * 0.45 - f * 1.6 + A * 0.2, 18, 97)); p.k--; p.f = 55;
    if (p.y > 36 || (p.y > 34 && sans(0.4))) { v.kadro = v.kadro.filter((x) => x !== p); not.push(`${p.ad} ${p.s} ${p.y} yaşında jübilesini yaptı.`); } else if (p.k <= 0) { if (sans(0.35 + p.mo / 200) && p.g < fkL(v).g + 4) { p.k = rnd(1, 2); p.u = Math.max(p.u, fkMaas(p.g)); } else { v.kadro = v.kadro.filter((x) => x !== p); not.push(`${p.ad} ${ek(p.s, "in")} sözleşmesi bitti, bedelsiz ayrıldı.`); } }
  }
  // altyapıdan gelenler
  const Q = v.tes.akademi, sg = 1 + (sans(0.35 + Q * 0.14) ? 1 : 0), gn = []; for (let i = 0; i < sg; i++) { const g = fkL(v).g - 19 + Q * 2.4 + rnd(-3, 5), p = fkOyuncu(v, sec([0, 1, 1, 2, 2, 3, 3]), Math.max(20, g), rnd(16, 18), { oz: 1, k: 3 }); p.p = Math.round(kis(p.g + rnd(10, 22) + Q * 3 + (sans(0.08 + Q * 0.03) ? 12 : 0), p.g, 97)); p.u = Math.round(fkMaas(p.g) * 0.6); v.kadro.push(p); gn.push(p); } not.push(`Altyapıdan ${gn.map((p) => `${p.ad} ${p.s}`).join(" ve ")} A takıma çıktı.`);
  // kadro dağılırsa hoca bulduğu oyuncularla tamamlar
  for (const [m, n] of [[0, 2], [1, 6], [2, 6], [3, 4]]) while (v.kadro.filter((p) => p.m === m).length < n) v.kadro.push(fkOyuncu(v, m, fkL(v).g - rnd(1, 8), rnd(20, 31), { k: 1 })); fkNumara(v);
  if (v.td) { v.td.yil++; v.td.yas++; v.td.g = kis(v.td.g + rnd(-1, 2), 20, 96); if (yer > 9 && sans(0.3)) { not.push(`Teknik direktör ${v.td.ad} ${v.td.s} istifa etti. Yardımcısı idare ediyor.`); v.td = fkTdUret(fkL(v).g - 9); } }
  if (v.sponsor) { if (v.sponsor.e < 0 && sans(0.4)) { const c = fkL(v).spon * 0.5; v.kasa -= c; v.itibar = kis(v.itibar - 6); not.push(`Göğüs sponsorun ${v.sponsor.ad} yasa dışı çıktı. Federasyon ${kisaTL(c * S.fiyat)} ceza kesti.`); v.sponsor = null; } else { v.itibar = kis(v.itibar + kis(v.sponsor.e, -3, 1)); v.sponsor.s--; if (v.sponsor.s <= 0) v.sponsor = null; } }
  // sportif direktör: başkan hiç transfer yapmadıysa kasadaki fazlayla kadroyu o tazeler
  if (!v.trf && v.kasa > fkL(v).odul * 0.4) {
    v.hafta = 0; v.sezon = S.yas; v.pazar = null; let b = v.kasa * 0.5; const al = []; for (const p of fkPazar(v).sort((a, c) => c.g / Math.pow(c.fi, 0.12) - a.g / Math.pow(a.fi, 0.12))) { const en = v.kadro.filter((q) => q.m === p.m).sort((a, c) => c.g - a.g)[[0, 3, 3, 1][p.m]]; if (p.fi > b || al.length > 2 || (en && p.g < en.g + 2)) continue; b -= p.fi; v.kasa -= p.fi; const y = { ...p, id: (v.no = v.no + 1), k: 3, u: Math.round(fkMaas(p.g) * 1.06), no: 0 }; for (const k of ["fi", "kl", "dip", "de"]) delete y[k]; v.kadro.push(y); al.push(p); }
    if (al.length) { fkNumara(v); not.push(`Sen transferle ilgilenmeyince sportif direktör ${al.map((p) => `${p.ad} ${p.s}`).join(", ")} için imzaları attı.`); }
  }
  // borç: kasa çok eksideyse önce puan, sonra kulüp gider
  const sinir = -fkL(v).odul * 0.55 - 1e6; v.batik = v.kasa < sinir ? (v.batik || 0) + 1 : 0;
  if (v.batik >= 3) { S.varlik = S.varlik.filter((x) => x !== v); st("mutluluk", -14); fkNot = [...not, `${v.ad} borçlarını ödeyemedi. Kulübün lisansı iptal edildi, anahtarı kayyuma verdin.`]; return; }
  fkSezonKur(v); if (v.batik) { v.tab[FK_BEN][6] = -6 * v.batik; not.push(`Maaşlar gecikti. Federasyon ${ek(v.ad, "in")} ${6 * v.batik} puanını sildi${v.batik === 2 ? ", bir yıl daha böyle giderse lisans gidecek" : ""}.`); }
  if (v.tar < 15) not.push(`Tribünde "yönetim istifa" pankartı asılı kaldı.`); if (kal > 0 && kal < FK_HAFTA) not.push(`Sezonun son ${kal} maçını ekrandan takip ettin.`); v.deger = fkKulupDeger(v); fkNot = not;
});
gelirKanca(() => { if (!fkNot) return null; fkNot.slice(1).forEach((n) => kayit(n, "olay")); return { n: 0, not: fkNot[0] }; }, "Futbol kulübün");
ROZETLER.push({ id: "fk-yuksel", ad: "Bir üst lig", acik: "Kulübünle bir üst lige çık" }, { id: "fk-kupa", ad: "Başkan omuzlarda", acik: "Kulübünle Süper Lig şampiyonu ol" }, { id: "fk-derbi", ad: "Şehir bizim", acik: "Canlı izlediğin bir derbiyi kazan" });
