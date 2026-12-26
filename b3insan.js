"use strict";
/* Gerçekçi insan: veriyi açar, yaşa/kiloya/yüze göre gövdeyi kurar, giydirir, duruş verir.
   Gövde ve kıyafet verisi MakeHuman topluluğunun CC0 (kamu malı) varlıklarından derlendi; ayrıntı README'de.
   Paketler insan/ klasöründe, gerektikçe yüklenir: govde, cilt*, maske, g-* (giysi), s-* (saç). */

/* ================= paket açma ================= */
const B3P = {}, B3B = {};
function b3Paket(ad, b64) { const s = atob(b64), v = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) v[i] = s.charCodeAt(i); B3P[ad] = b3Ac(v); }
/* deflate açıcı (RFC 1951) */
function b3Sis(k, N) {
  const o = new Uint8Array(N); let p = 0, ip = 0, bb = 0, bn = 0;
  const al = (n) => { while (bn < n) { bb |= k[ip++] << bn; bn += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; };
  const agac = (L) => { const say = new Uint16Array(16), bas = new Uint16Array(16); for (const l of L) say[l]++; say[0] = 0; for (let i = 1; i < 16; i++) bas[i] = (bas[i - 1] + say[i - 1]) << 1; const T = new Uint16Array(32768); for (let i = 0; i < L.length; i++) { const l = L[i]; if (!l) continue; let c = bas[l]++, r = 0; for (let j = 0; j < l; j++) { r = (r << 1) | (c & 1); c >>= 1; } for (let j = r; j < 32768; j += 1 << l) T[j] = (i << 4) | l; } return T; };
  const oku = (T) => { while (bn < 15 && ip < k.length) { bb |= k[ip++] << bn; bn += 8; } const e = T[bb & 32767], l = e & 15; bb >>>= l; bn -= l; return e >> 4; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let son = 0;
  while (!son) {
    son = al(1); const t = al(2);
    if (t === 0) { ip -= bn >> 3; bb = bn = 0; const n = k[ip] | (k[ip + 1] << 8); ip += 4; o.set(k.subarray(ip, ip + n), p); p += n; ip += n; continue; }
    let TL, TD;
    if (t === 1) { const L = new Uint8Array(288); L.fill(8, 0, 144); L.fill(9, 144, 256); L.fill(7, 256, 280); L.fill(8, 280); TL = agac(L); TD = agac(new Uint8Array(30).fill(5)); }
    else { const nl = al(5) + 257, nd = al(5) + 1, nc = al(4) + 4, C = new Uint8Array(19), S = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let i = 0; i < nc; i++) C[S[i]] = al(3); const TC = agac(C), L = new Uint8Array(nl + nd); let i = 0; while (i < nl + nd) { const c = oku(TC); if (c < 16) L[i++] = c; else if (c === 16) { const v = L[i - 1]; let n = al(2) + 3; while (n--) L[i++] = v; } else i += c === 17 ? al(3) + 3 : al(7) + 11; } TL = agac(L.subarray(0, nl)); TD = agac(L.subarray(nl)); }
    for (;;) { const c = oku(TL); if (c < 256) o[p++] = c; else if (c === 256) break; else { const i = c - 257, n = LB[i] + al(LE[i]), d = oku(TD); let q = p - (DB[d] + (DE[d] ? al(DE[d]) : 0)); for (let j = 0; j < n; j++) o[p++] = o[q++]; } }
  }
  return o;
}
function b3Ac(v) {
  const n = v[0] | (v[1] << 8) | (v[2] << 16) | (v[3] << 24), h = JSON.parse(new TextDecoder().decode(v.subarray(4, 4 + n))); let o = 4 + n; const g = h.z[1] ? b3Sis(v.subarray(o, o + h.z[0]), h.z[1]) : new Uint8Array(0); o += h.z[0];
  const T = { b: Uint8Array, s: Int16Array, u: Uint16Array, w: Uint32Array, c: Int8Array }, P = { m: h.m || {}, res: {} };
  for (const [ad, tip, bas, say, f] of h.d) {
    if (!f) { const B = T[tip].BYTES_PER_ELEMENT; P[ad] = new T[tip](g.buffer.slice(bas, bas + say * B)); continue; }
    const a = new T[tip](say), k = say / f, B = T[tip].BYTES_PER_ELEMENT; for (let c = 0; c < f; c++) { let t = 0; for (let i = 0; i < k; i++) { let z = g[bas + c * k + i]; if (B > 1) z |= g[bas + say + c * k + i] << 8; t += (z >>> 1) ^ -(z & 1); a[i * f + c] = t; } } P[ad] = a;
  }
  for (const [ad, bas, boy] of h.r) P.res[ad] = v.slice(o + bas, o + bas + boy);
  return P;
}
const b3Yol = (ad) => `insan/${ad}.js`;
function b3Yukle(ad) { if (B3P[ad]) return Promise.resolve(B3P[ad]); return B3B[ad] || (B3B[ad] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = b3Yol(ad); s.async = true; s.onload = () => { s.remove(); if (B3P[ad]) return ok(B3P[ad]); delete B3B[ad]; no(new Error(ad)); }; s.onerror = () => { s.remove(); delete B3B[ad]; no(new Error("yüklenemedi: " + ad)); }; document.head.append(s); })); }
const b3Resim = async (P, ad, k) => { const b = new Blob([P.res[ad]], { type: "image/webp" }), o = { premultiplyAlpha: "none", colorSpaceConversion: "none" }; let im; try { im = await createImageBitmap(b, o); } catch (e) { im = await createImageBitmap(b); } if (k && im.width > 300) { try { const q = await createImageBitmap(im, { ...o, resizeWidth: Math.round(im.width * k), resizeHeight: Math.round(im.height * k), resizeQuality: "medium" }); im.close(); im = q; } catch (e) {} } return im; };

/* ================= gövde ================= */
const b3Ara = (x, L) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i]; return p + ((q - p) * (x - a)) / (b - a); } return L[L.length - 1][1]; };
/* t: { cins, yas, kilo: -1..1.4, kas: 0..1, yuz: { "ad+": ağırlık }, ifade: { gul: .. } } → köşe konumları (dm) */
function b3Govde(t) {
  const G = B3P.govde, n = G.p0.length, P = new Float32Array(n), k = 1 / G.m.Q, c = t.cins === "K" ? "K" : "E", y = t.yas; for (let i = 0; i < n; i++) P[i] = G.p0[i] * k;
  const ekle = (ad, w) => { if (Math.abs(w) < 1e-3) return; const a = G[ad], q = w * k; for (let i = 0; i < n; i++) P[i] += a[i] * q; };
  const coc = y >= 22 ? 0 : b3Ara(y, c === "K" ? [[10, 1], [12, 0.72], [14, 0.4], [16, 0.17], [18, 0.06], [22, 0]] : [[10, 1], [12, 0.8], [14, 0.5], [16, 0.24], [18, 0.09], [22, 0]]), beb = b3Ara(y, [[0, 1.08], [1, 1], [3, 0.72], [6, 0.38], [10, 0]]), yas = b3Ara(y, [[30, 0], [45, 0.22], [60, 0.5], [75, 0.8], [90, 1]]);
  if (c === "K") ekle("K_genc", 1); ekle(c + "_cocuk", coc); ekle(c + "_bebek", beb); ekle(c + "_yasli", yas);
  const kg = t.kilo || 0, ek = kg < 0 ? "Z" : "S", w = Math.abs(kg); ekle(`${c}_genc${ek}`, w * (1 - coc) * (1 - yas)); ekle(`${c}_yasli${ek}`, w * yas); ekle(`${c}_cocuk${ek}`, w * coc * (1 - beb)); if (t.kas) ekle(c + "_gencK", t.kas * (1 - coc) * (1 - yas * 0.7));
  const olg = 1 - 0.45 * Math.max(coc, beb), H = b3Hedef();
  for (const [ad, a] of Object.entries(t.yuz || {})) b3Seyrek(P, H, ad, a * olg); for (const [ad, a] of Object.entries(t.ifade || {})) b3Seyrek(P, H, "!" + ad, a);
  b3Oran(P, t, coc, beb); return P;
}
/* oranlar: taramadan gelen gövdede baş küçük, kollar kalın, omuzlar geniş duruyordu. Baş büyür, kollar incelir, omuzlar biraz içeri ve aşağı iner.
   Kemik ağırlıklarıyla yumuşak geçer; giysi ve saç gövdeye oturduğu için kendiliğinden uyar */
function b3OranAg() {
  const G = B3P.govde; if (G.oran) return G.oran; const n = G.m.n, K = G.m.kemik, U = G.m.ust, soy = (k, ad) => { for (; k >= 0; k = U[k]) if (K[k] === ad) return true; return false; }, bw = K.map((ad, k) => (soy(k, "head") ? 1 : ad === "neck03" ? 0.62 : ad === "neck02" ? 0.3 : ad === "neck01" ? 0.08 : 0)), N = n + K.length * 2, wb = new Float32Array(N), wk = new Float32Array(N), kol = [];
  const kw = K.map((ad) => (/^(shoulder01|upperarm|lowerarm|wrist|finger|metacarpal)/.test(ad) ? 1 : /^clavicle/.test(ad) ? 0.45 : 0)), UZ = K.map((ad) => /^(upperarm0[12]|lowerarm0[12])/.test(ad));
  for (let i = 0; i < n; i++) for (let e = 0; e < 4; e++) { const w = G.bw[i * 4 + e] / 255, k = G.bi[i * 4 + e]; if (!w) continue; wb[i] += w * bw[k]; wk[i] += w * kw[k]; if (UZ[k]) kol.push(i, k, w); }
  for (let k = 0; k < K.length; k++) { wb[n + k] = bw[k]; wb[n + K.length + k] = K[k] === "neck03" ? 1 : bw[k]; wk[n + k] = /^clavicle/.test(K[k]) ? 0.12 : kw[k]; wk[n + K.length + k] = /^clavicle/.test(K[k]) ? 1 : kw[k]; }
  return (G.oran = { wb, wk, kol: { i: Uint16Array.from(kol.filter((_, j) => j % 3 === 0)), k: Uint8Array.from(kol.filter((_, j) => j % 3 === 1)), w: Float32Array.from(kol.filter((_, j) => j % 3 === 2)) }, bas: K.indexOf("head") });
}
function b3Oran(P, t, coc, beb) {
  const o = t.oran || (t.cins === "K" ? { bas: 1.19, kol: 0.85, ic: 0.27, as: 0.1 } : { bas: 1.16, kol: 0.91, ic: 0.25, as: 0.1 }), G = B3P.govde, A = b3OranAg(), n = G.m.n, y = 1 - Math.min(1, coc * 0.75 + beb * 0.4), nk = G.m.kemik.length;
  const s = (o.bas - 1) * (1 - 0.35 * Math.min(1, coc) - 0.25 * Math.min(1, beb)), h = (n + A.bas) * 3, hx = P[h], hy = P[h + 1], hz = P[h + 2] + 0.15, W = A.wb, Q = A.wk, ic = o.ic * y, as = o.as * y;
  /* kol kalınlığı: köşe kendi kemiğinin eksenine doğru çekilir */
  const kq = 1 - (1 - (1 - o.kol) * (0.35 + 0.65 * y)), { i: I, k: K, w } = A.kol, E = {}; for (let j = 0; j < I.length; j++) { const k = K[j]; let e = E[k]; if (!e) { const a = (n + k) * 3, b = (n + nk + k) * 3, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], l = Math.hypot(d[0], d[1], d[2]) || 1; e = E[k] = [P[a], P[a + 1], P[a + 2], d[0] / l, d[1] / l, d[2] / l]; } const v = I[j] * 3, x = P[v] - e[0], yy = P[v + 1] - e[1], z = P[v + 2] - e[2], u = x * e[3] + yy * e[4] + z * e[5], q = kq * w[j]; P[v] -= (x - e[3] * u) * q; P[v + 1] -= (yy - e[4] * u) * q; P[v + 2] -= (z - e[5] * u) * q; }
  for (let i = 0; i < W.length; i++) { const v = i * 3, a = W[i], b = Q[i]; if (a) { const q = s * a; P[v] += (P[v] - hx) * q; P[v + 1] += (P[v + 1] - hy) * q; P[v + 2] += (P[v + 2] - hz) * q; } if (b) { P[v] -= Math.sign(P[v]) * ic * b; P[v + 1] -= as * b; } }
  /* çocukta gözler iri, bebekte alın yüksek: göz çevresi merkezden büyür, kenara doğru yumuşar */
  const gb = t.gozB == null ? 0.13 * Math.min(1, coc) + 0.13 * Math.min(1, beb) + (t.cins === "K" ? 0.035 : 0.02) : t.gozB, GZ = ["eye.L", "eye.R"].map((ad) => (n + G.m.kemik.indexOf(ad)) * 3).map((q) => [P[q], P[q + 1], P[q + 2]]), gy = GZ[0][1], al = 0.13 * Math.min(1, beb);
  if (al > 0.01) for (let i = 0; i < W.length; i++) { const v = i * 3, u = P[v + 1] - gy; if (W[i] > 0.9 && u > 0) { const q = al * Math.min(1, u / 0.7); P[v] *= 1 + q * 0.7; P[v + 1] += u * q; P[v + 2] += (P[v + 2] - hz) * q * 0.7; } }
  if (gb > 0.005) { const ar = Math.abs(GZ[0][0] - GZ[1][0]) / 2, r0 = ar * 0.5, r1 = ar * 0.98; for (let i = 0; i < n; i++) { const v = i * 3; if (W[i] < 0.9) continue; const c = GZ[P[v] > 0 === GZ[0][0] > 0 ? 0 : 1], x = P[v] - c[0], yy = P[v + 1] - c[1], z = P[v + 2] - c[2], r = Math.sqrt(x * x + yy * yy + z * z); if (r > r1) continue; const u = r < r0 ? 1 : 1 - (r - r0) / (r1 - r0), q = gb * u * u * (3 - 2 * u); P[v] += x * q; P[v + 1] += yy * q; P[v + 2] += z * q * 0.8; } }
}
function b3Hedef() { const G = B3P.govde; if (G.H) return G.H; const H = {}; for (const [ad, o, n] of G.m.hedef) { const i = new Uint16Array(n), v = new Int16Array(n * 3); let t = 0, x = 0, y = 0, z = 0; for (let j = 0; j < n; j++) { t += G.hi[o + j]; i[j] = t; } for (let e = 0; e < 3; e++) { const a = G["hv" + e]; if (!a.top) { let s = 0; for (let j = 0; j < a.length; j++) a[j] = a[j]; a.top = 1; } let s = 0; for (let j = 0; j < n; j++) { s += a[o + j]; v[j * 3 + e] = s; } } H[ad] = [i, v]; } return (G.H = H); }
function b3Seyrek(P, H, ad, w) { const h = H[ad]; if (!h || !w) return; const k = w / (B3P.govde.m.Q * 2), [I, V] = h; for (let j = 0; j < I.length; j++) { const i = I[j] * 3; P[i] += V[j * 3] * k; P[i + 1] += V[j * 3 + 1] * k; P[i + 2] += V[j * 3 + 2] * k; } }
/* vekil ağı gövdeye oturtur */
function b3Otur(P, r, w, o, wq, oq, olc) {
  const n = r.length / 3, V = new Float32Array(n * 3), s = [0, 1, 2].map((e) => { const q = olc && olc[e]; return (q ? Math.abs(P[q[0] * 3 + e] - P[q[1] * 3 + e]) / q[2] : 1) / oq; }), k = 1 / wq;
  for (let i = 0; i < n; i++) { const a = r[i * 3] * 3, b = r[i * 3 + 1] * 3, c = r[i * 3 + 2] * 3, x = w[i * 3] * k, y = w[i * 3 + 1] * k, z = w[i * 3 + 2] * k; for (let e = 0; e < 3; e++) V[i * 3 + e] = P[a + e] * x + P[b + e] * y + P[c + e] * z + o[i * 3 + e] * s[e]; }
  return V;
}
function b3Normal(V, F) { const N = new Float32Array(V.length); for (let i = 0; i < F.length; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, x1 = V[b] - V[a], y1 = V[b + 1] - V[a + 1], z1 = V[b + 2] - V[a + 2], x2 = V[c] - V[a], y2 = V[c + 1] - V[a + 1], z2 = V[c + 2] - V[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
/* (köşe, uv) çiftlerini çizim köşesine çevirir; bir kez yapılır */
function b3Cift(F, G) { const m = new Map(), v = [], g = [], I = new Uint32Array(F.length); for (let i = 0; i < F.length; i++) { const k = F[i] * 65536 + G[i]; let j = m.get(k); if (j === undefined) { j = v.length; m.set(k, j); v.push(F[i]); g.push(G[i]); } I[i] = j; } return { v: Uint16Array.from(v), g: Uint16Array.from(g), I: v.length < 65536 ? Uint16Array.from(I) : I }; }
const b3Sec = (A, v, n) => { const o = new (n === 4 ? Uint8Array : Float32Array)(v.length * n); for (let i = 0; i < v.length; i++) for (let e = 0; e < n; e++) o[i * n + e] = A[v[i] * n + e]; return o; };
const b3Uv = (U, g, kay, k) => { const o = new Float32Array(g.length * 2); for (let i = 0; i < g.length; i++) { o[i * 2] = (U[g[i] * 2] - kay) / k; o[i * 2 + 1] = (U[g[i] * 2 + 1] - kay) / k; } return o; };

/* ================= iskelet ve duruş ================= */
const b3Kim = () => [1, 0, 0, 0, 1, 0, 0, 0, 1]; // 3x3, satır öncelikli
const b3Don = (e, a) => { const [x, y, z] = b3Bir(e), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const b3Uc = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
const b3Vek = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const b3Ters = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const b3Yay = (a, b) => { a = b3Bir(a); b = b3Bir(b); const c = b3Cap(a, b), s = Math.hypot(...c); return s < 1e-6 ? b3Kim() : b3Don(c, Math.atan2(s, b3Nok(a, b))); };
function b3Iskelet(P) { const G = B3P.govde, n = G.m.n, K = G.m.kemik, no = {}, bas = [], son = []; K.forEach((k, i) => { no[k] = i; bas.push([P[(n + i) * 3], P[(n + i) * 3 + 1], P[(n + i) * 3 + 2]]); const j = n + K.length + i; son.push([P[j * 3], P[j * 3 + 1], P[j * 3 + 2]]); }); return { K, no, bas, son, ust: G.m.ust }; }
/* R: { kemik: 3x3 (bağlama uzayında) } ; yon: { kemik: [hedef kemik başı, dünya yönü, burulma] } → 60×3 vec4 */
function b3Matris(I, R, yon, kok) {
  const n = I.K.length, M = new Array(n), T = new Array(n), O = new Float32Array(B3_KEMIK * 12);
  for (let i = 0; i < n; i++) {
    const u = I.ust[i], ad = I.K[i], h = I.bas[i]; let mr = u < 0 ? b3Kim() : M[u], mt = u < 0 ? kok || [0, 0, 0] : T[u], r = R[ad] || null;
    const y = yon && yon[ad]; if (y) { const s = I.bas[I.no[y[0]]], d = [s[0] - h[0], s[1] - h[1], s[2] - h[2]], a = b3Yay(d, b3Vek(b3Ters(mr), y[1])); r = r ? b3Uc(a, r) : a; if (y[2]) r = b3Uc(r, b3Don(d, y[2])); }
    if (!r) { M[i] = mr; T[i] = mt; } else { const m = b3Uc(mr, r), q = b3Vek(r, h), e = [h[0] - q[0], h[1] - q[1], h[2] - q[2]], f = b3Vek(mr, e); M[i] = m; T[i] = [f[0] + mt[0], f[1] + mt[1], f[2] + mt[2]]; }
    const m = M[i], t = T[i]; O.set([m[0], m[1], m[2], t[0], m[3], m[4], m[5], t[1], m[6], m[7], m[8], t[2]], i * 12);
  }
  for (let i = n; i < B3_KEMIK; i++) O.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], i * 12);
  O.M = M; O.T = T; return O;
}
/* sakin duruş; z: saniye (0 = kıpırtısız), a: { bas:[yaw,pitch], el: "bel"|null, cocuk } */
function b3Durus(I, z, a = {}) {
  const s = (f, p = 0) => Math.sin(z * f + p), nf = s(1.55) * 0.5 + 0.5, sal = s(0.42) * 0.5 + s(0.23, 1) * 0.5, R = {}, Y = {}, X = [1, 0, 0], Yk = [0, 1, 0], Z = [0, 0, 1], bk = a.bebek || 0;
  const k = a.agirlik == null ? 1 : a.agirlik, yan = 0.035 * k;
  if (!a.sade) { R.root = b3Uc(b3Don(Z, yan + 0.006 * sal), b3Don(Yk, -0.05 * k)); R.spine05 = b3Don(Z, -yan * 0.9); R.spine04 = b3Don(X, 0.012); R.spine03 = b3Don(Z, -yan * 0.7 - 0.006 * sal); R.spine02 = b3Uc(b3Don(X, -0.02 - 0.012 * nf), b3Don(Yk, 0.045 * k)); R.spine01 = b3Don(X, -0.012 * nf);
  const by = (a.bas ? a.bas[0] : 0) + 0.035 * s(0.37, 0.6) + 0.02 * s(0.71), bp = (a.bas ? a.bas[1] : 0) + 0.014 * s(0.53, 2) + 0.01 * nf; for (const [n, w] of [["neck01", 0.25], ["neck02", 0.25], ["head", 0.5]]) R[n] = b3Uc(b3Don(Yk, by * w), b3Uc(b3Don(X, bp * w), b3Don(Z, ((a.bas && a.bas[2]) || 0) * w - yan * 0.3 * w))); }
  if (a.goz) R["eye.L"] = R["eye.R"] = b3Uc(b3Don(Yk, a.goz[0]), b3Don(X, a.goz[1] || 0));
  for (const [y, i] of [[".L", 1], [".R", -1]]) {
    R["clavicle" + y] = b3Don(Z, -i * (a.omuz == null ? 0.13 : a.omuz) + i * 0.012 * nf); R["shoulder01" + y] = b3Don(Z, -i * 0.14);
    const ac = Math.max(a.kol == null ? 0.16 : a.kol, a.kol == null || a.kol < 0.3 ? 0.16 + (I.kolAc || 0) : 0), sg = 0.012 * s(0.9, i);
    if (a.goster && a.goster.y === y) { /* kolunu gösterir. ic: ön kolun içi karşıya bakar, yoksa elin sırtı; kal: kol havada, yoksa yana açılıp sarkar (dövme düz durur) */
      const g = a.goster, kal = g.kal, d = i * (kal ? (g.ic ? 1.25 : -1.75) : g.ic ? -1.55 : 1.5), e = i * (kal ? (g.ic ? 0.5 : -1) : g.ic ? -0.8 : 0.75); Y["upperarm01" + y] = ["lowerarm01" + y, b3Bir(kal ? [i * 0.26, -1, 0.34 + sg] : [i * 0.36, -1, 0.06 + sg]), i * -0.25]; Y["lowerarm01" + y] = ["wrist" + y, b3Bir(kal ? [i * -0.1, 0.92 + sg, 0.5] : [i * 0.3, -1, 0.3 + sg]), d]; Y["wrist" + y] = ["finger3-1" + y, b3Bir(kal ? [i * -0.06, 1, 0.3] : [i * 0.22, -1, 0.22]), e]; }
    else if (a.el === "bel" && i === 1) { Y["upperarm01" + y] = ["lowerarm01" + y, b3Bir([0.66, -0.74, -0.24]), 0.5]; Y["lowerarm01" + y] = ["wrist" + y, b3Bir([-0.80, -0.44, 0.42]), 0.2]; R["wrist" + y] = b3Don(Z, 0.35); }
    else { Y["upperarm01" + y] = ["lowerarm01" + y, b3Bir([i * (ac + sg), -1, -0.02 + sg]), i * -0.25]; Y["lowerarm01" + y] = ["wrist" + y, b3Bir([i * (ac * 0.45), -1, 0.20 + sg]), i * -0.35]; Y["wrist" + y] = ["finger3-1" + y, b3Bir([i * 0.02, -1, 0.12]), i * -0.25]; }
    /* gevşek parmaklar: avuç içine doğru kıvrım */
    const w = I.bas[I.no["wrist" + y]], f2 = I.bas[I.no["finger2-1" + y]], f5 = I.bas[I.no["finger5-1" + y]], avuc = b3Bir(b3Cap([f2[0] - w[0], f2[1] - w[1], f2[2] - w[2]], [f5[0] - w[0], f5[1] - w[1], f5[2] - w[2]])).map((v) => v * i);
    for (let f = 2; f <= 5; f++) { const A = I.bas[I.no[`finger${f}-1${y}`]], B = I.bas[I.no[`finger${f}-2${y}`]], e = b3Cap(avuc, [B[0] - A[0], B[1] - A[1], B[2] - A[2]]), q = 0.18 + f * 0.05 + 0.02 * s(0.6, f + i); R[`finger${f}-1${y}`] = b3Don(e, q); R[`finger${f}-2${y}`] = b3Don(e, q * 1.5); }
    const A = I.bas[I.no["finger1-1" + y]], B = I.bas[I.no["finger1-2" + y]], e = b3Cap(avuc, [B[0] - A[0], B[1] - A[1], B[2] - A[2]]); R["finger1-1" + y] = b3Don(e, 0.12); R["finger1-2" + y] = b3Don(e, 0.25);
    /* bacaklar: ağırlık sağ bacakta, sol diz hafif bükük */
    const ay = i * (a.ayak == null ? 0.075 : a.ayak), bz = i === 1 ? 0.05 * k : -0.01; Y["upperleg01" + y] = ["lowerleg01" + y, b3Bir([ay, -1, bz + 0.02]), i * (i === 1 ? 0.12 * k : 0.03)]; Y["lowerleg01" + y] = ["foot" + y, b3Bir([ay * 0.7, -1, i === 1 ? -0.07 * k : -0.015]), 0]; Y["foot" + y] = ["toe1-1" + y, null, 0];
  }
  for (const y of [".L", ".R"]) { const h = I.bas[I.no["foot" + y]], t = I.bas[I.no["toe1-1" + y]]; Y["foot" + y][1] = b3Bir([t[0] - h[0] + (y === ".L" ? 0.18 * k : 0), t[1] - h[1], t[2] - h[2]]); }
  return b3Matris(I, R, Y);
}
/* köşeleri işlemcide duruşa sokar (aksesuar ölçüsü için) */
function b3Poz(V, bi, bw, K) { const o = new Float32Array(V.length); for (let i = 0, j = 0; i < V.length; i += 3, j += 4) { const x = V[i], y = V[i + 1], z = V[i + 2]; for (let e = 0; e < 4; e++) { const w = bw[j + e] / 255; if (!w) continue; const b = bi[j + e] * 12; o[i] += w * (K[b] * x + K[b + 1] * y + K[b + 2] * z + K[b + 3]); o[i + 1] += w * (K[b + 4] * x + K[b + 5] * y + K[b + 6] * z + K[b + 7]); o[i + 2] += w * (K[b + 8] * x + K[b + 9] * y + K[b + 10] * z + K[b + 11]); } } return o; }
