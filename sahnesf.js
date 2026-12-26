"use strict";
/* Geçmiş yıllar, İlişkiler ve Varlıklar: üstte fotoğraf, altta beyaz kart.
   Fotoğrafları sahne.js çeker; her biri bir kez çekilir ve saklanır. */
Object.assign(SN_IK, {
  soy: '<circle cx="12" cy="5" r="2.500"/><circle cx="5.500" cy="19" r="2.500"/><circle cx="18.500" cy="19" r="2.500"/><path d="M12 7.500V12M5.500 16.500V14a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2.500"/>',
  arti: '<path d="M12 5v14M5 12h14"/>', kahve: '<path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8 3.500v2M12 3.500v2"/>', nokta: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>', anahtar: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.500-8.500M16 7l3 3"/>',
});

/* ================= sayfa üstündeki fotoğraf ================= */
/* K: { ad (saklama adı), P (snCek planı), ust (başların en üst yeri), yakin (yakın plan), ara(kutu, başlar, ölçek, y) } */
const snF = { ad: null, an: null };
const snFoto = (P, ek = "") => `<div class="sf-foto" style="--t:${SN_YER[P.yer].t}"><img class="sf-fon" src="${snYol(P.yer)}" alt="">${ek}</div>`;
function snFotoYerles(k, b, ust, yakin) {
  const W = k.clientWidth, H = k.clientHeight; if (!W || !H) return null; const L = Object.values(b || {}), bt = L.length ? Math.min(...L.map((v) => v[2])) : 110, s = Math.max(W / 390, W > 520 ? Math.min(W / 390, H / 300) : 0); let y = Math.min(ust - bt * s, H * 0.16); y = Math.max(H - 550 * s, y); if (yakin) y = Math.min(0, Math.max(H - 550 * s, 66 - 50 * s));
  for (const i of k.querySelectorAll("img")) { i.style.cssText = `top:${y.toFixed(1)}px;height:${(550 * s).toFixed(1)}px`; i.classList.toggle("ustbos", y > 1); } return [s, y];
}
function snFotoKur(k, K) {
  const an = snAn(K.P), ad = `${snHayat()}|${K.ad}`; Object.assign(snF, { ad, an }); const yer = (b) => { const r = snFotoYerles(k, b, K.ust || 118, K.yakin); if (r && K.ara) K.ara(k, b, ...r); }; let B = K.yakin ? {} : snTahmin(K.P); for (const e in B) B[e][2] -= 14; yer(B);
  const koy = (u, b, hemen) => { if (!k.isConnected || snF.an !== an) return; const i = new Image(); i.alt = K.alt || ""; i.className = "sf-kare"; i.onload = () => { if (!k.isConnected || snF.an !== an) return; const e = k.querySelector(".sf-kare"); k.querySelector(".sf-fon").after(i); if (hemen) i.classList.add("var"); B = b; yer(b); void i.offsetWidth; i.classList.add("var"); if (e) setTimeout(() => e.remove(), 600); }; i.src = u; };
  if (window.ResizeObserver) new ResizeObserver(() => { if (k.isConnected) yer(B); }).observe(k);
  snDepo.al(ad).then((d) => { if (snF.an !== an) return; if (d && d.k === an && d.u) return koy(d.u, d.b, 1); if (!b3Var()) return K.yok && K.yok(k); for (const [a, q] of B3Q) if (q.sf) B3Q.delete(a); B3Q.set("sf|" + an, { sf: 1, bek: [], ciz: () => snCek(K.P), canli: () => k.isConnected && snF.an === an, son: (r) => { if (r) { snDepo.yaz(ad, { k: an, u: r.u, b: r.b }); koy(r.u, r.b); } else if (K.yok && k.isConnected) K.yok(k); } }); setTimeout(b3PIsle, 0); }, () => {});
}
/* sayfa çizildikten sonra: fotoğrafı kur, başlık kaydırınca belirginleşsin */
const snSayfaBagla = (K) => (el) => { const p = el.querySelector(".panel"); if (!p) return; const g = p.querySelector(".gov"), k = p.querySelector(".sf-foto"); if (k && K) snFotoKur(k, K); const f = () => p.classList.toggle("kay", g.scrollTop > (k ? k.clientHeight - 90 : 6)); g.addEventListener("scroll", f, { passive: true }); f(); /* sekme seçilince içeriği başlığın altına gelir */ g.addEventListener("click", (e) => { if (!e.target.closest(".sekme")) return; const t = p.querySelector(".sekmeler"), i = [...p.querySelectorAll(".sekme-ic")].find((x) => !x.hidden); if (!t || !i) return; const y = g.scrollTop + i.getBoundingClientRect().top - g.getBoundingClientRect().top - t.offsetHeight - p.querySelector("header").offsetHeight; g.scrollTo({ top: Math.max(0, y), behavior: sakinHareket() ? "auto" : "smooth" }); }); };

/* fotoğraftan sonraki her şey beyaz karta girer */
const snKartla = (K) => { const kart = K.querySelector(".sf-kart"); let e = kart.nextSibling; while (e) { const s = e.nextSibling; kart.append(e); e = s; } };

/* ================= geçmiş yıllar ================= */
let snHerYil = false;
const snCumle = (m) => { const t = String(m).trim(), i = t.search(/[.!?](\s|$)/); return (i > 0 ? t.slice(0, i) : t).replace(/[,;:]\s*$/, ""); };
const snPuan = (q) => (q.t === "rozet" ? 2.5 : q.t === "iyi" ? 3 : q.t === "kotu" ? 2.6 : 1) + (/evlen|doğdu|mezun|üniversite|vefat|öldü|boşan|taşın|ev aldın|satın aldın|ilk |işe başla|terfi|emekli|kazandın|nişan/i.test(q.m) ? 2.5 : 0) + (snKim(q.m, 1) ? 0.5 : 0) - q.m.length / 120;
function snYillar() {
  const G = new Map(); for (const q of S.log) { if (!q.m || ["baslik", "sistem", "para"].includes(q.t)) continue; if (!G.has(q.y)) G.set(q.y, []); G.get(q.y).push(q); }
  const L = []; for (let y = S.yas; y >= 0; y--) { const g = (G.get(y) || []).map((q, i) => ({ q, i, p: snPuan(q) })).sort((a, b) => b.p - a.p), a = g[0], b = g.slice(1, 3); if (y === 0 && !a) { L.push({ y, b: "Doğdun", a: `${S.dogum}, ${S.sehir}`, p: 9 }); continue; } if (a) L.push({ y, b: snCumle(a.q.m), a: b.filter((x) => x.p > 0.6 && x.q.m.length < 90).map((x) => snCumle(x.q.m)).slice(0, 1).join(""), p: a.p, n: g.length }); }
  return L;
}
function yillarSayfasi() {
  const T = snYillar(), sinir = T.length > 14 ? T.map((q) => q.p).sort((a, b) => b - a)[Math.min(T.length - 1, Math.max(12, Math.round(T.length * 0.4)))] : -9, L = snHerYil ? T : T.filter((q) => q.p > sinir || q.y === S.yas || q.y % 10 === 0 || q.y === 0), h = snHayat();
  return { b: "Geçmiş yıllar", cls: "sn-sf sf-yil", h: `${T.length > L.length || snHerYil ? `<button class="sf-hap" aria-pressed="${snHerYil}" data-a="${act(() => { snHerYil = !snHerYil; ses("tik"); sayfaCiz(true); })}">${snHerYil ? "Önemli yıllar" : "Her yılı göster"}</button>` : ""}<div class="yg-l">${L.map((q) => `<button class="yg" data-y="${q.y}" data-a="${act(() => sayfaAc(() => yilSayfasi(q.y)))}"><span class="yg-n"><b>${q.y}</b><small>${S.dogum + q.y}</small></span><span class="yg-g"><span class="yg-f" data-f="${h}|${q.y}"></span><b>${esc(q.b)}</b>${q.a ? `<small>${esc(q.a)}</small>` : ""}</span></button>`).join("") || '<p class="not">Henüz geçmiş bir yıl yok.</p>'}</div>`,
    bagla: (el) => { snSayfaBagla()(el); snYilFoto(el); } };
}
/* fotoğraflar görünen satırlara gelince yüklenir; fotoğrafı olmayan yılda o yaşın portresi durur */
function snYilFoto(el) {
  const koy = (f) => { if (f._k) return; f._k = 1; snDepo.al(f.dataset.f).then((d) => { if (!f.isConnected) return; if (d && d.u) { const i = new Image(), b = Object.values(d.b || {}), bt = b.length ? Math.min(...b.map((v) => v[2])) : 150; i.alt = ""; i.onload = () => { f.replaceChildren(i); f.classList.add("var"); }; const o = 550 - (390 / Math.max(1, f.clientWidth)) * f.clientHeight; i.style.objectPosition = `50% ${kis(((bt - 34) / Math.max(1, o)) * 100)}%`; i.src = d.u; } else { const y = +f.dataset.f.split("|")[1]; f.classList.add("por"); f.innerHTML = avatar(S.gor, y, S.cins, { mutluluk: 62, bg: false }); } }, () => {}); };
  if (!window.IntersectionObserver) return el.querySelectorAll(".yg-f").forEach(koy); const o = new IntersectionObserver((L) => { for (const e of L) if (e.isIntersecting) { o.unobserve(e.target); koy(e.target); } }, { root: el.querySelector(".gov"), rootMargin: "300px 0px" }); el.querySelectorAll(".yg-f").forEach((f) => o.observe(f));
}
/* tek bir yıl: o yılın fotoğrafı ve bütün olayları */
function yilSayfasi(y) {
  const L = S.log.filter((q) => q.y === y && q.m && q.t !== "baslik"), a = (S.tarihce || []).find((q) => q.y === y), h = snHayat();
  return { b: `${S.dogum + y}, ${y} yaş`, cls: "sn-sf sf-yil", h: `<div class="yg-b yg-f" data-f="${h}|${y}"></div>${a ? `<div class="yg-s">${[["s", "saglik"], ["m", "mutluluk"], ["z", "zeka"], ["g", "gorunus"]].map(([k, ad]) => `<span class="${ad}">${snIk(SN_SAY[ad], 17)}<b>${Math.round(a[k])}</b><small>${STATAD[ad]}</small></span>`).join("")}</div>` : ""}<div class="yg-o">${L.map(gunlukSatir).join("") || '<p class="not">Bu yıldan bir kayıt kalmamış.</p>'}</div>`, bagla: (el) => { snSayfaBagla()(el); snYilFoto(el); } };
}

/* ================= ilişkiler ================= */
let snSec = null;
const SN_KSOZ = {
  aile: [[70, ["Eve ne zaman geleceksin? Yemek hazır.", "Üstüne bir şey al, hava serin.", "Seninle gurur duyuyorum, bil istedim.", "Sesini duyunca günüm güzelleşiyor."]], [35, ["Arada bir ara da sesini duyalım.", "İyisin, değil mi? Bir şey olursa söyle.", "Komşular seni soruyor, ne diyeyim?"]], [0, ["Demek aklına geldik.", "Konuşacak bir şey kalmadı gibi.", "Kırgınım, saklamayacağım."]]],
  ask: [[70, ["Akşam erken gel, seni özledim.", "Seninle sıradan bir gün bile güzel.", "Bir fotoğrafımız daha olsun mu?"]], [35, ["Bu aralar az konuşuyoruz.", "Hafta sonu ikimize kalsın mı?", "Bana biraz zaman ayırsan güzel olur."]], [0, ["Böyle gitmez, biliyorsun.", "Bir türlü anlaşamıyoruz.", "Ayrı odalarda gibiyiz."]]],
  cocuk: [[60, ["Bana masal anlatır mısın?", "Bugün resmimi beğendiler!", "Birlikte bir şey yapalım mı?"]], [0, ["Hiç benimle oynamıyorsun.", "Sen hep meşgulsün."]]],
  evlat: [[60, ["Hafta sonu size geleceğim.", "Bir şey soracağım, fikrin önemli.", "İyi ki varsın."]], [0, ["Ararsan konuşuruz.", "Kendi hayatımı kuruyorum, anla beni."]]],
  arkadas: [[70, ["Bu hafta görüşmezsek kapına gelirim.", "Sana anlatacaklarım var, çok fena.", "Gece üçte arasam açarsın, biliyorum."]], [35, ["Bir ara kahve içelim, bu sefer sahiden.", "Eski günleri özlüyorum.", "Neler yapıyorsun, hiç haber yok."]], [0, ["Uzun zaman oldu.", "Ah, sen miydin?"]]],
  dusman: [[0, ["Seninle işim bitmedi.", "Yüzüne bile bakmam.", "Karşıma çıkma, iyi olur."]]],
};
function snKisiSoz(p) { const y = p.tip === "dusman" ? 0 : p.yakinlik || 0, G = SN_KSOZ[["anne", "baba", "kardes"].includes(p.tip) ? "aile" : ["es", "sevgili", "eski"].includes(p.tip) ? "ask" : p.tip === "cocuk" ? (p.yas < 13 ? "cocuk" : "evlat") : p.tip === "dusman" ? "dusman" : "arkadas"], L = G.find(([e]) => y >= e)[1]; return tohum(`${p.id}|${S.yas}|sz`).sec(L); }
/* fotoğrafa girecekler: en yakın dört kişi */
function snAileKim() { const V = (t) => canli(t).filter((p) => p.gor && p.yas >= 3), yk = (a, b) => (b.yakinlik || 0) - (a.yakinlik || 0), L = [...V("es"), ...V("sevgili"), ...V("anne"), ...V("baba"), ...V("cocuk").sort(yk).slice(0, 2), ...V("arkadas").sort(yk).slice(0, 1), ...V("kardes").sort(yk).slice(0, 2)]; return [...new Set(L)].slice(0, 4); }
function snAilePlan() {
  const L = snAileKim(), yer = S.hapis ? "hucre" : `salon${snEv()}`, sol = L.filter((p) => ["anne", "baba"].includes(p.tip)), sag = L.filter((p) => !sol.includes(p)); while (sol.length < sag.length - 1) sol.unshift(sag.pop()); while (sag.length < sol.length - 1) sag.push(sol.shift());
  const D = [...sol, S, ...sag], n = D.length, ar = n > 4 ? 3.55 : n > 3 ? 4.3 : 5, bas = (-(n - 1) * ar) / 2 - (n === 1 ? 1.2 : 0); const K = D.map((p, i) => { const s = bas + i * ar, o = p === S ? -0.4 : p.yas < 13 ? 0.9 : i % 2 ? -2.4 : -1.2; return snKi(p, { ...snYer(yer, s, o, -s * 0.022), poz: p.yas >= 14 ? (p === S ? (S.cins === "K" && S.yas >= 14 ? "bel" : "ayakta") : i % 3 === 0 ? "onde" : "ayakta") : "ayakta", yuz: (p === S ? S.st.mutluluk : p.yakinlik == null ? 60 : p.yakinlik) > 40 ? "sicak" : "normal", no: i * 1.7, net: p === S ? 1 : 0 }); });
  if (S.yas < 2) return { yer, K: K.filter((q) => q.id !== "ben") }; return { yer, K };
}
/* kişinin sayfasındaki eylemlerden en çok kullanılanlar */
const SN_EYLEM = [[/^Sohbet et/, "Sohbet et", "sohbet"], [/^Vakit geçir/, "Vakit geçir", "kahve"], [/^(Oyna|Oyun oyna)/, "Oyna", "oyun"], [/^Hediye/, "Hediye al", "hediye"], [/^Sarıl/, "Sarıl", "kalp"], [/^Mesaj/, "Mesaj at", "sohbet"], [/^Harçlık iste/, "Harçlık iste", "cuzdan"], [/^Barış/, "Barış", "gul"]];
function snKisiKart(p) {
  const t = document.createElement("template"); t.innerHTML = kisiSayfasi(p).h; const R = [...t.content.querySelectorAll("button.satir")].map(yrOku), L = []; for (const [re, ad, ik] of SN_EYLEM) { const r = R.find((x) => re.test(x.a) && !x.kapali); if (r && L.length < 3) L.push(`<button class="sf-e${L.length ? "" : " ana"}" data-a="${r.act}">${snIk(ik, 20)}<span>${ad}</span></button>`); }
  L.push(`<button class="sf-e${L.length ? "" : " ana"}" data-a="${act(() => sayfaAc(() => kisiSayfasi(p)))}">${snIk("nokta", 20, 3)}<span>Hepsi</span></button>`); const B = S.log.filter((q) => q.y === S.yas && q.m && !["baslik", "para", "sistem", "rozet"].includes(q.t) && q.m.length < 130 && snKim(q.m) === p).slice(-2);
  return `<div class="sf-kisi" data-k="${p.id}"><div class="sf-ku">${snYuz(p, 64)}<div><h3>${esc(p.ad)}, ${p.yas}</h3><p>${esc(iliskiAd(p))}${p.meslek && p.yas >= 18 ? `, ${esc(p.meslek)}` : ""}</p></div>${snYakBar(p.tip === "dusman" ? 0 : p.yakinlik)}</div>${p.yas >= 4 ? `<p class="sf-soz">“${esc(snKisiSoz(p))}”</p>` : ""}<div class="sf-el">${L.join("")}</div>${B.length ? `<div class="sf-bu"><h4>Bu yıl birlikte</h4>${B.map((q) => `<p>${esc(q.m)}</p>`).join("")}</div>` : ""}</div>`;
}
GIYSI["İlişkiler"] = (K) => {
  for (const l of K.querySelectorAll(".liste .satir")) { const o = yrOku(l), b = l.querySelector(".st-m .bar"); if (!o.sol || o.oran == null || !b) continue; b.outerHTML = snYakBar(o.oran); if (/Düşman|düşman/.test(o.d)) l.querySelector(".sn-yb").classList.add("kin"); const y = l.querySelector(".sn-yb"); l.querySelector(".st-m").after(y); l.querySelector(".ok")?.remove(); }
  const P = snAilePlan(), L = P.K.filter((q) => q.id !== "ben").map((q) => S.kisiler.find((p) => String(p.id) === q.id)); if (!L.length) { yrBas(K, `<div class="sf-bosluk"></div>`); return { cls: "sn-sf yr-iliski", bagla: snSayfaBagla() }; } let sec_ = L.find((p) => p.id === snSec) || L[0];
  const cip = [...P.K].map((q) => { const p = L.find((e) => String(e.id) === q.id); return p ? `<button class="sf-cip" data-k="${p.id}" aria-pressed="${p === sec_}">${esc(["anne", "baba"].includes(p.tip) ? iliskiAd(p) : p.ad)}</button>` : `<span class="sf-cip ben" data-k="ben">Sen</span>`; }).join("");
  yrBas(K, `${snFoto(P, cip)}<div class="sf-kart">${snKisiKart(sec_)}</div>`); snKartla(K);
  const ara = (k, b, s, x) => { const C = [...k.querySelectorAll(".sf-cip")].map((c) => ({ c, b: b[c.dataset.k] })).filter((q) => q.b).sort((m, n) => m.b[0] - n.b[0]), W = k.clientWidth, O = (W - 390 * s) / 2; let son = [-99, -99]; for (const { c, b: v } of C) { const w = c.offsetWidth, x0 = Math.max(6, Math.min(W - w - 6, O + v[0] * s - w / 2)); let y0 = x + v[2] * s - 42; if (x0 < son[0] + 4) { y0 = Math.abs(y0 - son[1]) < 36 ? son[1] + (son[2] ? 36 : -36) : y0; } y0 = Math.max(74, y0); c.style.cssText = `left:${x0.toFixed(0)}px;top:${y0.toFixed(0)}px;opacity:1`; son = [x0 + w, y0, y0 < x + v[2] * s - 60]; } };
  const bag = snSayfaBagla({ ad: "aile", P, ust: 124, alt: "Sen ve yakınların", ara });
  return { cls: "sn-sf yr-iliski", bagla: (el) => { bag(el); el.querySelector(".sf-foto").addEventListener("click", (v) => { const c = v.target.closest("button.sf-cip"); if (!c) return; const p = L.find((q) => String(q.id) === c.dataset.k); if (!p || p === sec_) return; sec_ = p; snSec = p.id; ses("tik"); el.querySelectorAll("button.sf-cip").forEach((q) => q.setAttribute("aria-pressed", q === c)); el.querySelector(".sf-kisi").outerHTML = snKisiKart(p); b3PIsle(); }); const s = el.querySelector("header .ikon:last-child"); if (s && !S.hapis) { const g = document.createElement("button"); g.className = "sf-ust"; g.dataset.a = act(() => sayfaAc(typeof soyAgaciSayfasi === "function" ? soyAgaciSayfasi : soyAgaci)); g.innerHTML = `${snIk("soy", 19)}<span>Soy ağacı</span>`; s.before(g); } } };
};

/* ================= varlıklar ================= */
/* en değerli araban; çocukken ailenin arabası */
const snOto = () => S.varlik.filter((v) => v.tip === "araba").sort((a, b) => (b.deger || 0) - (a.deger || 0))[0] || (S.yas < 18 && S.evde ? aileOto() : null);
function snVarlikPlan() {
  if (S.hapis) return { yer: "hucre", K: [snKi(S, { ...snYer("hucre", -1.6, 0, 0.05), poz: "ayakta", yuz: "ciddi", net: 1 })] }; if (S.yas < 3) return { yer: "cocuk", K: [] };
  if (S.yas < 18 && !snOto()) return { yer: "cocuk", K: [snKi(S, { ...snYer("cocuk", -1.6, 0, 0.05), poz: "ayakta", yuz: "sicak", net: 1 })] }; const v = snOto(), y = S.cins === "K" ? "bel" : "onde";
  if (v) { const t = otoTani(v), id = t && MA_MODEL[t.id] ? t.id : maTurAd(t); return { yer: "arac", K: [snKi(S, { ...snYer("arac", -9, 13, 0.3), poz: y, net: 1, yuz: "sicak" })], araba: { id, set: t && MA_MODEL[t.id] ? v.set || 0 : null, renk: (otoSetler(t.id)[v.set || 0] || otoSetler(t.id)[0]).r[1], ...snYer("arac", 5, -1, -1.02) } }; }
  return { yer: "sokak", K: [snKi(S, { ...snYer("sokak", -1.8, 0, 0.06), poz: y, net: 1, yuz: S.st.mutluluk > 40 ? "sicak" : "normal" })] };
}
const maTurAd = (t) => ({ suv: "suv", hatch: "hatch" }[t && t.t] || "sedan");
const _giyVarlik = GIYSI["Varlıklar"];
GIYSI["Varlıklar"] = (K, v) => {
  const oz = K.querySelector(".ozet.iki"), r = _giyVarlik(K, v), P = snVarlikPlan(), c = S.yas < 13, ot = P.araba ? snOto() : null, ev = evSahibi() ? S.varlik.find((x) => x.tip === "ev" && evinV() === x) || S.varlik.find((x) => x.tip === "ev") : null, konut = oz ? (oz.querySelector(".tam") || {}).textContent || "" : "", kira = S.yas >= 18 && !ev && !S.evde && !S.hapis && !(S.okul && S.okul.tur === "uni") ? fx(GIDER.kira * sehirBul(S.sehir).k) : 0;
  const tag = [ot ? `<span class="sf-fi" data-k="araba"><small>${esc(ot.ad)}</small><b>${tl(ot.deger * S.fiyat)}</b></span>` : "", ev ? `<span class="sf-fi ev"><small>Evin</small><b>${tl(ev.deger * S.fiyat)}</b></span>` : kira ? `<span class="sf-fi ev"><small>Kira, aylık</small><b>${tl(kira)}</b></span>` : ""].join(""), sat = (ik, a, d, s, f) => `<${f ? "button" : "div"} class="sf-mal"${f ? ` data-a="${act(f)}"` : ""}>${snSimge(ik)}<span><b>${a}</b><small>${d}</small></span><strong>${s}</strong></${f ? "button" : "div"}>`;
  const D = S.yas >= 18 && !S.hapis ? [["Ev bak", evSayfasi, 1], ["Araba bak", arabaSayfasi, S.ehliyet], ["Yatırım yap", bankaSayfasi, 1]].map(([a, f, ac], i) => `<button class="sf-e${i ? "" : " tur"}"${ac ? ` data-a="${act(() => sayfaAc(f))}"` : ` aria-disabled="true" data-a="${act(() => {})}"`}><span>${a}${ac ? "" : "<small>Ehliyet yok</small>"}</span></button>`).join("") : "";
  if (oz) oz.remove(); yrBas(K, `${snFoto(P, tag)}<div class="sf-kart"><div class="sf-top"><span>${c ? "Kumbaran" : "Toplam değer"}</span><b class="${netServet() < 0 ? "eksi" : ""}">${tl(c ? S.para : netServet())}</b></div>${c ? "" : sat("cuzdan", "Nakit paran", S.para < 0 ? "Hesabın ekside" : "Hesabında duran", `<span class="${S.para < 0 ? "eksi" : ""}">${tl(S.para)}</span>`, S.yas >= 18 && !S.hapis ? () => sayfaAc(bankaSayfasi) : null)}${S.yas >= 18 && !S.hapis ? (() => { const B = butce(), n = Math.round((B.gelir - B.gider) / 120) * 10; return sat("liste", n < 0 ? "Aylık açığın" : "Ay sonunda kalan", "Gelir ve giderine bak", `<span class="${n < 0 ? "eksi" : ""}">${tl(fx(Math.abs(n)))}</span>`, () => sayfaAc(gelirGiderSayfasi)); })() : ""}${konut ? (konut === "Ailenle yaşıyorsun" && S.aileD ? sat("ev", konut, esc(S.aileD.ev), IK.ileri, () => sayfaAc(aileSayfasi)) : sat(ev ? "anahtar" : "ev", esc(konut), ev ? esc(`${ev.ad}, ${ev.sehir}`) : esc(yerAd()), "")) : ""}${D ? `<div class="sf-el uc">${D}</div>` : ""}</div>`);
  snKartla(K); const ara = (k, b, s, y) => { const W = k.clientWidth, O = (W - 390 * s) / 2, a = k.querySelector('.sf-fi[data-k="araba"]'), h = k.querySelector(".sf-fi.ev"); if (a && b.araba) a.style.cssText = `right:${Math.max(10, W - (O + 352 * s)).toFixed(0)}px;top:${Math.max(84, y + b.araba[2] * s - 46).toFixed(0)}px;opacity:1`; if (h) h.style.cssText = `left:${Math.max(12, O + (P.yer === "arac" ? 14 : 250) * s).toFixed(0)}px;top:${Math.max(80, y + (P.yer === "arac" ? 148 : 96) * s).toFixed(0)}px;opacity:1`; };
  const bag = snSayfaBagla({ ad: "varlik", P, ust: P.yer === "arac" ? 170 : 104, alt: ot ? `${ot.ad} aracının yanındasın` : "", ara }); return { ...r, cls: `sn-sf ${r.cls || ""}`, bagla: (el) => { bag(el); if (r.bagla) r.bagla(el); } };
};

/* ================= kişi sayfası: yakın plan ================= */
const _kisiSahne = kisiSayfasi;
kisiSayfasi = function (p) {
  const r = _kisiSahne(p); if (telModu() || !p || !p.gor || p.tip === "pet" || !p.canli || p.yas < 1 || r.cls || r.giysi || S.hapis || !b3Var() || !S.kisiler.includes(p)) return r;
  const P = snYakP(p); return { ...r, cls: "sn-sf sf-kis", h: `${snFoto(P)}<div class="sf-kart">${r.h}</div>`, bagla: (el) => { snSayfaBagla({ ad: "y" + p.id, P, yakin: 1, alt: p.ad })(el); if (r.bagla) r.bagla(el); } };
};

/* ================= kariyer ve okul: iş başında ================= */
function snIsPlan() {
  const ok = S.okul, is = S.is && !S.is.yarim ? S.is : null, m = S.st.mutluluk > 40 ? "sicak" : "normal", D = (yer, o = {}) => ({ yer, K: S.yas < 3 ? [] : [snKi(S, { ...snYer(yer, -1.6, 0, 0.05), poz: S.yas < 14 ? "ayakta" : S.cins === "K" ? "bel" : "onde", yuz: m, net: 1, ...o })] });
  if (S.hapis) return D("hucre", { yuz: "ciddi", poz: "ayakta" }); if (is) { let y = is.id in SN_IS ? SN_IS[is.id] : "ofis"; if (y === "park" || !SN_YER[y]) y = y === "park" ? "park-yaz" : "ofis"; return D(y, { av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), kiyafet: typeof kiyafetTuru === "function" ? kiyafetTuru() : null } }); }
  if (ok) return D(["uni", "yl", "dr"].includes(ok.tur) ? "kampus" : "sinif"); return D(S.yas < 13 ? "cocuk" : S.yas < 20 ? "genc" : S.emekli ? "park-yaz" : `salon${snEv()}`);
}
const _giyIs = GIYSI["Kariyer"];
GIYSI["Okul"] = GIYSI["Kariyer"] = (K, v) => { const r = _giyIs(K, v), P = snCerceve(snIsPlan()); yrBas(K, `${snFoto(P)}<div class="sf-kart"></div>`); snKartla(K); const bag = snSayfaBagla({ ad: "is", P, ust: 96, alt: "" }); return { ...r, cls: `sn-sf ${r.cls}`, bagla: (el) => { bag(el); if (r.bagla) r.bagla(el); } }; };

/* ================= etkinlikler: harita üstte ================= */
const _giyEtk = GIYSI["Etkinlikler"];
GIYSI["Etkinlikler"] = (K, v) => { const r = _giyEtk(K, v), h = r && K.querySelector(".yr-harita"); if (!h) return r; const d = document.createElement("div"), k = document.createElement("div"); d.className = "sf-foto sf-harita"; k.className = "sf-kart"; h.before(d); d.append(h); d.after(k); snKartla(K); return { ...r, cls: `sn-sf sn-acik ${r.cls}`, bagla: snSayfaBagla() }; };
