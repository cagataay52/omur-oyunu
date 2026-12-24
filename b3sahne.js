"use strict";
/* Canlı 3B sahne: parmakla çevrilen, nefes alan, göz kırpan insan. Aynı anda tek sahne çizilir;
   tuval, sayfa yeniden çizilse de elde tutulur ve yeni yerine takılır. */

const B3ST = new Map();
const b3S = { M: undefined, tv: null, K: null, an: "", istek: null, kuruyor: false, el: null, ad: "", don: -0.35, hiz: 0, z: 0, zh: 0, raf: 0, son: 0, bas: 0, kirp: 2.5, gul: 0, gulH: 0, bakis: 0, donus: null, parmak: new Map(), kirli: 9, olcum: [], yavas: 0, kalite: 1 };
const b3SMesgul = () => b3S.odunc || b3S.kuruyor || b3S.parmak.size > 0;
const B3_KAD = { boy: 0, bel: 0.5, yuz: 1 };
/* ad: sahnenin adı; o: { gor, yas, cins, av: portre ayarları, kad: "boy|bel|yuz", dekor, yedek: 3B yoksa gösterilecek çizim, ust: sahnenin üstüne konacak html } */
function b3Sahne(ad, o) {
  if (!b3Var()) return o.yedek;
  const yeni = !B3ST.has(ad) || b3S.ad !== ad; B3ST.set(ad, o); if (yeni) o.ilk = 1;
  const kd = (k, a) => `<button type="button" data-b3k="${k}">${a}</button>`;
  return `<div class="b3-s b3-${o.dekor || "studyo"}" data-b3s="${ad}" tabindex="0" role="group" aria-label="${esc(o.et || "Üç boyutlu görünüm")}. Çevirmek için sürükle ya da sağ sol okları kullan."><div class="b3-dk" aria-hidden="true"><i></i><u></u></div><div class="b3-kd" role="group" aria-label="Yakınlık">${kd("boy", "Boydan")}${kd("bel", "Belden")}${kd("yuz", "Yüz")}</div>${o.ust || ""}<p class="b3-bk" aria-live="polite">Hazırlanıyor</p></div>`;
}
/* ---------- kurma ---------- */
function b3SMotor() {
  if (b3S.M) return b3S.M; const c = document.createElement("canvas"); c.className = "b3-tv"; c.width = c.height = 64; const M = b3Motor(c); if (!M) return null; b3S.tv = c; b3S.M = M;
  c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); c.remove(); b3S.M = undefined; b3S.K = null; b3S.an = ""; const g = b3M.acik && b3M.tv === c && b3M.o.kayip; if (g) g(); setTimeout(b3SBak, 400); }); return M;
}
const b3SKimlik = (t) => JSON.stringify({ ...t, giysi: t.giysi.map((g) => ({ ...g, r: 0 })), gulus: 0 }), b3SYuzsuz = (t) => b3SKimlik({ ...t, yuz: 0 });
/* yalnız renk değiştiyse gövdeyi yeniden kurmaya gerek yok */
function b3SBoya(K, t) {
  for (let i = 0; i < t.giysi.length; i++) {
    const g = t.giysi[i], e = K.t.giysi[i]; if (g.r === e.r) continue; const kl = B3_KALIP[g.t]; if (!kl) continue;
    for (const x of K.parca) { if (x.yer && x.ad === g.t) { if (kl.asil) x.renk2 = [...b3Lin(g.r).map((v) => Math.min(1.4, 0.25 + v)), 0]; else x.renk = [...b3Lin(g.r), 1]; const ds = g.desen || kl.desen; if (ds) x.ekD = b3DesenDoku(b3S.M, ds, g.r, x.yn); } else if ((kl.ek || []).some((e) => ({ kapuson: "kapuson", bogaz: "yaka" })[e] === x.ad)) x.renk = [...b3Lin(g.r), 1]; }
  }
  K.t = t;
}
async function b3SKur() {
  if (b3S.kuruyor) return; b3S.kuruyor = true; const el0 = b3S.el; if (el0 && !b3S.K) el0.classList.add("bekle");
  try { while (b3S.istek) {
    const t = b3S.istek; b3S.istek = null; const M = b3SMotor(); if (!M) break; const an = b3SKimlik(t);
    if (b3S.K && b3S.an === an) { b3SBoya(b3S.K, t); b3S.kirli = 3; continue; }
    const agir = setTimeout(() => b3S.el && b3S.el.classList.add("bekle"), 350); let K; try { K = await b3Kur(M, t); } finally { clearTimeout(agir); } if (M !== b3S.M) { b3S.istek = b3S.istek || t; continue; }
    const kem = b3Durus(K.isk, 0, {}), o = K.olcu; b3SZemin(M, K); M.kapanma(K.parca, kem, [0, o.alt + o.boy / 2, 0], o.boy * 0.56, 40);
    const es = b3S.K; b3S.K = K; b3S.an = an; if (b3S.yuzT) { const y = b3S.yuzT; if (b3SYuzsuz(y) === b3SYuzsuz(t)) K.yuzle(y); b3S.yuzT = null; } if (es) { es.sil(); b3DokuTemizle(M, K.dokular(), 40); }
    const st_ = B3ST.get(b3S.ad); if (es && st_ && st_.doner && !sakinHareket() && !b3S.yavas) b3S.donus = { t: 0, a: b3S.don }; b3S.gulH = 0.35; b3S.kirli = 3; if (b3S.el) b3S.el.classList.add("hazir"); b3SCal();
  } } catch (e) { if (window.b3Izle) console.log("b3 sahne", e.stack); b3S.hata = (b3S.hata || 0) + 1; const el = b3S.el, o = B3ST.get(b3S.ad); if (el && o && !b3S.K) { el.classList.add("yok"); el.querySelector(".b3-bk").textContent = "Görünüm yüklenemedi, internetini kontrol et"; } }
  b3S.kuruyor = false; if (b3S.el) b3S.el.classList.remove("bekle"); if (b3S.istek) b3SKur(); else b3PIsle();
}
/* ayak altındaki gölge */
function b3SZemin(M, K) {
  const g = 25, r = K.olcu.boy * 0.55, V = new Float32Array(g * g * 3), N = V.slice(), U = new Float32Array(g * g * 2), bi = new Uint8Array(g * g * 4), bw = bi.slice(), F = []; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const k = j * g + i, u = (i / (g - 1)) * 2 - 1, v = (j / (g - 1)) * 2 - 1, q = (a) => a * (0.45 + 0.55 * Math.abs(a)); V.set([q(u) * r, K.olcu.alt - 0.015, q(v) * r], k * 3); N[k * 3 + 1] = 1; U.set([q(u), q(v)], k * 2); bi[k * 4] = B3_KEMIK - 1; bw[k * 4] = 255; if (i && j) F.push(k, k - 1, k - g, k - g, k - 1, k - g - 1); }
  const a = M.ag({ p: V, n: N, u: U, bi, bw, idx: Uint16Array.from(F) }), s0 = K.sil; K.parca.push({ ad: "zemin", ag: a, tur: "zemin", golsuz: 1, renk: [0, 0, 0, 1] }); K.sil = () => { s0(); M.silAg(a); };
}
/* ---------- çizim ---------- */
function b3SDondur(K, a) { const c = Math.cos(a), s = Math.sin(a), O = new Float32Array(K.length); for (let i = 0; i < K.length; i += 12) for (let e = 0; e < 4; e++) { const x = K[i + e], z = K[i + 8 + e]; O[i + e] = c * x + s * z; O[i + 4 + e] = K[i + 4 + e]; O[i + 8 + e] = -s * x + c * z; } return O; }
const b3Sar1 = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
function b3SCiz(zt) {
  const { M, K, tv, el } = b3S, o = K.olcu, z = b3S.z, dg = b3Sar1(b3S.don), T = K.t, sakin = sakinHareket() || b3S.yavas;
  /* bakış kameraya döner, sırtı dönükken serbest kalır */
  const hb = Math.abs(dg) < 1.75 ? Math.max(-0.62, Math.min(0.62, -dg)) : 0; b3S.bakis += (hb - b3S.bakis) * (sakin ? 1 : 0.12);
  const kem = b3SDondur(b3Durus(K.isk, sakin ? 0 : zt, { bas: [b3S.bakis * 0.72, 0], goz: [b3S.bakis * 0.28, 0], agirlik: T.yas < 3 ? 0.3 : 1 }), b3S.don);
  const en = Math.max(1, el.clientWidth), yk = Math.max(1, el.clientHeight), ac = 0.27, up = (B3ST.get(b3S.ad) || {}).ustPay || 0, bb0 = o.boy * (1.17 + up), bb1 = 3.75 * o.s, bb = bb0 * Math.pow(bb1 / bb0, z), w = (bb0 - bb) / (bb0 - bb1), y0 = o.alt + o.boy * (0.485 + up / 2), y1 = o.bas[1] - 0.12 * o.s, cy = y0 + (y1 - y0) * w, u = bb / 2 / Math.tan(ac / 2), dar = Math.max(1, (0.62 * yk) / en), e = u * (1 + (dar - 1) * (1 - z) * 0.5), eg = 0.045 + (b3S.egim || 0);
  const kir = b3S.kirpma > 0 ? Math.sin(Math.min(1, b3S.kirpma) * Math.PI) : 0;
  M.ciz({ parca: K.parca, kemik: kem, d: [kir, Math.max(0, Math.min(1, (T.gulus || 0) + b3S.gul))], goz: [0, cy + eg * e, Math.cos(eg) * e], hedef: [0, cy, 0], aci: ac, yakin: e * 0.4, uzak: e * 2, isik: [0.30, 0.60, 0.80], merkez: z > 0.7 ? [0, y1 - 0.8 * o.s, 0] : [0, o.alt + o.boy / 2, 0], gen: z > 0.7 ? 4.2 * o.s : o.boy * 0.62 });
  el.style.setProperty("--b3z", z.toFixed(3));
}
function b3SDon(t) {
  b3S.raf = 0; const { el, K } = b3S; if (b3S.odunc || !el || !K || !el.isConnected || document.hidden) return;
  const dt = Math.min(0.1, (t - b3S.son) / 1000 || 0.016), S3 = b3S, sakin = sakinHareket() || S3.yavas, oyna = S3.parmak.size || Math.abs(S3.hiz) > 0.02 || Math.abs(S3.zh - S3.z) > 0.002 || S3.donus || S3.donH != null || S3.kirli > 0;
  if (!oyna && sakin) return; if (!oyna && t - S3.son < 30) return b3SCal(); S3.son = t;
  if (!S3.parmak.size) { S3.don += S3.hiz * dt; S3.hiz *= Math.exp(-dt * 3.2); if (Math.abs(S3.hiz) < 0.02) S3.hiz = 0; }
  if (S3.donH != null) { const f = b3Sar1(S3.donH - S3.don); S3.don += f * (sakin ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(f) < 0.01) S3.donH = null; }
  if (S3.donus) { S3.donus.t += dt / 1.25; const q = Math.min(1, S3.donus.t), k = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; S3.don = S3.donus.a + k * Math.PI * 2; if (q >= 1) { S3.don = S3.donus.a; S3.donus = null; } }
  S3.z += (S3.zh - S3.z) * (sakin ? 1 : 1 - Math.exp(-dt * 7)); S3.bas += dt; S3.gulH = Math.max(0, S3.gulH - dt * 0.16); S3.gul += (S3.gulH - S3.gul) * 0.1;
  if (S3.kirpma > 0) S3.kirpma -= dt * 6.5; else if (S3.bas > S3.kirp) { S3.kirpma = 1; S3.kirp = S3.bas + 2.2 + Math.random() * 3.6; }
  const dpr = Math.min(window.devicePixelRatio || 1, 2.4), k = Math.min(1, Math.sqrt(1.5e6 / Math.max(1, el.clientWidth * el.clientHeight * dpr * dpr))) * S3.kalite; S3.M.boyut(Math.max(2, Math.round(el.clientWidth * dpr * k)), Math.max(2, Math.round(el.clientHeight * dpr * k)));
  const a = performance.now(); b3SCiz(S3.bas); if (S3.kirli > 0) S3.kirli--;
  /* aygıt yavaşsa önce çözünürlük, sonra boştaki canlandırma düşer */
  if (S3.olcum.length < 9) { const gl = S3.M.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); S3.olcum.push(performance.now() - a); if (S3.olcum.length < 9 && S3.kirli < 1) S3.kirli = 1; if (S3.olcum.length === 9) { const o = S3.olcum.slice(3).sort((x, y) => x - y)[3]; if (o > 34 && S3.kalite > 0.6) { S3.kalite = 0.6; S3.olcum = []; } else if (o > 55) S3.yavas = 1; } }
  b3SCal();
}
const b3SCal = () => { if (!b3S.raf) b3S.raf = requestAnimationFrame(b3SDon); };
/* ---------- sahneyi ekrandaki yerine takma ---------- */
function b3SBak() {
  if (b3S.odunc) return;
  const L = [...document.querySelectorAll("[data-b3s]")].filter((e) => e.getClientRects().length), el = L[L.length - 1];
  if (!el) { if (b3S.el) { b3S.el = null; b3S.ad = ""; clearTimeout(b3S.bos); b3S.bos = setTimeout(() => { if (!b3S.el && b3S.K) { b3S.K.sil(); b3S.K = null; b3S.an = ""; if (b3S.M) b3DokuTemizle(b3S.M, new Set(), 12); } }, 25000); } return; }
  const M = b3SMotor(), o = B3ST.get(el.dataset.b3s); if (!M || !o) return; clearTimeout(b3S.bos);
  if (el !== b3S.el) { el.insertBefore(b3S.tv, el.children[1]); b3S.el = el; b3SBagla(el); }
  if (b3S.ad !== el.dataset.b3s || o.ilk) { if (o.ilk || b3S.ad !== el.dataset.b3s) { b3S.zh = b3S.z = B3_KAD[o.kad || "boy"]; b3S.don = -0.35; b3S.hiz = 0; b3S.donus = null; b3S.donH = null; } b3S.ad = el.dataset.b3s; o.ilk = 0; }
  if (o.kadH != null) { b3S.zh = B3_KAD[o.kadH]; o.kadH = null; }
  b3SDugme(); let t; try { t = b3Tarif(JSON.parse(JSON.stringify(o.gor)), o.yas, o.cins, { mutluluk: 68, ...(o.av || {}) }); } catch (e) { if (window.b3Izle) console.log("b3 tarif", e.stack); return; }
  if (o.gor.yz == null) b3Yz(o.gor); const an = b3SKimlik(t); /* tasarım ekranında kaydırıcı oynarken yalnız yüz tazelenir, parmak durunca tam kurulur */ if (o.canli && b3S.K && b3S.an !== an && b3SYuzsuz(b3S.K.t) === b3SYuzsuz(t)) { b3S.K.yuzle(t); if (b3S.kuruyor) b3S.yuzT = t; b3S.an = ""; b3S.kirli = 2; b3SCal(); clearTimeout(b3S.tamT); b3S.tamT = setTimeout(() => { if (b3S.el === el) { b3S.istek = t; b3SKur(); } }, 420); return; }
  if (b3S.K && b3S.an === an) { el.classList.add("hazir"); b3S.K.t.gulus = t.gulus; if (JSON.stringify(b3S.K.t.giysi) !== JSON.stringify(t.giysi)) b3SBoya(b3S.K, t); b3S.kirli = 2; b3SCal(); return; }
  if (b3S.K) { el.classList.add("hazir"); b3S.kirli = 1; b3SCal(); } b3S.istek = t; b3SKur();
}
const b3SDugme = () => { if (!b3S.el) return; const k = Object.entries(B3_KAD).sort((a, b) => Math.abs(a[1] - b3S.zh) - Math.abs(b[1] - b3S.zh))[0][0]; b3S.el.querySelectorAll("[data-b3k]").forEach((b) => { const on = b.dataset.b3k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
function b3SBagla(el) {
  const P = b3S.parmak; let sx = 0, st_ = 0, ar = 0, zb = 0; P.clear();
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-b3k]"); if (!b) return; b3S.zh = B3_KAD[b.dataset.b3k]; b3SDugme(); ses("tik"); b3SCal(); });
  el.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; P.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} b3S.hiz = 0; b3S.donus = null; b3S.donH = null; sx = e.clientX; st_ = e.timeStamp; el.classList.add("tut"); if (P.size === 2) { const [a, b] = [...P.values()]; ar = Math.hypot(a[0] - b[0], a[1] - b[1]); zb = b3S.zh; } b3SCal(); });
  el.addEventListener("pointermove", (e) => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 2) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); b3S.zh = Math.max(0, Math.min(1, zb + Math.log(d / Math.max(20, ar)) * 0.75)); b3SDugme(); } else { const dx = e.clientX - p[0]; p[0] = e.clientX; p[1] = e.clientY; b3S.don += dx * 0.0105; const dt = Math.max(8, e.timeStamp - st_); b3S.hiz = 0.6 * b3S.hiz + 0.4 * ((e.clientX - sx) / dt) * 10.5; sx = e.clientX; st_ = e.timeStamp; } b3S.kirli = Math.max(b3S.kirli, 1); b3SCal(); });
  const bit = (e) => { if (!P.delete(e.pointerId)) return; if (e.timeStamp - st_ > 90) b3S.hiz = 0; b3S.hiz = Math.max(-7, Math.min(7, b3S.hiz)); el.classList.remove("tut"); el.classList.add("dondu"); b3SCal(); }; el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
  el.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.altKey) return; e.preventDefault(); b3S.zh = Math.max(0, Math.min(1, b3S.zh - e.deltaY * 0.004)); b3SDugme(); b3SCal(); }, { passive: false });
  el.addEventListener("keydown", (e) => { if (e.target !== el) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); b3S.hiz = d * 1.6; if (sakinHareket() || b3S.yavas) { b3S.don += d * 0.4; b3S.hiz = 0; } b3S.kirli = 2; b3SCal(); } });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && b3S.el) { b3S.son = performance.now(); b3S.kirli = 2; b3SCal(); } });
window.addEventListener("resize", () => { if (b3S.el) { b3S.kirli = 2; b3SCal(); } });
/* sayfa her yeniden çizildiğinde sahne yerine oturur */
{ const s = document.getElementById("sheet"); if (s && window.MutationObserver) new MutationObserver(() => { if (b3S.el || s.querySelector("[data-b3s]")) b3SBak(); }).observe(s, { childList: true, attributes: true, attributeFilter: ["hidden"] }); }

/* ================= Karakter sayfası ================= */
let b3Kyas = null;
const B3_CAG = [[1, "Bebek"], [7, "Çocuk"], [16, "Genç"], [30, "Yetişkin"], [50, "Orta yaş"], [75, "Yaşlı"]];
function karakterSayfasi(p) {
  const ben = !p, k = p || S, y = b3Kyas == null ? k.yas : b3Kyas, g = JSON.parse(JSON.stringify(k.gor)); if (k.gor.yz == null) k.gor.yz = b3Yz(g); if (y !== k.yas && y < 13) { delete g.giy; delete g.alt; delete g.ayk; delete g.aks; } if (y < 14) { delete g.ortu; }
  const av = ben ? { mutluluk: S.st.mutluluk, kiyafet: y === k.yas ? kiyafetTuru() : null, ...(typeof bedenPortre === "function" && y === k.yas ? bedenPortre() : {}) } : { mutluluk: 45 + (p.yakinlik || 50) * 0.45 }, yas = (v) => act(() => { b3Kyas = v === k.yas ? null : v; ses("tik"); sayfaCiz(true); });
  const cag = [[k.yas, "Şimdi"], ...B3_CAG.filter(([a]) => Math.abs(a - k.yas) > 4)].sort((a, b) => a[0] - b[0]), disari = ben && S.yas >= 13 && !S.hapis && !S.asker && !S.olu, git = (a, d, f) => `<button class="satir yr-b" data-a="${act(f)}"><span class="st-m"><b>${a}</b><small>${d}</small></span></button>`;
  return { b: ben ? "Karakterin" : k.ad, cls: "yr yr-karakter", tabela: [ben ? `${S.ad} ${S.soyad}` : `${p.ad} ${p.soyad || ""}`.trim(), ben ? `${S.yas} yaşında` : `${iliskiAd(p)}, ${p.yas} yaşında`, "aski"], h: `${b3Sahne("kisi", { gor: g, yas: y, cins: k.cins, av, kad: "boy", dekor: "studyo", et: ben ? "Karakterin" : k.ad, yedek: `<div class="gd-dene">${avatar(g, y, k.cins, { ...av, kirp: false, vb: "8 12 84 89", bg: "#3a3148" })}</div>` })}
    <h3>${ben ? "Kendini başka yaşta gör" : "Başka yaşta nasıl olurdu?"}</h3><div class="b3-yas" role="group" aria-label="Yaş">${cag.map(([a, ad]) => `<button class="${a === y ? "on" : ""}" aria-pressed="${a === y}" data-a="${yas(a)}"><b>${ad}</b><small>${a} yaş</small></button>`).join("")}</div>
    ${disari ? `<h3>Görünüşünü değiştir</h3><div class="dv-l">${typeof yuzDuzenle === "function" ? git("Yüzünü düzenle", "Yüz hatların, göz ve ten rengin", yuzDuzenle) : ""}${git("Giyim mağazası", "Dene, beğenirsen al", () => sayfaAc(magazaSayfasi))}${git("Gardırop", "Dolabındaki kıyafetler", () => sayfaAc(gardiropSayfasi))}${git("Kuaför", S.cins === "E" ? "Saç, sakal ve boya" : "Saç, boya ve başörtüsü", () => { kfT = null; sayfaAc(kuaforSayfasi); })}</div>` : ""}` };
}
const b3Kisi = (p) => { b3Kyas = null; sayfaAc(() => karakterSayfasi(p), !p); };
{ const e = document.getElementById("sahne"); if (e) { const f = () => { if (S && !kuyruk.length) b3Kisi(null); }; e.addEventListener("click", f); e.addEventListener("keydown", (x) => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); f(); } }); e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", "Karakterini gör"); } }
