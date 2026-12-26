"use strict";
/* Kendi karakterini yarat: yüz hatları, göz, kaş, saç, ten, boy ve yapı elle ayarlanır; 3B görüntü anında değişir.
   Sonuç S.gor.yo (yüz oyması) olarak kayda yazılır; anne baba, kardeşler ve çocuklar bu yüze benzer.
   3B çizemeyen aygıtta yalnız eski çizimin gösterebildiği seçenekler (ten, göz, saç) çıkar. */

/* [hedefler, ad, azalınca, artınca, sınır] ; hedef: "ad" ya da [["ad", oran], ...] */
const YT_KAY = {
  yuz: [["head-scale-horiz", "Yüz genişliği", "Dar", "Geniş", 0.75], ["head-fat", "Yüz dolgunluğu", "Zayıf", "Dolgun", 0.8], ["forehead-scale-vert", "Alın", "Kısa", "Yüksek", 0.55], ["cheek-bones", "Elmacık kemiği", "Silik", "Belirgin", 0.9], [[["cheek-volume", 1], ["cheek-inner", 0.6]], "Yanaklar", "Çökük", "Dolgun", 0.7]],
  goz: [["eye-scale", "Büyüklük", "Küçük", "Büyük", 0.8], ["eye-height2", "Açıklık", "Kısık", "Açık", 0.75], ["eye-trans", "Aralık", "Yakın", "Ayrık", 0.7], ["eye-corner1", "Dış köşe", "Düşük", "Çekik", 0.9], ["eye-eyefold", "Göz kapağı", "Dolgun", "Kıvrımlı", 0.8], ["eye-push1", "Derinlik", "Çukur", "Çıkık", 0.7]],
  kas: [["eyebrows-trans", "Yükseklik", "Alçak", "Yüksek", 0.95], ["eyebrows-angle", "Eğim", "Çatık", "Kalkık", 0.6], ["eyebrows-trans-z", "Kaş kemiği", "Düz", "Çıkık", 0.6]],
  burun: [["nose-scale-vert", "Boy", "Kısa", "Uzun", 0.8], [[["nose-width1", 0.8], ["nose-width2", 0.9]], "Sırt genişliği", "İnce", "Geniş", 0.85], [[["nose-width3", 1], ["nose-flaring", 0.5]], "Kanatlar", "Dar", "Geniş", 0.8], ["nose-hump", "Kemer", "Çukur", "Kemerli", 0.95], ["nose-point", "Burun ucu", "Düşük", "Kalkık", 0.8], ["nose-point-width", "Uç kalınlığı", "Sivri", "Yuvarlak", 0.85], ["nose-scale-depth", "Öne çıkma", "Basık", "Çıkık", 0.75]],
  agiz: [["mouth-scale-horiz", "Genişlik", "Dar", "Geniş", 0.85], [[["mouth-upperlip-volume", 1], ["mouth-upperlip-height", 0.6]], "Üst dudak", "İnce", "Dolgun", 0.85], [[["mouth-lowerlip-volume", 1], ["mouth-lowerlip-height", 0.6]], "Alt dudak", "İnce", "Dolgun", 0.85], ["mouth-cupidsbow", "Dudak kıvrımı", "Düz", "Belirgin", 0.95], ["mouth-angles", "Dudak köşeleri", "Aşağı", "Yukarı", 0.6], ["mouth-trans", "Yeri", "Aşağıda", "Yukarıda", 0.7]],
  cene: [["chin-width", "Genişlik", "Sivri", "Geniş", 0.9], ["chin-height", "Uzunluk", "Kısa", "Uzun", 0.8], ["chin-prominent", "Öne çıkma", "Geride", "Önde", 0.85], ["chin-bones", "Köşeler", "Yumuşak", "Köşeli", 0.95]],
  kulak: [["ear-scale", "Kulak büyüklüğü", "Küçük", "Büyük", 0.75], ["ear-wing", "Kulak açıklığı", "Yapışık", "Kepçe", 0.8], ["ear-lobe", "Kulak memesi", "Küçük", "Büyük", 0.85], ["neck-scale-horiz", "Boyun", "İnce", "Kalın", 0.55]],
};
const YT_SEK = [["hazir", "Hazır yüzler"], ["yuz", "Yüz"], ["goz", "Göz"], ["kas", "Kaş"], ["burun", "Burun"], ["agiz", "Ağız"], ["cene", "Çene"], ["kulak", "Kulak"], ["sac", "Saç"], ["ten", "Ten"], ["vucut", "Vücut"]];
const YT_SEKIL = [["head-oval+", "Oval", "M20 5c9 0 13 8 13 17S28 41 20 41 7 31 7 22 11 5 20 5z"], ["head-round+", "Yuvarlak", "M20 6c10 0 15 7 15 17S29 40 20 40 5 33 5 23 10 6 20 6z"], ["head-rectangular+", "Uzun", "M20 3c8 0 11 4 11 10v20c0 6-5 9-11 9S9 39 9 33V13C9 7 12 3 20 3z"], ["head-square+", "Kare", "M20 6c9 0 14 4 14 10v14c0 7-6 10-14 10S6 37 6 30V16C6 10 11 6 20 6z"], ["head-triangular+", "Armut", "M20 5c7 0 10 5 11 13l4 14c1 6-7 9-15 9S4 38 5 32l4-14C10 10 13 5 20 5z"], ["head-invertedtriangular+", "Kalp", "M20 5c10 0 16 5 15 13-1 9-8 23-15 23S6 27 5 18C4 10 10 5 20 5z"], ["head-diamond+", "Elmas", "M20 3c5 0 8 6 11 11 3 4 4 6 4 9 0 6-9 19-15 19S5 29 5 23c0-3 1-5 4-9 3-5 6-11 11-11z"]];
const YT_ACI = { burun: -0.95, cene: -0.8, kulak: -1.25, agiz: -0.3, goz: -0.2, kas: -0.2 }, YT_DEPO = "omur-yuzler", YT_YAS = [[1, "Bebek"], [7, "Çocuk"], [16, "Genç"], [27, "Yetişkin"], [50, "Orta yaş"], [75, "Yaşlı"]];
let ytD = null;
const ytVar = () => typeof b3Var === "function" && b3Var(), ytYuv = (v) => Math.round(v * 100) / 100;
/* tohumdan ya da kişiden, bütün hatları yazılı bir yüz */
const ytYo = (H) => { const o = {}; for (const [ad] of B3_HAT) o[ad] = ytYuv(Math.max(-1, Math.min(1, H[ad] || 0))); return Object.assign(o, { sekil: [H.sekil[0], ytYuv(H.sekil[1])], kas: H.kas, kasGuc: ytYuv(H.kasGuc), kg: ytYuv(H.kg), kasl: ytYuv(H.kasl) }); };
const ytTohum = () => 1 + Math.floor(Math.random() * 1e9);
const ytHedefler = (h) => (Array.isArray(h) ? h : [[h, 1]]), ytOku = ([h, , , , s]) => { const [ad, or] = ytHedefler(h)[0]; return Math.max(-100, Math.min(100, Math.round((ytD.gor.yo[ad] / (s * or)) * 100))); };
const ytYaz = ([h, , , , s], v) => { for (const [ad, or] of ytHedefler(h)) ytD.gor.yo[ad] = ytYuv((v / 100) * s * or); };
/* rastgele ama uyumlu bir yüz */
function ytRastgele(cins) { const g = gorunusUret(cins); g.ortu = false; g.gozluk = false; g.sakal = false; g.tip = sec(KESIM[cins].map((k) => k[0]).filter((t) => cins === "K" || t !== 5)); g.yz = ytTohum(); g.yo = ytYo(b3Hat(g.yz)); return g; }
const ytBoyOrta = (c) => (c === "E" ? 176 : 163);

/* ---------- açma, kapama ---------- */
/* o: { cins, gor, boy, duzen, yas, bitti(sonuç), iptal() } */
function yaratAc(o) {
  const g = JSON.parse(JSON.stringify(o.gor)); if (g.yz == null) b3Yz(g); if (!g.yo) g.yo = ytYo(b3Yuzu(g, 27, o.cins)[1]);
  ytD = { ...o, gor: g, boy: o.boy || ytBoyOrta(o.cins), yas: o.yas || 27, sek: ytVar() ? (o.duzen ? "yuz" : "hazir") : "sac", geri: [], hazir: null, topla: 1 };
  let el = $("yarat"); if (!el) { el = document.createElement("div"); el.id = "yarat"; el.className = "yt"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Karakterini yarat"); document.body.append(el); ytBagla(el); }
  el.hidden = false; document.body.classList.add("yt-acik"); ytCiz(true);
}
function ytKapat() { const el = $("yarat"); if (el) { el.hidden = true; el.innerHTML = ""; } document.body.classList.remove("yt-acik"); ytD = null; if (typeof b3SBak === "function" && ytVar()) b3SBak(); }
/* değişiklikten önce çağrılır: geri alma */
function ytAn() { const s = JSON.stringify([ytD.gor, ytD.boy]); if (ytD.geri[ytD.geri.length - 1] !== s) { ytD.geri.push(s); if (ytD.geri.length > 40) ytD.geri.shift(); } }

/* ---------- çizim ---------- */
/* önizleme sade giyinir, örtü ve gözlük seçiliyse görünür */
const ytOnGor = () => { const g = { ...ytD.gor }; if (!ytD.duzen) { g.giy = ytD.yas >= 3 ? { t: ytD.cins === "K" ? "tisort" : "tisort", r: "#e9e4da" } : undefined; delete g.alt; delete g.ayk; delete g.aks; } delete g.boya; for (const k of ["mk", "oj", "dv", "pr"]) delete g[k]; if (ytD.topla && YT_KAY[ytD.sek] && ytD.yas >= 3) { g.ortu = false; g.tip = 1; } return g; };
const ytVki = () => 21.6 + (ytD.gor.yo ? ytD.gor.yo.kg : 0) * 9;
function ytSahne() {
  const g = ytOnGor(), av = { mutluluk: 60, sade: 1, vki: ytD.duzen && S && S.beden ? vkiHesap(S.beden) : ytVki() };
  return ytVar() ? b3Sahne("yarat", { gor: g, yas: ytD.yas, cins: ytD.cins, av, canli: 1, kad: ytD.sek === "vucut" ? "boy" : "yuz", dekor: "studyo", et: "Karakterin", yedek: "", ustPay: 0.17, ust: `<button type="button" class="yt-topla" data-yt="topla" aria-pressed="true">Saçı topla</button>` }) : `<div class="yt-eski">${avatar(g, ytD.yas, ytD.cins, { ...av, bg: "#5a6478" })}</div>`;
}
function ytTazele() { if (!ytVar()) { const e = document.querySelector("#yarat .yt-sahne"); if (e) e.innerHTML = ytSahne(); return; } const o = B3ST.get("yarat"); if (!o) return; o.gor = ytOnGor(); o.yas = ytD.yas; o.av = { ...o.av, vki: ytD.duzen && S && S.beden ? vkiHesap(S.beden) : ytVki() }; b3SBak(); }
function ytCiz(ilk) {
  const el = $("yarat"), SEK = YT_SEK.filter(([k]) => (ytVar() || ["sac", "ten"].includes(k)) && !(ytD.duzen && ["sac", "vucut"].includes(k)));
  if (ilk) el.innerHTML = `<header class="yt-ust"><button type="button" class="ikon" aria-label="Vazgeç" data-yt="iptal">${IK.kapat}</button><h2>${ytD.duzen ? "Yüzünü düzenle" : "Karakterini yarat"}</h2><button type="button" class="ikon yt-geri" aria-label="Geri al" data-yt="geri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></header>
    <div class="yt-sahne">${ytSahne()}</div><div class="yt-alt"><nav class="yt-sek" role="tablist" aria-label="Neyi değiştireceksin">${SEK.map(([k, ad]) => `<button type="button" role="tab" data-yt="sek" data-v="${k}">${ad}</button>`).join("")}</nav><div class="yt-ic"></div></div>
    <footer class="yt-son"><button type="button" class="yt-zar" data-yt="zar"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.500" cy="8.500" r="1.600"/><circle cx="15.500" cy="8.500" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="8.500" cy="15.500" r="1.600"/><circle cx="15.500" cy="15.500" r="1.600"/></svg>Rastgele</button><button type="button" class="yt-tamam" data-yt="tamam">${ytD.duzen ? "Kaydet" : "Bu benim"}</button></footer>`;
  el.querySelectorAll('[data-yt="sek"]').forEach((b) => { const on = b.dataset.v === ytD.sek; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on) b.scrollIntoView({ block: "nearest", inline: "center", behavior: ilk ? "auto" : "smooth" }); });
  { const b = el.querySelector(".yt-topla"); if (b) { b.hidden = !YT_KAY[ytD.sek]; b.setAttribute("aria-pressed", !!ytD.topla); b.classList.toggle("on", !!ytD.topla); } }
  el.querySelector(".yt-geri").disabled = !ytD.geri.length; const ic = el.querySelector(".yt-ic"), y = ic.dataset.k === ytD.sek ? ic.scrollTop : 0; ic.dataset.k = ytD.sek; ic.innerHTML = ytPanel(); ic.scrollTop = y; if (ytVar()) b3SBak();
}
const ytSec1 = (tur, v, on, ic, ad) => `<button type="button" class="${on ? "on" : ""}" aria-pressed="${!!on}" data-yt="${tur}" data-v="${v}">${ic}${ad ? `<span>${ad}</span>` : ""}</button>`;
function ytKaydir(L, onek) { return L.map((k, i) => { const v = ytOku(k); return `<div class="yt-k"><label for="yt-${onek}-${i}">${k[1]}</label><input type="range" id="yt-${onek}-${i}" min="-100" max="100" step="1" value="${v}" data-k="${onek}" data-i="${i}" style="--v:${v}" aria-valuetext="${ytDeger(k, v)}"><i>${k[2]}</i><i>${k[3]}</i></div>`; }).join(""); }
const ytDeger = (k, v) => (Math.abs(v) < 8 ? "Orta" : `${k[v < 0 ? 2 : 3]}, yüzde ${Math.abs(v)}`);
/* kaş biçimleri: ince çizim */
const YT_KASAD = { E: { 0: "Düz", 3: "Kalın", 4: "Kavisli", 5: "Doğal" }, K: { 0: "Düz", 1: "Yay", 5: "Doğal", 6: "İnce" } }, YT_KASD = { E: [0, 3, 4, 0, 5, 0, 3, 4], K: [5, 6, 1, 0, 5, 6, 0, 1] };
function ytPanel() {
  const d = ytD, g = d.gor, c = d.cins, K = d.sek, yasS = `<div class="yt-yas" role="group" aria-label="Hangi yaşta görünsün">${YT_YAS.map(([y, ad]) => ytSec1("yas", y, d.yas === y, "", ad)).join("")}</div>`;
  if (K === "hazir") {
    if (!d.hazir) d.hazir = Array.from({ length: 9 }, () => ytRastgele(c)); const kay = yukle(YT_DEPO, []).filter((x) => x.c === c);
    return `<div class="yt-y">${d.hazir.map((x, i) => ytSec1("hazir", i, g.yz === x.yz && !d.oynandi, avatar({ ...x, giy: { t: "tisort", r: "#e9e4da" } }, 27, c, { mutluluk: 60, bg: "#5a6478" }), "")).join("")}</div><button type="button" class="yt-dug" data-yt="yenile">Başka yüzler göster</button>
      ${kay.length ? `<h3>Sakladığın yüzler</h3><div class="yt-y">${kay.map((x) => ytSec1("kayitli", x.id, g.yz === x.g.yz && !d.oynandi, avatar({ ...x.g, giy: { t: "tisort", r: "#e9e4da" } }, 27, c, { mutluluk: 60, bg: "#5a6478" }), "")).join("")}</div>` : ""}<h3>Kendini başka yaşta gör</h3>${yasS}`;
  }
  if (K === "ten") return `<div class="yt-r">${TENLER.map((r, i) => ytSec1("ten", i, g.ten === i, `<i style="background:${r}"></i>`, ["Çok açık", "Açık", "Buğday", "Esmer", "Koyu", "Çok koyu"][i])).join("")}</div>${ytVar() ? `<h3>Kendini başka yaşta gör</h3>${yasS}` : `<h3>Göz rengi</h3><div class="yt-r">${ytGoz(g)}</div>`}`;
  if (K === "sac") return `<h3>Renk</h3><div class="yt-r">${SACLAR.map((r, i) => ytSec1("sac", i, g.sac === i, `<i style="background:${r}"></i>`, ["Siyah", "Koyu kahve", "Kahve", "Açık kahve", "Kumral", "Sarı", "Kızıl"][i])).join("")}</div><h3>Yetişkinken saçın</h3><div class="yt-y">${KESIM[c].map(([t, ad]) => ytSec1("kesim", t, g.tip === t && !g.ortu, avatar({ ...g, tip: t, ortu: false, giy: { t: "tisort", r: "#e9e4da" } }, 27, c, { mutluluk: 60, bg: "#5a6478" }), ad)).join("")}${c === "K" ? ytSec1("ortu", 1, g.ortu, avatar({ ...g, ortu: true, giy: { t: "tisort", r: "#e9e4da" } }, 27, c, { mutluluk: 60, bg: "#5a6478" }), "Başörtülü") : ""}</div>${c === "E" ? `<h3>Sakal</h3><div class="yt-c">${[["", "Yok"], ...SAKALLAR.filter(([b]) => b && b !== "yok")].map(([b, ad]) => ytSec1("sakal", b, (g.sakal ? g.bicim || "tam" : "") === b, "", ad)).join("")}</div>` : ""}<p class="yt-not">Saçını oyunda kuaförde istediğin zaman değiştirebilirsin.</p>`;
  if (K === "vucut") { const b = d.boy, o = ytBoyOrta(c); return `<div class="yt-k"><label for="yt-boy">Yetişkin boyun <b>${b} cm</b></label><input type="range" id="yt-boy" min="${o - 18}" max="${o + 20}" step="1" value="${b}" data-ozel="boy" style="--v:${ytOran(b, o - 18, o + 20)}"><i>Kısa</i><i>Uzun</i></div>
    <div class="yt-k"><label for="yt-kg">Yapın</label><input type="range" id="yt-kg" min="-100" max="100" step="1" value="${Math.round(g.yo.kg * 200)}" data-ozel="kg" style="--v:${Math.round(g.yo.kg * 200)}"><i>İnce</i><i>İri</i></div><div class="yt-k"><label for="yt-kasl">Kaslar</label><input type="range" id="yt-kasl" min="-100" max="100" step="1" value="${Math.round(g.yo.kasl * 200 - 100)}" data-ozel="kasl" style="--v:${Math.round(g.yo.kasl * 200 - 100)}"><i>Az</i><i>Belirgin</i></div><h3>Kendini başka yaşta gör</h3>${yasS}<p class="yt-not">Kilon oyunda yediklerine, spora ve alışkanlıklarına göre yine değişir.</p>`; }
  const ust = K === "yuz" ? `<h3>Yüz şekli</h3><div class="yt-c yt-sk">${YT_SEKIL.map(([k, ad, p]) => ytSec1("sekil", k, g.yo.sekil[0] === k, `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="${p}"/></svg>`, ad)).join("")}</div>` : K === "goz" ? `<h3>Göz rengi</h3><div class="yt-r">${ytGoz(g)}</div>` : K === "kas" ? `<h3>Biçim</h3><div class="yt-c">${Object.entries(YT_KASAD[c]).map(([k, ad]) => ytSec1("kasb", YT_KASD[c].indexOf(+k), YT_KASD[c][g.yo.kas] === +k, "", ad)).join("")}</div>` : "";
  return ust + ytKaydir(YT_KAY[K], K) + (K === "yuz" && !d.duzen ? `<button type="button" class="yt-dug" data-yt="sakla">Bu yüzü sakla</button>` : "");
}
const ytGoz = (g) => GOZLER.map((r, i) => ytSec1("goz", i, g.goz === i, `<i class="yt-iris" style="--r:${r}"></i>`, ["Koyu kahve", "Kahve", "Yeşil", "Mavi", "Ela"][i])).join(""), ytOran = (v, a, b) => Math.round(((v - a) / (b - a)) * 200 - 100);

/* ---------- dokunma ---------- */
function ytBagla(el) {
  const E = {
    iptal: () => { const f = ytD.iptal; ytKapat(); if (f) f(); }, tamam: () => { const d = ytD; ytKapat(); d.bitti({ gor: d.gor, boy: d.boy }); },
    sek: (v) => { ytD.sek = v; ytCiz(); if (ytVar()) { ytTazele(); b3S.zh = B3_KAD[v === "vucut" ? "boy" : "yuz"]; b3S.donus = null; b3S.donH = YT_ACI[v] == null ? -0.35 : YT_ACI[v]; b3SDugme(); b3SCal(); } },
    geri: () => { const s = ytD.geri.pop(); if (!s) return; [ytD.gor, ytD.boy] = JSON.parse(s); ytCiz(); ytTazele(); },
    zar: () => { ytAn(); const e = ytD.gor, g = ytRastgele(ytD.cins); if (ytD.duzen) Object.assign(e, { yo: { ...g.yo, kg: e.yo.kg, kasl: e.yo.kasl }, goz: g.goz }); else { ytD.gor = g; ytD.boy = ytBoyOrta(ytD.cins) + Math.round((Math.random() + Math.random() - 1) * 12); } ytD.oynandi = 1; ytCiz(); ytTazele(); },
    hazir: (v) => { ytAn(); ytD.gor = JSON.parse(JSON.stringify(ytD.hazir[v])); ytD.oynandi = 0; ytCiz(); ytTazele(); }, yenile: () => { ytD.hazir = null; ytCiz(); },
    kayitli: (v) => { ytAn(); ytD.gor = JSON.parse(JSON.stringify(yukle(YT_DEPO, []).find((x) => x.id === +v).g)); ytD.oynandi = 0; ytCiz(); ytTazele(); },
    sakla: (v, b) => { const L = yukle(YT_DEPO, []); L.unshift({ id: Date.now(), c: ytD.cins, g: { ...ytD.gor, yz: ytTohum() } }); try { localStorage.setItem(YT_DEPO, JSON.stringify(L.slice(0, 12))); b.textContent = "Saklandı. Hazır yüzler bölümünde bulursun."; b.disabled = true; } catch (e) { b.textContent = "Saklanamadı, depolama dolu"; } },
    topla: () => { ytD.topla = ytD.topla ? 0 : 1; ytCiz(); ytTazele(); }, yas: (v) => { ytD.yas = +v; ytCiz(); ytTazele(); }, ten: (v) => { ytAn(); ytD.gor.ten = +v; ytCiz(); ytTazele(); }, goz: (v) => { ytAn(); ytD.gor.goz = +v; ytCiz(); ytTazele(); }, sac: (v) => { ytAn(); ytD.gor.sac = +v; ytCiz(); ytTazele(); },
    kesim: (v) => { ytAn(); ytD.gor.tip = +v; ytD.gor.ortu = false; if (ytD.yas < 16) ytD.yas = 27; ytCiz(); ytTazele(); }, ortu: () => { ytAn(); ytD.gor.ortu = true; if (ytD.yas < 16) ytD.yas = 27; ytCiz(); ytTazele(); },
    sakal: (v) => { ytAn(); ytD.gor.sakal = !!v; if (v) ytD.gor.bicim = v; else delete ytD.gor.bicim; if (ytD.yas < 20) ytD.yas = 27; ytCiz(); ytTazele(); },
    sekil: (v) => { ytAn(); ytD.gor.yo.sekil = [v, 0.7]; ytD.oynandi = 1; ytCiz(); ytTazele(); }, kasb: (v) => { ytAn(); ytD.gor.yo.kas = +v; ytD.gor.yo.kasGuc = 1; ytD.oynandi = 1; ytCiz(); ytTazele(); },
  };
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-yt]"); if (!b || b.disabled || !ytD) return; ses("tik"); E[b.dataset.yt](b.dataset.v, b); });
  let bas = null;
  el.addEventListener("input", (e) => { const t = e.target; if (t.type !== "range" || !ytD) return; if (bas !== t) { bas = t; ytAn(); el.querySelector(".yt-geri").disabled = false; } let v = +t.value; ytD.oynandi = 1;
    if (t.dataset.k) { const k = YT_KAY[t.dataset.k][+t.dataset.i]; if (Math.abs(v) < 5) v = 0; ytYaz(k, v); t.setAttribute("aria-valuetext", ytDeger(k, v)); t.style.setProperty("--v", v); }
    else if (t.dataset.ozel === "boy") { ytD.boy = v; t.closest(".yt-k").querySelector("b").textContent = v + " cm"; t.style.setProperty("--v", ytOran(v, +t.min, +t.max)); return; } else { ytD.gor.yo[t.dataset.ozel] = t.dataset.ozel === "kg" ? ytYuv(v / 200) : ytYuv((v + 100) / 200); t.style.setProperty("--v", v); }
    if (!ytD.raf) ytD.raf = requestAnimationFrame(() => { if (ytD) { ytD.raf = 0; ytTazele(); } }); });
  el.addEventListener("change", (e) => { if (e.target.type === "range") bas = null; });
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); E.iptal(); } });
}

/* ---------- yeni hayata bağlama ---------- */
/* tasarlanan yüzle doğ: aile bu yüze benzer */
function ytDogur(d) {
  const g = S.gor; for (const k of ["ten", "sac", "tip", "goz", "sakal", "bicim", "ortu", "yz", "yo"]) if (d.gor[k] !== undefined) g[k] = d.gor[k]; else if (k === "bicim") delete g[k]; if (!d.gor.yo) delete g.yo; g.ks = 2;
  const A = S.kisiler.filter((p) => ["anne", "baba", "kardes"].includes(p.tip) && p.gor), biri = sec(["anne", "baba"]); for (const p of A) { p.gor.ten = p.tip === "kardes" || p.tip === biri ? g.ten : kis(g.ten + rnd(-1, 1), 0, 5); if (p.tip === biri || (p.tip === "kardes" && sans(0.7))) p.gor.sac = g.sac; if (p.tip !== biri && sans(0.5)) p.gor.goz = g.goz; if (g.yo) p.gor.eb = [b3Soyu(g)]; }
  if (typeof bedenUret === "function") { S.beden = bedenUret(S); if (d.boy) { S.beden.hedef = d.boy; bedenBoy(S.beden, S.yas); } if (g.yo) S.beden.ofs = Math.round((g.yo.kg * 5 + 0.2) * 10) / 10; S.beden.kilo = Math.round((cocukVki(S.yas) + S.beden.ofs * 0.5) * (S.beden.boy / 100) ** 2 * 10) / 10; }
}
let ytTaslak = null;
const _formAcYt = formAc;
formAc = function () {
  _formAcYt.apply(this, arguments); ytTaslak = null; const f = $("form"); if (!f) return; const cins = () => document.querySelector('input[name="cins"]:checked').value, rast = { E: ytRastgele("E"), K: ytRastgele("K") }, d = document.createElement("div"); d.className = "yt-kart";
  const ciz_ = () => { const c = cins(), g = ytTaslak && ytTaslak.c === c ? ytTaslak.gor : rast[c]; d.innerHTML = `<span>${avatar({ ...g, giy: { t: "tisort", r: "#e9e4da" } }, 27, c, { mutluluk: 75, bg: "#5a6478" })}</span><div><b>${ytTaslak && ytTaslak.c === c ? "Görünüşün hazır" : "Görünüşünü sen tasarla"}</b><small>${ytTaslak && ytTaslak.c === c ? "Büyüyünce böyle olacaksın" : "Yüzün, saçın, tenin ve boyun"}</small><button type="button" class="btn">${ytTaslak && ytTaslak.c === c ? "Değiştir" : "Karakterini yarat"}</button></div>`; };
  d.addEventListener("click", (e) => { if (!e.target.closest("button,span")) return; const c = cins(), t = ytTaslak && ytTaslak.c === c ? ytTaslak : { gor: rast[c] }; yaratAc({ cins: c, gor: t.gor, boy: t.boy, bitti: (s) => { ytTaslak = { c, ...s }; ciz_(); }, iptal: ciz_ }); });
  f.querySelector(".cins").after(d); ciz_(); document.querySelectorAll('input[name="cins"]').forEach((r) => r.addEventListener("change", ciz_));
};
const _yeniHayatYt = yeniHayat;
yeniHayat = function (o = {}) { const r = _yeniHayatYt.apply(this, arguments); if (ytTaslak && o.cins === ytTaslak.c && !o.nesil && $("form")) ytDogur(ytTaslak); ytTaslak = null; return r; };
/* oyun içinde: yalnız yüz hatları, göz ve ten; saç kuaförde, vücut yaşayarak değişir */
function yuzDuzenle() { yaratAc({ duzen: 1, cins: S.cins, gor: S.gor, yas: Math.max(S.yas, 0), boy: 0, bitti: (s) => { for (const k of ["yo", "goz", "ten"]) S.gor[k] = s.gor[k]; kaydet(); ciz(true); sayfaYenile(); } }); }
