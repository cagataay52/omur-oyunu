"use strict";
/* Canlı sahneler: hayatın büyük anları üç boyutlu, konuşmalı kısa sahneler olarak oynar.
   Burada sahne oynatıcısı var; sahnelerin kendisi canlioyun.js içinde. */
const CN_ANAHTAR = "omur_canli", CN_GEC = { gecildi: 1 };
const cn = { ac: 0, sira: 0, bek: [], bekleyen: null, her: null, sur: null, konf: null };
const cnAcik = () => yukle(CN_ANAHTAR, true) !== false;
const cnVar = () => cnAcik() && typeof b3Var === "function" && b3Var() && !!S && !$("oyun").hidden;
const cnQ = (s) => document.querySelector("#canli " + s);

/* ---------- oyuna bağlanma: sahne, sonuç penceresinden hemen önce oynar ---------- */
/* bir eylemin içinden çağrılır; o eylemin sonuç penceresine takılır */
function canliSahne(id, veri) { if (cnVar() && CN_SAHNE[id]) cn.bekleyen = { id, veri }; }
const canliIptal = () => { cn.bekleyen = null; };
const _yapCn = yap;
yap = function (fn, d) { cn.bekleyen = null; try { return _yapCn(fn, d); } finally { cn.bekleyen = null; } };
const _dlgEkleCn = dlgEkle;
dlgEkle = function (d, onde) { if (cn.bekleyen && onde) { d.sn = cn.bekleyen; cn.bekleyen = null; } return _dlgEkleCn(d, onde); };
const _dlgGosterCn = dlgGoster;
dlgGoster = function () {
  if (cn.ac) return; const d = kuyruk[0]; if (!d || !d.sn) return _dlgGosterCn();
  const s = d.sn; delete d.sn; s.d = d; $("dlg").hidden = true; cnOyna(s, () => dlgGoster());
};
/* sahne kendi sonucunu hesaplıyorsa: o andan beri olan değişimlerle birlikte pencereyi açar */
function cnSonuc(o, r) { yap(() => r); const d = kuyruk[0]; if (d && r) { d.ch = farklar(o); dlgGoster(); } }

/* ---------- oynatıcı ---------- */
function cnKutu() {
  let e = $("canli"); if (e) return e; e = document.createElement("div"); e.id = "canli"; e.className = "cn"; e.hidden = true; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); document.body.append(e);
  e.addEventListener("click", (v) => { const b = v.target.closest("button"); if (!b) return; if (b.dataset.c === "gec") cnGec(); else if (b.dataset.s != null && cn.secOk) { const f = cn.secOk; cn.secOk = null; ses("tik"); f(+b.dataset.s); } });
  e.addEventListener("submit", (v) => { v.preventDefault(); v.stopPropagation(); const m = v.target.querySelector("input").value.trim(); if (m && cn.secOk) { const f = cn.secOk; cn.secOk = null; ses("tik"); f(m); } });
  e.addEventListener("keydown", (v) => { if (v.target.closest("input") && v.key !== "Escape") return; if (v.key === "Escape") { v.preventDefault(); cnGec(); } else if ((v.key === "Enter" || v.key === " ") && !v.target.closest("button")) { v.preventDefault(); cnDokun(); } }); return e;
}
const cnGec = () => { if (cn.red) { const f = cn.red; cn.red = null; f(CN_GEC); } };
const _yasIlerletCn = yasIlerlet;
yasIlerlet = function () { if (!cn.ac) _yasIlerletCn(); };
/* sahneye dokununca söz ilerler */
const cnDokun = () => { const L = cn.bek.filter((b) => b.dok); if (!L.length) return; cn.bek = cn.bek.filter((b) => !b.dok); L.forEach((b) => b.ok()); };
/* sn: { id, veri, d } ; bit: sahne bitince ya da geçilince */
async function cnOyna(sn, bit) {
  const T = CN_SAHNE[sn.id], sr = ++cn.sira, el = cnKutu(), v = sn.veri || {}, on = document.activeElement; Object.assign(cn, { ac: 1, bek: [], her: null, sur: null, konf: null, secOk: null, S_: null });
  el.className = "cn yuk"; el.setAttribute("aria-label", T.ad(v)); el.innerHTML = `<div class="cn-s" tabindex="0" role="application" aria-label="Sahne. İlerlemek için dokun."></div><canvas class="cn-k" aria-hidden="true"></canvas><div class="cn-a" aria-live="polite" hidden><b></b><p></p></div><div class="cn-c"></div><div class="cn-p"><small>${esc(T.ust ? T.ust(v) : `${S.dogum + S.yas}, ${S.yas} yaşında`)}</small><h2>${esc(T.ad(v))}</h2>${T.alt ? `<p>${esc(T.alt(v))}</p>` : ""}<i><b></b></i></div><button type="button" class="cn-g" data-c="gec">Geç</button>`; el.hidden = false; document.body.classList.add("yt-acik");
  const gec = new Promise((_, red) => (cn.red = red)), C = cnBaglam(sr, v, sn), bas = performance.now(); cnQ(".cn-s").focus({ preventScroll: true });
  try {
    if (!b3MAc(cnQ(".cn-s"), { her: cnHer, tikla: cnDokun, kilit: 1, surekli: 1, kayip: cnGec })) throw CN_GEC; b3M.yatay = 0.62;
    await Promise.race([gec, (async () => {
      cn.golge = null; await T.kur(C, v); await Promise.all(C.isler); await cn.golge; C.kontrol(); if (T.gorunum) T.gorunum(C, v); b3M.kirli = 4; const u = 1300 - (performance.now() - bas); if (u > 0 && !window.b3Izle) await new Promise((r) => setTimeout(r, u)); C.kontrol();
      el.classList.remove("yuk"); C.basla = b3M.t; await T.oyna(C, v); await C.bekle(0.5);
    })()]);
  } catch (e) { if (e !== CN_GEC) { if (window.b3Izle) console.log("b3 canli", e && e.stack); } }
  if (cn.sira !== sr) return; cn.red = null; el.classList.add("bitti"); await new Promise((r) => setTimeout(r, sakinHareket() || window.b3Izle ? 0 : 320)); if (cn.sira !== sr) return;
  cnSesKapat(); cnTemizle(); cn.sira++; cn.bek = []; cn.her = null; cn.konf = null; cn.secOk = null; b3MKapat(); el.hidden = true; el.innerHTML = ""; document.body.classList.remove("yt-acik"); cn.ac = 0;
  if (T.son) T.son(v, sn.d); if (on && on.isConnected && on.focus) on.focus({ preventScroll: true }); if (bit) bit(v);
}
/* uzak manzaralar ve yazılı panolar büyük: sahne bitince ekran kartından silinir */
function cnTemizle() { const M = b3M.M; if (!M) return; for (const d of cn.sil || []) M.silDoku(d); cn.sil = []; b3EDokuSil(M, /^(pano|afis|denizY)/); }
/* her karede */
function cnHer(dt) {
  const m = b3M; if (cn.bek.length) { const h = cn.bek.filter((b) => b.t <= m.t); if (h.length) { cn.bek = cn.bek.filter((b) => b.t > m.t); h.forEach((b) => b.ok()); } }
  if (cn.sur && !sakinHareket()) { const y = Math.max(0, 1 - (m.t - (cn.surT || 0)) / 14) * dt; /* kayma ağırlaşıp durur: beklerken yakınlaşıp gitmez */ for (const [e, h] of Object.entries(cn.sur)) { m.kamH[e] += h * y; m.kam[e] += h * y; } }
  if (cn.S_) b3OPencere(cn.S_, cn.S_.gece); if (cn.her) cn.her(dt); if (cn.konf) cnKonfCiz(dt);
}
/* konfeti: sahnenin üstünde düz bir tuval */
function cnKonfCiz(dt) {
  const c = cnQ(".cn-k"); if (!c) return; const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), k = cn.konf; if (c.width !== Math.round(W * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); k.t += dt;
  for (const p of k.L) { const t = k.t - p.g; if (t < 0) continue; const y = -20 + p.v * t + (p.y0 || 0), a = Math.sin(t * p.f + p.a); if (y > H + 20) continue; x.save(); x.translate(p.x * W + Math.sin(t * p.s + p.a) * 26, y); x.rotate(p.a + t * p.d); x.scale(1, Math.max(0.12, Math.abs(a))); x.globalAlpha = Math.min(1, Math.max(0, (k.sure - k.t) / 1.4)); x.fillStyle = p.r; if (p.yap) { x.beginPath(); x.ellipse(0, 0, p.w * 0.7, p.w * 0.45, 0, 0, 7); x.fill(); } else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
  if (k.t > k.sure) { cn.konf = null; x.clearRect(0, 0, W, H); }
}

/* ---------- sahnenin eli kolu ---------- */
function cnBaglam(sr, v, sn) {
  const C = { v, sn, isler: [], top: 0, hazir: 0, basla: 0 }, kontrol = (C.kontrol = () => { if (cn.sira !== sr) throw CN_GEC; }), dar = (C.dar = () => b3M.el.clientWidth < b3M.el.clientHeight);
  C.k = (k) => (typeof k === "string" ? b3M.kisi.get(k) : k);
  /* dok: dokununca erken biter */
  C.bekle = (s, dok) => { kontrol(); return new Promise((ok) => cn.bek.push({ t: b3M.t + s, ok, dok })).then(kontrol); };
  /* kişi: p gerçek bir kişi ya da { gor, yas, cins, ad } */
  C.kisi = (id, p, o = {}) => {
    kontrol(); const ben = p === S, yas = o.yas == null ? p.yas : o.yas, giy = o.giy, g = JSON.parse(JSON.stringify(p.gor)); C.top++; let kk;
    const s = b3MKisi(id, { gor: g, yas, cins: p.cins, ad: o.ad || p.ad, boy: ben && S.beden && S.beden.boy ? S.beden.boy : 0, av: { mutluluk: o.mut || 72, ...(ben && typeof bedenPortre === "function" ? bedenPortre() : {}) }, x: 0, z: 0, a: 0, ...o, yas, tarif: (t) => { if (giy) cnGiydir(t, giy, yas, p.cins, C.top); if (o.tarif) o.tarif(t); } }).then((k) => { kontrol(); C.hazir++; const b = cnQ(".cn-p i b"); if (b) b.style.width = `${Math.round((C.hazir / C.top) * 100)}%`; if (k) b3MYuz(k, o.yuz || "normal"); return k; });
    C.isler.push(s.catch((e) => { if (e === CN_GEC) return; throw e; })); kk = b3M.kisi.get(id); return kk;
  };
  C.koy = (f, x = 0, z = 0, a = 0, y = 0, o = {}) => b3MSabit(b3MYap(f), b3EMat(x, z, a, y), { mer: [x, y + (o.yuk || 6), z], yar: o.yar || 40, ...o });
  C.esya = (ad, x, z, a = 0, O = {}, o = {}) => b3MEsya(ad, x, z, a, O, o);
  /* elde tutulan eşya: her karede elin yerini izler, dik durur */
  C.tut = (k, f, o = {}) => { k = C.k(k); const g = b3MSabit(b3MYap(f), null, { kapsiz: 1, k }); Object.defineProperty(g, "mat", { get() { if (!k.O || g.birak) return g.birak || b3EMat(0, 0, 0, -400); const e = (y) => b3MKemik(k, "finger3-1." + y), p = o.el === "R" ? e("R") : o.el === "L" ? e("L") : ((a, b) => a.map((q, i) => (q + b[i]) / 2))(e("L"), e("R")), c = Math.cos(k.a), s = Math.sin(k.a), n = o.on || 0, u = o.yan || 0; return b3EMat(p[0] + s * n + c * u, p[2] + c * n - s * u, k.a + (o.a || 0), p[1] + (o.y || 0), o.s || 1); } }); return g; };
  C.sil = (g) => b3MSabitSil(g);
  C.poz = (k, ad, pa, s) => b3MPoz(C.k(k), ad, pa, s); C.yuz = (k, ad) => [].concat(k).forEach((x) => b3MYuz(C.k(x), ad)); C.bak = (k, n) => [].concat(k).forEach((x) => { const q = C.k(x); if (q) q.bak = n && n.id ? n.id : n; });
  C.yuru = async (k, L, o) => { kontrol(); await b3MYuru(C.k(k), L, o); kontrol(); };
  C.yer = (k, x, z, a, poz, pa) => { k = C.k(k); if (!k) return; b3MDur(k); k.kay = null; Object.assign(k, { x, z, a }); if (poz) { k.P = null; k.P0 = null; k.pt = 1; k.poz = poz; k.pa = pa || {}; } };
  C.don = (k, a, s = 0.5) => { k = C.k(k); return b3MKay(k, k.x, k.z, a, s); };
  C.kay = (k, x, z, a, s) => b3MKay(C.k(k), x, z, a, s);
  C.baki = (a, b) => { a = C.k(a); b = C.k(b); return Math.atan2(b.x - a.x, b.z - a.z); };
  /* ---- kamera: kesme ile geçer, sonra ağır ağır kayar ---- */
  C.kam = (o) => { kontrol(); const D = dar(), e = b3M.el, en = D && o.enD ? o.enD : o.en, h = (D && o.hD ? o.hD : o.h).slice(), boy = o.boy || en * 0.62; if (D) h[1] -= en * (e.clientHeight / e.clientWidth) * (o.kay == null ? 0.06 : o.kay); else h[1] -= boy * 0.05; b3MKamera({ h, en, boy: D ? 0 : boy, don: o.don, eg: o.eg == null ? 0.08 : o.eg }, !o.akis); if (o.akis) b3M.kamHiz = o.akis; else { b3M.kamHiz = 4.5; if (b3M.lambaK) b3M.lamba = b3M.lambaK(h); } cn.sur = o.sur || { uz: -0.55 }; cn.surT = b3M.t; { /* ana ışık kameranın sol üstünden gelir: yüz hep aydınlık */ const d = b3M.kamH.don + (o.isik || 0), c = Math.cos(d), s = Math.sin(d), v = [-0.55, 0.8, 0.8], Y = [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; b3M.isikH.yon = Y; if (!o.akis) b3M.isik.yon = Y.slice(); } b3M.golC = o.golC || [h[0], 0, h[2]]; b3M.gen = o.gen || Math.max(15, Math.min(58, (D ? en * 1.5 : en) * 0.9)); };
  C.bas = (k) => { k = C.k(k); return k.O ? b3MKemik(k, "head", [0, k.o.goz, k.K.olcu.bas[2]]) : [k.x, 15, k.z]; };
  /* yakın çekim: kişinin yüzü */
  /* yan verilmezse: baktığı yöne doğru kayar; yakında biri varsa omzunun yanından bakar */
  const yanBul = (k, yon = 1) => { const q = typeof k.bak === "string" ? b3M.kisi.get(k.bak) : null; if (!q || !q.K) return 0.42 * yon; const u = Math.hypot(q.x - k.x, q.z - k.z) || 1, f = b3Sar1(Math.atan2(q.x - k.x, q.z - k.z) - k.a); if (Math.abs(f) > 0.5) return Math.max(-1, Math.min(1, f)) * 0.62; return f + yon * Math.max(0.36, Math.min(1.05, Math.asin(Math.min(0.95, 3.9 / u)))); };
  C.yakin = (k, o = {}) => { k = C.k(k); const h = C.bas(k), yan = o.yan == null ? yanBul(k, o.yon) : o.yan; C.kam({ h: [h[0], h[1] - (o.al || 0.9), h[2]], en: o.en || 9.5, enD: o.enD || 9, boy: o.boy || 8.2, don: k.a + yan, eg: o.eg == null ? 0.05 : o.eg, sur: o.sur, kay: o.kay == null ? 0.05 : o.kay, isik: o.isik == null ? (yan > 0 ? 1.15 : 0) : o.isik }); };
  /* iki kişi yandan */
  C.ikili = (a, b, o = {}) => { a = C.k(a); b = C.k(b); const p = C.bas(a), q = C.bas(b), u = Math.hypot(q[0] - p[0], q[2] - p[2]); C.kam({ h: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - (o.al == null ? 2.4 : o.al), (p[2] + q[2]) / 2], en: u + (o.pay || 13), enD: u + (o.payD || 7), boy: o.boy || 13, don: Math.atan2(q[0] - p[0], q[2] - p[2]) + (o.ters ? 1 : -1) * Math.PI / 2 + (o.ac || 0), eg: o.eg == null ? 0.07 : o.eg, sur: o.sur }); };
  /* a'nın omzunun üstünden b */
  C.omuz = (a, b, o = {}) => { a = C.k(a); b = C.k(b); const q = C.bas(b); C.kam({ h: [q[0], q[1] - 1.4, q[2]], en: o.en || 13, enD: o.enD || 10.5, boy: 11, don: Math.atan2(a.x - b.x, a.z - b.z) + (o.ac == null ? 0.5 : o.ac), eg: o.eg == null ? 0.09 : o.eg, sur: o.sur }); };
  /* ---- söz ---- */
  C.yaz = (ad, m) => { const e = cnQ(".cn-a"); if (!e) return; if (!m) { e.hidden = true; return; } e.hidden = false; e.classList.toggle("anlat", !ad); e.firstChild.textContent = ad || ""; e.lastChild.textContent = m; e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; };
  C.sure = (m) => Math.max(1.9, 1.15 + m.length * 0.06);
  C.de = async (k, m, o = {}) => {
    kontrol(); k = C.k(k); const s = o.s || C.sure(m), p0 = k.poz, a0 = k.pa; if (o.yuz) b3MYuz(k, o.yuz); if (o.kime) k.bak = typeof o.kime === "string" ? o.kime : o.kime.id; for (const q of b3M.kisi.values()) if (q !== k && !q.sabitBak && q.yas >= 1.5) q.bak = k.id;
    const pz = o.poz === 0 ? null : o.poz || { ayakta: "konus", otur: "konusOtur" }[k.poz]; if (pz) b3MPoz(k, pz, { ...a0, ...(o.pa || {}) }); k.konus = b3M.t + Math.max(0.8, Math.min(s - 0.5, m.length * 0.052)); C.yaz(k.id === "ben" ? "Sen" : k.ad, m); await C.bekle(s, 1); k.konus = 0; C.yaz(); if (pz && !o.kal) b3MPoz(k, p0, a0);
  };
  C.anlat = async (m, s) => { C.yaz("", m); await C.bekle(s || C.sure(m), 1); C.yaz(); };
  C.sus = () => C.yaz();
  /* seçenek: [yazı, ...] → sıra no; yaz verilirse altta yazı kutusu çıkar ve yazılan söz döner */
  C.sec = async (L, soru, yaz) => { kontrol(); C.sus(); const e = cnQ(".cn-c"); e.innerHTML = `${soru ? `<p>${esc(soru)}</p>` : ""}${L.map((x, i) => `<button type="button" data-s="${i}">${esc(x)}</button>`).join("")}${yaz ? `<form class="yy-f"><input type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Söyleyeceğini yaz" placeholder="Kendin yaz"><button type="submit" aria-label="Söyle">${oik("gonder", 1)}</button></form>` : ""}`; const b = e.querySelector("button"); if (b) b.focus({ preventScroll: true }); const i = await new Promise((ok) => (cn.secOk = ok)); kontrol(); e.innerHTML = ""; cnQ(".cn-s").focus({ preventScroll: true }); return i; };
  /* kararıp açılma: arada yer değişir */
  C.gecis = async (f) => { kontrol(); C.sus(); const e = $("canli"); e.classList.add("kara"); await C.bekle(sakinHareket() ? 0.05 : 0.38); f(); await C.bekle(0.12); e.classList.remove("kara"); await C.bekle(0.3); };
  C.konfeti = (n = 130, R = ["#ffd166", "#ff8fa3", "#f7f3e8", "#8ecae6", "#c8b6ff"], yap) => { if (sakinHareket()) return; cn.konf = { t: 0, sure: 6.5, L: Array.from({ length: n }, () => ({ x: Math.random(), g: Math.random() * 2.2, v: 90 + Math.random() * 120, a: Math.random() * 6, f: 4 + Math.random() * 5, s: 1 + Math.random() * 1.6, d: (Math.random() - 0.5) * 5, w: 6 + Math.random() * 6, h: 9 + Math.random() * 6, r: R[Math.floor(Math.random() * R.length)], yap })) }; };
  C.alkis = (L, s) => { L.forEach((k) => { b3MPoz(C.k(k), "alkis"); b3MYuz(C.k(k), "gul"); }); cnAlkis(s || 3.2, L.length); };
  /* sarılma: boy farkına göre */
  C.saril = async (a, b, s = 0.7) => { a = C.k(a); b = C.k(b); const or = (a.s * a.K.olcu.boy + b.s * b.K.olcu.boy) / 2, uz = Math.max(2.3, 2.7 * (0.5 + 0.5 * or / 16.5)), y = Math.atan2(b.x - a.x, b.z - a.z), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; b3MKay(a, mx - Math.sin(y) * uz / 2, mz - Math.cos(y) * uz / 2, y, s); await b3MKay(b, mx + Math.sin(y) * uz / 2, mz + Math.cos(y) * uz / 2, y + Math.PI, s); kontrol(); const ust = a.boy >= b.boy, om = (x, q) => Math.min(x.o.om - 0.4, (q.o.om * q.s) / x.s - 0.3 / x.s); b3MPoz(a, "saril", { ust: ust ? 1 : 0, uz, kucuk: ust && a.boy - b.boy > 3, y: ust ? om(a, b) : undefined }, 0.7); b3MPoz(b, "saril", { ust: ust ? 0 : 1, uz, kucuk: !ust && b.boy - a.boy > 3, y: ust ? undefined : om(b, a) }, 0.7); a.bak = b.bak = null; };
  /* ilk dans: s saniye döner */
  C.dans = async (a, b, s) => { a = C.k(a); b = C.k(b); const e = a.cins === "E" || b.cins !== "E", cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, y0 = Math.atan2(b.x - a.x, b.z - a.z), t0 = b3M.t, eski = cn.her; b3MPoz(a, "dans", { uz: 3.9, ust: e ? 0 : 1 }, 0.6); b3MPoz(b, "dans", { uz: 3.9, ust: e ? 1 : 0 }, 0.6); a.bak = b.bak = null; const yer = () => { const y = y0 + (sakinHareket() ? 0 : (b3M.t - t0) * 0.34); a.x = cx - Math.sin(y) * 1.95; a.z = cz - Math.cos(y) * 1.95; a.a = y; b.x = cx + Math.sin(y) * 1.95; b.z = cz + Math.cos(y) * 1.95; b.a = y + Math.PI; }; cn.her = (dt) => { yer(); if (eski) eski(dt); }; await C.bekle(s); cn.her = eski; };
  return C;
}

/* ---------- özel gün kıyafetleri ---------- */
const CN_ABIYE = ["#1f5d5b", "#7a1f3a", "#2b3c6b", "#5d3a70", "#1f2126", "#8a5a2b"];
function cnGiydir(t, tur, yas, cins, no) {
  const E = cins === "E", gz = (t.aks || []).filter((a) => /^gz-/.test(a.ad) && a.ad !== "gz-gunes"), r = CN_ABIYE[no % CN_ABIYE.length], takim = (x, alt) => [{ t: "takim", r: x }, { t: "kumas", r: alt || x }, { t: "klasik", r: "#1c1a1a" }]; let L = null, A = gz;
  const kapali = !!t.ortu; /* başörtülü konuklar uzun kollu tunik giyer */
  if (yas < 3) return; if (tur === "gelin" && yas >= 18) { L = [{ t: "abiye", r: "#fbfaf6" }, { t: "topuklu", r: "#f4f1ea" }]; A = kapali ? [] : [{ ad: "duvak" }, { ad: "kupe" }]; if (kapali) { L = [{ t: "sabahlik", r: "#fbfaf6" }, { t: "kumas", r: "#fbfaf6" }, { t: "loafer", r: "#f4f1ea" }]; t.ortu = { r: "#fbfaf6" }; } }
  else if (tur === "damat") { L = takim("#15171d"); L[0].t = "smokin"; }
  else if (tur === "cubbe" || tur === "rektor") { const a = tur === "rektor" ? "#c9a04c" : "#8c1f33"; L = [{ t: "sabahlik", r: "#17181d" }, { t: "kumas", r: "#17181d" }, { t: E ? "klasik" : "loafer", r: "#1c1a1a" }]; A = [...gz, { ad: "cubbe", r: a }]; if (tur === "cubbe" && !kapali) A.push({ ad: "kep", r: "#17181d" }); if (t.kisa) { t.kisa.boy = Math.min(t.kisa.boy, 0.05); t.kisa.kiv = 0; } }
  else if (tur === "memur") L = E ? takim("#3a1420", "#1d1e24") : [{ t: "blazer", r: "#6d1a2c" }, { t: "kumas", r: "#1d1e24" }, { t: "loafer", r: "#1c1a1a" }];
  else if (tur === "hemsire") L = [{ t: "tisort", r: "#3f8f94" }, { t: "kumas", r: "#3f8f94" }, { t: "sporA", r: "#f0f0ee" }];
  else if (tur === "lohusa") L = [{ t: "gomlek", r: "#e3c9cf" }, { t: "kumas", r: "#dcbfc6" }, { t: "loafer", r: "#efe9e2" }];
  else if (tur === "garson") L = [{ t: "gomlek", r: "#f3f1ea" }, { t: "kumas", r: "#17181d" }, { t: "klasik", r: "#1c1a1a" }];
  else if (tur === "davet") { if (E) { L = yas < 13 ? [{ t: "gomlek", r: "#f0ede4" }, { t: "kumas", r: "#2a2f3c" }, { t: "klasik", r: "#1c1a1a" }] : takim(["#22283a", "#2e2f33", "#3b3128", "#1f3034"][no % 4]); if (yas >= 14) L[0].t = yas > 62 ? "yelekli" : ["takim", "kruvaze", "yelekli", "takim", "kruvaze"][no % 5]; } else if (yas < 18) L = [{ t: "gomlek", r: ["#e9c8c4", "#c9d6e2", "#e8dcc0"][no % 3] }, { t: "kumas", r: "#3a3548" }, { t: "loafer", r: "#efe9e2" }]; else if (kapali || yas >= 55) L = [{ t: "tunik", r }, { t: "kumas", r: renkKat(r, "#000000", 0.45) }, { t: "loafer", r: "#2a211d" }]; else { L = [{ t: ["abiye", "tulum", "abiye", "omuzE", "satenE"][no % 5], r }, { t: "topuklu", r: "#1c1a1a" }]; if (L[0].t === "satenE") L = [{ t: "askiliB", r: "#1d1f2b" }, { t: "satenE", r }, L[1]]; A = [...gz, { ad: "kupe" }]; } }
  else if (tur === "gunduz") L = E ? [{ t: "blazer", r: ["#31415e", "#4a4238", "#2f4a44"][no % 3] }, { t: "kumas", r: "#2a2c33" }, { t: "klasik", r: "#3a2419" }] : [{ t: "blazer", r: ["#8c5a4a", "#3f6a78", "#6a5078"][no % 3] }, { t: yas >= 18 && !kapali && no % 2 ? "etek" : "kumas", r: "#2a2733" }, { t: yas >= 18 ? "babet" : "loafer", r: "#2a211d" }];
  else if (tur === "bulusma") { if (E) L = yas < 14 ? [{ t: "gomlek", r: "#e9e4d8" }, { t: "kumas", r: "#26282e" }, { t: "klasik", r: "#3a2419" }] : [[{ t: "gomlek", r: "#e9e4d8" }, { t: "pileP", r: "#33363d" }, { t: "loafer", r: "#3a2419" }], [{ t: "blazer", r: "#31415e" }, { t: "kumas", r: "#26282e" }, { t: "klasik", r: "#3a2419" }], [{ t: "gomE", r: "#26282e" }, { t: "pileP", r: "#6a5a48" }, { t: "chelsea", r: "#5a3a22" }], [{ t: "yazG", r: "#f2efe6" }, { t: "ketenP", r: "#7d8a5c" }, { t: "loafer", r: "#6b3a2e" }]][yas > 55 ? no % 2 : no % 4]; else if (yas >= 18 && !kapali) { L = yas < 45 ? [[{ t: "askiliE", r: "#a33b45" }, { t: "topuklu", r: "#1c1a1a" }], [{ t: "bluz", r: "#f2efe6" }, { t: "satenE", r }, { t: "topuklu", r: "#1c1a1a" }], [{ t: "omuz", r: "#f0eee9" }, { t: "ispanyol", r: "#2b3c55" }, { t: "topuklu", r: "#c9a68a" }], [{ t: "midiE", r: "#7b2e3a" }, { t: "topuklu", r: "#1c1a1a" }]][no % 4] : [{ t: "elbise", r }, { t: "babet", r: "#2a211d" }]; A = [...gz, { ad: "kupe" }]; } }
  if (L) { t.giysi = L; t.aks = A; }
}
/* konuklar: önce aile, sonra dostlar; yetmezse tanıdık yüzler uydurulur */
function cnKonuk(n, haric = []) {
  const H = new Set(haric), sira = { anne: 0, baba: 0, kardes: 1, cocuk: 1, arkadas: 2 }, L = S.kisiler.filter((p) => p.canli && p.gor && sira[p.tip] != null && !H.has(p.id) && p.yas >= 5 && p.yakinlik >= 25).sort((a, b) => sira[a.tip] - sira[b.tip] || b.yakinlik - a.yakinlik).slice(0, n);
  while (L.length < n) { const c = L.length % 2 ? "K" : "E", y = 22 + Math.floor(Math.random() * 40); L.push({ gor: gorunusUret(c), yas: y, cins: c, ad: adSec(c), uydurma: 1 }); } return L;
}

/* ---------- ses: alkış ve küçük ezgiler; hepsi tek bir ses düğmesinden geçer ---------- */
function cnSesDug() { if (!sesAcik()) return null; try { const A = kzAc(); if (!cn.ana) { cn.ana = A.createGain(); const f = A.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 5200; cn.ana.connect(f); f.connect(A.destination); } cn.ana.gain.cancelScheduledValues(A.currentTime); cn.ana.gain.setValueAtTime(1, A.currentTime); return A; } catch (e) { return null; } }
function cnSesKapat() { if (!cn.ana || !SES_AC) return; const g = cn.ana, t = SES_AC.currentTime; cn.ana = null; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.6); setTimeout(() => g.disconnect(), 900); }
function cnAlkis(s, n = 6) {
  const A = cnSesDug(); if (!A) return; const N = Math.floor(A.sampleRate * s), b = A.createBuffer(1, N, A.sampleRate), d = b.getChannelData(0), kac = Math.floor(s * (16 + n * 9)); for (let i = 0; i < kac; i++) { const q = Math.random(), bas = Math.floor(q * (N - 1200)), g = 0.35 * (1 - q * 0.75) * (0.4 + Math.random() * 0.6), u = 300 + Math.random() * 700; for (let j = 0; j < u; j++) d[bas + j] += (Math.random() * 2 - 1) * g * Math.exp((-j / u) * 5); }
  const o = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); o.buffer = b; f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = 0.6; g.gain.value = 0.5; o.connect(f); f.connect(g); g.connect(cn.ana); o.start();
}
function cnNota(A, f, t, s, g, tip = "triangle") { const o = A.createOscillator(), v = A.createGain(), b = A.currentTime + t; o.type = tip; o.frequency.value = f; v.gain.setValueAtTime(0.0001, b); v.gain.exponentialRampToValueAtTime(g, b + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, b + s); o.connect(v); v.connect(cn.ana); o.start(b); o.stop(b + s + 0.05); }
const CN_EZGI = {
  /* [vuruş süresi, akorlar (yarım ses), ölçü başına vuruş, üst ezgi (vuruş, ses, uzunluk)] */
  vals: { v: 0.36, o: 3, ak: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], ez: [[0, 16, 2], [2, 14, 1], [3, 12, 3], [6, 17, 2], [8, 16, 1], [9, 14, 3], [12, 19, 2], [14, 17, 1], [15, 16, 2], [17, 12, 1], [18, 14, 3], [21, 11, 3]], kok: 261.6 },
  sakin: { v: 0.42, o: 4, ak: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], ez: [[0, 16, 3], [4, 12, 2], [6, 14, 2], [8, 17, 3], [12, 16, 1], [13, 14, 3]], kok: 220 },
  mars: { v: 0.3, o: 4, ak: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], ez: [[0, 12, 1], [1, 12, 1], [2, 16, 2], [4, 17, 2], [6, 16, 2], [8, 14, 1], [9, 16, 1], [10, 17, 2], [12, 16, 4]], kok: 233.1 },
  agir: { v: 0.62, o: 4, ak: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], ez: [[0, 12, 3], [4, 10, 2], [6, 8, 2], [8, 7, 4], [12, 10, 4]], kok: 196 },
};
function cnMuzik(ad, s = 26, g = 1) {
  const A = cnSesDug(), E = CN_EZGI[ad]; if (!A) return; if (ad === "davul") { for (let t = 0, i = 0; t < s; t += 0.21, i++) { const q = i % 8, gu = [1, 0, 0.35, 0.6, 0, 0.35, 0.7, 0.3][q]; if (gu) { cnNota(A, q === 0 || q === 3 ? 78 : 190, t, 0.2, 0.2 * gu * g, "sine"); if (q === 0 || q === 6) cnNota(A, 58, t, 0.28, 0.16 * g, "sine"); } } const z = [0, 2, 3, 5, 3, 2, 0, -2, 0, 3, 5, 7, 5, 3, 2, 0]; for (let t = 0.84, i = 0; t < s; t += 0.42, i++) cnNota(A, 392 * Math.pow(2, z[i % 16] / 12), t, 0.36, 0.022 * g, "sawtooth"); return; }
  const f = (n) => E.kok * Math.pow(2, n / 12), ol = E.v * E.o, tur = ol * E.ak.length * (E.ez[E.ez.length - 1][0] >= E.o * 4 ? 2 : 1); for (let i = 0; i * ol < s; i++) { const a = E.ak[i % E.ak.length]; cnNota(A, f(a[0] - 12), i * ol, ol * 1.1, 0.05 * g, "sine"); for (let k = 1; k < E.o; k++) for (const n of a) cnNota(A, f(n), i * ol + k * E.v, E.v * 1.4, 0.011 * g); }
  for (let t = 0; t < s; t += tur) for (const [b, n, u] of E.ez) if (t + b * E.v < s) cnNota(A, f(n), t + b * E.v, u * E.v * 1.25, 0.034 * g);
}
