"use strict";
/* ÖMÜR — yayıncılık: ekipman, izleyici ve para hesabı, haftalık program, sponsorlar, espor takımları, yıl sonu.
   S.yayin = { ad, renk, yil, tak, ort, abone, nes, yor, bec:{oyun:0-100}, esya:{…0-3}, prog:[7 gün, saat], nis, mod:[kişi id ya da ad], kurgu, menajer, spon:[…], es, gecmis, an:[…], birik, gun } */

const YV_OYUN = {
  toz: { ad: "Toz Kasabası", tur: "Nişan", d: "Teneke haydutlara dokun, tavuğa dokunma", ilgi: 1.25 },
  dam: { ad: "Dam Kedisi", tur: "Koşu", d: "Dokun zıpla, havadayken yine dokun", ilgi: 1 },
  sahil: { ad: "Sahil 99", tur: "Yarış", d: "Sola ya da sağa basılı tut", ilgi: 1.1 },
  kule: { ad: "Kule Ustası", tur: "Yapı", d: "Kat hizaya gelince dokun", ilgi: 0.95 },
  sohbet: { ad: "Sadece sohbet", tur: "Sohbet", d: "Soruları cevapla, kendin ol", ilgi: 1.05 },
};
const YV_ESYA = {
  pc: { ad: "Bilgisayar", k: "Oyun akıcılığı", s: [["Evin eski bilgisayarı", 0], ["Toplama kasa", 32e3], ["Camlı oyuncu kasası", 88e3], ["Su soğutmalı canavar", 240e3]] },
  ekran: { ad: "Ekran", k: "Oyunda görüş", s: [["Tombul beyaz monitör", 0], ["24 inç monitör", 9e3], ["Çift ekran", 27e3], ["Kavisli geniş ekran", 72e3]] },
  mik: { ad: "Mikrofon", k: "Ses kalitesi", s: [["Kulaklığın mikrofonu", 0], ["Masa mikrofonu", 4e3], ["Kollu mikrofon", 14e3], ["Stüdyo mikrofonu", 46e3]] },
  kam: { ad: "Kamera", k: "Görüntü", s: [["Eski telefon", 0], ["Web kamerası", 5e3], ["Aynasız makine", 48e3], ["Sinema kamerası", 165e3]] },
  isik: { ad: "Işık", k: "Kamera ve hava", s: [["Masa lambası", 0], ["Halka ışık, led şerit", 3e3], ["Stüdyo paneli", 19e3], ["Petek duvar", 55e3]] },
  koltuk: { ad: "Koltuk", k: "Yorgunluğu azaltır", s: [["Mutfak sandalyesi", 0], ["Ofis koltuğu", 7e3], ["Oyuncu koltuğu", 24e3], ["Bel dostu koltuk", 68e3]] },
  dekor: { ad: "Duvar", k: "Hatırlanırlık", s: [["Okul takvimi", 0], ["Posterler", 1500], ["Neon tabela, raf", 12e3], ["Ses panelli stüdyo", 39e3]] },
};
const YV_PLAKET = [1e3, 1e4, 1e5, 5e5, 1e6], YV_AD_ORNEK = ["GeceLambası", "ÇaylıOyun", "PatikaTV", "Yastıkaltı", "KontrolBende", "SonBölüm", "Uykusuzoda", "EkranBaşı"], YV_GUN = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"], YV_GUNU = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"], YV_HAK = 5, YV_SURE_YIL = 52;
const YV_MARKA = [
  { id: "klavye", ad: "Tıkır Klavye", d: "Açılışta bir cümle", x: 34, nes: 0, min: 40 }, { id: "lokma", ad: "Lokma Kutusu", d: "Yayında yemek siparişi", x: 46, nes: -1, min: 90 }, { id: "buzul", ad: "Buzul Gazoz", d: "Masada şişe dursun", x: 58, nes: -1, min: 250 },
  { id: "kargo", ad: "Uçan Halı Kargo", d: "Ayda iki kutu açılışı", x: 64, nes: -2, min: 600 }, { id: "ekran", ad: "Mavi Kapı Bilgisayar", d: "Bütün ekipman onlardan", x: 95, nes: -1, min: 1800 }, { id: "banka", ad: "Cepte Banka", d: "Yayın köşesinde tabela", x: 130, nes: -3, min: 6000, yas: 18 },
];
/* espor: üç basamak; maaşlar yıllık ve bugünün parasıyla */
const YV_TAKIM = [
  { ad: "Turna Akademi", kisa: "TRN", r: "#4c8dff", guc: 34, maas: 210e3, sec: 40, d: "Altyapı takımı. Okul ve işle yürür.", yas: [13, 24], bec: 22 },
  { ad: "Poyraz Espor", kisa: "PYZ", r: "#1fd1c1", guc: 54, maas: 960e3, sec: 58, d: "Birinci ligde. Takım evi var.", yas: [16, 29], bec: 45 },
  { ad: "Kara Kedi", kisa: "KED", r: "#ff4f8b", guc: 74, maas: 2.9e6, sec: 74, d: "Son şampiyon. Herkes onları bekliyor.", yas: [16, 31], bec: 68 },
];
const YV_RAKIP = [["Demir Martı", "MRT", "#ff7a3c"], ["Lodos Beşlisi", "LDS", "#8a7bff"], ["Kızıl Elma Espor", "ELM", "#e23b3b"], ["Yedi Tepe", "YED", "#ffc72e"], ["Kuzey Işığı", "KUZ", "#54e08a"], ["Bozkır Kurtları", "BZK", "#c9a06a"]];
const YV_ESAD = ["Fırtına", "Kaplan", "Gölge", "Şimşek", "Pusu", "Ceviz", "Lodos", "Kıvılcım", "Tosbağa", "Ayaz", "Tilki", "Zıpkın"];
const YV_TURNUVA = [["Bahar Kupası", 12], ["Kış Finali", 30]]; // ödül: takım maaşının yüzdesi

const yvVar = () => S.yayin || null, yvGun = (v) => (v.gun && v.gun.y === S.yas ? v.gun : (v.gun = { y: S.yas, n: 0, es: 0, mola: 0 }));
const yvSaat = (v) => v.prog.reduce((a, b) => a + b, 0), yvKal = (v) => { const e = v.esya; return (e.pc * 1.2 + e.ekran * 0.8 + e.mik * 1.5 + e.kam * 1.1 + e.isik * 0.8 + e.dekor * 0.9 + e.koltuk * 0.3) / 6.6 / 3 * 100; };
const yvBecN = (v, o) => (v.bec[o] || 0), yvBecE = (v) => Math.max(...Object.keys(YV_OYUN).map((o) => yvBecN(v, o)));
const yvDil = (n) => (n >= 1e6 ? NF1.format(n / 1e6) + " mn" : n >= 1e4 ? NF.format(Math.round(n / 1e3)) + " bin" : NF.format(Math.round(n)));
const yvIzin = () => S.yas < 18;

function yvKurEngel() { return S.yas < 13 ? "13 yaşında açılır" : S.hapis ? "Cezaevindesin" : null; }
function yvKur(ad, renk, nis) {
  S.yayin = { ad, renk, yil: S.yas, tak: Math.round(Math.min(4e4, S.takipci * 0.05)), ort: 3 + Math.min(900, S.takipci * 0.0012), abone: 0, nes: 60, yor: 12, bec: { toz: 8, dam: 8, sahil: 8, kule: 8, sohbet: Math.round(10 + S.st.mutluluk / 10) }, esya: { pc: 0, ekran: 0, mik: 0, kam: 0, isik: 0, koltuk: 0, dekor: 0 }, prog: [0, 2, 0, 2, 0, 4, 0], nis, mod: [], kurgu: 0, menajer: 0, spon: [], es: null, gecmis: [], an: [], birik: S.yvBirik || 0, kes: 0 }; S.yvBirik = 0;
  kayit(`${S.dogum + S.yas}: "${ad}" kanalını açtın.`, "olay"); rozetVer("yayinda"); return S.yayin;
}
/* Eşyaya harcama: 18 yaşından küçükken önce ailede biriken yayın parası harcanır */
const yvButce = (v) => S.para + (yvIzin() ? v.birik || 0 : 0);
function yvOde(v, n) { if (yvIzin() && v.birik) { const a = Math.min(v.birik, n); v.birik -= a; n -= a; } if (n) para(-n); }
function yvKazan(v, n) { n = Math.round(n); if (yvIzin()) v.birik = (v.birik || 0) + n; else para(n); return n; }

/* Bir yılın hesabı: hiçbir şeyi değiştirmez */
function yvHesap(v) {
  const h = yvSaat(v), kal = yvKal(v), bec = yvBecN(v, v.nis), gunS = v.prog.filter((x) => x).length;
  const duz = h < 1 ? 0 : Math.max(0, 100 - Math.abs(Math.min(h, 24) - 20) * 4 - Math.max(0, h - 30) * 3 - (gunS < 3 ? 14 : 0)); // düzenli program
  const F = [["Yayın düzeni", Math.round(duz), 0.26], ["Oyun becerin", Math.round(bec), 0.24], ["Ses ve görüntü", Math.round(kal), 0.22], ["Topluluğun havası", v.nes, 0.28]];
  let puan = F.reduce((a, x) => a + x[1] * x[2], 0) + (v.kurgu ? 5 : 0) - Math.max(0, v.yor - 60) * 0.3;
  puan = kis(puan); const O = v.ort, H = h * YV_SURE_YIL, f = O > 2000 ? Math.pow(2000 / O, 0.18) : 1; // kalabalık büyüdükçe izleyici başına gelir azalır
  const abone = Math.round(O * (0.35 + v.nes / 90) * Math.min(1, h / 10)), gAb = abone * 34 * 12 * f, gRek = v.kes > 0 ? 0 : O * H * 0.26 * f, gBag = O * H * (0.12 + v.nes / 280) * f, spN = v.spon.length, gSp = v.kes > 0 ? 0 : v.spon.reduce((a, s) => a + yvSponT(v, s), 0);
  const br = gAb + gRek + gBag + gSp, gid = (h ? 9e3 : 0) + (v.kurgu ? 260e3 : 0) + (v.menajer ? br * 0.1 : 0), ver = br * 0.15;
  const mas = v.es ? YV_TAKIM[v.es.t].maas * (v.es.kap ? 1.35 : 1) : 0, yor = Math.round((h - 16) * 1.1 - v.esya.koltuk * 5 + (S.is && !S.is.yarim ? 9 : 0) + (S.okul && S.okul.tur === "lise" ? 5 : 0) + (v.es ? 9 : 0));
  return { h, F, puan, abone, gAb, gRek, gBag, gSp, br, gid, ver, net: br - gid - ver, mas, yor, kal };
}
const yvSponT = (v, s) => { const M = YV_MARKA.find((m) => m.id === s.id); return M ? Math.round(v.ort * M.x * 12 * (v.menajer ? 1.35 : 1) * (0.7 + v.nes / 200)) : 0; };
/* yıllık büyüme katsayısı: puana ve şansa bağlı, yukarı çıktıkça zorlaşır */
function yvBuyu(v, puan, z = Math.random()) { const tav = 230 * Math.pow(1.06, puan), d = Math.max(-0.6, Math.min(1, 1 - Math.log(Math.max(1, v.ort)) / Math.log(tav))); const g = puan < 28 ? 0.72 + puan / 140 : 1 + (puan / 100) * 1.75 * Math.max(0, d) + Math.min(0, d) * 0.8; return Math.max(0.35, g * (0.82 + z * 0.36)); }

/* ---------- Yıl sonu ---------- */
let yvSonuc = null;
ONCE_KANCA.push(() => {
  if (S.yvBirik && S.yas >= 18) { const n = S.yvBirik; S.yvBirik = 0; para(n); kayit(`18 yaşına bastın: eski yayınlarından biriken ${tl(n)} artık senin.`, "iyi"); }
  yvSonuc = null; const v = yvVar(); if (!v || S.olu) return; const N = []; if (v.canli) yvYarim(v);
  if (S.hapis) { v.ort = Math.max(2, v.ort * 0.55); v.tak = Math.round(v.tak * 0.92); v.nes = kis(v.nes - 8); v.es = null; yvSonuc = { n: 0, not: [`Kanalın bir yıl karanlık kaldı.`] }; return; }
  const H = yvHesap(v), eski = v.ort; let br = H.net;
  if (H.h) { v.ort = Math.max(2, v.ort * yvBuyu(v, H.puan) + H.puan / 22); v.tak = Math.round(v.tak + v.ort * (4 + H.puan / 9)); v.abone = H.abone; const b = Math.min(100, yvBecN(v, v.nis) + Math.max(0, (100 - yvBecN(v, v.nis)) * Math.min(1, H.h / 24) * 0.13)); v.bec[v.nis] = Math.round(b); takipciEkle(v.tak * 0.04 * (H.puan / 100)); }
  else { v.ort = Math.max(2, v.ort * 0.62); v.abone = Math.round(v.abone * 0.5); br = -(v.kurgu ? 260e3 : 0) + H.gSp * 0.85; }
  v.yor = Math.round(kis(v.yor * 0.8 + H.yor)); v.nes = kis(v.nes + Math.round((56 - v.nes) * 0.1) + (H.h >= 8 ? 2 : -3) + v.spon.reduce((a, s) => a + (YV_MARKA.find((m) => m.id === s.id) || { nes: 0 }).nes, 0) + Math.min(3, v.mod.length));
  if (v.yor >= 80) { st("saglik", -4); st("mutluluk", -5); v.ort *= 0.86; N.push(`Yayın temposu seni tüketti: bel ağrısı, uykusuzluk, isteksizlik. Biraz ara vermelisin.`); if (S.ruh) S.ruh.stres = kis((S.ruh.stres || 0) + 8); }
  if (S.okul && S.okul.tur === "lise" && H.h > 20 && S.okul.notu != null) { S.okul.notu = kis(S.okul.notu - rnd(3, 8)); N.push("Uzun yayınlar derslerine yansıdı, notların düştü."); }
  for (const s of [...v.spon]) if (--s.yil <= 0) { v.spon.splice(v.spon.indexOf(s), 1); N.push(`${(YV_MARKA.find((m) => m.id === s.id) || {}).ad} ile sözleşmen bitti.`); }
  v.mod = v.mod.filter((q) => typeof q === "string" || (kisi(q) && !kisi(q).olu));
  let mas = 0; if (v.es) mas = yvEsYil(v, N, H);
  if (!v.es || S.yas > 24) v.bec.toz = Math.max(5, Math.round(v.bec.toz * (S.yas > 30 ? 0.97 : 1)));
  if (v.kes > 0) v.kes--;
  const top = Math.round(br + mas * 0.85); v.gecmis.push({ y: S.dogum + S.yas, ort: Math.round(v.ort), tak: v.tak, net: top }); if (v.gecmis.length > 12) v.gecmis.shift();
  yvPlaket(v, N); if (v.ort >= 1e3) rozetVer("bin-kisi"); if (v.ort >= 2e4) rozetVer("dev-yayin"); if (v.gecmis.length >= 10) rozetVer("on-yil-yayin");
  if (H.h) N.unshift(`${v.ad} kanalını ortalama ${yvDil(v.ort)} kişi izledi${v.ort > eski * 1.25 ? ", geçen yıldan çok daha kalabalık" : v.ort < eski * 0.85 ? ", geçen yıldan daha az" : ""}.`);
  else N.unshift(`${v.ad} kanalında bu yıl düzenli yayın yoktu, izleyici azaldı.`);
  if (yvIzin() && top > 0) { const n = Math.round(fx(top)); v.birik = (v.birik || 0) + n; N.push(`Yayından kalan ${tl(n)}, 18 yaşına kadar ailenin açtığı hesapta birikiyor.`); yvSonuc = { n: 0, not: N }; }
  else yvSonuc = { n: top, not: N };
  if (S.yas >= 18 && v.birik) { const n = v.birik; v.birik = 0; para(n); N.push(`18 yaşına bastın: yayından biriken ${tl(n)} artık senin.`); }
});
giderKanca(() => (yvSonuc && yvSonuc.n < 0 ? -yvSonuc.n : 0), "diger", "Yayın masrafı");
gelirKanca((f) => { if (!yvSonuc) return null; yvSonuc.not.slice(1).forEach((n) => kayit(n, "olay")); return { n: yvSonuc.n > 0 ? yvSonuc.n * f : 0, not: yvSonuc.not[0] }; }, "Yayın geliri");
function yvPlaket(v, N) { v.plk = v.plk || 0; while (v.plk < YV_PLAKET.length && v.tak >= YV_PLAKET[v.plk]) { const n = YV_PLAKET[v.plk++]; if (N) N.push(`${yvDil(n)} takipçi plaketi kapına geldi. Duvarda yeri hazır.`); if (n === 1e5) rozetVer("yuz-bin-kanal"); if (n === 1e6) rozetVer("milyon-kanal"); } }

/* ---------- Espor ---------- */
const yvReflex = () => (S.yas <= 19 ? 92 : S.yas <= 24 ? 100 : S.yas <= 28 ? 90 : S.yas <= 32 ? 72 : 52);
const yvEsGuc = (v, t) => Math.round(t.guc * 0.62 + (yvBecN(v, "toz") * yvReflex() / 100) * 0.38 + (v.es && v.es.uyum ? (v.es.uyum - 50) * 0.12 : 0));
function yvEsEngel(v, i) { const t = YV_TAKIM[i], y = v.es ? v.es.t : -1; if (y === i) return "Takımın"; if (i > 0 && y < i - 1) return "Önce bir alt takımda oyna"; if (S.yas < t.yas[0]) return `${t.yas[0]} yaşında`; if (S.yas > t.yas[1]) return `En çok ${t.yas[1]} yaş`; if (yvBecN(v, "toz") < t.bec) return `Nişan becerin en az ${t.bec} olmalı`; if (S.bu["yvs" + i]) return "Bu yıl denedin"; if (S.hapis) return "Cezaevindesin"; return null; }
function yvEsGir(v, i) { const t = YV_TAKIM[i]; v.es = { t: i, yil: 0, uyum: 52, kap: 0, kupa: (v.es && v.es.kupa) || v.kupa || [], ark: [], son: null }; v.kupa = null; while (v.es.ark.length < 4) { const a = sec(YV_ESAD); if (!v.es.ark.some((x) => x.ad === a)) v.es.ark.push({ ad: a, guc: kis(t.guc + rnd(-8, 8)) }); } kayit(`${t.ad} forması giydin. Espor hayatın başladı.`, "iyi"); rozetVer("espor"); if (i === 2) rozetVer("kara-kedi"); }
function yvEsAyril(v, neden) { if (!v.es) return; v.kupa = v.es.kupa; kayit(neden || `${YV_TAKIM[v.es.t].ad} ile yollarını ayırdın.`, "olay"); v.es = null; }
function yvEsYil(v, N, H) {
  const e = v.es, t = YV_TAKIM[e.t], mas = Math.round(H.mas); e.yil++; e.uyum = kis(e.uyum + rnd(-4, 9)); v.bec.toz = Math.min(100, Math.round(v.bec.toz + (100 - v.bec.toz) * 0.09 * yvReflex() / 100));
  const oyn = v.gun && v.gun.y === S.yas - 1 ? v.gun.es : 0; // oynamadığın turnuvayı takım sensiz oynar
  for (let i = oyn; i < 2; i++) if (Math.random() < Math.max(0.02, (yvEsGuc(v, t) - 50) / 90)) yvKupa(v, i, N);
  if (e.yil >= 3 && !e.kap && e.uyum >= 66 && sans(0.5)) { e.kap = 1; N.push(`${t.ad} kaptanlığı sana verdi.`); rozetVer("espor-kaptan"); }
  if (S.yas > t.yas[1]) yvEsAyril(v, `Reflekslerin eskisi gibi değil. ${t.ad} formanı çerçeveletip hediye etti.`); else if (yvBecN(v, "toz") < t.bec - 12) yvEsAyril(v, `${t.ad} kadroyu gençleştirdi, sözleşmen yenilenmedi.`);
  return mas;
}
function yvKupa(v, i, N) { const T = YV_TURNUVA[i], t = YV_TAKIM[v.es.t], od = Math.round(t.maas * T[1] / 100); v.es.kupa.push({ y: S.dogum + S.yas, ad: T[0], t: t.kisa }); v.tak = Math.round(v.tak * 1.06 + 400); v.ort = v.ort * 1.08 + 6; st("mutluluk", 6); if (N) N.push(`${t.ad}, ${T[0]} şampiyonu. Payına ${tl(fx(od))} düştü.`); yvKazan(v, fx(od)); rozetVer("espor-kupa"); return od; }

ROZETLER.push({ id: "yayinda", ad: "Yayındayız", acik: "Kendi yayın kanalını aç" }, { id: "bin-kisi", ad: "Stadyum tribünü", acik: "Ortalama bin izleyiciye ulaş" }, { id: "dev-yayin", ad: "Şehir ekranda", acik: "Ortalama yirmi bin izleyiciye ulaş" }, { id: "yuz-bin-kanal", ad: "Gümüş plaket", acik: "Kanalında yüz bin takipçi" }, { id: "milyon-kanal", ad: "Pembe plaket", acik: "Kanalında bir milyon takipçi" }, { id: "on-yil-yayin", ad: "Hâlâ yayında", acik: "On yıl yayın yap" }, { id: "espor", ad: "Forma numarası", acik: "Bir espor takımına gir" }, { id: "espor-kaptan", ad: "Pazubant", acik: "Espor takımında kaptan ol" }, { id: "espor-kupa", ad: "Konfeti", acik: "Bir espor kupası kazan" }, { id: "kara-kedi", ad: "Uğurlu kedi", acik: "Kara Kedi takımına gir" });
