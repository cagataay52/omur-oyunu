"use strict";
/* Mekân motoru: bir odada ya da sahnede birden çok kişi, eşya, duvar, lamba ve kamera.
   Çizim için karakter sahnesinin (b3S) motorunu ve tuvalini ödünç alır; kapanınca geri verir. */

const b3M = { acik: false, kisi: new Map(), sabit: [], duvar: [], t: 0, son: 0, raf: 0, kirli: 0, kalite: 1, yavas: 0, tem: null, parmak: new Map(), sira: 0 };
const b3MKam = () => ({ x: 0, y: 6, z: 0, don: 0.5, eg: 0.55, uz: 100 });
/* el: tuvalin konacağı kutu ; o: { her(dt), tikla(vurus), surukle(e, tip), zemin: renk, sinir } */
function b3MAc(el, o = {}) {
  const M = b3SMotor(); if (!M || M.gl.isContextLost()) return false; b3MKapat(true); M.mekan(); M.hafifle(); clearTimeout(b3S.bos); if (b3S.K) { b3S.K.sil(); b3S.K = null; b3S.an = ""; } b3S.el = null; b3S.ad = ""; b3S.istek = null; b3S.odunc = 1;
  const m = b3M; Object.assign(m, { acik: true, M, tv: b3S.tv, el, o, kam: b3MKam(), kamH: b3MKam(), isik: b3MIsik("gunduz"), isikH: b3MIsik("gunduz"), t: 0, son: 0, kirli: 3, perde: 0, yavas: b3S.yavas, kalite: Math.max(0.7, b3S.kalite), tem: null, once: 0, seyrek: 0, sabit: [], duvar: [], sil: [], gorT: [] }); m.kisi.clear(); m.parmak.clear();
  el.prepend(m.tv); b3MBagla(el); b3MCal(); return true;
}
function b3MKapat(sessiz) {
  const m = b3M; if (!m.acik) return; m.acik = false; m.sira++; if (m.raf) cancelAnimationFrame(m.raf); m.raf = 0; for (const k of m.kisi.values()) if (k.K) k.K.sil(); m.kisi.clear(); for (const a of m.sil) m.M.silAg(a); const M = m.M; if (M.esya) { for (const v of M.esya.values()) v.parca.forEach((x) => M.silAg(x.ag)); M.esya.clear(); }
  M.katKul.clear(); M.malTemiz(); b3DokuTemizle(M, new Set(), 12); M.hafifle(); M.boyut(2, 2); m.sabit = []; m.duvar = []; m.sil = []; if (m.birak) m.birak(); m.tv.remove(); b3S.odunc = 0; if (!sessiz && b3S.M === M) b3SBak();
}
/* ---------- ışık ---------- */
const B3M_ISIK = {
  gunduz: { yon: [-0.42, 0.95, 0.62], ir: [2.75, 2.55, 2.3], ton: [1.5, 1.5, 1.55], ark: [1, 1.1, 1.25, 0.5], lr: [0, 0, 0], poz: 0.42 },
  aksam: { yon: [-0.42, 0.95, 0.62], ir: [0.78, 0.72, 0.86], ton: [0.62, 0.58, 0.66], ark: [0.7, 0.8, 1.3, 0.4], lr: [1.5, 1.05, 0.62], poz: 0.52 },
  /* akşam lambayla aydınlanan oda; yüzler rahat seçilir */
  lamba: { yon: [-0.42, 0.95, 0.62], ir: [1.55, 1.25, 0.98], ton: [0.86, 0.76, 0.74], ark: [0.9, 0.8, 1.0, 0.5], lr: [1.3, 0.9, 0.52], poz: 0.52 },
  salon: { yon: [0.3, 0.9, 0.7], ir: [2.1, 1.75, 1.35], ton: [1.05, 0.92, 0.82], ark: [1.2, 0.9, 0.7, 0.7], lr: [1.1, 0.78, 0.45], poz: 0.46 },
  dis: { yon: [-0.5, 0.8, 0.45], ir: [3.5, 3.2, 2.75], ton: [1.35, 1.5, 1.75], ark: [0.9, 1.1, 1.4, 0.7], lr: [0, 0, 0], poz: 0.4 },
  gurub: { yon: [-0.75, 0.5, 0.45], ir: [3.3, 2.15, 1.25], ton: [1.0, 0.95, 1.1], ark: [1.5, 0.9, 0.6, 1], lr: [1.2, 0.8, 0.45], poz: 0.42 },
  gece: { yon: [-0.4, 0.9, 0.5], ir: [0.6, 0.72, 1.05], ton: [0.42, 0.46, 0.66], ark: [0.7, 0.9, 1.5, 0.7], lr: [1.6, 1.08, 0.6], poz: 0.54 },
  hastane: { yon: [-0.3, 1, 0.5], ir: [2.0, 2.05, 2.1], ton: [2.15, 2.25, 2.35], ark: [0.8, 1, 1.2, 0.4], lr: [0, 0, 0], poz: 0.4 },
};
const b3MIsik = (ad) => JSON.parse(JSON.stringify(B3M_ISIK[ad]));
const b3MKarI = (a, b, k) => { for (const y of ["yon", "ir", "ton", "ark", "lr"]) a[y].forEach((v, i) => (a[y][i] = v + (b[y][i] - v) * k)); a.poz += (b.poz - a.poz) * k; };
/* ---------- sabit parçalar ---------- */
/* g: { parca, mat, mer:[x,y,z], yar, ...} ; ekle: odaya, eşyaya, dekora */
function b3MSabit(parca, mat, o = {}) { const g = { parca, mat, d: [0, 0], ...o }; b3M.sabit.push(g); b3M.kirli = Math.max(b3M.kirli, 2); return g; }
const b3MSabitSil = (g) => { b3M.sabit = b3M.sabit.filter((x) => x !== g); b3M.kirli = 2; };
const b3MYap = (f) => { const y = b3EYap(); f(y); const p = b3EParca(b3M.M, y); b3M.sil.push(...p.map((x) => x.ag)); return p; };
/* eşya koyar; mat yerine x, z, a verilir. O: b3EKur ayarları */
function b3MEsya(ad, x, z, a = 0, O = {}, o = {}) { const e = b3EKur(b3M.M, ad, O), y = o.y || 0, s = o.s || 1, [w, d, h] = e.ol; return b3MSabit(e.parca, b3EMat(x, z, a, y, s), { ad, x, z, a, y, s, O, ol: e.ol, mer: [x, y + (h * s) / 2, z], yar: Math.hypot(w, d, h) * s * 0.6, ...o }); }
function b3MTasi(g, x, z, a, y = g.y || 0) { Object.assign(g, { x, z, a, y }); g.mat = b3EMat(x, z, a, y, g.s || 1); g.mer = [x, y + (g.ol[2] * (g.s || 1)) / 2, z]; b3M.kirli = Math.max(2, b3M.kirli); }
/* çevre kapanması: verilen alıcılar için, merkez çevresindeki her şeyi engel sayar */
function b3MKapan(alan, mer, gen, N = 40, veren) { const V = veren || b3M.sabit.filter((g) => !g.kapsiz && Math.hypot(g.mer ? g.mer[0] - mer[0] : 0, g.mer ? g.mer[2] - mer[2] : 0) < gen + (g.yar || 0) * 0.6); if (!alan.length) return; b3M.M.kapanmaG(alan, V, mer, gen, N, 0.06); }
/* aynı hesap, ekran kartını boğmadan: küçük parçalarla, her parçada kartın bitirmesi beklenir */
async function b3MKapanS(alan, mer, gen, N = 40, veren) { const m = b3M, M = m.M, s = m.sira, V = veren || m.sabit.filter((g) => !g.kapsiz && Math.hypot(g.mer ? g.mer[0] - mer[0] : 0, g.mer ? g.mer[2] - mer[2] : 0) < gen + (g.yar || 0) * 0.6); if (!alan.length || !(await M.derlendi()) || m.sira !== s) return false; const ok = await M.kapanmaS(alan, V, mer, gen, N, 0.06, () => m.sira === s && b3S.M === M); m.kirli = Math.max(m.kirli, 2); return ok; }
/* ---------- kişiler ---------- */
/* yerin son görünümünü sayfadaki kart için küçük bir resme alır; kapanışı bekletmez */
function b3MKapak(ok) { try { if (!b3M.acik || b3M.M.gl.isContextLost()) return; b3MCiz(); const a = b3M.tv, k = Math.min(1, 640 / a.width), c = b3Tuv(Math.max(1, Math.round(a.width * k)), Math.max(1, Math.round(a.height * k))); c.getContext("2d").drawImage(a, 0, 0, c.width, c.height); b3Url(c, "image/webp", 0.8).then((u) => { c.width = c.height = 0; if (u) { ok(u); sayfaYenile(); } }); } catch (e) {} }
/* o: { gor, yas, cins, av, boy (cm), x, z, a, poz, pa } → söz; kişi nesnesi hemen döner, gövde hazır olunca görünür */
function b3MKisi(id, o) {
  const m = b3M; let k = m.kisi.get(id); if (k && k.K) return Promise.resolve(k); const no = m.kisi.size; k = { id, no: no * 1.7, x: 0, z: 0, y: 0, a: 0, s: 1, poz: "ayakta", pa: {}, faz: 0, P: null, P0: null, pt: 1, ps: 0.45, yol: null, d: [0, 0, 0, 0, 0], dH: [0, 0.12, 0, 0, 0], bY: 0, bP: 0, gY: 0, gP: 0, bak: null, konus: 0, kirp: 1 + Math.random() * 3, kirpma: 0, hiz: 11, ...o }; m.kisi.set(id, k); const s0 = m.sira;
  k.soz = (async () => { const t = b3Tarif(JSON.parse(JSON.stringify(o.gor)), o.yas, o.cins, { mutluluk: 60, ...(o.av || {}) }); if (o.tarif) o.tarif(t); t.mimik = 1; const ay = b3Ay(); if (id === "ben" && !o.kucuk) t.kg = 0.5; else if (ay.kc) t.kc = ay.kc; else t.kg = 0.5; if (t.kisa && t.kisa.kiv) t.kisa.boy *= 0.95;
    while (b3S.kuruyor && !b3M.kuyr) await new Promise((r) => setTimeout(r, 20)); const once = m.kuyr || Promise.resolve(); let bit; m.kuyr = new Promise((r) => (bit = r)); await once; let K; try { if (s0 !== m.sira) return null; K = await b3Kur(m.M, t); } finally { bit(); if (s0 !== m.sira) { if (K) K.sil(); } } if (s0 !== m.sira || !m.kisi.has(id)) { if (K && s0 === m.sira) K.sil(); return null; }
    const kem = b3Durus(K.isk, 0, {}), ol = K.olcu, G = [{ parca: K.parca, kemik: kem }]; b3SZemin(m.M, K); /* gölgelik hesabı karelere yayılır, yürürken takılma olmaz */ await m.M.derlendi(); if (s0 === m.sira) await m.M.kapanmaS(G, G, [0, ol.alt + ol.boy / 2, 0], ol.boy * 0.56, 32, 0.03, () => s0 === m.sira && b3S.M === m.M); if (s0 !== m.sira || !m.kisi.has(id)) { K.sil(); return null; } for (const x of K.parca) if (x.tur === "tuy") x.kat = Math.max(5, Math.round(x.kat * 0.62)); const z = K.parca.find((x) => x.tur === "zemin"); z.yumusak = 0; k.golge = z;
    k.K = K; k.o = b3DOlcu(K); k.s = o.boy ? o.boy / 10 / ol.boy : 1; k.boy = ol.boy * k.s; k.P = null; b3DGun(k, 0.001); k.P0 = null; k.pt = 1; m.kirli = Math.max(m.kirli, 3); await new Promise((r) => setTimeout(r, 0)); return k; })();
  /* görüntü kaybında yer zaten yeniden açılır; yoldan geçen birinin dosyası inmezse o kişi gelmez, gerisi sürer */
  return (k.soz = k.soz.catch((e) => { if (e.kayip || s0 !== m.sira) return null; if (window.b3Izle) console.log("b3 mekan kisi", e.stack); if (id === "ben") throw e; if (m.kisi.get(id) === k) m.kisi.delete(id); return null; }));
}
function b3MKisiSil(id) { const k = b3M.kisi.get(id); if (!k) return; b3M.kisi.delete(id); if (k.K) k.K.sil(); b3M.kirli = 2; }
/* yeni duruş: eskisinden yumuşak geçer */
function b3MPoz(k, ad, pa = {}, sure = 0.55) { if (!k) return; if (k.P) { k.P0 = k.P.slice(); k.pt = 0; k.ps = sakinHareket() ? 0.01 : sure; } k.poz = ad; k.pa = pa; }
/* konuma kayarak geçer (oturma, kalkma, sarılma) */
const b3MKay = (k, x, z, a, sure = 0.7, y = 0) => new Promise((ok) => { if (sakinHareket()) sure = 0.02; k.yol = null; k.kay = { x0: k.x, z0: k.z, a0: k.a, y0: k.y, x, z, a: k.a + b3Sar1(a - k.a), y, t: 0, s: sure, ok }; });
/* noktalardan yürür; bitince söz tutulur */
function b3MYuru(k, L, o = {}) { if (k.yolOk) k.yolOk(false); k.kay = null; return new Promise((ok) => { if (!L.length) return ok(true); if (sakinHareket() && !o.zorla) { const p = L[L.length - 1], q = L[L.length - 2] || [k.x, k.z]; k.a = Math.atan2(p[0] - q[0], p[1] - q[1]); [k.x, k.z] = p; b3M.kirli = 2; return ok(true); } k.yol = L.slice(); k.yolOk = ok; k.hiz = (o.hiz || (o.kos ? 26 : k.yas < 6 ? 8 : k.yas > 70 ? 7.5 : 11)); if (k.poz !== "yuru") b3MPoz(k, "yuru", { kos: o.kos, adim: o.adim }, 0.3); }); }
const b3MDur = (k) => { if (k.yolOk) { k.yolOk(false); k.yolOk = null; } k.yol = null; k.kay = null; if (k.poz === "yuru") b3MPoz(k, "ayakta"); };
const b3MIfade = { normal: [0.12, 0, 0], gul: [1.25, 0, 0], sicak: [0.62, 0, 0], uzgun: [0, 0.9, 0], agla: [0, 1, 0.1], kizgin: [0, 0.1, 0.95], ciddi: [0, 0.12, 0.25], saskin: [0.1, 0.25, 0] };
const b3MYuz = (k, ad) => { if (!k) return; const v = b3MIfade[ad] || b3MIfade.normal; k.dH = [0, v[0], 0, v[1], v[2]]; k.goz = ad === "agla" ? 0.45 : ad === "gul" ? 0.12 : 0; };
/* dünya noktası → kişinin kendi uzayı ve tersi */
const b3MIc = (k, p) => { const x = p[0] - k.x, y = p[1] - k.y, z = p[2] - k.z, c = Math.cos(k.a), s = Math.sin(k.a); return [(c * x - s * z) / k.s, y / k.s + k.o.alt, (s * x + c * z) / k.s]; };
const b3MKemik = (k, ad, yer) => { const p = b3DNokta(k.O, k.K.isk, ad, yer), c = Math.cos(k.a), s = Math.sin(k.a); return [k.x + (c * p[0] + s * p[2]) * k.s, k.y + (p[1] - k.o.alt) * k.s, k.z + (-s * p[0] + c * p[2]) * k.s]; };
function b3DGun(k, dt) {
  const m = b3M, sakin = sakinHareket() || m.yavas, t = sakin && k.poz !== "yuru" ? 0.6 : m.t; let hareket = 0;
  if (k.kay) { const q = k.kay; q.t += dt / q.s; const e = Math.min(1, q.t), f = e * e * (3 - 2 * e); k.x = q.x0 + (q.x - q.x0) * f; k.z = q.z0 + (q.z - q.z0) * f; k.y = q.y0 + (q.y - q.y0) * f; k.a = q.a0 + (q.a - q.a0) * f; hareket = 1; if (e >= 1) { k.kay = null; k.a = b3Sar1(k.a); q.ok(true); } }
  if (k.yol) { hareket = 1; const p = k.yol[0], dx = p[0] - k.x, dz = p[1] - k.z, u = Math.hypot(dx, dz), ha = Math.atan2(dx, dz), f = b3Sar1(ha - k.a), sn = k.yol.length === 1, ad = k.hiz * dt * Math.max(0.15, 1 - Math.min(1, Math.abs(f) / 1.3)) * (sn ? Math.min(1, 0.3 + u / 7) : 1); k.a += Math.sign(f) * Math.min(Math.abs(f), dt * 6.5); if (u > 0.01) { const g = Math.min(ad, u); k.x += (dx / u) * g; k.z += (dz / u) * g; k.faz += (g / k.s) * (Math.PI / (2 * (k.o.l1 + k.o.l2) * Math.sin(k.pa.kos ? 0.62 : k.pa.adim || 0.43))); } if (u <= Math.max(0.12, ad)) { k.yol.shift(); if (!k.yol.length) { k.yol = null; const ok = k.yolOk; k.yolOk = null; b3MPoz(k, "ayakta", {}, 0.35); if (ok) ok(true); } } }
  if (!k.K) return hareket;
  const T = b3DDuz(k, (B3D[k.poz] || B3D.ayakta)(k, t + k.no, k.pa)); if (k.P0 && k.pt < 1) { k.pt = Math.min(1, k.pt + dt / k.ps); hareket = 1; const e = k.pt * k.pt * (3 - 2 * k.pt); for (let i = 0; i < T.length; i++) T[i] = k.P0[i] + (T[i] - k.P0[i]) * e; if (k.pt >= 1) k.P0 = null; } k.P = T;
  /* bakış: başka bir kişiye, noktaya ya da kameraya döner */
  let hY = 0, hP = 0; const B = typeof k.bak === "string" ? (k.bak === "kamera" ? m.goz : (() => { const q = m.kisi.get(k.bak); return q && q.K && q.O ? b3MKemik(q, "head", [0, q.o.goz, q.o.yuz]) : null; })()) : k.bak;
  if (B && k.O && k.poz !== "yuru") { const b = b3DNokta(k.O, k.K.isk, "head", [0, k.o.goz, k.K.olcu.bas[2]]), L = b3MIc(k, B), d = [L[0] - b[0], L[1] - b[1], L[2] - b[2]], h = Math.hypot(d[0], d[2]); hY = Math.atan2(d[0], d[2]); hP = -Math.atan2(d[1], h); hY = Math.abs(hY) > 2.2 ? 0 : Math.max(-1.15, Math.min(1.15, hY)); hP = Math.max(-0.5, Math.min(0.6, hP)); }
  const kk = 1 - Math.exp(-dt * 6), gz = Math.max(-0.32, Math.min(0.32, hY - k.bY)); k.bY += (hY * 0.78 - k.bY) * kk; k.bP += (hP * 0.75 - k.bP) * kk; k.gY += (gz - k.gY) * Math.min(1, kk * 2); k.gP += (hP * 0.25 - k.gP) * kk;
  k.O = b3DMat(k, T, t); const c = Math.cos(k.a) * k.s, s = Math.sin(k.a) * k.s; k.kem = k.ust ? k.ust(k) : b3DKoy(k.O, [c, 0, s, k.x, 0, k.s, 0, k.y - k.o.alt * k.s, -s, 0, c, k.z], k.kem); k.golge.gizli = /^(otur|uzan|masada|tus|konusOtur|alkisOtur)$/.test(k.poz) || !!k.ust || k.y > 0.5;
  /* yüz: göz kırpma, ifade, konuşma */
  if (k.kirpma > 0) k.kirpma -= dt * 6.5; else if (m.t > k.kirp) { k.kirpma = 1; k.kirp = m.t + 1.8 + Math.random() * 3.6; } const e2 = 1 - Math.exp(-dt * 5); for (const i of [1, 3, 4]) k.d[i] += (k.dH[i] - k.d[i]) * e2; const kn = m.t < k.konus ? Math.max(0, Math.sin(m.t * 17 + k.no) * 0.5 + Math.sin(m.t * 9.3) * 0.5 + 0.2) * (0.6 + 0.4 * Math.sin(m.t * 3.1)) : 0; k.d[2] += (kn - k.d[2]) * Math.min(1, dt * 22); k.d[0] = Math.max(k.goz || 0, k.kirpma > 0 && !sakin ? Math.sin(Math.min(1, k.kirpma) * Math.PI) : 0, k.uyku ? 1 : 0); if (m.t < k.konus) hareket = 1; return hareket || k.poz === "yuru";
}
/* ---------- döngü ---------- */
const b3MCal = () => { if (b3M.acik && !b3M.raf) b3M.raf = requestAnimationFrame(b3MDon); };
function b3MDon(z) {
  const m = b3M; m.raf = 0; if (!m.acik || document.hidden) return; if (!m.son) m.son = z - 16; const ara = z - m.son; let dt = Math.min(0.1, ara / 1000); if (m.seyrek && !m.parmak.size && (m.seyrek > 1e9 || z < m.seyrek)) return b3MCal(); if (!m.o.surekli && z - m.son < (m.yavas ? 60 : 15)) return b3MCal(); m.son = z; const a = performance.now(), c = m.say; b3MAdim(dt, 1); if (m.say !== c) { if (m.once && !m.yavas && !m.seyrek) b3Tempo(m, ara, performance.now() - a); m.once = 1; /* kurulum sürerken: önceki kare bitmeden yenisi istenmez, ekran kartının çoğu kuruluma kalır */ if (m.seyrek) { const s = m.sira; m.seyrek = 1e10; m.M.nefes().then(() => { if (m.sira === s && m.seyrek) m.seyrek = performance.now() + Math.min(900, 120 + (performance.now() - a) * 3); }); } } else m.once = 0; b3MCal();
}
const b3MGoz = () => { const { kam } = b3M; return (b3M.goz = [kam.x + Math.sin(kam.don) * Math.cos(kam.eg) * kam.uz, kam.y + Math.sin(kam.eg) * kam.uz, kam.z + Math.cos(kam.don) * Math.cos(kam.eg) * kam.uz]); };
function b3MDuvarlar(dt) {
  const m = b3M;
  /* duvar: kamera ile odak arasında kalanlar alçalır */
  const goz = m.goz, kam = m.kam, dk = 1 - Math.exp(-dt * 9); for (const d of m.duvar) { const g = (goz[0] - d.c[0]) * d.n[0] + (goz[2] - d.c[2]) * d.n[2], o = ((d.od ? d.od[0] : kam.x) - d.c[0]) * d.n[0] + ((d.od ? d.od[2] : kam.z) - d.c[2]) * d.n[2], h = d.hep ? 1 : g * o < 0 || (d.on && g < 0) ? d.al || 0.05 : 1; d.h = d.h == null ? h : d.h + (h - d.h) * (sakinHareket() ? 1 : dk); if (Math.abs(h - d.h) > 0.004) m.kirli = Math.max(m.kirli, 2); else d.h = h; for (const x of d.g) { x.mat = Float32Array.from([1, 0, 0, 0, 0, d.h, 0, 0, 0, 0, 1, 0]); } for (const x of d.asili || []) x.gizli = d.h < 0.6; }
}
function b3MAdim(dt, ciz) {
  const m = b3M; m.t += dt; let h = 0; if (m.o.her) m.o.her(dt); for (const k of m.kisi.values()) if (b3DGun(k, dt)) h = 1; const sakin = sakinHareket(), kk = sakin ? 1 : 1 - Math.exp(-dt * (m.kamHiz || 4.5)); let f = 0;
  for (const e of ["x", "y", "z", "eg", "uz"]) { const d = m.kamH[e] - m.kam[e]; f = Math.max(f, Math.abs(d)); m.kam[e] += d * kk; } { const d = m.kamH.don - m.kam.don; f = Math.max(f, Math.abs(d) * 10); m.kam.don += d * kk; } b3MKarI(m.isik, m.isikH, sakin ? 1 : 1 - Math.exp(-dt * 2.5)); if (f > 0.02) h = 1; b3MGoz(); b3MDuvarlar(dt);
  if (!ciz || m.perde) return; if (sakin && !h && m.kirli < 1 && !m.parmak.size && !m.o.surekli) return; if (m.kirli > 0) m.kirli--; b3MCiz();
}
function b3MCiz() {
  const m = b3M, { M, el, kam } = m, W = Math.max(1, el.clientWidth), H = Math.max(1, el.clientHeight), ay = b3Ay(), dpr = Math.min(window.devicePixelRatio || 1, ay.dpr), k = Math.min(1, Math.sqrt(ay.px / Math.max(1, W * H * dpr * dpr))) * m.kalite; m.say = (m.say || 0) + 1; M.boyut(Math.max(2, Math.round(W * dpr * k)), Math.max(2, Math.round(H * dpr * k)));
  const ya = m.yatay || 0.62, aci = Math.min(1.02, 2 * Math.atan((Math.tan(ya / 2) * H) / W)), goz = b3MGoz(), hedef = [kam.x, kam.y, kam.z]; m.aci = aci;
  const GR = [], il = b3Bir([hedef[0] - goz[0], hedef[1] - goz[1], hedef[2] - goz[2]]), ko = Math.hypot(Math.tan(aci / 2), (Math.tan(aci / 2) * W) / H), kc = Math.cos(Math.atan(ko)), ks = Math.sin(Math.atan(ko));
  const uz_ = m.o.uzaklik; for (const g of m.sabit) { if (g.gizli) continue; if (g.mer && g.yar) { const v = [g.mer[0] - goz[0], g.mer[1] - goz[1], g.mer[2] - goz[2]], l = b3Nok(v, il), r = Math.sqrt(Math.max(0, b3Nok(v, v) - l * l)); if (l < -g.yar || r * kc - l * ks > g.yar || (uz_ && l > uz_ + g.yar * 9)) continue; g.uz_ = l - g.yar; } else g.uz_ = 0; GR.push(g); } /* yakındakiler önce: arkada kalan pikseller boşuna boyanmaz */ GR.sort((p, q) => p.uz_ - q.uz_);
  for (const q of m.kisi.values()) if (q.K && q.kem && !q.gizli) { if (uz_) { const v = [q.x - goz[0], q.y + 8 - goz[1], q.z - goz[2]], l = b3Nok(v, il), r = Math.sqrt(Math.max(0, b3Nok(v, v) - l * l)); if (l < -11 || r * kc - l * ks > 11 || l > uz_ + 240) continue; } GR.push({ parca: q.K.parca, kemik: q.kem, d: q.d }); }
  const I = m.isik, gn = m.gen || 40, c = m.golC || hedef; M.ciz({ grup: GR, goz, hedef, aci, yakin: m.o.yakin ? Math.min(m.o.yakin, kam.uz * 0.25) : Math.max(1.2, kam.uz * 0.25), uzak: m.o.uzak || kam.uz * 2 + 260, isik: I.yon, merkez: [c[0], 6, c[2]], gen: gn, sapma: 9.5 / gn * 1.6, ir: I.ir, ton: I.ton, ark: I.ark, poz: I.poz, lamba: m.lamba && I.lr[0] > 0.02 ? m.lamba.slice(0, 4) : [], lambaR: I.lr });
  if (m.sonra) m.sonra(W, H);
}
/* dünya noktası → ekran (px) */
function b3MEkran(p) { const m = b3M, W = m.el.clientWidth, H = m.el.clientHeight, v = b3Carp(b3Pers(m.aci || 0.6, W / H, 1, 1000), b3Bak(m.goz || [0, 0, 1], [m.kam.x, m.kam.y, m.kam.z])), q = [0, 1, 3].map((r) => v[r] * p[0] + v[4 + r] * p[1] + v[8 + r] * p[2] + v[12 + r]); return [(q[0] / q[2] * 0.5 + 0.5) * W, (0.5 - q[1] / q[2] * 0.5) * H, q[2]]; }
/* ekran → ışın */
function b3MIsin(x, y) { const m = b3M, r = m.el.getBoundingClientRect(), nx = ((x - r.left) / r.width) * 2 - 1, ny = 1 - ((y - r.top) / r.height) * 2, g = m.goz, z = b3Bir([m.kam.x - g[0], m.kam.y - g[1], m.kam.z - g[2]]), sx = b3Bir(b3Cap(z, [0, 1, 0])), sy = b3Cap(sx, z), t = Math.tan(m.aci / 2); return [g, b3Bir([0, 1, 2].map((e) => z[e] + sx[e] * nx * t * (r.width / r.height) + sy[e] * ny * t))]; }
const b3MYer = (x, y, h = 0) => { const [g, d] = b3MIsin(x, y); if (d[1] > -0.02) return null; const t = (h - g[1]) / d[1]; return [g[0] + d[0] * t, g[2] + d[2] * t, t]; };
/* neye dokunuldu: kişi, eşya ya da zemin */
function b3MVur(x, y, yalniz) {
  const m = b3M, [g, d] = b3MIsin(x, y); let en = 1e9, s = null;
  for (const k of m.kisi.values()) { if (yalniz || !k.K || !k.kem || k.gizli || k.dokunma) continue; const a = b3MKemik(k, "head", [0, k.o.bas + 0.8, 0]), b = k.y > 0.5 || k.poz === "uzan" ? b3MKemik(k, "foot.L") : [k.x, k.y, k.z], r = Math.max(1.5, 2 * k.s); for (let i = 0; i <= 8; i++) { const p = [0, 1, 2].map((e) => a[e] + ((b[e] - a[e]) * i) / 8), v = p.map((q, e) => q - g[e]), t = b3Nok(v, d), u = Math.sqrt(Math.max(0, b3Nok(v, v) - t * t)); if (u < r && t < en) { en = t - 2; s = { kisi: k, t }; } } }
  for (const q of m.sabit) { if (!q.sec || q.gizli || (yalniz && q !== yalniz)) continue; const c = Math.cos(q.a || 0), z = Math.sin(q.a || 0), don = (v) => [c * v[0] - z * v[2], v[1], z * v[0] + c * v[2]], o = don([g[0] - q.x, g[1] - (q.y || 0), g[2] - q.z]), e = don(d), h = [q.ol[0] / 2, q.ol[2], q.ol[1] / 2]; let a = -1e9, b = 1e9; for (let i = 0; i < 3; i++) { const lo = i === 1 ? 0 : -h[i], hi = i === 1 ? Math.max(0.4, h[1]) : h[i], t1 = (lo - o[i]) / (e[i] || 1e-9), t2 = (hi - o[i]) / (e[i] || 1e-9); a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); } if (a <= b && a > 0 && a < en) { en = a; s = { esya: q, t: a }; } }
  const y0 = b3MYer(x, y); return s || (y0 ? { yer: [y0[0], y0[1]] } : null);
}
/* ---------- dokunma ---------- */
function b3MBagla(el) {
  const m = b3M, P = m.parmak; let ilk = null, ar = 0, uz0 = 0, orta = null, sur = false; const kay = (dx, dy) => { const u = (m.kam.uz * Math.tan(m.aci / 2) * 2) / el.clientHeight, c = Math.cos(m.kam.don), s = Math.sin(m.kam.don); m.kamH.x += (-dx * c - (dy * s) / Math.max(0.35, Math.sin(m.kam.eg))) * u; m.kamH.z += (dx * s - (dy * c) / Math.max(0.35, Math.sin(m.kam.eg))) * u; if (m.o.sinir) m.o.sinir(m.kamH); };
  const D = { pointerdown: (e) => { if (e.target.closest("button,[data-dur]") || !m.goz) return; P.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (P.size === 1) { ilk = [e.clientX, e.clientY, e.timeStamp]; sur = !!(m.o.surukle && m.o.surukle(e, "bas")); } else { ilk = null; if (sur) { m.o.surukle(e, "bit"); sur = false; } const [a, b] = [...P.values()]; ar = Math.hypot(a[0] - b[0], a[1] - b[1]); uz0 = m.kamH.uz; orta = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } b3MCal(); },
    pointermove: (e) => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; m.kirli = Math.max(m.kirli, 2); if (sur) return void m.o.surukle(e, "sur"); if (m.o.kilit) return; if (P.size === 2) { const [a, b] = [...P.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]), o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; m.kamH.uz = Math.max(m.enAz || 40, Math.min(m.enCok || 400, (uz0 * ar) / Math.max(20, u))); kay(o[0] - orta[0], o[1] - orta[1]); orta = o; } else if (!ilk || Math.hypot(e.clientX - ilk[0], e.clientY - ilk[1]) > 7) { ilk = null; m.kamH.don -= dx * 0.0085; m.kam.don -= dx * 0.004; m.kamH.eg = Math.max(0.12, Math.min(1.25, m.kamH.eg + dy * 0.006)); } b3MCal(); },
    pointerup: (e) => { if (!P.delete(e.pointerId)) return; if (sur) { sur = false; m.o.surukle(e, "bit"); return; } if (ilk && e.timeStamp - ilk[2] < 600 && m.o.tikla) m.o.tikla(b3MVur(e.clientX, e.clientY), e); ilk = null; m.kirli = 2; b3MCal(); }, pointercancel: (e) => { P.delete(e.pointerId); ilk = null; if (sur) { sur = false; m.o.surukle(e, "bit"); } },
    wheel: (e) => { if (m.o.kilit) return; e.preventDefault(); m.kamH.uz = Math.max(m.enAz || 40, Math.min(m.enCok || 400, m.kamH.uz * Math.exp(e.deltaY * 0.0012))); b3MCal(); },
    keydown: (e) => { if (e.target !== el || m.o.kilit) return; const k = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (k) { e.preventDefault(); m.kamH.don += k[0]; m.kamH.eg = Math.max(0.12, Math.min(1.25, m.kamH.eg + k[1])); } else if (e.key === "+" || e.key === "-") m.kamH.uz = Math.max(m.enAz || 40, Math.min(m.enCok || 400, m.kamH.uz * (e.key === "+" ? 0.85 : 1.18))); m.kirli = 3; b3MCal(); } };
  for (const [k, f] of Object.entries(D)) el.addEventListener(k, f, k === "wheel" ? { passive: false } : undefined); m.birak = () => { for (const [k, f] of Object.entries(D)) el.removeEventListener(k, f); };
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && b3M.acik) { b3M.son = 0; b3M.once = 0; b3M.kirli = 4; b3MCal(); } }); window.addEventListener("resize", () => { if (b3M.acik) { b3M.kirli = 3; b3MCal(); } });
/* kamera: hedef nokta, görünmesi gereken en ve boy (dm) */
function b3MKamera(o, hemen) { const m = b3M, W = Math.max(1, m.el.clientWidth), H = Math.max(1, m.el.clientHeight), ya = (m.yatay = o.yatay || m.yatay || 0.62), aci = Math.min(1.02, 2 * Math.atan((Math.tan(ya / 2) * H) / W)), uz = Math.max(o.en ? o.en / 2 / (Math.tan(aci / 2) * (W / H)) : 0, o.boy ? o.boy / 2 / Math.tan(aci / 2) : 0) || m.kamH.uz, h = o.h || [m.kamH.x, m.kamH.y, m.kamH.z]; let don = o.don == null ? m.kamH.don : o.don; if (!hemen) don = m.kam.don + b3Sar1(don - m.kam.don); Object.assign(m.kamH, { x: h[0], y: h[1], z: h[2], don, eg: o.eg == null ? m.kamH.eg : o.eg, uz }); if (!m.aci) m.aci = aci; if (hemen) Object.assign(m.kam, m.kamH); m.kirli = 3; b3MCal(); }
