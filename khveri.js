/* ÖMÜR: kendi kumarhanen (Girne). Salon planı, çalışanlar, kurallar, müşteri memnuniyeti ve yıllık hesap.
   S.varlik içinde: { tip: "kumarhane", ad, renk, tema, boy, esya: [{ t, x, y, d, l, dur }], ekip, ay: { rtp, limit, ikram, sorumlu },
     mem, itibar, temiz, ortak, yorum, gecmis, gece: { yil, n }, deger, kurulus, toplamKar }
   Para değerleri 2026 lirasıdır; kasaya geçerken fx() ile çarpılır. */

const KH_BOY = [
  { ad: "Butik salon", W: 8, H: 7, mus: 75, gider: 65e5, lisans: 25e5, ekipX: 1.6 },
  { ad: "Şehir kulübü", W: 10, H: 9, mus: 150, gider: 15e6, lisans: 4e6, ekipX: 2.1, fiyat: 18e6 },
  { ad: "Otel kumarhanesi", W: 12, H: 11, mus: 250, gider: 29e6, lisans: 8e6, ekipX: 2.8, fiyat: 45e6 },
  { ad: "Saray", W: 14, H: 13, mus: 370, gider: 52e6, lisans: 13e6, ekipX: 3.8, fiyat: 105e6 },
];
const KH_KURULUS = 15e6, KH_DEVLET = 0.28, KH_DEVIR = 4.5, KH_COMERT = [[84, 6], [88, 26], [90, 45], [92, 63], [94, 80], [96, 94], [98, 100]];
/* k: koltuk, kz: koltukları doluyken gecelik kasa payı, cek: çekicilik, or: ortam puanı */
const KH_ESYA = {
  yedi: { ad: "Yedi Yıldız", tur: "makine", fiyat: 400e3, k: 1, kz: 6800, cek: 0.9, d: "Kollu klasik. Ucuz, sağlam, emekliler sever" },
  ucurtma: { ad: "Uçurtma", tur: "makine", fiyat: 600e3, k: 1, kz: 8800, cek: 1.05, d: "İp kopmadan çekilen çarpan oyunu" },
  seker: { ad: "Şeker Şöleni", tur: "makine", fiyat: 700e3, k: 1, kz: 10200, cek: 1.2, d: "Salonun en çok sorulan makinesi" },
  simsek: { ad: "Şimşek Dağı", tur: "makine", fiyat: 950e3, k: 1, kz: 12600, cek: 1.3, d: "Zeus gürler, oynayan kalkmaz" },
  blackjack: { ad: "Blackjack masası", tur: "masa", fiyat: 900e3, k: 4, kz: 28000, cek: 1.1, d: "Bir krupiye ister" },
  poker: { ad: "Poker masası", tur: "masa", fiyat: 1300e3, k: 4, kz: 31000, cek: 1, d: "Bir krupiye ister, uzun oturulur" },
  rulet: { ad: "Rulet masası", tur: "masa", fiyat: 1700e3, k: 4, kz: 37000, cek: 1.25, d: "Bir krupiye ister, kalabalık toplar" },
  vip: { ad: "VIP köşesi", tur: "masa", fiyat: 4200e3, k: 3, kz: 62000, cek: 1.2, or: 3, d: "Yüksek limit ve 55 itibar ister" },
  vezne: { ad: "Vezne", tur: "hizmet", fiyat: 500e3, d: "Fişler buradan alınır. Olmazsa olmaz" },
  bar: { ad: "Bar", tur: "hizmet", fiyat: 1200e3, k: 4, bar: 7000, or: 3, d: "Servisi iyileştirir, biraz da kazandırır" },
  sahne: { ad: "Sahne", tur: "hizmet", fiyat: 2600e3, or: 7, yil: 900e3, d: "Canlı müzik. Sanatçı ücreti yılda bir ödenir" },
  koltuk: { ad: "Dinlenme koltuğu", tur: "sus", fiyat: 120e3, or: 1, din: 1, d: "Bekleyen burada bekler, giden azalır" },
  palmiye: { ad: "Palmiye", tur: "sus", fiyat: 45e3, or: 1, d: "Küçük ama iyi gelir" },
  heykel: { ad: "Altın kuş heykeli", tur: "sus", fiyat: 350e3, or: 3, d: "Herkes önünde fotoğraf çekilir" },
  akvaryum: { ad: "Akvaryum", tur: "sus", fiyat: 480e3, or: 4, d: "Kaybedeni bile sakinleştirir" },
  fiskiye: { ad: "Fıskiye", tur: "sus", fiyat: 850e3, or: 6, d: "Salonun ortasına yakışır" },
};
const KH_TUR = { makine: "Makineler", masa: "Masalar", hizmet: "Hizmet", sus: "Süs ve rahatlık" };
const KH_ROL = {
  krupiye: { ad: "Krupiye", maas: 45000, d: "Her masaya bir krupiye", r: "#23222e" },
  guvenlik: { ad: "Güvenlik", maas: 38000, d: "Hileciyi ve kavgayı ayıklar", r: "#1b2130" },
  garson: { ad: "Garson", maas: 32000, d: "İçki ve ikram taşır", r: "#7a1f2c" },
  temizlik: { ad: "Temizlik", maas: 29000, d: "Halı, kül, dökülen içki", r: "#2f8f6a" },
  teknisyen: { ad: "Teknisyen", maas: 46000, d: "Makineleri ayakta tutar", r: "#2b5fae" },
  mudur: { ad: "Genel müdür", maas: 130000, d: "Sen başında değilken işi yürütür", r: "#5b3a86" },
};
const KH_HUY = { guler: ["Güler yüzlü", 8], keskin: ["Gözünden bir şey kaçmaz", 8], hizli: ["Eli çabuk", 6], sakin: ["Kriz anında sakin", 5], sadik: ["Sadık", 3], suskun: ["Az konuşur", 0], borclu: ["Kendisi de kumar oynamış", -3], gec: ["Vardiyaya geç kalır", -6], dalgin: ["Aklı başka yerde", -6] };
const KH_LIMIT = [["Düşük", 0.82, "Küçük bahisler, sakin salon"], ["Orta", 1, "Herkese yer var"], ["Yüksek", 1.2, "Büyük oyuncular gelir, küçükler çekilir"]];
const KH_IKRAM = [["Yok", 0, 8, "Su bile parayla"], ["Çay ve su", 60, 42, "Kimse susuz kalmaz"], ["İçki ve atıştırmalık", 230, 78, "Kumarhane geleneği"], ["Her şey salondan", 520, 100, "Yemek, içki, taksi"]];
const KH_SORUMLU = [["Yok", 1, "Kimseye dur denmez. Denetim bunu sorar"], ["Temel", 0.96, "Uyarı yazıları ve kendini engelleme"], ["Sıkı", 0.9, "Süre ve kayıp sınırı, danışman desteği"]];
const KH_RENK = ["#ff3b6a", "#ffb300", "#35d07f", "#3fb4ff", "#b061ff", "#ff7a2f"];
const KH_ADLAR = ["Kordon", "Beşparmak", "Mavi Fener", "Kervansaray", "Turunç", "Yıldız Feneri", "Sardunya", "Akasya", "Gece Vapuru", "Zeytindalı"];

/* ---------- Kısa yollar ---------- */
const khVar = () => S.varlik.find((v) => v.tip === "kumarhane");
const khBoy = (v) => KH_BOY[v.boy], khSay = (v, f) => v.esya.filter((e) => (typeof f === "string" ? KH_ESYA[e.t].tur === f || e.t === f : f(e))).length;
const khOlcu = (e) => { const k = KI_ESYA[e.t]; return e.d ? [k.h, k.w] : [k.w, k.h]; };
const khLv = (e) => [1, 1.32, 1.7][(e.l || 1) - 1];
const khYukFiyat = (e) => Math.round(KH_ESYA[e.t].fiyat * (e.l === 2 ? 0.95 : 0.6));
const khMakineAd = (e) => `${KH_ESYA[e.t].ad}${(e.l || 1) > 1 ? ` ${"★".repeat(e.l - 1)}` : ""}`;
/* Yıl boyunca başında olan sen misin, müdür mü, kimse mi? */
const khBas = (v) => (v.ekip.some((p) => p.rol === "mudur") ? 2 : !S.hapis && !(S.is && !S.is.yarim) && S.yas < 78 && !(S.siyaset && S.siyaset.m >= 3) ? 1 : 0);

/* ---------- Kuruluş ---------- */
function khKisi(rol, yet, T) {
  const R = T || Math.random, sc = (a) => a[Math.floor(R() * a.length)], cins = R() < 0.5 ? "E" : "K";
  return { ad: sc(cins === "E" ? ADLAR_E : ADLAR_K), soyad: sc(SOYADLAR), cins, yas: 21 + Math.floor(R() * 30), gor: gorunusUret(cins), rol, yet, maas: khAdil(rol, yet), moral: 58 + Math.floor(R() * 22), huy: sc(Object.keys(KH_HUY)), yil: yrYil() };
}
const khAdil = (rol, yet) => Math.round((KH_ROL[rol].maas * (0.7 + yet / 180)) / 500) * 500;
function khKur(ad, renk, tema, ortak) {
  const v = { tip: "kumarhane", ad, renk, tema, boy: 0, esya: [], ekip: [], ay: { rtp: 92, limit: 1, ikram: 1, sorumlu: 1 }, mem: 52, itibar: 34, yorum: [], gecmis: [], gece: { yil: S.yas, n: 0 }, deger: KH_KURULUS * 0.72 * (ortak ? 0.5 : 1), kurulus: yrYil(), yil: yrYil(), toplamKar: 0, ortak: ortak ? { ad: adSec(ortak.cins || "E"), soyad: sec(SOYADLAR), pay: 0.5 } : null };
  for (const [t, x, y, d] of [["vezne", 5, 0, 0], ["yedi", 0, 1, 1], ["yedi", 0, 2, 1], ["seker", 0, 3, 1], ["ucurtma", 2, 0, 0], ["yedi", 3, 0, 0], ["ucurtma", 7, 1, 0], ["blackjack", 4, 3, 0], ["palmiye", 0, 0, 0], ["palmiye", 7, 6, 0]]) v.esya.push({ t, x, y, d, l: 1, dur: 92 });
  for (const r of ["krupiye", "guvenlik", "garson", "temizlik", "teknisyen"]) v.ekip.push(khKisi(r, rnd(42, 58)));
  S.varlik.push(v); return v;
}
const khKurEngel = () => (S.yas < 25 ? "En az 25 yaşında olmalısın" : S.hapis ? "Cezaevindesin" : S.sabika ? "Sabıkası olana lisans vermiyorlar" : khVar() ? "Zaten bir kumarhanen var" : null);

/* ---------- Yerleşim ---------- */
const khKapi = (v) => [0, khBoy(v).H - 2];
/* dolu kareler; atla: yok sayılacak eşya */
function khDolu(v, atla) { const G = {}; for (const e of v.esya) { if (e === atla) continue; const [w, h] = khOlcu(e); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) G[`${e.x + i},${e.y + j}`] = e; } return G; }
/* kapıdan yürünerek varılan kareler: { "x,y": [önceki] } */
function khYol(v, G) {
  const B = khBoy(v), [kx, ky] = khKapi(v), Y = { [`${kx},${ky}`]: null }, Q = [[kx, ky]];
  while (Q.length) { const [x, y] = Q.shift(); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const X = x + a, Z = y + b, k = `${X},${Z}`; if (X < 0 || Z < 0 || X >= B.W || Z >= B.H || G[k] || k in Y) continue; Y[k] = `${x},${y}`; Q.push([X, Z]); } }
  return Y;
}
/* eşyanın önündeki kareler (oturmak için gelinen yer) */
function khOn(e) { const [w, h] = khOlcu(e), L = []; if (e.d) for (let j = 0; j < h; j++) L.push([e.x + w, e.y + j]); else for (let i = 0; i < w; i++) L.push([e.x + i, e.y + h]); return L; }
const khOnGerek = (t) => !["palmiye", "heykel", "fiskiye", "akvaryum"].includes(t);
/* e, (x,y,d) konumuna konabilir mi? Hata metni ya da null */
function khYerEngel(v, e, x, y, d) {
  const B = khBoy(v), G = khDolu(v, e), d2 = { ...e, x, y, d }, [w, h] = khOlcu(d2), [kx, ky] = khKapi(v);
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= B.W || Y >= B.H) return "Salonun dışına taşıyor"; if (G[`${X},${Y}`]) return "Burası dolu"; if (Y === ky && (X === kx || X === kx + 1)) return "Kapının önü boş kalmalı"; }
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) G[`${x + i},${y + j}`] = d2;
  const Y = khYol(v, G);
  for (const q of [...v.esya.filter((z) => z !== e), d2]) if (khOnGerek(q.t) && !khOn(q).some(([a, b]) => `${a},${b}` in Y)) return q === d2 ? "Önü kapalı, kimse yanaşamaz" : `${KH_ESYA[q.t].ad} önünü kapatıyor`;
  return null;
}
/* boş ilk uygun yer */
function khBosYer(v, t) {
  const B = khBoy(v), duv = ["makine", "hizmet"].includes(KH_ESYA[t].tur), L = [];
  for (const d of [0, 1]) for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) { const e = { t, x, y, d }; const p = duv ? (d ? x : y) * 3 + (d ? y : x) * 0.1 : Math.abs(x + 1 - B.W / 2) + Math.abs(y + 1 - B.H / 2); L.push([p, x, y, d, e]); }
  L.sort((a, b) => a[0] - b[0]); for (const [, x, y, d, e] of L) if (!khYerEngel(v, e, x, y, d)) return { x, y, d }; return null;
}

/* ---------- Hesap ---------- */
const khGerek = (v) => ({ krupiye: khSay(v, "masa"), guvenlik: 1 + v.boy, garson: 1 + v.boy + (v.ay.ikram >= 2 ? 1 : 0), temizlik: 1 + Math.floor(v.boy * 0.8), teknisyen: Math.max(1, Math.ceil(khSay(v, "makine") / 14)), mudur: 0 });
function khDuzey(v, rol, ger) {
  if (!ger) return 80; const L = v.ekip.filter((p) => p.rol === rol);
  return Math.round(kis((L.reduce((a, p) => a + p.yet + KH_HUY[p.huy][1] + (p.moral - 60) / 5, 0) / (ger * 70)) * 100, 0, 100));
}
const khAra = (x, L) => { for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, b] = L[i - 1], [c, d] = L[i]; return b + ((x - a) / (c - a)) * (d - b); } return L[L.length - 1][1]; };
/* Memnuniyetin kalemleri: [ad, ağırlık] */
const KH_KALEM = { oyun: ["Oyun çeşidi", 0.16], odeme: ["Makinelerin cömertliği", 0.2], servis: ["Servis ve ikram", 0.16], temiz: ["Temizlik", 0.12], ortam: ["Ortam", 0.12], sira: ["Bekleme", 0.1], guven: ["Güvenlik", 0.07], krupiye: ["Krupiyeler", 0.07] };
function khHesap(v) {
  const B = khBoy(v), G = khGerek(v), A = v.ay, D = {}; for (const r in KH_ROL) D[r] = khDuzey(v, r, G[r]);
  const mak = v.esya.filter((e) => KH_ESYA[e.t].tur === "makine"), mas = v.esya.filter((e) => KH_ESYA[e.t].tur === "masa"), krN = v.ekip.filter((p) => p.rol === "krupiye").length, vezne = khSay(v, "vezne"), bar = khSay(v, "bar");
  const acik = mas.length ? Math.min(1, krN / mas.length) : 1, vipAcik = A.limit === 2 && v.itibar >= 55;
  const cesit = new Set([...mak, ...mas].map((e) => e.t)).size, or = v.esya.reduce((a, e) => a + (KH_ESYA[e.t].or || 0) * (e.l > 1 ? 1.2 : 1), 0), din = khSay(v, "koltuk");
  const dur = (e) => (e.dur < 35 ? 0.45 : e.dur < 60 ? 0.8 : 1);
  let kol = 0, tam = 0, cekT = 0, cekN = 0;
  for (const e of [...mak, ...mas]) { const q = KH_ESYA[e.t], f = q.tur === "makine" ? dur(e) : e.t === "vip" ? (vipAcik ? acik : 0) : acik; kol += q.k * f; tam += q.kz * khLv(e) * f * (q.tur === "makine" ? Math.pow((100 - A.rtp) / 8, 0.36) : 1); cekT += q.cek * khLv(e) * q.k; cekN += q.k; }
  const cek = cekN ? cekT / cekN : 0.6, ortP = kis(22 + (or / (9 + v.boy * 8)) * 62, 0, 100);
  const cekim = 0.4 * (v.itibar / 100) + 0.38 * (v.mem / 100) + 0.12 * (ortP / 100) + 0.1 * kis(cek - 0.8, 0, 1) * 1.6;
  const u = typeof ulke === "function" ? ulke() : null, dunya = (u && u.talep ? u.talep : 1) * (u && u.salgin ? 0.6 : 1), reklam = v.reklam === S.yas ? 1.16 : 1;
  const talep = B.mus * (0.05 + 1.25 * Math.pow(cekim, 1.15)) * reklam * dunya * (typeof otKumarhaneye === "function" ? otKumarhaneye() : 1) * (A.limit === 0 ? 1.06 : A.limit === 2 ? 0.93 : 1), vz = vezne ? Math.min(1, 0.7 + ((vezne * 130) / B.mus) * 0.3) : 0.35;
  const comert = khAra(A.rtp, KH_COMERT), N = Math.min(B.mus, talep * (0.72 + comert * 0.0044)) * vz, akan = N / KH_DEVIR, dol = kol ? akan / kol : 0, o = Math.min(0.95, dol);
  const F = {
    oyun: kis(Math.pow(cesit / 7, 0.65) * 72 + (cek - 0.9) * 55, 0, 100), odeme: comert,
    servis: kis(D.garson * 0.36 + KH_IKRAM[A.ikram][2] * 0.5 + (bar ? 14 : -4), 0, 100), temiz: kis(D.temizlik * 0.92 + 8, 0, 100), ortam: ortP,
    sira: kis(100 - Math.max(0, dol - 0.72) * 210 + Math.min(18, din * 6) - (vz < 0.95 ? 30 : 0) - (kol ? 0 : 100), 0, 100), guven: kis(D.guvenlik * 0.8 + A.sorumlu * 10, 0, 100), krupiye: mas.length ? D.krupiye : 35,
  };
  let hedef = 0; for (const k in F) hedef += F[k] * KH_KALEM[k][1] - Math.max(0, 40 - F[k]) * 0.2; if (!khBas(v)) hedef -= 9; hedef = kis(hedef, 0, 100);
  const gece = tam * o * KH_LIMIT[A.limit][1] * KH_SORUMLU[A.sorumlu][1] * (v.itibar < 45 && A.limit === 2 ? 0.86 : 1) + bar * KH_ESYA.bar.bar * Math.min(1, N / 70) * (A.ikram >= 2 ? 0.5 : 1);
  const X = khBoy(v).ekipX, gid = { devlet: gece * 365 * KH_DEVLET, isletme: B.gider + B.lisans, ekip: v.ekip.reduce((a, p) => a + p.maas, 0) * 12 * X, ikram: N * KH_IKRAM[A.ikram][1] * 365, bakim: v.esya.reduce((a, e) => a + KH_ESYA[e.t].fiyat * (KH_ESYA[e.t].tur === "sus" ? 0.03 : 0.07) + (KH_ESYA[e.t].yil || 0), 0) };
  const ciro = gece * 365, top = Object.values(gid).reduce((a, b) => a + b, 0); let kar = ciro - top; if (kar > 0) kar *= 0.78;
  return { N, dol, kol, o, gece, ciro, gid, kar, F, D, G, hedef, vz, acik, vipAcik, geceGider: (top - gid.devlet) / 365 };
}
const khDeger = (v, H) => Math.round(0.62 * (KH_KURULUS * 0.55 + v.esya.reduce((a, e) => a + KH_ESYA[e.t].fiyat * khLv(e), 0) + KH_BOY.slice(1, v.boy + 1).reduce((a, b) => a + b.fiyat, 0)) + Math.max(0, H ? H.kar : 0) * 2.2);
const khDurum = (m) => (m >= 85 ? "Hayran" : m >= 70 ? "Memnun" : m >= 55 ? "Fena değil" : m >= 40 ? "Homurdanıyor" : "Öfkeli");
/* en zayıf kalemler için öğüt */
function khOgut(v, H) {
  const L = [], g = (k, w, m) => L.push([w, m, k]);
  for (const r in H.G) { const n = v.ekip.filter((p) => p.rol === r).length; if (n < H.G[r]) g("ekip", 95 - n * 10, `${H.G[r]} ${KH_ROL[r].ad.toLocaleLowerCase("tr")} gerekiyor, ${n ? `${n} tane var` : "hiç yok"}.${r === "krupiye" ? " Boş masa açılmaz." : ""}`); }
  if (!khSay(v, "vezne")) g("esya", 100, "Vezne yok. Fiş alamayan müşteri kapıdan dönüyor."); else if (H.vz < 0.95) g("esya", 60, "Veznede sıra uzuyor, bir tane daha koy.");
  if (H.dol > 0.85) g("esya", 70, "Boş koltuk kalmıyor. Makine ya da masa ekle."); if (H.dol < 0.4 && H.kol > 8) g("esya", 55, "Koltukların yarısı boş. Yeni makine yerine itibarı ve memnuniyeti büyüt.");
  if (khSay(v, "vip") && !H.vipAcik) g("kural", 62, v.ay.limit !== 2 ? "VIP köşesi boş duruyor: yüksek limit ister." : "VIP köşesi için itibarın 55 olmalı.");
  if (!khBas(v)) g("ekip", 90, S.hapis ? "Sen içeridesin, salonun başı boş." : "Başka işin var, salonun başı boş. Genel müdür tut.");
  if (H.F.odeme < 45) g("kural", 58, "Makineler cimri. Müşteri bunu iki gecede anlar."); if (H.F.ortam < 45) g("esya", 45, "Salon kuru duruyor. Süs, akvaryum, sahne ortamı ısıtır."); if (H.F.servis < 45) g("kural", 50, "Servis zayıf. Bar, garson ve ikram bunu düzeltir."); if (H.F.oyun < 45) g("esya", 44, "Oyun çeşidi az. Aynı makineden çok, farklı makineden az var."); if (v.esya.some((e) => e.dur < 45)) g("bakim", 66, "Bazı makineler dökülüyor, bakım iste.");
  return L.sort((a, b) => b[0] - a[0]).slice(0, 3);
}

/* ---------- Yorumlar ---------- */
function khYorum(v, H, gece) {
  const F = H.F, K = [], e = (p, w, ...m) => w > 0 && K.push({ p, w, m: sec(m) }), g = v.ekip.filter((p) => p.rol === "garson"), kr = v.ekip.filter((p) => p.rol === "krupiye"), gu = v.ekip.filter((p) => p.rol === "guvenlik"), mk = v.esya.filter((x) => KH_ESYA[x.t].tur === "makine"), mad = mk.length ? KH_ESYA[sec(mk).t].ad : "makine";
  const iyi = (k) => Math.max(0, F[k] - 58) / 9, kot = (k) => Math.max(0, 52 - F[k]) / 7;
  e(5, iyi("odeme"), "Kaybettim ama yavaş yavaş kaybettim. Adil bir yer.", `${mad} iki saat oyaladı beni, helal olsun.`); e(1, kot("odeme"), `${mad} parayı içine çekti, teşekkür bile etmedi.`, "Makineler taş gibi. Kolu değil kaderi çekiyorsun.");
  e(5, iyi("servis"), g.length ? `${sec(g).ad} daha ben istemeden çayımı getirdi.` : "Barda adımı öğrendiler.", "Bardağım hiç boş kalmadı. Cüzdanım kaldı."); e(2, kot("servis"), g.length ? `${ek(sec(g).ad, "i")} üç kere çağırdım, dördüncüde vazgeçtim.` : "Garson yok. Suyu lavabodan içtim.", "Bir bardak su için sıraya girdim.");
  e(5, iyi("temiz"), "Halının üstünde piknik yapılır.", "Kül tablasını daha söndürmeden değiştirdiler."); e(2, kot("temiz"), "Halı yapışıyor. Terliğim orada kaldı.", "Dün geceden kalma bardak bugün bana baktı.");
  e(5, iyi("ortam"), khSay(v, "sahne") ? "Şarkıcı için geldim, ruleti sonradan fark ettim." : "Işıklar, müzik, hepsi yerli yerinde.", khSay(v, "akvaryum") ? "Balıklara bakarken kaybettiğimi unuttum." : `${v.ad} tabelasının önünde fotoğraf çektirdim.`); e(2, kot("ortam"), "Bekleme salonu gibi. Bir bitki bile yok.", "Duvarla göz göze geldim.");
  e(2, kot("sira"), "Yarım saat makine boşalsın diye bekledim.", "Fiş almak için sıra, oynamak için sıra, çıkmak için sıra."); e(4, iyi("sira") * 0.4, "Kalabalık değil, rahat rahat oturdum.");
  e(5, iyi("krupiye"), kr.length ? `Krupiye ${sec(kr).ad} kartı dağıtırken insan kaybettiğine üzülmüyor.` : "Kendim dağıtıp kendim kaybettim.", kr.length ? `${ek(sec(kr).ad, "in")} masasına herkes oturmak istiyor.` : "Masa var, krupiye yok."); e(2, v.esya.some((x) => KH_ESYA[x.t].tur === "masa") ? kot("krupiye") : 0, "Masanın başında krupiye yok. Kartlara baktık, kartlar bize baktı.", kr.length ? `${sec(kr).ad} toplarken yanlış saydı, neyse ki kendi aleyhine.` : "Rulet durdu, biz de durduk.");
  e(5, iyi("guven") * 0.6, gu.length ? `Kapıdaki ${sec(gu).ad} beni taksiye kadar geçirdi.` : "Kendimi güvende hissettim."); e(1, kot("guven"), "Yanımdaki adam kartlara fısıldıyordu, kimse bir şey demedi.", "Telefonum gitti. Güvenlik de gitmişti.");
  e(4, iyi("oyun"), "Her köşede başka oyun var, sıkılmadım.", `${mad} için geldim, blackjack'te kaldım.`); e(2, kot("oyun"), "Üç makine, bir masa. Bir de umut.", "Aynı makineden yan yana, hangisine oturacağımı şaşırdım.");
  if (v.ay.sorumlu === 2) e(5, 1, "Limitim dolunca nazikçe söylediler. İyi ki söylediler.", "Kendimi engellettim, kimse beni geri çağırmadı. Sağ olsunlar."); if (v.ay.sorumlu === 0) e(1, 1.2, "Maaşımın hepsini oynadım, biri bir kere \"yeter\" demedi.");
  if (v.ay.ikram === 3) e(5, 1, "Yemek bedava, içki bedava. Hesap başka yerden çıkıyor."); e(3, 0.6, "Kazanmadım ama manzara güzel.", "Bir gece geldim. Bir gece yeter.");
  let r = Math.random() * K.reduce((a, x) => a + x.w, 0); const x = K.find((q) => (r -= q.w) <= 0) || K[K.length - 1], cins = sec(["E", "K"]);
  return { ad: adSec(cins), s: sec(SOYADLAR)[0], cins, yas: rnd(22, 74), gor: gorunusUret(cins), p: x.p, m: x.m, yil: yrYil(), g: gece || "" };
}

/* ---------- Yıl sonu ---------- */
let khSonuc = null;
ONCE_KANCA.push(() => {
  khSonuc = null; const v = khVar(); if (!v) return;
  const H = khHesap(v), kapali = !khBas(v) && S.hapis, sans1 = 0.88 + Math.random() * 0.24, not = [];
  const oynanan = v.gece.yil === S.yas - 1 ? v.gece.n : 0; // gala gecelerinin kasası o gece ödenmişti
  let ciro = H.ciro * sans1 * ((365 - oynanan) / 365), gid = Object.values(H.gid).reduce((a, b) => a + b, 0) - H.gid.devlet + ciro * KH_DEVLET;
  if (kapali) { ciro = 0; gid = khBoy(v).gider * 0.45 + khBoy(v).lisans; not.push(`${v.ad} sen içerideyken kapalı kaldı. Kira işlemeye devam etti.`); }
  // büyük oyuncu günü: yüksek limitte bir gece kasayı sallar
  if (!kapali && v.ay.limit === 2 && sans(0.3)) { const z = H.gece * rnd(14, 34); if (sans(0.45)) { ciro -= z; not.push(`Bir gece yüksek masada büyük bir oyuncu ${kisaTL(z * S.fiyat)} kazanıp gitti. Kasa bir ay kendine gelemedi.`); } else { ciro += z; not.push(`Yüksek masada bir oyuncu tek gecede ${kisaTL(z * S.fiyat)} bıraktı.`); } }
  // denetim
  if (!kapali && sans(0.34)) {
    const sorun = []; if (v.ay.rtp < 87) sorun.push("makine ödeme oranı sınırın altında"); if (!v.ay.sorumlu) sorun.push("sorumlu oyun önlemi yok"); if (H.D.guvenlik < 40) sorun.push("güvenlik yetersiz"); if (v.esya.some((e) => e.dur < 25)) sorun.push("bozuk makine çalıştırılıyor");
    if (sorun.length) { const c = khBoy(v).lisans * (0.35 + 0.3 * sorun.length); gid += c; v.itibar = kis(v.itibar - 4 * sorun.length); not.push(`Denetim geldi: ${sorun.join(", ")}. ${kisaTL(c * S.fiyat)} ceza yazıldı.`); } else { v.itibar = kis(v.itibar + 2); not.push(`Denetim geldi, ${v.ad} tertemiz çıktı.`); }
  }
  let kar = ciro - gid; if (kar > 0) kar *= 0.78; const pay = v.ortak ? 1 - v.ortak.pay : 1;
  khSonuc = { kar: kar * pay, not };
  v.mem = kis(Math.round(v.mem + (H.hedef - v.mem) * 0.55 + rnd(-2, 2))); v.itibar = kis(Math.round(v.itibar + (v.mem - v.itibar) * 0.22 + (v.reklam === S.yas - 1 ? 2 : 0) + [-5, 0, 2][v.ay.sorumlu] + rnd(-2, 2)));
  v.ciro = ciro; v.kar = kar; v.toplamKar += kar * pay; v.gecmis = [...v.gecmis, { y: S.dogum + S.yas, ciro: Math.round(ciro), kar: Math.round(kar), mem: v.mem }].slice(-12);
  v.yorum = [...Array.from({ length: rnd(3, 5) }, () => khYorum(v, H)), ...v.yorum].slice(0, 18);
  const tek = H.D.teknisyen; for (const e of v.esya) e.dur = kis(Math.round(e.dur - rnd(9, 17) * (KH_ESYA[e.t].tur === "sus" ? 0.35 : 1) + tek / 12), 5, 100);
  for (const p of [...v.ekip]) { p.yas++; p.yet = kis(p.yet + rnd(0, 3)); p.moral = kis(Math.round(p.moral + (p.maas / khAdil(p.rol, p.yet) - 1) * 60 + (p.huy === "sadik" ? 3 : 0) + (v.mem - 55) / 14 + rnd(-6, 4))); if (p.moral < 24 && sans(0.5)) { v.ekip = v.ekip.filter((x) => x !== p); not.push(`${p.ad} ${p.soyad} istifa etti, ${v.ad} bir ${KH_ROL[p.rol].ad.toLocaleLowerCase("tr")} eksik.`); } else if (p.yas > 64) { v.ekip = v.ekip.filter((x) => x !== p); not.push(`${v.ad} emektarı ${p.ad} emekli oldu.`); } }
  // müdür eksikleri kendisi kapatır
  if (v.ekip.some((p) => p.rol === "mudur")) { const G = khGerek(v); for (const r in G) while (v.ekip.filter((p) => p.rol === r).length < G[r]) { const p = khKisi(r, rnd(42, 58)); v.ekip.push(p); not.push(`Müdür ${ek(p.ad, "i")} işe aldı: ${KH_ROL[r].ad.toLocaleLowerCase("tr")}.`); } for (const p of v.ekip) if (p.moral < 45) p.maas = Math.max(p.maas, khAdil(p.rol, p.yet)); }
  v.deger = Math.round(khDeger(v, { kar }) * pay); // netServet yalnız senin payını sayar
  v.zarar = kar < 0 ? (v.zarar || 0) + 1 : 0;
  not.unshift(`${v.ad}: ciro ${kisaTL(ciro * S.fiyat)}, ${kar >= 0 ? "net kâr" : "zarar"} ${kisaTL(Math.abs(kar) * S.fiyat)}${v.ortak ? `, yarısı ortağın ${ek(v.ortak.ad, "in")}` : ""}. Memnuniyet ${v.mem}.`);
  if (!v.ay.sorumlu) S.karma -= 2; else if (v.ay.sorumlu === 2) S.karma += 1;
  if (kar > 0) rozetVer("kasa"); if (v.mem >= 85) rozetVer("memnun"); if (v.boy >= 3) rozetVer("saray");
});
giderKanca(() => (khSonuc && khSonuc.kar < 0 ? -khSonuc.kar : 0), "diger", "Kumarhanenin zararı");
gelirKanca((f) => { if (!khSonuc) return null; khSonuc.not.slice(1).forEach((n) => kayit(n, "para")); return { n: khSonuc.kar > 0 ? khSonuc.kar * f : 0, not: khSonuc.not[0] }; }, "Kumarhanen");
ROZETLER.push({ id: "kasa", ad: "Kasa sensin", acik: "Kendi kumarhanen yılı kârla kapatsın" }, { id: "memnun", ad: "Kaybeden bile teşekkür etti", acik: "Kumarhanende müşteri memnuniyeti 85 olsun" }, { id: "saray", ad: "Saray", acik: "Kumarhaneni en büyük boya çıkar" });

/* ---------- Dört gala gecesi ---------- */
const KH_GECE = [["Bahar açılışı", 0.95, "#7be08a"], ["Yaz gecesi", 1.15, "#ffb347"], ["Sonbahar turnuvası", 1, "#ff7a4f"], ["Yılbaşı gecesi", 1.35, "#ffe27a"]];
const khGece = (v) => { if (v.gece.yil !== S.yas) v.gece = { yil: S.yas, n: 0 }; return v.gece; };
