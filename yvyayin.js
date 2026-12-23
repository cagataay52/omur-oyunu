"use strict";
/* ÖMÜR — yayıncılık: canlı yayın. Üç tur oyun, arada bir olay, altta akan sohbet, bağışlar, troller, sorular ve yayın karnesi.
   Ekran saati salon.js'teki kzSaat'tir; yarıda bırakılan yayın v.canli kaydından bir kez hesaplanır. */

const YV_TUR = 3, YV_BASLIK = {
  toz: ["Sakin bir kasaba akşamı", "Bugün tek can bile vermiyorum", "BU TAVUK HER ŞEYİ DEĞİŞTİRDİ"], dam: ["Kediyle damlarda gezinti", "Rekor kırılana kadar kapatmıyoruz", "KEDİ KONUŞTU, YEMİN EDERİM"], sahil: ["Gün batımı, sahil, siz", "Hiç çarpmadan sahil turu", "FREN TUTMADI, SONA KADAR İZLE"], kule: ["Kat kat, dert dert", "Bulutların üstüne çıkıyoruz", "BİNA YIKILDI MI?"], sohbet: ["Çayını al gel", "Bana her şeyi sorabilirsin", "HER ŞEYİ ANLATIYORUM"],
};
const YV_BSL = [["Sakin", 1, 1, 2], ["İddialı", 1.14, 0, 0], ["Tık tuzağı", 1.42, -4, -7]]; // ad, izleyici, hava, başlangıç ilgisi
const yvLim = (a, b, x) => Math.max(a, Math.min(b, x));

/* yarıda kalan yayın: en son kaydedilen hâliyle bir kez hesaplanır */
function yvYarim(v) { const g = v && v.canli; if (!g) return; v.canli = null; if (g.es != null) return; yvYayinOde(v, g); kaydet(); }
const _yvSayfaKapat = sayfaKapat; sayfaKapat = function () { _yvSayfaKapat(); if (S && S.yayin) yvYarim(S.yayin); };
const _yvSayfaGeri = sayfaGeri; sayfaGeri = function () { _yvSayfaGeri(); if (S && S.yayin && !document.querySelector("#sheet .kz-yv .yv-can")) yvYarim(S.yayin); };
/* g: { oyun, top, ilo, tepe, oran, nes, abn, P, kom } → kazanç ve değişimler */
function yvYayinOde(v, g) {
  const p = g.P.length ? g.P.reduce((a, b) => a + b, 0) / g.P.length : 40, o = g.oran, para_ = Math.round(fx(g.top * (g.top > 0 ? 0.8 : 1))), eski = Math.round(v.ort), dn = Math.round(yvLim(-16, 14, g.nes) * Math.max(0.3, o)), vir = o > 0.9 && g.ilo > 66 && Math.random() < 0.12 + g.kom / 90;
  const yer = g.ilo > 42 ? yvLim(0.03, 1, 1.25 * (1 - Math.log(Math.max(1, v.ort)) / Math.log(7e4))) : 0.6; v.ort = Math.max(2, v.ort * (1 + ((g.ilo - 42) / 100) * 0.8 * yer * o * (vir ? 1.7 : 1)) + (g.ilo / 24) * o); const tak = Math.max(0, Math.round((g.tepe * (0.1 + g.ilo / 300) * o + 5 * o) * (vir ? 2.5 : 1) + v.tak * (g.tak || 0))); v.tak += tak; v.abone += Math.round(g.abn * o); v.nes = kis(v.nes + dn); v.yor = Math.round(kis(v.yor + (7 - v.esya.koltuk * 1.4) * o + (g.yor || 0)));
  v.bec[g.oyun] = Math.min(100, Math.round((v.bec[g.oyun] || 0) + (100 - (v.bec[g.oyun] || 0)) * 0.034 * g.P.length * (0.55 + p / 140)));
  if (para_ > 0) yvKazan(v, para_); else if (para_ < 0) para(para_); takipciEkle(tak * 0.2); st("mutluluk", g.ilo > 60 ? 3 : g.ilo < 38 ? -2 : 1); if (g.klip && o > 0.6) { v.an.unshift({ y: S.dogum + S.yas, t: g.klip, n: Math.round(g.tepe * (3 + Math.random() * 6) * (vir ? 9 : 1)) + 12 }); v.an.length = Math.min(8, v.an.length); }
  yvPlaket(v); return { p: Math.round(p), para: para_, tak, dort: Math.round(v.ort) - eski, dn, vir };
}

/* ---------- Sahne ---------- */
function yvYayinBasla(m, oyun, bas) {
  const v = m.v, g = yvGun(v); if (g.n >= YV_HAK || m.canli) return; g.n++; const B = YV_BSL[bas];
  Object.assign(m, { canli: 1, es: null, oyun, bas, ad: YV_BASLIK[oyun][bas], tur: 0, ilgi: 48 + B[3], ilT: 0, top: 0, sey: Math.max(1, v.ort * 0.22), tepe: 1, P: [], gz: 0, dur: 0, fz: "", nesD: B[2], takD: 0, yorD: 0, abn: 0, komM: 0, klip: "", kat: 1, egri: [], olduK: [], hz: m.hz || 1 });
  m.taban = Math.max(3, v.ort * B[1] * YV_OYUN[oyun].ilgi * (0.88 + Math.random() * 0.24) * (0.9 + yvKal(v) / 400)); m.oynY = { [oyun]: 1 }; yvCanKur(m); v.canli = yvKayit(m); kaydet(); yvTur(m);
}
const yvKayit = (m) => ({ oyun: m.oyun, top: Math.round(m.top), ilo: m.gz > 1 ? m.ilT / m.gz : m.ilgi, tepe: Math.round(m.tepe), oran: Math.min(1, m.P.length / YV_TUR + (m.o && m.fz === "oyun" ? Math.min(1, m.o.t / m.o.sure) / YV_TUR : 0)), nes: m.nesD, tak: m.takD, yor: m.yorD, abn: m.abn, P: m.P.slice(), kom: m.komM, klip: m.klip });
function yvCanKur(m) {
  const v = m.v, e = document.createElement("div"); e.className = "yv-can" + (m.es ? " are" : ""); m.sahne.classList.add("canli"); m.sahne.append(e); m.can = e; const K = [92, 55, 14].map((r) => `<img alt="" src="${kzVeri(yvKamSvg(v, S.gor, S.yas, S.cins, r))}">`).join(""); [92, 55, 14].forEach((r, i) => b3SvgHazir(() => yvKamSvg(v, S.gor, S.yas, S.cins, r), 20000).then((s) => { const x = m.can === e && e.querySelectorAll(".yv-cam img")[i]; if (x) x.src = kzVeri(s); }));
  e.innerHTML = `<div class="yv-cu">${m.es ? `<div class="yv-sk" id="yv-sk"></div>` : `<span class="yv-lv"><i></i>CANLI</span><span class="yv-iz">${yvIk("kisi")}<b id="yv-iz">0</b></span><span class="yv-il" aria-hidden="true"><i id="yv-il"></i></span><span class="yv-bg">${yvIk("para")}<b id="yv-bg">₺0</b></span>`}</div>
    <div class="yv-ek" id="yv-ek"><canvas id="yv-cv" aria-label="Oyun ekranı"></canvas><div class="yv-soh" id="yv-soh" hidden></div><div class="yv-cam" id="yv-cam">${K}</div><p class="yv-bal" id="yv-bal" aria-live="polite"></p><div class="yv-uy" id="yv-uy"></div><div class="yv-say" id="yv-say"></div></div>
    ${m.es ? `<div class="yv-tri" aria-hidden="true"></div>` : `<div class="yv-bs"><b>${esc(m.ad)}</b><small>${esc(v.ad)}, <span id="yv-oy">${YV_OYUN[m.oyun].ad}</span></small></div>`}<div class="yv-pin" id="yv-pin"></div><div class="yv-sb" id="yv-sb"></div>
    <div class="yv-dg">${m.es ? `<button data-k="cekil">Maçı bırak</button>` : `<button data-k="seslen">${yvIk("sohbet")}Sohbete seslen</button><button data-k="bitir">Yayını bitir</button>`}</div>`;
  m.kq = (s) => e.querySelector(s); m.kuy = []; m.sohT = 0.4; m.bgT = 9; m.trT = 11; m.srT = 7; m.pin = []; m.sesT = 0; m.ruhT = 0; m.klN = 0; yvRuh(m, 1, 0);
  const cv = m.kq("#yv-cv"), yer = (x) => { const r = cv.getBoundingClientRect(), o = m.o; return [(x.clientX - r.left) * o.W / r.width, (x.clientY - r.top) * o.H / r.height]; };
  cv.addEventListener("pointerdown", (x) => { x.preventDefault(); if (m.o && m.fz === "oyun" && !m.dur) { try { cv.setPointerCapture(x.pointerId); } catch (h) {} m.o.bas(...yer(x)); } }); for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, () => m.o && m.o.birak());
  if (!m.kl) { m.kl = 1; const TU = { ArrowLeft: "sol", ArrowRight: "sag", ArrowUp: "yukari", " ": "yukari" }, f = (b) => (x) => { if (m.olu) return; if (!m.o || m.fz !== "oyun" || m.dur || !TU[x.key] || (x.key === " " && x.target.closest && x.target.closest("button"))) return; x.preventDefault(); if (b && !x.repeat || !b) if (b || TU[x.key] !== "yukari") m.o.tus(TU[x.key], b); }; const a = f(true), b = f(false); document.addEventListener("keydown", a); document.addEventListener("keyup", b); m.klSil = () => { document.removeEventListener("keydown", a); document.removeEventListener("keyup", b); }; }
}
function yvEkBoy(m) { const e = m.kq("#yv-ek"), w = e.clientWidth, h = e.clientHeight; if (m.cw === w && m.ch === h && m.cx) return; m.cw = w; m.ch = h; m.cx = kzTuval(m.kq("#yv-cv"), w, h); }
function yvRuh(m, i, ms = 1500) { const L = m.can.querySelectorAll(".yv-cam img"); L.forEach((x, n) => x.classList.toggle("on", n === i)); m.ruhT = ms / 1000; const c = m.kq("#yv-cam"); if (ms && c && !sakinHareket()) { c.classList.remove("zip"); void c.offsetWidth; if (i === 0) c.classList.add("zip"); } }
function yvKonus(m, t) { const b = m.kq("#yv-bal"); b.textContent = t; b.classList.add("ac"); m.balT = Math.max(2.2, t.length * 0.065); }

/* ---------- Turlar ---------- */
function yvTur(m, ek = {}) {
  if (m.olu || !m.canli) return; const v = m.v, soh = m.oyun === "sohbet"; m.cx = null; yvEkBoy(m); m.can.classList.toggle("sohbet", soh); m.kq("#yv-soh").hidden = !soh; const oy = m.kq("#yv-oy"); if (oy) oy.textContent = YV_OYUN[m.oyun].ad;
  const cam = m.kq("#yv-cam"), bec = yvBecN(v, m.oyun), zor = yvLim(0, 1, 0.05 + m.tur * 0.2 + bec / 190); m.o = soh ? null : yvOyunKur(m.oyun, m.cw, m.ch, ek.zor == null ? zor : ek.zor, bec, { kamera: [cam.offsetWidth + 18, cam.offsetHeight + 18], sure: 32, ...ek });
  if (m.o) m.o.olay = (t, n) => yvOyOlay(m, t, n);
  m.fz = "say"; m.sayT = 2.7; const s = m.kq("#yv-say"); s.innerHTML = `<b>${m.es ? esc(ek.baslik || "Harita") : m.tur ? `${m.tur + 1}. tur` : "Yayındasın"}</b><strong>3</strong><span>${YV_OYUN[m.oyun].d}</span>`; s.classList.add("ac"); if (!m.es && !m.tur) { yvKonus(m, sec(["Selam herkese, hoş geldiniz!", "Ses geliyor mu? Süper.", "Geldik, buradayız!"])); yvPatla(m, "selam", 5, 2.4); }
}
function yvOyOlay(m, t, n) {
  const d = { vur: 0.32, kombo: 2.6, yan: -2.4, kac: -0.7, sivil: -0.8, bos: 0 }[t]; if (d == null) return; m.ilgi = yvLim(4, 100, m.ilgi + d); if (m.es) return yvEsOlay(m, t, n);
  if (t === "kombo") { m.komM = Math.max(m.komM, n); yvRuh(m, 0, 1700); yvPatla(m, "kombo", 4, 1.3); if (n >= 5 && n > m.klN) { m.klN = n; m.klip = `${YV_OYUN[m.oyun].ad}, ${n} seri`; } if (Math.random() < 0.4) yvKonus(m, sec(["Oha!", "Gördünüz mü bunu?", "Ellerim titriyor!", "Durmak yok!"])); }
  if (t === "yan") { yvRuh(m, Math.random() < 0.5 ? 2 : 0, 1900); yvPatla(m, "yan", 4, 1.4); if (!m.klip) m.klip = sec(["O düşüş", "Rezil olduğum an", "Ekrana bakakaldım"]); if (Math.random() < 0.55) yvKonus(m, sec(["Yok artık!", "Bunu kimse görmedi.", "Kedi bastı, kedi.", "Neyse, ısınma turuydu."])); }
  if (t === "sivil") { yvRuh(m, 2, 1200); yvPatla(m, "sivil", 3, 1.2); m.klip = m.klip || "Tavuk faciası"; } if (t === "vur" && Math.random() < 0.22) yvPatla(m, "vur", 1, 0.8); if (t === "kac" && Math.random() < 0.6) yvPatla(m, "kac", 1, 0.6);
}
function yvYayinAdim(m, dt) {
  if (m.fz === "say") { const a = Math.ceil(m.sayT / 0.9); m.sayT -= dt; const b = Math.ceil(m.sayT / 0.9); if (b !== a && b > 0) { m.kq("#yv-say strong").textContent = b; kzSes("tik"); } if (m.sayT <= 0) { m.kq("#yv-say").classList.remove("ac"); m.fz = "oyun"; kzSes("horoz", 2); if (m.oyun === "sohbet") yvKartlar(m); } }
  else if (m.fz === "oyun" && m.o) { m.o.adim(dt); if (m.es) yvEsAdim(m, dt); if (m.o.t >= m.o.sure) return yvTurBit(m, m.o.p()); }
  const kt = m.kartT; if (kt && m.fz === "oyun") { kt.z -= dt; kt.i.style.transform = `scaleX(${Math.max(0, kt.z / kt.ilk)})`; if (kt.z <= 0) { m.kartT = null; kt.f(); } }
  if (m.fz !== "oyun" && m.fz !== "say") return; if (m.balT > 0 && (m.balT -= dt) <= 0) m.kq("#yv-bal").classList.remove("ac"); if (m.ruhT > 0 && (m.ruhT -= dt) <= 0) yvRuh(m, m.ilgi > 68 ? 0 : 1, 0); if (m.es) return yvAnlat(m, dt);
  m.gz += dt; m.ilT += m.ilgi * dt; const hedI = m.oyun === "sohbet" ? 52 : 30 + (m.o ? m.o.p() * 0.42 : 21); m.ilgi += (hedI - m.ilgi) * dt * 0.02; const hed = Math.max(1, m.taban * m.kat * (0.42 + m.ilgi / 82)); m.sey += (hed - m.sey) * Math.min(1, dt * 0.16) + (Math.random() - 0.5) * Math.sqrt(m.sey) * 0.35; m.sey = Math.max(1, m.sey); m.tepe = Math.max(m.tepe, m.sey); if (m.egri.length < m.gz) m.egri.push(Math.round(m.sey));
  const n = Math.round(m.sey); if (n !== m.sn && (m.snT = (m.snT || 0) - dt) <= 0) { m.sn = n; m.snT = 0.35; m.kq("#yv-iz").textContent = yvDil(n); m.kq("#yv-il").style.transform = `scaleX(${n1(m.ilgi) / 100})`; }
  for (const k of [...m.kuy]) if ((k.z -= dt) <= 0) { m.kuy.splice(m.kuy.indexOf(k), 1); yvYaz(m, k); } if ((m.sohT -= dt) <= 0) { const hzl = yvLim(0.32, 3, 0.26 + Math.log10(m.sey + 1) * 0.72); m.sohT = (0.5 + Math.random()) / hzl; yvYaz(m, yvRast(m)); }
  if ((m.bgT -= dt) <= 0) { m.bgT = 6 + Math.random() * 7; if (Math.random() < yvLim(0.16, 0.92, 0.14 + Math.log10(m.sey + 1) * 0.24 + (m.ilgi - 50) / 200)) yvBagis(m); } if (Math.random() < dt * yvLim(0.012, 0.3, m.sey / 1500) * (0.5 + m.ilgi / 100)) { m.abn++; const k = yvNick(m); yvYaz(m, { n: k, abone: 1, t: sec(["abone oldu", S.yas > m.v.yil ? `${rnd(2, Math.min(60, (S.yas - m.v.yil) * 12))}. ayında` : "ilk günden abone", "hediye abonelik açtı"]) }); kzSes("horoz", 1); }
  if ((m.trT -= dt) <= 0) { m.trT = 10 + Math.random() * 9; yvPin(m, { tr: 1, n: sec(YV_NICK) + rnd(1, 99), t: sec(YV_SOZ.trol), om: 9 }); } if ((m.srT -= dt) <= 0) { m.srT = 13 + Math.random() * 9; if (m.oyun !== "sohbet") { const L = YV_SORU.filter((q) => !m.olduK.includes(q[0])), q = sec(L.length ? L : YV_SORU); m.olduK.push(q[0]); yvPin(m, { q, n: sec(YV_NICK), t: q[0], om: 11 }); } }
  for (const p of [...m.pin]) { p.om -= dt; p.i.style.transform = `scaleX(${Math.max(0, p.om / p.ilk)})`; if (p.tr && p.om < p.ilk - 2 && !p.md) { p.md = 1; if (Math.random() < Math.min(0.85, m.v.mod.length * 0.3)) { yvPinSil(m, p); yvYaz(m, { sis: 1, t: `Moderatör ${yvModAd(m)}, ${p.n} adlı kişiyi susturdu` }); continue; } } if (p.om <= 0) { yvPinSil(m, p); if (p.tr) { m.ilgi = Math.max(4, m.ilgi - 4); m.nesD -= 1; yvYaz(m, { n: p.n, t: sec(YV_SOZ.trol) }); yvPatla(m, "kotu", 2, 1.4); } } }
  if (m.gz > (m.kyT || 0)) { m.kyT = m.gz + 4; m.v.canli = yvKayit(m); kaydet(); }
}
function yvTurBit(m, p) {
  p = Math.round(kis(p)); m.P.push(p); m.fz = "ara"; m.tur++; if (m.o) m.o.birak(); if (m.es) return yvEsTurBit(m, p); m.ilgi = yvLim(4, 100, m.ilgi + (p - 52) / 9); m.v.canli = yvKayit(m); m.v.canli.oran = Math.min(1, m.P.length / YV_TUR); kaydet(); kzSes(p > 55 ? "kazan" : "dus", 3); for (const q of [...m.pin]) yvPinSil(m, q);
  m.bekle(sakinHareket() ? 200 : 650, true).then(() => { if (m.olu || !m.canli) return; if (m.tur >= YV_TUR) yvBitir(m); else yvAra(m); });
}

/* ---------- Sohbet ---------- */
const yvNick = () => { const a = sec(YV_NICK); return Math.random() < 0.35 ? a + rnd(1, 99) : a; }, yvNRenk = (n) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return YV_NR[h % YV_NR.length]; };
const yvModAd = (m) => { const q = sec(m.v.mod); return typeof q === "string" ? q : (kisi(q) || { ad: "Moderatör" }).ad; };
function yvRast(m) {
  if (Math.random() < 0.055) { const L = ["anne", "baba", "kardes", "arkadas", "es", "cocuk"].flatMap((t) => canli(t).filter((p) => p.yas >= 8 && p.yakinlik > 30).slice(0, 3).map((p) => [t, p])); if (L.length) { const [t, p] = sec(L), U = { anne: "Annen", baba: "Baban" }[t]; return { n: U || p.ad, yak: 1, t: sec(YV_KSOZ[t]) }; } }
  const t = m.sey < 9 && Math.random() < 0.3 ? "az" : m.gz < 9 && Math.random() < 0.6 ? "selam" : m.ilgi > 74 && Math.random() < 0.35 ? "iyi" : "genel"; let s = sec(YV_SOZ[t]), i = 0; while (m.sonS && m.sonS.includes(s) && i++ < 6) s = sec(YV_SOZ[t]); m.sonS = [s, ...(m.sonS || [])].slice(0, 9); return { n: yvNick(), t: s };
}
function yvPatla(m, tur, n, sure) { const k = Math.min(n, 1 + Math.round(Math.log10(m.sey + 1) * 2)), L = [...YV_SOZ[tur]]; for (let i = 0; i < k && L.length; i++) { const t = L.splice(Math.floor(Math.random() * L.length), 1)[0]; m.kuy.push({ n: yvNick(), t, z: 0.15 + Math.random() * sure }); } }
const yvSozH = (t) => esc(t).replace(/:([a-z]+):/g, (h, a) => (YV_IFADE[a] ? yvIfade(a) : h));
function yvYaz(m, o) {
  const s = m.kq("#yv-sb"); if (!s) return; const p = document.createElement("p"); if (o.sis) { p.className = "sis"; p.textContent = o.t; } else { p.className = o.abone ? "abn" : o.yak ? "yak" : o.ben ? "ben" : ""; const ab = !o.yak && !o.ben && !o.sade && (o.n.length * 7 + o.n.charCodeAt(0)) % 5 < 2; p.innerHTML = `${o.ben ? "" : o.yak ? yvIfade("kalp") : ab ? yvIfade("pervane") : ""}<b style="color:${o.ben ? "var(--rl)" : yvNRenk(o.n)}">${esc(o.n)}</b> ${yvSozH(o.t)}`; }
  s.append(p); while (s.childElementCount > 30) s.firstChild.remove();
}
function yvPin(m, o) { if (m.pin.length >= 2 || m.pin.some((x) => !!x.tr === !!o.tr)) return; const e = document.createElement("div"); e.className = o.tr ? "tr" : ""; e.innerHTML = `<span><b>${esc(o.n)}</b>${esc(o.t)}</span><button data-k="${o.tr ? "sustur" : "cevap"}">${o.tr ? "Sustur" : "Cevapla"}</button><i></i>`; Object.assign(o, { e, i: e.querySelector("i"), ilk: o.om }); m.pin.push(o); m.kq("#yv-pin").append(e); if (o.tr) kzSes("tik"); }
function yvPinSil(m, p) { m.pin = m.pin.filter((x) => x !== p); p.e.remove(); }
function yvBagis(m) {
  const say = m.sey > 2500 ? rnd(2, Math.min(90, 2 + Math.round(m.sey / 260))) : 1, ham = Math.max(10, Math.min(2500, (12 + Math.sqrt(m.sey) * 7) * (0.3 + Math.random() * Math.random() * 4) * (0.6 + m.v.nes / 140))), n = ham < 50 ? Math.round(ham / 10) * 10 : ham < 300 ? Math.round(ham / 25) * 25 : Math.round(ham / 100) * 100, top = n * (say > 1 ? say * 0.7 : 1);
  m.top += top; m.ilgi = Math.min(100, m.ilgi + 1); const k = yvNick(), e = document.createElement("div"); e.innerHTML = `${yvIfade("pervane")}<span><b>${esc(k)}${say > 1 ? ` ve ${say - 1} kişi` : ""}</b> <strong>${tl(fx(Math.round(top / 5) * 5))}</strong><small>${sec(YV_BMSJ)}</small></span>`; const u = m.kq("#yv-uy"); u.innerHTML = ""; u.append(e); setTimeout(() => e.remove(), 3600 / Math.max(1, m.hz)); kzSes("para"); yvRuh(m, 0, 1500); m.kq("#yv-bg").textContent = kisaTL(fx(m.top)); if (Math.random() < 0.6) yvKonus(m, sec([`Teşekkürler ${k}!`, "Eline sağlık, çok sağ ol!", `${k}, yaptın yine yapacağını!`, "Kalp size!"]));
}
/* canlı yayındaki düğmeler */
function yvCanTus(m, k, b) {
  if (k === "bitir") { if (m.fz === "ara" && document.querySelector(".kz-yv .kz-pano")) return; m.dur = 1; kzPano(m.sahne, "Yayını bitir", `<p>${m.P.length ? "Buraya kadar olan yayın sayılır." : "Daha yeni başladın. Şimdi kapatırsan kimse yayını hatırlamaz."}</p>`, [["Devam et", () => { m.dur = 0; }], ["Bitir", () => { m.dur = 0; yvBitir(m); }, "ana"]]); const p = m.sahne.querySelector(".kz-pano"); if (p) p.addEventListener("click", (x) => { if (x.target === p) m.dur = 0; }); return; }
  if (m.dur) return; const kut = b && b.closest("#yv-pin > div"), p = kut && m.pin.find((x) => x.e === kut);
  if (k === "sustur" && p) { yvPinSil(m, p); m.ilgi = Math.min(100, m.ilgi + 1.5); m.nesD += 0.4; kzSes("pat", 1); yvYaz(m, { sis: 1, t: `${p.n} susturuldu` }); if (Math.random() < 0.5) yvPatla(m, "iyi", 1, 0.8); }
  if (k === "cevap" && p) { yvPinSil(m, p); m.ilgi = Math.min(100, m.ilgi + 3.6); m.nesD += 0.5; kzSes("pat", 3); yvKonus(m, p.q[1]()); yvRuh(m, 0, 1600); m.kuy.push({ n: p.n, t: p.q[2], z: 1.1 }); }
  if (k === "seslen") { if (m.gz < m.sesT) return; m.sesT = m.gz + 9; m.ilgi = Math.min(100, m.ilgi + 2); m.nesD += 0.25; const n = sec(YV_NICK); yvKonus(m, sec([`Hoş geldin ${n}!`, "Yeni gelenler, nasılsınız?", "Sohbet bugün çok güzel.", `${n}, çayın hazır mı?`, "Sesim iyi mi, bir yazın.", "Beğendiyseniz takip bedava."])); yvPatla(m, Math.random() < 0.5 ? "iyi" : "selam", 3, 1.6); kzSes("pat", 2); b.setAttribute("aria-disabled", "true"); m.bekle(9000).then(() => b.removeAttribute("aria-disabled")); }
}

/* ---------- Sadece sohbet turu ---------- */
function yvKartlar(m, i = 0, top = 0) {
  if (m.olu || !m.canli) return; const kut = m.kq("#yv-soh"); if (i >= 3) { kut.innerHTML = ""; return yvTurBit(m, kis(44 + top * 1.9)); } const L = YV_KART.filter((q) => !m.olduK.includes(q[0])), q = sec(L.length ? L : YV_KART); m.olduK.push(q[0]); const S1 = q[1].map((x, n) => [x, n]).sort(() => Math.random() - 0.5);
  kut.innerHTML = `<div class="yv-kt"><small>${esc(yvNick())} soruyor</small><b>${esc(q[0])}</b><div>${S1.map(([x, n]) => `<button data-kart="${n}">${esc(x[0])}</button>`).join("")}</div><i></i></div>`; const kt = kut.firstChild; let bitti = 0;
  const ver = (n) => { if (bitti || m.dur) return; bitti = 1; m.kartT = null; const x = n == null ? null : q[1][n]; kt.classList.add("git"); if (x) { m.ilgi = yvLim(4, 100, m.ilgi + x[1] * 0.8); m.nesD += x[2] * 0.4; yvKonus(m, x[0]); yvRuh(m, x[1] > 0 ? 0 : 2, 2000); m.kuy.push({ n: yvNick(), t: x[3], z: 0.7 }); yvPatla(m, x[1] >= 7 ? "iyi" : x[1] < 0 ? "kotu" : "genel", 3, 2.2); kzSes("pat", 2); if (x[1] >= 9) m.klip = m.klip || "O cevap"; } else { m.ilgi = Math.max(4, m.ilgi - 5); yvPatla(m, "kotu", 2, 1.5); } m.bekle(sakinHareket() ? 900 : 2300).then(() => yvKartlar(m, i + 1, top + (x ? x[1] : -6))); };
  kt.addEventListener("click", (e) => { const b = e.target.closest("[data-kart]"); if (b) ver(+b.dataset.kart); }); m.kartT = { z: 13, ilk: 13, i: kt.querySelector("i"), f: () => ver(null) };
}

/* ---------- Tur arası ---------- */
function yvAra(m) {
  const v = m.v, L = YV_OLAY.filter((o) => !m.olduK.includes(o.id) && o.k(m, v) && (v.sonOl || []).indexOf(o.id) < 0), o = sec(L.length ? L : YV_OLAY.filter((x) => x.k(m, v) && !m.olduK.includes(x.id))); m.olduK.push(o.id); v.sonOl = [o.id, ...(v.sonOl || [])].slice(0, 7); yvOlayAc(m, o);
}
function yvOlayAc(m, o) {
  const v = m.v; m.dur = 1; kzSes("gerilim"); const e = document.createElement("div"); e.className = "kz-pano kh-olay"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", o.b); e.innerHTML = `<div class="kz-pn"><b class="kz-pb">${esc(o.b)}</b><div class="kz-pi"><p>${esc(o.m(m, v))}</p></div><div class="kh-se">${o.s.map(([a], i) => `<button data-i="${i}">${esc(a)}</button>`).join("")}</div></div>`; m.sahne.append(e);
  e.addEventListener("click", (x) => {
    const b = x.target.closest("[data-i]"); if (!b || e.bitti) return; e.bitti = 1; const r = o.s[+b.dataset.i][1](m, v) || {}, L = [], ki = (n, a) => (n ? L.push(`<span class="${n > 0 ? "iyi" : "kt"}">${a} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>`) : 0);
    m.ilgi = yvLim(4, 100, m.ilgi + (r.ilgi || 0)); m.nesD += r.nes || 0; m.takD += r.tak || 0; m.yorD += r.yor || 0; if (r.kat) m.kat *= r.kat; if (r.kar) S.karma += r.kar; if (r.mut) st("mutluluk", r.mut); if (r.bag) { m.top += r.bag; m.kq("#yv-bg").textContent = kisaTL(fx(m.top)); L.push(`<span class="kt">Bağış −${kisaTL(fx(-r.bag))}</span>`); } if (r.ceza) { const c = Math.round(fx(r.ceza)); S.yas < 18 && v.birik >= c ? (v.birik -= c) : para(-c); L.push(`<span class="kt">Ceza −${kisaTL(c)}</span>`); } ki(r.ilgi, "İlgi"); ki(r.nes, "Topluluk"); if (r.soh) yvPatla(m, r.soh, 5, 3); kzSes((r.ilgi || 0) + (r.nes || 0) >= 0 ? "horoz" : "yok", 3); v.canli = yvKayit(m); v.canli.oran = Math.min(1, m.P.length / YV_TUR); kaydet();
    e.querySelector(".kz-pi").innerHTML = `<p>${esc(r.t || "")}</p>${L.length ? `<div class="kh-et">${L.join("")}</div>` : ""}`; const D = [m.oyun, ...Object.keys(YV_OYUN).filter((k) => k !== m.oyun).sort(() => Math.random() - 0.5).slice(0, 2)];
    e.querySelector(".kh-se").innerHTML = `<b class="yv-sr">Sırada ne var?</b><div class="yv-u3">${D.map((k, i) => `<button data-d="${k}"><img src="${yvKapak(k)}" alt=""><span>${i ? YV_OYUN[k].ad : "Aynı oyun"}</span></button>`).join("")}</div>`; const d = e.querySelector("[data-d]"); d.focus({ preventScroll: true });
    e.querySelector(".kh-se").addEventListener("click", (y) => { const q = y.target.closest("[data-d]"); if (!q || !m.canli) return; e.remove(); const k = q.dataset.d; if (k !== m.oyun) { m.oyun = k; m.ilgi = Math.min(100, m.ilgi + (m.oynY[k] ? 0 : 3)); m.oynY[k] = 1; m.taban *= 0.97 + Math.random() * 0.1; } m.dur = 0; yvTur(m); });
  }); const b = e.querySelector("[data-i]"); if (b) b.focus({ preventScroll: true });
}

/* ---------- Yayın karnesi ---------- */
function yvEgriH(L, r) { if (L.length < 4) return ""; const a = Math.max(...L) * 1.08, w = 300, h = 58, P = L.map((x, i) => `${n1(i / (L.length - 1) * w)},${n1(h - x / a * h)}`);
  return `<svg class="yv-eg" viewBox="0 -4 300 66" preserveAspectRatio="none" role="img" aria-label="Yayın boyunca izleyici sayısı"><path d="M0,${h} L${P.join(" L")} L${w},${h}z" fill="${r}" opacity=".22"/><path d="M${P.join(" L")}" fill="none" stroke="${renkKat(r, "#1a1014", 0.35)}" stroke-width="2.500" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; }
function yvBitir(m) {
  const v = m.v; if (!m.canli || m.bitti) return; m.bitti = 1; const g = yvKayit(m); g.oran = m.P.length ? Math.min(1, m.P.length / YV_TUR + (m.fz === "oyun" ? 0.15 : 0)) : 0.1; m.fz = "son"; m.dur = 1; v.canli = null; const r = yvYayinOde(v, g), ilo = g.ilo; if (g.oran >= 1) { rozetVer("ilk-yayin"); if (ilo >= 78) rozetVer("tam-gaz"); if (m.komM >= 20) rozetVer("yirmi-seri"); } kaydet(); ciz(true); kzSes(ilo >= 50 ? "buyuk" : "yok"); if (ilo >= 60 && !sakinHareket()) kzYagmur(m, m.q("#kh-yag"), [], 2800, 60);
  const dg = (n, a) => (n ? `<span class="${n > 0 ? "iyi" : "kt"}">${a} ${n > 0 ? "+" : "−"}${yvDil(Math.abs(n))}</span>` : ""), e = document.createElement("div"); e.className = "kz-pano kh-son"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", "Yayın karnesi");
  e.innerHTML = `<div class="kz-pn"><div class="kh-sb">${khYuz(ilo)}<b>${ilo >= 80 ? "Efsane yayın" : ilo >= 64 ? "Çok iyi geçti" : ilo >= 48 ? "Güzel bir akşam" : "Olur böyle günler"}</b><small>${esc(m.ad)}</small></div><div class="kz-pi"><div class="yv-tp"><div><b>${yvDil(m.tepe)}</b><small>En kalabalık an</small></div><div><b class="${r.para < 0 ? "kt" : ""}">${r.para < 0 ? "−" : ""}${kisaTL(Math.abs(r.para))}</b><small>${yvIzin() && r.para > 0 ? "Aile hesabına" : "Eline geçen"}</small></div></div>${yvEgriH(m.egri, v.renk)}<div class="kh-et">${dg(r.tak, "Takipçi")}${dg(r.dort, "Ortalama izleyici")}${dg(r.dn, "Topluluk")}${m.abn ? `<span>${m.abn} yeni abone</span>` : ""}</div>${r.vir ? `<p class="yv-vr">Bir klibin yayılıyor: "${esc(v.an[0] ? v.an[0].t : m.ad)}"</p>` : ""}<div class="kh-df">${m.P.map((p, i) => `<div><span>${i + 1}. tur</span><b>${p >= 85 ? "Ustalık" : p >= 65 ? "Çok iyi" : p >= 42 ? "Fena değil" : "Zordu"}, ${p}</b></div>`).join("")}</div></div><div class="kz-pd"><button data-d class="ana">Odaya dön</button></div></div>`; m.sahne.append(e);
  const d = e.querySelector("[data-d]"); d.focus({ preventScroll: true }); d.addEventListener("click", () => { e.remove(); yvCanKapa(m); });
}
function yvCanKapa(m) { m.can.remove(); m.can = null; m.sahne.classList.remove("canli"); if (m.klSil) { m.klSil(); m.kl = 0; } Object.assign(m, { canli: 0, bitti: 0, dur: 0, o: null, fz: "", es: null, cx: null, kartT: null }); m.q("#kh-yag").style.display = "none"; yvYenile(m); }
ROZETLER.push({ id: "ilk-yayin", ad: "Üç tur ayakta", acik: "Bir yayını sonuna kadar götür" }, { id: "tam-gaz", ad: "Sohbet uçuyor", acik: "Yayını 78 üstü ilgiyle bitir" }, { id: "yirmi-seri", ad: "Yirmide yirmi", acik: "Yayında yirmi seri yap" });
