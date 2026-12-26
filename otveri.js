/* ÖMÜR: kendi otelinin hesabı. Kat planı, ekip, dört sezon, yıldız şartları, memnuniyet, yıl sonu.
   Para tabanı fiyat düzeyi 1 iken TL'dir; gösterirken S.fiyat ile çarpılır (khTL, fx). */

const OT_KATEN = 8; // zemin dahil en çok kat
/* w: göz, fiyat: yapım, g: gecelik, kisi, pu: tesis puanı, yer: zemin | kat | cati, ses: yanındakini uyutmaz */
const OT_BOLUM = {
  eko: { ad: "Ekonomik oda", tur: "oda", w: 1, fiyat: 340e3, g: 1850, kisi: 2, kal: 34, d: "Küçük, temiz, ucuz. Öğrenciler ve yolcular sever" },
  std: { ad: "Standart oda", tur: "oda", w: 1, fiyat: 620e3, g: 2700, kisi: 2, kal: 52, d: "Otelin ekmeği budur" },
  aile: { ad: "Aile odası", tur: "oda", w: 2, fiyat: 1250e3, g: 4900, kisi: 4, kal: 58, d: "Ranzalı. Çocuk kulübü varsa kapış kapış gider" },
  suit: { ad: "Süit", tur: "oda", w: 2, fiyat: 2400e3, g: 6900, kisi: 2, kal: 76, d: "Geniş cam, oturma köşesi, balayı çiftleri" },
  kral: { ad: "Kral dairesi", tur: "oda", w: 3, fiyat: 7800e3, g: 17500, kisi: 3, kal: 94, d: "Kuyruklu piyano ve perdeli yatak. Beş yıldızın şartı" },
  lobi: { ad: "Lobi", tur: "tesis", w: 2, fiyat: 0, pu: 0, yer: "zemin", tek: 1, d: "Anahtarlar burada" },
  restoran: { ad: "Restoran", tur: "tesis", w: 2, fiyat: 1500e3, pu: 14, yer: "zemin", tek: 1, d: "Kahvaltı ve akşam yemeği buradan çıkar" },
  camasir: { ad: "Çamaşırhane", tur: "tesis", w: 1, fiyat: 620e3, pu: 4, tek: 1, d: "Çarşaf dışarıya gitmez, temizlik hızlanır" },
  bar: { ad: "Bar", tur: "tesis", w: 1, fiyat: 900e3, pu: 10, ses: 1, tek: 1, d: "Akşamları dolar. Yanındaki oda uyuyamaz" },
  magaza: { ad: "Hediyelik dükkânı", tur: "tesis", w: 1, fiyat: 480e3, pu: 5, yer: "zemin", tek: 1, d: "Mıknatıs ve havlu satar, küçük gelir getirir" },
  cocuk: { ad: "Çocuk kulübü", tur: "tesis", w: 1, fiyat: 700e3, pu: 9, ses: 1, tek: 1, d: "Anne baba dinlenir. Yanındaki oda dinlenemez" },
  spor: { ad: "Spor salonu", tur: "tesis", w: 1, fiyat: 950e3, pu: 9, ses: 1, tek: 1, d: "Koşu bandı ve ağırlık. Yere düşen ağırlığı herkes duyar" },
  spa: { ad: "Spa ve hamam", tur: "tesis", w: 2, fiyat: 2600e3, pu: 16, tek: 1, d: "Masaj, sıcak havuz, sessizlik" },
  toplanti: { ad: "Toplantı salonu", tur: "tesis", w: 2, fiyat: 1300e3, pu: 8, tek: 1, d: "Ölü sezonda şirket toplantıları odaları doldurur" },
  havuz: { ad: "Çatı havuzu", tur: "tesis", w: 3, fiyat: 4200e3, pu: 20, yer: "cati", tek: 1, d: "Fotoğrafı tek başına müşteri getirir" },
  teras: { ad: "Teras bar", tur: "tesis", w: 2, fiyat: 1600e3, pu: 13, yer: "cati", tek: 1, d: "Işıklar altında akşam yemeği" },
};
/* sez: ilkbahar, yaz, sonbahar, kış doluluk çarpanı; fk: fiyat düzeyi; pot: oda talebi; sev: en sevilen tesis */
const OT_YER = {
  kapadokya: { ad: "Kapadokya", kur: 15e6, sez: [1.15, 0.9, 1.2, 0.7], fk: 0.98, pot: 20, sev: "teras", d: "Sabahları balonlar pencerenin önünden geçer", h: ["Balon mevsimi", "Sıcak yaz", "Bağ bozumu", "Karlı vadi"] },
  uludag: { ad: "Uludağ", kur: 18e6, sez: [0.45, 0.35, 0.4, 2.3], fk: 1.08, pot: 20, sev: "spa", d: "Kışın yer kalmaz, yazın yankı yapar", h: ["Karlar erirken", "Yayla yazı", "Sisli günler", "Kayak sezonu"] },
  girne: { ad: "Girne", kur: 20e6, sez: [0.95, 1.35, 1, 0.65], fk: 1, pot: 22, sev: "bar", d: "Liman, kale ve kumarhaneler. Kendi kumarhanen varsa iki yer birbirini besler", h: ["Portakal çiçeği", "Yaz sezonu", "Ilık sonbahar", "Yılbaşı"] },
  bodrum: { ad: "Bodrum", kur: 26e6, sez: [0.8, 1.95, 0.85, 0.22], fk: 1.24, pot: 23, sev: "havuz", d: "Yazın dolar taşar, kışın martılar kalır", h: ["Sezon açılışı", "Yaz sezonu", "Pastırma yazı", "Kapalı kış"] },
  istanbul: { ad: "İstanbul", kur: 32e6, sez: [1.05, 1.1, 1.1, 0.9], fk: 1.36, pot: 25, sev: "toplanti", d: "Dört mevsim iş var, fakat her şey pahalı", h: ["Lale zamanı", "Turist sezonu", "Kongre sezonu", "Yılbaşı"] },
};
const OT_SEZ = ["İlkbahar", "Yaz", "Sonbahar", "Kış"];
const OT_ROL = {
  resep: { ad: "Resepsiyon", maas: 36000, d: "Kaydı yapar, anahtarı verir", r: "#1f3f66" },
  kat: { ad: "Kat görevlisi", maas: 30000, d: "Odaları toplar. Yedi odaya bir kişi", r: "#6fae9e" },
  asci: { ad: "Aşçı", maas: 52000, d: "Restoranı olan otele gerekir", r: "#f4f4f4" },
  garson: { ad: "Garson", maas: 31000, d: "Yemeği ve içkiyi taşır", r: "#2a2a34" },
  belboy: { ad: "Bellboy", maas: 28000, d: "Valiz, taksi, güler yüz", r: "#a3223a" },
  teknik: { ad: "Teknik servis", maas: 40000, d: "Klima, musluk, asansör", r: "#d98a2b" },
  mudur: { ad: "Otel müdürü", maas: 90000, d: "Sen başında değilken oteli yürütür", r: "#3a3148" },
};
const OT_HUY = { guler: ["Güler yüzlü", 8], hafiza: ["Müşterinin adını unutmaz", 8], titiz: ["Titiz", 7], dil: ["Üç dil konuşur", 6], sakin: ["Kızan müşteriyi yatıştırır", 5], sadik: ["Sadık", 3], sessiz: ["Az konuşur", 0], gec: ["Vardiyaya geç kalır", -6], merak: ["Fazla meraklı", -4], dalgin: ["Oda numaralarını karıştırır", -6] };
const OT_YEMEK = [["Yok", 0, 20, "Kahvaltı bile yok, köşedeki simitçi seviniyor"], ["Kahvaltı", 130, 52, "Serpme değil ama reçel ev yapımı"], ["Yarım pansiyon", 330, 78, "Kahvaltı ve akşam yemeği"], ["Her şey dahil", 640, 100, "Büfe hiç kapanmaz"]];
const OT_KIS = [["Hep açık", "Ölü sezonda ışıklar yanar, maaşlar işler"], ["Ölü sezonda kapat", "Doluluğu düşük sezonda ekip izne çıkar, gider düşer"]];
const OT_HAYVAN = [["Almıyoruz", "Kapıda pati resmi üstü çizili"], ["Kabul ediyoruz", "Köpekli aileler gelir, kat görevlisine iş çıkar"]];
const OT_RENK = ["#e0523f", "#1f8a8a", "#e2a01f", "#3767c9", "#b0457c", "#4c8b45"];
const OT_ADLAR = ["Begonvil", "Kırlangıç", "Zeytin Dalı", "Yakamoz", "Ihlamur", "Pusula", "Leylak", "Deniz Kabuğu", "Turna", "Sarnıç", "Lavanta", "İkinci Bahar"];

/* ---------- Kısa yollar ---------- */
const otVar = () => S.varlik.find((v) => v.tip === "otel");
const otY1 = (v) => OT_YER[v.yer], otSay = (v, t) => v.oda.filter((o) => o.t === t).length, otOdalar = (v) => v.oda.filter((o) => OT_BOLUM[o.t].tur === "oda"), otVarMi = (v, t) => v.oda.some((o) => o.t === t);
const otNo = (v, o) => o.k * 100 + o.x + 1; // oda kapı numarası
const otKatF = (v) => Math.round(2.6e6 * Math.pow(1.32, v.kat - 3)), otYukF = (o) => (o.d < 3 && OT_BOLUM[o.t].tur === "oda" ? Math.round(OT_BOLUM[o.t].fiyat * [0, 0.5, 0.8][o.d]) : 0);
const OT_KOY = [1, 1.17, 1.36], otGece = (o) => OT_BOLUM[o.t].g * OT_KOY[o.d - 1];
const OT_ASN = [["Eski asansör", 0], ["Hızlı asansör", 850e3], ["Cam asansör", 2400e3]];
const otBas = (v) => (v.ekip.some((p) => p.rol === "mudur") ? 2 : !S.hapis && !(S.is && !S.is.yarim) && S.yas < 78 && !(S.siyaset && S.siyaset.m >= 3) ? 1 : 0);

/* ---------- Kuruluş ---------- */
const otAdil = (rol, yet) => Math.round((OT_ROL[rol].maas * (0.7 + yet / 180)) / 500) * 500;
function otKisi(rol, yet) { const cins = rol === "kat" ? (sans(0.75) ? "K" : "E") : sans(0.5) ? "E" : "K"; return { ad: adSec(cins), soyad: sec(SOYADLAR), cins, yas: rnd(20, 50), gor: gorunusUret(cins), rol, yet, maas: otAdil(rol, yet), moral: rnd(58, 80), huy: sec(Object.keys(OT_HUY)), yil: yrYil() }; }
/* açılıştaki hâliyle bir otel; kurma ekranındaki örnek de budur */
function otTaslak(ad, renk, yer) {
  const v = { tip: "otel", ad, renk, yer, kat: 3, asn: 0, oda: [], ekip: [], ay: { fiyat: 100, yemek: 1, kis: 0, hayvan: 0 }, mem: 50, itibar: 32, yildiz: 1, yorum: [], gecmis: [], gun: { yil: S.yas, n: 0 }, deger: OT_YER[yer].kur * 0.74, kurulus: yrYil(), toplamKar: 0 };
  for (const [t, k, x] of [["lobi", 0, 0], ["restoran", 0, 2], ["std", 1, 0], ["std", 1, 1], ["eko", 1, 2], ["eko", 1, 3], ["std", 1, 4], ["eko", 2, 0], ["eko", 2, 1], ["std", 2, 2], ["aile", 2, 3]]) v.oda.push({ t, k, x, d: 1, dur: 88 }); return v;
}
function otKur(ad, renk, yer) {
  const v = otTaslak(ad, renk, yer); v.ekip = [otKisi("resep", 56), otKisi("kat", 52), otKisi("kat", 46), otKisi("asci", 55), otKisi("garson", 50), otKisi("belboy", 50), otKisi("teknik", 48)]; const H = otHesap(v); v.mem = Math.round(H.hedef * 0.9); v.yorum = [otYorum(v, H), otYorum(v, H)]; S.varlik.push(v);
  kayit(`${ek(OT_YER[yer].ad, "de")} ${ad} Otel açıldı. İlk müşteri senin annenin arkadaşıydı, yine de para aldın.`, "iyi"); rozetVer("otelci"); st("mutluluk", 8); kaydet(); return v;
}
const otKurEngel = () => (S.yas < 23 ? "En az 23 yaşında olmalısın" : S.hapis ? "Cezaevindesin" : otVar() ? "Zaten bir otelin var" : null);

/* ---------- Kat planı ---------- */
const otDolu = (v, haric) => { const G = {}; for (const o of v.oda) if (o !== haric) for (let i = 0; i < OT_BOLUM[o.t].w; i++) G[`${o.k},${o.x + i}`] = o; return G; };
/* çatı katı k = v.kat olarak tutulur; bina yükselince çatıdakiler yukarı taşınır */
function otYerEngel(v, t, k, x, haric) {
  const e = OT_BOLUM[t], G = otDolu(v, haric), y = e.yer || (e.tur === "oda" ? "kat" : ""); if (x < 0 || x + e.w > OT_GOZ) return "Sığmıyor";
  if ((y === "cati") !== (k === v.kat)) return y === "cati" ? "Çatıya kurulur" : "Çatıya oda olmaz"; if (y === "zemin" && k !== 0) return "Zemin kata kurulur"; if (y === "kat" && k === 0) return "Odalar üst katlarda olur";
  for (let i = 0; i < e.w; i++) if (G[`${k},${x + i}`]) return "Yer dolu"; return null;
}
function otBoslar(v, t) { const L = []; for (let k = 0; k <= v.kat; k++) for (let x = 0; x < OT_GOZ; x++) if (!otYerEngel(v, t, k, x)) L.push([k, x]); return L; }
/* bu oda gürültü duyar mı: aynı katta bitişik ya da tam alt ve üstte sesli bölüm; asansörün dibi de sayılır */
function otGurultu(v, o) {
  const G = otDolu(v), e = OT_BOLUM[o.t]; let g = 0; const s = (k, x) => { const q = G[`${k},${x}`]; return q && q !== o && OT_BOLUM[q.t].ses ? q : null; }, kim = new Set();
  for (const q of [s(o.k, o.x - 1), s(o.k, o.x + e.w), ...Array.from({ length: e.w }, (_, i) => [s(o.k - 1, o.x + i), s(o.k + 1, o.x + i)]).flat()]) if (q && !kim.has(q.t)) { kim.add(q.t); g += 45; }
  if (o.x + e.w === OT_GOZ && v.asn < 1 && o.k > 0) { g += 18; kim.add("asansör"); } return { g: Math.min(100, g), kim: [...kim] };
}

/* ---------- Hesap ---------- */
const otGerek = (v) => { const n = otOdalar(v).length, y = otSay(v, "bar") + otSay(v, "teras"); return { resep: n > 22 ? 2 : 1, kat: Math.max(1, Math.ceil((n * (v.ay.hayvan ? 1.12 : 1)) / (otVarMi(v, "camasir") ? 9 : 7))), asci: otVarMi(v, "restoran") ? 1 + (v.ay.yemek > 2 || n > 24 ? 1 : 0) : 0, garson: (otVarMi(v, "restoran") ? (v.ay.yemek > 1 ? 2 : 1) : 0) + y, belboy: v.yildiz > 2 || n > 14 ? 1 + (v.yildiz > 4 ? 1 : 0) : 0, teknik: 1 + (n > 24 ? 1 : 0), mudur: 0 }; };
function otDuzey(v, rol, ger) { if (!ger) return 80; const L = v.ekip.filter((p) => p.rol === rol); return Math.round(kis((L.reduce((a, p) => a + p.yet + OT_HUY[p.huy][1] + (p.moral - 60) / 5, 0) / (ger * 70)) * 100, 0, 100)); }
const OT_KALEM = { oda: ["Odalar", 0.2], temiz: ["Temizlik", 0.17], karsi: ["Karşılama", 0.12], yemek: ["Yemek", 0.14], tesis: ["Tesisler", 0.13], sessiz: ["Sessizlik", 0.1], bakim: ["Bakım", 0.06], fiyat: ["Fiyatına değer mi", 0.08] };
/* kumarhane ile otel aynı kişinin olunca */
const otBag = (v) => (typeof khVar === "function" && khVar() ? (v.yer === "girne" ? 0.24 : 0.07) : 0);
const otKumarhaneye = () => { const v = otVar(); return v ? 1 + (v.yer === "girne" ? 0.14 : 0.04) * (0.5 + v.itibar / 200) : 1; };
function otHesap(v) {
  const Y = otY1(v), L = otOdalar(v), n = L.length, G = otGerek(v), D = {}, A = v.ay; for (const r in OT_ROL) D[r] = otDuzey(v, r, G[r]);
  const kap = L.reduce((a, o) => a + OT_BOLUM[o.t].kisi, 0), tam = L.reduce((a, o) => a + otGece(o), 0), puan = v.oda.reduce((a, o) => a + (OT_BOLUM[o.t].pu || 0) * (o.t === Y.sev ? 1.5 : 1), 0);
  const kal = n ? L.reduce((a, o) => a + (OT_BOLUM[o.t].kal + (o.d - 1) * 13) * (o.dur < 35 ? 0.55 : o.dur < 60 ? 0.85 : 1), 0) / n : 0, ses = n ? L.reduce((a, o) => a + otGurultu(v, o).g, 0) / n : 0, dur = v.oda.length ? v.oda.reduce((a, o) => a + o.dur, 0) / v.oda.length : 100;
  const yf = 0.72 + v.yildiz * 0.09, yFiyat = Y.fk * yf * (A.fiyat / 100) * (1 + [0, 0.09, 0.27, 0.52][A.yemek]), ort = n ? (tam / n) * yFiyat : 0;
  const kat = Math.max(0, v.kat - 1 - v.asn * 2), rest = otVarMi(v, "restoran") ? 1 : 0;
  const F = {
    oda: kis(kal + (v.yildiz - 2) * 1.5 + 8, 0, 100), temiz: kis(D.kat * 0.9 + (otVarMi(v, "camasir") ? 10 : 0), 0, 100), karsi: kis(D.resep * 0.62 + (G.belboy ? D.belboy * 0.28 : 22) - kat * 5 + 8, 0, 100),
    yemek: kis((A.yemek ? (rest ? D.asci * 0.4 + D.garson * 0.18 : 12) : 14) + OT_YEMEK[A.yemek][2] * 0.46 * (rest || !A.yemek ? 1 : 0.4), 0, 100), tesis: kis(16 + puan * 0.86, 0, 100), sessiz: kis(97 - ses * 1.25, 0, 100), bakim: kis(dur * 0.62 + D.teknik * 0.38, 0, 100),
    fiyat: kis(112 - (A.fiyat - 62) * 0.92 - (v.yildiz - 1) * 2 + (v.mem - 50) * 0.25, 0, 100),
  };
  let hedef = 0; for (const k in OT_KALEM) hedef += F[k] * OT_KALEM[k][1]; hedef = kis(hedef, 0, 100);
  // talep: ünün, yıldızın, fiyatın, sevilen tesisin ve dünyanın hâli
  const u = typeof ulke === "function" ? ulke() : null, dunya = (u && u.talep ? u.talep : 1) * (u && u.salgin ? 0.4 : 1), rek = v.reklam === S.yas ? 1.18 : 1, sev = otVarMi(v, Y.sev) ? 1.12 : 1, aile = otVarMi(v, "cocuk") && otSay(v, "aile") ? 1.05 : 1, hay = A.hayvan ? 1.05 : 1;
  const talep = Y.pot * (0.24 + v.itibar / 115 + v.mem / 330) * (0.8 + v.yildiz * 0.09) * Math.pow(100 / A.fiyat, 2) * rek * sev * aile * hay * dunya * (1 + otBag(v)) * (1 + puan / 300);
  const sez = Y.sez.map((q, i) => (i === 3 || q < 0.6) && otVarMi(v, "toplanti") ? q + 0.2 : q), dol = sez.map((q) => (n ? 0.98 * (1 - Math.exp((-talep * q) / n)) : 0)), kapali = sez.map((q, i) => A.kis === 1 && dol[i] < 0.42), ac = kapali.filter((x) => !x).length;
  // para: gün başına sezon geliri
  const kisiG = n ? kap / n : 0, yanP = 60 + (otVarMi(v, "bar") ? 90 : 0) + (otVarMi(v, "teras") ? 120 : 0) + (otVarMi(v, "spa") ? 150 : 0) + (otVarMi(v, "magaza") ? 55 : 0) + (rest && A.yemek < 2 ? 120 : 0), gunG = (i) => (kapali[i] ? 0 : n * dol[i] * (ort * [0.92, 1.12, 0.94, 1][i] * 0.84 + kisiG * 0.8 * (yanP * (0.7 + v.yildiz * 0.12) * Y.fk - OT_YEMEK[A.yemek][1] - 70)));
  const sezG = [0, 1, 2, 3].map((i) => gunG(i) * 91), ciro = sezG.reduce((a, b) => a + b, 0) + (otVarMi(v, "toplanti") ? 26e4 * Y.fk * (v.yildiz / 3) : 0);
  const mY = v.ekip.reduce((a, p) => a + p.maas, 0) * 12 * 1.22, gid = { maas: mY * (1 - (4 - ac) * 0.19), kira: Y.kur * 0.016 + v.kat * 170e3, enerji: (260e3 + v.oda.length * 30e3 + (otVarMi(v, "havuz") ? 260e3 : 0) + (otVarMi(v, "spa") ? 200e3 : 0)) * (1 - (4 - ac) * 0.17), bakim: v.oda.reduce((a, o) => a + (OT_BOLUM[o.t].fiyat || 9e5) * 0.03, 0) };
  const gt = Object.values(gid).reduce((a, b) => a + b, 0);
  return { F, D, G, yF: yFiyat, hedef, n, kap, puan, ort, sez, dol, kapali, sezG, ciro, gid, gider: gt, kar: ciro - gt, ortDol: dol.reduce((a, d, i) => a + (kapali[i] ? 0 : d), 0) / 4, gunG };
}
const otDeger = (v, H) => Math.round(otY1(v).kur * 0.5 + 0.55 * (v.oda.reduce((a, o) => a + OT_BOLUM[o.t].fiyat * OT_KOY[o.d - 1], 0) + (v.kat - 3) * 2.6e6 + OT_ASN[v.asn][1]) + Math.max(0, H.kar) * 2.4 + (v.yildiz - 1) * 7e5);
const otDurumT = (m) => (m >= 85 ? "Bir daha geleceğiz" : m >= 70 ? "Memnun" : m >= 55 ? "Fena değil" : m >= 40 ? "Şikâyetçi" : "Valizini erken topluyor");

/* ---------- Yıldız ----------
   Denetçi yılda bir gelir; bir sonraki yıldızın bütün şartları tamamsa verir, eksikse geri alabilir. */
const OT_YIL = [null, null,
  [["Restoran", (v) => otVarMi(v, "restoran")], ["En az 8 oda", (v) => otOdalar(v).length >= 8], ["Memnuniyet 45", (v) => v.mem >= 45]],
  [["En az 10 oda", (v) => otOdalar(v).length >= 10], ["Çamaşırhane", (v) => otVarMi(v, "camasir")], ["Bar ya da teras bar", (v) => otVarMi(v, "bar") || otVarMi(v, "teras")], ["Memnuniyet 54", (v) => v.mem >= 54]],
  [["En az 14 oda", (v) => otOdalar(v).length >= 14], ["Havuz ya da spa", (v) => otVarMi(v, "havuz") || otVarMi(v, "spa")], ["Bir süit", (v) => otVarMi(v, "suit") || otVarMi(v, "kral")], ["Hızlı asansör", (v) => v.asn >= 1], ["Memnuniyet 63", (v) => v.mem >= 63]],
  [["En az 18 oda", (v) => otOdalar(v).length >= 18], ["Havuz ve spa", (v) => otVarMi(v, "havuz") && otVarMi(v, "spa")], ["Spor salonu", (v) => otVarMi(v, "spor")], ["Kral dairesi", (v) => otVarMi(v, "kral")], ["Otel müdürü", (v) => v.ekip.some((p) => p.rol === "mudur")], ["Memnuniyet 74", (v) => v.mem >= 74]]];
const otSart = (v, n) => (OT_YIL[n] || []).map(([a, f]) => [a, !!f(v)]);
/* denetim: +1, 0 ya da −1 */
function otDenet(v) {
  if (v.yildiz < 5 && otSart(v, v.yildiz + 1).every((s) => s[1])) { v.yildiz++; v.itibar = kis(v.itibar + 6); st("mutluluk", 5); if (v.yildiz === 5) rozetVer("bes"); return 1; }
  if (v.yildiz > 1) { const S1 = otSart(v, v.yildiz), ek1 = S1.filter((s) => !s[1]); if (ek1.some((s) => !/^Mem/.test(s[0])) || (ek1.length && v.mem < +ek1[0][0].slice(-2) - 9)) { v.yildiz--; v.itibar = kis(v.itibar - 6); return -1; } } return 0;
}

/* en zayıf kalemler için öğüt: [sıra, metin, sekme] */
function otOgut(v, H) {
  const L = [], F = H.F, G = H.G, say = (r) => v.ekip.filter((p) => p.rol === r).length; for (const r in G) if (say(r) < G[r]) L.push([0, `${OT_ROL[r].ad} eksik: ${G[r]} gerekli, ${say(r)} var`, "ekip"]);
  if (F.fiyat < 40) L.push([F.fiyat, "Fiyatın bu yıldıza göre yüksek bulunuyor", "kural"]); const gu = otOdalar(v).filter((o) => otGurultu(v, o).g >= 40); if (gu.length) L.push([30, `${gu.length === 1 ? `${otNo(v, gu[0])} numaralı oda` : `${gu.length} oda`} gürültüden şikâyetçi`, "yapi"]);
  if (F.bakim < 55) L.push([F.bakim, "Klimalar tıkırdıyor, bakım zamanı", "bakim"]); if (F.tesis < 40) L.push([F.tesis + 6, `Müşteri otelde yapacak bir şey arıyor. ${OT_BOLUM[otY1(v).sev].ad} burada çok sevilir`, "yapi"]); if (F.oda < 50) L.push([F.oda, "Odalar eskimiş duruyor, birkaçını yenile", "yapi"]); if (F.yemek < 45) L.push([F.yemek, v.ay.yemek ? "Yemek beğenilmiyor, aşçıyı kursa yolla" : "Kahvaltı yok, sabah herkes aç", v.ay.yemek ? "ekip" : "kural"]);
  if (F.temiz < 55 && say("kat") >= G.kat) L.push([F.temiz, "Kat görevlileri yetişemiyor", "ekip"]); return L.sort((a, b) => a[0] - b[0]).slice(0, 3);
}

/* ---------- Yorumlar ---------- */
function otYorum(v, H, mis) {
  const F = H.F, Y = otY1(v), K = [], e = (p, w, ...m) => w > 0 && K.push({ p, w, m: sec(m) }), kim = (r) => { const L = v.ekip.filter((p) => p.rol === r); return L.length ? sec(L).ad : null; }, iyi = (k) => Math.max(0, F[k] - 58) / 9, kot = (k) => Math.max(0, 52 - F[k]) / 7, o = sec(otOdalar(v).length ? otOdalar(v) : [{ k: 1, x: 0 }]), no = otNo(v, o);
  const gu = otOdalar(v).filter((q) => otGurultu(v, q).g >= 40), gq = gu.length ? sec(gu) : null, gs = gq ? otGurultu(v, gq).kim : [], rs = kim("resep"), kt = kim("kat"), as = kim("asci"), bl = kim("belboy");
  e(5, iyi("oda"), `${no} numaranın yatağından kalkamadım, kahvaltıyı kaçırdım, pişman değilim.`, "Oda fotoğraftakinin aynısıydı. İlk defa oluyor."); e(1, kot("oda"), "Yatağın yayları adımı biliyor.", `${no} numarada perde bir yana, ben bir yana.`);
  e(5, iyi("temiz"), kt ? `${kt} Hanım havludan kuğu yapmış, kullanmaya kıyamadık.` : "Banyo parlıyordu.", "Çarşaf mis gibi sabun kokuyordu."); e(2, kot("temiz"), "Bizden önce kalanın terliği hâlâ yatağın altındaydı.", "Odayı akşam altıda toplamaya geldiler, içindeydik.");
  e(5, iyi("karsi"), rs ? `Resepsiyonda ${rs} adımızla karşıladı.` : "Karşılama güzeldi.", bl ? `${bl} valizi elimizden kapıp odaya bizden önce vardı.` : "Beş dakikada odadaydık."); e(2, kot("karsi"), "Kayıt için kırk dakika bekledik, bu arada lobideki balıkla arkadaş olduk.", v.asn ? "Resepsiyonda kimse yoktu, zile basa basa parmağım yoruldu." : "Asansör geldiğinde tatil bitmişti.");
  e(5, iyi("yemek"), as ? `Şef ${as} menemeni sorunca soğanlı mı soğansız mı dedi. Saygı duydum.` : "Yemekler güzeldi.", "Kahvaltıda on dört çeşit reçel saydım."); e(2, kot("yemek"), v.ay.yemek ? "Büfede üç çeşit vardı, ikisi ekmekti." : "Kahvaltı yok dediler, güldüm, ciddiymişler.", "Çorba da ben de ılıktık.");
  if (otVarMi(v, "havuz")) e(5, 1.6, "Çatı havuzunda gün batımı izledik, telefonun hafızası doldu.", "Havuzdan çıkmak istemeyen çocuğum değil eşimdi."); if (otVarMi(v, "teras")) e(5, 1.3, "Terasta ışıkların altında yemek yedik, evlenme teklifi bile gördük."); if (otVarMi(v, "spa")) e(5, 1.2, "Hamamdan çıkınca tapuda adımı bile yanlış söyledim, o kadar gevşemişim."); if (otVarMi(v, "cocuk")) e(5, 1, "Çocuk kulübü sayesinde altı yıl sonra ilk kez sıcak çay içtim."); e(3, kot("tesis"), "Güzel otel ama akşam sekizden sonra yapacak tek şey yatmak.", "Eğlence olarak asansöre bindik.");
  if (gq) e(2, 1.2 + kot("sessiz"), gs.includes("bar") ? `${otNo(v, gq)} numaradan barın bütün şarkılarını ezberledim.` : gs.includes("cocuk") ? `${otNo(v, gq)} numarada sabah yedide yan taraftan tren sesi geliyordu.` : gs.includes("spor") ? `${otNo(v, gq)} numaranın altında biri gece yarısı ağırlık düşürdü.` : "Asansörün motoru yastığımın içindeydi."); e(4, iyi("sessiz") * 0.5, "O kadar sessiz ki kendi düşüncemi duydum, şaşırdım.");
  e(4, iyi("fiyat") * 0.7, "Bu paraya bu otel, sahibi hesap bilmiyor galiba."); e(2, kot("fiyat"), "Fiyatı görünce manzara daha güzel gelsin diye uğraştım.", "Minibardaki su altın suyuymuş."); e(1, kot("bakim"), "Klima iki derecede çalışıyor: kapalı ve kutup.", "Musluk bütün gece bana bir şey anlattı.");
  e(5, 0.7, { kapadokya: "Perdeyi açtım, karşımda balon. Sepetteki amca el salladı.", uludag: "Kayaktan dönünce şöminenin başında sahlep. Başka ne isterim?", girne: "Liman yürüyerek beş dakika, dönüşü yokuş.", bodrum: "Begonvil, deniz, sessizlik. Kışın gelin.", istanbul: "Pencereden Boğaz görünüyor. Biraz eğilince." }[v.yer]);
  if (otBag(v) > 0.1) e(4, 0.9, `Akşam ${khVar().ad}, gece ${v.ad}. Cüzdan küçüldü, tatil büyüdü.`); if (v.ay.hayvan) e(5, 0.8, "Köpeğimize de ayrı mama kabı koymuşlar. Bizimkinden büyüktü."); if (mis) e(mis > 70 ? 5 : mis > 45 ? 4 : 2, 1.5, mis > 70 ? "Kalabalıktı ama herkese yetiştiler." : mis > 45 ? "Yoğun güne denk geldik, idare ettiler." : "En kalabalık gününde kimse kimseye yetişemedi.");
  let r = Math.random() * K.reduce((a, q) => a + q.w, 0); const q = K.find((x) => (r -= x.w) <= 0) || K[0] || { p: 3, m: "Kaldık, uyuduk, çıktık." }, cins = sans(0.5) ? "E" : "K"; return { ad: adSec(cins), s: sec(SOYADLAR)[0], cins, yas: rnd(22, 70), gor: gorunusUret(cins), p: q.p, m: q.m };
}

/* ---------- Yıl sonu ---------- */
let otSonuc = null;
ONCE_KANCA.push(() => {
  otSonuc = null; const v = otVar(); if (!v) return; const H = otHesap(v), Y = otY1(v), not = [], bas = otBas(v), kapali = !bas && S.hapis, yurut = bas ? 1 : 0.86; // başında kimse yoksa işler biraz sarkar
  const oy = v.gun.yil === S.yas - 1 ? v.gun.n : 0; let ciro = H.ciro * (0.9 + Math.random() * 0.2) * yurut * ((365 - oy) / 365), gid = H.gider * (0.97 + Math.random() * 0.06);
  if (kapali) { ciro = 0; gid *= 0.42; not.push(`${v.ad} sen içerideyken bütün yıl kapalı kaldı.`); }
  if (!kapali) {
    if (sans(0.13)) { const z = { kapadokya: ["Rüzgâr yüzünden balonlar üç hafta uçmadı, rezervasyonlar iptal oldu.", 0.93], uludag: ["Kar bu yıl geç yağdı, kayakçılar evde kaldı.", 0.82], girne: ["Feribot seferleri uzun süre aksadı.", 0.92], bodrum: ["Sezonun ortasında bir hafta su kesildi, tankerle taşıdın.", 0.92], istanbul: ["Sokağın bütün yaz kazıldı, taksiler otele yaklaşamadı.", 0.92] }[v.yer]; ciro *= z[1]; not.push(z[0]); }
    else if (sans(0.12)) { ciro *= 1.1; not.push(sec([`Bir dizi ekibi üç hafta ${ek(v.ad, "de")} kaldı, koridorda klaket sesi eksik olmadı.`, `Bir gezi sayfası ${ek(v.ad, "i")} yazınca telefonlar susmadı.`])); }
    const d = otDenet(v); if (d > 0) not.push(`Denetçi geldi, gezdi, not aldı. ${ek(v.ad, "in")} kapısında artık ${v.yildiz} yıldız var.`); else if (d < 0) not.push(`Denetçi eksikleri yazdı. ${v.ad} bir yıldızını kaybetti, ${v.yildiz} yıldızla devam ediyor.`);
  }
  let kar = ciro - gid; if (kar > 0) kar *= 0.78; otSonuc = { kar, not }; v.mem = kis(Math.round(v.mem + (H.hedef - (bas ? 0 : 6) - v.mem) * 0.55 + rnd(-2, 2))); v.itibar = kis(Math.round(v.itibar + (v.mem + v.yildiz * 3 - 6 - v.itibar) * 0.24 + (v.reklam === S.yas - 1 ? 2 : 0) + rnd(-2, 2)));
  v.ciro = ciro; v.kar = kar; v.toplamKar += kar; v.gecmis = [...v.gecmis, { y: S.dogum + S.yas, ciro: Math.round(ciro), kar: Math.round(kar), mem: v.mem, yil: v.yildiz }].slice(-12); v.yorum = [...Array.from({ length: rnd(3, 5) }, () => otYorum(v, H)), ...v.yorum].slice(0, 18);
  for (const o of v.oda) o.dur = kis(Math.round(o.dur - rnd(8, 15) + H.D.teknik / 11), 5, 100);
  for (const p of [...v.ekip]) { p.yas++; p.yet = kis(p.yet + rnd(0, 3)); p.moral = kis(Math.round(p.moral + (p.maas / otAdil(p.rol, p.yet) - 1) * 60 + (p.huy === "sadik" ? 3 : 0) + (v.mem - 55) / 14 + rnd(-6, 4))); if (p.moral < 24 && sans(0.5)) { v.ekip = v.ekip.filter((x) => x !== p); not.push(`${p.ad} ${p.soyad} önlüğünü asıp gitti, ${v.ad} bir ${OT_ROL[p.rol].ad.toLocaleLowerCase("tr")} eksik.`); } else if (p.yas > 64) { v.ekip = v.ekip.filter((x) => x !== p); not.push(`${v.ad} emektarı ${p.ad} emekli oldu.`); } }
  if (v.ekip.some((p) => p.rol === "mudur")) { const G = otGerek(v); for (const r in G) while (v.ekip.filter((p) => p.rol === r).length < G[r]) { const p = otKisi(r, rnd(42, 58)); v.ekip.push(p); not.push(`Müdür ${ek(p.ad, "i")} işe aldı: ${OT_ROL[r].ad.toLocaleLowerCase("tr")}.`); } for (const p of v.ekip) if (p.moral < 45) p.maas = Math.max(p.maas, otAdil(p.rol, p.yet)); }
  v.deger = otDeger(v, { kar });
  not.unshift(`${v.ad} Otel: ciro ${khTL(ciro)}, ${kar >= 0 ? "net kâr" : "zarar"} ${khTL(Math.abs(kar))}. Ortalama doluluk yüzde ${Math.round(H.ortDol * 100)}.`); if (kar > 0) rozetVer("dolu"); if (otBag(v)) rozetVer("paket"); if (v.kat >= OT_KATEN) rozetVer("kule");
});
giderKanca(() => (otSonuc && otSonuc.kar < 0 ? -otSonuc.kar : 0), "diger", "Otelin zararı");
gelirKanca((f) => { if (!otSonuc) return null; otSonuc.not.slice(1).forEach((n) => kayit(n, "olay")); return { n: otSonuc.kar > 0 ? otSonuc.kar * f : 0, not: otSonuc.not[0] }; }, "Otelin");
ROZETLER.push({ id: "otelci", ad: "Anahtar 101'de", acik: "Kendi otelini aç" }, { id: "dolu", ad: "Boş oda yok", acik: "Otelin yılı kârla kapatsın" }, { id: "bes", ad: "Beş yıldız", acik: "Otelin beş yıldızı alsın" }, { id: "kule", ad: "Asansörü bekleyin", acik: "Oteli sekiz kata çıkar" }, { id: "paket", ad: "Paket tur", acik: "Hem otelin hem kumarhanen olsun" });
const otGun = (v) => { if (v.gun.yil !== S.yas) v.gun = { yil: S.yas, n: 0 }; return v.gun; };
