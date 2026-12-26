"use strict";
/* Herkesin portresi: avatar() önce eski çizimi basar, 3B portre arka planda çizilince yerine geçer.
   Çizilenler bellekte ve (varsa) tarayıcının kendi deposunda saklanır; aynı yüz ikinci kez çizilmez. */

const B3_PSURUM = 5, B3F = new Map(), B3O = new Map(), B3Q = new Map();
let b3PVar, b3PKapali = false, b3PCalis = false;
/* aygıt destekliyor mu? (bir kez bakılır) */
const b3Yazilim = (a) => /swiftshader|llvmpipe|software|basic render/i.test(a) && !window.b3Zorla;
/* bu aygıtta 3B çizilebilir mi? Küçük bir deneme tuvaliyle bir kez bakılır; asıl motor ilk çizimde kurulur */
const b3Var = () => { if (b3PKapali) return false; if (b3PVar === undefined) { b3PVar = false; try { const c = document.createElement("canvas"); c.width = c.height = 1; const g = window.WebGL2RenderingContext ? c.getContext("webgl2") : null; if (g) { const x = g.getExtension("WEBGL_debug_renderer_info"); b3KademeBul(String((x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "") || g.getParameter(g.RENDERER) || "")); b3PVar = !b3Yazilim(b3Kad.gpu) && (g.getParameter(g.MAX_VERTEX_UNIFORM_VECTORS) || 0) >= 220; const y = g.getExtension("WEBGL_lose_context"); if (y) y.loseContext(); } } catch (e) {} } return b3PVar; };
const b3Dilim = (yas) => (yas < 3 ? Math.floor(yas * 2) / 2 : yas < 20 ? yas : Math.floor(yas / 3) * 3 + 1);
function b3Anahtar(g, yas, cins, o) {
  const m = o.mutluluk == null ? 62 : o.mutluluk, v = o.vki && yas >= 13 ? Math.round(o.vki / 2.5) * 2.5 : 0;
  return JSON.stringify([B3_PSURUM, b3Yz(g), g.eb || 0, g.ten, g.sac, g.tip, g.goz, g.ortu ? g.ortuR || 1 : 0, g.sakal ? g.bicim || 1 : 0, g.gz || (g.gozluk ? 1 : 0), g.boya || 0, g.ekim || 0, o.olu ? 0 : g.giy ? [g.giy.t, g.giy.r, ...(g.giy.u ? [g.giy.u] : [])] : 0, g.aks && !o.olu ? g.aks : 0, g.renk, b3Dilim(yas), cins, o.kiyafet || 0, v, m < 20 ? 0 : m < 35 ? 1 : m < 55 ? 2 : m < 80 ? 3 : 4, o.olu ? 1 : 0, ...(g.yo ? [g.yo] : []), ...(g.ks ? ["ks" + g.ks] : []), ...(g.aksU && Object.keys(g.aksU).length ? ["m" + JSON.stringify(g.aksU)] : []), ...((g.mk || g.pr || g.dv) && !o.olu ? ["s" + JSON.stringify([g.mk || 0, g.pr || 0, (g.dv || []).filter((x) => x.y === "boyun")])] : [])]);
}
/* parmak ekrandayken ya da sayfa kayarken portre çizilmez: çizim boş anı bekler */
let b3Dok = 0; for (const t of ["pointerdown", "pointermove", "touchmove", "scroll", "wheel"]) addEventListener(t, () => { b3Dok = performance.now(); }, { capture: true, passive: true });
const b3Bos = async () => { for (let i = 0; i < 25 && performance.now() - b3Dok < 260; i++) await new Promise((r) => setTimeout(r, 90)); };
/* tarayıcı deposu (yoksa sessizce atlanır) */
const b3Depo = (() => { let d; const ac = () => d || (d = new Promise((ok) => { try { const r = indexedDB.open("omur-portre", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); setTimeout(() => ok(null), 1500); } catch (e) { ok(null); } })); const is = async (kip, f) => { const b = await ac(); if (!b) return null; return new Promise((ok) => { try { const t = b.transaction("p", kip), r = f(t.objectStore("p")); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); t.onabort = () => ok(null); } catch (e) { ok(null); } }); }; return { al: (k) => is("readonly", (s) => s.get(k)), yaz: async (k, v) => { const n = await is("readonly", (s) => s.count()); if (n > 500) await is("readwrite", (s) => s.clear()); return is("readwrite", (s) => s.put(v, k)); } }; })();

/* portrenin çizimdeki yeri: eski çizimlerle aynı göz ve çene hizası (kep, duvak, kulaklık otursun) */
function b3PIc(url, o, id) {
  const bg = o.bg || "#e4ded2", kirp = o.kirp === false ? "" : ` clip-path="url(#${id})"`, dk = o.dikey ? '<rect width="100" height="100"/>' : '<circle cx="50" cy="50" r="50"/>';
  return `<defs><clipPath id="${id}">${dk}</clipPath><radialGradient id="${id}s" cx=".5" cy=".38" r=".62"><stop stop-color="#fff" stop-opacity=".30"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs><g${kirp}>${o.bg === false ? "" : `<rect width="100" height="101" fill="${bg}"/><rect width="100" height="101" fill="url(#${id}s)"/>`}<image href="${url}" x="0" y="0" width="100" height="100"/></g>`;
}
let b3Say = 0;
const _avatarB3 = avatar;
/* 3B yokken: yeni kesim ve giysilerin eski çizimdeki en yakın karşılığı */
const B3_ESKI = { E: { 8: 0, 9: 4, 10: 3, 11: 7, 12: 0, 13: 1, 14: 1, 15: 4, 16: 0, 17: 2, 18: 5, 19: 2, 20: 4, 21: 3 }, K: { 8: 0, 9: 2, 10: 7, 11: 3, 12: 3, 13: 0, 14: 2, 15: 6, 16: 2, 17: 7, 18: 4, 19: 0, 20: 1, 21: 1, 22: 5, 23: 1, 24: 4, 25: 3, 26: 5, 27: 1 }, bicim: { kutu: "tam", dervis: "uzun", viking: "uzun", sivri: "keci", capa: "keci", balbo: "keci", cene: "keci", serit: "kirli", favori: "kirli", favbiyik: "biyik", kalem: "biyik", badem: "biyik", pos: "biyik", pala: "biyik", burma: "biyik", nal: "biyik", dudak: "kirli" }, giy: { tunik: "elbise", yazlik: "elbise", kokteyl: "abiye", salopet: "tisort", sabahlik: "kapson", polo: "tisort", sweat: "kapson", puf: "kot" } };
const b3Eski = (g, cins) => { if (!g) return g; const t = B3_ESKI[cins] && B3_ESKI[cins][g.tip], y = g.giy && B3_ESKI.giy[g.giy.t], b = g.bicim && B3_ESKI.bicim[g.bicim]; return t == null && !y && !b ? g : { ...g, ...(b ? { bicim: b } : {}), ...(t == null ? {} : { tip: t }), ...(y ? { giy: { t: y, r: g.giy.r } } : {}) }; };
avatar = function (g, yas, cins, o = {}) {
  if (!g || !b3Var()) return _avatarB3(b3Eski(g, cins), yas, cins, o);
  if (o.askida) return b3Askida(g.giy.t, g.giy.r, cins);
  let an; try { an = b3Anahtar(g, yas, cins, o); } catch (e) { return _avatarB3(b3Eski(g, cins), yas, cins, o); }
  const id = "b3p" + ++b3Say, url = B3F.get(an), oo = { bg: o.bg, kirp: o.kirp, dikey: o.dikey };
  const vb = o.vb ? o.vb : o.dikey ? "18 13 64 80" : o.bg === false ? "0 0 100 100" : "12 14 76 76";
  if (url) { B3F.delete(an); B3F.set(an, url); return `<svg viewBox="${vb}" class="av ${o.olu ? "gri" : ""}" aria-hidden="true"${o.dikey ? ' preserveAspectRatio="xMidYMid slice"' : ""}>${b3PIc(url, oo, id)}</svg>`; }
  if (!B3Q.has(an)) B3Q.set(an, { f: () => b3Tarif(gk, b3Dilim(yas), cins, o), kd: "portre", cins, yas: b3Dilim(yas), bek: [] }); else { const q = B3Q.get(an); B3Q.delete(an); B3Q.set(an, q); }
  const gk = JSON.parse(JSON.stringify(g)); B3O.set(id, oo); if (B3O.size > 900) B3O.delete(B3O.keys().next().value); setTimeout(b3PIsle, 0);
  return _avatarB3(b3Eski(g, cins), yas, cins, o).replace("<svg ", `<svg data-b3k="${esc(an)}" data-b3i="${id}" `);
};
/* askıdaki giysi, bedensiz */
function b3Askida(t, r, cins, desen) {
  const an = JSON.stringify([B3_PSURUM, "g", t, r, cins, desen || 0]), id = "b3p" + ++b3Say, url = B3F.get(an); if (url) return `<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><image href="${url}" width="100" height="100"/></svg>`;
  if (!B3Q.has(an)) B3Q.set(an, { f: () => ({ cins, yas: 27, ten: 2, goz: 0, yuz: {}, kilo: 0, kas: 0.25, sac: null, kazi: 0, giysi: [{ t, r, desen }], aks: [], yalin: 1 }), kd: "giysi", cins, yas: 27, bek: [] }); B3O.set(id, { g: 1 }); setTimeout(b3PIsle, 0);
  return `<svg viewBox="0 0 100 100" class="av b3-bek" aria-hidden="true" data-b3k="${esc(an)}" data-b3i="${id}"><circle cx="50" cy="50" r="13" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="50 40" opacity=".35"/></svg>`;
}
function b3PYerles(an, url) { document.querySelectorAll("svg[data-b3k]").forEach((el) => { if (el.dataset.b3k !== an) return; const o = B3O.get(el.dataset.b3i) || {}; el.innerHTML = o.g ? `<image href="${url}" width="100" height="100"/>` : b3PIc(url, o, el.dataset.b3i); el.classList.remove("b3-bek"); el.classList.add("b3-gel"); el.removeAttribute("data-b3k"); B3O.delete(el.dataset.b3i); }); }
const b3PKoy = (an, url) => { B3F.set(an, url); if (B3F.size > 260) B3F.delete(B3F.keys().next().value); b3PYerles(an, url); const q = B3Q.get(an); B3Q.delete(an); if (q) q.bek.forEach((f) => f(url)); };
/* sahnedeki kamera: portre, giysi */
function b3PKamera(K, kem, kd) {
  const o = K.olcu, s = o.s, ac = 0.24;
  if (kd === "giysi") { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const g of K.giysiV) { const V = b3Poz(g.V, g.Q.bi, g.Q.bw, kem); for (let i = 0; i < V.length; i++) { const e = i % 3; if (V[i] < a[e]) a[e] = V[i]; if (V[i] > b[e]) b[e] = V[i]; } } const m = a.map((v, e) => (v + b[e]) / 2), boy = Math.max(b[1] - a[1], (b[0] - a[0]) * 0.98, 1.2) * 1.12, u = boy / 2 / Math.tan(ac / 2), ay = b[1] - a[1] < 3, t = ay ? 0.75 : 0.32, y = ay ? 0.38 : 0.04; return { goz: [m[0] + Math.sin(t) * u, m[1] + y * u, m[2] + Math.cos(t) * u], hedef: m, aci: ac, yakin: u * 0.5, uzak: u * 1.8, merkez: m, gen: boy * 0.75 }; }
  const F = yuzOlcu(K.t.yas, K.t.cins), br = (o.gozY - o.ceneY) / (F.cene - F.gy), boy = br * 100, cy = o.gozY - (50 - F.gy) * br, u = boy / 2 / Math.tan(ac / 2), t = 0.13; return { goz: [o.bas[0] + Math.sin(t) * u, cy + 0.03 * u, Math.cos(t) * u], hedef: [0, cy, o.bas[2] * 0.6], aci: ac, yakin: u * 0.5, uzak: u * 1.8, merkez: [0, cy - 0.4 * s, 0], gen: 3.4 * s };
}
/* portre, sahnenin motoruyla ekran dışında çizilir */
let b3PTv = null;
/* tuvali resim adresine çevirir; sıkıştırma oyunu bekletmeden arkada yapılır */
const b3Url = (c, tur, k) => new Promise((ok) => c.toBlob((b) => { if (!b) return ok(null); const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ok(null); f.readAsDataURL(b); }, tur, k));
async function b3PCiz(q) {
  const M = b3SMotor(); if (!M) throw b3KayipHata(); const t_ = q.f(), K = await b3Kur(M, { ...t_, kc: 0.5, oje: undefined, dovme: (t_.dovme || []).filter((x) => x.y === "boyun") }), kem = b3Durus(K.isk, 0, { agirlik: 0.5 }), o = K.olcu, G = [{ parca: K.parca, kemik: kem }]; let D = null, T = null;
  try { if (await M.derlendi() && await M.kapanmaS(G, G, [0, o.alt + o.boy / 2, 0], o.boy * 0.56, 32, 0.03, () => M === b3S.M)) D = await M.resim({ parca: K.t.yalin ? K.parca.filter((x) => x.yer || ["kapuson", "ip", "yaka"].includes(x.ad)) : K.parca, kemik: kem, d: [0, K.t.gulus || 0], tap: 12, ...b3PKamera(K, kem, q.kd) }, 360); } finally { T = K.dokular(); K.sil(); if (M === b3S.M) b3DokuTemizle(M, T, 16); }
  if (!D) { if (M.gl.isContextLost() || M !== b3S.M) throw b3KayipHata(); return null; } const c = b3PTv || (b3PTv = b3Tuv(360)); c.getContext("2d", { willReadFrequently: true }).putImageData(D, 0, 0); let url = await b3Url(c, "image/webp", 0.88); if (!url || !url.startsWith("data:image/webp")) { const k = b3Tuv(260), x = k.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, 260, 260); url = await b3Url(k, "image/png"); } return url;
}
async function b3PIsle() {
  if (b3PCalis || !B3Q.size || Date.now() < b3PAra || !b3Var()) return; b3PCalis = true;
  try { while (B3Q.size && b3Var()) {
    if (document.hidden) break; const go = new Set([...document.querySelectorAll("svg[data-b3k]")].filter((e) => e.getClientRects().length).map((e) => e.dataset.b3k)); let an = null; for (const [k, q] of B3Q) { if (q.ciz ? q.canli() : q.bek.length) { an = k; break; } if (go.has(k) && !an) an = k; }
    if (!an) { for (const [k, q] of B3Q) if (B3Q.size > 60 || q.ciz) B3Q.delete(k); break; }
    const q = B3Q.get(an); /* sahne karesi: kendi çizimi, kendi deposu */ if (q.ciz) { if (!q.acele) await b3Bos(); while (b3M.acik && b3M.perde) await new Promise((r) => setTimeout(r, 200)); if (!q.canli()) continue; const r = await q.ciz(); if (r || (q.dn = (q.dn || 0) + 1) > 1) { if (B3Q.get(an) === q) B3Q.delete(an); q.son(r || null); } await new Promise((r2) => setTimeout(r2, 12)); continue; } let url = await b3Depo.al(an); if (!url) { if (!q.bek.length) await b3Bos(); /* mahalle ya da ev kurulurken ekran kartı ona bırakılır */ while (b3M.acik && b3M.perde && !q.bek.length) await new Promise((r) => setTimeout(r, 200)); url = await b3PCiz(q); if (url) b3Depo.yaz(an, url); }
    if (url) { b3PKoy(an, url); q.dn = 0; } else { q.dn = (q.dn || 0) + 1; if (q.dn > 1) { B3Q.delete(an); q.bek.forEach((f) => f(null)); } }
    await new Promise((r) => setTimeout(r, typeof b3SMesgul === "function" && b3SMesgul() ? 90 : 12));
  } } catch (e) { if (e.kayip) { /* kuyruk durur, görüntü geri gelince sürer */ b3PAra = Date.now() + 1500; b3PCalis = false; clearTimeout(b3PIsle.t); b3PIsle.t = setTimeout(b3PIsle, 1600); return; } /* dosya inmedi ya da aygıt kaldırmadı: eski çizim ekranda kalır */ const an = B3Q.keys().next().value; const q = B3Q.get(an); if (q) { q.bek.forEach((f) => f(null)); } for (const x of B3Q.values()) if (x.son) x.son(null); B3Q.clear(); if (/yüklenemedi/.test(e.message)) b3PAra = Date.now() + 15000; else if (++b3PHata > 3) b3PKapali = true; if (window.b3Izle) console.log("b3 portre", e.stack); }
  b3PCalis = false; if (B3Q.size && !document.hidden) { clearTimeout(b3PIsle.t); b3PIsle.t = setTimeout(b3PIsle, 700); }
}
let b3PHata = 0, b3PAra = 0;
document.addEventListener("visibilitychange", () => { if (!document.hidden) b3PIsle(); });
/* resme dökülecek çizimlerde (ömür kartı, albüm, yayın kamerası) içindeki portreler bitene kadar bekler */
async function b3SvgHazir(uret, sure = 8000) {
  let s = uret(); if (!b3Var()) return s; const coz = (a) => { const t = document.createElement("textarea"); t.innerHTML = a; return t.value; }, L = [...new Set([...s.matchAll(/data-b3k="([^"]*)"/g)].map((m) => coz(m[1])))]; if (!L.length) return s;
  const hep = Promise.all(L.map((an) => new Promise((ok) => { const q = B3Q.get(an); if (q) q.bek.push(ok); else ok(); }))); b3PIsle(); await Promise.race([hep, new Promise((ok) => setTimeout(ok, sure))]);
  return uret();
}
/* ---------- yüz tohumu ve soya çekme ---------- */
const _gorunusB3 = gorunusUret;
gorunusUret = function (cins, ebeveyn) { const g = _gorunusB3(cins, ebeveyn); g.yz = Math.floor(Math.random() * 1e9); return g; };
/* çocuklar anne babasına, kardeşler birbirine benzer; eski kayıtlarda da ilk bakışta kurulur */
function b3Soy() {
  if (!S || !S.gor) return; b3Yz(S.gor); const bul = (t) => S.kisiler.find((p) => p.tip === t && p.gor), a = bul("anne"), b = bul("baba"); if (!S.gor.eb && a && b) S.gor.eb = [b3Soyu(a.gor), b3Soyu(b.gor)];
  for (const p of S.kisiler) if (p.gor && !p.gor.eb) { if (p.tip === "kardes" && S.gor.eb) p.gor.eb = S.gor.eb; else if (p.tip === "cocuk" && !p.evlat) { const e = S.kisiler.find((q) => ["es", "sevgili"].includes(q.tip) && q.canli && q.gor) || S.kisiler.find((q) => q.tip === "eski" && q.gor); p.gor.eb = e ? [b3Soyu(S.gor), b3Soyu(e.gor)] : [b3Soyu(S.gor)]; } }
}
const _sahneCizB3 = sahneCiz;
sahneCiz = function () { b3Soy(); return _sahneCizB3.apply(this, arguments); };
