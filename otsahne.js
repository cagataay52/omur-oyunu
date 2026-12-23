/* ÖMÜR: kendi otelinin canlı sahnesi. Yandan kesit bina, asansör, müşteriler, ekip, gökyüzü ve mevsim.
   Dünya ölçüsü otcizim.js ile aynıdır; x sola duvardan başlar, y zeminde 0'dır, yukarı eksi. */

const OT_EN = OT_DUV * 2 + OT_GOZ * OT_W + OT_AS, OT_ASX = OT_DUV + OT_GOZ * OT_W + OT_AS / 2, OT_SOL = 44, OT_SAG = 10, OT_YOL = 24;
const otX = (x) => OT_DUV + x * OT_W, otTaban = (v, k) => -k * OT_K - (k === v.kat ? 16 : 0);
function otYazi() { if (document.getElementById("ot-yazi")) return; const l = document.createElement("link"); l.id = "ot-yazi"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@600;700&display=swap"; document.head.append(l); }
const OT_YZ = '"Josefin Sans", "Futura", "Century Gothic", sans-serif';
/* gökyüzü: [saat, üst, alt, karanlık] */
const OT_GOK = [[0, "#0b1230", "#1f2c58", 0.6], [5.4, "#1c2a55", "#5f5c8c", 0.46], [7, "#6fa9d8", "#ffd9a8", 0.1], [9, "#58aee8", "#cfeaf8", 0], [16, "#4fa3e0", "#d7eef6", 0], [18.4, "#6b7fc0", "#ffb27a", 0.1], [20, "#2b2f66", "#e0785a", 0.32], [21.6, "#121a42", "#3b3a70", 0.54], [24, "#0b1230", "#1f2c58", 0.6]];
function otGok(h) { h = ((h % 24) + 24) % 24; let i = 1; while (OT_GOK[i][0] < h) i++; const a = OT_GOK[i - 1], b = OT_GOK[i], k = (h - a[0]) / (b[0] - a[0] || 1); return [renkKat(a[1], b[1], k), renkKat(a[2], b[2], k), a[3] + (b[3] - a[3]) * k]; }

/* oturulan, yatılan, yüzülen yerler: [x, duruş, yükseklik] duruş: kiInsan pozu ya da y yüzer, u uzanır, k koşar */
const OT_KOLTUK = { restoran: [[9, 3, 0], [28, 3, 0], [101, 3, 0], [120, 3, 0]], bar: [[16, 2, 6], [32, 2, 6], [48, 2, 6]], spa: [[64, "y", 13], [20, "u", 13]], spor: [[19, "k", 6]], havuz: [[52, "y", -1], [78, "y", -1], [104, "y", -1], [130, "y", -1], [11, "u", 5], [163, "u", 5]], teras: [[67, 3, 0], [86, 3, 0], [95, 3, 0], [114, 3, 0]], cocuk: [[33, 0, 0], [12, 0, 0]], magaza: [[33, 0, 0]], toplanti: [[58, 3, 2], [72, 3, 2], [86, 3, 2], [100, 3, 2]] };

/* ---------- Kurulum ---------- */
function otSahneKur(m, kap, cv) {
  const R = (m.R = { w: 0, h: 0, z: 1, px: 0, py: 0, yak: 0, s: 1 }); m.c = null;
  R.boy = () => { const w = kap.clientWidth, h = kap.clientHeight; if (w && h && (w !== R.w || h !== R.h)) { R.w = w; R.h = h; m.c = kzTuval(cv, w, h); R.otur(); } return w && h; };
  R.otur = () => { const T = m.v.kat * OT_K + 66 + (m.v.asn ? 8 : 8), G = OT_EN + OT_SOL + OT_SAG, s0 = Math.min(R.w / G, (R.h - 8) / (T + OT_YOL)), s1 = Math.max(s0 * 1.55, Math.min(2.4, R.w / 330)); R.s = R.yak ? s1 : s0; R.sinir(); };
  R.sinir = () => { const s = R.s, G = (OT_EN + OT_SOL + OT_SAG) * s, T = (m.v.kat * OT_K + 74 + OT_YOL) * s, fx1 = Math.max(0, (G - R.w) / 2), fy = Math.max(0, T - R.h); if (!R.yak) R.px = R.py = 0; R.px = kis(R.px, -fx1, fx1); R.py = kis(R.py, 0, fy); R.ox = R.w / 2 + R.px + ((OT_SOL - OT_SAG) / 2 - OT_EN / 2) * s; R.oy = R.h - OT_YOL * s + R.py; };
  R.ek = (x, y) => [R.ox + x * R.s, R.oy + y * R.s]; R.dun = (X, Y) => [(X - R.ox) / R.s, (Y - R.oy) / R.s];
  /* ekrandaki noktadan kat ve göz */
  R.goz = (X, Y) => { const [x, y] = R.dun(X, Y), k = Math.floor(-y / OT_K), g = Math.floor((x - OT_DUV) / OT_W); return [k, x < OT_DUV ? -1 : g]; };
  Object.assign(m, { K: [], od: new Map(), kol: [], sira: [], yz: [], as: { y: 0, d: 1, dur: 0, ic: [], ac: 0 }, saat: 9.5, zt: 0, bul: Array.from({ length: 5 }, (_, i) => ({ x: i * 0.24 + Math.random() * 0.1, y: 0.06 + Math.random() * 0.26, b: 0.7 + Math.random() * 0.7, h: 0.004 + Math.random() * 0.006 })), kar: [] });
}
/* plan ya da ekip değişince: koltuklar, oda halleri, ekip yerleri */
function otDuzen(m) {
  const v = m.v; m.H = otHesap(v); m.dolu = otDolu(v); for (const o of [...m.od.keys()]) if (!v.oda.includes(o)) { const q = m.od.get(o); for (const p of q.p) { p.oda = null; p.cik = 1; otCik(m, p); } m.od.delete(o); }
  for (const o of otOdalar(v)) if (!m.od.has(o)) m.od.set(o, { p: [], hal: "bos", isik: 0 });
  const es = m.kol; m.kol = []; for (const o of v.oda) for (const [x, poz, y] of OT_KOLTUK[o.t] || []) { const z = es.find((q) => q.o === o && q.dx === x); m.kol.push(z || { o, dx: x, poz, y, dolu: null }); } for (const z of m.kol) z.x = otX(z.o.x) + z.dx;
  for (const p of m.K) if (p.kol && !m.kol.includes(p.kol)) { p.kol = null; if (p.oda) otOdaya(m, p); else otCik(m, p); } if (m.R.w) m.R.otur();
}
const otTip = () => { const t = kiTip(Math.random); return t; };
function otYeni(m, o = {}) { const p = { t: otTip(), k: 0, x: -OT_SOL - 14 - Math.random() * 20, gx: 0, is: "dur", hiz: 25 + Math.random() * 7, faz: 0, z: 0, ...o }; p.gx = p.x; m.K.push(p); return p; }
const otRolRenk = { kat: "tem", garson: "gar", belboy: "guv" };
function otEkipKoy(m) {
  const v = m.v; m.K = m.K.filter((p) => !p.uni); const yer = { resep: [0, 38], garson: [0, otX(3)], asci: [0, otX(2) + 64], belboy: [0, 22], kat: [1, OT_ASX - 34], teknik: [0, OT_ASX - 30], mudur: [0, 92] };
  const S2 = {}; v.ekip.forEach((e) => { const i = (S2[e.rol] = (S2[e.rol] || 0) + 1) - 1; if (i > 3) return; const t = otTip(); t.kad = e.cins === "K"; t.el = 0; t.ust = OT_ROL[e.rol].r; t.alt = "#262431"; t.cek = 1; t.uni = otRolRenk[e.rol] || ""; if (!t.kad) t.uz = 0; const [k, x] = yer[e.rol], r = e.rol === "garson" && i ? v.oda.find((o) => o.t === "bar" || o.t === "teras") : null;
    otYeni(m, { t, uni: e.rol, ki: e, k: r ? r.k : e.rol === "kat" ? Math.min(v.kat - 1, 1 + i) : k, x: r ? otX(r.x) + 20 : x + i * 13, ev: null, hiz: 38 }); }); for (const p of m.K) if (p.uni) p.ev = [p.k, p.x];
}
/* sakin mod için binayı mevsimine göre doldur */
function otDoldur(m, oran) { const i = Math.min(3, otGun(m.v).n), d = oran == null ? m.H.dol[i] : oran; for (const [o, q] of m.od) { q.p = []; q.hal = "bos"; } m.K = m.K.filter((p) => p.uni); for (const s of m.kol) s.dolu = null; m.sira = []; m.as.ic = []; for (const [o, q] of m.od) if (Math.random() < d) otYerles(m, o, 1); }
function otYerles(m, o, hazir) { const q = m.od.get(o), n = o.t === "aile" ? 3 : OT_BOLUM[o.t].kisi > 1 && Math.random() < 0.7 ? 2 : 1, L = []; q.hal = "dolu"; for (let i = 0; i < n; i++) { const p = otYeni(m, { oda: o, sno: i, kuc: o.t === "aile" && i > 1 ? 0.72 : 1 }); L.push(p); q.p.push(p); if (hazir) { p.k = o.k; p.x = p.gx = otOdaX(p); p.yerde = "oda"; p.z = Math.random() * 9; } } return L; }
const otOdaX = (p) => otX(p.oda.x) + { eko: [38, 47], std: [40, 50], aile: [48, 66, 78], suit: [64, 98], kral: [92, 152] }[p.oda.t][p.sno % ({ aile: 3 }[p.oda.t] || 2)];

/* ---------- Yürüme ve asansör ---------- */
function otGit(m, p, k, x, son) { p.hk = k; p.hx = x; p.son = son; p.yerde = ""; if (p.kol) { p.kol.dolu = null; p.kol = null; } if (p.is === "as") return; if (p.k === k) { p.asa = 0; p.gx = x; } else { p.asa = 1; p.gx = OT_ASX - 26 - Math.random() * 12; } p.is = "yuru"; }
const otOdaya = (m, p) => otGit(m, p, p.oda.k, otOdaX(p), (q) => { q.yerde = "oda"; q.z = 3 + Math.random() * 8; });
const otCik = (m, p) => otGit(m, p, 0, -OT_SOL - 20, (q) => { q.sil = 1; });
function otYuru(m, dt) {
  for (const p of m.K) {
    if (p.is === "yuru") { const d = p.gx - p.x, a = p.hiz * (p.acele ? 1.9 : 1) * dt; p.yon = d < 0 ? -1 : 1; p.faz += a; if (Math.abs(d) <= a) { p.x = p.gx; if (p.asa) { p.is = "bek"; } else { p.is = "dur"; const f = p.son; p.son = null; if (f) f(p); } } else p.x += Math.sign(d) * a; }
    else if (p.is === "dur" || p.is === "bek") p.z -= dt;
  }
  m.K = m.K.filter((p) => !p.sil || (p.uni && 0)); const A = m.as, v = m.v, hiz = [1.5, 2.9, 4][v.asn]; A.ac += ((A.dur > 0 ? 1 : 0) - A.ac) * Math.min(1, dt * 9); if (A.dur > 0) { A.dur -= dt; return; }
  const L = [...A.ic.map((p) => p.hk), ...m.K.filter((p) => p.is === "bek" && (A.ic.length < 5 || p.k === Math.round(A.y))).map((p) => p.k)]; if (!L.length) { if (A.y > 0.01) A.y = Math.max(0, A.y - hiz * dt * 0.7); return; }
  const r = Math.round(A.y); if (Math.abs(A.y - r) < 0.001 && L.includes(r)) { let n = 0; for (const p of A.ic.filter((p) => p.hk === r)) { p.k = r; p.is = "yuru"; p.asa = 0; p.x = OT_ASX - 16; p.gx = p.hx; n++; } A.ic = A.ic.filter((p) => p.hk !== r); for (const p of m.K) if (p.is === "bek" && p.k === r && A.ic.length < 5) { if (p.hk === r) { p.is = "yuru"; p.asa = 0; p.gx = p.hx; continue; } p.is = "as"; A.ic.push(p); n++; } if (n) { A.dur = 0.5; return; } }
  let h = L.filter((k) => (k - A.y) * A.d > 0.001).sort((a, b) => (a - b) * A.d)[0]; if (h == null) { A.d *= -1; h = L.filter((k) => (k - A.y) * A.d > 0.001).sort((a, b) => (a - b) * A.d)[0]; } if (h == null) return; const a = hiz * dt; A.y = Math.abs(h - A.y) <= a ? h : A.y + Math.sign(h - A.y) * a;
}
/* odadaki müşteri ne yapsın */
function otKarar(m) {
  const h = m.saat % 24, gece = h >= 23.2 || h < 7; for (const p of m.K) {
    if (p.uni || p.is !== "dur" || p.z > 0 || p.cik) continue;
    if (p.yerde === "oda") { p.uyur = gece; if (gece) { p.z = 2; continue; } if (m.K.filter((q) => q.kol).length < 16 && Math.random() < 0.5) { const w = { restoran: (h > 7 && h < 10.5) || (h > 18.5 && h < 22) ? 5 : 0.4, bar: h > 18 ? 4 : 0.5, teras: h > 17 ? 4 : 0.7, havuz: h > 10 && h < 19 ? 4 : 0.1, spa: 1.2, spor: h < 11 ? 1.4 : 0.6, cocuk: p.kuc < 1 && h < 20 ? 6 : 0, magaza: 0.6, toplanti: h > 9 && h < 17 && p.t.cek ? 1.5 : 0 }, L = m.kol.filter((s) => !s.dolu && w[s.o.t]); let r = Math.random() * L.reduce((a, s) => a + w[s.o.t], 0); const s = L.find((q) => (r -= w[q.o.t]) <= 0); if (s) { otGit(m, p, s.o.k, s.x, (q) => { q.yerde = "tesis"; q.z = 5 + Math.random() * 8; if (m.harcadi) m.harcadi(q, s); }); s.dolu = p; p.kol = s; continue; } } p.z = 3 + Math.random() * 7; }
    else if (p.yerde === "tesis") { if (p.oda) otOdaya(m, p); else otCik(m, p); }
  }
}
/* yönetim ekranı açıkken: yavaş akan bir gün */
function otSakin(m, dt) {
  m.saat = (m.saat + dt * 0.19) % 24; m.zt -= dt; if (m.zt > 0) return; m.zt = 0.6; otKarar(m); const i = Math.min(3, otGun(m.v).n), h = m.saat;
  if (h > 8 && h < 20 && Math.random() < 0.14) { const D = [...m.od].filter(([, q]) => q.hal === "dolu"), B = [...m.od].filter(([, q]) => q.hal === "bos"); if (D.length / Math.max(1, m.od.size) > m.H.dol[i]) { const [, q] = sec(D); q.hal = "bos"; q.p.forEach((p) => { p.cik = 1; p.valiz = 1; otCik(m, p); }); q.p = []; } else if (B.length) otYerles(m, sec(B)[0]).forEach((p, j) => { p.valiz = 1; p.x -= j * 14; otGit(m, p, 0, 74 + j * 12, (q) => { q.z = 99; m.bekle(1500).then(() => { if (m.olu || m.canli || !m.K.includes(q)) return; q.oda ? otGit(m, q, q.oda.k, otOdaX(q), (z) => { z.valiz = 0; z.yerde = "oda"; z.z = 4; }) : otCik(m, q); }); }); }); }
  for (const p of m.K) if (p.uni && p.is === "dur" && !p.is2 && Math.random() < 0.05 && (p.uni === "kat" || p.uni === "belboy" || p.uni === "teknik")) { const k = p.uni === "kat" ? 1 + Math.floor(Math.random() * (m.v.kat - 1)) : 0; otGit(m, p, k, OT_DUV + 14 + Math.random() * 290, () => {}); }
}

/* ---------- Çizim ---------- */
function otCiz(m, d) {
  if (!m.R.boy()) return; const c = m.c, R = m.R, v = m.v, s = R.s, h = m.saat, [ust, alt, kar] = otGok(h), sz = m.sez == null ? Math.min(3, otGun(v).n) : m.sez, kis1 = sz === 3; m.nt = (m.nt || 0) + d / 1000;
  const g = c.createLinearGradient(0, 0, 0, R.h * 0.8); g.addColorStop(0, kis1 ? renkKat(ust, "#9fb0c4", 0.3 * (1 - kar)) : ust); g.addColorStop(1, kis1 ? renkKat(alt, "#e6ecf2", 0.4 * (1 - kar)) : alt); c.fillStyle = g; c.fillRect(0, 0, R.w, R.h); otGokCiz(m, c, h, kar, sz);
  // manzara: tabanı yol çizgisinde
  const M = otResim("man|" + v.yer, () => otManzaraSvg(v.yer), 400, 260, 2.4), yol = R.oy - R.py; const Mk = M && otKarart(M, v.yer, kar); if (M) { const mw = Math.max(R.w, 460 * Math.min(1.4, s * 1.2)), mh = (mw / 400) * 260, my = yol + 8 * s - mh + 10 * s; c.drawImage(Mk, (R.w - mw) / 2 + R.px * 0.3, my + R.py * 0.6, mw, mh); }
  if (sz === 3 && (v.yer === "uludag" || v.yer === "kapadokya")) otKar(m, c, d, kar);
  c.save(); c.translate(R.ox, R.oy); c.scale(s, s); otBina(m, c, kar, sz); c.restore();
  if (m.gorevCiz) m.gorevCiz(c); for (const y of m.yz) { y.t += d / 1000; const [X, Y] = R.ek(y.x, y.y); c.globalAlpha = kis(2.2 - y.t * 1.5, 0, 1); c.font = `700 ${y.b || 15}px "Plus Jakarta Sans", sans-serif`; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = "rgba(8,20,34,.85)"; c.lineJoin = "round"; c.strokeText(y.m, X, Y - y.t * 24); c.fillStyle = y.r; c.fillText(y.m, X, Y - y.t * 24); c.globalAlpha = 1; } m.yz = m.yz.filter((y) => y.t < 1.5);
  if (!m.canli && !m.koy) { c.font = `700 13px ${OT_YZ}`; const t = `${OT_YER[v.yer].h[sz]}, ${String(Math.floor(h)).padStart(2, "0")}:${h % 1 < 0.5 ? "00" : "30"}`, w = c.measureText(t).width + 20; c.fillStyle = "rgba(12,28,46,.72)"; c.beginPath(); c.roundRect(10, 10, w, 27, 9); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, 20, 25); c.textBaseline = "alphabetic"; }
}
/* manzaranın gece tonu: yalnız resmin üstü kararır, ay ve yıldızlar parlak kalır */
let otKr = null;
function otKarart(M, yer, kar) { const n = Math.round(kar * 26), k = `${yer}|${n}`; if (!n) return M; if (otKr && otKr.k === k) return otKr.c; const cv = otKr ? otKr.c : document.createElement("canvas"); cv.width = M.width; cv.height = M.height; const x = cv.getContext("2d"); x.drawImage(M, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(10,14,44,${(n / 26) * 1.2})`; x.fillRect(0, 0, cv.width, cv.height); otKr = { k, c: cv }; return cv; }
function otGokCiz(m, c, h, kar, sz) {
  const R = m.R, t = m.nt, v = m.v; if (kar > 0.3) { c.fillStyle = "#fff"; const r = tohum("yildiz" + v.yer); for (let i = 0; i < 46; i++) { const x = r() * R.w, y = r() * R.h * 0.55, b = 0.5 + r(); c.globalAlpha = (kar - 0.25) * (0.6 + 0.4 * Math.sin(t * 1.7 + i)); c.fillRect(x, y, b, b); } c.globalAlpha = 1; }
  const gn = (h - 6) / 13.5; if (gn > -0.05 && gn < 1.05) { const x = R.w * (0.08 + gn * 0.84), y = R.h * (0.62 - Math.sin(gn * Math.PI) * 0.52), q = c.createRadialGradient(x, y, 4, x, y, 60); q.addColorStop(0, "rgba(255,246,200,.95)"); q.addColorStop(0.25, "rgba(255,232,150,.55)"); q.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = q; c.fillRect(x - 60, y - 60, 120, 120); c.fillStyle = "#fff6d2"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); }
  else { const g2 = ((h - 19.5 + 24) % 24) / 10.5, x = R.w * (0.1 + g2 * 0.8), y = R.h * (0.5 - Math.sin(Math.min(1, g2) * Math.PI) * 0.4); c.fillStyle = "#f3efd9"; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); c.fillStyle = "rgba(180,175,150,.5)"; c.beginPath(); c.arc(x + 3, y - 3, 2.6, 0, 7); c.arc(x - 4, y + 3, 1.8, 0, 7); c.fill(); }
  // bulut
  c.fillStyle = kar > 0.3 ? "rgba(120,130,170,.25)" : "rgba(255,255,255,.72)"; const cl = tohum("bulut" + v.yer); for (let i = 0; i < 4; i++) { const w = 54 + cl() * 50, x = ((cl() * (R.w + 200) + t * (3 + cl() * 4)) % (R.w + 200)) - 120, y = R.h * (0.05 + cl() * 0.25); c.beginPath(); c.ellipse(x, y, w * 0.5, w * 0.13, 0, 0, 7); c.ellipse(x - w * 0.18, y - w * 0.09, w * 0.2, w * 0.14, 0, 0, 7); c.ellipse(x + w * 0.12, y - w * 0.13, w * 0.24, w * 0.18, 0, 0, 7); c.fill(); }
  if (v.yer === "kapadokya" && h > 5.5 && h < 11.5) for (const [i, b] of m.bul.entries()) { const x = ((b.x + t * b.h) % 1.2) * R.w - 30, y = R.h * b.y + Math.sin(t * 0.5 + i) * 5, r = 13 * b.b; c.globalAlpha = kis((11.5 - h) * 1.4, 0, 1); const K = [["#e0523f", "#f7d9a8"], ["#e2a01f", "#d8443c"], ["#3767c9", "#f0f3fa"], ["#4c8b45", "#f4d35e"], ["#b0457c", "#f7c7d9"]][i]; c.fillStyle = K[0]; c.beginPath(); c.arc(x, y, r, Math.PI * 0.86, Math.PI * 2.14); c.quadraticCurveTo(x + r * 0.5, y + r * 1.1, x + r * 0.22, y + r * 1.5); c.lineTo(x - r * 0.22, y + r * 1.5); c.quadraticCurveTo(x - r * 0.5, y + r * 1.1, x - r * 0.9, y + r * 0.42); c.fill(); c.fillStyle = K[1]; c.beginPath(); c.ellipse(x, y + r * 0.1, r * 0.34, r * 1.08, 0, 0, 7); c.fill(); c.strokeStyle = "#5a3a26"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - r * 0.2, y + r * 1.5); c.lineTo(x - r * 0.16, y + r * 1.86); c.moveTo(x + r * 0.2, y + r * 1.5); c.lineTo(x + r * 0.16, y + r * 1.86); c.stroke(); c.fillStyle = "#8a5a36"; c.fillRect(x - r * 0.2, y + r * 1.86, r * 0.4, r * 0.3); c.globalAlpha = 1; }
  if (["bodrum", "girne", "istanbul"].includes(v.yer) && kar < 0.3) { c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 1.7; c.lineCap = "round"; for (let i = 0; i < 4; i++) { const x = ((t * (17 + i * 5) + i * 140) % (R.w + 80)) - 40, y = R.h * (0.12 + i * 0.06) + Math.sin(t * 0.9 + i * 2) * 12, k = Math.sin(t * 6 + i) * 3; c.beginPath(); c.moveTo(x - 7, y - 1 - k); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - 1 - k); c.stroke(); } }
}
function otKar(m, c, d, kar) { const R = m.R, n = sakinHareket() ? 0 : 70; while (m.kar.length < n) m.kar.push([Math.random(), Math.random(), 0.6 + Math.random() * 1.7, Math.random() * 7]); c.fillStyle = kar > 0.3 ? "rgba(214,226,255,.75)" : "rgba(255,255,255,.95)"; c.beginPath(); for (const k of m.kar) { k[1] = (k[1] + (d / 1000) * (0.05 + k[2] * 0.045)) % 1; const x = (k[0] + Math.sin(m.nt * 0.7 + k[3]) * 0.02) * R.w, y = k[1] * R.h; c.moveTo(x + k[2], y); c.arc(x, y, k[2], 0, 7); } c.fill(); }

/* bina: dünya ölçüsünde çizer */
function otBina(m, c, kar, sz) {
  const v = m.v, T = v.kat * OT_K, r = v.renk, dv = renkKat("#f4ead9", "#1a2140", kar * 0.75), dk = renkKat("#d9c9ae", "#141a36", kar * 0.75), t = m.nt, h = m.saat;
  const Yol = renkKat("#8b8f98", "#171b30", kar), kal = renkKat("#cfc8bb", "#262c48", kar), pr = sz === 3 && (v.yer === "uludag" || v.yer === "kapadokya"); c.fillStyle = pr ? renkKat("#eef3f8", "#5b6a92", kar) : kal; c.fillRect(-600, 0, 1600, 7); c.fillStyle = Yol; c.fillRect(-600, 7, 1600, 400); c.fillStyle = "rgba(255,255,255,.55)"; for (let x = -600; x < 1000; x += 30) c.fillRect(x, 15, 14, 1.4);
  // dış duvarlar
  c.fillStyle = dv; c.fillRect(0, -T, OT_DUV, T); c.fillRect(OT_EN - OT_DUV, -T, OT_DUV, T); c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(OT_EN - OT_DUV, -T, OT_DUV, T);
  // asansör boşluğu
  const ax = OT_DUV + OT_GOZ * OT_W, ay = T + 62; c.fillStyle = v.asn === 2 ? "rgba(160,205,225,.4)" : "#3a3f4e"; c.fillRect(ax, -T, OT_AS, T); c.fillStyle = dv; c.fillRect(ax, -ay, OT_AS + OT_DUV, 62); c.fillStyle = v.asn === 2 ? "#a9cfdf" : "#3a3f4e"; c.fillRect(ax + 4, -ay + 5, OT_AS - 8, 57); c.fillStyle = r; c.fillRect(ax - 2, -ay - 3, OT_AS + OT_DUV + 4, 4); c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(ax, -T, 3, T);
  c.strokeStyle = "rgba(12,14,22,.8)"; c.lineWidth = 0.9; c.beginPath(); const cy = -(m.as.y * OT_K) - (m.as.y > v.kat - 1 ? 16 * (m.as.y - v.kat + 1) : 0); for (const q of [-4, 4]) { c.moveTo(OT_ASX + q, -ay + 6); c.lineTo(OT_ASX + q, cy - 52); } c.stroke();
  // katlar
  for (let k = 0; k < v.kat; k++) { const y = -(k + 1) * OT_K; for (let x = 0; x < OT_GOZ; x++) if (!m.dolu[`${k},${x}`]) otBosCiz(m, c, k, x, kar); c.fillStyle = dk; c.fillRect(0, y, OT_EN, 6); c.fillStyle = r; c.fillRect(0, y + 4.6, OT_DUV, 1.4); }
  // çatı güvertesi ve korkuluk
  c.fillStyle = dk; c.fillRect(-3, -T - 16, ax + 3, 16); c.fillStyle = r; c.fillRect(-3, -T - 3, ax + 3, 3); c.strokeStyle = kar > 0.3 ? "#7f88ab" : "#f7f2e8"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -T - 27); c.lineTo(ax, -T - 27); for (let x = 0; x <= ax; x += 8) { c.moveTo(x, -T - 27); c.lineTo(x, -T - 16); } if (!v.oda.some((o) => o.k === v.kat)) c.stroke();
  for (const o of v.oda) otOdaCiz(m, c, o, kar);
  // kat aralarında bölme
  c.fillStyle = dk; for (const o of v.oda) if (o.k < v.kat && o.x > 0) c.fillRect(otX(o.x) - 1.1, -(o.k + 1) * OT_K + 6, 2.2, 60);
  otKabin(m, c, cy, kar); if (m.koy) otKoyCiz(m, c); otInsanCiz(m, c, kar);
  // kapı ve tabela
  c.fillStyle = kar > 0.2 ? "#ffe3a0" : "#bfe0ea"; c.fillRect(-1, -40, 10, 40); c.strokeStyle = "#7a5230"; c.lineWidth = 1.6; c.strokeRect(-0.500, -40, 9, 40); c.fillStyle = r; c.beginPath(); c.moveTo(10, -50); c.lineTo(-30, -43); c.lineTo(-30, -38); for (let i = 0; i < 5; i++) { const x = -30 + i * 8; c.quadraticCurveTo(x + 4, -33, x + 8, -38); } c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i += 2) { const x = -30 + i * 8; c.beginPath(); c.moveTo(x, -43 + (i * 8 * -7) / 40); c.lineTo(x + 8, -43 + ((i + 1) * 8 * -7) / 40); c.lineTo(x + 8, -38); c.quadraticCurveTo(x + 4, -33, x, -38); c.fill(); }
  c.fillStyle = "#b8893a"; c.fillRect(-29.500, -38, 1.400, 38); const mek = -72 - 0, ub = -T - 8, boy = -ub + mek, L = [...v.ad.toLocaleUpperCase("tr")]; c.fillStyle = kar > 0.2 ? "#141a36" : renkKat(r, "#000000", 0.35); c.beginPath(); c.roundRect(-25, ub, 19, boy, 4); c.fill(); c.strokeStyle = renkKat(r, "#ffffff", 0.35); c.lineWidth = 1.4; c.stroke(); c.fillStyle = "#8a8f9c"; c.fillRect(-6, ub + 14, 6, 2); c.fillRect(-6, mek - 16, 6, 2);
  const lh = Math.min(15, (boy - 10) / L.length); c.font = `700 ${Math.min(13.5, lh * 1.02)}px ${OT_YZ}`; c.textAlign = "center"; c.textBaseline = "middle"; if (kar > 0.2) { c.shadowColor = renkKat(r, "#ffffff", 0.3); c.shadowBlur = 9; } c.fillStyle = kar > 0.2 ? renkKat(r, "#ffffff", 0.72) : "#fff8ea"; L.forEach((q, i) => c.fillText(q, -15.4, ub + boy / 2 + (i - (L.length - 1) / 2) * lh + 1)); c.shadowBlur = 0; c.textBaseline = "alphabetic";
  c.fillStyle = "#ffd45a"; for (let i = 0; i < v.yildiz; i++) otYildiz(c, -15.5 + (i - (v.yildiz - 1) / 2) * 7, -60.5, 3.8);
  if (pr) { c.fillStyle = renkKat("#ffffff", "#6b7aa6", kar); c.beginPath(); c.roundRect(ax - 4, -ay - 7, OT_AS + OT_DUV + 8, 6, 3); c.roundRect(-27, ub - 4, 23, 5.500, 3); c.fill(); c.beginPath(); c.moveTo(10, -52); c.lineTo(-31, -45); c.lineTo(-31, -42); c.lineTo(10, -48.500); c.fill(); }
}
function otYildiz(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function otBosCiz(m, c, k, x, kar) { const X = otX(x), Y = -(k + 1) * OT_K + 6; c.fillStyle = renkKat("#b9b2a6", "#20253f", kar * 0.8); c.fillRect(X, Y, OT_W, 60); c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(X, Y + 12 + i * 14); c.lineTo(X + OT_W, Y + 12 + i * 14); for (let j = 0; j < 4; j++) { const q = X + j * 18 + (i % 2) * 9; if (q > X && q < X + OT_W) { c.moveTo(q, Y - 2 + i * 14); c.lineTo(q, Y + 12 + i * 14); } } } c.stroke(); if (!m.canli) { c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(X + 24, Y + 28.500, 16, 3); c.fillRect(X + 30.500, Y + 22, 3, 16); } }
function otOdaCiz(m, c, o, kar) {
  const e = OT_BOLUM[o.t], X = otX(o.x), Y = o.k === m.v.kat ? -o.k * OT_K - 60 : -(o.k + 1) * OT_K + 6, w = e.w * OT_W, r = otBolumRes(o.t, o.d, m.v.renk), q = m.od.get(o); if (r) c.drawImage(r, X, Y, w, 60);
  let l = 1; if (q) { const ic = q.p.some((p) => p.yerde === "oda" && !p.uyur); q.isik += ((ic ? 1 : 0) - q.isik) * 0.06; l = q.isik; } else if (e.yer !== "cati" && (m.saat % 24 < 6 || m.saat % 24 > 23.6)) l = o.t === "lobi" ? 1 : 0.25; if (e.yer === "cati") { if (kar > 0.02) { c.fillStyle = `rgba(14,18,52,${kar * (o.t === "teras" ? 0.35 : 0.5)})`; c.fillRect(X, Y + 44, w, 16); if (o.t === "havuz") { c.fillStyle = `rgba(90,230,255,${kar * 0.35})`; c.fillRect(X + 33, Y + 47, 112, 13); } } return; }
  if (kar > 0.02) { c.fillStyle = l > 0.5 ? `rgba(255,190,90,${kar * 0.2 * l})` : "rgba(0,0,0,0)"; c.fillRect(X, Y, w, 60); c.fillStyle = `rgba(9,13,42,${kar * 1.25 * (1 - l)})`; c.fillRect(X, Y, w, 60); }
  if (q && q.hal === "kirli") { c.fillStyle = "rgba(120,92,40,.28)"; c.fillRect(X, Y, w, 60); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(X + w * 0.6, Y + 57, 8, 2.600, 0, 0, 7); c.fill(); c.fillStyle = "#e07a5f"; c.beginPath(); c.ellipse(X + w * 0.38, Y + 57.500, 6, 2.200, 0.2, 0, 7); c.fill(); }
  if (o.dur < 35 && !m.canli) { c.fillStyle = "#e0523f"; c.beginPath(); c.arc(X + w - 8, Y + 8, 5, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(X + w - 8.800, Y + 4.600, 1.600, 4.400); c.fillRect(X + w - 8.800, Y + 10, 1.600, 1.600); }
}
function otKabin(m, c, cy, kar) {
  const A = m.as, x = OT_ASX - 18; c.fillStyle = m.v.asn === 2 ? "#e8f6fb" : "#c9a466"; c.fillRect(x, cy - 53, 36, 53); c.fillStyle = m.v.asn === 2 ? "rgba(120,180,205,.55)" : "#fff0cc"; c.fillRect(x + 2.500, cy - 50, 31, 47); for (const [i, p] of A.ic.entries()) otKisiCiz(m, c, p, OT_ASX - 9 + (i % 3) * 9, cy - 2, 0, 0.64);
  if (A.ac < 0.98) { c.fillStyle = m.v.asn === 2 ? "rgba(160,205,225,.35)" : "rgba(108,92,70,.94)"; const w = 15.500 * (1 - A.ac); c.fillRect(x + 2.500, cy - 50, w, 47); c.fillRect(x + 33.500 - w, cy - 50, w, 47); } if (kar > 0.1) { c.fillStyle = `rgba(255,214,130,${kar * 0.35})`; c.fillRect(x, cy - 53, 36, 53); }
  c.fillStyle = "#ffd45a"; c.font = `700 6.500px ${OT_YZ}`; c.textAlign = "center"; c.fillText(Math.round(A.y) === 0 ? "Z" : Math.round(A.y) === m.v.kat ? "T" : Math.round(A.y), OT_ASX, cy - 55);
}
function otKisiCiz(m, c, p, x, y, poz, s = 0.7) { const q = s * (p.kuc || 1), faz = p.is === "yuru" || poz === "k" ? Math.floor((p.is === "yuru" ? p.faz / 5 : m.nt * 9) % 4) : 0, r = kiInsan(p.t, poz === "k" ? 0 : poz, faz, 2); if (p.valiz && p.is !== "as") { c.fillStyle = p.t.ust; c.beginPath(); c.roundRect(x + (p.yon < 0 ? 7 : -15), y - 13, 8, 11, 1.500); c.fill(); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 0.8; c.stroke(); c.beginPath(); c.moveTo(x + (p.yon < 0 ? 11 : -11), y - 13); c.lineTo(x + (p.yon < 0 ? 9 : -9), y - 18); c.stroke(); } c.drawImage(r, x - 18 * q, y - 55 * q, 36 * q, 60 * q); }
function otInsanCiz(m, c, kar) {
  const v = m.v; for (const p of m.K) {
    if (p.is === "as") continue; const tb = otTaban(v, p.k); if (p.uyur && p.yerde === "oda" && p.sno < 2 && p.oda) { const x = otX(p.oda.x) + 11 + p.sno * 1.5, y = tb - (p.sno ? 21.5 : 18.5); c.fillStyle = p.t.sac; c.beginPath(); c.arc(x - 0.8, y - 0.8, 4.300, 0, 7); c.fill(); c.fillStyle = p.t.ten; c.beginPath(); c.arc(x + 0.500, y + 0.300, 3.500, 0, 7); c.fill(); if (!p.sno) { c.fillStyle = "rgba(255,255,255,.85)"; c.font = `700 8px ${OT_YZ}`; c.textAlign = "left"; const z = (m.nt * 0.6 + p.x) % 1; c.globalAlpha = 1 - z; c.fillText("z", x + 6 + z * 5, y - 6 - z * 10); c.globalAlpha = 1; } continue; }
    if (p.kol && p.yerde === "tesis") { const s = p.kol, y = tb - s.y; if (s.poz === "y") { const b = Math.sin(m.nt * 2 + p.x) * 0.9; c.fillStyle = p.t.sac; c.beginPath(); c.arc(p.x, y - 13.500 + b, 4.200, 0, 7); c.fill(); c.fillStyle = p.t.ten; c.beginPath(); c.arc(p.x + 0.400, y - 12.200 + b, 3.500, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 0.9; c.beginPath(); c.ellipse(p.x, y - 9 + b, 7, 1.500, 0, 0, 7); c.stroke(); continue; } if (s.poz === "u") { c.save(); c.translate(p.x + 6, y - 1); c.strokeStyle = p.t.ten; c.lineCap = "round"; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, 0); c.lineTo(-2, 0); c.stroke(); c.strokeStyle = p.t.ust; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-2, -0.500); c.stroke(); c.fillStyle = p.t.sac; c.beginPath(); c.arc(4, -2.800, 3.900, 0, 7); c.fill(); c.fillStyle = p.t.ten; c.beginPath(); c.arc(3, -2.500, 3.300, 0, 7); c.fill(); c.restore(); continue; } otKisiCiz(m, c, p, p.x, y, s.poz); continue; }
    otKisiCiz(m, c, p, p.x, tb + (p.k ? 0 : p.x < 0 ? 3 : 0), p.uni === "resep" && p.is === "dur" ? 0 : 0); if (p.kiz) { c.fillStyle = "#e0523f"; c.font = "700 11px sans-serif"; c.textAlign = "center"; c.fillText("!", p.x, tb - 40); }
  }
  // resepsiyon bankosu görevlinin önünde kalsın
  const l = m.v.oda.find((o) => o.t === "lobi"); if (l) { const X = otX(l.x), Y = -60; c.fillStyle = "#7d4c2a"; c.beginPath(); c.roundRect(X + 18, Y + 42, 48, 18, 2); c.fill(); c.fillStyle = "#e9d7b8"; c.beginPath(); c.roundRect(X + 16, Y + 40, 52, 4, 1.500); c.fill(); c.fillStyle = m.v.renk; c.fillRect(X + 21, Y + 47, 42, 9); if (kar > 0.02) { c.fillStyle = `rgba(255,190,90,${kar * 0.2})`; c.fillRect(X + 16, Y + 40, 52, 20); } for (const p of m.sira || []) if (p.is === "dur" || p.is === "yuru") otKisiCiz(m, c, p, p.x, 0, 0); }
}
/* yer seçerken uygun gözler yanıp söner */
function otKoyCiz(m, c) { const q = m.koy, e = OT_BOLUM[q.t], a = 0.45 + 0.25 * Math.sin(m.nt * 5); for (const [k, x] of q.L) { const Y = k === m.v.kat ? -k * OT_K - 60 : -(k + 1) * OT_K + 6; c.fillStyle = `rgba(95,214,140,${a * 0.55})`; c.fillRect(otX(x) + 1.500, Y + 1.500, e.w * OT_W - 3, 57); c.strokeStyle = "#7dffad"; c.lineWidth = 2; c.strokeRect(otX(x) + 2, Y + 2, e.w * OT_W - 4, 56); } if (q.sec) { const [k, x] = q.sec, r = otBolumRes(q.t, q.o ? q.o.d : 1, m.v.renk), Y = k === m.v.kat ? -k * OT_K - 60 : -(k + 1) * OT_K + 6; if (r) c.drawImage(r, otX(x), Y, e.w * OT_W, 60); c.strokeStyle = "#fff"; c.lineWidth = 2.500; c.strokeRect(otX(x) + 1, Y + 1, e.w * OT_W - 2, 58); } }
const otYz = (m, x, y, t, r = "#8dffb4", b = 15) => m.yz.push({ x, y, m: t, r, b, t: 0 });
