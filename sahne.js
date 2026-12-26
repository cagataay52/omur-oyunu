"use strict";
/* Sahne: ana ekrandaki fotoğraf. Yerlerin resimleri (sahne/*.webp) hazır gelir; telefonda yalnız o yılki insanlar
   bir kez, ekran dışında, aynı kamera ve ışıkla çizilip resmin üstüne konur. Sonuç düz bir resimdir: ana ekranda
   sürekli çalışan 3B yoktur. Her yılın fotoğrafı saklanır, Geçmiş yıllar sayfasında gösterilir. */

/* k: kameranın baktığı nokta (x, y, z), en, dönüş, eğim ; i: ışık yönü, güneş, ortam, arka ışık, pozlama ; r, l: lambalar ;
   t: başlığın arkasındaki renk ; g: insanların arkasındaki boş zemin ; o: oturma yerleri ; on: insanların önünde kalan parça */
const SN_YER = {
  "arac": {t:"#7e7c73",k:[-79,9.5,-24,44,-0.66,0.07],i:[[-0.5,0.8,0.45],[3.5,3.2,2.75],[1.4,1.52,1.75],[0.9,1.1,1.4,0.7],0.4],r:[1.7,1.5,1.25],l:[[-165,25,-86.68,44],[80,25,-86.68,44],[-242,25,-86.68,44],[160,25,-86.68,44]],g:60},
  "atolye": {t:"#755743",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:8},
  "cocuk": {t:"#d4c49a",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:10},
  "gece": {t:"#354890",k:[0,10.4,-8,21,0,-0.05],i:[[-0.5,0.6,0.8],[2.9,2.5,2.55],[1.15,1.1,1.5],[1.2,0.8,2.1,1.5],0.42],r:[0,0,0],l:[],g:8},
  "genc": {t:"#a7b3af",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:10},
  "genc-gece": {t:"#88877b",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[1.55,1.25,0.98],[0.86,0.76,0.74],[0.9,0.8,1,0.5],0.52],r:[1.3,0.9,0.52],l:[[8,12,-17,12],[0,21,-2,24],[12,19,6,14]],g:10},
  "hastane": {t:"#b0b9b9",k:[1,8.4,-4,18.5,0,0.03],i:[[-0.25,0.95,0.75],[2,2.05,2.1],[2.15,2.25,2.35],[0.8,1,1.2,0.4],0.4],r:[0,0,0],l:[],g:11},
  "hucre": {t:"#999a91",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.45,0.7,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:6},
  "kafe": {t:"#9c8974",k:[0,7.8,0,19.5,0,0.05],i:[[-0.5,0.6,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0.7,0.5,0.32],l:[[0,18,0,13],[-16,18,-14,14],[20,18,-6,14],[-24,16,14,12]],g:20,o:[[-6.1,0,1.5708,4.5],[6.1,0,-1.5708,4.5]],on:1},
  "kampus": {t:"#6d8d9d",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.55,0.65,0.7],[3.5,3.2,2.75],[1.35,1.5,1.75],[0.9,1.1,1.4,0.7],0.4],r:[0,0,0],l:[],g:60,o:[[2.6,-15.5,-0.12,4.4],[7.5,-16.1,-0.12,4.4]]},
  "kogus": {t:"#bfb49c",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:14},
  "mezar": {t:"#6f8463",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.6,0.5,0.7],[3.3,2.15,1.25],[1,0.95,1.1],[1.5,0.9,0.6,1],0.42],r:[1.2,0.8,0.45],l:[[-10,24,-6,26],[10,24,-6,26],[0,22,-20,24],[0,20,6,18]],g:60},
  "mutfak": {t:"#a7a59f",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:8},
  "ofis": {t:"#b9b3a8",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:8},
  "park-guz": {t:"#afb4ad",k:[37,8.4,102,18.5,0.1,0.03],i:[[-0.467,0.75,0.851],[3.5,3.2,2.75],[1.4,1.52,1.75],[0.9,1.1,1.4,0.7],0.4],r:[1.7,1.5,1.25],l:[[80,25,-86.68,44],[160,25,-86.68,44],[-165,25,-86.68,44],[244,25,-86.68,44]],g:60},
  "park-ilkbahar": {t:"#aeada6",k:[37,8.4,102,18.5,0.1,0.03],i:[[-0.467,0.75,0.851],[3.5,3.2,2.75],[1.4,1.52,1.75],[0.9,1.1,1.4,0.7],0.4],r:[1.7,1.5,1.25],l:[[80,25,-86.68,44],[160,25,-86.68,44],[-165,25,-86.68,44],[244,25,-86.68,44]],g:60},
  "park-kis": {t:"#afb4b6",k:[37,8.4,102,18.5,0.1,0.03],i:[[-0.467,0.75,0.851],[2.9,2.75,2.6],[1.55,1.7,1.95],[0.8,1,1.4,0.6],0.4],r:[1.7,1.45,1.15],l:[[80,25,-86.68,44],[160,25,-86.68,44],[-165,25,-86.68,44],[244,25,-86.68,44]],g:60},
  "park-yaz": {t:"#adaca6",k:[37,8.4,102,18.5,0.1,0.03],i:[[-0.467,0.75,0.851],[3.5,3.2,2.75],[1.4,1.52,1.75],[0.9,1.1,1.4,0.7],0.4],r:[1.7,1.5,1.25],l:[[80,25,-86.68,44],[160,25,-86.68,44],[-165,25,-86.68,44],[244,25,-86.68,44]],g:60},
  "saha": {t:"#d4d5d1",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.55,0.65,0.7],[3.5,3.2,2.75],[1.35,1.5,1.75],[0.9,1.1,1.4,0.7],0.4],r:[0,0,0],l:[],g:60},
  "sahil": {t:"#e39d8e",k:[0,8.2,-4,18.5,0,0.03],i:[[-0.6,0.5,0.75],[3.3,2.15,1.25],[1,0.95,1.1],[1.5,0.9,0.6,1],0.42],r:[1.2,0.8,0.45],l:[[25,28,2,24],[0,18,-6,6]],g:60},
  "salon1": {t:"#d0c4ab",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:10,o:[[-2.1,-17.9,0,4.3],[3.5,-17.9,0,4.3]]},
  "salon1-gece": {t:"#bea07a",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[1.55,1.25,0.98],[0.86,0.76,0.74],[0.9,0.8,1,0.5],0.52],r:[1.3,0.9,0.52],l:[[-11.5,13.6,-19,15],[0,21,-2,24],[10,19,6,14]],g:10,o:[[-2.1,-17.9,0,4.3],[3.5,-17.9,0,4.3]]},
  "salon2": {t:"#d2c8b4",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:10,o:[[-1.6,-17.6,0,4.3],[4,-17.6,0,4.3]]},
  "salon2-gece": {t:"#bea27f",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[1.55,1.25,0.98],[0.86,0.76,0.74],[0.9,0.8,1,0.5],0.52],r:[1.3,0.9,0.52],l:[[-9.2,13.6,-19.5,15],[0,21,-2,24],[12,19,6,14]],g:10,o:[[-1.6,-17.6,0,4.3],[4,-17.6,0,4.3]]},
  "salon3": {t:"#b5b2a6",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:10,o:[[-0.6,-19.4,0,4.3],[5,-19.4,0,4.3]]},
  "salon3-gece": {t:"#897865",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[1.55,1.25,0.98],[0.86,0.76,0.74],[0.9,0.8,1,0.5],0.52],r:[1.3,0.9,0.52],l:[[2,24,-13,28],[-18,5,-24,14],[8,22,4,20]],g:10,o:[[-0.6,-19.4,0,4.3],[5,-19.4,0,4.3]]},
  "sinif": {t:"#bebaa7",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.7,0.55,0.7],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:9},
  "sirket": {t:"#a8a197",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.5,0.55,0.8],[2.75,2.55,2.3],[1.5,1.5,1.55],[1,1.1,1.25,0.5],0.42],r:[0,0,0],l:[],g:7},
  "sokak": {t:"#322b25",k:[-84,8.4,-43,18.5,-0.62,0.03],i:[[-0.5,0.8,0.45],[3.5,3.2,2.75],[1.4,1.52,1.75],[0.9,1.1,1.4,0.7],0.4],r:[1.7,1.5,1.25],l:[[-165,25,-86.68,44],[80,25,-86.68,44],[-242,25,-86.68,44],[160,25,-86.68,44]],g:60},
  "sokak-gece": {t:"#3a2e23",k:[-84,8.4,-43,18.5,-0.62,0.03],i:[[-0.4,0.9,0.5],[0.62,0.72,1.02],[0.5,0.52,0.7],[0.7,0.9,1.5,0.7],0.54],r:[3.7,2.5,1.38],l:[[-20,46,-29.5,34],[-145,26,-57,13],[-100,46,30,34],[-165,25,-86.68,44]],g:60},
  "studyo": {t:"#8e1c26",k:[0,8.4,-8,18.5,0,0.03],i:[[-0.4,0.8,0.75],[2.1,1.75,1.35],[1.05,0.92,0.82],[1.2,0.9,0.7,0.7],0.46],r:[1.1,0.78,0.45],l:[[-10,24,-6,26],[10,24,-6,26],[0,22,-20,24],[0,20,6,18]],g:12},
};
const SN_SURUM = 3, SN_W = 780, SN_H = 1100, SN_YATAY = 0.62;
const snYol = (yer, on) => `sahne/${yer}${on ? "-on" : ""}.webp`;

/* ================= kamera ================= */
/* o: { h:[x,y,z], en, don, eg } → göz, hedef, görüş açısı ve nokta → resim (0..390, 0..550) */
function snKam(o) {
  const oran = SN_W / SN_H, yt = o.yt || SN_YATAY, uz = o.en / 2 / Math.tan(yt / 2), aci = 2 * Math.atan(Math.tan(yt / 2) / oran), [x, y, z] = o.h, goz = [x + Math.sin(o.don) * Math.cos(o.eg) * uz, y + Math.sin(o.eg) * uz, z + Math.cos(o.don) * Math.cos(o.eg) * uz];
  const v = b3Carp(b3Pers(aci, oran, 1, 1000), b3Bak(goz, o.h)), nok = (p) => { const q = [0, 1, 3].map((r) => v[r] * p[0] + v[4 + r] * p[1] + v[8 + r] * p[2] + v[12 + r]); return [q[0] / q[2], q[1] / q[2]]; };
  return { goz, hedef: o.h, aci, oran, uz, don: o.don, nok };
}
/* kutunun ekrandaki dikdörtgeni, -1..1 */
function snKutu(K, a, b, pay) { let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) { const [u, v] = K.nok([x, y, z]); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } const s = (v) => Math.max(-1, Math.min(1, v)); return [s(x0 - pay), s(y0 - pay), s(x1 + pay), s(y1 + pay)]; }

/* ================= çekim ================= */
const snResim = new Map();
async function snBit(yol) { const r = await fetch(yol); if (!r.ok) throw new Error("sahne resmi yüklenemedi"); const b = await r.blob(); if (window.createImageBitmap) return createImageBitmap(b); return new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ret; i.src = URL.createObjectURL(b); }); }
const snYukle = (yol) => { if (!snResim.has(yol)) { const p = snBit(yol); p.catch(() => snResim.delete(yol)); snResim.set(yol, p); if (snResim.size > (b3Kad.n > 1 ? 2 : 3)) { const k = snResim.keys().next().value, e = snResim.get(k); snResim.delete(k); e.then((i) => { if (i.close) i.close(); }).catch(() => {}); } } return snResim.get(yol); };
/* bir kişinin gövdesi: tarif, giysi, duruş, bakış, yüz */
async function snKisi(M, q, KM, sag) {
  const t = b3Tarif(JSON.parse(JSON.stringify(q.gor)), q.yas, q.cins, { mutluluk: 60, ...(q.av || {}) }), ay = b3Ay(); if (q.mont) snMont(t, q.yas, q.gor.giy); t.mimik = 1; if (q.net && b3Kad.n < 2) t.kg = 0.5; else t.kc = 0.5; if (t.kisa && t.kisa.kiv) t.kisa.boy *= 0.95;
  const K = await b3Kur(M, t); try {
    const kem = b3Durus(K.isk, 0, {}), ol = K.olcu, G = [{ parca: K.parca, kemik: kem }]; b3SZemin(M, K); if (!(await M.derlendi()) || !(await M.kapanmaS(G, G, [0, ol.alt + ol.boy / 2, 0], ol.boy * 0.56, ay.n > 1 ? 24 : 32, 0.03, sag))) throw b3KayipHata();
    for (const x of K.parca) if (x.tur === "tuy") x.kat = Math.max(5, Math.round(x.kat * 0.62)); const z = K.parca.find((x) => x.tur === "zemin"); z.yumusak = 0;
    const k = { id: q.id, no: q.no || 0, x: q.x, z: q.z, y: 0, a: q.a, s: q.boy ? q.boy / 10 / ol.boy : 1, poz: q.poz || "ayakta", pa: q.pa || {}, faz: 0, P: null, P0: null, pt: 1, ps: 0.4, yol: null, d: [0, 0, 0, 0, 0], dH: [0, 0.12, 0, 0, 0], bY: 0, bP: 0, gY: 0, gP: 0, bak: q.bak || KM.goz, konus: 0, kirp: 1e9, kirpma: 0, golge: z, K, o: b3DOlcu(K), yas: q.yas };
    if (q.otur) { const w = Math.max(-0.4, Math.min(2.2, 4.5 - k.o.l1 * k.s)); k.x += Math.sin(k.a) * w; k.z += Math.cos(k.a) * w; }
    k.boy = ol.boy * k.s; b3MYuz(k, q.yuz || "normal"); return k;
  } catch (e) { K.sil(); throw e; }
}
const snDur = (k) => { b3DGun(k, 0.001); k.P0 = null; k.pt = 1; for (let i = 0; i < 3; i++) b3DGun(k, 2.4); };
/* ImageData → çizilebilir tuval */
/* geçici resmi çizer, belleğini beklemeden bırakır (telefonda tuvaller birikince sayfa kapanıyor) */
const snBas = (x, D, ...r) => { const c = snTuval(D); x.drawImage(c, ...r); c.width = c.height = 0; };
const snTuval = (D) => { const c = document.createElement("canvas"); c.width = D.width; c.height = D.height; c.getContext("2d").putImageData(D, 0, 0); return c; };
/* zemine düşen gölge: gövde ışık yönünde yere yatırılıp siyah çizilir */
const snYatir = (kem, L) => { const O = new Float32Array(kem.length), a = L[0] / L[1], b = L[2] / L[1]; for (let i = 0; i < kem.length; i += 12) for (let e = 0; e < 4; e++) { const y = kem[i + 4 + e]; O[i + e] = kem[i + e] - a * y; O[i + 8 + e] = kem[i + 8 + e] - b * y; O[i + 4 + e] = e === 3 ? 0.03 : 0; } return O; };
/* P: { yer, K: [kişiler], yakin: yakın plan (kişi büyük, arka plan bulanık), kes: resmin bir bölümü } → { u: resim, b: { kişi: [x, y] } } */
async function snCek(P) {
  const M = b3SMotor(); if (!M) throw b3KayipHata(); const sag = () => M === b3S.M && !M.gl.isContextLost(), Y = SN_YER[P.yer], [ax, ay_, az, en, don, eg] = Y.k, kes = P.kes || [-1, -1, 1, 1], W = SN_W, H = SN_H, L = b3Bir(Y.i[0]); let KM = snKam({ h: [ax, ay_, az], en, don, eg });
  const zem = await snYukle(snYol(P.yer)), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingQuality = "high";
  const kx = (u) => ((u - kes[0]) / (kes[2] - kes[0])) * W, ky = (v) => (1 - (v - kes[1]) / (kes[3] - kes[1])) * H, bas = {};
  const kesit = (im, k) => { const s = [((k[0] + 1) / 2) * im.width, ((1 - k[3]) / 2) * im.height, ((k[2] - k[0]) / 2) * im.width, ((k[3] - k[1]) / 2) * im.height]; return s; };
  if (P.yakin) { /* derinlik: arka plan küçültülüp büyütülerek yumuşatılır */ const k = P.yakin.fon || [-0.62, -0.18, 0.42, 0.86], a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = 78; a.height = 110; b.width = 260; b.height = 367; for (const q of [a, b]) q.getContext("2d").imageSmoothingQuality = "high"; const o = document.createElement("canvas"); o.width = 234; o.height = 330; const ox = o.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(zem, ...kesit(zem, k), 0, 0, 234, 330); a.getContext("2d").drawImage(o, 0, 0, 78, 110); b.getContext("2d").drawImage(a, 0, 0, 260, 367); x.drawImage(b, 0, 0, W, H); x.globalAlpha = 0.35; x.drawImage(o, 0, 0, W, H); x.globalAlpha = 1; for (const q of [a, b, o]) q.width = q.height = 0; }
  else x.drawImage(zem, ...kesit(zem, kes), 0, 0, W, H);
  /* araba (Varlıklar sayfası): gölgesi, sonra kendisi; çizilince ekran kartından silinir */
  const arabaCiz = async (e) => { M.mekan(); const fo = await oto3Hazir(e.id, e.set, M.ayar.gol < 1024 ? 512 : 1024); if (!sag()) throw b3KayipHata(); const y = b3EYap(); if (fo) oto3Araba(y, fo); else mhAraba(y, e.id, e.renk); const p = b3EParca(M, y), B = maBoy(e.id), mat = b3EMat(e.x, e.z, e.a, 0), c1 = Math.cos(e.a), s1 = Math.sin(e.a), C = [[-10, -B / 2 - 1], [10, -B / 2 - 1], [-10, B / 2 + 1], [10, B / 2 + 1]].map(([u, v]) => [e.x + c1 * u + s1 * v, e.z - s1 * u + c1 * v]), xs = C.map((v) => v[0]), zs = C.map((v) => v[1]), a = [Math.min(...xs), -0.1, Math.min(...zs)], b = [Math.max(...xs), 17, Math.max(...zs)], gx = (L[0] / L[1]) * 17, gz = (L[2] / L[1]) * 17;
    try { if (!(await M.derlendi())) throw b3KayipHata(); const sahne = { goz: KM.goz, hedef: KM.hedef, aci: KM.aci, oran: KM.oran, yakin: Math.max(1.2, KM.uz * 0.25), uzak: KM.uz * 2 + 60, isik: L, merkez: [e.x, 7, e.z], gen: 28, sapma: 1.1, ir: Y.i[1], ton: Y.i[2], ark: Y.i[3], poz: Y.i[4], lamba: Y.l, lambaR: Y.r }, W2 = (r, k) => [Math.max(16, Math.min(1408, Math.ceil((kx(r[2]) - kx(r[0])) / k))), Math.max(16, Math.min(1408, Math.ceil((ky(r[1]) - ky(r[3])) / k)))];
      const g = snKutu(KM, [a[0] - Math.max(gx, 0), 0, a[2] - Math.max(gz, 0)], [b[0] - Math.min(gx, 0), 0.1, b[2] - Math.min(gz, 0)], 0.02), G = await M.resim({ ...sahne, grup: [{ parca: p.filter((v) => !v.golsuz && !v.saydam), mat: snYatir(mat, L), d: [0, 0] }], kes: g }, ...W2(g, 4)); if (!G) throw b3KayipHata(); for (let i = 0; i < G.data.length; i += 4) { G.data[i] = 20; G.data[i + 1] = 17; G.data[i + 2] = 16; } x.globalAlpha = 0.5; snBas(x, G, kx(g[0]), ky(g[3]), kx(g[2]) - kx(g[0]), ky(g[1]) - ky(g[3])); x.globalAlpha = 1;
      const r = snKutu(KM, a, b, 0.012), D = await M.resim({ ...sahne, grup: [{ parca: p, mat, d: [0, 0] }], kes: r }, ...W2(r, 1)); if (!D) throw b3KayipHata(); snBas(x, D, kx(r[0]), ky(r[3]), kx(r[2]) - kx(r[0]), ky(r[1]) - ky(r[3])); const n = KM.nok([e.x, 15.5, e.z]); bas.araba = [Math.round((kx(n[0]) / W) * 390), Math.round((ky(n[1]) / H) * 550), Math.round((ky(n[1]) / H) * 550)]; } finally { if (sag()) { p.forEach((v) => M.silAg(v.ag)); oto3Birak(M, fo || 1); } } };
  /* uzaktaki önce: her an ekran kartında tek kişi (bebek kucaktaysa iki) durur */
  const S1 = P.K.slice().sort((a, b) => (a.uz || 0) - (b.uz || 0)); let T = null;
  if (P.araba) await arabaCiz(P.araba);
  for (const q of S1) {
    const L1 = []; try {
      const k = await snKisi(M, q, KM, sag); L1.push(k); if (P.yakin) { /* yüz üstte, omuzlar altta */ KM = snKam({ h: [k.x, k.boy - 0.462 * P.yakin.en, k.z], en: P.yakin.en, don, eg: 0.02, yt: SN_YATAY * 0.52 /* portre merceği: yakından geniş açı burnu büyütüp yüzü eziyordu */ }); k.bak = KM.goz; } if (q.bebek) { const b = await snKisi(M, { ...q.bebek, x: q.x, z: q.z, a: q.a }, KM, sag); L1.push(b); snDur(k); ev3Kucakta(k, b); } snDur(k); if (L1[1]) { snDur(L1[1]); snDur(k); } if (!sag()) throw b3KayipHata();
      const GR = L1.map((y) => ({ parca: y.K.parca, kemik: y.kem, d: y.d })), sahne = { grup: GR, goz: KM.goz, hedef: KM.hedef, aci: KM.aci, oran: KM.oran, yakin: Math.max(1.2, KM.uz * 0.25), uzak: KM.uz * 2 + 60, isik: L, merkez: [k.x, 6, k.z], gen: 14, sapma: 1.1, ir: Y.i[1], ton: Y.i[2], ark: Y.i[3], poz: Y.i[4], lamba: Y.l, lambaR: Y.r };
      for (const y of L1) { const p = b3MKemik(y, "head", [0, y.o.goz, y.o.yuz]), t2 = KM.nok([p[0], p[1] + y.s * 2.1, p[2]]), n = KM.nok(p); bas[y.id] = [Math.round((kx(n[0]) / W) * 390), Math.round((ky(n[1]) / H) * 550), Math.round((ky(t2[1]) / H) * 550)]; }
      const w = q.genis || (q.otur ? 3.4 : 3.6), on = q.otur ? 6.5 : 2.6, c1 = Math.cos(k.a), s1 = Math.sin(k.a), ku = (u, v) => [k.x + c1 * u + s1 * v, k.z - s1 * u + c1 * v], KO = [ku(-w, -2.6), ku(w, -2.6), ku(-w, on), ku(w, on)], a = [Math.min(...KO.map((v) => v[0])), -0.1, Math.min(...KO.map((v) => v[1]))], b = [Math.max(...KO.map((v) => v[0])), k.boy * (q.otur ? 0.86 : 1.02) + 0.8 + (q.ust || 0), Math.max(...KO.map((v) => v[1]))];
      if (!P.yakin && !q.golsuz) { /* gölge küçük çizilir, büyütülünce kenarı yumuşar */ const h = b[1], gx = (L[0] / L[1]) * h, gz = (L[2] / L[1]) * h, r = snKutu(KM, [Math.min(a[0], a[0] - gx), 0, Math.min(a[2], a[2] - gz)], [Math.max(b[0], b[0] - gx), 0.1, Math.max(b[2], b[2] - gz)], 0.02), n = Math.max(16, Math.round(((r[2] - r[0]) * W) / 2 / 4)), m = Math.max(16, Math.round(((r[3] - r[1]) * H) / 2 / 4));
        const D = await M.resim({ ...sahne, grup: L1.map((y) => ({ parca: y.K.parca.filter((v) => v.tur !== "zemin"), kemik: snYatir(y.kem, L), d: y.d })), kes: r }, n, m); if (!D) throw b3KayipHata(); for (let i = 0; i < D.data.length; i += 4) { D.data[i] = 24; D.data[i + 1] = 18; D.data[i + 2] = 14; } const g = snTuval(D), gc = g.getContext("2d"), y0 = ky(KM.nok([k.x, 0, az - Math.sin(0) - Y.g])[1]), ust = ky(r[3]), al = ky(r[1]), of = (v) => ((v - ust) / (al - ust)) * m;
        if (of(y0) > -6) { gc.globalCompositeOperation = "destination-in"; const gr = gc.createLinearGradient(0, of(y0), 0, of(y0 + 46)); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "#000"); gc.fillStyle = gr; gc.fillRect(0, 0, n, m); }
        x.globalAlpha = P.yer.includes("gece") ? 0.26 : Y.g > 30 ? 0.42 : 0.3; const s = document.createElement("canvas"); s.width = n * 2; s.height = m * 2; const sx = s.getContext("2d"); sx.imageSmoothingQuality = "high"; sx.drawImage(g, 0, 0, n * 2, m * 2); x.drawImage(s, kx(r[0]), ust, kx(r[2]) - kx(r[0]), al - ust); x.globalAlpha = 1; g.width = g.height = s.width = s.height = 0; }
      if (!P.yakin && !k.golge.gizli) { /* ayak altındaki yumuşak koyuluk geniş bir halkadır, o da küçük çizilir */ const R = k.boy * 0.57, r = snKutu(KM, [k.x - R, -0.05, k.z - R], [k.x + R, 0.05, k.z + R], 0), n = Math.max(16, Math.round((kx(r[2]) - kx(r[0])) / 4)), m = Math.max(16, Math.round((ky(r[1]) - ky(r[3])) / 4)), D = await M.resim({ ...sahne, grup: [{ parca: [k.golge], kemik: k.kem, d: k.d }], kes: r }, n, m); if (!D) throw b3KayipHata(); snBas(x, D, kx(r[0]), ky(r[3]), kx(r[2]) - kx(r[0]), ky(r[1]) - ky(r[3])); }
      for (const y of L1) y.golge.gizli = true;
      const r = P.yakin ? [-1, -1, 1, 1] : snKutu(KM, a, b, 0.012), n = Math.min(1100, Math.ceil((kx(r[2]) - kx(r[0])) / 32) * 32), m = Math.min(1408, Math.ceil((ky(r[1]) - ky(r[3])) / 32) * 32), D = await M.resim({ ...sahne, kes: r }, n, m); if (!D) throw b3KayipHata(); snBas(x, D, kx(r[0]), ky(r[3]), kx(r[2]) - kx(r[0]), ky(r[1]) - ky(r[3]));
    } finally { for (const y of L1) { T = y.K.dokular(); y.K.sil(); } if (sag()) b3DokuTemizle(M, new Set(), 12); }
    await new Promise((r) => setTimeout(r, 0));
  }
  if (Y.on && !P.yakin) x.drawImage(await snYukle(snYol(P.yer, 1)), 0, 0, W, H); if (sag()) M.resimSil();
  let u = await b3Url(c, "image/webp", 0.86); if (!u || !u.startsWith("data:image/webp")) u = await b3Url(c, "image/jpeg", 0.88); c.width = c.height = 0; return u ? { u, b: bas } : null;
}
/* kışın dışarıda mont giyilir; rengi giysinin rengine yakın seçilir */
function snMont(t, yas, secili) { if (yas < 3) return; const i = t.giysi.findIndex((g) => (B3_KALIP[g.t] || {}).yer === "ust" || (B3_KALIP[g.t] || {}).yer === "tek"); if (i < 0 || ["mont", "deri", "puf", "kaban"].includes(t.giysi[i].t)) return; const r = t.giysi[i].r || "#3d4c63", tek = (B3_KALIP[t.giysi[i].t] || {}).yer === "tek"; if (tek && secili) return; const E = t.cins === "E" && yas >= 14; if (E && !tek && ["takim", "kruvaze", "smokin", "blazer", "yelekli"].includes(t.giysi[i].t) && secili) { t.giysi[i] = { t: "kaban", r: "#2a2c33" }; return; } t.giysi[i] = { t: E ? (yas >= 32 ? "kaban" : "puf") : "mont", r: snAcik(r) > 0.72 ? "#3d4c63" : renkKat(r, "#20242e", 0.18) }; if (tek) t.giysi.splice(i + 1, 0, { t: "pantolonKot", r: "#33507a" }); }
const snRgb = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255); };
const snAcik = (h) => { const [r, g, b] = snRgb(h).map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return Math.sqrt(0.2126 * r + 0.7152 * g + 0.0722 * b); };

/* ================= depo ================= */
/* her hayatın her yılı için son fotoğraf: "hayat|yaş" → { k: anahtar, u: resim, b: başların yeri } */
const snDepo = (() => {
  let d; const bel = new Map(), ac = () => d || (d = new Promise((ok) => { try { const r = indexedDB.open("omur-sahne", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); setTimeout(() => ok(null), 1500); } catch (e) { ok(null); } }));
  const is = async (kip, f) => { const b = await ac(); if (!b) return null; return new Promise((ok) => { try { const t = b.transaction("f", kip), r = f(t.objectStore("f")); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); t.onabort = () => ok(null); } catch (e) { ok(null); } }); };
  return {
    al: async (k) => bel.get(k) || is("readonly", (s) => s.get(k)),
    yaz: async (k, v) => { bel.delete(k); bel.set(k, v); if (bel.size > 8) bel.delete(bel.keys().next().value); const L = (await is("readonly", (s) => s.getAllKeys())) || []; if (L.length > 420) { const h = String(k).split("|")[0]; for (const e of L.filter((q) => String(q).split("|")[0] !== h).slice(0, 120)) await is("readwrite", (s) => s.delete(e)); } return is("readwrite", (s) => s.put(v, k)); },
    yillar: async (h) => ((await is("readonly", (s) => s.getAllKeys())) || [...bel.keys()]).map(String).filter((q) => q.startsWith(h + "|")).map((q) => +q.split("|")[1]).filter((n) => n >= 0),
    sil: async (h) => { for (const e of ((await is("readonly", (s) => s.getAllKeys())) || []).map(String).filter((q) => q.startsWith(h + "|"))) await is("readwrite", (s) => s.delete(e)); },
  };
})();
const snHayat = () => S.snId || (S.snId = "h" + Math.random().toString(36).slice(2, 9));

/* ================= bu yıl nerede, kiminle ================= */
const SN_IS = { doktor: "hastane", hemsire: "hastane", anestezi: "hastane", dishekimi: "hastane", eczaci: "hastane", ogretmen: "sinif", akademisyen: "sinif", asci: "mutfak", garson: "mutfak", insaat: "atolye", fabrika: "atolye", ressam: "atolye", antrenor: "saha", futbolcu: "saha", oyuncu: "studyo", muzisyen: "studyo", icerik: "studyo", taksi: "sokak", kurye: "sokak", guvenlik: "sokak", polis: "sokak", imam: "park", kuafor: null, otel: null, sirbas: "sirket", aileis: "sirket" };
const SN_MEV = ["ilkbahar", "yaz", "guz", "kis"];
/* evin hâli: 1 sade, 2 orta, 3 varlıklı */
function snEv() { const f = S.fiyat || 1, ev = S.varlik.filter((v) => v.tip === "ev" && !v.kirada).reduce((t, v) => Math.max(t, v.deger), 0), n = S.evde || S.yas < 18 ? (S.sinif === "varlikli" ? 3 : S.sinif === "dar" ? 1 : 2) : ev > 9e6 || netServet() / f > 2.5e7 ? 3 : ev > 0 || netServet() / f > 1.2e6 ? 2 : 1; return n; }
/* sahnedeki yer: s sağa, o kameraya doğru (desimetre) */
const snYer = (yer, s, o, a = 0) => { const [x, , z, , d] = SN_YER[yer].k; return { x: x + Math.cos(d) * s + Math.sin(d) * o, z: z - Math.sin(d) * s + Math.cos(d) * o, a: d + a, uz: o }; };
const snKi = (p, ek = {}) => { const ben = p === S; return { id: ben ? "ben" : String(p.id), gor: p.gor, yas: Math.max(0, Math.floor(p.yas)), cins: p.cins, av: ben ? { ...(typeof bedenPortre === "function" ? bedenPortre() : {}) } : {}, boy: ben && S.beden && S.beden.boy ? S.beden.boy : 0, ...ek }; };
function snPlan0() {
  if (!S || !S.gor) return null; const y = S.yas, m = S.st.mutluluk, V = (t) => canli(t).filter((p) => p.gor), an = V("anne")[0], ba = V("baba")[0], es = V("es")[0] || V("sevgili")[0], ar = V("arkadas").sort((a, b) => (b.yakinlik || 0) - (a.yakinlik || 0)), co = V("cocuk"), ok = S.okul, is = S.is && !S.is.yarim ? S.is : null;
  const T = tohum(`sn${snHayat()}|${y}|${ok ? ok.tur : ""}|${is ? is.id : ""}|${es ? es.id : ""}`), sec1 = (L) => L[Math.min(L.length - 1, Math.floor(T() * L.length))], ev = `salon${snEv()}`; let yer, K = [];
  const gul = m >= 70 ? "sicak" : m >= 35 ? "normal" : "uzgun", yuzu = (p) => (p === S ? gul : (p.yakinlik == null ? 60 : p.yakinlik) > 45 ? "sicak" : "normal"), D = (p, s, o, ek = {}) => { const { a = 0, ...e } = ek; return snKi(p, { ...snYer(yer, s, o, a), poz: "ayakta", yuz: yuzu(p), no: K.length * 1.7, ...e }); }, O = (p, i, ek = {}) => { const q = SN_YER[yer].o[i]; return snKi(p, { x: q[0], z: q[1], a: q[2], uz: q[1] - SN_YER[yer].k[2], poz: "otur", pa: { h: q[3], m: 7.5, yas: 1 }, otur: 1, golsuz: ev === yer || yer.startsWith("salon") ? 1 : 0, yuz: yuzu(p), no: K.length * 1.7, ...ek }); };
  const dur = y >= 14 ? sec1(["ayakta", "onde", S.cins === "K" ? "bel" : "ayakta", "ayakta"]) : "ayakta", iki = (p, e = {}) => K.push(D(p, 1.9, -1, { a: -0.05, poz: p.yas >= 14 ? sec1(["ayakta", "onde", "ayakta"]) : "ayakta", ...e })), ben = (e = {}) => K.push(D(S, -4.1, 0, { a: 0.12, net: 1, poz: dur, ...e })), tek = (e = {}) => K.push(D(S, -1.6, 0, { a: 0.05, net: 1, poz: dur, ...e }));
  if (S.olu) { yer = "mezar"; const L = [es, ...co, ...ar, an, ba].filter((p) => p && p.yas >= 5).slice(0, 2); L.forEach((p, i) => K.push(D(p, i ? 1.9 : -3.9, i ? -1 : 0, { a: i ? -0.1 : 0.12, poz: p.yas >= 14 ? "onde" : "ayakta", yuz: "uzgun" }))); return { yer, K, gece: 0, d: "mezar" }; }
  if (S.hapis) { yer = "hucre"; tek({ poz: "ayakta", yuz: "ciddi" }); return { yer, K, gece: 0 }; }
  if (S.asker) { yer = "kogus"; ben({ av: { kiyafet: "asker" }, poz: "ayakta", yuz: "ciddi" }); const a = (S.asker.kogus || []).find((p) => p && p.gor); if (a) iki({ ...a, id: "ask", yas: a.yas || 21, cins: a.cins || "E", yakinlik: 60 }, { av: { kiyafet: "asker" }, poz: "ayakta" }); return { yer, K, gece: 0 }; }
  if (S.yatis) { yer = "hastane"; const z = es || an || ba || ar[0]; if (z && z.yas >= 12) { ben({ poz: "ayakta", yuz: "normal" }); iki(z); } else tek({ poz: "ayakta" }); return { yer, K, gece: 0 }; }
  if (y < 3) { yer = ev; const t = an || ba || ar.find((p) => p.yas >= 18), d = t === an ? ba : null; if (t && y < 2) { K.push(D(t, d ? -3.6 : -1.4, 0, { a: 0.1, poz: "kucak", yuz: "gul", genis: 3.6, bebek: snKi(S, { yuz: "normal", net: 1 }) })); if (d) iki(d); } else if (t) { K.push(D(t, -4.2, -1, { a: 0.12 })); K.push(D(S, 0.4, 1.2, { a: -0.05, net: 1 })); } else tek(); return { yer, K, gece: 0 }; }
  if (m < 35 && y >= 10) { yer = `${ev}-gece`; K.push(O(S, 0, { yuz: "uzgun", net: 1, bak: [SN_YER[ev].o[0][0] - 1.5, 2.5, SN_YER[ev].o[0][1] + 15] })); return { yer, K, gece: 1 }; }
  if (y < 13) { const b = [an, ba].filter(Boolean), e = b.length ? b[Math.floor(T() * b.length)] : null, r = T(), kr = V("kardes").find((p) => p.yas >= 4 && p.yas < 16); if (ok && y >= 6 && r < 0.3) { yer = "sinif"; tek({ poz: "ayakta" }); } else if (r < 0.5 && y >= 4) { yer = "cocuk"; if (kr && T() < 0.6) { ben(); iki(kr); } else tek(); } else { yer = r < 0.86 ? `park-${sec1(SN_MEV)}` : ev; if (e) { K.push(D(e, -4.2, -1, { a: 0.12 })); K.push(D(S, 0.6, 1, { a: -0.06, net: 1 })); if (b.length > 1 && T() < 0.35 && b3Kad.n < 2) K.push(D(b.find((p) => p !== e), 4.6, -1.6, { a: -0.12 })); } else if (kr) { ben(); iki(kr); } else tek(); } }
  else {
    const L = [], ek = (ad, n) => { for (let i = 0; i < n; i++) L.push(ad); }; const isY = is ? (is.id in SN_IS ? SN_IS[is.id] : "ofis") : null; if (y < 18) { ek("sinif", ok ? 3 : 0); ek("genc", 3); ek("park", 2); ek("kafe", ar.length ? 2 : 0); ek("sahil", 1); } else if (ok && ["uni", "yl", "dr"].includes(ok.tur)) { ek("kampus", 4); ek("kafe", es || ar.length ? 2 : 0); ek("genc", 2); ek("park", 1); ek("sahil", 1); } else { ek(ev, co.length || es ? 5 : 3); if (isY) ek(isY, 4); ek("kafe", es || ar.length ? 2 : 0); ek("park", 2); ek("sahil", 1); ek("sokak", 1); }
    yer = sec1(L); const isde = yer === isY && yer !== "park", kiy = isde ? { av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), kiyafet: typeof kiyafetTuru === "function" ? kiyafetTuru() : null } } : {}; if (yer === "park") yer = `park-${sec1(SN_MEV)}`;
    const kc = co.find((p) => p.yas >= 3 && p.yas < 13), kb = co.find((p) => p.yas < 2), dost = y < 18 ? ar.find((p) => p.yas >= 12) || V("kardes").find((p) => p.yas >= 12) : es && (yer === ev || T() < 0.7) ? es : ar.find((p) => p.yas >= 14) || es || co.find((p) => p.yas >= 14);
    if (yer === "kafe" && !dost) yer = "genc";
    if (yer === "kafe") { const g = (i) => { const q = SN_YER.kafe.o[1 - i]; return [q[0], 12.2, q[1]]; }; K.push(O(S, 0, { poz: "masada", net: 1, bak: g(0), golsuz: 0, yuz: gul })); K.push(O(dost, 1, { poz: "masada", bak: g(1), golsuz: 0 })); }
    else if (isde || yer === "sinif" || yer === "genc" || !dost) { if (isde && T() < 0.4 && ar[0] && ar[0].yas >= 18) { ben(kiy); iki(ar[0]); } else tek(kiy); }
    else { const otur = SN_YER[yer].o && yer !== "kampus" && dost.yas >= 14 && T() < 0.4; if (kb && kb.gor && yer === ev && dost === es) { ben({ poz: "kucak", genis: 3.6, yuz: "gul", bebek: snKi(kb, { yuz: "normal" }) }); } else ben(); if (otur) K.push(O(dost, 1)); else iki(dost); if (kc && b3Kad.n < 2 && (yer === ev || yer.startsWith("park"))) K.push(D(kc, -0.9, 2.4, { yuz: "gul" })); }
  }
  if (yer === "park-kis") for (const q of K) { q.mont = 1; if (q.bebek) q.bebek.mont = 1; }
  return { yer, K, gece: 0 };
}
/* tek başına duran çocuk ya da oturan biri karede küçük kalmasın: resmin bir bölümü büyütülür */
function snCerceve(P) {
  if (!P || P.K.length !== 1) return P; const q = P.K[0], Y = SN_YER[P.yer].k, KM = snKam({ h: Y.slice(0, 3), en: Y[3], don: Y[4], eg: Y[5] }), boy = (q.boy ? q.boy / 10 : q.yas < 3 ? 8.6 : q.yas < 13 ? 9 + (q.yas - 3) * 0.6 : 17) * (q.poz === "otur" ? 0.74 : 1), b = KM.nok([q.x, 0, q.z]), t = KM.nok([q.x, boy, q.z]), s = Math.max(0.64, Math.min(1, (t[1] - b[1]) / 1.22)); if (s > 0.97) return P;
  const cx = Math.max(-1 + s, Math.min(1 - s, b[0] + 0.16 * s)), cy = Math.max(-1 + s, Math.min(1 - s, b[1] + 0.62 * s)); P.kes = [cx - s, cy - s, cx + s, cy + s]; return P;
}
const snPlan = () => snCerceve(snPlan0());
/* fotoğrafı değiştiren her şey anahtara girer; ruh hâli kabaca */
const snAn = (P) => JSON.stringify([SN_SURUM, P.yer, P.K.map((q) => [q.id, b3Anahtar(q.gor, q.yas, q.cins, { ...(q.av || {}), mutluluk: 62 }), q.poz, q.yuz, Math.round(q.x), Math.round(q.z), q.mont || 0, q.gor.alt || 0, q.gor.ayk || 0, q.bebek ? q.bebek.id : 0]), P.yakin ? 1 : 0, ...(P.araba ? [P.araba.id, P.araba.renk, `f${P.araba.set}`] : [])]);
