"use strict";
/* Menülerin gerçek hayattaki karşılıkları: ev alırken ilan sitesi, okulda karne, hastanede reçete, seyahatte pasaport…
   Sayfaların kuralları eski dosyalarda kalır. Bu dosya sayfa çizilirken hazır HTML'i alır, düğmelerin eylemlerini koruyup görünüşünü değiştirir. */

/* ================= Araçlar ================= */
const GIYSI = {};
let giysiHata = null;
/* sayfaCiz her sayfa için çağırır: v = { b, h, cls } */
function giydir(v) {
  const g = v && GIYSI[v.b];
  if (!g || !S) return v;
  try {
    const t = document.createElement("template");
    t.innerHTML = v.h;
    const r = g(t.content, v);
    if (r) { v.cls = `${v.cls || ""} yr ${r.cls || ""}`; if (r.tabela) v.tabela = r.tabela; if (r.bagla) v.bagla = r.bagla; const k = document.createElement("div"); k.append(t.content); v.h = k.innerHTML; }
  } catch (e) { giysiHata = `${v.b}: ${e.message}`; console.warn("giydir", v.b, e); }
  return v;
}
/* başlığı eşleşen bölüm: { h3, liste, L: satırlar } */
function yrBol(K, re) {
  for (const h of K.querySelectorAll("h3")) if (re.test(h.textContent)) { const l = h.nextElementSibling; if (l && l.classList.contains("liste")) return { h3: h, liste: l, b: h.textContent, L: [...l.children].map(yrOku) }; }
  return null;
}
const yrBoller = (K, re) => [...K.querySelectorAll("h3")].filter((h) => re.test(h.textContent) && h.nextElementSibling && h.nextElementSibling.classList.contains("liste")).map((h) => ({ h3: h, liste: h.nextElementSibling, b: h.textContent, L: [...h.nextElementSibling.children].map(yrOku) }));
/* satır düğmesini veriye çevir */
function yrOku(el) {
  const q = (s) => { const x = el.querySelector(s); return x ? x.textContent.trim() : ""; };
  const sol = el.querySelector(".mini"), bar = el.querySelector(".st-m .bar i");
  return { el, a: q(".st-m b"), d: q(".st-m small:not(.neden)"), n: q(".neden"), r: q(".st-r"), act: el.dataset.a, kapali: el.hasAttribute("aria-disabled"), tehlike: el.classList.contains("tehlike"), soluk: el.classList.contains("soluk"), sol: sol ? sol.innerHTML : "", oran: bar ? parseFloat(bar.style.width) : null };
}
/* aynı eylemi taşıyan, kendi biçimi olan düğme */
const yrDug = (o, cls, ic) => `<button class="satir yr-b ${cls}${o.tehlike ? " tehlike" : ""}${o.soluk ? " soluk" : ""}" data-a="${o.act}"${o.kapali ? ' aria-disabled="true"' : ""}>${ic}</button>`;
const yrAd = (o) => `<span class="st-m"><b>${esc(o.a)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ""}${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}</span>`;
const yrGit = (fn, cls, ic, ek = "") => `<button class="satir yr-b ${cls}" data-a="${act(() => sayfaAc(fn))}" ${ek}>${ic}</button>`;
const yrDegis = (el, html) => { const t = document.createElement("template"); t.innerHTML = html; el.replaceWith(t.content); };
const yrOnce = (el, html) => { const t = document.createElement("template"); t.innerHTML = html; el.before(t.content); };
const yrBas = (K, html) => { const t = document.createElement("template"); t.innerHTML = html; K.prepend(t.content); };
const yrIk = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad] || SIMGE.yildiz}</svg>`;
const yrYil = () => S.dogum + S.yas;
/* isimden üretilen imza çizgisi */
function yrImza(ad, renk = "#1d3f8f") {
  const r = tohum(ad + "imza"); let d = "M6 26", x = 6;
  for (let i = 0; i < 6; i++) { const w = 9 + r() * 9; d += `q${(w / 2).toFixed(1)} ${(-10 - r() * 20).toFixed(1)} ${w.toFixed(1)} ${(r() * 8 - 4).toFixed(1)}`; x += w; }
  return `<svg viewBox="0 0 ${Math.max(100, x + 16).toFixed(0)} 40" class="yr-imza" aria-hidden="true"><path d="${d}q14 6 20-6M10 34q40-8 ${(x - 6).toFixed(0)}-3" stroke="${renk}" stroke-width="1.900" fill="none" stroke-linecap="round"/></svg>`;
}
const yrMuhur = (ust, alt, renk = "#2a4fa3") => { const i = "mh" + ++czNo; return `<svg viewBox="0 0 100 100" class="yr-muhur" style="color:${renk}" aria-hidden="true"><defs><path id="${i}" d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1 -70 0"/></defs><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" stroke-width="2.500"/><circle cx="50" cy="50" r="27" stroke-width="1.500"/></g><text font-size="10" font-weight="800" fill="currentColor" letter-spacing=".8"><textPath href="#${i}">${esc(ust.toLocaleUpperCase("tr"))}</textPath></text><text x="50" y="55" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${esc(alt)}</text></svg>`; };
const yrBarkod = (s) => { const r = tohum(s); let x = 0, t = ""; while (x < 118) { const w = 1 + Math.floor(r() * 3); t += `<rect x="${x}" width="${w}" height="30"/>`; x += w + 1 + Math.floor(r() * 2); } return `<svg viewBox="0 0 120 30" class="yr-barkod" preserveAspectRatio="none" aria-hidden="true">${t}</svg>`; };
const yrNo = (s, n) => { const r = tohum(s); return Array.from({ length: n }, () => r.ara(0, 9)).join(""); };
const yrKunye = (L) => `<dl class="yr-kunye">${L.filter((x) => x && x[1] != null && x[1] !== "").map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const yrFoto = () => `<span class="yr-foto">${avatar(S.gor, S.yas, S.cins, { mutluluk: 50, bg: "#d7e2ee" })}</span>`;
const yrAdS = () => `${S.ad} ${S.soyad}`;

/* ================= Ev ilanları ================= */
const EMLAKCI = ["Anahtar Emlak", "Çatı Gayrimenkul", "Sıcak Yuva Emlak", "Köşebaşı Emlak", "Deniz Feneri Gayrimenkul"];
const MAHALLE_AD = ["Çınarlı Mah.", "Bahçeler Mah.", "Yıldıztepe Mah.", "Gültepe Mah.", "Pınarbaşı Mah.", "Yeni Mah.", "Kestanelik Mah."];
const EV_OLCU = { "1+1": [52, 68], "2+1": [84, 105], "3+1": [118, 148], mustakil: [160, 210], villa: [290, 420] };
function evIlan(k) {
  const r = tohum(`${k.id}${S.sehir}${yrYil()}`), m = r.ara(...EV_OLCU[k.id]), tek = k.id === "mustakil" || k.id === "villa";
  return { r, m, net: Math.round(m * 0.86), kat: tek ? "2 katlı" : `${r.ara(1, 6)}. kat`, yas: k.id === "3+1" ? r.ara(0, 3) : r.ara(4, 24), isit: tek ? "Yerden ısıtma" : r.sec(["Kombi", "Kombi", "Merkezi"]), aidat: tek ? 0 : r.ara(6, 28) * 100, mah: r.sec(MAHALLE_AD), kim: r.sec(EMLAKCI), no: yrNo(`${k.id}${S.sehir}${yrYil()}no`, 9), oda: k.id === "mustakil" ? "4+1" : k.id === "villa" ? "6+2" : k.id, foto: evCiz(k.id, tohum(`${k.id}${S.sehir}${yrYil()}f`)), gun: r.ara(1, 28) };
}
const evBaslik = (k, i) => ({ "1+1": `Yatırımlık ${i.oda}, ulaşımı kolay`, "2+1": `Aile için ferah ${i.oda}`, "3+1": `Site içinde ${i.oda}, asansörlü`, mustakil: "Meyve ağaçlı bahçede müstakil", villa: "Havuzlu, deniz manzaralı villa" }[k.id]);
GIYSI["Ev satın al"] = (K) => {
  const P = yrBol(K, /ilanları/), KR = yrBol(K, /krediyle|kredisiyle/i);
  if (!P) return null;
  const h = P.L.map((o) => {
    const k = KONUTLAR.find((x) => x.ad === o.a); if (!k) return "";
    const i = evIlan(k), kr = KR && KR.L.find((x) => x.a === o.a), ol = !o.kapali ? "" : kr && !kr.kapali ? "Krediyle alabilirsin" : o.n;
    return yrGit(() => evDetay(k), "yr-ilan", `<span class="yr-gor">${i.foto}<em>${NF.format(i.gun)} gün önce</em></span><span class="yr-ic"><strong>${esc(o.r)}</strong><b>${esc(evBaslik(k, i))}</b><small>${esc(o.a)}</small><span class="yr-olcu"><i>${i.oda}</i><i>${i.m} m²</i><i>${i.kat}</i><i>${i.yas ? i.yas + " yaşında" : "Sıfır bina"}</i></span><small class="yr-yer">${yrIk("konum")}${esc(S.sehir)}, ${i.mah}</small>${ol ? `<small class="${kr && !kr.kapali ? "yr-olur" : "neden"}">${esc(ol)}</small>` : ""}</span>`);
  }).join("");
  if (KR) { KR.h3.remove(); KR.liste.remove(); }
  P.h3.textContent = `${S.sehir} için ${P.L.length} ilan`;
  yrDegis(P.liste, `<div class="yr-ilanlar">${h}</div>`);
  return { cls: "yr-emlak", tabela: ["Yuvacık", "Satılık konut ilanları", "ev"] };
};
function evDetay(k) {
  const n0 = S.varlik.length, t = document.createElement("template"); t.innerHTML = evSayfasi().h;
  const P = yrBol(t.content, /ilanları/), KR = yrBol(t.content, /krediyle|kredisiyle/i), o = P.L.find((x) => x.a === k.ad), kr = KR && KR.L.find((x) => x.a === k.ad), i = evIlan(k);
  const bizim = S.varlik.some((v) => v.tip === "ev" && v.tur === k.id && v.yil === yrYil() && v.sehir === S.sehir);
  const d = (x, ad, cls, alt) => x ? yrDug(x, cls, `<span class="st-m"><b>${ad}</b><small>${esc(x.kapali ? x.n : alt)}</small></span>`) : "";
  return { b: k.ad, cls: "yr yr-emlak yr-detay", tabela: ["Yuvacık", `İlan no ${i.no}`, "ev"], h: `<div class="yr-galeri"><div>${i.foto}</div><div>${planCiz(k.id)}</div></div><p class="yr-kaydir">Fotoğraf ve kat planı için kaydır</p>
    <div class="yr-fiyat"><strong>${esc(o.r)}</strong><b>${esc(evBaslik(k, i))}</b><small>${esc(S.sehir)}, ${i.mah}</small></div>${bizim ? '<p class="yr-satildi">Bu yıl bu evlerden birini aldın. Hayırlı olsun!</p>' : ""}
    ${yrKunye([["Tür", k.ad], ["Oda sayısı", i.oda], ["Brüt / net", `${i.m} / ${i.net} m²`], ["Kat", i.kat], ["Bina yaşı", i.yas || "Sıfır"], ["Isıtma", i.isit], ["Aidat", i.aidat ? tl(i.aidat) : "Yok"], ["Tapu", "Kat mülkiyetli"]])}
    <div class="yr-satici"><span>${esc(i.kim.split(" ").map((x) => x[0]).join(""))}</span><div><b>${esc(i.kim)}</b><small>Yetkili emlak ofisi · ilanlar kurgudur</small></div></div>
    <div class="yr-karar">${d(o, "Peşin satın al", "yr-ana", `Tek ödeme ${o.r}`)}${d(kr, "Konut kredisiyle al", "yr-iki", kr ? kr.d : "")}</div>` };
}

/* ================= Oto galeri ================= */
const ARAC_BILGI = {
  eski: ["Kervan 1.6 Sedan", "Dizel", "Düz", [168, 224], 15, "1,6"], hatch: ["Serçe 1.2 Hatchback", "Benzin", "Düz", [72, 118], 6, "1,2"], yeni: ["Kervan Yeni Nesil", "Hibrit", "Otomatik", [0, 0], 0, "1,5"],
  elektrik: ["Anka E-SUV", "Elektrik", "Otomatik", [0, 0], 0, "160 kW"], suv: ["Yörük Lüks SUV", "Dizel", "Otomatik", [0, 0], 0, "3,0"], spor: ["Fırtına GT", "Benzin", "Otomatik", [0, 0], 0, "4,0"],
};
function aracIlan(a) {
  const r = tohum(`${a.id}${yrYil()}`), [ad, yakit, vites, km, y, m] = ARAC_BILGI[a.id] || ["Araç", "Benzin", "Düz", [0, 0], 0, "1,6"];
  return { r, ad, yakit, vites, motor: m, km: km[1] ? r.ara(...km) * 1000 : 0, yil: yrYil() - y, renk: a.id === "spor" ? r.sec([ARABA_RENK[0], ARABA_RENK[4], ARABA_RENK[6]]) : r.sec(ARABA_RENK), boya: a.id === "eski" ? r.ara(1, 4) : a.id === "hatch" ? r.ara(0, 2) : 0 };
}
const kmYaz = (i) => (i.km ? `${NF.format(i.km)} km` : "0 km");
GIYSI["Araba satın al"] = (K) => {
  const P = yrBol(K, /Galeri/); if (!P) return null;
  P.h3.textContent = `${P.L.length} araç sergide`;
  yrDegis(P.liste, `<div class="yr-ilanlar">${P.L.map((o) => {
    const a = ARABALAR.find((x) => x.ad === o.a); if (!a) return "";
    const i = aracIlan(a);
    return yrGit(() => arabaDetay(a), "yr-ilan", `<span class="yr-gor">${arabaCiz(a.id, i.renk[1])}${i.km ? "" : "<em>Sıfır</em>"}</span><span class="yr-ic"><strong>${esc(o.r)}</strong><b>${esc(i.ad)}</b><small>${esc(o.a)}</small><span class="yr-olcu"><i>${i.yil}</i><i>${kmYaz(i)}</i><i>${i.yakit}</i><i>${i.vites}</i></span>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}</span>`);
  }).join("")}</div>`);
  return { cls: "yr-oto", tabela: ["Direksiyon Oto", "Sıfır ve ikinci el galeri", "araba"] };
};
function arabaDetay(a) {
  const t = document.createElement("template"); t.innerHTML = arabaSayfasi().h;
  const o = yrBol(t.content, /Galeri/).L.find((x) => x.a === a.ad), i = aracIlan(a), P = ["Kaput", "Tavan", "Bagaj", "Sol ön", "Sol kapı", "Sol arka", "Sağ ön", "Sağ kapı", "Sağ arka"], r = tohum(a.id + yrYil() + "ek"), boyali = new Set();
  while (boyali.size < i.boya) boyali.add(r.ara(0, 8));
  return { b: a.ad, cls: "yr yr-oto yr-detay", tabela: ["Direksiyon Oto", `Stok no ${yrNo(a.id + yrYil(), 6)}`, "araba"], h: `<div class="yr-sahne">${arabaCiz(a.id, i.renk[1])}</div>
    <div class="yr-fiyat"><strong>${esc(o.r)}</strong><b>${esc(i.ad)}</b><small>${esc(a.ad)} · ${i.renk[0]}</small></div>
    ${yrKunye([["Model yılı", i.yil], ["Kilometre", kmYaz(i)], ["Yakıt", i.yakit], ["Vites", i.vites], [i.yakit === "Elektrik" ? "Motor gücü" : "Motor hacmi", i.motor], ["Garanti", i.km ? "Yok" : "3 yıl"]])}
    <h3>Ekspertiz raporu</h3><div class="yr-eks">${P.map((p, n) => `<span class="${boyali.has(n) ? "boya" : ""}">${p}<b>${boyali.has(n) ? "Boyalı" : "Orijinal"}</b></span>`).join("")}</div>
    <p class="not">Araçlar her yıl değer kaybeder; bakım ve sigorta gideri vardır.</p><div class="yr-karar">${yrDug(o, "yr-ana", `<span class="st-m"><b>Satın al</b><small>${esc(o.kapali ? o.n : "Noterde devir, anahtar teslim")}</small></span>`)}</div>` };
}

/* ================= Varlıklar ================= */
const DUKKAN = { "Ev satın al": ["Yuvacık Emlak", "ev", "#e4572e"], "Araba satın al": ["Direksiyon Oto", "araba", "#2470d8"], "Lüks alışveriş": ["Maison Lâl", "elmas", "#1d1d22"], Banka: ["Banka", "banka", "#0f7a5c"], "Altın al ya da sat": ["Sarraf Kuyumcu", "yuzuk", "#b98312"], Borsa: ["Borsa", "grafik", "#4b3fc4"], "Kendi işini kur": ["Ticaret Odası", "canta", "#a13a6b"], "Kendi işin": ["İş yerin", "canta", "#a13a6b"] };
const dukkan = (o) => { const [ad, ik, c] = DUKKAN[o.a] || [o.a, "yildiz", "#475069"]; return yrDug(o, "yr-dukkan", `<span class="yr-tab" style="--c:${c}">${esc(ad)}</span><span class="yr-tente" style="--c:${c}"></span><span class="yr-vit">${yrIk(ik)}</span>${yrAd(o)}`); };
GIYSI["Varlıklar"] = (K) => {
  const oz = K.querySelector(".ozet.iki");
  for (const P of yrBoller(K, /^(Alışveriş|Satın al|Para ve yatırım|Kendi işin)$/)) { if (P.b === "Alışveriş") P.h3.textContent = "Çarşı"; yrDegis(P.liste, `<div class="yr-carsi">${P.L.map(dukkan).join("")}</div>`); }
  const SH = yrBol(K, /^Sahip oldukların$/);
  if (SH) {
    const evler = S.varlik.filter((v) => v.tip === "ev"), kul = new Set();
    const html = [], kalan = [];
    for (const o of SH.L) {
      const v = S.varlik.find((x) => !kul.has(x) && x.ad === o.a && o.d.includes(String(x.yil)) && (x.tip !== "ev" || o.d.includes(x.sehir)));
      if (v) kul.add(v);
      if (v && v.tip === "ev") { const r = tohum(v.ad + v.yil + v.sehir); html.push(yrDug(o, "yr-tapu", `<span class="yr-tapu-b">Tapu senedi</span><span class="yr-tapu-g">${evCiz(v.tur, tohum(v.ad + v.sehir + v.yil + "f"))}</span><span class="yr-tapu-d"><b>${esc(o.a)}</b><small>${esc(v.sehir)} · ${evler[0] === v ? "Oturduğun ev" : "Kirada"}</small><small>Ada ${r.ara(100, 999)}, parsel ${r.ara(1, 60)}</small><small>Malik: ${esc(yrAdS())}</small><strong>${esc(o.r)}</strong></span>${yrMuhur("Tapu Müdürlüğü", String(v.yil), "#a03232")}`)); }
      else if (v && v.tip === "luks") html.push(yrDug(o, "yr-parca", `<span class="yr-kutu">${urunCiz(v.tur)}</span>${yrAd(o)}<span class="st-r">${esc(o.r)}</span>`));
      else if (v && v.tip === "araba") html.push(yrDug(o, "yr-parca", `<span class="yr-kutu yr-genis">${arabaCiz(v.tur, v.renk || "#7f8994", 0)}</span>${yrAd(o)}<span class="st-r">${esc(o.r)}</span>`));
      else kalan.push(o.el.outerHTML);
    }
    yrDegis(SH.liste, (html.length ? `<div class="yr-kasa">${html.join("")}</div>` : "") + (kalan.length ? `<div class="liste">${kalan.join("")}</div>` : ""));
  }
  const EV = yrBol(K, /^Evin ve araçların$/);
  if (EV) yrDegis(EV.liste, `<div class="yr-kasa">${EV.L.map((o) => { const v = S.varlik.find((x) => x.tip === "araba" && x.ad === o.a); return yrDug(o, "yr-parca", `<span class="yr-kutu yr-genis">${v ? arabaCiz(v.tur, v.renk || "#7f8994", 0) : evCiz((S.varlik.find((x) => x.tip === "ev") || { tur: "2+1" }).tur, tohum(yrAdS()))}</span>${yrAd(o)}${v ? `<span class="yr-plaka">${yrPlaka(v)}</span>` : `<i class="ok">${IK.ileri}</i>`}`); }).join("")}</div>`);
  if (oz) oz.classList.add("yr-cuzdan");
  return { cls: "yr-varlik" };
};
const yrPlaka = (v) => { const r = tohum(`${v.ad}${v.yil}${S.dogum}${S.ad}`); return `${String(r.ara(1, 81)).padStart(2, "0")} ${Array.from({ length: r.ara(2, 3) }, () => r.sec([..."ABCDEFGHKLMNPRSTUVYZ"])).join("")} ${r.ara(10, 999)}`; };

/* ================= Lüks, kuyumcu, petshop ================= */
GIYSI["Lüks alışveriş"] = (K) => {
  const P = yrBol(K, /Vitrin/); if (!P) return null;
  P.h3.remove();
  yrDegis(P.liste, `<div class="yr-vitrin">${P.L.map((o) => { const l = LUKSLER.find((x) => x.ad === o.a) || {}; return yrDug(o, "yr-urun", `<span class="yr-kaide">${urunCiz(l.id)}</span><b>${esc(o.a)}</b><small>${esc(o.d)}</small><strong>${esc(o.r)}</strong>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}`); }).join("")}</div>`);
  return { cls: "yr-luks", tabela: ["Maison Lâl", "Lüks mağaza", "elmas"] };
};
GIYSI["Altın"] = (K) => {
  const oz = K.querySelector(".ozet"), g = altinFiyat();
  if (oz) yrDegis(oz, `<div class="yr-kur"><div><small>Gram altın alış</small><b>${tl(g * 0.98)}</b></div><div><small>Gram altın satış</small><b>${tl(g)}</b></div><p>Elinde ${NF.format(S.altin)} gram var · bugünkü değeri ${tl(S.altin * g)}</p></div>`);
  for (const P of yrBoller(K, /^(Al|Sat)$/)) { const al = P.b === "Al"; P.h3.textContent = al ? "Tepsideki altınlar" : "Altınını bozdur"; if (al) yrDegis(P.liste, `<div class="yr-tepsi">${P.L.map((o) => yrDug(o, "yr-kulce", `<span class="yr-altin"><i>${esc(o.a.replace(/ al$/, "").replace(" gram", ""))}<small>gram</small></i><em>999,9</em></span><b>${esc(o.a)}</b><strong>${esc(o.r)}</strong>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}`)).join("")}</div>`); }
  return { cls: "yr-altinci", tabela: ["Sarraf Kuyumcu", "Gram ve külçe altın", "yuzuk"] };
};
GIYSI["Petshop"] = (K) => {
  for (const [tur, t] of Object.entries(HAYVAN_TUR)) {
    const P = [...K.querySelectorAll("h3")].find((h) => h.textContent === t.ad); if (!P || !P.nextElementSibling) continue;
    const L = [...P.nextElementSibling.children].map(yrOku);
    yrDegis(P.nextElementSibling, `<div class="yr-pet yatay">${L.map((o) => { const [f, om, ma] = o.d.split(" · "); return yrDug(o, "yr-petk", `<span class="yr-petf">${hayvanCiz(tur, o.a)}<em class="${f === "Ücretsiz" ? "bedava" : ""}">${esc(f === "Ücretsiz" ? "Sahiplen" : f)}</em></span><b>${esc(o.a)}</b><small>${esc((om || "").replace("ömrü ", "Ömrü "))}</small><small>${esc((ma || "").replace("aylık mama", "Aylık mama"))}</small>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}`); }).join("")}</div>`);
  }
  return { cls: "yr-petshop", tabela: ["Patili Dükkân", "Satış ve sahiplendirme", "pati"] };
};

/* ================= Okul: karne; iş: personel kartı, bordro, ilanlar ================= */
const DERS = {
  ilk: ["Türkçe", "Matematik", "Hayat Bilgisi", "Fen Bilimleri", "Yabancı Dil", "Görsel Sanatlar", "Beden Eğitimi"], orta: ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "İngilizce", "Bilişim", "Beden Eğitimi"],
  lise: ["Edebiyat", "Matematik", "Fizik", "Kimya", "Biyoloji", "Tarih", "Coğrafya", "İngilizce"],
  uni: ["Alan dersi I", "Alan dersi II", "Araştırma yöntemleri", "Seçmeli ders", "Uygulama", "Yabancı dil"], yl: ["Seminer", "Araştırma yöntemleri", "Tez çalışması", "Uzmanlık alanı"], dr: ["Yeterlik", "Tez izleme", "Tez çalışması", "Uzmanlık alanı"],
};
function karneNot(o) {
  const L = DERS[o.tur], r = tohum(`${S.ad}${o.tur}${o.sinif}`), f = L.map(() => r() * 26 - 13), ort = f.reduce((a, b) => a + b, 0) / f.length;
  return L.map((d, i) => [d, Math.round(kis((o.notu || 50) + f[i] - ort, 5, 100))]);
}
const HARF = (n) => (n >= 88 ? "AA" : n >= 80 ? "BA" : n >= 72 ? "BB" : n >= 64 ? "CB" : n >= 56 ? "CC" : n >= 48 ? "DC" : n >= 40 ? "DD" : "FF");
function karneCiz(o) {
  const N = karneNot(o), uni = ["uni", "yl", "dr"].includes(o.tur), ort = Math.round(o.notu || 0), dev = tohum(S.ad + yrYil()).ara(0, 6) + (S.bu.as || 0) * 3;
  const belge = uni ? (ort >= 88 ? "Yüksek onur öğrencisi" : ort >= 75 ? "Onur öğrencisi" : ort < 45 ? "Sınamalı" : "") : ort >= 85 ? "Takdir belgesi" : ort >= 70 ? "Teşekkür belgesi" : ort < 45 ? "Sınıf tekrarı riski" : "";
  return `<div class="yr-kagit yr-karne"><div class="yr-kb"><span>${esc(o.ad)}</span><b>${uni ? "Not durum belgesi" : "Öğrenci karnesi"}</b></div>
    <div class="yr-ogr">${yrFoto()}${yrKunye([["Adı soyadı", yrAdS()], [uni ? "Bölümü" : "Sınıfı", uni && o.bolum ? bolumAd(o.bolum) : o.sinif ? `${o.sinif}. sınıf` : "—"], [uni ? "Sınıfı" : "Okul no", uni ? `${o.sinif || 1}. sınıf` : yrNo(S.ad + o.tur, 3)], ["Öğretim yılı", `${yrYil() - 1}–${yrYil()}`]])}</div>
    <table><thead><tr><th>Ders</th><th>Puan</th><th>${uni ? "Harf" : "Durum"}</th></tr></thead><tbody>${N.map(([d, n]) => `<tr><td>${d}</td><td>${n}</td><td class="${n < 50 ? "yr-zayif" : ""}">${uni ? HARF(n) : n < 50 ? "Zayıf" : n >= 85 ? "Pekiyi" : n >= 70 ? "İyi" : "Orta"}</td></tr>`).join("")}</tbody><tfoot><tr><td>Ortalama</td><td>${ort}</td><td>${uni ? (ort / 25).toFixed(2).replace(".", ",") : ""}</td></tr></tfoot></table>
    <div class="yr-ka">${belge ? `<span class="yr-belge${ort < 45 ? " kotu" : ""}">${belge}</span>` : ""}<small>Devamsızlık ${dev} gün</small></div>
    <div class="yr-imzalar"><span>${yrImza(o.ad)}<small>${uni ? "Öğrenci işleri" : "Sınıf öğretmeni"}</small></span>${yrMuhur(uni ? "Öğrenci İşleri" : "Okul Müdürlüğü", String(yrYil()))}</div></div>`;
}
function bordroCiz(i) {
  const net = i.maas * S.fiyat, brut = net / 0.71491, sgk = brut * 0.14, iss = brut * 0.01, gv = (brut - sgk - iss) * 0.15, dv = brut * 0.00759;
  return `<div class="yr-kagit yr-bordro"><div class="yr-kb"><span>${esc(i.kurum)}</span><b>Ücret bordrosu</b></div><dl>${[["Brüt ücret", brut, 1], ["SGK işçi payı (%14)", -sgk], ["İşsizlik sigortası (%1)", -iss], ["Gelir vergisi (%15)", -gv], ["Damga vergisi", -dv]].map(([a, n]) => `<div><dt>${a}</dt><dd>${n < 0 ? "−" : ""}${tl(Math.abs(Math.round(n)))}</dd></div>`).join("")}<div class="top"><dt>Bankaya yatan aylık net</dt><dd>${tl(net)}</dd></div></dl></div>`;
}
const LOGO_RENK = ["#e4572e", "#2470d8", "#0f8f6b", "#7a3fd1", "#c22f6b", "#b98312", "#22788f"];
const logo = (ad) => `<span class="yr-logo" style="--c:${tohum(ad).sec(LOGO_RENK)}">${esc(ad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toLocaleUpperCase("tr"))}</span>`;
function isIlani(o) {
  const m = MESLEKLER.find((x) => x.ad === o.a) || YARIM_ISLER.find((x) => x.ad === o.a), r = tohum(o.a + yrYil()), kurum = m && m.kurum ? r.sec(m.kurum) : "Mahalle esnafı";
  const [maas, ek] = o.d.split(" · "), sart = m && m.eg != null ? (m.eg >= 6 ? "Yüksek lisans" : m.eg >= 5 ? "Lisans" : m.eg >= 4 ? "Ön lisans" : m.eg >= 3 ? "Lise" : "Deneyim aranmaz") : "Öğrenciye uygun";
  return yrDug(o, "yr-is", `${logo(kurum)}<span class="st-m"><b>${esc(o.a)}</b><small>${esc(kurum)} · ${esc(yerAd())}</small><span class="yr-olcu"><i class="yr-maas">${esc(maas.replace("Aylık ", ""))}</i><i>${m && m.kurum ? "Tam zamanlı" : "Yarı zamanlı"}</i><i>${sart}</i>${ek ? `<i>${esc(ek)}</i>` : ""}</span>${o.n ? `<small class="neden">${esc(o.n)}</small>` : `<small class="yr-gun">${r.ara(1, 20)} gün önce yayımlandı</small>`}</span><span class="yr-basvur">${o.r ? esc(o.r) : o.kapali ? "Uygun değil" : "Başvur"}</span>`);
}
function kariyerGiy(K) {
  const oz = K.querySelector(".ozet"), o = S.okul, i = S.is;
  let tabela = null;
  if (oz && o && DERS[o.tur] && o.notu != null) { yrDegis(oz, karneCiz(o)); tabela = [o.ad, "Karnen ve okul işlerin", "okul"]; }
  else if (oz && !o && i && !i.yarim) {
    const r = tohum(S.ad + i.kurum);
    yrDegis(oz, `<div class="yr-yaka"><i class="yr-ip"></i><div class="yr-kart-p"><div class="yr-kp-b">${logo(i.kurum)}<b>${esc(i.kurum)}</b></div>${yrFoto()}<strong>${esc(yrAdS())}</strong><span>${esc(i.unvan)}</span><small>Sicil no ${r.ara(1000, 9999)} · ${i.yil} yıldır çalışıyor</small><div class="yr-perf"><small>Performans ${Math.round(i.perf)}</small>${bar(i.perf, "perf")}</div>${yrBarkod(S.ad + i.kurum)}</div></div>${bordroCiz(i)}`);
    tabela = [i.kurum, i.unvan, "canta"];
  }
  // karne ve yaka kartı yalnızca ilk sekmede dursun
  const ilk = K.querySelector(".sekme-ic");
  if (ilk && (o || i)) for (const el of [...K.children].filter((x) => x.matches(".yr-karne, .yr-yaka, .yr-bordro, .ozet")).reverse()) ilk.prepend(el);
  for (const P of yrBoller(K, /^(Sana uygun işler|İş ilanları|Başka bir iş ara|Yarı zamanlı işler)$/)) yrDegis(P.liste, `<div class="yr-isler">${P.L.map((x) => (x.tehlike ? x.el.outerHTML : isIlani(x))).join("")}</div>`);
  const kt = K.querySelector("details.katla .liste");
  if (kt) yrDegis(kt, `<div class="yr-isler">${[...kt.children].map(yrOku).map(isIlani).join("")}</div>`);
  return { cls: "yr-kariyer", tabela };
}
GIYSI["Okul"] = GIYSI["Kariyer"] = kariyerGiy;

/* ================= Hastane ================= */
const KAN = ["A Rh+", "A Rh+", "0 Rh+", "0 Rh+", "B Rh+", "AB Rh+", "0 Rh−", "A Rh−"];
const POLIKLINIK = { grip: "Aile hekimliği", diyabet: "Dahiliye", tansiyon: "Kardiyoloji", kalp: "Kardiyoloji", kanser: "Onkoloji", depresyon: "Psikiyatri", belfitigi: "Fizik tedavi" };
function tahlilCiz() {
  const v = (id) => S.hastalik.some((h) => h.bilinen && h.id === id), r = tohum(S.ad + yrYil() + "kan"), sg = S.st.saglik;
  const L = [["Hemoglobin", (11 + sg / 28 + r()).toFixed(1).replace(".", ","), "12–17", "g/dL", sg < 25], ["Açlık şekeri", v("diyabet") ? r.ara(148, 210) : r.ara(74, 98), "70–100", "mg/dL", v("diyabet")], ["Kolesterol", v("kalp") ? r.ara(228, 280) : r.ara(140, 195), "0–200", "mg/dL", v("kalp")], ["Tansiyon", v("tansiyon") ? "15/9" : "12/8", "12/8", "", v("tansiyon")], ["D vitamini", sg < 50 ? r.ara(9, 18) : r.ara(24, 48), "20–60", "ng/mL", sg < 50]];
  return `<div class="yr-kagit yr-tahlil"><div class="yr-kb"><span>Laboratuvar</span><b>Tahlil sonucu ${yrYil()}</b></div><table><thead><tr><th>Test</th><th>Sonuç</th><th>Referans</th></tr></thead><tbody>${L.map(([a, n, f, b, k]) => `<tr><td>${a}</td><td class="${k ? "yr-zayif" : ""}">${n} <small>${b}</small></td><td>${f}</td></tr>`).join("")}</tbody></table></div>`;
}
GIYSI["Doktor"] = (K) => {
  const bil = S.hastalik.filter((h) => h.bilinen), not = K.querySelector("p.not"); if (not) not.remove();
  yrBas(K, `<div class="yr-hasta">${yrFoto()}<div><b>${esc(yrAdS())}</b><small>Protokol no ${yrNo(S.ad + S.dogum, 8)}</small><span><i>${S.yas} yaş</i><i>${tohum(S.ad + S.dogum + "k").sec(KAN)}</i><i>Sağlık ${Math.round(S.st.saglik)}</i></span></div></div>${bil.length ? "" : '<p class="yr-temiz">Kayıtlı bir hastalığın yok.</p>'}${S.bu.check ? tahlilCiz() : ""}`);
  for (const h of bil) {
    const ad = hastalikAd(h.id), P = yrBol({ querySelectorAll: () => [...K.querySelectorAll("h3")].filter((x) => x.textContent === ad) }, /./); if (!P) continue;
    P.h3.remove();
    yrDegis(P.liste, `<div class="yr-kagit yr-recete"><div class="yr-kb"><span>${POLIKLINIK[h.id] || "Dahiliye"} polikliniği</span><b>Reçete</b></div><i class="yr-rp">Rp.</i><p>Tanı: <b>${esc(ad)}</b></p><p>Hasta: ${esc(yrAdS())}, ${S.yas} yaş</p><div class="yr-imzalar"><small>Tedavi yerini aşağıdan seç</small><span>${yrImza("Dr" + h.id)}<small>Hekim imzası</small></span></div><div class="yr-tedavi">${P.L.map((o) => yrDug(o, "yr-ted", `${yrIk(/Devlet/.test(o.a) ? "saglik" : /Özel/.test(o.a) ? "hap" : "elma")}${yrAd(o)}`)).join("")}</div></div>`);
  }
  const G = yrBol(K, /^Genel$/);
  if (G) { G.h3.textContent = "Randevu"; yrDegis(G.liste, `<div class="yr-isler">${G.L.map((o) => yrDug(o, "yr-rand", `<span class="yr-tak"><b>${tohum(yrYil() + S.ad).ara(1, 28)}</b><small>${["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"][tohum(S.ad + yrYil()).ara(0, 11)]}</small></span>${yrAd(o)}<span class="yr-basvur">Randevu al</span>`)).join("")}</div>`); }
  return { cls: "yr-hastane", tabela: ["Şifa Hastanesi", "Hasta kabul", "saglik"] };
};

/* ================= Seyahat ================= */
const UCUS = { gurcistan: ["TBS", "Tiflis"], yunanistan: ["ATH", "Atina"], italya: ["FCO", "Roma"], fransa: ["CDG", "Paris"], ispanya: ["BCN", "Barselona"], misir: ["CAI", "Kahire"], tayland: ["BKK", "Bangkok"], japonya: ["HND", "Tokyo"], abd: ["JFK", "New York"], brezilya: ["GIG", "Rio"], izlanda: ["KEF", "Reykjavik"], guneyafrika: ["CPT", "Cape Town"], avustralya: ["SYD", "Sidney"], maldivler: ["MLE", "Malé"] };
const DAMGA_RENK = ["#2a4fa3", "#a03232", "#1f7a4d", "#6a3a9c", "#9a6414"];
function pasaportCiz() {
  const no = "Ö" + yrNo(S.ad + S.dogum + "p", 8);
  return `<div class="yr-pas"><div class="yr-pas-k"><small>Pasaport</small><div>${yrFoto()}${yrKunye([["Soyadı", S.soyad], ["Adı", S.ad], ["Doğum", S.dogum], ["No", no]])}</div><code>P&lt;${(S.soyad + "<<" + S.ad).toLocaleUpperCase("tr").replace(/[ÇĞİÖŞÜ ]/g, (c) => ({ Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U", " ": "<" })[c]).padEnd(34, "<").replace(/</g, "&lt;")}</code></div>
    <div class="yr-pas-v">${S.ulkeler.length ? S.ulkeler.map((u) => { const r = tohum(u + S.ad), c = UCUS[u] || ["—", u]; return `<span class="${r() < 0.5 ? "yuv" : ""}" style="--c:${r.sec(DAMGA_RENK)};--d:${r.ara(-14, 14)}deg"><b>${c[0]}</b><small>${esc(c[1])}</small></span>`; }).join("") : "<p>Vize sayfaların boş. İlk damgan hangi ülkeden olacak?</p>"}</div></div>`;
}
GIYSI["Dünya turu"] = (K) => {
  const oz = K.querySelector(".ozet"), pas = S.bayrak.pasaport;
  if (oz) yrDegis(oz, pas ? pasaportCiz() + `<p class="yr-say">${S.ulkeler.length} / ${ULKELER.length} ülke gezdin</p>` : `<div class="yr-pas-kapak">${yrIk("dunya")}<b>Pasaport</b><small>Henüz çıkarmadın</small></div>`);
  const B = yrBol(K, /^Önce pasaport$/);
  if (B) { B.h3.remove(); yrDegis(B.liste, `<div class="yr-karar">${B.L.map((o) => yrDug(o, "yr-ana", yrAd(o))).join("")}</div>`); }
  const P = yrBol(K, /^Dünyayı gez$/);
  if (P) { P.h3.textContent = "Uçuşlar"; yrDegis(P.liste, `<div class="yr-gezi">${P.L.map((o) => { const u = ULKELER.find((x) => x.ad === o.a); if (!u) return ""; const ic = `<span class="yr-post">${kartpostal(u.id)}${S.ulkeler.includes(u.id) ? "<em>Gittin</em>" : ""}</span><b>${esc(o.a)}</b><small>${UCUS[u.id][1]} · ${esc(o.r)}</small>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}`; return o.kapali ? yrDug(o, "yr-ulke", ic) : yrGit(() => biletSayfasi(u), "yr-ulke", ic); }).join("")}</div>`); }
  return { cls: "yr-seyahat", tabela: ["Göçmen Kuş", "Uçak bileti ve tur", "ucak"] };
};
function biletSayfasi(u) {
  const t = document.createElement("template"); t.innerHTML = seyahatSayfasi().h;
  const o = yrBol(t.content, /^Dünyayı gez$/).L.find((x) => x.a === u.ad), r = tohum(u.id + yrYil() + S.ad), c = UCUS[u.id], sa = `${String(r.ara(6, 21)).padStart(2, "0")}:${r.sec(["05", "20", "35", "50"])}`;
  return { b: u.ad, cls: "yr yr-seyahat yr-detay", tabela: ["Göçmen Kuş", "Biniş kartı", "ucak"], h: `<div class="yr-sahne yr-kp">${kartpostal(u.id)}</div><div class="yr-bilet"><div class="yr-bl-b"><b>Biniş kartı</b><span>${esc(o.r)}</span></div><div class="yr-rota"><div><strong>IST</strong><small>İstanbul</small></div>${yrIk("ucak")}<div><strong>${c[0]}</strong><small>${esc(c[1])}</small></div></div>${yrKunye([["Yolcu", yrAdS()], ["Uçuş", `GK ${r.ara(100, 1999)}`], ["Kapı", `${r.sec([..."ABCDEF"])}${r.ara(1, 18)}`], ["Biniş", sa], ["Koltuk", `${r.ara(3, 32)}${r.sec([..."ABCDEF"])}`], ["Sınıf", S.para > fx(5e6) ? "Business" : "Ekonomi"]])}<div class="yr-kes"></div>${yrBarkod(u.id + yrYil())}</div>
    <div class="yr-karar">${yrDug(o, "yr-ana", `<span class="st-m"><b>${o.kapali ? "Bu bilet şimdilik olmaz" : "Bileti al ve uç"}</b><small>${esc(o.kapali ? o.n : S.ulkeler.includes(u.id) ? "Bu ülkeye daha önce gittin" : "Pasaportuna yeni bir damga")}</small></span>`)}</div>` };
}
GIYSI["Tatil"] = (K) => {
  const P = yrBol(K, /./); if (!P) return null;
  const id = (a) => (/Karadeniz/.test(a) ? "yayla" : /Kapadokya/.test(a) ? "kapadokya" : /Bodrum/.test(a) ? "bodrum" : /Antalya/.test(a) ? "antalya" : "tren");
  yrDegis(P.liste, `<div class="yr-ilanlar">${P.L.map((o) => yrDug(o, "yr-ilan", `<span class="yr-gor">${kartpostal(id(o.a))}</span><span class="yr-ic"><strong>${esc(o.r)}</strong><b>${esc(o.a)}</b><small>Kişi başı, ulaşım dahil</small>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}</span>`)).join("")}</div>`);
  return { cls: "yr-seyahat", tabela: ["Göçmen Kuş", "Yurt içi turlar", "ucak"] };
};
GIYSI["Taşın"] = (K) => {
  const P = yrBol(K, /./); if (!P) return null;
  yrDegis(P.liste, `<div class="yr-levha">${P.L.map((o) => { const c = SEHIRLER.find((x) => x.ad === o.a) || { k: 1 }; return yrDug(o, "", `<b>${esc(o.a)}</b><small>Aylık kira yaklaşık ${tl(fx(GIDER.kira * c.k))}</small><i>${IK.ileri}</i>`); }).join("")}</div>`);
  return { cls: "yr-yol", tabela: ["Taşın", "Yeni şehrini seç", "konum"] };
};

/* ================= Siyaset, sicil, şans oyunları ================= */
const PARTI_RENK = ["#d9482b", "#2f8f4e", "#2563c9", "#159a8c", "#8a3fb8"];
GIYSI["Siyaset"] = (K) => {
  const sy = S.siyaset;
  if (!sy) {
    const P = yrBol(K, /partiye/i); if (!P) return null;
    P.h3.textContent = "Mührü bas, üye ol";
    yrDegis(P.liste, `<div class="yr-kagit yr-pusula"><div class="yr-kb"><span>${esc(yerAd())} seçim çevresi</span><b>Oy pusulası</b></div><div class="yr-pus">${P.L.map((o, n) => yrDug(o, "", `<span class="yr-amb" style="--c:${PARTI_RENK[n % 5]}">${esc(o.a.split(" ").map((x) => x[0]).join(""))}</span><b>${esc(o.a)}</b><i class="yr-daire"></i>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}`)).join("")}</div><small class="yr-dip">Partiler kurgudur.</small></div>`);
    return { cls: "yr-siyaset", tabela: ["Sandık", "Bir partiye katıl", "bayrak"] };
  }
  const c = PARTI_RENK[Math.max(0, PARTILER.indexOf(sy.parti)) % 5], oz = K.querySelector(".ozet");
  if (oz) yrOnce(oz, `<div class="yr-afis" style="--c:${c}"><span class="yr-afis-f">${avatar(S.gor, S.yas, S.cins, { mutluluk: 80, bg: false, kirp: false })}</span><div><small>${esc(sy.parti)}</small><b>${esc(S.ad)}<br>${esc(S.soyad)}</b><span>${esc(tohum(S.ad + sy.parti).sec(["Söz verdik, yapacağız", "Bu şehir hepimizin", "Yarın bugünden güzel", "Kapımız herkese açık"]))}</span></div></div>`);
  return { cls: "yr-siyaset", tabela: [sy.parti, makamAd(sy.m), "bayrak"] };
};
GIYSI["Suç dünyası"] = (K) => {
  const mk = K.querySelector(".mk"), P = yrBol(K, /Ne yapacaksın/);
  if (mk) yrOnce(mk, `<div class="yr-kagit yr-sicil"><div class="yr-kb"><span>Adliye</span><b>Adli sicil kaydı</b></div><div class="yr-ogr">${yrFoto()}${yrKunye([["Adı soyadı", yrAdS()], ["Doğum yılı", S.dogum], ["Belge no", yrNo(S.ad + yrYil() + "s", 9)], ["Veriliş", yrYil()]])}</div><p class="yr-hukum ${S.sabika ? "kotu" : ""}">${S.sabika ? `${S.sabika} adet arşiv kaydı bulunmaktadır.` : "Adli sicil kaydı yoktur."}</p>${yrMuhur("Adli Sicil Bürosu", S.sabika ? "KAYITLI" : "TEMİZ", S.sabika ? "#a03232" : "#1f7a4d")}</div>`);
  if (P) P.liste.classList.add("yr-gece");
  return { cls: "yr-suc", tabela: ["Arka sokak", "Karanlık işler", "parmaklik"] };
};
GIYSI["Şans oyunları"] = (K) => {
  const P = yrBol(K, /^Oyna$/);
  if (P) {
    const r = tohum(S.ad + yrYil() + (S.bu["z-gise"] || 0));
    const G = [[/Piyango/, "#c8322b", () => `<span class="yr-bno">${yrNo(S.ad + yrYil() + "b", 7).split("").map((x) => `<i>${x}</i>`).join("")}</span>`], [/loto/i, "#2563c9", () => `<span class="yr-top">${[...new Set(Array.from({ length: 12 }, () => r.ara(1, 60)))].slice(0, 6).sort((a, b) => a - b).map((x) => `<i>${x}</i>`).join("")}</span>`], [/kupon/i, "#1f8a4c", () => '<span class="yr-mac"><i>1</i><i>X</i><i>2</i></span>'], [/At yarış/, "#8a5a1e", () => '<span class="yr-mac"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></span>']];
    P.h3.textContent = "Bayinin camekânı";
    yrDegis(P.liste, `<div class="yr-biletler">${P.L.map((o) => { const g = G.find(([re]) => re.test(o.a)) || G[0]; return yrDug(o, "yr-sbilet", `<span class="yr-koc" style="--c:${g[1]}">${yrIk("bilet")}</span><span class="st-m"><b>${esc(o.a)}</b>${g[2]()}<small>${esc(o.d)}</small>${o.n ? `<small class="neden">${esc(o.n)}</small>` : ""}</span>`); }).join("")}</div>`);
  }
  const M = yrBol(K, /masa oyunları/); if (M) M.liste.classList.add("yr-cuha");
  return { cls: "yr-sans", tabela: ["Uğurlu Bayi", "Bilet, kupon, ganyan", "bilet"] };
};

/* ================= Banka: ATM ================= */
GIYSI["Banka"] = (K) => {
  const oz = K.querySelector(".ozet");
  if (oz) yrDegis(oz, `<div class="yr-atm-e"><small>Hoş geldiniz ${esc(yrAdS())}</small><b>${tl(S.para)}</b><small>Kullanılabilir bakiye</small>${yrKunye([["Vadeli hesap", tl(S.mevduat)], ["Borsa fonu", tl(S.fon)], ["Kredi borcu", tl(krediBorcu())], ["Yıllık taksit", tl(krediTaksit())]])}<p>Mevduat faizi %${Math.round(mevduatFaizi() * 100)} · konut kredisi %${Math.round(krediFaizi("konut") * 100)} · ihtiyaç kredisi %${Math.round(krediFaizi("ihtiyac") * 100)}</p></div>`);
  for (const P of yrBoller(K, /./)) yrDegis(P.liste, `<div class="yr-atm-m">${P.L.map((o) => yrDug(o, "", `${yrAd(o)}${o.r ? `<span class="st-r">${esc(o.r)}</span>` : ""}`)).join("")}</div>`);
  const k = document.createElement("div"); k.className = "yr-ekran"; k.append(...K.childNodes);
  K.append(k); K.append(document.createRange().createContextualFragment('<div class="yr-yuva"><span><i></i>Kart</span><span class="para"><i></i>Para</span><span><i></i>Fiş</span></div>'));
  return { cls: "yr-atm", tabela: ["Bankamatik", "İşlemini seç", "banka"] };
};

/* ================= Kimlik ve belgeler ================= */
GIYSI["Hayat özeti"] = (K) => {
  const no = yrNo(S.ad + S.soyad + S.dogum, 10), dl = K.querySelector(".dl"), A = (t) => { const p = S.kisiler.find((x) => x.tip === t); return p ? p.ad : "—"; };
  const kart = (c, b, ic) => `<div class="yr-kim" style="--c:${c}"><div class="yr-kim-b"><b>${b}</b><small>Omür ülkesi</small></div>${ic}</div>`.replace("Omür", "Ömür");
  const L = [kart("#c7433b", "Kimlik kartı", `<div class="yr-kim-g">${yrFoto()}${yrKunye([["Kimlik no", no], ["Soyadı", S.soyad], ["Adı", S.ad], ["Doğum", S.dogum], ["Anne / baba", `${A("anne")} / ${A("baba")}`], ["Cinsiyet", S.cins === "K" ? "Kadın" : "Erkek"]])}</div>${yrImza(yrAdS())}`)];
  if (S.ehliyet) L.push(kart("#d0628a", "Sürücü belgesi", `<div class="yr-kim-g">${yrFoto()}${yrKunye([["1. Soyadı", S.soyad], ["2. Adı", S.ad], ["3. Doğum", S.dogum], ["5. Belge no", no.slice(0, 6)], ["9. Sınıf", "B"]])}</div>${yrImza(yrAdS())}`));
  if (S.okul && DERS[S.okul.tur]) L.push(kart("#2470d8", "Öğrenci kartı", `<div class="yr-kim-g">${yrFoto()}${yrKunye([["Okul", S.okul.ad], ["Öğrenci", yrAdS()], ["Sınıf", S.okul.sinif || 1]])}</div>${yrBarkod(no)}`));
  yrBas(K, `<div class="yr-cuz yatay">${L.join("")}</div>`);
  if (dl) { const k = document.createElement("div"); k.className = "yr-kagit yr-nufus"; dl.before(k); k.innerHTML = '<div class="yr-kb"><span>Nüfus Müdürlüğü</span><b>Hayat kayıt örneği</b></div>'; k.append(dl); k.append(document.createRange().createContextualFragment(yrMuhur("Nüfus Müdürlüğü", String(yrYil())))); }
  return { cls: "yr-belgeler", tabela: ["Belgelerin", "Kimliğin ve kayıt örneğin", "liste"] };
};

/* ================= İlişkiler: fotoğraf albümü ================= */
GIYSI["İlişkiler"] = (K) => {
  for (const l of K.querySelectorAll(".liste")) {
    const L = [...l.children].map(yrOku);
    if (!L.length || !L.every((o) => o.sol)) continue;
    yrDegis(l, `<div class="yr-album">${L.map((o) => { const r = tohum(o.a), [d1, d2] = o.d.split(" · "); return yrDug(o, "yr-polo", `<span class="yr-pf">${o.sol}</span><b>${esc(o.a)}</b><small>${esc(d1)}${d2 ? `<br>${esc(d2)}` : ""}</small>${o.oran != null ? `<span class="yr-kalpler" role="img" aria-label="Yakınlık ${Math.round(o.oran)}">${[0, 1, 2, 3, 4].map((i) => `<i style="--d:${kis((o.oran - i * 20) * 5)}%"></i>`).join("")}</span>` : ""}`).replace('class="satir', `style="--e:${(r() * 5 - 2.5).toFixed(1)}deg" class="satir`); }).join("")}</div>`);
  }
  return { cls: "yr-iliski" };
};

/* ================= Etkinlikler: şehir haritası ================= */
/* yer: [ad, simge, renk, bölüm başlıkları] */
const YERLER = {
  park: ["Şehir parkı", "yuru", "#4ade80", ["Beden ve zihin"]], kutuphane: ["Kütüphane", "kitap", "#60a5fa", ["Kendini geliştir"]], hastane: ["Hastane", "saglik", "#ff5c7a", ["Sağlık"]], havaalani: ["Havalimanı", "ucak", "#38bdf8", ["Gezi"]],
  eglence: ["Lunapark", "bilet", "#c084fc", ["Eğlence"]], kafe: ["Kafe", "kalp", "#ff8fb0", ["Aşk"]], mahalle: ["Mahallen", "ev", "#fbbf24", ["Çevren"]], sahne: ["Stadyum", "kupa", "#a3e635", ["Sanat ve spor"]], meydan: ["Meclis", "bayrak", "#93c5fd", ["Şöhret ve siyaset"]],
  belediye: ["Belediye", "liste", "#f0d089", ["Resmî işler"]], sokak: ["Arka sokak", "parmaklik", "#fb7185", ["Yasa dışı"]], kahve: ["Kahvehane", "kum", "#fdba74", ["Emeklilik"]],
};
let yerSec = null;
function yerAc(id) { yerSec = id; ses("tik"); sayfaCiz(true); }
GIYSI["Etkinlikler"] = (K) => {
  const B = {}, diger = [];
  for (const P of yrBoller(K, /./)) { const y = Object.keys(YERLER).find((k) => YERLER[k][3].includes(P.b)); if (y) (B[y] = B[y] || []).push(P); else diger.push(P); }
  if (diger.length) { const y = B.mahalle ? "mahalle" : Object.keys(B)[0]; if (!y) return null; B[y].push(...diger); }
  const V = Object.keys(YERLER).filter((k) => B[k]);
  if (V.length < 2) return null;
  const secili = V.includes(yerSec) ? yerSec : V.includes("park") ? "park" : V[0];
  const kat = document.createElement("div");
  kat.innerHTML = `<div class="yr-harita">${haritaCiz(V)}${V.map((k) => { const [x, y] = hrIgne(k), [ad, ik, c] = YERLER[k]; return `<button class="yr-igne${k === secili ? " on" : ""}" style="left:${x}%;top:${y}%;--c:${c}" aria-label="${ad}" aria-pressed="${k === secili}" data-a="${act(() => yerAc(k))}"><i>${yrIk(ik)}</i><span>${ad}</span></button>`; }).join("")}</div>`;
  for (const k of V) {
    const [ad, ik, c] = YERLER[k], d = document.createElement("section");
    d.className = "yr-mekan"; d.style.setProperty("--c", c); if (k !== secili) d.hidden = true;
    d.innerHTML = `<div class="yr-mb"><i>${yrIk(ik)}</i><div><b>${ad}</b><small>${esc(yerAd())} · ${B[k].reduce((t, P) => t + P.L.length, 0)} şey yapabilirsin</small></div></div>`;
    for (const P of B[k]) { if (B[k].length > 1) d.append(P.h3); let n = P.liste.nextElementSibling; d.append(P.liste); while (n && !["H3"].includes(n.tagName) && !n.classList.contains("liste")) { const s = n.nextElementSibling; d.append(n); n = s; } }
    kat.append(d);
  }
  while (K.firstChild) K.firstChild.remove();
  K.append(...kat.childNodes);
  return { cls: "yr-sehir", tabela: [S.gurbet ? yerAd() : S.sehir, "Nereye gidiyorsun?", "konum"] };
};
