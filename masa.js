/* ÖMÜR: Altın Martı'nın kâğıt masaları. Blackjack (altı deste, krupiye 17'de durur, blackjack 3'e 2)
   ve kumarhane pokeri (Texas Hold'em, krupiyeye karşı). Yarım kalan el kayıtta durur, dönünce sürer. */

/* ================= Masanın ortak parçaları ================= */
function kzKrupiye() {
  const z = kzKur(), y = gYil();
  if (!z.kr || z.kr.y !== y) { const c = sans(0.5) ? "K" : "E", g = gorunusUret(c); g.ortu = false; z.kr = { y, c, ad: adSec(c), g, yas: rnd(24, 44) }; }
  return z.kr;
}
function kzKrupiyeSvg() {
  const k = kzKrupiye(), y = `<path d="M16 100c0-15 6-22 22-26l12 3 12-3c16 4 22 11 22 26z" fill="#f4f1ea"/><path d="M29 100c-1-10 2-20 9-25l12 16 12-16c7 5 10 15 9 25z" fill="#1d1a22"/><path d="M38 75l12 16 12-16-4-3-8 5-8-5z" fill="#fbf9f4"/><path d="M50 92v8" stroke="#3a3542" stroke-width=".8"/><circle cx="50" cy="96" r=".9" fill="#d9b45a"/><path d="M41 71l9 6-6 6-6-8zM59 71l-9 6 6 6 6-8z" fill="#fff" stroke="#d8d2c6" stroke-width=".5"/><path d="M50 78l-7-3.600v7.200zM50 78l7-3.600v7.200z" fill="#a5122c"/><rect x="48.300" y="76.200" width="3.400" height="3.600" rx="1" fill="#7a0a1e"/><rect x="58.500" y="88.500" width="9.500" height="3.600" rx="1" fill="#e2bd62"/>`;
  return avatar(k.g, k.yas, k.c, { bg: false, vb: "14 18 72 72", kirp: false, mutluluk: 80 }).replace(/<\/svg>$/, y + "</svg>");
}
/* krupiyenin fiş rafı, ayakkabı (kâğıt kutusu) ve atık kutusu */
const KZ_RAF = (() => { let s = ""; const R = ["#d5323c", "#1f8f4e", "#22242c", "#7a35c9", "#ef7f1a", "#d9a520", "#2d8fe0"]; R.forEach((r, i) => { const x = 8 + i * 27; s += `<rect x="${x}" y="6" width="24" height="30" rx="4" fill="#2b2b31"/>`; for (let j = 0; j < 7; j++) s += `<rect x="${x + 1.5}" y="${8 + j * 3.8}" width="21" height="3.300" rx="1" fill="${r}"/><path d="M${x + 5} ${8 + j * 3.8}h3v3.300h-3zM${x + 15.5} ${8 + j * 3.8}h3v3.300h-3z" fill="#f7f3ea"/>`; s += `<rect x="${x + 1.500}" y="7" width="21" height="28" rx="3" fill="url(#rfg)"/>`; }); return `<svg viewBox="0 0 202 42" aria-hidden="true"><defs><linearGradient id="rfg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient><linearGradient id="rfm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f1d28b"/><stop offset="1" stop-color="#8f6420"/></linearGradient></defs><rect width="202" height="42" rx="8" fill="url(#rfm)"/><rect x="4" y="3" width="194" height="36" rx="6" fill="#17161a"/>${s}</svg>`; })();
const KZ_KUTU = '<svg viewBox="0 0 74 62" aria-hidden="true"><path d="M8 20L52 6l18 9v34L26 60 8 48z" fill="#121216"/><path d="M8 20L52 6l18 9L26 30z" fill="#34343c"/><path d="M26 30l44-15v34L26 60z" fill="#1d1d23"/><path d="M8 20l18 10v30L8 48z" fill="#0b0b0e"/><path d="M10.500 25l13 7.500v22L10.500 46z" fill="#fffefb"/><path d="M12 29l10 5.800M12 33l10 5.800M12 37l10 5.800" stroke="#cfc8ba" stroke-width=".8"/><path d="M30 33l36-12.500" stroke="#fff" stroke-width="1.600" opacity=".25"/></svg>';
const KZ_ATIK = '<svg viewBox="0 0 66 58" aria-hidden="true"><path d="M8 40l30 11 20-9V20L28 10 8 18z" fill="#7a1226" opacity=".55"/><path d="M12 37l25 9.500 17-7.500v-7L29 23 12 30z" fill="#fffefb"/><path d="M12 30l25 9.500v7L12 37z" fill="#d9d2c4"/><path d="M12 30l17-7 25 9-17 7.500z" fill="#8d1526"/><path d="M8 18l30 11 20-9M38 29v22" stroke="#ffb3c0" stroke-width="1.200" fill="none" opacity=".6"/><path d="M8 40V18l20-8 30 10v22l-20 9z" fill="none" stroke="#ff8fa3" stroke-width="1.400" opacity=".7"/></svg>';
/* masanın üstündeki yay yazıları */
const kzYay = (a, b, c) => `<svg class="ms-yazi" viewBox="0 0 390 128" aria-hidden="true"><defs><path id="ya1" d="M18 12Q195 104 372 12"/><path id="ya2" d="M30 44Q195 132 360 44"/><path id="ya3" d="M44 74Q195 158 346 74"/></defs><g fill="none" stroke="#f3dfae" stroke-width="1.300" opacity=".55"><path d="M8 28Q195 112 382 28"/><path d="M14 54Q195 144 376 54"/></g><g text-anchor="middle" fill="#f6e3b4" font-family="Limelight, Georgia, serif"><text font-size="25"><textPath href="#ya1" startOffset="50%">${a}</textPath></text><text font-size="13.500" opacity=".95"><textPath href="#ya2" startOffset="50%">${b}</textPath></text>${c ? `<text font-size="13" opacity=".8"><textPath href="#ya3" startOffset="50%">${c}</textPath></text>` : ""}</g></svg>`;

function msSayfa(o) {
  kzAcik = true; kzYazi();
  return { b: o.b, cls: `yr yr-kz kz-ms ${o.cls}`, bagla: o.bagla, h: `<div class="ms-sahne">
    <div class="ms-ust"><div class="ms-duvar" aria-hidden="true"></div><div class="ms-krp" aria-hidden="true">${kzKrupiyeSvg()}</div><div class="ms-soz" id="ms-soz" aria-live="polite"></div></div>
    <div class="ms-masa"><span class="ms-atik">${KZ_ATIK}</span><span class="ms-raf" id="ms-raf">${KZ_RAF}</span><span class="ms-kutu" id="ms-kutu">${KZ_KUTU}</span>${o.masa}</div>
    <div class="ms-ray"><div id="ms-dug"></div><div class="ms-bil"><button class="kz-ik" data-k="bilgi" aria-label="Kurallar">${KZ_IK.bilgi}</button><span>Bakiye<b id="ms-bak"></b></span><span>Bahis<b id="ms-bah"></b></span>${kzSesDug()}</div></div>
    <canvas class="kz-yag" id="ms-yag" aria-hidden="true"></canvas></div>` };
}
function msKur(el, tus) {
  const sahne = el.querySelector(".ms-sahne"), q = (s) => sahne.querySelector(s), m = kzSaat(sahne), masa = q(".ms-masa");
  Object.assign(m, { q, sahne, masa, gor: S.para, is_: 0, fis: 0 });
  m.hiz = sakinHareket() ? 2.5 : 1;
  const H = masa.clientHeight, dar = H < 375; sahne.style.setProperty("--k", Math.round(el.querySelector(".ms-pk") ? kis((H - (dar ? 150 : 176)) / 4.4, 34, 72) : kis(H * 0.15, 42, 80)) + "px"); sahne.classList.toggle("dar", dar);
  m.soz = (t) => { const s = q("#ms-soz"); s.textContent = t; s.classList.remove("gel"); void s.offsetWidth; s.classList.add("gel"); };
  m.bak = (n) => { const a = m.gor; m.gor = n == null ? S.para : n; kzSay(m, q("#ms-bak"), a, m.gor, a === m.gor ? 0 : 450); };
  m.bah = (n) => { q("#ms-bah").textContent = n ? kzTL(n) : "₺0"; };
  sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k], [data-fis]"); if (!b || b.closest(".kz-pano") || b.getAttribute("aria-disabled") === "true") return; if (b.dataset.k === "ses") return kzSesDegis(b); tus(m, b.dataset.k || "fis", b); });
  /* kâğıt kutudan çıkar, yerine kayar */
  m.ver = async (yer, k, kapali) => {
    const t = document.createElement("template"); t.innerHTML = kzKart(k, kapali ? 2 : 1); const c = t.content.firstElementChild; yer.append(c);
    const a = q("#ms-kutu").getBoundingClientRect(), b = c.getBoundingClientRect(); kzSes("kart");
    c.classList.add("ucar"); const dx = a.left + a.width * 0.3 - b.left, dy = a.top + a.height * 0.4 - b.top;
    await m.oyna(330, (t2) => { const z = kzYum(t2); c.style.transform = `translate(${dx * (1 - z)}px,${dy * (1 - z)}px) rotate(${(1 - z) * 28}deg)`; }); c.style.transform = ""; c.classList.remove("ucar");
    if (!kapali) { kzSes("cevirk"); m.ac(c, k); await m.bekle(200); }
    return c;
  };
  m.ac = (c, k) => { c.querySelector(".kz-on").innerHTML = kzKartSvg(k); c.classList.remove("ters"); c.setAttribute("aria-label", kzAd(k)); };
  /* fişler bir yerden bir yere kayar */
  m.kay = async (n, a, b, ms = 420) => { if (!n || !a || !b || m.olu) return; const e = document.createElement("span"); e.className = "ms-uc"; e.innerHTML = kzYigin(n); sahne.append(e); const s = sahne.getBoundingClientRect(), A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), p = (r) => [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2], [x, y] = p(A), [u, v] = p(B); kzSes("fis"); await m.oyna(ms, (t) => { const z = kzYum(t); e.style.transform = `translate(${x + (u - x) * z}px,${y + (v - y) * z}px) translate(-50%,-50%)`; }); e.remove(); kzSes("fis"); };
  m.etiket = (yer, a, c) => { const e = document.createElement("b"); e.className = "ms-et " + (c || ""); e.textContent = a; yer.append(e); };
  m.bak(S.para);
  return m;
}
const msDug = (L) => `<div class="ms-dl" style="--s:${L.length}">${L.map(([k, a, c, d, kp]) => `<button data-k="${k}" class="${c || ""}" ${kp ? 'aria-disabled="true"' : ""}>${a}${d ? `<small>${d}</small>` : ""}</button>`).join("")}</div>`;
const msEnCok = () => (kzKur().ciro >= 2e6 ? 1e6 : 1e5);
/* bahis koyma ekranı: fiş seçince ana daireye konur; yan bahis dairesine dokununca oraya */
function msBahisCiz(m, a, ek) {
  const F = kzFisler(); if (!F.includes(m.fis)) m.fis = F.filter((x) => x <= S.para).pop() ? F[Math.min(1, F.length - 1)] : F[0];
  m.q("#ms-dug").innerHTML = kzFisSira(m.fis) + msDug([["sil", "Temizle", "", "", !(a.b + a.y)], ["iki", "İki katı", "", "", !a.b || a.b * 2 > msEnCok() || (a.b + a.y) * 2 > S.para], ["dagit", "Dağıt", "ana", "", !a.b || (a.b * (ek || 1) + a.y) > S.para]]);
  m.bah(a.b + a.y);
}
/* bahis ekranının tuşları; başka bir tuşsa false döner */
function msBahisTus(m, k, b, a, ciz) {
  if (k === "fis" || k === "yan" || k === "yer") {
    const n = k === "fis" ? +b.dataset.fis : m.fis; if (k === "fis") m.fis = n;
    const ad = k === "yan" ? "y" : "b", enc = k === "yan" ? msEnCok() / 10 : msEnCok();
    if (a.b + a.y + n > S.para) { m.soz("Bakiyeniz bu fişe yetmiyor."); kzSes("yok"); return true; }
    if (a[ad] + n > enc) { m.soz(`Bu masada ${k === "yan" ? "yan bahis" : "bahis"} en çok ${kzTL(enc)}.`); return true; }
    a[ad] += n; kzSes("fis"); ciz(); return true;
  }
  if (k === "sil") { a.b = a.y = 0; kzSes("fis"); ciz(); return true; }
  if (k === "iki") { a.b *= 2; a.y = Math.min(a.y * 2, msEnCok() / 10); kzSes("fis"); ciz(); return true; }
  return false;
}
const msYer = (k, ad, n, c = "") => `<button class="ms-yer ${c}${n ? " dolu" : ""}" data-k="${k}" aria-label="${ad}${n ? ", " + kzTL(n) : ""}"><span>${ad}</span>${n ? kzYigin(n) : ""}${n ? `<b>${kzTL(n)}</b>` : ""}</button>`;

/* ================= Blackjack ================= */
const kzK = (i) => ({ d: (i % 13) + 1, t: Math.floor(i / 13) });
function bjTop(L) { let t = 0, a = 0; for (const i of L) { const d = (i % 13) + 1; t += Math.min(10, d); if (d === 1) a++; } return a && t + 10 <= 21 ? { t: t + 10, y: true } : { t, y: false }; }
const bjBJ = (e) => e.k.length === 2 && !e.bol && bjTop(e.k).t === 21;
const bjYaz = (L) => { const { t, y } = bjTop(L); return y && t < 21 ? `${t - 10}/${t}` : String(t); };
function bjAyak() { const z = kzKur(); if (!z.ay || z.ay.length < 78) { const L = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 52; j++) L.push(j); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } z.ay = L; return true; } return false; }
const bjCek = () => { const z = kzKur(); if (!z.ay || !z.ay.length) bjAyak(); return z.ay.pop(); };
/* çift yan bahsi: aynı kâğıt 25, aynı renk 12, karışık 6 */
function bjCift(a, b) { const A = kzK(a), B = kzK(b); if (A.d !== B.d) return 0; const r = (t) => t === 1 || t === 2; return A.t === B.t ? 25 : r(A.t) === r(B.t) ? 12 : 6; }
/* el bitti: ödemeyi hesaplar */
function bjOde(g) {
  const kr = bjTop(g.kr).t, kb = g.kr.length === 2 && kr === 21; let don = (g.yk ? g.yan * (g.yk + 1) : 0) + (kb && g.sig ? g.sig * 3 : 0);
  g.el.forEach((e) => { const t = bjTop(e.k).t, bj = bjBJ(e) && g.el.length === 1; e.s = t > 21 ? "battı" : bj && !kb ? "bj" : kb && !bj ? "kayıp" : kr > 21 || t > kr ? "kazanç" : t === kr ? "eş" : "kayıp"; e.o = e.s === "bj" ? e.b * 2.5 : e.s === "kazanç" ? e.b * 2 : e.s === "eş" ? e.b : 0; don += e.o; });
  return Math.round(don);
}
function blackjackSayfasi() {
  return msSayfa({ b: "Blackjack", cls: "ms-bj", bagla: (el) => bjKur(el), masa: `<div class="ms-kr"><div class="ms-kk" id="bj-kr"></div><i class="ms-say" id="bj-krs" hidden></i></div>${kzYay("BLACKJACK 3'E 2 ÖDER", "Krupiye 17'de durur", "Sigorta 2'ye 1 öder")}<div class="bj-el" id="bj-el"></div>` });
}
function bjKur(el) {
  const m = msKur(el, bjTus), z = kzKur(), a = kzAyar("bj", { b: 0, y: 0 }); if (a.b + a.y > S.para) a.b = a.y = 0;
  if (z.bj) { bjCiz(m); m.soz("Eliniz sizi bekliyordu."); if (z.bj.sor) bjSigorta(m); else bjSira(m); }
  else { bjBahis(m); m.soz("Hoş geldiniz, bahisler lütfen."); }
}
function bjBahis(m) { const a = kzAyar("bj"); m.hal = "bahis"; m.q("#bj-kr").innerHTML = ""; m.q("#bj-krs").hidden = true; m.q("#bj-el").innerHTML = `<div class="ms-dai">${msYer("yan", "Çift", a.y, "yan")}${msYer("yer", "Bahis", a.b)}<span class="ms-dn"></span></div>`; msBahisCiz(m, a); }
function bjElHtml(e, i, g) { return `<div class="bj-e ${g.i === i && !g.son ? "sira" : ""}" data-e="${i}"><i class="ms-say">${bjYaz(e.k)}</i><div class="ms-kk">${e.k.map((k) => kzKart(kzK(k))).join("")}</div><span class="ms-ko">${kzYigin(e.b, 6)}<b>${kzTL(e.b)}</b></span></div>`; }
function bjCiz(m) {
  const g = kzKur().bj; m.q("#bj-kr").innerHTML = g.kr.map((k, i) => kzKart(kzK(k), i === 1 && !g.acik ? 2 : 0)).join(""); const s = m.q("#bj-krs"); s.hidden = !g.kr.length; s.textContent = bjYaz(g.acik ? g.kr : g.kr.slice(0, 1));
  m.q("#bj-el").innerHTML = g.el.map((e, i) => bjElHtml(e, i, g)).join(""); m.q("#bj-el").style.setProperty("--n", g.el.length); m.bah(g.top);
}
const bjSayi = (m, i) => { const g = kzKur().bj, x = m.q(`[data-e="${i}"] .ms-say`); if (x) x.textContent = bjYaz(g.el[i].k); };
async function bjTus(m, k, b) {
  if (k === "bilgi") return kzPano(m.sahne, "Blackjack kuralları", kzKural(["21'e krupiyeden daha yakın ol, ama 21'i geçme. Resimli kâğıtlar 10, as 1 ya da 11 sayılır.", "İlk iki kâğıdın as ve onluksa blackjack: bahsinin bir buçuk katını kazanırsın.", "İkiye katla: bahsin iki katına çıkar, tek kâğıt alırsın.", "Böl: iki eşit kâğıdı iki ayrı ele ayırırsın, en çok dört el. Bölünen aslar tek kâğıt alır.", "Krupiyenin açık kâğıdı as ise sigorta alabilirsin; krupiyede blackjack varsa 2'ye 1 öder.", "Çift yan bahsi ilk iki kâğıdına bakar: karışık çift 6, aynı renk 12, tıpatıp aynı 25 katı.", "Altı deste kullanılır, krupiye 17'de durur. Kutuda 78 kâğıt kalınca kâğıtlar yeniden karılır."]));
  if (m.is_) return;
  const z = kzKur(), a = kzAyar("bj");
  if (m.hal === "bahis" && msBahisTus(m, k, b, a, () => bjBahis(m))) return;
  if (k === "degis") { kzSes("fis"); bjBahis(m); return m.soz("Bahisler lütfen."); }
  if (k === "dagit") return bjDagit(m);
  const g = z.bj; if (!g) return;
  if (k === "sigv" || k === "sigy") { g.sor = 0; if (k === "sigv") { const n = Math.floor(g.el[0].b / 2); kzKoy(n); g.sig = n; g.top += n; m.bak(); m.bah(g.top); kzSes("fis"); } kaydet(); return bjBak(m); }
  const e = g.el[g.i]; if (!e || m.hal !== "oyun") return;
  m.is_ = 1; const yer = () => m.q(`[data-e="${g.i}"] .ms-kk`);
  const al = async (el2, y) => { const c = bjCek(); el2.k.push(c); kaydet(); await m.ver(y, kzK(c)); };
  if (k === "cek") { await al(e, yer()); bjSayi(m, g.i); }
  if (k === "dur") { e.d = 1; m.soz(`${bjTop(e.k).t}'de kaldınız.`.replace(/(\d+)'de/, (x, n) => ek(n, "de"))); }
  if (k === "katla") { kzKoy(e.b); g.top += e.b; e.b *= 2; e.d = 1; m.bak(); m.bah(g.top); m.q(`[data-e="${g.i}"] .ms-ko`).innerHTML = `${kzYigin(e.b, 6)}<b>${kzTL(e.b)}</b>`; kzSes("fis"); await al(e, yer()); bjSayi(m, g.i); }
  if (k === "bol") { const as = e.k[0] % 13 === 0; kzKoy(e.b); g.top += e.b; const y = { k: [e.k.pop()], b: e.b, d: 0, bol: 1 }; e.bol = 1; g.el.splice(g.i + 1, 0, y); kaydet(); m.bak(); bjCiz(m); kzSes("fis"); await m.bekle(260); const i = g.i; await al(e, m.q(`[data-e="${i}"] .ms-kk`)); bjSayi(m, i); await al(y, m.q(`[data-e="${i + 1}"] .ms-kk`)); bjSayi(m, i + 1); if (as) e.d = y.d = 1; }
  if (m.olu) return; m.is_ = 0; kaydet(); bjSira(m);
}
async function bjDagit(m) {
  const z = kzKur(), a = kzAyar("bj"), top = a.b + a.y; if (!a.b || S.para < top) { if (a.b) m.soz("Bakiyeniz bu bahse yetmiyor."); return bjBahis(m); }
  m.is_ = 1; m.hal = "dagit"; const kar = bjAyak(); kzKoy(top);
  const L = [bjCek(), bjCek(), bjCek(), bjCek()], g = (z.bj = { el: [{ k: [L[0], L[2]], b: a.b, d: 0 }], kr: [L[1], L[3]], i: 0, sig: 0, yan: a.y, yk: a.y ? bjCift(L[0], L[2]) : 0, top, sor: 0 }); if (L[1] % 13 === 0) g.sor = 1; kaydet();
  m.bak(); m.bah(top); m.q("#ms-dug").innerHTML = msDug([["", "Kâğıtlar dağıtılıyor", "duz", "", 1]]); if (kar) { m.soz("Yeni kutu, kâğıtlar karılıyor."); for (let i = 0; i < 5; i++) { kzSes("kart"); await m.bekle(130); } } else m.soz("Bahisler kapandı.");
  m.q("#bj-kr").innerHTML = ""; const kr = m.q("#bj-kr"), ks = m.q("#bj-krs"); m.q("#bj-el").innerHTML = bjElHtml({ k: [], b: a.b }, 0, { i: 0 }); m.q("#bj-el").style.setProperty("--n", 1); const y = m.q('[data-e="0"] .ms-kk'), s = m.q('[data-e="0"] .ms-say'); s.hidden = true;
  await m.ver(y, kzK(L[0])); s.hidden = false; s.textContent = bjYaz([L[0]]); await m.ver(kr, kzK(L[1])); ks.hidden = false; ks.textContent = bjYaz([L[1]]); await m.ver(y, kzK(L[2])); s.textContent = bjYaz([L[0], L[2]]); await m.ver(kr, null, true);
  if (m.olu) return; m.is_ = 0;
  if (g.yk) { m.etiket(m.q('[data-e="0"]'), `Çift! ${g.yk} katı`, "iyi yan"); kzSes("kazan", 3); await m.bekle(900); if (m.olu) return; }
  if (g.sor && S.para >= Math.floor(a.b / 2)) return bjSigorta(m);
  g.sor = 0; bjBak(m);
}
function bjSigorta(m) { const g = kzKur().bj, n = Math.floor(g.el[0].b / 2); m.hal = "sigorta"; m.soz("Asım var. Sigorta ister misiniz?"); m.q("#ms-dug").innerHTML = msDug([["sigy", "İstemem"], ["sigv", "Sigorta al", "ana", kzTL(n), S.para < n]]); }
/* krupiye kapalı kâğıdına bakar: blackjack varsa el biter */
async function bjBak(m) {
  const g = kzKur().bj, ust = bjTop([g.kr[0]]).t; m.is_ = 1; m.q("#ms-dug").innerHTML = msDug([["", "Krupiye bakıyor", "duz", "", 1]]);
  if (ust >= 10) { const c = m.q("#bj-kr").lastElementChild; await m.oyna(520, (t) => { c.style.transform = `translateY(${-Math.sin(t * Math.PI) * 7}px) rotate(${-Math.sin(t * Math.PI) * 5}deg)`; }); if (m.olu) return; c.style.transform = ""; }
  m.is_ = 0;
  if (bjTop(g.kr).t === 21) return bjBitir(m);
  if (g.sig) m.soz("Blackjack yok, sigorta kasada kaldı."); else if (ust >= 10) m.soz("Blackjack yok, oynayabilirsiniz.");
  bjSira(m);
}
function bjSira(m) {
  const g = kzKur().bj;
  for (;;) { const e = g.el[g.i]; if (!e) break; const t = bjTop(e.k).t; if (t >= 21 || e.d) { e.d = 1; if (t > 21 && !e.et) { e.et = 1; m.soz("Geçtiniz."); kzSes("yok"); } g.i++; continue; } break; }
  kaydet();
  for (const x of m.sahne.querySelectorAll(".bj-e")) x.classList.toggle("sira", +x.dataset.e === g.i);
  const e = g.el[g.i]; if (!e) return bjBitir(m);
  m.hal = "oyun"; const iki = e.k.length === 2, para2 = S.para >= e.b, v = (i) => Math.min(10, (i % 13) + 1);
  if (g.el.length > 1) m.soz(`${g.i + 1}. el, ${bjYaz(e.k)}. Ne yapalım?`); else if (!m.sahne.querySelector(".ms-soz.gel") || e.k.length > 2) m.soz(`Sizde ${bjYaz(e.k)}.`);
  m.q("#ms-dug").innerHTML = msDug([["cek", "Çek", "ye"], ["dur", "Dur", "ki"], ["katla", "Katla", "al", kzTL(e.b), !iki || !para2], ["bol", "Böl", "ma", kzTL(e.b), !(iki && v(e.k[0]) === v(e.k[1]) && g.el.length < 4 && para2)]]);
}
async function bjBitir(m) {
  const z = kzKur(), g = z.bj; m.is_ = 1; m.hal = "son"; g.son = 1; const canli = g.el.some((e) => bjTop(e.k).t <= 21 && !(bjBJ(e) && g.el.length === 1));
  m.q("#ms-dug").innerHTML = msDug([["", "Krupiye oynuyor", "duz", "", 1]]);
  // hesap önce kapanır, ekran sonra gösterir
  const ilk = g.kr.length; if (canli) while (bjTop(g.kr).t < 17) g.kr.push(bjCek());
  const don = bjOde(g); z.bj = null; if (g.el.length === 1 && g.el[0].s === "bj") { z.bjs = (z.bjs || 0) + 1; if (z.bjs >= 5) rozetVer("yirmibir"); } kzBitir("blackjack", g.top, don);
  for (const x of m.sahne.querySelectorAll(".bj-e")) x.classList.remove("sira");
  await m.bekle(280); if (m.olu) return; const kr = m.q("#bj-kr"), ks = m.q("#bj-krs"); if (kr.children[1]) { kzSes("cevirk"); m.ac(kr.children[1], kzK(g.kr[1])); } await m.bekle(420); if (m.olu) return; ks.textContent = bjYaz(g.kr.slice(0, 2));
  for (let i = ilk; i < g.kr.length; i++) { await m.bekle(240); await m.ver(kr, kzK(g.kr[i])); if (m.olu) return; ks.textContent = bjYaz(g.kr.slice(0, i + 1)); }
  const kt = bjTop(g.kr).t, net = don - g.top; m.soz(g.kr.length === 2 && kt === 21 ? "Krupiyede blackjack." : !canli ? (net > 0 ? "Blackjack! Tebrikler." : "El kapandı.") : kt > 21 ? `Krupiye ${kt} ile geçti.` : `Krupiyede ${kt}.`);
  await m.bekle(300); if (m.olu) return;
  const AD = { bj: ["Blackjack!", "iyi"], kazanç: ["Kazandın", "iyi"], eş: ["Berabere", ""], kayıp: ["Kaybettin", "kt"], battı: ["Geçtin", "kt"] };
  await Promise.all(g.el.map(async (e, i) => { const x = m.q(`[data-e="${i}"]`), ko = x.querySelector(".ms-ko"); m.etiket(x, AD[e.s][0], AD[e.s][1]); if (e.o > e.b) { await m.kay(e.o - e.b, m.q("#ms-raf"), ko); if (!m.olu) ko.innerHTML = `${kzYigin(e.o, 8)}<b>${kzTL(e.o)}</b>`; } else if (!e.o) { ko.style.visibility = "hidden"; await m.kay(e.b, ko, m.q("#ms-raf")); } }));
  if (m.olu) return; if (net > 0) { kzSes(net >= g.top * 1.4 ? "buyuk" : "para"); if (net >= g.top * 1.4 && !sakinHareket()) kzYagmur(m, m.q("#ms-yag"), null, 2200, 34); } else if (net < 0) kzSes("yok");
  m.bak(); msSon(m, net); m.is_ = 0;
}
function msSon(m, net) { m.hal = "son"; m.q("#ms-dug").innerHTML = `<p class="ms-net ${net > 0 ? "iyi" : net < 0 ? "kt" : ""}">${net > 0 ? `Bu el ${kzTL(net)} kazandın` : net < 0 ? `Bu el ${kzTL(-net)} kaybettin` : "Bahsin sana döndü"}</p>${msDug([["degis", "Bahsi değiştir"], ["dagit", "Yeni el", "ana"]])}`; }

/* ================= Kumarhane pokeri (Hold'em) ================= */
const PK_AD = ["Yüksek kart", "Çift", "İki çift", "Üçlü", "Kent", "Floş", "Full", "Kare", "Sıralı floş", "Floş royal"];
const PK_ODE = [1, 1, 1, 1, 1, 2, 3, 10, 20, 100], PK_YAN = [0, 7, 7, 7, 7, 20, 30, 40, 50, 100];
/* beş kâğıdın değeri: [sıra, eşitlik bozanlar…] */
function pk5(L) {
  const d = L.map((i) => { const x = (i % 13) + 1; return x === 1 ? 14 : x; }).sort((a, b) => b - a), f = L.every((i) => Math.floor(i / 13) === Math.floor(L[0] / 13)), say = {};
  for (const x of d) say[x] = (say[x] || 0) + 1;
  const g = Object.entries(say).map(([x, n]) => [n, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), u = g.map((x) => x[1]); let k = 0;
  if (g.length === 5) { if (d[0] - d[4] === 4) k = d[0]; else if (d[0] === 14 && d[1] === 5) k = 5; }
  if (k && f) return [k === 14 ? 9 : 8, k];
  if (g[0][0] === 4) return [7, ...u]; if (g[0][0] === 3 && g[1][0] === 2) return [6, ...u]; if (f) return [5, ...d]; if (k) return [4, k];
  if (g[0][0] === 3) return [3, ...u]; if (g[0][0] === 2 && g[1][0] === 2) return [2, ...u]; if (g[0][0] === 2) return [1, ...u]; return [0, ...d];
}
const pkKar = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const f = (a[i] || 0) - (b[i] || 0); if (f) return f; } return 0; };
/* yedi kâğıttan en iyi beşi */
function pkEn(L) { let en = null, es = null; const n = L.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < Math.max(n, i + 2); j++) { if (n > 5 && j >= n) continue; const e = n === 5 ? L : n === 6 ? L.filter((_, x) => x !== i) : L.filter((_, x) => x !== i && x !== j), v = pk5(e); if (!en || pkKar(v, en) > 0) { en = v; es = e; } } return { v: en, k: es }; }
const pkAd = (v) => { const A = (x) => KZ_HARF[x === 14 ? 1 : x]; return v[0] === 1 ? `${A(v[1])} çifti` : v[0] === 0 ? `${A(v[1])} yüksek` : PK_AD[v[0]]; };
/* çevir (takip) ya da çekil sonrasında ödeme */
function pkOde(g, takip) {
  const y = pkEn([...g.o, ...g.or.slice(0, 3)]).v, yan = g.yan && (y[0] > 1 || (y[0] === 1 && y[1] === 14)) ? PK_YAN[y[0]] : 0; let don = yan ? g.yan * (yan + 1) : 0;
  if (!takip) return { don, yan, s: "çekildi" };
  const B = pkEn([...g.o, ...g.or]), K = pkEn([...g.kr, ...g.or]), acar = K.v[0] > 1 || (K.v[0] === 1 && K.v[1] >= 4), f = pkKar(B.v, K.v), o = PK_ODE[B.v[0]];
  if (!acar) don += g.b * (1 + o) + g.b * 2; else if (f > 0) don += g.b * (1 + o) + g.b * 4; else if (f === 0) don += g.b * 3;
  return { don, yan, B, K, acar, s: !acar ? "açmadı" : f > 0 ? "kazanç" : f === 0 ? "eş" : "kayıp", o };
}
function pokerSayfasi() {
  return msSayfa({ b: "Hold'em poker", cls: "ms-pk", bagla: (el) => pkKur(el), masa: `<div class="ms-kr"><div class="ms-kk ay" id="pk-kr"></div><i class="ms-say" id="pk-krs" hidden></i></div><div class="ms-kk ay pk-or" id="pk-or"></div><div class="pk-alt"><div class="pk-tb" aria-hidden="true">${[9, 8, 7, 6, 5].map((i) => `<span>${PK_AD[i]}<b>${PK_ODE[i]}</b></span>`).join("")}</div><div class="pk-el"><i class="ms-say" id="pk-os" hidden></i><div class="ms-kk ay" id="pk-o"></div></div><div class="ms-dai" id="pk-ba"></div></div>` });
}
const pkBos = '<span class="kz-k bosk"></span>';
function pkKur(el) {
  const m = msKur(el, pkTus), z = kzKur(), a = kzAyar("pk", { b: 0, y: 0 }); if (a.b * 3 + a.y > S.para) a.b = a.y = 0;
  if (z.pk) { const g = z.pk; m.q("#pk-kr").innerHTML = kzKart(null, 2).repeat(2); m.q("#pk-or").innerHTML = g.or.slice(0, 3).map((k) => kzKart(kzK(k))).join("") + pkBos.repeat(2); m.q("#pk-o").innerHTML = g.o.map((k) => kzKart(kzK(k))).join(""); pkYerler(m, g); pkSor(m); m.soz("Eliniz sizi bekliyordu."); }
  else { pkBahis(m); m.soz("Hoş geldiniz, ante lütfen."); }
}
function pkYerler(m, g) { const t = g.t ? g.b * 2 : 0; m.q("#pk-ba").innerHTML = msYer("yan", "As çifti", g.yan, "yan") + msYer("yer", "Ante", g.b) + msYer("takipy", "Takip", t, "tk"); m.bah(g.b + g.yan + t); }
function pkBahis(m) { const a = kzAyar("pk"); m.hal = "bahis"; m.q("#pk-kr").innerHTML = pkBos.repeat(2); m.q("#pk-or").innerHTML = pkBos.repeat(5); m.q("#pk-o").innerHTML = pkBos.repeat(2); m.q("#pk-krs").hidden = m.q("#pk-os").hidden = true; m.sahne.querySelectorAll(".ms-et").forEach((x) => x.remove()); pkYerler(m, { b: a.b, yan: a.y }); msBahisCiz(m, a, 3); }
async function pkTus(m, k, b) {
  if (k === "bilgi") return kzPano(m.sahne, "Hold'em kuralları", `${kzKural(["Ante koyarsın, sana ve krupiyeye ikişer kâğıt gelir, ortaya üç kâğıt açılır.", "Elini beğenirsen antenin iki katıyla takip edersin, beğenmezsen çekilip anteyi bırakırsın.", "Ortaya iki kâğıt daha açılır. Yedi kâğıttan en iyi beşi kuran kazanır.", "Krupiyenin eli en az 4 çifti değilse açamaz: ante öder, takip bahsin geri döner.", "As çifti yan bahsi ilk beş kâğıdına bakar: as çiftinden kente kadar 7, floş 20, full 30, kare 40, sıralı floş 50, floş royal 100 katı."])}<table class="kz-tbl"><tr><th>El</th><th>Ante öder</th></tr>${[9, 8, 7, 6, 5, 4].map((i) => `<tr><td>${PK_AD[i]}${i === 4 ? " ve altı" : ""}</td><td>${PK_ODE[i]} katı</td></tr>`).join("")}</table>`);
  if (m.is_) return;
  const z = kzKur(), a = kzAyar("pk");
  if (m.hal === "bahis" && k !== "takipy" && msBahisTus(m, k, b, a, () => pkBahis(m))) return;
  if (k === "degis") { kzSes("fis"); pkBahis(m); return m.soz("Ante lütfen."); }
  if (k === "dagit") return pkDagit(m);
  if (m.hal !== "karar" || !z.pk) return;
  if (k === "takip" || k === "takipy") return pkBitir(m, true);
  if (k === "cekil") return pkBitir(m, false);
}
async function pkDagit(m) {
  const z = kzKur(), a = kzAyar("pk"); if (!a.b || S.para < a.b * 3 + a.y) { pkBahis(m); if (a.b) m.soz("Takip için bakiyenizde antenin iki katı daha kalmalı."); return; }
  pkBahis(m); m.is_ = 1; m.hal = "dagit"; kzKoy(a.b + a.y); const D = kzDeste(1).map((k) => k.t * 13 + k.d - 1), g = (z.pk = { o: [D[0], D[2]], kr: [D[1], D[3]], or: D.slice(4, 9), b: a.b, yan: a.y }); kaydet(); m.bak(); m.soz("Bahisler kapandı."); m.q("#ms-dug").innerHTML = msDug([["", "Kâğıtlar dağıtılıyor", "duz", "", 1]]);
  const O = m.q("#pk-o"), K = m.q("#pk-kr"), R = m.q("#pk-or"), koy = async (y, i, k, kp) => { const b = y.children[i], c = m.ver(y, k, kp); y.insertBefore(y.lastElementChild, b); b.remove(); await c; };
  await koy(O, 0, kzK(g.o[0])); await koy(K, 0, null, true); await koy(O, 1, kzK(g.o[1])); await koy(K, 1, null, true); if (m.olu) return; await m.bekle(200);
  for (let i = 0; i < 3; i++) await koy(R, i, kzK(g.or[i])); if (m.olu) return; m.is_ = 0; pkSor(m);
}
function pkSor(m) { const g = kzKur().pk, v = pkEn([...g.o, ...g.or.slice(0, 3)]).v, s = m.q("#pk-os"); s.hidden = false; s.textContent = pkAd(v); m.hal = "karar"; m.soz(v[0] ? "Takip mi, çekilme mi?" : "Kararınız?"); m.q("#ms-dug").innerHTML = msDug([["cekil", "Çekil", "ki", "Ante gider"], ["takip", "Takip et", "ye", kzTL(g.b * 2), S.para < g.b * 2]]); }
async function pkBitir(m, takip) {
  const z = kzKur(), g = z.pk; m.is_ = 1; m.hal = "son"; let top = g.b + g.yan; if (takip) { kzKoy(g.b * 2); top += g.b * 2; g.t = 1; } const r = pkOde(g, takip); z.pk = null; kzBitir("poker", top, r.don); if (takip && r.s !== "kayıp" && r.B.v[0] >= 7) rozetVer("kare");
  m.gor -= takip ? g.b * 2 : 0; m.q("#ms-bak").textContent = kzTL(m.gor); pkYerler(m, g); kzSes("fis"); m.q("#ms-dug").innerHTML = msDug([["", takip ? "Son iki kâğıt" : "El kapandı", "duz", "", 1]]);
  const K = m.q("#pk-kr"), R = m.q("#pk-or"), O = m.q("#pk-o"), yer = (x) => m.q(`#pk-ba [data-k="${x}"]`);
  if (takip) {
    for (let i = 3; i < 5; i++) { await m.bekle(420); if (m.olu) return; const b = R.children[i], c = m.ver(R, kzK(g.or[i])); R.insertBefore(R.lastElementChild, b); b.remove(); await c; if (m.olu) return; m.q("#pk-os").textContent = pkAd(pkEn([...g.o, ...g.or.slice(0, i + 1)]).v); }
    await m.bekle(500); if (m.olu) return; for (let i = 0; i < 2; i++) { kzSes("cevirk"); m.ac(K.children[i], kzK(g.kr[i])); await m.bekle(300); if (m.olu) return; } const ks = m.q("#pk-krs"); ks.hidden = false; ks.textContent = pkAd(r.K.v); await m.bekle(420); if (m.olu) return;
    // kazanan beşli öne çıkar
    const en = r.s === "kayıp" ? r.K.k : r.B.k, D = [[O, g.o], [R, g.or], [K, g.kr]]; for (const [y, L] of D) L.forEach((k, i) => y.children[i].classList.add(en.includes(k) && (y !== (r.s === "kayıp" ? O : K)) ? "en" : "sol"));
    m.soz(r.s === "açmadı" ? "Krupiye açamadı." : r.s === "kazanç" ? `${pkAd(r.B.v)} kazandı, tebrikler.` : r.s === "eş" ? "Eller eşit." : `Krupiye ${pkAd(r.K.v)} ile kazandı.`);
  } else m.soz("Çekildiniz.");
  const net = r.don - top; m.etiket(m.q(".pk-el"), { açmadı: "Krupiye açamadı", kazanç: r.o > 1 ? `${PK_AD[r.B ? r.B.v[0] : 0]}, ${r.o} katı` : "Kazandın", eş: "Berabere", kayıp: "Kaybettin", çekildi: "Çekildin" }[r.s], net > 0 ? "iyi" : net < 0 ? "kt" : ""); if (r.yan) m.etiket(yer("yan"), `${r.yan} katı`, "iyi yan");
  await m.bekle(250); if (m.olu) return; const raf = m.q("#ms-raf");
  if (net > 0) { await m.kay(net, raf, yer("yer")); } else if (net < 0) { const L = [["yer", g.b], ["takipy", takip ? g.b * 2 : 0]].filter((x) => x[1]); await Promise.all(L.map(([x, n]) => { yer(x).querySelectorAll(".kz-yg, b:not(.ms-et)").forEach((e) => e.remove()); return m.kay(n, yer(x), raf); })); }
  if (m.olu) return; if (net > 0) { kzSes(r.o > 1 || r.yan ? "buyuk" : "para"); if ((r.o > 1 || r.yan) && !sakinHareket()) kzYagmur(m, m.q("#ms-yag"), null, 2600, 40); } else if (net < 0) kzSes("yok"); m.bak(); msSon(m, net); m.is_ = 0;
}
