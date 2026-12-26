"use strict";
/* Cildin üstüne gelenler: makyaj, oje, dövme ve piercing.
   Makyaj yüz dokusunun üstüne ayrı bir boya katı olarak biner (b3motor.js, cilt bölümü); çizim aynadaki gibi diktir.
   Dövme ve oje: gövdenin o yüzlerinden alınan ince ağ; kendi çizimini taşır, bedenle birlikte bükülür. */

/* boyanın kapladığı alan, yüz dokusunda: [sol, üst, sağ, alt]; çizim birimi 1401 × 914 */
const B3_MKY = { a: [0.33, 0.44, 0.67, 0.86], en: 1401, boy: 914 };
/* yumuşak kenarlı leke: şekil tuvalin dışına çizilir, içeri yalnız gölgesi düşer (Safari'de de çalışır) */
function b3Leke(x, k, renk, guc, yay, ciz) { x.save(); x.globalAlpha = guc; x.shadowColor = renk; x.shadowBlur = yay * k; x.shadowOffsetX = 6000; x.shadowOffsetY = 0; x.translate(-6000, 0); x.scale(k, k); x.fillStyle = x.strokeStyle = renk; x.beginPath(); ciz(x); x.restore(); }
/* gözün dış hattı (sağ yarı; sol yarı aynadan): üst kirpik dibi dıştan içe, alt kirpik dibi içten dışa */
const B3_GOZ_UST = [[972, 259], [957, 247], [935, 241.5], [912, 240], [890, 242], [870, 246], [852, 252], [838, 264]], B3_GOZ_ALT = [[840, 279], [865, 290], [892, 294.5], [930, 291], [955, 280], [972, 262]];
const b3Egri = (x, P, bas = 1) => { if (bas) x.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) x.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const s = P[P.length - 1]; x.lineTo(s[0], s[1]); };
const b3DudakYolu = (x) => { x.moveTo(585, 697); x.bezierCurveTo(604, 672, 628, 636, 662, 622); x.bezierCurveTo(678, 617, 690, 626, 700.5, 634); x.bezierCurveTo(711, 626, 723, 617, 739, 622); x.bezierCurveTo(773, 636, 797, 672, 816, 697); x.bezierCurveTo(808, 726, 782, 772, 744, 789); x.bezierCurveTo(716, 798, 685, 798, 657, 789); x.bezierCurveTo(619, 772, 593, 726, 585, 697); x.closePath(); };
/* m: { ruj, rujP: 0 mat – 1 parlak, far, farT: "dogal"|"dumanli"|"isiltili", eye: "ince"|"kuyruk"|"grafik", eyeR, allik } */
function b3MakyajCiz(c, m) {
  const x = c.getContext("2d"), k = c.width / B3_MKY.en, iki = (r, g, y, f) => { b3Leke(x, k, r, g, y, f); b3Leke(x, k, r, g, y, (q) => { q.translate(B3_MKY.en, 0); q.scale(-1, 1); f(q); }); };
  if (m.allik) { iki(m.allik, 0.34, 60, (q) => { q.save(); q.translate(1035, 432); q.rotate(-0.42); q.ellipse(0, 0, 150, 58, 0, 0, 7); q.restore(); q.fill(); }); iki(m.allik, 0.2, 44, (q) => { q.ellipse(975, 462, 62, 46, 0, 0, 7); q.fill(); }); }
  if (m.far) {
    const T = m.farT || "dogal", koyu = renkKat(m.far, "#120a0e", 0.62), kapak = (q, h, dis) => { b3Egri(q, B3_GOZ_UST); q.bezierCurveTo(836, 238 - h * 0.35, 868, 226 - h, 912, 222 - h); q.bezierCurveTo(955, 220 - h, 992 + dis, 222 - h * 0.55, 1000 + dis, 238 - h * 0.35); q.closePath(); };
    if (T === "dumanli") { iki(koyu, 0.5, 30, (q) => { kapak(q, 16, 14); q.fill(); }); iki(m.far, 0.8, 16, (q) => { kapak(q, 5, 2); q.fill(); }); iki(koyu, 0.75, 9, (q) => { kapak(q, -8, -14); q.fill(); }); iki(koyu, 0.6, 10, (q) => { q.lineWidth = 11; q.lineCap = "round"; b3Egri(q, B3_GOZ_ALT.slice(1).map(([a, b]) => [a, b + 5])); q.stroke(); }); }
    else { iki(m.far, T === "isiltili" ? 0.62 : 0.5, 24, (q) => { kapak(q, 9, 2); q.fill(); }); iki(m.far, 0.62, 12, (q) => { kapak(q, -2, -10); q.fill(); }); iki(koyu, 0.42, 16, (q) => { q.moveTo(925, 232); q.quadraticCurveTo(965, 212, 1000, 232); q.quadraticCurveTo(985, 250, 968, 256); q.quadraticCurveTo(950, 238, 925, 232); q.fill(); }); iki(m.far, 0.35, 10, (q) => { q.lineWidth = 7; b3Egri(q, B3_GOZ_ALT.slice(2).map(([a, b]) => [a, b + 4])); q.stroke(); });
      if (T === "isiltili") iki(renkKat(m.far, "#fff6e6", 0.62), 0.7, 10, (q) => { q.ellipse(903, 229, 24, 9, -0.05, 0, 7); q.fill(); }); }
  }
  if (m.eye) {
    const r = m.eyeR || "#0d0b0d", U = B3_GOZ_UST, kal = { ince: 4, kuyruk: 7.5, grafik: 11 }[m.eye] || 4, uc = { ince: null, kuyruk: [1013, 231], grafik: [1032, 220] }[m.eye];
    iki(r, 0.96, 2.2, (q) => { b3Egri(q, U); /* içe doğru incelen kalın çizgi */ const D = U.map(([a, b], i) => { const t = 1 - i / (U.length - 1); return [a, b - 1 - kal * Math.min(1, t * 1.5 + 0.12)]; }).reverse(); D.forEach(([a, b]) => q.lineTo(a, b)); if (uc) { q.lineTo(uc[0], uc[1]); q.quadraticCurveTo(992, 252, 968, 262); } q.closePath(); q.fill(); });
    if (m.eye !== "ince") iki(r, 0.75, 3, (q) => { q.lineWidth = 3; q.lineCap = "round"; b3Egri(q, B3_GOZ_ALT.slice(3)); q.stroke(); });
  }
  if (m.ruj) { const p = m.rujP || 0; b3Leke(x, k, renkKat(m.ruj, "#1a0608", 0.35), 0.35, 9, (q) => { b3DudakYolu(q); q.lineWidth = 5; q.stroke(); }); b3Leke(x, k, m.ruj, 0.93 - p * 0.14, 5, (q) => { b3DudakYolu(q); q.fill(); }); }
}
/* makyajın dokusu; aynı makyajı yapan herkes aynı dokuyu paylaşır */
function b3MakyajDoku(M, m, kc) { const T = M.dokular || (M.dokular = new Map()), k = "mk:" + JSON.stringify(m) + (kc ? "@" : ""); if (T.has(k)) { const d = T.get(k); T.delete(k); T.set(k, d); return d; } const c = b3Tuv(kc ? 512 : 1024, kc ? 334 : 668); b3MakyajCiz(c, m); const d = M.doku(c, { carp: 1 }); T.set(k, d); return d; }
function b3MakyajGiy(M, x, m, kc) { if (!m) { delete x.boyaD; x.desM = 0; return; } const [a, b, c, d] = B3_MKY.a; x.boyaD = b3MakyajDoku(M, m, kc); x.desM = 1; x.des = [a, b, 1 / (c - a), 1 / (d - b)]; x.susP = m.rujP || 0; x.susS = m.sim || 0; }

/* ---------- dövme, oje, piercing ---------- */
/* yerler. k: eksenin iki kemiği (yukarıdan aşağıya), t: eksendeki yeri (0-1), en: orta boyun eni (1 = 10 cm), ust: en büyük en, boy: yüksekliği aşmaz, yon: yüzü nereye bakar, kem: hangi kemiklerin yüzleri */
const B3_DVY = {
  kol: { ad: "Üst kol", k: ["upperarm01", "lowerarm01"], t: 0.5, en: 0.8, ust: 1.05, boy: 1.7, yon: "dis", kem: /^(shoulder|upperarm|lowerarm01)/, sar: 1 }, onkol: { ad: "Ön kol (iç)", k: ["lowerarm01", "wrist"], t: 0.5, en: 0.62, ust: 0.85, boy: 1.7, yon: "ic", kem: /^(upperarm02|lowerarm|wrist)/, sar: 1 }, onkolD: { ad: "Ön kol (dış)", k: ["lowerarm01", "wrist"], t: 0.46, en: 0.62, ust: 0.85, boy: 1.7, yon: "sirt", kem: /^(upperarm02|lowerarm|wrist)/, sar: 1 },
  bilek: { ad: "Bilek", k: ["lowerarm01", "wrist"], t: 0.9, en: 0.36, ust: 0.48, boy: 0.42, yon: "ic", kem: /^(lowerarm|wrist|finger)/, sar: 1 }, el: { ad: "El üstü", k: ["wrist", "finger3-1"], t: 0.62, en: 0.4, ust: 0.55, boy: 0.62, yon: "sirt", kem: /^(wrist|finger|lowerarm02)/ }, boyun: { ad: "Boyun yanı", k: ["head", "neck01"], t: 0.56, en: 0.42, ust: 0.55, boy: 0.62, yon: "yan", kem: /^(neck|head|spine01|clavicle|jaw)/, orta: 1 }, ense: { ad: "Ense", k: ["head", "neck01"], t: 0.86, en: 0.42, ust: 0.58, boy: 0.6, yon: "arka", kem: /^(neck|head|spine01|clavicle)/, orta: 1, tek: 1 },
  baldir: { ad: "Baldır", k: ["lowerleg01", "foot"], t: 0.36, en: 0.85, ust: 1.1, boy: 1.9, yon: "yan", kem: /^(lowerleg|upperleg02)/, sar: 1 }, ayak: { ad: "Ayak bileği", k: ["lowerleg01", "foot"], t: 0.87, en: 0.42, ust: 0.55, boy: 0.6, yon: "yan", kem: /^(lowerleg|foot)/, sar: 1 },
};
/* desen + yer + boy (0 küçük, 1 orta, 2 büyük) → en ve boy, 10 cm */
function b3DovmeOlcu(d) { const Y = B3_DVY[d.y], o = dovmeOran(d.d), k = [0.68, 1, 1.35][d.b == null ? 1 : d.b]; let en = Math.min(Y.ust, Y.en * k * (o < 0.5 ? 1.25 : 1)); if (b3DovmeDik(d)) en = Math.min(Y.boy, Y.en * k * 1.9); else if (en * o > Y.boy) en = Y.boy / o; return [en, en * o]; }
/* yazı ve ok gibi enine desenler kol ve bacakta uzunlamasına durur */
const b3DovmeDik = (d) => !!DV_[d.d].dik && B3_DVY[d.y].boy > 1;
/* kolu saran desenin üstünde ve altında kalan boşluk, resim boyunun oranı: uzaktan bakınca kenar çizgisi deriye taşmaz */
const B3_SARPAY = 0.2;
function b3DovmeDoku(M, d, kc) { const T = M.dokular || (M.dokular = new Map()), k = `dv:${d.d}:${d.r ? 1 : 0}:${d.yz || ""}:${d.sol || 0}` + (kc ? "@" : ""); if (T.has(k)) { const t = T.get(k); T.delete(k); T.set(k, t); return t; } const o = dovmeOran(d.d), S = DV_[d.d].sar, B = (S ? 768 : 512) * (kc ? 0.5 : 1), w = o > 1 ? Math.round(B / o) : B, c0 = b3Tuv(w, Math.max(16, Math.round(w * o))); let c = c0; dovmeCiz(c, d.d, { r: d.r, yz: d.yz, m: "#15171f" }); if (d.sol) { /* lazerle açılmış */ const x = c.getContext("2d"); x.globalCompositeOperation = "destination-out"; x.fillStyle = `rgba(0,0,0,${d.sol})`; x.fillRect(0, 0, c.width, c.height); } if (S) { c = b3Tuv(w, Math.round(c0.height * (1 + 2 * B3_SARPAY))); c.getContext("2d").drawImage(c0, 0, Math.round(c0.height * B3_SARPAY)); } const t = M.doku(c, { tekrar: S ? 2 : 0 }); T.set(k, t); return t; }
/* gövdenin seçilen yüzlerinden kendi çizimini taşıyan ince ağ. L: her biri [köşe, u, v] olan üçgen köşeleri */
function b3Kaplik(K, L, pay, o) {
  const { M, G, N0, PT, mor } = K, m = L.length / 3, p = new Float32Array(m * 3), n = new Float32Array(m * 3), u = new Float32Array(m * 2), bi = new Uint8Array(m * 4), bw = new Uint8Array(m * 4), V = new Uint16Array(m), dd = o.mor ? mor.map(() => new Float32Array(m * 3)) : [];
  const yer = (P, N, p, n) => { for (let j = 0; j < m; j++) { const v = V[j] * 3; for (let e = 0; e < 3; e++) { p[j * 3 + e] = P[v + e] + N[v + e] * pay; n[j * 3 + e] = N[v + e]; } } };
  for (let j = 0; j < m; j++) { const v = (V[j] = L[j * 3]); u[j * 2] = L[j * 3 + 1]; u[j * 2 + 1] = L[j * 3 + 2]; for (let e = 0; e < 4; e++) { bi[j * 4 + e] = G.bi[v * 4 + e]; bw[j * 4 + e] = G.bw[v * 4 + e]; } dd.forEach((d, q) => { for (let e = 0; e < 3; e++) d[j * 3 + e] = mor[q][v * 3 + e]; }); }
  yer(PT, N0, p, n); const a = M.ag({ p, n, u, bi, bw, ...Object.fromEntries(dd.map((d, q) => ["d" + (q + 1), d])), idx: Uint16Array.from({ length: m }, (_, i) => i) }); K.gecici.push(a);
  K.taze.push((P, N) => { const p = new Float32Array(m * 3), n = new Float32Array(m * 3); yer(P, N, p, n); M.tazele(a, p, n); }); return a;
}
const B3_UC = [0, 1, 2, 0, 2, 3];
/* tırnak yüzleri: elde ve ayakta beşer parmak, sol sonra sağ. uc: tırnağın ucu (french) */
const B3_TIRNAK = {
  el: [[8048, 8047, 8045, 8046, 8044, 8043], [8094, 7373, 7374, 8093, 7371, 7372, 7370, 7369], [8132, 7559, 8131, 7560, 7558, 7557, 7556, 7555], [7745, 8169, 8170, 7746, 7744, 7743, 7741, 7742], [8207, 7931, 7932, 8208, 7930, 7929, 7927, 7928], [2178, 2177, 2175, 2176, 2174, 2173], [2224, 1503, 1504, 2223, 1501, 1502, 1500, 1499], [2262, 1689, 2261, 1690, 1688, 1687, 1686, 1685], [1875, 2299, 2300, 1876, 1874, 1873, 1871, 1872], [2337, 2061, 2062, 2338, 2060, 2059, 2057, 2058]],
  ayak: [[11346, 11175, 11091, 11094, 11092, 11317], [10859, 11138, 10801, 11137, 10943, 11134], [11360, 11187, 11382, 11192, 11379, 11188], [11284, 11285, 11409, 10980, 11286, 11404], [11542, 11582, 11543, 11500, 11544, 11575], [5450, 5279, 5195, 5198, 5196, 5421], [4964, 5242, 4907, 5241, 5047, 5238], [5464, 5291, 5486, 5296, 5483, 5292], [5388, 5389, 5513, 5084, 5390, 5508], [5646, 5686, 5647, 5604, 5648, 5679]],
};
/* yerin ekseni: a → b aşağı doğru, p yüzünün baktığı yön, q sağ el yönü */
function b3DvyEksen(I, yer, s) {
  const Y = B3_DVY[yer], B = (k) => I.bas[I.no[k]], B_ = (k, y) => B(k + y) || B(k), y = Y.tek ? ".L" : s ? ".R" : ".L", a = B_(Y.k[0], y), b = B_(Y.k[1], y), u = b3Bir([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), bo = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), sg = y === ".L" ? Math.sign(B("upperarm01.L")[0]) : -Math.sign(B("upperarm01.L")[0]);
  let n = Y.yon === "yan" ? [sg, 0, 0.35] : Y.yon === "arka" ? [0, 0, -1] : Y.yon === "dis" ? [0.35 * sg, 1, 0.55] : null; if (!n) { /* elin sırtı ve avucu: el bileği, baş parmak ve orta parmaktan */ const w = B("wrist" + y), p = B("finger3-1" + y), q = B("finger1-1" + y); n = b3Cap([p[0] - w[0], p[1] - w[1], p[2] - w[2]], [q[0] - w[0], q[1] - w[1], q[2] - w[2]]); if (n[1] < 0) n = n.map((v) => -v); if (Y.yon === "ic") n = n.map((v) => -v); }
  const c = n[0] * u[0] + n[1] * u[1] + n[2] * u[2], p = b3Bir(n.map((v, e) => v - u[e] * c)); return { y, a, b, u, bo, p, q: b3Cap(u.map((v) => -v), p) };
}
/* yerin, verilen duruştaki orta noktası ve baktığı yön (kamera için). K: b3Kur sonucu */
function b3YerBak(K, yer, s, kem) {
  const G = B3P.govde, H = K.yerK || (K.yerK = {}), an = yer + (s ? 1 : 0); let Z = H[an];
  if (!Z) { const Y = B3_DVY[yer], { a, u, bo, p } = b3DvyEksen(K.isk, yer, s), m = [0, 1, 2].map((e) => a[e] + u[e] * bo * Y.t + p[e] * 0.4); let en = 1e9, k = 0; for (let v = 0; v < G.m.n; v++) { const d = (K.P[v * 3] - m[0]) ** 2 + (K.P[v * 3 + 1] - m[1]) ** 2 + (K.P[v * 3 + 2] - m[2]) ** 2; if (d < en) { en = d; k = v; } } const q = [K.P[k * 3], K.P[k * 3 + 1], K.P[k * 3 + 2]]; Z = H[an] = { V: Float32Array.from([...q, ...q.map((v, e) => v + p[e])]), bi: new Uint8Array([...G.bi.slice(k * 4, k * 4 + 4), ...G.bi.slice(k * 4, k * 4 + 4)]), bw: new Uint8Array([...G.bw.slice(k * 4, k * 4 + 4), ...G.bw.slice(k * 4, k * 4 + 4)]) }; }
  const A = b3Poz(Z.V, Z.bi, Z.bw, kem); return { m: [A[0], A[1], A[2]], n: b3Bir([A[3] - A[0], A[4] - A[1], A[5] - A[2]]) };
}
/* K: { M, t, G, I, P0, PT, N0, mor, sak, parca, gecici, taze, s } */
function b3TenSus(K) {
  const { M, t, G, I, P0, N0, sak, parca, s } = K, kem = G.m.kemik, B = (k) => I.bas[I.no[k]];
  if (t.oje) for (const yer of ["el", "ayak"]) { const L = [], U = []; B3_TIRNAK[yer].forEach((q) => q.forEach((f, i) => { if (sak[f]) return; const H = t.oje.f && i >= 4 ? U : L; for (const j of B3_UC) H.push(G.gf[f * 4 + j], 0.5, 0.5); })); const ek = (L, r, pr) => L.length && parca.push({ ad: "oje", ag: b3Kaplik(K, L, 0.011, {}), tur: "deri", renk: [...b3Lin(r), 1], renk2: [1, 1, 1, 0], boya: 1, parlak: 1, puruz: pr, yansi: 1.25, yumusak: 0.4, des: [0, 0, 1, 1], golsuz: 1 }); ek(L, t.oje.f ? "#e8b9ab" : t.oje.r, 0.2); ek(U, "#f6f1ea", 0.2); }
  if (t.pirsing) b3Pirsing(K);
  /* en baskın kemik, köşe başına */
  if (t.dovme && t.dovme.length) {
    const ana = G.anaK || (G.anaK = (() => { const o = new Uint8Array(G.m.n); for (let i = 0; i < o.length; i++) { let w = -1; for (let e = 0; e < 4; e++) if (G.bw[i * 4 + e] > w) { w = G.bw[i * 4 + e]; o[i] = G.bi[i * 4 + e]; } } return o; })());
    for (const d of t.dovme) {
      const Y = B3_DVY[d.y]; if (!Y || !DV_[d.d]) continue; const { y, a, b, u, bo, p, q } = b3DvyEksen(I, d.y, d.s), re = kem.map((ad) => Y.kem.test(ad) && (Y.orta || ad.endsWith(y))), S = DV_[d.d].sar;
      const kon = (v) => { const x = P0[v * 3] - a[0], yy = P0[v * 3 + 1] - a[1], z = P0[v * 3 + 2] - a[2], t = x * u[0] + yy * u[1] + z * u[2], rx = x - u[0] * t, ry = yy - u[1] * t, rz = z - u[2] * t, A = rx * p[0] + ry * p[1] + rz * p[2], Bb = rx * q[0] + ry * q[1] + rz * q[2]; return [Math.atan2(Bb, A), t, Math.hypot(A, Bb)]; };
      const t0 = bo * Y.t; let r = 0, rn = 0; for (let v = 0; v < G.m.n; v++) if (re[ana[v]]) { const [an, t, R] = kon(v); if (Math.abs(t - t0) < 0.35 * s && (S || Math.abs(an) < 1)) { r += R; rn++; } } if (!rn) continue; r /= rn;
      let en, by; const kat = d.d === "serit" ? 2 : 1; if (S) { en = r * 6.28319; by = Math.min(bo * 0.82, (en * dovmeOran(d.d)) / kat) * (1 + 2 * B3_SARPAY); } else { [en, by] = b3DovmeOlcu(d); en *= s; by *= s; }
      const L = [], dik = b3DovmeDik(d); for (let f = 0; f < G.m.yuzS; f++) { if (sak[f]) continue; const v = [0, 1, 2, 3].map((j) => G.gf[f * 4 + j]); if (!v.some((v) => re[ana[v]])) continue; const k = v.map(kon), U = k.map(([an, t]) => dik ? [0.5 + (t - t0) / en, 0.5 - (an * r) / by] : [0.5 + (S ? (an / 6.28319) * kat : (an * r) / en), 0.5 + (t - t0) / by]); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [e, g] of U) { x0 = Math.min(x0, e); x1 = Math.max(x1, e); y0 = Math.min(y0, g); y1 = Math.max(y1, g); } if (y1 < 0 || y0 > 1) continue; if (S) { if (x1 - x0 > 0.5 * kat) U.forEach((e) => { if (e[0] < 0.5) e[0] += kat; }); } else if (x1 < 0 || x0 > 1 || (dik ? y1 - y0 > (3 * r) / by : x1 - x0 > (3 * r) / en)) continue; for (const j of B3_UC) L.push(v[j], U[j][0], U[j][1]); }
      if (L.length) parca.push({ ad: "dovme", ag: b3Kaplik(K, L, 0.007, {}), tur: "kas", renkD: b3DovmeDoku(M, d, t.kc || t.kg), renk: [1, 1, 1, S ? 0.86 : 0.9], boya: 0, parlak: 1, yansi: 0.2, golsuz: 1 });
    }
  }
}

/* ---------- piercing ----------
   Her takı yüzün bir köşesine bağlıdır: ağız ve kaş oynadıkça onunla gider. Köşeler karakterin sağındadır, solu aynasından bulunur. */
const B3_PIR = {
  kanat: { ad: "Burun kanadı", v: 5096, h: 319 }, septum: { ad: "Burun ortası", v: 312 }, kas: { ad: "Kaş", v: 173 }, dudak: { ad: "Alt dudak", v: 480 }, kikirdak: { ad: "Kulak kıkırdağı", p: [0.878, 8.2, 0.414] },
};
const b3Ayna = (G, v) => { const p = G.p0, x = -p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2]; let en = 1e12, k = v; for (let i = 0; i < G.m.n; i++) { const d = (p[i * 3] - x) ** 2 + (p[i * 3 + 1] - y) ** 2 + (p[i * 3 + 2] - z) ** 2; if (d < en) { en = d; k = i; } } return k; };
function b3PirKose(G, ad, sag, hl) { const T = G.pir || (G.pir = {}), k = ad + (sag ? 1 : 0) + (hl ? "h" : ""); if (T[k] != null) return T[k]; const Y = B3_PIR[ad]; if (Y.v != null) { const v = (hl && Y.h) || Y.v; return (T[k] = sag ? v : b3Ayna(G, v)); } const Q = 1 / G.m.Q, i = (sag ? -1 : 1) * Math.sign(b3PirSol(G)); let en = 1e9, e = 0; for (let v = 0; v < G.m.n; v++) { const d = (G.p0[v * 3] * Q - i * Y.p[0]) ** 2 + (G.p0[v * 3 + 1] * Q - Y.p[1]) ** 2 + (G.p0[v * 3 + 2] * Q - Y.p[2]) ** 2; if (d < en) { en = d; e = v; } } return (T[k] = e); }
const b3PirSol = (G) => -G.p0[5096 * 3];
/* t.pirsing: { r: metal rengi, kanat|septum|kas|dudak|kikirdak: "top"|"halka", sag: { kanat: 1 … } } */
function b3Pirsing(K) {
  const { M, t, G, PT, N0, mor, gecici, taze, parca, s } = K, X = t.pirsing, L = [];
  const halka = (c, a, b, r, k, bas = 0, son = 6.28319) => { const kp = son - bas > 6.2, n = kp ? 26 : 22; return b3Boru(Array.from({ length: n }, (_, j) => { const w = bas + ((son - bas) * j) / (kp ? n : n - 1); return [0, 1, 2].map((e) => c[e] + a[e] * Math.cos(w) * r + b[e] * Math.sin(w) * r); }), k, kp, 7); };
  const kur = (P, N) => { L.length = 0; for (const ad in B3_PIR) { if (!X[ad]) continue; const sg = X.sag && X.sag[ad], hl = X[ad] === "halka", v = b3PirKose(G, ad, sg, hl), p = [0, 1, 2].map((e) => P[v * 3 + e]), n = b3Bir([0, 1, 2].map((e) => N[v * 3 + e])), i = Math.sign(p[0]) || 1, up = [0, 1, 0], uz = (a, k) => p.map((x, e) => x + a[e] * k); let g;
    if (ad === "kanat") { const y = b3Bir([i, 0, 0.55]); g = hl ? [halka([p[0] - i * 0.016 * s, p[1] - 0.004 * s, p[2] + 0.012 * s], y, up, 0.046 * s, 0.0085 * s)] : [b3Top(uz(n, 0.006 * s), 0.0175 * s, 7)]; }
    else if (ad === "septum") { const c = [p[0], p[1] - 0.012 * s, p[2] - 0.03 * s], a = [0, -1, 0.12]; g = hl ? [halka(c, a, [1, 0, 0], 0.052 * s, 0.009 * s)] : [halka(c, a, [1, 0, 0], 0.05 * s, 0.009 * s, 0.32, 5.963), ...[0.32, -0.32].map((w) => b3Top([c[0] + Math.sin(w) * 0.05 * s, c[1] - Math.cos(w) * 0.05 * s, c[2] + 0.006 * s], 0.0155 * s, 6))]; }
    else if (ad === "kas") { const d = b3Bir([i * 0.35, 1, 0]), dn = d[0] * n[0] + d[1] * n[1], q = b3Bir(d.map((x, e) => x - n[e] * dn)); g = [1, -1].map((k) => b3Top(p.map((x, e) => x + q[e] * (0.05 * k + 0.034) * s + n[e] * 0.012 * s), 0.0165 * s, 6)); if (hl) g = [halka(p.map((x, e) => x + n[e] * 0.002 * s + q[e] * 0.03 * s), q, n, 0.046 * s, 0.0085 * s)]; }
    else if (ad === "dudak") g = hl ? [halka(uz(n, -0.004 * s), n, up, 0.045 * s, 0.0085 * s)] : [b3Top(p.map((x, e) => x + n[e] * 0.008 * s - up[e] * 0.03 * s), 0.0185 * s, 7)];
    else g = hl ? [halka(uz(n, -0.03 * s), n, [i * 0.8, 0, 0.6], 0.05 * s, 0.0095 * s)] : [b3Top(uz(n, 0.008 * s), 0.018 * s, 7)];
    L.push([v, b3Birles(g)]); } const B = b3Birles(L.map((x) => x[1])); return [B, b3Normal(B.V, B.F)]; };
  const [B, NB] = kur(PT, N0), m = B.V.length / 3; if (!m) return; const bi = new Uint8Array(m * 4), bw = new Uint8Array(m * 4), dd = mor.map(() => new Float32Array(m * 3)); let o = 0;
  for (const [v, g] of L) for (let j = 0; j < g.V.length / 3; j++, o++) { for (let e = 0; e < 4; e++) { bi[o * 4 + e] = G.bi[v * 4 + e]; bw[o * 4 + e] = G.bw[v * 4 + e]; } dd.forEach((d, q) => { for (let e = 0; e < 3; e++) d[o * 3 + e] = mor[q][v * 3 + e]; }); }
  const a = M.ag({ p: B.V, n: NB, u: B.U, bi, bw, ...Object.fromEntries(dd.map((d, q) => ["d" + (q + 1), d])), idx: B.F }); gecici.push(a); taze.push((P, N) => { const [B, NB] = kur(P, N); M.tazele(a, B.V, NB); });
  parca.push({ ad: "pirsing", ag: a, tur: "metal", renk: [...b3Lin(X.r || "#dfe2e8"), 1], puruz: 0.16, golsuz: 1 });
}
