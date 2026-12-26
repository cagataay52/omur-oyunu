"use strict";
/* Markalı ürünlerin 3B görünümü. Ayakkabılar: kendi kalıplarımız (insan/g-yk-*) + çizim haritası (insan/d-*): haritada her noktanın hangi parça olduğu
   ve gölgesi yazar; renk düzeni (beyaz, siyah, kırmızı…) oyunda boyanır. Giysiler: kumaşın üstüne logo, şerit ve yazı basılır. */

/* parça yüzeyleri: deri, süet, kanvas, file, örgü, köpük, bağcık */
const B3_YUZEY = {
  deri: (x, y, n, m) => 1 + 0.02 * n + 0.02 * m, sued: (x, y, n, m) => 1 + 0.06 * n + 0.055 * m, rugan: (x, y, n, m) => 1 + 0.012 * m, kopuk: (x, y, n, m) => 1 + 0.03 * n + 0.07 * m,
  kanvas: (x, y, n) => 1 + 0.06 * Math.sin((x * 3.14159) / 2) * Math.sin((y * 3.14159) / 2 + 0.8) + 0.03 * n, bag: (x, y) => 1 + 0.12 * Math.sin((x + y * 1.2) * 1.142) * Math.sin((x - y * 1.2) * 1.142),
  file: (x, y, n) => { const u = ((x + 3.5 * (((y / 6) | 0) % 2)) % 7) - 3, v = (y % 6) - 2.5; return 1.03 - 0.4 * Math.exp(-(u * u * 0.8 + v * v) / 2.2) + 0.02 * n; }, orgu: (x, y, n) => 0.95 + 0.11 * Math.abs(Math.sin((x * 3.14159) / 5 + Math.sin((y * 3.14159) / 4) * 1.1)) + 0.03 * n,
};
let b3Gurul = null;
/* iki kat gürültü: ince ve geniş (256×256, döşenir) */
const b3GurulAl = () => { if (b3Gurul) return b3Gurul; const T = tohum("yuzey"), n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n), k = 16, G = Array.from({ length: k * k }, () => T() * 2 - 1); for (let i = 0; i < n * n; i++) a[i] = T() * 2 - 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * k, v = (y / n) * k, i = u | 0, j = v | 0, s = (t) => t * t * (3 - 2 * t), p = s(u - i), q = s(v - j), g = (e, f) => G[((f + j) % k) * k + ((e + i) % k)]; b[y * n + x] = (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q; } return (b3Gurul = [a, b]); };
/* pal: parça sırasına göre renkler. kc: portre ve kalabalıkta yarım boy */
async function b3AyakDoku(M, hr, pal, kc) {
  const T = M.dokular || (M.dokular = new Map()), k = "ay:" + hr + ":" + pal.join() + (kc ? "@" : ""); if (T.has(k)) { const d = T.get(k); T.delete(k); T.set(k, d); return d; }
  const Q = await b3Yukle("d-" + hr), im = await b3Resim(Q, "h"), W = im.width, H = im.height, c = b3Tuv(W, H), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); if (im.close) im.close(); const D = x.getImageData(0, 0, W, H), d = D.data, R = []; for (let i = 0; i < 16; i++) { const h = pal[i] || pal[0]; R.push([1, 3, 5].map((e) => parseInt(h.substr(e, 2), 16))); }
  const F = Array.from({ length: 16 }, (_, i) => (Q.m.dk[i] ? [B3_YUZEY[Q.m.dk[i][0]], Q.m.dk[i][1]] : null)), [na, nb] = b3GurulAl();
  for (let y = 0, j = 0; y < H; y++) for (let e = 0; e < W; e++, j += 4) { const i = d[j] >> 4, r = R[i], f = F[i]; let s = d[j + 1] / 128; if (f) { const g = ((y & 255) << 8) | (e & 255); s *= 1 + (f[0](e, y, na[g], nb[g]) - 1) * f[1]; } d[j] = r[0] * s; d[j + 1] = r[1] * s; d[j + 2] = r[2] * s; d[j + 3] = 255; }
  x.putImageData(D, 0, 0); let o = c; if (kc) { o = b3Tuv(W >> 1, H >> 1); const z = o.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(c, 0, 0, W >> 1, H >> 1); }
  const t = M.doku(o); T.set(k, t); return t;
}
/* dolaptaki parça { t, r, u } → marka ürünüyse kalıbı, çizim haritası, renkleri ve baskısıyla birlikte */
function b3MarkaG(g) {
  if (!g.u || typeof URUNLER === "undefined") return g.des ? g : g.t === "puf" ? { ...g, des: [{ k: "kapitone", a: 0.6 }] } : g.t === "polo" ? { ...g, des: [{ k: "pat", r: mrKoyu(g.r) }] } : g.t === "genisB" ? { ...g, des: [{ k: "logo", bas: g.r, yer: "gogus", en: 2.5, dy: -0.15 }] } : g; const p = URUNLER[g.u]; if (!p) return g; const v = p.r.find((x) => x[1] === g.r) || p.r[0], o = { ...g };
  if (p.kl) o.kl = p.kl; if (p.yaka) o.yr = p.yaka(v); if (p.hr) { o.hr = p.hr; o.pal = v[2]; } if (g.t !== p.t) { if (p.desA) o.des = p.desA(v); } else if (p.des) o.des = p.des(v); return o;
}

/* ---------- giysi baskıları ----------
   Ürünün `des` işlevi katman listesi verir; katmanlar giysinin bedendeki yerine göre (dinlenme duruşunda) boyanır, dikişte kaymaz:
   { k:"logo", i, yer, en, r, dx, dy } · yer: gogus, sol, sag, sirt, enseL, uyluk, arkacep, bel
   { k:"serit", yer:"kol"|"bacak", n, w, g, r } · { k:"omuz", y, r } · { k:"kapitone", a, g } · { k:"etek"|"mans", w, r }
   Ölçü birimi gövdeninki: 1 = 10 cm. */
const b3LogoCek = async (ad) => { const Q = await b3Yukle("logolar"); return b3Resim(Q, ad); };
/* logo dokusu: r verilirse tek renge boyanır */
async function b3LogoDoku(M, ad, r) {
  const T = M.dokular || (M.dokular = new Map()), k = "lg:" + ad + (r || ""); if (T.has(k)) return T.get(k).lg; const im = await b3LogoCek(ad), p = 6, c = b3Tuv(im.width + p * 2, im.height + p * 2), x = c.getContext("2d"); x.drawImage(im, p, p); if (im.close) im.close(); if (r) { x.globalCompositeOperation = "source-in"; x.fillStyle = r; x.fillRect(0, 0, c.width, c.height); }
  const D = x.getImageData(0, 0, c.width, c.height), h = r ? [1, 3, 5].map((e) => parseInt(r.substr(e, 2), 16)) : null; if (h) for (let i = 0; i < D.data.length; i += 4) { D.data[i] = h[0]; D.data[i + 1] = h[1]; D.data[i + 2] = h[2]; } const d = M.doku(D); d.lg = { d, w: c.width, h: c.height }; T.set(k, d); return d.lg;
}
async function b3GiysiDoku(M, pad, Q, V, h, I, g, s, kc) {
  const T = M.dokular || (M.dokular = new Map()), key = "gd:" + pad + ":" + JSON.stringify(g.des) + g.r + (kc ? "@" : ""); if (T.has(key)) { const d = T.get(key); T.delete(key); T.set(key, d); return d; }
  const im = Q.res.r ? await b3Resim(Q, "r") : null, wh = Q.m.wh || [1, 1], EN = kc ? 640 : 1200, o = Math.max(wh[0], wh[1]), W = Math.round((EN * wh[0]) / o), H = Math.round((EN * wh[1]) / o), c = b3Tuv(W, H), x = c.getContext("2d", { willReadFrequently: true });
  if (im) { x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H); if (im.close) im.close(); } else { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); }
  const D = x.getImageData(0, 0, W, H), d = D.data, A = d.slice(), hex = (r) => [1, 3, 5].map((e) => parseInt(r.substr(e, 2), 16)), B = (k) => I.bas[I.no[k]], om = B("upperarm01.L"), ox = Math.abs(om[0]), oy = om[1], bz = B("spine01") ? B("spine01")[2] : 0, par = im ? 1.7 : 1;
  /* kol ve bacak eksenleri */
  const eks = (a, b, d0) => ["L", "R"].map((y) => { const A = B(a + "." + y), E = B(b + "." + y), v = [0, 1, 2].map((e) => E[e] - A[e]), l = Math.hypot(...v), u = v.map((q) => q / l), z = d0(A[0] < 0 ? -1 : 1), t = z[0] * u[0] + z[1] * u[1] + z[2] * u[2], p = b3Bir(z.map((q, e) => q - u[e] * t)); return { A, u, l, p, q: b3Cap(u, p) }; }), KOL = eks("upperarm01", "lowerarm01", (y) => [0.35 * y, 1, 0]), KOL2 = eks("lowerarm01", "wrist", (y) => [0.35 * y, 1, 0]), BAC = eks("upperleg01", "foot", (y) => [y, 0, 0]);
  const GR = hex(g.r), L = []; for (const k of g.des || []) {
    const r = k.r ? hex(k.r) : null, r2 = k.r2 ? hex(k.r2) : null;
    if (k.k === "logo") {
      const L0 = k.bas ? (() => { const c = b3Tuv(512), x = c.getContext("2d"); B3_DESEN.baski(c, x, 512, k.bas); return c; })() : await b3LogoCek(k.i), en = k.en, bo = (en * L0.height) / L0.width, arka = ["sirt", "ense", "arkacep", "bel"].includes(k.yer), diz = B("lowerleg01.L"), kal = B("upperleg01.L"), sy = om[0] > 0 ? 1 : -1;
      const m = { gogus: [0, oy - 1.02 * s], sol: [sy * ox * 0.56, oy - 0.62 * s], sag: [-sy * ox * 0.56, oy - 0.62 * s], sirt: [0, oy - 0.95 * s], ense: [0, oy - 0.02 * s], sagsirt: [-sy * ox * 0.55, oy - 0.3 * s], uyluk: [sy * Math.abs(kal[0]) * 1.02, kal[1] - 1.05 * s], arkacep: [-sy * Math.abs(kal[0]) * 1.02, kal[1] + 0.10 * s], bel: [-sy * Math.abs(kal[0]) * 0.95, kal[1] + 0.86 * s] }[k.yer] || [0, oy - s]; m[0] += (k.dx || 0) * (m[0] < 0 ? -1 : 1); m[1] += k.dy || 0;
      L.push({ k, r, en, bo, arka: arka || k.yer === "sagsirt", m, L0, x0: m[0] - en / 2, x1: m[0] + en / 2, y0: m[1] - bo / 2, y1: m[1] + bo / 2 });
    } else L.push({ k, r, r2 });
  }
  const dens = new Map(), logoPx = (q, yog) => { let e = dens.get(q); if (e) return e; const w = Math.max(4, Math.min(512, Math.round(q.en * yog))), b = Math.max(3, Math.round((w * q.L0.height) / q.L0.width)), t = b3Tuv(w, b), y = t.getContext("2d", { willReadFrequently: true }); let kay = q.L0, kw = kay.width; while (kw > w * 2) { const u = b3Tuv(Math.round(kw / 2), Math.round(((kw / 2) * q.L0.height) / q.L0.width)); u.getContext("2d").drawImage(kay, 0, 0, u.width, u.height); kay = u; kw = u.width; } y.imageSmoothingQuality = "high"; y.drawImage(kay, 0, 0, w, b); e = { w, b, d: y.getImageData(0, 0, w, b).data }; dens.set(q, e); return e; };
  const kir = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), cik = [0, 0, 0, 0];
  /* katmanın noktadaki rengi ve örtmesi (cik: r g b örtme) */
  const bak = (q, X, Y, Z, yog, on) => {
    const k = q.k; if (q.L0) { if (on === q.arka) return 0; if (X < q.x0 || X > q.x1 || Y < q.y0 || Y > q.y1) return 0; const e = logoPx(q, yog); let u = ((X - q.x0) / q.en) * e.w - 0.5, v = ((q.y1 - Y) / q.bo) * e.b - 0.5; if (q.arka) u = e.w - 1 - u; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; let R = 0, G = 0, Bb = 0, Al = 0; for (let n = 0; n < 4; n++) { const ii = i + (n & 1), jj = j + (n >> 1); if (ii < 0 || jj < 0 || ii >= e.w || jj >= e.b) continue; const w = (n & 1 ? a : 1 - a) * (n >> 1 ? b : 1 - b), p = (jj * e.w + ii) * 4, al = (e.d[p + 3] / 255) * w; Al += al; R += e.d[p] * al; G += e.d[p + 1] * al; Bb += e.d[p + 2] * al; } if (Al < 0.004) return 0; if (q.r) { cik[0] = q.r[0]; cik[1] = q.r[1]; cik[2] = q.r[2]; } else { cik[0] = R / Al; cik[1] = G / Al; cik[2] = Bb / Al; } return Al; }
    if (k.k === "serit") { const bc = k.yer === "bacak", y_ = X * BAC[0].A[0] > 0 ? 0 : 1, E = (bc ? BAC : KOL)[y_]; let uz; const p = [X - E.A[0], Y - E.A[1], Z - E.A[2]], cev = (E) => { const p = [X - E.A[0], Y - E.A[1], Z - E.A[2]], a = p[0] * E.p[0] + p[1] * E.p[1] + p[2] * E.p[2], b = p[0] * E.q[0] + p[1] * E.q[1] + p[2] * E.q[2]; return a < 0 ? 99 : Math.atan2(E.q[2] < 0 ? -b : b, a) * Math.hypot(a, b); };
      if (!bc && Math.abs(X) < ox) { if (Y < oy - 0.1 || Math.abs(X) < 0.62 * s * (k.yaka || 1)) return 0; uz = Z - E.A[2]; } else { uz = cev(E); /* dirsekte üst koldan ön kola yumuşak geçiş */ if (!bc) { const G = KOL2[y_], q = kir(((X - G.A[0]) * (G.u[0] + E.u[0]) + (Y - G.A[1]) * (G.u[1] + E.u[1]) + (Z - G.A[2]) * (G.u[2] + E.u[2])) / 1.6 + 0.5); if (q > 0) { const v = cev(G); uz = uz > 90 || v > 90 ? (q > 0.5 ? v : uz) : uz * (1 - q) + v * q; } } if (uz > 90) return 0; }
      const n = k.n || 3, w = k.w || 0.14, ad = w + (k.g || 0.12), u0 = uz + (ad * (n - 1)) / 2, i = Math.round(u0 / ad); if (i < 0 || i >= n) return 0; const rr = q.r2 && i % 2 ? q.r2 : q.r; cik[0] = rr[0]; cik[1] = rr[1]; cik[2] = rr[2]; return kir((w / 2 - Math.abs(u0 - i * ad)) * yog + 0.5); }
    if (k.k === "pat") { if (!on) return 0; const x = Math.abs(X), y = oy + 0.05 * s - Y; if (y < -0.5 * s || y > 1.12 * s || x > 0.17) return 0; let v = 0; const kn = Math.min(Math.abs(x - 0.155), x < 0.17 ? Math.abs(y - 1.1 * s) : 9); v = 0.75 * kir((0.013 - kn) * yog + 0.5); for (const q of [0.34, 0.66]) { const u = Math.hypot(X, y - q * 1.12 * s); if (u < 0.05) v = Math.max(v, kir((0.036 - u) * yog + 0.5)); } cik[0] = q.r[0]; cik[1] = q.r[1]; cik[2] = q.r[2]; return v; }
    if (k.k === "kolucu") { const y_ = X * BAC[0].A[0] > 0 ? 0 : 1, E = KOL[y_]; if (Math.abs(X) < ox * 1.02) return 0; const t = (X - E.A[0]) * E.u[0] + (Y - E.A[1]) * E.u[1] + (Z - E.A[2]) * E.u[2], son = ucu[y_]; cik[0] = q.r[0]; cik[1] = q.r[1]; cik[2] = q.r[2]; let v = 0; for (const [a, b] of k.b) v = Math.max(v, Math.min(kir((son - a - t) * yog + 0.5), kir((t - son + b) * yog + 0.5))); return v; }
    if (k.k === "kup") { /* renkli blok: gövdede a-b arası */ if (Math.abs(X) > ox * 1.02 && !k.kol) return 0; const y = (oy - Y) / s; cik[0] = q.r[0]; cik[1] = q.r[1]; cik[2] = q.r[2]; return Math.min(kir((y - k.a) * s * yog + 0.5), kir((k.b - y) * s * yog + 0.5)); }
    if (k.k === "omuz") { cik[0] = q.r[0]; cik[1] = q.r[1]; cik[2] = q.r[2]; return kir((Y - (oy - k.y * s)) * yog + 0.5); }
    return 0; };
  /* kısa kolun ucu, üst kol ekseni boyunca */
  const ucu = [0, 1].map((y) => { const E = KOL[y]; let u = 0; for (let i = 0; i < V.length; i += 3) if (V[i] * E.A[0] > 0 && Math.abs(V[i]) > ox * 1.02) u = Math.max(u, (V[i] - E.A[0]) * E.u[0] + (V[i + 1] - E.A[1]) * E.u[1] + (V[i + 2] - E.A[2]) * E.u[2]); return u - 0.06; });
  const ici = L.some((q) => q.k.k === "kapitone") ? L.find((q) => q.k.k === "kapitone").k : null, F = h.I, U = h.uv, zo = (() => { let a = 1e9, b = -1e9; for (let i = 0; i < V.length; i += 3) if (Math.abs(V[i]) < ox * 0.6 && V[i + 1] < oy && V[i + 1] > oy - 2.4 * s) { a = Math.min(a, V[i + 2]); b = Math.max(b, V[i + 2]); } return a < b ? (a + b) / 2 : bz; })(), ON = pad.startsWith("kot") || pad.startsWith("kum") || pad === "tayt" || pad === "sort" ? B("upperleg01.L")[2] : zo;
  /* önce bütün kumaş ürünün rengine boyanır (gölge ve dikişler kalır); baskı onun üstüne biner, kenarında açık saçak olmaz */
  const LT = new Float32Array(256); for (let i = 0; i < 256; i++) LT[i] = Math.min(1.12, Math.pow(Math.min(1.25, Math.pow(i / 255, 2.2) * par), 0.4545));
  for (let j = 0; j < d.length; j += 4) { const k = Math.max(0, (A[j + 3] - 128) / 127), sh = LT[(A[j] * 77 + A[j + 1] * 150 + A[j + 2] * 29) >> 8] * k, z = 1 - k; d[j] = A[j] * z + GR[0] * sh; d[j + 1] = A[j + 1] * z + GR[1] * sh; d[j + 2] = A[j + 2] * z + GR[2] * sh; if (A[j + 3] > 128) d[j + 3] = 128; }
  const dolu = new Uint8Array(W * H), T0 = d.slice(), serit_ = Q.m.kd && /^e(?!t|l)/.test(pad), se0 = pad === "ebolK" || pad === "ederiM" ? 0.729 : 0.829, blok = L.some((q) => q.k.k === "omuz" || q.k.k === "kup");
  for (let i = 0; i < F.length; i += 3) {
    const a = h.v[F[i]] * 3, b = h.v[F[i + 1]] * 3, e = h.v[F[i + 2]] * 3, ax = U[F[i] * 2] * W, ay = U[F[i] * 2 + 1] * H, bx = U[F[i + 1] * 2] * W, by = U[F[i + 1] * 2 + 1] * H, cx = U[F[i + 2] * 2] * W, cy = U[F[i + 2] * 2 + 1] * H, al = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(al) < 1e-6) continue;
    const e1 = [V[b] - V[a], V[b + 1] - V[a + 1], V[b + 2] - V[a + 2]], e2 = [V[e] - V[a], V[e + 1] - V[a + 1], V[e + 2] - V[a + 2]], nr = b3Cap(e1, e2), yog = Math.sqrt(Math.abs(al) / (Math.hypot(...nr) || 1e-6)), Zm = (V[a + 2] + V[b + 2] + V[e + 2]) / 3, on = Zm > ON, x0 = Math.min(V[a], V[b], V[e]), x1 = Math.max(V[a], V[b], V[e]), y0 = Math.min(V[a + 1], V[b + 1], V[e + 1]), y1 = Math.max(V[a + 1], V[b + 1], V[e + 1]);
    const K = L.filter((q) => (q.L0 ? on !== q.arka && x1 > q.x0 && x0 < q.x1 && y1 > q.y0 && y0 < q.y1 : q.k.k !== "kapitone")); if (!K.length && !ici) continue;
    if (serit_ && Math.min(ay, by, cy) > H * (blok ? 0.894 : se0)) continue; /* erkek kalıplarında alttaki şeritlerde fermuar, düğme, bağcık, kapüşon ve ribana durur: parçalar aynı yeri paylaşır, logo ve çizgi almaz */
    const py = 1.3, u0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - py)), u1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx) + py)), v0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - py)), v1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) + py)), ta = (py * Math.hypot(cx - bx, cy - by)) / Math.abs(al), tb = (py * Math.hypot(cx - ax, cy - ay)) / Math.abs(al), tc = (py * Math.hypot(bx - ax, by - ay)) / Math.abs(al);
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
      const X_ = u + 0.5, Y_ = v + 0.5, wb = ((X_ - ax) * (cy - ay) - (cx - ax) * (Y_ - ay)) / al, wc = ((bx - ax) * (Y_ - ay) - (X_ - ax) * (by - ay)) / al, wa = 1 - wb - wc; if (wa < -ta || wb < -tb || wc < -tc) continue; if (wa >= 0 && wb >= 0 && wc >= 0) dolu[v * W + u] = 1; else if (dolu[v * W + u]) continue; /* taşma payı, komşu üçgenin kendi noktasını bozmaz: baskı kenarı düzgün kalır */
      const X = wa * V[a] + wb * V[b] + wc * V[e], Y = wa * V[a + 1] + wb * V[b + 1] + wc * V[e + 1], Z = wa * V[a + 2] + wb * V[b + 2] + wc * V[e + 2], j = (v * W + u) * 4; let R = 0, G = 0, Bb = 0, Al = 0;
      for (const q of K) { const k = bak(q, X, Y, Z, yog, on); if (k <= 0) continue; const y = 1 - k; R = R * y + cik[0] * k; G = G * y + cik[1] * k; Bb = Bb * y + cik[2] * k; Al = Al * y + k; }
      let gl = 1; if (ici && A[j + 3] > 140) { const kl = Math.abs(X) > ox * 1.02, E = KOL[X * KOL[0].A[0] > 0 ? 0 : 1], t = kl ? (X - E.A[0]) * E.u[0] + (Y - E.A[1]) * E.u[1] + (Z - E.A[2]) * E.u[2] : oy + 0.4 * s - Y, q = ((((t / ici.a) % 1) + 1) % 1), k = Math.min(q, 1 - q) * ici.a; gl = (0.82 + 0.26 * Math.sin(q * 3.14159)) * (1 - 0.42 * Math.exp(-((k / 0.028) ** 2))); }
      if (Al < 0.004) { if (gl !== 1) { d[j] = T0[j] * gl; d[j + 1] = T0[j + 1] * gl; d[j + 2] = T0[j + 2] * gl; } continue; }
      const sh = LT[(A[j] * 77 + A[j + 1] * 150 + A[j + 2] * 29) >> 8] * gl, zm = (1 - Al) * gl; d[j] = R * sh + T0[j] * zm; d[j + 1] = G * sh + T0[j + 1] * zm; d[j + 2] = Bb * sh + T0[j + 2] * zm;
    }
  }
  L.forEach((q) => { if (q.L0 && q.L0.close) q.L0.close(); }); const t = M.doku(D); T.set(key, t); return t;
}
/* takılan marka aksesuarı: { ad, r, i, lr } */
const b3MarkaAks = (ad, k) => { if (!k || typeof URUNLER === "undefined") return { ad }; const p = URUNLER[k[0]]; if (!p) return { ad }; const v = p.r.find((x) => x[1] === k[1]) || p.r[0]; return { ad, ...(v[2] || { r: v[1] }) }; };
