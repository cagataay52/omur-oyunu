/* ÖMÜR — hayat simülasyonu: oyun motoru ve arayüz.
   Durum tek bir nesnede (S) tutulur; her yıl yasIlerlet() ile ilerler. Kayıt localStorage'dadır. */

/* ================= Yardımcılar ================= */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sec = (a) => a[Math.floor(Math.random() * a.length)];
const sans = (p) => Math.random() < p;
const kis = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (id) => document.getElementById(id);
function agirlikli(list, w = (x) => x.w) {
  const top = list.reduce((t, x) => t + w(x), 0);
  let r = Math.random() * top;
  for (const x of list) { r -= w(x); if (r <= 0) return x; }
  return list[list.length - 1];
}
const NF = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const NF1 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
/* 2026 fiyatını bugünün fiyatına çevirir, okunaklı biçimde yuvarlar */
function fx(n) {
  const v = n * (S ? S.fiyat : 1);
  if (v < 1000) return Math.round(v / 10) * 10;
  const k = Math.pow(10, Math.floor(Math.log10(v)) - 2);
  return Math.round(v / k) * k;
}
function tl(n) {
  const neg = n < 0, a = Math.abs(n);
  let s;
  if (a >= 1e9) s = NF1.format(a / 1e9) + " milyar";
  else if (a >= 1e6) s = NF1.format(a / 1e6) + " milyon";
  else s = NF.format(Math.round(a));
  return (neg ? "−" : "") + "₺" + s;
}

/* ================= Durum ================= */
let S = null;
const KAYIT = "omur_kayit_v1", MEZAR = "omur_mezar_v1", ROZET = "omur_rozet_v1";
const yukle = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function kaydet() { if (S) yaz(KAYIT, S); }

const TENLER = ["#f6d7bd", "#eec39f", "#e0ab83", "#c98e62", "#a46a43", "#714a2f"];
const SACLAR = ["#1d1510", "#35221a", "#563823", "#80552f", "#b38246", "#d9b36d", "#9e3c1c"];
const GOZLER = ["#3a2a1e", "#5a3d22", "#2f5a3a", "#3c6382", "#6b6b3a"];
const KIYAFET = ["#0e8c87", "#e0364f", "#2f7fd8", "#f0a20b", "#5b6770", "#7a4fc0", "#2c9b5d", "#c2572e"];

function gorunusUret(cins, ebeveyn) {
  const ten = ebeveyn ? kis(ebeveyn.ten + rnd(-1, 1), 0, 5) : agirlikli(TENLER.map((_, i) => ({ i, w: [10, 26, 30, 20, 9, 5][i] }))).i;
  return {
    ten,
    sac: ebeveyn && sans(0.6) ? ebeveyn.sac : agirlikli(SACLAR.map((_, i) => ({ i, w: [34, 30, 18, 8, 4, 3, 3][i] }))).i,
    tip: cins === "E" ? rnd(0, 3) : rnd(0, 3),
    ortu: cins === "K" && sans(0.3),
    goz: agirlikli(GOZLER.map((_, i) => ({ i, w: [45, 30, 10, 10, 5][i] }))).i,
    sakal: cins === "E" && sans(0.45),
    gozluk: sans(0.25),
    renk: rnd(0, KIYAFET.length - 1),
  };
}
function adSec(cins) { return sec(cins === "E" ? ADLAR_E : ADLAR_K); }
const ikiOrt = (a, b) => Math.round((rnd(a, b) + rnd(a, b)) / 2);

function kisiEkle(o) {
  const cins = o.cins || sec(["E", "K"]);
  // aynı ailede aynı ad olmasın
  if (!o.ad && ["kardes", "cocuk"].includes(o.tip)) {
    const dolu = new Set([S.ad, ...S.kisiler.filter((p) => ["anne", "baba", "kardes", "cocuk"].includes(p.tip)).map((p) => p.ad)]);
    const havuz = (cins === "E" ? ADLAR_E : ADLAR_K).filter((a) => !dolu.has(a));
    if (havuz.length) o.ad = sec(havuz);
  }
  const p = Object.assign({
    id: ++S.nid, cins, ad: o.ad || adSec(cins), soyad: o.soyad || (["anne", "baba", "kardes", "cocuk"].includes(o.tip) ? S.soyad : sec(SOYADLAR)),
    yas: 0, yakinlik: rnd(50, 80), canli: true, meslek: "", gorunus: ikiOrt(10, 100), zeka: ikiOrt(10, 100),
  }, o);
  p.cins = cins;
  if (!p.gor && p.tip !== "pet") p.gor = gorunusUret(cins, o.ebeveyn);
  delete p.ebeveyn;
  S.kisiler.push(p);
  return p;
}
const kisi = (id) => S.kisiler.find((p) => p.id === id);
const aile = (tip) => S.kisiler.filter((p) => p.tip === tip);
const canli = (tip) => S.kisiler.filter((p) => p.tip === tip && p.canli);
function yakin(p, d) { if (p) p.yakinlik = kis(p.yakinlik + d); }
function st(k, d) { S.st[k] = kis(Math.round(S.st[k] + d)); }
function para(d) { S.para = Math.round(S.para + d); }
function kayit(m, t = "olay") { S.log.push({ y: S.yas, m, t }); if (S.log.length > 1600) S.log.splice(0, S.log.length - 1600); }
function arkadasEkle() {
  const yas = Math.max(S.yas + rnd(-2, 2), Math.min(S.yas, 3));
  const p = kisiEkle({ tip: "arkadas", yas, yakinlik: rnd(45, 70) });
  return p;
}
function sehirBul(ad) { return SEHIRLER.find((c) => c.ad === ad) || (typeof GURBET !== "undefined" && GURBET.find((c) => c.ad === ad)) || { ad, k: 0.8, e: 0.8 }; }

function yeniHayat(o = {}) {
  const cins = o.cins || sec(["E", "K"]);
  const sinif = agirlikli(AILE_SINIF);
  S = {
    v: 1, nid: 0, ad: o.ad || adSec(cins), soyad: o.soyad || sec(SOYADLAR), cins, dogum: o.dogum || 2026, yas: 0,
    sehir: o.sehir || agirlikli(SEHIRLER).ad, sinif: sinif.id,
    st: { saglik: rnd(72, 100), mutluluk: rnd(65, 100), zeka: ikiOrt(8, 100), gorunus: ikiOrt(8, 100) },
    para: 0, fiyat: o.fiyat || 1, enf: 0, altinR: o.altinR || 1, karma: 0,
    egitim: 0, bolum: null, uniP: 0, okul: null, hazirlik: 0, is: null, gecmis: [], calismaYil: 0, emekli: null,
    askerlik: cins === "E" ? "yok" : "muaf", ehliyet: false, sabika: 0, hapis: null, hastalik: [], kisiler: [], varlik: [], altin: 0,
    log: [], bu: {}, bayrak: {}, evde: true, tercih: cins === "E" ? "K" : "E", olu: false, nesil: o.nesil || 1, torun: 0,
    aileServet: Math.round(rnd(sinif.birikim[0], sinif.birikim[1]) * 1.2),
  };
  S.id = Date.now();
  S.gor = gorunusUret(cins);
  const anneYas = rnd(20, 37), babaYas = anneYas + rnd(-1, 7);
  const anne = kisiEkle({ tip: "anne", cins: "K", yas: anneYas, yakinlik: rnd(65, 95), meslek: sec(EBEVEYN_MESLEK) });
  const baba = kisiEkle({ tip: "baba", cins: "E", yas: babaYas, yakinlik: rnd(55, 95), meslek: sec(EBEVEYN_MESLEK.filter((m) => m !== "ev hanımı")) });
  S.gor.ten = sans(0.5) ? anne.gor.ten : baba.gor.ten;
  const buyuk = anneYas > 24 ? rnd(0, 2) : 0;
  for (let i = 0; i < buyuk; i++) kisiEkle({ tip: "kardes", yas: rnd(2, Math.min(12, anneYas - 19)), yakinlik: rnd(40, 80), ebeveyn: S.gor });
  S.kisiler.filter((p) => p.tip === "kardes").forEach((k) => (k.gor.ten = S.gor.ten));
  kayit(`${S.dogum}`, "baslik");
  const kardesSay = canli("kardes").length;
  kayit(`${S.dogum} yılında ${ek(S.sehir, "de")}, ${sinif.ad} bir ailenin ${kardesSay ? (kardesSay + 1) + ". çocuğu" : "ilk çocuğu"} olarak dünyaya geldin. Adını ${S.ad} koydular.`, "sistem");
  kayit(`Annen ${anne.ad} ${anne.yas} yaşında, ${anne.meslek}. Baban ${baba.ad} ${baba.yas} yaşında, ${baba.meslek}.`, "sistem");
  ozellikKur(S);
  return S;
}
/* Özel adlara kesmeyle ek: ek("Ali","i") Ali'yi · ek("İzmir","de") İzmir'de · ek("Ankara","e") Ankara'ya · ek("Ayşe","in") Ayşe'nin */
function ek(ad, t) {
  const s = ad.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü]/g, "");
  const son = s[s.length - 1] || "e";
  const unluSon = "aeıioöuü".includes(son);
  const u = [...s].reverse().find((c) => "aeıioöuü".includes(c)) || "e";
  const iki = "aıou".includes(u) ? "a" : "e";
  const dort = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" }[u];
  const d = "çfhkpsşt".includes(son) ? "t" : "d";
  const ekler = { i: (unluSon ? "y" : "") + dort, e: (unluSon ? "y" : "") + iki, in: (unluSon ? "n" : "") + dort + "n", de: d + iki, den: d + iki + "n" };
  return ad + "'" + ekler[t];
}

/* yüzde ekleri: yuzdeEk(60) → "60'ı", yuzdeEk(60, "ini") → "60'ını", yuzdeEk(20, "ini") → "20'sini" */
function yuzdeEk(n, t = "i") {
  const b = n % 10, o = Math.floor(n / 10) % 10;
  const [v, unlu] = n && n % 100 === 0 ? ["ü", false] : b ? [["", "i", "i", "ü", "ü", "i", "ı", "i", "i", "u"][b], [2, 6, 7].includes(b)] : [["", "u", "i", "u", "ı", "i", "ı", "i", "i", "ı"][o], [2, 5].includes(o)];
  const iy = (unlu ? "s" : "") + v;
  return n + "'" + (t === "ini" ? iy + "n" + v : iy);
}

/* ================= Hesaplar ================= */
function netServet() {
  return S.para + S.varlik.reduce((t, v) => t + v.deger * S.fiyat, 0) + S.altin * altinFiyat() + (S.mevduat || 0) + (S.fon || 0) - (S.krediler ? krediBorcu() : 0) + borsaDeger();
}
const altinFiyat = () => Math.round(6000 * S.fiyat * S.altinR);
function evSahibi() { return S.varlik.some((v) => v.tip === "ev"); }
function meslekBul(id) { return MESLEKLER.find((m) => m.id === id) || YARIM_ISLER.find((m) => m.id === id); }
function bolumAd(id) { return (BOLUMLER.find((b) => b.id === id) || {}).ad || ""; }
function hastalikAd(id) { return (HASTALIKLAR.find((h) => h.id === id) || {}).ad || id; }
function hastalikEkle(id) {
  if (S.hastalik.some((h) => h.id === id)) return false;
  S.hastalik.push({ id, bilinen: ["grip", "bronsit", "migren", "depresyon", "belfitigi", "katarakt", "diz"].includes(id) || sans(0.5) });
  return true;
}
function medeniHal() {
  if (S.yas < 16) return S.yas < 6 ? "—" : "Öğrenci";
  if (canli("es").length) return "Evli";
  const sv = canli("sevgili")[0];
  if (sv) return sv.nisanli ? "Nişanlı" : "İlişkisi var";
  if (S.kisiler.some((p) => p.tip === "es" && !p.canli)) return "Dul";
  if (S.kisiler.some((p) => p.eskiEs)) return "Boşanmış";
  return "Bekâr";
}
function durumMetni() {
  if (S.olu) return "Vefat etti";
  if (S.hapis) return `Cezaevinde · ${S.hapis.kalan} yıl kaldı`;
  if (S.siyaset && S.siyaset.m >= 1) return makamAd(S.siyaset.m) + (S.is && !S.is.yarim ? ` · ${S.is.unvan}` : "");
  if (S.is && !S.is.yarim) return `${S.is.unvan} · ${S.is.kurum}`;
  const ok = S.okul;
  let s = "";
  if (ok) s = ok.tur === "uni" || ok.tur === "yl" || ok.tur === "dr" ? `${ok.ad} · ${ok.sinif}. sınıf` : ok.tur === "hazirlik" ? "Üniversiteye hazırlanıyor" : ok.tur === "acik" ? "Açık lise öğrencisi" : `${ok.ad} öğrencisi`;
  if (S.is && S.is.yarim) s += (s ? " · " : "") + S.is.unvan;
  if (s) return s;
  const isl = S.yas >= 18 && S.varlik.find((v) => v.tip === "isletme");
  if (isl) return `${isl.ad} · işletme sahibi`;
  if (S.emekli) return "Emekli";
  if (S.yas < 3) return "Bebek";
  if (S.yas < 6) return "Okul öncesi";
  if (S.yas >= 18) return S.egitim >= 3 ? `${EGITIM_AD[S.egitim]} mezunu · iş arıyor` : "İşsiz";
  return "Çocuk";
}

/* ================= Diyaloglar ve sayfa düzeni ================= */
const ACTS = {};
let actN = 0;
function act(fn) { const id = "a" + ++actN; ACTS[id] = fn; return id; }
/* ekranda artık olmayan düğmelerin işlevlerini bırak; yılda bir çağrılır */
function actTemizle() {
  const canliAct = new Set([...document.querySelectorAll("[data-a]")].map((x) => x.dataset.a));
  for (const id of Object.keys(ACTS)) if (!canliAct.has(id)) delete ACTS[id];
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b || b.disabled || b.getAttribute("aria-disabled") === "true") return;
  const f = ACTS[b.dataset.a];
  if (f) f(b, e);
});

/* eski iPhone'lar touch-action'ı dinlemezse çift dokunma yine yakınlaştırmasın */
document.addEventListener("dblclick", (e) => { if (!e.target.closest("input, textarea")) e.preventDefault(); }, { passive: false });

const kuyruk = [];
/* Sonradan yüklenen modüllerin yıl akışına bağlandığı kancalar */
const ONCE_KANCA = [], YIL_KANCA = [], GIDER_KANCA = [], GELIR_KANCA = [], KUR_KANCA = [];
let dlgAcik = null;
/* pencere zaten ekrandaysa arkaya eklenen yenisi onu baştan çizdirmez */
function dlgEkle(d, onde) { onde ? kuyruk.unshift(d) : kuyruk.push(d); if (dlgAcik && kuyruk[0] === dlgAcik && !$("dlg").hidden) return; dlgGoster(); }
function dlgGoster() {
  const el = $("dlg");
  const d = (dlgAcik = kuyruk[0]);
  if (!d) { el.hidden = true; el.innerHTML = ""; if (S && S.olu && !$("olum").dataset.acik && !$("oyun").hidden && !S.olumGoruldu) olumEkrani(); return; }
  const kapat = () => { kuyruk.shift(); dlgGoster(); };
  const sec2 = (x) => () => { kuyruk.shift(); if (x.direkt) x.f(); else if (x.f) yap(x.f, true); dlgGoster(); };
  const tuslar = d.s ? d.s.map((x) => `<button class="btn ${x.ana ? "ana" : ""}" data-a="${act(sec2(x))}" ${x.kapali ? 'aria-disabled="true"' : ""}>${esc(x.a)}${x.d ? `<small>${esc(x.d)}</small>` : ""}</button>`).join("") : `<button class="btn ana" data-a="${act(kapat)}">Tamam</button>`;
  el.innerHTML = `<div class="kart ${d.cls || ""}" role="dialog" aria-modal="true" aria-labelledby="dlg-b">${d.cls ? "" : diyalogSimgesi(d.b, d.m)}
    ${d.b ? `<h2 id="dlg-b">${esc(d.b)}</h2>` : ""}
    ${d.m ? `<p>${esc(d.m)}</p>` : ""}${d.h || ""}
    ${d.ch && d.ch.length ? `<div class="cips">${d.ch.join("")}</div>` : ""}
    <div class="tuslar">${tuslar}</div></div>`;
  el.hidden = false;
  const f = el.querySelector(".btn"); if (f) queueMicrotask(() => { if (f.isConnected && !el.contains(document.activeElement)) f.focus({ preventScroll: true }); });
}
function sor(d) { dlgEkle(d); }

const STATAD = { saglik: "Sağlık", mutluluk: "Mutluluk", zeka: "Zekâ", gorunus: "Görünüş" };
function anlik() { return { ...S.st, para: S.para }; }
function farklar(o) {
  const c = [];
  for (const k of Object.keys(STATAD)) { const d = S.st[k] - o[k]; if (d) c.push(`<span class="cip ${k} ${d > 0 ? "art" : "eks"}">${STATAD[k]} ${d > 0 ? "+" : "−"}${Math.abs(d)}</span>`); }
  const dp = S.para - o.para;
  if (dp) c.push(`<span class="cip para ${dp > 0 ? "art" : "eks"}">${dp > 0 ? "+" : ""}${tl(dp)}</span>`);
  return c;
}
/* Bir eylemi çalıştırır, sonucu günlüğe yazar ve değişimleri gösterir */
function yap(fn, diyalogdan) {
  if (S.olu) return;
  const o = anlik();
  const r = fn();
  if (r) {
    const m = typeof r === "string" ? r : r.m;
    kayit(m, (r && r.t) || "olay");
    dlgEkle({ b: r.b, m, ch: farklar(o) }, true);
    ses(r.t === "iyi" ? "iyi" : r.t === "kotu" ? "kotu" : "tik");
  }
  olumKontrol();
  rozetKontrol();
  hedefKontrol();
  kaydet();
  ciz();
  sayfaYenile();
  if (diyalogdan && !r) dlgGoster();
}

/* ---- Alt sayfa (sheet) yığını ---- */
const yigin = [];
function sayfaAc(fn, yeni) { if (yeni) yigin.length = 0; yigin.push(fn); sayfaCiz(); }
function sayfaGeri() { yigin.pop(); yigin.length ? sayfaCiz() : sayfaKapat(); }
function sayfaKapat() { yigin.length = 0; const el = $("sheet"); el.hidden = true; el.innerHTML = ""; document.querySelector(".nav .on")?.classList.remove("on"); }
function sayfaYenile() { if (yigin.length && !$("sheet").hidden) sayfaCiz(true); }
function sayfaCiz(koru) {
  const el = $("sheet");
  const fn = yigin[yigin.length - 1];
  if (!fn) return sayfaKapat();
  const v = typeof giydir === "function" ? giydir(fn()) : fn();
  const eski = el.querySelector(".gov");
  const y = koru && eski ? eski.scrollTop : 0;
  el.innerHTML = `<div class="perde" data-a="${act(sayfaKapat)}"></div>
    <section class="panel ${v.cls || ""}" role="dialog" aria-modal="true" aria-labelledby="sh-b">
      <header>${yigin.length > 1 ? `<button class="ikon" aria-label="Geri" data-a="${act(sayfaGeri)}">${IK.geri}</button>` : '<span class="bos"></span>'}
      ${v.tabela ? `<div class="yr-tabela"><i>${yrIk(v.tabela[2])}</i><h2 id="sh-b">${esc(v.tabela[0])}</h2><small>${esc(v.tabela[1])}</small></div>` : `<h2 id="sh-b">${esc(v.b)}</h2>`}<button class="ikon" aria-label="Kapat" data-a="${act(sayfaKapat)}">${IK.kapat}</button></header>
      <div class="gov">${v.h}</div></section>`;
  el.hidden = false;
  if (y) el.querySelector(".gov").scrollTop = y; // yeni sayfa zaten en üstte; boşuna ölçü aldırma
  if (v.bagla) v.bagla(el);
}
/* liste satırı: a başlık, d açıklama, r sağ değer, f eylem, kapali neden */
function satir(o) {
  const dis = o.kapali ? `aria-disabled="true"` : "";
  return `<button class="satir ${o.cls || ""}" data-a="${act(o.f || (() => {}))}" ${dis}>
    ${o.sol || (o.ik === false || typeof satirSimgesi !== "function" ? "" : satirSimgesi(o.a))}<span class="st-m"><b>${esc(o.a)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ""}${o.kapali && o.kapali !== true ? `<small class="neden">${esc(o.kapali)}</small>` : ""}${o.ek || ""}</span>
    ${o.r ? `<span class="st-r">${esc(o.r)}</span>` : ""}${o.ok === false ? "" : `<i class="ok">${IK.ileri}</i>`}</button>`;
}
const bolum = (b, ic) => (ic ? `<h3>${esc(b)}</h3><div class="liste">${ic}</div>` : "");
const bar = (v, cls) => `<span class="bar ${cls || ""}"><i style="width:${kis(v)}%"></i></span>`;

/* ================= Yıl akışı ================= */
function yasIlerlet() {
  if (S.olu || kuyruk.length) return;
  sayfaKapat();
  actTemizle();
  S.yas++;
  const yil = S.dogum + S.yas;
  kayit(`${yil}`, "baslik");
  ekonomiDunyasi();
  ONCE_KANCA.forEach((fn) => fn());
  iliskilerYili();
  if (S.hapis) hapisYili(); else { egitimYili(); askerlikYili(); }
  isYili();
  yasamYili();
  ekonomiYili();
  saglikYili();
  S.bu = {};
  if (!S.hapis) olaylariSec();
  olumKontrol(true);
  rozetKontrol();
  hedefKontrol();
  if (!S.olu) ses("yas");
  tarihceKaydet();
  kaydet();
  ciz(true);
  yasGecisi();
  dlgGoster();
}

function ekonomiDunyasi() {
  // enflasyon yok: fiyatlar sabit kalır, yalnızca altın fiyatı dalgalanır
  S.enf = 0;
  S.altinR *= 1 + rnd(-9, 13) / 100;
  S.altinR = kis(S.altinR, 0.5, 4);
}

function iliskilerYili() {
  for (const p of S.kisiler) {
    if (!p.canli) continue;
    p.yas++;
    const sure = p.tip === "pet" ? 0 : ["anne", "baba", "cocuk"].includes(p.tip) ? rnd(0, 2) : rnd(1, 4);
    if (["eski"].includes(p.tip)) continue;
    p.yakinlik = kis(p.yakinlik - sure);
    // ölüm
    let pOl = 0;
    if (p.tip === "pet") pOl = typeof petOlum === "function" ? petOlum(p) : p.yas > 9 ? (p.yas - 9) * 0.07 : 0.01;
    else if (p.yas >= 55) pOl = 0.004 + Math.pow((p.yas - 55) / 40, 3) * 0.45;
    else pOl = 0.0015;
    if (sans(pOl)) { kisiOldu(p); continue; }
    if (p.tip === "cocuk") cocukBuyut(p);
    if (p.tip === "kardes" && p.yas === 23 && !p.meslek) p.meslek = sec(EBEVEYN_MESLEK.filter((m) => m !== "emekli"));
    if (p.tip === "arkadas" && p.yakinlik < 8) { p.tip = "eskiark"; p.canli = false; p.kayip = true; kayit(`${p.ad} ile aranız soğudu, artık görüşmüyorsunuz.`, "kotu"); }
    if (p.tip === "sevgili" && p.yakinlik < 12 && sans(0.6)) { ayril(p); kayit(`${p.ad} seni terk etti.`, "kotu"); st("mutluluk", -10); }
    if (p.tip === "es" && p.yakinlik < 10 && sans(0.4)) { bosan(p, true); }
  }
}
function kisiOldu(p, sebep) {
  p.canli = false;
  p.olumYas = p.yas;
  const etik = iliskiAd(p);
  if (p.tip === "pet") { kayit(`${etik} ${p.ad} öldü. Onu bahçeye gömdünüz.`, "kotu"); st("mutluluk", -8); return; }
  kayit(`${etik} ${p.ad} ${p.yas} yaşında ${sebep || sec(["kalp krizinden", "uykusunda", "kısa bir hastalığın ardından", "uzun bir hastalığın ardından", "bir trafik kazasında"])} hayatını kaybetti.`, "kotu");
  st("mutluluk", ["anne", "baba", "es", "cocuk"].includes(p.tip) ? -rnd(14, 22) : -rnd(4, 9));
  if ((p.tip === "anne" || p.tip === "baba") && !canli("anne").length && !canli("baba").length) {
    if (typeof mirasAc === "function") mirasAc(p);
    else if (S.aileServet > 0) {
    const pay = Math.round((S.aileServet * S.fiyat) / (canli("kardes").length + 1));
    S.aileServet = 0;
    para(pay);
    kayit(`Anne babandan sana ${tl(pay)} miras kaldı.`, "para");
    }
  }
  if (p.tip === "es") { p.tip = "es"; }
}
/* cocukBuyut: cocuk.js */

function hapisYili() {
  const h = S.hapis;
  h.kalan--;
  st("mutluluk", -rnd(3, 8));
  if (h.kalan > 0 && !S.bu.kavga && sans(0.12)) { h.kalan = 0; kayit("İyi halden cezan erken bitti.", "iyi"); }
  if (h.kalan <= 0) { S.hapis = null; kayit("Cezaevinden tahliye oldun. Kapıda kimse yoktu, otobüsle eve döndün.", "iyi"); st("mutluluk", 12); }
  else kayit(`Cezaevinde bir yıl daha geçti. ${h.kalan} yılın kaldı.`);
}
function hapse(yil, suc) {
  S.hapis = { kalan: yil, suc };
  S.sabika++;
  if (S.is) { kayit(`${S.is.unvan} işinden çıkarıldın.`, "kotu"); isBirak(); }
  if (S.okul) { kayit(`${S.okul.ad} kaydın silindi.`, "kotu"); S.okul = null; }
  const sv = canli("sevgili")[0];
  if (sv && sans(0.6)) { ayril(sv); kayit(`${sv.ad} seni bekleyemeyeceğini söyledi.`, "kotu"); }
  st("mutluluk", -15);
}

/* ---------- Eğitim ---------- */
function okulAdi(t) { return `${sec(["Atatürk", "Cumhuriyet", "Gazi", "Fatih", "Mimar Sinan", "Yunus Emre", "Namık Kemal", "Barbaros", "Mehmet Akif", "Piri Reis", "Sakarya", "İstiklal"])} ${t}`; }
function notGuncelle() {
  const o = S.okul;
  if (!o || o.notu == null) return;
  const hedef = S.st.zeka * 0.65 + 18 + Math.min(o._ders || 0, 3) * 7 - (S.bu.as || 0) * 9 + (S.st.mutluluk < 25 ? -8 : 0);
  o.notu = kis(Math.round(o.notu * 0.45 + hedef * 0.55 + rnd(-6, 6)));
}
function egitimYili() {
  const o = S.okul;
  if (o) {
    if (o.tur !== "uni" && o.tur !== "yl" && o.tur !== "dr") notGuncelle();
    S.hazirlik += Math.min(o._ders || 0, 3) + (o._dershane ? 3 : 0);
    o._ders = 0; o._dershane = 0;
    if (o.tur === "lise") { S.bayrak.liseTur = o.lise; S.bayrak.liseNot = o.notu; }
    if (o.tur === "lgs") { lgsSecim(S.bayrak.lgs || 300); return; }
  }
  if (S.yas < 6) return;
  if (S.yas === 6 && !o && S.egitim === 0) {
    S.okul = { tur: "ilk", ad: okulAdi("İlkokulu"), notu: kis(S.st.zeka * 0.7 + rnd(5, 25)), sinif: 1 };
    kayit(`İlkokula başladın: ${S.okul.ad}. Önlüğün biraz büyük geldi.`, "sistem");
    if (sans(0.8)) arkadasEkle();
    return;
  }
  if (!o) return;
  o.sinif = (o.sinif || 0) + 1;
  if (o.tur === "ilk" && S.yas >= 10) {
    S.egitim = 1;
    S.okul = { tur: "orta", ad: okulAdi("Ortaokulu"), notu: o.notu, sinif: 5 };
    kayit(`İlkokulu bitirdin. Yeni okulun: ${S.okul.ad}.`, "sistem");
    return;
  }
  if (o.tur === "orta" && S.yas >= 14) { S.egitim = 2; lgs(); return; }
  if (o.tur === "lise" && S.yas >= 18) {
    if (o.notu < 25 && sans(0.4)) { kayit("Devamsızlık ve zayıflar yüzünden sınıfta kaldın. Bir yıl daha lisedesin.", "kotu"); st("mutluluk", -8); return; }
    S.egitim = 3;
    kayit(`Liseden mezun oldun (${o.ad}).`, "iyi");
    S.okul = null;
    yks();
    return;
  }
  if (o.tur === "acik") { o.kalan--; if (o.kalan <= 0) { S.egitim = 3; S.okul = null; kayit("Açık liseden mezun oldun. Artık lise diplomaların var.", "iyi"); st("mutluluk", 6); } return; }
  if (o.tur === "hazirlik") { S.okul = null; kayit("Bir yıl boyunca YKS'ye hazırlandın."); yks(true); return; }
  if (o.tur === "uni" || o.tur === "yl" || o.tur === "dr") {
    notGuncelle();
    if (o.tur === "uni" && o.notu < 30 && sans(0.45)) { o.kalan++; kayit("Birkaç dersten kaldın; okulun bir yıl uzadı.", "kotu"); st("mutluluk", -5); }
    o.kalan--;
    if (o.kalan <= 0) mezuniyet();
    return;
  }
}
function lgs() {
  const puan = Math.round(kis(140 + S.st.zeka * 2.5 + S.okul.notu * 0.7 + S.hazirlik * 4 + rnd(-35, 35), 100, 500));
  S.bayrak.lgs = puan;
  kayit(`LGS'ye girdin ve ${NF1.format(puan)} puan aldın.`, puan > 400 ? "iyi" : "olay");
  S.okul = { tur: "lgs", ad: "LGS", notu: S.okul.notu };
  lgsSecim(puan);
}
function lgsSecim(puan) {
  const sec2 = LISELER.filter((l) => l.taban <= puan);
  sor({
    b: "Lise tercihi", m: `LGS puanın ${NF1.format(puan)}. Hangi liseye gitmek istiyorsun?`,
    s: sec2.map((l) => ({ a: l.ad, d: l.taban ? `Taban puanı ${l.taban}` : "Adrese dayalı yerleştirme", ana: l === sec2[0], f: () => {
      if (!S.okul || S.okul.tur !== "lgs") return null;
      S.okul = { tur: "lise", lise: l.id, ad: l.id === "mahalle" ? okulAdi("Anadolu Lisesi") : `${S.sehir} ${l.ad}`, notu: S.okul.notu || 50, sinif: 9 };
      S.bayrak.liseTur = l.id;
      if (l.id === "fen") rozetVer("fen");
      if (sans(0.7)) arkadasEkle();
      return `Yeni okulun: ${S.okul.ad}.`;
    } })),
  });
}
function yksPuan(tekrar) {
  const l = LISELER.find((x) => x.id === (S.bayrak.liseTur || "mahalle")) || { yks: 0 };
  return Math.round(kis(110 + S.st.zeka * 3 + (S.bayrak.liseNot || 50) * 0.8 + l.yks + S.hazirlik * 2.6 + (tekrar ? 25 : 0) + rnd(-40, 40), 100, 560));
}
function yks(tekrar) {
  const puan = yksPuan(tekrar);
  S.bayrak.yks = puan;
  if (puan >= 540) rozetVer("derece");
  kayit(`YKS'ye girdin ve ${NF1.format(puan)} puan aldın.`, puan > 450 ? "iyi" : "olay");
  sor(tercihDiyalogu(puan));
}
/* Üniversite tercihi: önce üniversite seçilir, sonra o üniversitenin bölümleri puanla karşılaştırılarak listelenir. */
const uniKisa = (ad) => ad.replace(" Üniversitesi", "");
function tercihDiyalogu(puan, ui = null, hepsi = false) {
  const yeten = (u) => BOLUMLER.filter((b) => b.taban + u.t <= puan).length;
  const herhangi = UNILER.some((u) => yeten(u));
  const yenile = (d) => { kuyruk[0] = d; dlgGoster(); const l = $("dlg").querySelector(".tercih-liste"); if (l) l.scrollTop = 0; };
  const s = [
    { a: "Bir yıl daha hazırlan", d: "Mezuna kal, gelecek yıl yeniden gir", f: () => { S.okul = { tur: "hazirlik", ad: "Hazırlık" }; return "Mezuna kalmaya karar verdin. Bu yıl dershane ve deneme sınavlarıyla geçecek."; } },
    { a: "Üniversiteye gitme", f: () => "Üniversiteye gitmemeye karar verdin. Artık iş hayatı seni bekliyor." },
  ];
  const yildiz = (p) => `<span class="t-prestij" title="Prestij">${"★".repeat(p)}${"☆".repeat(3 - p)}</span>`;
  const puanKart = `<div class="t-puan"><span>YKS puanın</span><b>${NF1.format(puan)}</b><small>${herhangi ? `${UNILER.filter((u) => yeten(u)).length} üniversitede en az bir bölüme yetiyor` : "Hiçbir programa yetmedi"}</small></div>`;
  let h;
  if (ui == null) {
    const liste = UNILER.map((u, i) => ({ u, i, n: yeten(u) })).filter((x) => hepsi || x.n || !herhangi).sort((a, b) => (b.n > 0) - (a.n > 0) || b.u.t - a.u.t);
    const sekme = (ad, v) => `<button class="t-sekme ${hepsi === v ? "secili" : ""}" data-a="${act(() => yenile(tercihDiyalogu(puan, null, v)))}">${ad}</button>`;
    h = puanKart + `<div class="t-sekmeler">${sekme("Puanımın yettikleri", false)}${sekme("Tüm üniversiteler", true)}</div>` +
      `<div class="tercih-liste t-uniler">${liste.map(({ u, i, n }) => `<button class="t-uni ${n ? "" : "yok"}" data-a="${act(() => yenile(tercihDiyalogu(puan, i, hepsi)))}"><b>${esc(uniKisa(u.ad))}</b>${yildiz(u.p)}<small class="${n ? "var" : ""}">${n ? `${n} bölüm yetiyor` : "Puanın yetmiyor"}</small></button>`).join("")}</div>`;
    return { b: "Üniversite tercihi", cls: "unitercih", h, s };
  }
  const u = UNILER[ui];
  const satirB = (b) => {
    const taban = b.taban + u.t, fark = puan - taban;
    const dur = fark >= 20 ? ["rahat", "Rahat girersin"] : fark >= 0 ? ["sinir", "Sınırda, girersin"] : fark >= -25 ? ["yakin", `${Math.round(-fark)} puan eksik`] : ["uzak", `${Math.round(-fark)} puan eksik`];
    const ok = fark >= 0;
    return `<button class="t-bolum ${dur[0]}" ${ok ? `data-a="${act(() => { kuyruk.shift(); yap(() => uniyeBasla(u, b), true); dlgGoster(); })}"` : 'aria-disabled="true"'}><span class="t-b-ad"><b>${esc(b.ad.replace(" (ön lisans)", ""))}</b><small>${b.onlisans ? "Ön lisans · " : ""}${b.sure} yıl · taban ${taban}</small></span><span class="t-durum">${dur[1]}</span></button>`;
  };
  const sirali = [...BOLUMLER].sort((a, b) => b.taban - a.taban);
  const yeterli = sirali.filter((b) => b.taban + u.t <= puan), eksik = sirali.filter((b) => b.taban + u.t > puan).reverse();
  h = `<div class="t-ust"><button class="t-geri" data-a="${act(() => yenile(tercihDiyalogu(puan, null, hepsi)))}">‹ Üniversiteler</button><span>Puanın <b>${NF1.format(puan)}</b></span></div>` +
    `<div class="t-uni-bas"><b>${esc(u.ad)}</b>${yildiz(u.p)}</div>` +
    `<div class="tercih-liste t-bolumler">${yeterli.length ? `<h4>Puanının yettiği bölümler · ${yeterli.length}</h4>${yeterli.map(satirB).join("")}` : `<p class="t-bos">Bu üniversitede puanının yettiği bölüm yok.</p>`}${eksik.length ? `<h4>Puanının yetmediği bölümler · ${eksik.length}</h4>${eksik.map(satirB).join("")}` : ""}</div>`;
  return { b: "Bölüm seç", cls: "unitercih yenile", h, s };
}
function uniyeBasla(u, b) {
  if (S.is && !S.is.yarim) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); }
  S.okul = { tur: "uni", ad: u.ad, bolum: b.id, p: u.p, kalan: b.sure, sinif: 1, notu: kis(S.st.zeka * 0.6 + rnd(10, 30)) };
  S.evde = false;
  if (sans(0.7)) arkadasEkle();
  st("mutluluk", 8);
  return `${u.ad} ${b.ad} bölümüne yerleştin! Yurda taşındın.`;
}
function mezuniyet() {
  const o = S.okul;
  if (o.tur === "uni") {
    const b = BOLUMLER.find((x) => x.id === o.bolum);
    S.egitim = Math.max(S.egitim, b.onlisans ? 4 : 5);
    S.bolum = o.bolum; S.uniP = o.p;
    kayit(`${o.ad} ${b.ad} bölümünden ${o.notu >= 80 ? "yüksek onurla " : ""}mezun oldun. Kepler havaya!`, "iyi");
  } else if (o.tur === "yl") { S.egitim = 6; kayit("Yüksek lisansını tamamladın. Tezin kabul edildi.", "iyi"); }
  else { S.egitim = 7; kayit("Doktoranı tamamladın. Artık adının önünde \"Dr.\" var.", "iyi"); }
  st("mutluluk", 10);
  S.okul = null;
  if (!evSahibi() && (canli("anne").length || canli("baba").length) && !canli("es").length && !S.evde) { S.evde = true; kayit("Mezuniyetten sonra ailenin yanına döndün."); }
}
function askerlikYili() {
  if (S.cins !== "E" || S.askerlik !== "yok" || S.asker || S.yas < 20) return;
  if (S.okul && S.okul.tur !== "hazirlik") return; // öğrenciler tecilli
  const bedel = fx(GIDER.bedelli);
  const s = [
    { a: "Askere git", d: S.egitim >= 5 ? "12 ay asteğmen olarak" : "6 ay er olarak", ana: true, direkt: true, f: () => { askereBasla(S.egitim >= 5 ? "yedek" : "er"); kaydet(); ciz(); sayfaAc(askerSayfasi, true); } },
    { a: `Bedelli askerlik`, d: `${tl(bedel)} öde`, kapali: S.para < bedel, f: () => { if (S.para < bedel) return "Bedelli için paran yetmiyor."; para(-bedel); S.askerlik = "bedelli"; return `${tl(bedel)} ödeyip bedelli askerlikten yararlandın. 21 günlük temel eğitimi tamamladın.`; } },
  ];
  if (S.yas < 29) s.push({ a: "Bir yıl ertele", f: () => (st("mutluluk", 1), "Askerliği bir yıl erteledin.") });
  sor({ b: "Askerlik çağrısı", m: "Askerlik şubesinden yazı geldi: yükümlülüğünü yerine getirme zamanı.", s });
}

/* ---------- İş ---------- */
function isBirak() { if (S.is) S.gecmis.push({ ad: S.is.unvan, kurum: S.is.kurum, yil: S.is.yil }); S.is = null; }
function isYili() {
  const i = S.is;
  if (!i) return;
  const m = meslekBul(i.id);
  i.yil++;
  if (!i.yarim) S.calismaYil++;
  i.perf = kis(i.perf + rnd(-7, 6) + (S.st.mutluluk < 30 ? -5 : 0) + (S.st.saglik < 30 ? -5 : 0));
  i.maas *= 1 + rnd(-2, 5) / 100;
  if (i.yarim) return;
  if (i.id === "futbolcu" && S.yas >= 34) { kayit("Futbolu bıraktın. Jübilende tribünler adını haykırdı.", "iyi"); isBirak(); return; }
  if (i.perf >= (kisilikVar("hirsli") ? 60 : 72) && i.yil - (i.terfiYil || 0) >= 2 && i.sv < m.un.length - 1 && sans(0.5)) terfi(m);
  else if (i.perf < 18 && sans(0.55)) { kayit(`Performansın düşük olduğu için işten çıkarıldın (${i.kurum}).`, "kotu"); st("mutluluk", -12); isBirak(); }
}
function terfi(m) {
  const i = S.is;
  i.sv++; i.terfiYil = i.yil;
  i.maas *= m.carpan || 1.35;
  i.unvan = m.un[i.sv];
  i.perf = kis(i.perf - 15);
  kayit(`Terfi ettin! Yeni unvanın: ${i.unvan}.`, "iyi");
  st("mutluluk", 8);
  if (m.id === "doktor" && i.unvan === "Profesör") rozetVer("hekim");
  if (m.id === "hakim" && i.unvan === "Yargıtay üyesi") rozetVer("yargic");
  if (m.id === "futbolcu" && i.unvan === "Milli oyuncu") rozetVer("milli");
  if ((m.id === "oyuncu" || m.id === "icerik") && i.sv === m.un.length - 1) rozetVer("yildiz");
  if (m.hobi && i.sv === m.un.length - 1) rozetVer("sanatci");
}
function uygunluk(m) {
  if (S.hapis) return "Cezaevindesin";
  if (S.is && S.is.id === m.id) return "Zaten bu işte çalışıyorsun";
  const yasMin = m.yasMin || (m.id === "futbolcu" ? 15 : m.id === "oyuncu" ? 16 : 18);
  if (S.yas < yasMin) return `En az ${yasMin} yaşında olmalısın`;
  if (m.yasMax && S.yas > m.yasMax) return `Bu iş için yaşın geçti (en çok ${m.yasMax})`;
  if (S.okul && ["ilk", "orta", "lise", "uni", "yl", "dr"].includes(S.okul.tur) && !m.carpan) return "Okulun bitmeden tam zamanlı çalışamazsın";
  if (S.egitim < m.eg) return `${EGITIM_AD[m.eg]} mezunu olmalısın`;
  if (m.bolum && !m.bolum.includes(S.bolum)) return `${m.bolum.map(bolumAd).join(" ya da ")} diploması gerekir`;
  if (m.zeka && S.st.zeka < m.zeka) return "Zekâ puanın yetersiz";
  if (m.gorunus && S.st.gorunus < m.gorunus) return "Görünüş puanın yetersiz";
  if (m.saglik && S.st.saglik < m.saglik) return "Sağlık puanın yetersiz";
  if (m.ehliyet && !S.ehliyet) return "Ehliyet gerekir";
  if (m.askerlik && S.askerlik === "yok") return "Askerliğini yapmış olmalısın";
  if (m.sabikasiz && S.sabika) return "Sabıka kaydın var";
  if (m.id === "akademisyen" && S.egitim < 6) return "Yüksek lisans gerekir";
  if (S.gurbet && (m.kpss || m.kurum?.some((k) => /Başkanlığı|Emniyet|Bakanlığı|Belediye|Devlet/.test(k)))) return "Yurt dışında bu işe giremezsin";
  if (m.hobi && (S.hobi[m.hobi[0]] || 0) < m.hobi[1]) return `${YETENEKLER.find((y) => y.id === m.hobi[0]).ad[0].toLocaleUpperCase("tr") + YETENEKLER.find((y) => y.id === m.hobi[0]).ad.slice(1)} seviyen yetersiz (${HOBI_SEVIYE(m.hobi[1])} gerekir)`;
  return null;
}
function basvur(m) {
  const k = "b-" + m.id;
  if (S.bu[k]) return `${m.ad} başvurun bu yıl zaten değerlendirildi. Gelecek yıl yeniden dene.`;
  S.bu[k] = 1;
  let p = 0.55 + (S.st.zeka - 50) / 220 + (S.st.gorunus - 50) / 450 + (S.uniP || 0) * 0.07 + (S.bayrak.dil ? 0.05 : 0) - (S.sabika ? 0.2 : 0) + (S.bayrak.kurs === m.id ? 0.3 : 0);
  if (m.kpss) p = 0.25 + (S.st.zeka - 50) / 90 + (S.bu.kpssDers ? 0.15 : 0);
  if (m.id === "hakim") p -= 0.15;
  if (m.id === "futbolcu") p = 0.08 + (S.bayrak.yetenek ? 0.45 : 0) + (S.st.saglik - 75) / 90;
  if (m.id === "oyuncu") p = 0.15 + (S.st.gorunus - 65) / 70;
  if (m.id === "icerik") p = 0.9;
  if (m.hobi) p = 0.3 + ((S.hobi[m.hobi[0]] || 0) - m.hobi[1]) / 60 + (S.yetenek && S.yetenek.id === m.hobi[0] ? 0.2 : 0);
  const stl = !m.kpss && typeof stilEt === "function" ? stilEt("is") : 0; // görüşmeye ne giydiğin
  p = kis(p + stl * 0.025, 0.04, 0.92);
  if (!sans(p)) { st("mutluluk", -3); return stl <= -2 ? `${m.ad} görüşmesinde müdürün gözü üstündeki kıyafete takıldı. Başvurun olumsuz sonuçlandı.` : m.kpss ? `${m.ad} kadrosu için KPSS puanın yetmedi.` : `${m.ad} başvurun olumsuz sonuçlandı. \"Sizi arayacağız\" dediler, aramadılar.`; }
  if (S.is) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); }
  S.is = { id: m.id, unvan: m.un ? m.un[0] : m.ad, kurum: m.kurum ? sec(m.kurum) : sec(["Köşe Kafe", "Semt Market", "Özel ders"]), sv: 0, maas: m.maas, perf: 50, yil: 0, yarim: !m.un };
  if (S.gurbet && !S.is.yarim) { S.is.maas *= S.gurbet.gelirX; S.is.kurum = `${S.is.kurum} ${S.gurbet.ad}`; }
  st("mutluluk", 7);
  return { m: `İşe alındın! Yeni işin: ${S.is.unvan}, ${S.is.kurum}. Aylık maaşın ${tl(S.is.maas * S.fiyat)}.${stl >= 2 ? " Özenli kıyafetin ilk dakikada iyi izlenim bıraktı." : ""}`, t: "iyi" };
}

/* ---------- Para ---------- */
function ekonomiYili() {
  const f = S.fiyat;
  let gelir = 0, gider = 0;
  const notlar = [];
  if (S.is) gelir += S.is.maas * 12 * f;
  if (S.emekli) gelir += S.emekli.maas * 12 * f;
  const es = canli("es")[0];
  if (es && es.maas) gelir += es.maas * 12 * f;
  if (S.okul && S.okul.tur === "uni" && S.sinif !== "varlikli") { gelir += GIDER.kyk * 12 * f; }
  // varlıklar
  const evler = S.varlik.filter((v) => v.tip === "ev");
  evler.forEach((v, i) => { v.deger *= 1 + rnd(-4, 9) / 100; gelir += kiraGeliri(v, i) * f; });
  S.varlik.filter((v) => v.tip === "araba").forEach((v) => { v.deger *= 0.9; gider += GIDER.araba * 12 * f; });
  if (typeof isletmeYili === "function") { const r = isletmeYili(f); gelir += r.gelir; gider += r.gider; notlar.push(...r.notlar); }
  S.varlik = S.varlik.filter((v) => !v.sil);
  // giderler
  if (S.yas >= 18 && !S.hapis) {
    const ebeveyn = canli("anne").length + canli("baba").length > 0;
    const ogrenci = S.okul && ["uni", "hazirlik", "acik"].includes(S.okul.tur);
    let yasam = GIDER.yasam * 12 * f * (es ? 1.6 : 1);
    if (S.evde && ebeveyn) yasam *= S.yas <= 24 || ogrenci ? 0 : 0.35;
    else if (ogrenci) yasam *= ebeveyn ? 0.2 : 0.55;
    gider += yasam * (S.gurbet ? S.gurbet.giderX : 1) * (kisilikVar("tutumlu") ? 0.88 : kisilikVar("savurgan") ? 1.12 : 1);
    if (!S.evde && !evSahibi() && !ogrenci) gider += kiraTutar() * 12 * f;
  }
  gider += canli("cocuk").filter((c) => c.yas < 18).length * GIDER.cocuk * 12 * f;
  if (S.bayrak.sigara) gider += 1500 * 12 * f;
  if (S.beden && S.beden.spor) gider += 15000 * f;
  if (typeof cocukGider === "function") gider += cocukGider() * f;
  if (typeof ruhGider === "function") gider += ruhGider() * f;
  GIDER_KANCA.forEach((fn) => { gider += (fn() || 0) * f; });
  GELIR_KANCA.forEach((fn) => { const r = fn(f); if (r) { gelir += r.n || 0; if (r.not) notlar.push(r.not); } });
  if (S.beden && S.beden.alkol >= 25) gider += (S.beden.alkol >= 50 ? 3000 : 1200) * 12 * f;
  // aile desteği
  if (S.yas >= 12 && S.yas < 18 && S.evde) {
    const destek = AILE_SINIF.find((x) => x.id === S.sinif).destek;
    gelir += 2500 * 12 * f * destek * 0.25;
  }
  const bk = bankaYili();
  gider += bk.gider;
  const net = gelir - gider;
  para(net);
  bankadanKarsila();
  if (gelir || gider) kayit(`Bu yıl ${tl(gelir)} gelir, ${tl(gider)} gider; ${net >= 0 ? "kenara " + tl(net) + " kaldı" : tl(-net) + " açık verdin"}.`, "para");
  notlar.forEach((n) => kayit(n, "para"));
  if (S.para < 0) {
    S.para = Math.round(S.para * (typeof borcFaizi === "function" ? borcFaizi() : 1.08));
    st("mutluluk", -6);
    kayit(`Borcun faiziyle birlikte ${tl(-S.para)} oldu. Kredi kartı ekstreleri uykunu kaçırıyor.`, "kotu");
    // icra: varlıklar borca karşılık satılır
    while (S.para < 0 && S.varlik.length) {
      const v = S.varlik.sort((a, b) => a.deger - b.deger).shift();
      para(Math.round(v.deger * S.fiyat * 0.75));
      kayit(`İcra dairesi ${v.ad} için haciz koydu; varlık borcuna karşılık satıldı.`, "kotu");
    }
    if (S.para < 0 && S.altin) { para(S.altin * altinFiyat()); S.altin = 0; kayit("Altınlarını bozdurup borcunun bir kısmını kapattın.", "kotu"); }
    if (S.para < 0 && !S.evde && !evSahibi() && !S.is && (canli("anne").length || canli("baba").length) && !canli("es").length) { S.evde = true; kayit("Kirayı ödeyemez olunca ailenin yanına döndün.", "kotu"); }
  }
  if (netServet() / S.fiyat >= 10e6) rozetVer("milyoner");
}

/* ---------- Sağlık ---------- */
function saglikYili() {
  const y = S.yas;
  // beden kendini onarır ama yaşla birlikte tavan düşer
  const tavan = 100 - Math.max(0, y - 30) * 1.05;
  st("saglik", (tavan - S.st.saglik) * 0.15 + rnd(-1, 1));
  if (y < 18) { st("zeka", rnd(-1, 2)); st("gorunus", rnd(-2, 2)); }
  if (y > 35) st("gorunus", -rnd(0, y > 60 ? 2 : 1));
  if (S.bayrak.sigara) st("saglik", -rnd(1, 2));
  st("mutluluk", (55 - S.st.mutluluk) * 0.08 + rnd(-3, 3));
  for (const h of S.hastalik.slice()) {
    const d = HASTALIKLAR.find((x) => x.id === h.id);
    st("saglik", -d.d); st("mutluluk", -d.m);
    const gecme = { grip: 0.8, bronsit: 0.7, migren: 0.2, depresyon: 0.22, belfitigi: 0.12 }[h.id] || 0;
    if (sans(gecme)) { S.hastalik = S.hastalik.filter((x) => x !== h); if (h.bilinen) kayit(`${d.ad} kendiliğinden geçti.`, "iyi"); }
  }
  const p = 0.08 + Math.max(0, y - 40) * 0.004 + (S.bayrak.sigara ? 0.05 : 0) + (S.st.saglik < 40 ? 0.06 : 0);
  if (sans(p)) {
    const uy = HASTALIKLAR.filter((h) => h.yas <= y && !S.hastalik.some((x) => x.id === h.id));
    const h = uy.length && agirlikli(uy, (h) => (h.id === "grip" ? 5 : h.id === "bronsit" ? 3 : h.id === "kanser" ? 0.25 + (y > 55 ? 0.4 : 0) + (S.bayrak.sigara ? 0.6 : 0) : h.id === "kalp" ? 0.6 + (S.bayrak.sigara ? 0.6 : 0) : h.id === "depresyon" ? (S.st.mutluluk < 35 ? 3 : 0.7) : h.w || 1));
    if (h && hastalikEkle(h.id)) {
      const kayitli = S.hastalik.find((x) => x.id === h.id);
      kayit(kayitli.bilinen ? `${h.ad} teşhisi kondu.` : "Son zamanlarda kendini halsiz hissediyorsun.", "kotu");
    }
  }
}

/* ---------- Ölüm ---------- */
function olumKontrol(yillik) {
  if (S.olu) return;
  let sebep = null;
  if (S.st.saglik <= 0) {
    const ag = S.hastalik.map((h) => HASTALIKLAR.find((x) => x.id === h.id)).filter((h) => h.olum);
    sebep = ag.length ? ag[0].olum : S.yas > 70 ? "yaşlılık" : "sağlık sorunları";
  } else if (yillik) {
    const y = S.yas;
    let p = y >= 60 ? 0.004 + Math.pow((y - 60) / 36, 3) * 0.5 * (1.5 - S.st.saglik / 100) : 0.0006;
    if (y >= 105) p = 0.6;
    if (sans(p)) sebep = y >= 70 ? sec(["yaşlılık", "uykusunda, huzur içinde", "yaşlılık"]) : sec(["kalp krizi", "trafik kazası", "beyin kanaması"]);
  }
  if (sebep) ol(sebep);
}
function ol(sebep) {
  S.olu = true;
  S.olumSebep = sebep;
  S.olumYil = S.dogum + S.yas;
  const veda = `${S.yas} yaşında ${sebep.startsWith("uykusunda") ? sebep : sebep + " nedeniyle"} hayata gözlerini yumdun.`;
  kayit(veda, "kotu");
  kuyruk.length = 0;
  kuyruk.push({ b: "Elveda", m: veda });
  ses("olum");
  if (S.yas >= 100) rozetVer("yuz");
  const mz = yukle(MEZAR, []);
  mz.unshift({ ad: S.ad, soyad: S.soyad, cins: S.cins, gor: S.gor, dogum: S.dogum, olum: S.olumYil, yas: S.yas, sebep, servet: netServet(), servetR: netServet() / S.fiyat, meslek: sonMeslek(), nesil: S.nesil, soz: sec(OLUM_SOZ) });
  S.soz = mz[0].soz;
  yaz(MEZAR, mz.slice(0, 60));
  kaydet();
}
function sonMeslek() {
  if (S.is) return S.is.unvan;
  if (S.emekli) return `Emekli ${S.emekli.unvan ? S.emekli.unvan.toLocaleLowerCase("tr") : ""}`.trim();
  const g = S.gecmis[S.gecmis.length - 1];
  return g ? g.ad : S.yas < 18 ? "Öğrenci" : "—";
}

/* ---------- Rozetler ---------- */
function rozetVer(id) {
  const r = yukle(ROZET, []);
  if (r.includes(id)) return;
  r.push(id); yaz(ROZET, r);
  const z = ROZETLER.find((x) => x.id === id);
  if (z) { if (S) kayit(`Rozet kazandın: ${z.ad}.`, "rozet"); tost(`Rozet: ${z.ad}`); }
}
function rozetKontrol() {
  if (!S) return;
  if (canli("cocuk").length + aile("cocuk").filter((c) => !c.canli).length >= 4) rozetVer("kalabalik");
}
function tost(m, cls) {
  const t = document.createElement("div");
  t.className = "tost" + (cls ? " " + cls : ""); t.textContent = m;
  $("tostlar").appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

/* ---------- Olaylar ---------- */
function olaylariSec() {
  S.son = S.son || {};
  const uy = OLAYLAR.filter((o) => o.w > 0 && safe(() => o.k(S)) && !(typeof olayUygunsuz === "function" && safe(() => olayUygunsuz(o, S))));
  const agir = (o) => o.w * (S.son[o.id] != null && S.yas - S.son[o.id] < 4 ? 0.15 : 1);
  const n = S.yas < 3 ? 1 : 1 + (sans(0.6) ? 1 : 0) + (sans(0.15) ? 1 : 0);
  const secilen = [];
  for (let i = 0; i < n && uy.length; i++) {
    const o = agirlikli(uy, agir);
    uy.splice(uy.indexOf(o), 1);
    S.son[o.id] = S.yas;
    secilen.push(o);
  }
  for (const o of secilen) {
    if (o.s) {
      // önceki bir olay koşulu bozmuş olabilir (ör. aşçı gitti): metni kurulamayan olay düşer, yıl yarıda kalmaz
      let m; try { m = typeof o.m === "function" ? o.m(S) : o.m; } catch (e) { continue; }
      // seçim yapılana kadar durum değişmiş olabilir (ör. iş kaybedildi): o zaman seçenek sessizce düşer
      sor({ b: o.b, m, s: o.s.map((x) => ({ a: typeof x.a === "function" ? x.a() : x.a, f: () => { try { return x.f(); } catch (e) { return null; } } })) });
    } else {
      // aynı yıl önceki bir olay durumu değiştirmiş olabilir (ör. iş bitti): koşul artık tutmuyorsa olay düşer
      if (secilen.length > 1 && !safe(() => o.k(S))) continue;
      const r = o.f(S);
      if (r) typeof r === "string" ? kayit(r, "olay") : r.m && kayit(r.m, r.t || "olay");
    }
  }
}
function safe(f) { try { return f(); } catch (e) { return false; } }

/* ================= İlişkiler ================= */
function iliskiAd(p) {
  const kucuk = p.yas < S.yas;
  switch (p.tip) {
    case "anne": return "Annen";
    case "baba": return "Baban";
    case "kardes": return p.cins === "E" ? (kucuk ? "Erkek kardeşin" : "Ağabeyin") : kucuk ? "Kız kardeşin" : "Ablan";
    case "sevgili": return "Sevgilin";
    case "es": return "Eşin";
    case "cocuk": return p.cins === "E" ? "Oğlun" : "Kızın";
    case "arkadas": return "Arkadaşın";
    case "pet": return p.tur === "kopek" ? "Köpeğin" : "Kedin";
    case "eski": return p.eskiEs ? "Eski eşin" : "Eski sevgilin";
    default: return "";
  }
}
function ayril(p) { p.tip = "eski"; p.yakinlik = kis(p.yakinlik - 20); }
function bosan(p, onlarIstedi) {
  p.tip = "eski"; p.eskiEs = true;
  st("mutluluk", -12);
  kayit(onlarIstedi ? `${p.ad} evi terk etti ve boşanma davası açtı.` : `${p.ad} ile evliliğiniz bitti.`, "kotu");
  davaAc(p, onlarIstedi); // paylaşım, nafaka ve velayet: dava.js
}
function aday() {
  const cins = S.tercih === "H" ? sec(["E", "K"]) : S.tercih;
  const yas = Math.max(S.yas < 18 ? Math.max(15, S.yas - 1) : 18, S.yas + rnd(-4, 5));
  const m = sec(MESLEKLER.filter((m) => m.eg <= 5 && !m.carpan));
  const y = S.yas < 18 ? Math.min(yas, S.yas + 1) : yas;
  return { cins, ad: adSec(cins), soyad: sec(SOYADLAR), yas: y, gorunus: ikiOrt(5, 100), zeka: ikiOrt(5, 100), gor: gorunusUret(cins), meslek: y >= 23 ? m.ad.toLocaleLowerCase("tr") : "öğrenci", maasId: y >= 23 ? m.id : null };
}
function cocukSahibi(es) {
  const anne = S.cins === "K" ? S : es && es.cins === "K" ? es : null;
  if (!anne) return null;
  if (anne.yas > 45 || anne.yas < 18) return null;
  return anne;
}
function bebekDogdu(es, evlat) {
  const cins = sec(["E", "K"]);
  const soyad = S.cins === "K" && es && es.cins === "E" ? es.soyad : S.soyad;
  const c = kisiEkle({ tip: "cocuk", cins, soyad, yas: evlat ? rnd(0, 6) : 0, yakinlik: 90, ebeveyn: S.gor, ...(evlat ? { evlat: 1 } : {}), gorunus: Math.round((S.st.gorunus + (es ? es.gorunus : 50)) / 2 + rnd(-20, 20)), zeka: kis(Math.round((S.st.zeka + (es ? es.zeka : 50)) / 2 + rnd(-20, 20))) });
  c.gorunus = kis(c.gorunus);
  st("mutluluk", 15);
  return c;
}

/* ================= Avatar ve sahne ================= */
function petAvatar(p) {
  const renk = ["#e9a15a", "#5b5b5b", "#f2ede4", "#2b2b2b", "#c98e4a"][p.id % 5];
  if (p.tur === "kopek") return `<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#f3ead9"/><ellipse cx="28" cy="46" rx="10" ry="20" fill="${renk}" opacity=".8" transform="rotate(18 28 46)"/><ellipse cx="72" cy="46" rx="10" ry="20" fill="${renk}" opacity=".8" transform="rotate(-18 72 46)"/><ellipse cx="50" cy="54" rx="24" ry="24" fill="${renk}"/><ellipse cx="50" cy="66" rx="12" ry="9" fill="#f6efe3"/><circle cx="41" cy="50" r="3" fill="#222"/><circle cx="59" cy="50" r="3" fill="#222"/><ellipse cx="50" cy="62" rx="4.5" ry="3.4" fill="#222"/></svg>`;
  return `<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#f3ead9"/><path d="M28,44 L32,18 L48,34 Z M72,44 L68,18 L52,34 Z" fill="${renk}"/><ellipse cx="50" cy="56" rx="25" ry="22" fill="${renk}"/><ellipse cx="41" cy="52" rx="3" ry="4" fill="#3f6b2a"/><ellipse cx="59" cy="52" rx="3" ry="4" fill="#3f6b2a"/><path d="M47,60 L53,60 L50,63 Z" fill="#e58a8a"/><path d="M30,62 L18,60 M30,66 L19,68 M70,62 L82,60 M70,66 L81,68" stroke="#7a6a5a" stroke-width="1"/></svg>`;
}
function kisiAvatar(p) { return p.tip === "pet" ? petAvatar(p) : avatar(p.gor, p.yas, p.cins, { olu: !p.canli, bg: p.canli ? "#2a3146" : "#2a2e3d" }); }

/* portre: ruh hâline göre renk değiştiren halkanın içinde avatar */
function sahneCiz() {
  const el = $("sahne");
  if (!el || !S) return;
  const m = S.st.mutluluk;
  el.dataset.ruh = S.olu ? "olu" : m >= 70 ? "iyi" : m >= 35 ? "orta" : "kotu";
  yazDegis($("kahraman"), avatar(S.gor, S.yas, S.cins, { mutluluk: m, olu: S.olu, bg: "#2a3146", kiyafet: typeof kiyafetTuru === "function" ? kiyafetTuru() : null, ...(typeof bedenPortre === "function" ? bedenPortre() : {}) }));
  const ob = $("omurBar");
  if (ob) ob.style.width = Math.min(100, Math.round((S.yas / 85) * 100)) + "%";
}

/* ================= Ana ekran ================= */
const IK = {
  geri: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  ileri: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  kapat: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
const STAT_IK = {
  saglik: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-5-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 16 12 21 12 21z"/></svg>',
  mutluluk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 14.5c2 2.4 6 2.4 8 0M9 9.5v.5M15 9.5v.5"/></svg>',
  zeka: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20.5z"/></svg>',
  gorunus: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6z"/></svg>',
};
let cizilen = -1;
/* Günlük yıl yıl tutulur; yalnız değişen yıllar yeniden yazılır. Uzun hayatlarda her dokunuşta yüzlerce satır kurulmaz. */
const gunSatir = new WeakMap();
let gunS = null, gunP = [];
function gunlukSatir(e) {
  const k = gunSatir.get(e); if (k && k.m === e.m && k.t === e.t && k.y === e.y) return k.h;
  const h = e.t === "baslik" ? `<h3><span class="pil">${e.y === 0 ? "Doğum" : `${e.y} yaş`}</span><small>${esc(e.m)}</small></h3>` : `<p class="${e.t}">${olaySimgesi(e.m, e.t)}<span class="kat">${olayKategori(e.m, e.t)}</span>${esc(e.m)}</p>`;
  gunSatir.set(e, { m: e.m, t: e.t, y: e.y, h }); return h;
}
function gunlukCiz(g, kaydir) {
  const L = S.log, P = []; let i = Math.max(0, L.length - 700); while (i > 0 && i < L.length && L[i].t !== "baslik") i++; if (i >= L.length) i = Math.max(0, L.length - 700);
  let h = "", acik = false;
  for (; i < L.length; i++) { const e = L[i]; if (e.t === "baslik" || !acik) { if (acik) P.push(h + "</section>"); h = '<section class="yil">'; acik = true; } h += gunlukSatir(e); }
  if (acik) P.push(h + "</section>");
  if (gunS !== S || g.childElementCount !== gunP.length) { g.textContent = ""; gunP = []; gunS = S; }
  while (gunP.length && gunP[0] !== P[0]) { g.firstElementChild.remove(); gunP.shift(); }
  let n = 0; while (n < gunP.length && n < P.length && gunP[n] === P[n]) n++;
  if (n < gunP.length || n < P.length) {
    const y = g.scrollTop; while (g.childElementCount > n) g.lastElementChild.remove();
    if (g.lastElementChild) g.lastElementChild.classList.remove("simdi");
    g.insertAdjacentHTML("beforeend", P.slice(n).join("")); if (g.lastElementChild) g.lastElementChild.classList.add("simdi"); g.scrollTop = y;
  }
  gunP = P;
  if (kaydir || cizilen !== L.length) g.scrollTop = g.scrollHeight;
  cizilen = L.length;
}
/* içerik aynıysa dokunma: boşuna yerleşim ve boya olmasın */
function yazDegis(el, h) { const k = h.replace(/b3p\d+/g, ""); if (el._h === k && el.firstChild) return false; el._h = k; el.innerHTML = h; return true; }
function metin(el, t) { t = String(t); if (el.textContent !== t) el.textContent = t; }
function ciz(kaydir) {
  if (!S) return;
  sahneCiz();
  metin($("ad"), `${S.ad} ${S.soyad}`);
  metin($("yas"), yerAd());
  metin($("kDogum"), S.olu ? `${S.dogum}–${S.olumYil}` : `${S.dogum}`);
  metin($("kMedeni"), medeniHal());
  metin($("kNo"), `${S.dogum + S.yas}`);
  metin($("durum"), durumMetni());
  metin($("yasR").querySelector("b"), S.yas);
  metin($("yasR").querySelector("dt"), S.olu ? "Yaşadı" : "Yaş");
  $("yasR").classList.toggle("olu", S.olu);
  metin($("para"), tl(S.para));
  $("para").classList.toggle("eksi", S.para < 0);
  metin($("servet"), kisaTL(netServet()));
  yazDegis($("statlar"), Object.keys(STATAD).map((k) => `<div class="stat ${k}${S.st[k] < 25 ? " dusuk" : ""}" role="meter" aria-label="${STATAD[k]}" aria-valuenow="${S.st[k]}" aria-valuemin="0" aria-valuemax="100"><span class="st-ust">${STAT_IK[k]}<b>${S.st[k]}</b></span><span class="st-ad">${STATAD[k]}</span><i class="cubuk"><i style="width:${S.st[k]}%"></i></i></div>`).join(""));
  gunlukCiz($("gunluk"), kaydir);
  $("btnYas").classList.toggle("olu", S.olu);
  $("btnYas").setAttribute("aria-label", S.olu ? "Mezar taşını göster" : "Bir yaş ilerle");
  metin($("nav-okul").querySelector("span"), S.okul ? "Okul" : S.hapis ? "Cezaevi" : "Kariyer");
  if (typeof telRozet === "function") telRozet();
  farkIsaretle();
}

/* ================= Menüler ================= */
function kariyerSayfasi() {
  let h = "";
  if (S.hapis) {
    h += `<div class="ozet"><b>Cezaevindesin</b><span>Suç: ${esc(S.hapis.suc)} · ${S.hapis.kalan} yıl kaldı</span></div>`;
    h += bolum("Cezaevinde", [
      satir({ a: "Atölyede çalış", d: "Biraz harçlık, biraz da iyi hal", f: () => yap(() => { if (azal("atolye") === 0) return "Bu yıl atölyede yeterince çalıştın."; para(fx(4000)); return "Atölyede halı dokudun, biraz para biriktirdin."; }) }),
      satir({ a: "Açıköğretime kaydol", d: "Lise ya da üniversite diploması", kapali: S.egitim >= 5 ? "Zaten üniversite mezunusun" : null, f: () => yap(() => { if (S.egitim < 3) { S.egitim = 3; return "Cezaevinden açık liseyi bitirdin."; } S.egitim = 4; return "Açıköğretimden ön lisans diploması aldın."; }) }),
    ].join(""));
    return { b: "Cezaevi", h };
  }
  const o = S.okul;
  if (o) {
    const ogr = ["ilk", "orta", "lise", "uni", "yl", "dr", "acik"].includes(o.tur);
    h += `<div class="ozet"><b>${esc(o.ad)}</b><span>${o.tur === "uni" ? esc(bolumAd(o.bolum)) + " · " : ""}${o.sinif ? o.sinif + ". sınıf" : ""}${o.notu != null ? " · Not ortalaman" : ""}</span>${o.notu != null ? bar(o.notu, "not") : ""}</div>`;
    if (ogr) h += bolum("Okul", [
      satir({ a: "Ders çalış", d: "Notların ve zekân artar", f: () => yap(() => { const f = azal("ders"); if (!f) return "Bu yıl zaten çok çalıştın; kafan doldu."; o._ders = (o._ders || 0) + 1; o.notu = kis((o.notu || 50) + 4 * f); st("zeka", rnd(1, 2) * f); st("mutluluk", -1); return sec(["Kütüphanede saatlerce çalıştın.", "Konuları tekrar ettin, soru bankası bitirdin.", "Arkadaşınla ders çalıştınız; çoğunlukla çalıştınız."]); }) }),
      o.tur === "uni" ? "" : satir({ a: "Öğretmenle konuş", d: "Belki not ortalamana yardımı olur", f: () => yap(() => { if (S.bu.ogrt) return "Öğretmenin seni bu yıl yeterince dinledi."; S.bu.ogrt = 1; if (sans(0.55)) { o.notu = kis(o.notu + 4); return "Öğretmenin sana ekstra ödev verdi; notun yükseldi."; } return "Öğretmenin \"daha çok çalış\" dedi, o kadar."; }) }),
      satir({ a: o.tur === "uni" ? "Dersi as" : "Okulu as", d: "Mutluluk artar, notlar düşer", f: () => yap(() => { S.bu.as = (S.bu.as || 0) + 1; o.notu = kis(o.notu - 6); st("mutluluk", 3); if (o.tur === "uni") return sec(["Dersi asıp sahilde yürüdün. O gün yoklama alınmamış.", "Dersi asıp yatakta kaldın. Hoca tam o gün sınav sorusunu söylemiş.", "Dersi asıp sinemaya gittin. Salonda bölümden üç kişi daha vardı."]); return sans(0.25) ? (st("mutluluk", -6), "Okulu astın ama müdür yardımcısı veliye haber verdi.") : sec(["Okulu asıp sahilde çekirdek çitledin.", "Okulu asıp internet kafeye gittin.", "Okulu asıp parkta oturdun; saatler geçmedi."]); }) }),
      satir({ a: "Deneme sınavı çöz", d: "Beş soru; doğruların notunu yükseltir", kapali: S.bu.deneme ? "Bu yıl çözdün" : null, f: () => denemeBasla() }),
      o.tur === "lise" ? satir({ a: "Dershaneye yazıl", d: `${tl(fx(70000))} · YKS hazırlığına katkı`, kapali: S.bu.dershane ? "Bu yıl zaten kayıtlısın" : null, f: () => yap(() => { const n = fx(70000); para(-n); S.bu.dershane = 1; o._dershane = 1; st("mutluluk", -2); return `Dershaneye yazıldın. ${S.para < 0 ? "Ailen borç harç ödedi." : ""}`; }) }) : "",
      ["lise", "uni"].includes(o.tur) && S.yas >= 16 ? satir({ a: "Okulu bırak", d: "Geri dönüşü zor bir karar", cls: "tehlike", f: () => sor({ b: "Okulu bırakmak", m: "Okulu bırakırsan diploma alamazsın. Emin misin?", s: [{ a: "Evet, bırak", f: () => { S.okul = null; st("mutluluk", 2); return `${o.ad}'nı bıraktın.`; } }, { a: "Vazgeç" }] }) }) : "",
    ].join(""));
  } else if (S.is && !S.is.yarim) {
    const i = S.is;
    h += `<div class="ozet"><b>${esc(i.unvan)}</b><span>${esc(i.kurum)} · ${i.yil} yıldır · Aylık ${tl(i.maas * S.fiyat)}</span><span class="etiket">Performans</span>${bar(i.perf, "perf")}</div>`;
    h += bolum("İşin", isEylemleri().join(""));
  } else if (S.emekli) {
    h += `<div class="ozet"><b>Emeklisin</b><span>Aylık emekli maaşın ${tl(S.emekli.maas * S.fiyat)}</span></div>`;
  } else if (S.yas < 6) {
    h += `<div class="ozet"><b>Henüz okul çağında değilsin</b><span>6 yaşında ilkokula başlayacaksın.</span></div>`;
  }
  // diğer eğitim seçenekleri
  if (!o && S.yas >= 18) {
    const e = [];
    if (S.egitim < 3) e.push(satir({ a: "Açık liseye kaydol", d: "İki yılda lise diploması", f: () => yap(() => { S.okul = { tur: "acik", ad: "Açık Öğretim Lisesi", kalan: 2 }; return "Açık liseye kaydoldun."; }) }));
    if (S.egitim === 3 && S.yas < 40) e.push(satir({ a: "YKS'ye gir", d: "Üniversiteye yeniden başvur", kapali: S.bu.yks ? "Bu yıl sınava girdin" : null, f: () => yap(() => { S.bu.yks = 1; yks(); return null; }) }));
    if (S.egitim === 5) e.push(satir({ a: "Yüksek lisansa başvur", d: "ALES ve mülakat; 2 yıl", kapali: S.bu.yl ? "Bu yıl başvurdun" : null, f: () => yap(() => { S.bu.yl = 1; if (sans(0.25 + S.st.zeka / 130 + (S.bayrak.unRef ? 0.2 : 0))) { S.okul = { tur: "yl", ad: "Yüksek lisans", kalan: 2, sinif: 1, notu: 60 }; if (S.is) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); } return { m: "Yüksek lisans programına kabul edildin.", t: "iyi" }; } return "ALES puanın yetmedi; başvurun kabul edilmedi."; }) }));
    if (S.egitim === 6) e.push(satir({ a: "Doktoraya başvur", d: "4 yıl; akademik kariyerin kapısı", kapali: S.bu.yl ? "Bu yıl başvurdun" : null, f: () => yap(() => { S.bu.yl = 1; if (sans(0.2 + S.st.zeka / 150)) { S.okul = { tur: "dr", ad: "Doktora", kalan: 4, sinif: 1, notu: 60 }; if (S.is && S.is.id !== "akademisyen") { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); } return { m: "Doktora programına kabul edildin.", t: "iyi" }; } return "Doktora başvurun reddedildi."; }) }));
    h += bolum("Eğitim", e.join(""));
  }
  // iş ilanları
  if (S.yas >= 14 && !S.emekli) {
    if (S.okul && ["lise", "uni", "yl", "dr", "hazirlik", "acik"].includes(S.okul.tur) && S.yas >= 15) {
      h += bolum("Yarı zamanlı işler", YARIM_ISLER.map((m) => satir({ a: m.ad, d: `Aylık ${tl(fx(m.maas))}`, r: S.is && S.is.id === m.id ? "Çalışıyorsun" : "", kapali: S.is && S.is.id === m.id ? true : m.zeka && S.st.zeka < m.zeka ? "Zekâ puanın yetersiz" : null, f: () => yap(() => basvur(m)) })).join("") + (S.is && S.is.yarim ? satir({ a: "Yarı zamanlı işi bırak", cls: "tehlike", f: () => yap(() => { const u = S.is.unvan; isBirak(); return `${u} işini bıraktın.`; }) }) : ""));
    }
    const liste = MESLEKLER.filter((m) => !m.gizli).map((m) => ({ m, n: uygunluk(m) })).sort((a, b) => (a.n ? 1 : 0) - (b.n ? 1 : 0) || b.m.maas - a.m.maas);
    h += bolum(S.is ? "Başka bir iş ara" : "İş ilanları", liste.filter((x) => x.n !== "Zaten bu işte çalışıyorsun").map(({ m, n }) => satir({ a: m.ad, d: `Aylık ${tl(fx(m.maas * (S.gurbet ? S.gurbet.gelirX : 1)))}${m.kpss ? " · KPSS ile" : ""}`, kapali: n, f: () => yap(() => basvur(m)) })).join(""));
  }
  if (S.gecmis.length) h += bolum("Geçmiş işlerin", S.gecmis.slice().reverse().map((g) => `<div class="satir duz"><span class="st-m"><b>${esc(g.ad)}</b><small>${esc(g.kurum)} · ${g.yil} yıl</small></span></div>`).join(""));
  return { b: S.okul ? "Okul" : "Kariyer", h };
}
function isEylemleri() {
  const i = S.is, m = meslekBul(i.id);
  const l = [
    satir({ a: "Daha sıkı çalış", d: "Performans artar, biraz yorulursun", f: () => yap(() => { const f = azal("calis"); if (!f) return "Bu yıl zaten kendini paraladın."; i.perf = kis(i.perf + Math.round(rnd(8, 14) * f)); st("mutluluk", -2); st("saglik", -1); return sec(["Mesaiden sonra da kaldın, raporları bitirdin.", "Herkesten önce gelip herkesten sonra çıktın.", "Zor bir projeyi tek başına toparladın."]); }) }),
    satir({ a: "Zam iste", d: "Performansın yüksekse şansın artar", kapali: S.bu.zam ? "Bu yıl zaten istedin" : null, f: () => yap(() => { S.bu.zam = 1; if (sans(0.15 + i.perf / 140)) { i.maas *= 1 + rnd(8, 20) / 100; st("mutluluk", 5); return { m: `Zam aldın! Yeni aylık maaşın ${tl(i.maas * S.fiyat)}.`, t: "iyi" }; } i.perf = kis(i.perf - 5); st("mutluluk", -3); return "Müdürün \"şirketin durumu malum\" dedi. Zam yok."; }) }),
    satir({ a: "Terfi iste", d: i.sv >= m.un.length - 1 ? "Zirvedesin" : `Sonraki basamak: ${m.un[i.sv + 1]}`, kapali: i.sv >= m.un.length - 1 ? "Daha yükseği yok" : S.bu.terfi ? "Bu yıl zaten istedin" : null, f: () => yap(() => { S.bu.terfi = 1; if (i.perf >= 65 && sans(0.25 + (i.perf - 65) / 60)) { terfi(m); return null; } i.perf = kis(i.perf - 6); return "Terfi talebin reddedildi. \"Biraz daha sabır\" dediler."; }) }),
    satir({ a: "İş arkadaşlarınla kaynaş", d: "Ofiste yalnız kalmazsın", f: () => yap(() => { if (S.bu.kaynas) return "Bu yıl çay ocağında yeterince sohbet ettin."; S.bu.kaynas = 1; st("mutluluk", 3); if (sans(0.5)) { const p = arkadasEkle(); return `Çay ocağında ${p.ad} ile tanıştın; iyi anlaşıyorsunuz.`; } i.perf = kis(i.perf + 2); return "Ekibinle akşam yemeğine çıktınız."; }) }),
  ];
  const emekliOl = (S.yas >= 58 && S.calismaYil >= 20) || (S.yas >= 65 && S.calismaYil >= 12);
  if (emekliOl) l.push(satir({ a: "Emekli ol", d: `${S.calismaYil} yıl prim gününle`, f: () => yap(() => { S.emekli = { maas: Math.max(GIDER.emekli, Math.min(i.maas * 0.42, 120000 * (S.gurbet ? S.gurbet.gelirX : 1))), unvan: i.unvan }; isBirak(); st("mutluluk", 10); return { m: "Emekli oldun! Artık sabahları alarm kurmak yok.", t: "iyi" }; }) }));
  l.push(satir({ a: "İstifa et", cls: "tehlike", f: () => sor({ b: "İstifa", m: `${i.kurum} bünyesindeki işinden istifa etmek istediğine emin misin?`, s: [{ a: "İstifa et", f: () => { const u = i.unvan; isBirak(); st("mutluluk", 3); return `${u} görevinden istifa ettin.`; } }, { a: "Vazgeç" }] }) }));
  return l;
}
/* aynı eylemin yıl içindeki etkisi azalır: 1, 0.5, 0.25, sonra 0 */
function azal(k) { const n = (S.bu["z-" + k] = (S.bu["z-" + k] || 0) + 1); return n > 3 ? 0 : 1 / Math.pow(2, n - 1); }

function varlikSayfasi() {
  const sh = sehirBul(S.sehir);
  const konut = evSahibi() ? "Kendi evinde" : S.evde && (canli("anne").length || canli("baba").length) ? "Ailenle yaşıyorsun" : S.okul && S.okul.tur === "uni" ? (S.okul.un ? { yurt: "Devlet yurdunda kalıyorsun", ozel: "Özel yurtta kalıyorsun", ev: "Öğrenci evinde kalıyorsun", aile: "Ailenle yaşıyorsun" }[S.okul.un.kal] : "Yurtta kalıyorsun") : "Kirada oturuyorsun";
  let h = `<div class="ozet iki"><div><span class="etiket">Nakit</span><b class="${S.para < 0 ? "eksi" : ""}">${tl(S.para)}</b></div><div><span class="etiket">Net servet</span><b>${tl(netServet())}</b></div><span class="tam">${konut}</span></div>`;
  if (S.yas < 18) { h += `<p class="not">Varlık alıp satmak için 18 yaşını beklemelisin.</p>`; return { b: "Varlıklar", h }; }
  const sahip = S.varlik.map((v) => v.tip === "otel" ? satir({ a: `${v.ad} Otel`, d: `${v.yildiz} yıldızlı otelin, ${otY1(v).ad}. Memnuniyet ${v.mem}`, r: tl(v.deger * S.fiyat), f: () => sayfaAc(otSayfasi) }) : v.tip === "kulup" ? satir({ a: v.ad, d: `Futbol kulübün, ${fkL(v).ad} ${fkYer(v)}. sırada`, r: tl(v.deger * S.fiyat), f: () => sayfaAc(fkSayfasi) }) : v.tip === "kumarhane" ? satir({ a: v.ad, d: `Kumarhane, Girne. Memnuniyet ${v.mem}`, r: tl(v.deger * S.fiyat), f: () => sayfaAc(khSayfasi) }) : v.tip === "isletme" && typeof isletmeYonet === "function" ? satir({ a: v.ad, d: `İşletme · ${(v.sube || 1)} şube${v.kar != null ? ` · son yıl ${v.kar >= 0 ? "kâr" : "zarar"} ${kisaTL(Math.abs(v.kar) * S.fiyat)}` : ""}`, r: tl(v.deger * S.fiyat), f: () => sayfaAc(() => isletmeYonet(v)) }) : satir({ a: v.ad, d: `${v.tip === "ev" ? v.sehir : v.tip === "isletme" ? "İşletme" : v.tip === "luks" ? "Lüks eşya" : v.tip === "tarla" ? `Tarla, ${v.sehir}` : "Araç"} · ${v.yil} yılında ${v.miras ? "miras kaldı" : "alındı"}`, r: tl(v.deger * S.fiyat), f: () => v.tip === "tarla" ? sayfaAc(() => tarlaSayfasi(v)) : v.tip === "ev" ? sayfaAc(() => evYonetSayfasi(v)) : v.tip === "araba" ? sayfaAc(() => arabamSayfasi(v)) : sor({ b: v.ad, m: `${v.ad} bugün ${tl(v.deger * S.fiyat)} ediyor. Satmak ister misin?`, s: [{ a: "Sat", f: () => { const n = Math.round(v.deger * S.fiyat * (v.tip === "isletme" ? 0.8 : 0.97)); para(n); S.varlik = S.varlik.filter((x) => x !== v); if (v.tip === "ev" && !evSahibi() && !S.evde) kayit("Artık kirada oturuyorsun."); return `${v.ad} satıldı: ${tl(n)}.`; } }, { a: "Vazgeç" }] }) }));
  if (S.mevduat > 0) sahip.push(satir({ a: "Vadeli mevduat", d: `Faiz yaklaşık %${Math.round(mevduatFaizi() * 100)}`, r: tl(S.mevduat), f: () => sayfaAc(bankaSayfasi) }));
  if (borsaDeger() > 0) sahip.push(satir({ a: "Hisse senetleri", d: `${Object.keys(S.borsa.a).length} şirket`, r: tl(borsaDeger()), f: () => sayfaAc(borsaSayfasi) }));
  if (S.fon > 0) sahip.push(satir({ a: "Borsa fonu", d: "Getirisi her yıl değişir", r: tl(S.fon), f: () => sayfaAc(bankaSayfasi) }));
  S.krediler.forEach((k) => sahip.push(satir({ a: k.ad, d: `${k.n} yıl kaldı · yıllık ${tl(k.taksit * S.fiyat)}`, r: tl(-krediKalan(k)), f: () => sayfaAc(bankaSayfasi) })));
  if (S.altin) sahip.push(satir({ a: `${NF.format(S.altin)} gram altın`, d: `Gramı ${tl(altinFiyat())}`, r: tl(S.altin * altinFiyat()), f: () => sayfaAc(altinSayfasi) }));
  h += bolum("Sahip oldukların", sahip.join(""));
  if (S.hapis) return { b: "Varlıklar", h };
  h += bolum("Satın al", [
    satir({ a: "Ev satın al", d: `${S.sehir} konut fiyatları`, f: () => sayfaAc(evSayfasi) }),
    satir({ a: "Araba satın al", d: S.ehliyet ? "Sıfır ve ikinci el" : "Önce ehliyet almalısın", kapali: !S.ehliyet ? "Ehliyetin yok" : null, f: () => sayfaAc(arabaSayfasi) }),
    satir({ a: "Banka", d: S.krediler.length ? `Mevduat ${tl(S.mevduat)} · ${S.krediler.length} kredi` : `Mevduat, borsa fonu ve kredi`, f: () => sayfaAc(bankaSayfasi) }),
    satir({ a: "Altın al ya da sat", d: `Gramı ${tl(altinFiyat())}`, f: () => sayfaAc(altinSayfasi) }),
    satir({ a: "Lüks alışveriş", d: "Saatten yata, özel jete", f: () => sayfaAc(luksSayfasi) }),
    satir({ a: "Borsa", d: "Kurgusal şirketlerin hisseleri", f: () => sayfaAc(borsaSayfasi) }),
    satir({ a: S.varlik.some((v) => v.tip === "isletme") ? "Kendi işin" : "Kendi işini kur", d: S.varlik.some((v) => v.tip === "isletme") ? "İşletmelerini yönet ya da yenisini kur" : "Büfeden yazılım şirketine", kapali: S.yas < 20 ? "En az 20 yaşında olmalısın" : null, f: () => sayfaAc(isletmeSayfasi) }),
    khVar() ? "" : khSatirM(),
    fkVar() ? "" : fkSatirM(),
    otVar() ? "" : otSatirM(),
  ].join(""));
  const konutE = [];
  if (S.evde && (canli("anne").length || canli("baba").length) && !evSahibi()) konutE.push(satir({ a: "Evden ayrıl", d: `${ek(S.sehir, "de")} aylık kira yaklaşık ${tl(fx(GIDER.kira * sh.k))}`, f: () => yap(() => { S.evde = false; st("mutluluk", 6); return "Ailenin evinden ayrılıp küçük bir eve kiraya çıktın. Buzdolabın artık hep boş."; }) }));
  if (!S.evde && !evSahibi() && (canli("anne").length || canli("baba").length) && !(S.okul && S.okul.tur === "uni")) konutE.push(satir({ a: "Ailenin yanına dön", d: "Kira ödemezsin, ama özgürlük de biraz azalır", f: () => yap(() => { S.evde = true; st("mutluluk", -3); return "Ailenin yanına geri döndün. Annen odanı hiç bozmamış."; }) }));
  h += bolum("Konut", konutE.join(""));
  return { b: "Varlıklar", h };
}
function evSayfasi() {
  const sh = sehirBul(S.sehir);
  const l = KONUTLAR.map((k) => {
    const f = fx(k.fiyat * sh.e);
    return satir({ a: k.ad, d: S.sehir, r: tl(f), kapali: S.para < f ? `${tl(f - S.para)} eksiğin var` : null, f: () => yap(() => evAl(k, f)) });
  });
  return { b: "Ev satın al", h: `<p class="not">Ev sahibi olunca kira ödemezsin. İkinci evlerin kira geliri getirir.</p>` + bolum(`${S.sehir} ilanları (peşin)`, l.join("")) + konutKredisiListesi() };
}
function arabaAl(a, f, o = {}) {
  if (S.para < f) return "Paran yetmiyor.";
  para(-f); S.varlik.push({ tip: "araba", tur: a.id, ad: a.ad, deger: f / S.fiyat, yil: S.dogum + S.yas, ...o });
  st("mutluluk", a.keyif);
  return `${o.ad || a.ad} aldın. İlk gün arabayı üç kez yıkadın.`;
}
function arabaSayfasi() {
  return { b: "Araba satın al", h: bolum("Galeri", ARABALAR.map((a) => {
    const f = fx(a.fiyat);
    return satir({ a: a.ad, r: tl(f), kapali: S.para < f ? `${tl(f - S.para)} eksiğin var` : null, f: () => yap(() => arabaAl(a, f)) });
  }).join("")) + `<p class="not">Arabalar her yıl değer kaybeder; bakım ve sigorta gideri vardır.</p>` };
}
function altinSayfasi() {
  const g = altinFiyat();
  const al = (n) => satir({ a: `${n} gram al`, r: tl(n * g), kapali: S.para < n * g ? "Paran yetmiyor" : null, f: () => yap(() => { para(-n * g); S.altin += n; return `${n} gram altın aldın. Yastık altına koydun.`; }) });
  const sat = (n) => satir({ a: `${n === S.altin ? "Hepsini" : n + " gram"} sat`, r: tl(n * g * 0.98), f: () => yap(() => { para(Math.round(n * g * 0.98)); S.altin -= n; return `${n} gram altın sattın.`; }) });
  return { b: "Altın", h: `<div class="ozet"><b>Gramı ${tl(g)}</b><span>Elindeki: ${NF.format(S.altin)} gram</span></div>` + bolum("Al", [1, 10, 50, 250].map(al).join("")) + (S.altin ? bolum("Sat", [...new Set([Math.min(10, S.altin), S.altin])].map(sat).join("")) : "") };
}
/* isletmeSayfasi: sirket.js */

function iliskiSayfasi() {
  const grup = (b, ps) => bolum(b, ps.map((p) => satir({ sol: `<span class="mini">${kisiAvatar(p)}</span>`, a: `${p.ad}${p.tip === "pet" ? "" : " " + p.soyad}`, d: `${iliskiAd(p)} · ${p.canli ? p.yas + " yaşında" : "vefat etti"}`, ek: p.canli ? bar(p.yakinlik, "yak") : "", cls: p.canli ? "" : "soluk", f: () => sayfaAc(() => kisiSayfasi(p)) })).join(""));
  const ps = S.kisiler;
  let h = "";
  h += grup("Ailen", ps.filter((p) => ["anne", "baba", "kardes"].includes(p.tip)));
  h += grup("Aşk", ps.filter((p) => ["sevgili", "es"].includes(p.tip) && p.canli).concat(ps.filter((p) => p.tip === "es" && !p.canli)));
  h += grup("Çocukların", ps.filter((p) => p.tip === "cocuk"));
  h += grup("Arkadaşların", ps.filter((p) => p.tip === "arkadas"));
  h += grup("Evcil hayvanların", ps.filter((p) => p.tip === "pet"));
  h += grup("Eskiler", ps.filter((p) => p.tip === "eski" && p.canli).slice(-6));
  if (!h) h = '<p class="not">Kimse yok.</p>';
  return { b: "İlişkiler", h };
}
function kisiSayfasi(p) {
  if (!S.kisiler.includes(p)) return iliskiSayfasi();
  const e = [];
  const k = "k" + p.id;
  const bir = (key) => { const n = (S.bu[k + key] = (S.bu[k + key] || 0) + 1); return n === 1 ? 1 : n === 2 ? 0.4 : 0; };
  if (!p.canli) {
    e.push(satir({ a: "Mezarını ziyaret et", f: () => yap(() => { if (!bir("mz")) return "Bu yıl mezarını yeterince ziyaret ettin."; st("mutluluk", 3); return `${ek(p.ad, "in")} mezarına çiçek bıraktın, bir Fatiha okudun.`; }) }));
  } else if (p.tip === "pet") {
    e.push(satir({ a: "Oyna", f: () => yap(() => { const f = bir("oy"); if (!f) return `${p.ad} uyuyor; bugünlük yeter.`; yakin(p, 8 * f); st("mutluluk", Math.round(4 * f)); return `${p.ad} ile oynadın. ${p.tur === "kopek" ? "Kuyruğunu durmadan salladı." : "Bir ip parçasıyla saatlerce oyalandı."}`; }) }));
    e.push(satir({ a: "Veterinere götür", d: tl(fx(2500)), f: () => yap(() => { para(-fx(2500)); yakin(p, 3); return `${ek(p.ad, "i")} veterinere götürdün; aşılarını yaptırdın.`; }) }));
  } else {
    e.push(satir({ a: "Vakit geçir", d: "Yakınlık artar", f: () => yap(() => { const f = bir("vk"); if (!f) return `${p.ad} bu yıl seninle yeterince vakit geçirdi.`; yakin(p, Math.round(rnd(6, 12) * f)); st("mutluluk", 2); return `${p.ad} ile ${sec(p.yas < 12 ? ["parka gittiniz", "çizgi film izlediniz", "lunaparka gittiniz", "legodan kule yaptınız"] : ["sahilde çay içtiniz", "sinemaya gittiniz", "kahvaltıya çıktınız", "tavla oynadınız", "uzun bir yürüyüş yaptınız", "pazara gittiniz"])}.`; }) }));
    if (S.yas >= 3) e.push(satir({ a: "Sohbet et", d: p.yas >= 4 && S.yas >= 4 ? "Karşılıklı oturup konuşun" : "", f: () => { if (p.yas >= 4 && S.yas >= 4) return yuzSohbet(p); yap(() => { const f = bir("sh"); if (!f) return `${p.ad} bugünlük yoruldu.`; yakin(p, Math.round(rnd(2, 7) * f)); return p.yas < 4 ? `${p.ad} sana uzun uzun bir şeyler anlattı. Yarısını anladın.` : `${p.ad} seni kucağına aldı, uzun uzun konuştu.`; }); } }));
    if (S.yas >= 10) e.push(satir({ a: "Hediye al", d: tl(fx(2500)), kapali: S.para < fx(2500) ? "Paran yetmiyor" : null, f: () => yap(() => { const f = bir("hd"); para(-fx(2500)); yakin(p, Math.round(rnd(8, 14) * (f || 0.2))); return `${ek(p.ad, "e")} ${sec(["bir kazak", "bir kitap", "bir parfüm", "bir saat", "çiçek", "bir kutu lokum"])} aldın. Çok sevindi.`; }) }));
    if (["anne", "baba"].includes(p.tip) && S.yas >= 6) e.push(satir({ a: "Harçlık iste", f: () => yap(() => { if (S.bu[k + "hr"]) return `${p.ad}: \"Daha geçen verdim ya!\"`; S.bu[k + "hr"] = 1; const ds = AILE_SINIF.find((x) => x.id === S.sinif).destek; if (sans(0.25 + p.yakinlik / 140)) { const n = fx(rnd(5, 30) * 100 * ds * (S.yas >= 18 ? 4 : 1)); para(n); return `${p.ad} sana ${tl(n)} verdi.`; } yakin(p, -3); return `${p.ad} \"Para ağaçta mı yetişiyor?\" dedi.`; }) }));
    if (["sevgili", "es", "cocuk"].includes(p.tip)) e.push(satir({ a: "Sarıl", f: () => yap(() => { const f = bir("sr"); yakin(p, Math.round(4 * f)); st("mutluluk", Math.round(3 * f) || 1); return `${p.ad} ile sımsıkı sarıldınız.`; }) }));
    if (p.tip === "cocuk" && typeof cocukEylemleri === "function") e.push(...cocukEylemleri(p, bir));
    if (p.tip === "sevgili") {
      e.push(satir({ a: "Evlenme teklif et", d: p.yakinlik < 50 ? "Önce aranızı güçlendirmelisin" : "Diz çöküp yüzüğü çıkar", kapali: S.yas < 18 || p.yas < 18 ? "İkiniz de 18 yaşını doldurmalısınız" : null, f: () => yap(() => evlenmeTeklifi(p)) }));
      e.push(satir({ a: "Ayrıl", cls: "tehlike", f: () => sor({ b: "Ayrılık", m: `${p.ad} ile ayrılmak istediğine emin misin?`, s: [{ a: "Ayrıl", f: () => { ayril(p); st("mutluluk", -4); return `${p.ad} ile ayrıldınız.`; } }, { a: "Vazgeç" }] }) }));
    }
    if (p.tip === "es" || p.tip === "sevgili") {
      const anne = cocukSahibi(p);
      if (anne) e.push(satir({ a: "Çocuk sahibi olmaya çalışın", kapali: S.bu.bebek ? "Bu yıl zaten denediniz" : null, f: () => yap(() => { S.bu.bebek = 1; if (sans(anne.yas > 38 ? 0.25 : 0.55)) { const c = bebekDogdu(p); return { m: `${c.cins === "E" ? "Bir oğlunuz" : "Bir kızınız"} oldu! Adını ${c.ad} koydunuz.`, t: "iyi" }; } return "Bu yıl olmadı. Belki seneye."; }) }));
      else if (p.tip === "es" && S.yas >= 25) e.push(satir({ a: "Evlat edinin", d: tl(fx(40000)) + " · Uzun bir süreç", kapali: S.bu.evlat ? "Başvurunuz sürüyor" : null, f: () => yap(() => { S.bu.evlat = 1; para(-fx(40000)); if (sans(0.5)) { const c = bebekDogdu(p, true); return { m: `${c.ad} artık sizin çocuğunuz. Eve ilk geldiği gün hiç konuşmadı, ertesi gün hiç susmadı.`, t: "iyi" }; } return "Başvurunuz değerlendirmede; bir yıl daha beklemeniz gerekiyor."; }) }));
    }
    if (p.tip === "es") e.push(satir({ a: "Boşan", cls: "tehlike", f: () => sor({ b: "Boşanma", m: `${p.ad} ile boşanmak istediğine emin misin? Evlilikte edinilen mallar paylaşılır${dvCocuk(p.id).length ? ", velayete mahkeme karar verir" : ""}.`, s: [{ a: "Boşan", f: () => { bosan(p); return null; } }, { a: "Vazgeç" }] }) }));
    if (!["cocuk"].includes(p.tip) && S.yas >= 6) e.push(satir({ a: "Tartış", cls: "tehlike", f: () => kavgaAc(p) || yap(() => { yakin(p, -rnd(10, 20)); st("mutluluk", -2); return `${p.ad} ile ${sec(["bulaşık yüzünden", "siyaset yüzünden", "para yüzünden", "bir yanlış anlaşılma yüzünden", "futbol yüzünden"])} tartıştınız. Kapılar çarpıldı.`; }) }));
    if (p.tip === "eski" && !canli("sevgili").length && !canli("es").length && S.yas >= 15) e.push(satir({ a: "Yeniden deneyelim mi?", d: "Barışma teklif et", kapali: S.bu[k + "bar"] ? "Bu yıl zaten sordun" : null, f: () => yap(() => { S.bu[k + "bar"] = 1; if (sans(0.1 + p.yakinlik / 150)) { p.tip = "sevgili"; p.eskiEs = false; yakin(p, 15); return { m: `${p.ad} kabul etti. Yeniden birliktesiniz.`, t: "iyi" }; } yakin(p, -5); return `${p.ad}: \"Geçmiş geçmişte kaldı.\"`; }) }));
    if (p.tip === "arkadas") e.push(satir({ a: "Arkadaşlığı bitir", cls: "tehlike", f: () => yap(() => { p.canli = false; p.tip = "eskiark"; return `${p.ad} ile arkadaşlığını bitirdin.`; }) }));
  }
  const bilgi = p.tip === "cocuk" && p.canli && typeof cocukDurum === "function" ? `${p.yas} yaşında · ${cocukDurum(p)}` : [p.tip !== "pet" ? (p.meslek || (p.yas < 6 ? "" : p.yas < 18 ? "öğrenci" : "")) : p.tur === "kopek" ? "köpek" : "kedi", p.canli ? `${p.yas} yaşında` : `${p.olumYas || p.yas} yaşında vefat etti`].filter(Boolean).join(" · ");
  const uc = p.tip !== "pet" && p.canli && typeof b3Var === "function" && b3Var();
  const h = `<div class="kisi"><span class="buyuk"${uc ? ` role="button" tabindex="0" aria-label="${esc(p.ad)}, yakından gör" data-a="${act(() => b3Kisi(p))}"` : ""}>${kisiAvatar(p)}</span><div><b>${esc(p.ad)} ${p.tip === "pet" ? "" : esc(p.soyad)}</b><span>${esc(iliskiAd(p))}</span><small>${esc(bilgi)}</small>${p.canli ? `<span class="etiket">Yakınlık</span>${bar(p.yakinlik, "yak")}` : ""}</div></div>` + bolum("Ne yapmak istersin?", e.join(""));
  return { b: p.ad, h };
}
function evlenmeTeklifi(p) {
  if (S.bu.teklif) return `${p.ad} bu yıl düşünmek için zaman istedi.`;
  S.bu.teklif = 1;
  if (!sans(0.1 + p.yakinlik / 120)) { yakin(p, -10); st("mutluluk", -8); return `${p.ad} \"Henüz hazır değilim\" dedi. Yüzük cebinde kaldı.`; }
  const sec3 = [
    { a: "Sade nikâh", n: 40000, m: 4, taki: 0 },
    { a: "Düğün salonunda düğün", n: 550000, m: 8, taki: [150, 500] },
    { a: "Kır düğünü", n: 1100000, m: 11, taki: [250, 700] },
    { a: "Lüks otelde düğün", n: 3500000, m: 14, taki: [500, 1800] },
  ];
  sor({ b: "Kabul etti!", m: `${p.ad} \"Evet!\" dedi. Nasıl bir düğün yapacaksınız?`, s: sec3.map((x) => { const n = fx(x.n); return { a: x.a, d: tl(n), kapali: x.n > 40000 && S.para < n, f: () => {
    if (x.n > 40000 && S.para < n) return "Bu düğün için paran yetmiyor.";
    para(-n);
    p.tip = "es"; p.evYil = S.dogum + S.yas;
    p.yakinlik = kis(p.yakinlik + 15);
    if (!p.maas && p.yas >= 22) { const uy = MESLEKLER.filter((m) => m.eg <= 3 && !m.carpan); const m = sec(uy); p.maas = m.maas * (0.8 + Math.random() * 0.6); if (!p.meslek || p.meslek === "öğrenci") p.meslek = m.ad.toLocaleLowerCase("tr"); }
    st("mutluluk", x.m);
    let ek = "";
    if (x.taki) { const t = fx(rnd(x.taki[0], x.taki[1]) * 1000); para(t); ek = ` Takılan altın ve paralarla ${tl(t)} toplandı.`; }
    S.evde = false;
    return { m: `${p.ad} ile evlendiniz!${ek}`, t: "iyi" };
  } }; }) });
  return null;
}

function etkinlikSayfasi() {
  const y = S.yas;
  const L = [];
  const ekle = (grup, o) => { if (o) L.push({ grup, ...o }); };
  if (S.hapis && typeof cezaeviSayfasi === "function") return cezaeviSayfasi();
  ekle("Emeklilik", S.emekli && typeof emekliSayfasi === "function" && { a: "Emekli hayatın", d: emekliOzet(), f: () => sayfaAc(emekliSayfasi) });
  ekle("Beden ve zihin", y >= 4 && { a: "Yürüyüşe çık", d: "Ücretsiz", f: () => yap(() => { const f = azal("yuru"); if (!f) return "Bu yıl ayakların su topladı; biraz dinlen."; st("saglik", Math.round(rnd(2, 4) * f)); st("mutluluk", Math.round(2 * f)); return sec(["Sahil boyunca yürüdün.", "Parkta uzun bir yürüyüş yaptın.", "Mahallenin dar sokaklarında kayboldun."]); }) });
  ekle("Beden ve zihin", y >= 3 && S.beden && { a: "Beden ve alışkanlıklar", d: bedenOzet(), f: () => sayfaAc(bedenSayfasi) });
  ekle("Beden ve zihin", y >= 6 && { a: "Kitap oku", d: "Zekâ artar", f: () => yap(() => { const f = azal("kitap"); if (!f) return "Bu yıl gözlerin kitaplardan yoruldu."; st("zeka", Math.round(rnd(2, 3) * f)); return `${sec(y < 13 ? ["Küçük Prens", "Pinokyo", "Şeker Portakalı", "Define Adası", "Pal Sokağı Çocukları"] : ["İnce Memed", "Tutunamayanlar", "Saatleri Ayarlama Enstitüsü", "Kürk Mantolu Madonna", "Suç ve Ceza", "Yüzyıllık Yalnızlık", "Simyacı", "Beyaz Kale"])} okudun.`; }) });
  ekle("Beden ve zihin", y >= 5 && { a: "Hobiler", d: Object.keys(S.hobi).length ? Object.entries(S.hobi).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => `${YETENEKLER.find((x) => x.id === k).ad} ${HOBI_SEVIYE(v).toLocaleLowerCase("tr")}`).join(", ") : "Müzik, resim, yazı, yemek, satranç, futbol", f: () => sayfaAc(hobiSayfasi) });
  ekle("Beden ve zihin", y >= 12 && { a: "Meditasyon yap", f: () => yap(() => { const f = azal("med"); if (!f) return "Bu yıl zihnin zaten dupduru."; st("mutluluk", Math.round(rnd(3, 6) * f)); return "Derin nefes alıp verdin; dünya biraz yavaşladı."; }) });
  ekle("Beden ve zihin", y >= 18 && S.yas < 40 && !S.bayrak.dil && { a: "Yabancı dil kursu", d: tl(fx(30000)), f: () => yap(() => { para(-fx(30000)); if (sans(0.4 + S.st.zeka / 200)) { S.bayrak.dil = 1; st("zeka", 3); return { m: "İngilizcen ilerledi. Artık iş görüşmelerinde bir adım öndesin.", t: "iyi" }; } st("zeka", 1); return "Kursa gittin ama \"How are you?\"dan ileri gidemedin."; }) });

  const bilinen = S.hastalik.filter((h) => h.bilinen);
  ekle("Sağlık", { a: "Doktora git", d: bilinen.length ? bilinen.map((h) => hastalikAd(h.id)).join(", ") : "Genel kontrol", f: () => sayfaAc(doktorSayfasi) });
  ekle("Sağlık", y >= 10 && typeof ruhSayfasi === "function" && { a: "Ruh sağlığı", d: ruhOzet(), f: () => sayfaAc(ruhSayfasi) });
  ekle("Sağlık", y >= 18 && { a: "Estetik ameliyat", d: tl(fx(180000)), kapali: S.para < fx(180000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(180000)); if (sans(0.1)) { st("gorunus", -10); st("saglik", -10); return "Ameliyat kötü geçti. Aynaya bakamıyorsun."; } st("gorunus", rnd(8, 15)); st("mutluluk", 4); return "Burun estetiği yaptırdın; sonuçtan çok memnunsun."; }) });

  ekle("Yurt dışı", y >= 16 && { a: "Yurt dışı", d: S.gurbet ? `${ek(S.gurbet.ulke, "de")} yaşıyorsun · gez, oku, taşın` : "Gez, Erasmus'a git, göç et", f: () => sayfaAc(yurtdisiSayfasi) });
  ekle("Eğlence", y >= 18 && { a: "Yurt içinde tatile çık", f: () => sayfaAc(tatilSayfasi) });
  ekle("Eğlence", y >= 18 && { a: "Dünya turu", d: `${S.ulkeler.length} ülke gezdin`, f: () => sayfaAc(seyahatSayfasi) });
  ekle("Eğlence", y >= 7 && { a: "Tavla oyna", d: "Zarlar konuşsun", f: () => tavlaBasla() });
  ekle("Eğlence", y >= 6 && { a: "Penaltı atışları", d: "Beş şut, beş kurtarış", kapali: S.bu.penalti ? "Bu yıl oynadın" : null, f: () => penaltiBasla() });
  ekle("Şöhret ve siyaset", y >= 13 && { a: "Sosyal medya", d: `${binlik(S.takipci)} takipçi · ${sohretAd()}`, f: () => sayfaAc(sosyalSayfasi) });
  ekle("Şöhret ve siyaset", y >= 13 && yvSatirB());
  ekle("Şöhret ve siyaset", y >= 18 && { a: "Siyaset", d: S.siyaset ? `${MAKAM[S.siyaset.m].ad} · ${S.siyaset.parti}` : "Partiye katıl, seçim kazan", f: () => sayfaAc(siyasetSayfasi) });
  ekle("Eğlence", y >= 18 && { a: "Geceye çık", f: () => yap(() => { const f = azal("gece"); st("mutluluk", Math.round(rnd(4, 8) * (f || 0.2))); st("saglik", -rnd(1, 3)); if (!canli("sevgili").length && !canli("es").length && sans(0.25)) { setTimeout(() => sayfaAc(sevgiliSayfasi), 0); return "Bir barda biriyle göz göze geldin..."; } return sec(["Arkadaşlarla sabaha kadar dans ettin.", "Bir türkü barında sesin kısılana kadar eşlik ettin.", "Bir konsere gittin; kulakların hâlâ çınlıyor."]); }) });
  ekle("Eğlence", y >= 5 && { a: "Arkadaş edin", f: () => yap(() => { if (S.bu.ark) return "Bu yıl yeterince yeni insanla tanıştın."; S.bu.ark = 1; if (sans(0.6 + S.st.mutluluk / 300 + (kisilikVar("sosyal") ? 0.25 : 0))) { const p = arkadasEkle(); return `${p.ad} ile tanıştın ve hemen kaynaştınız.`; } return "Kimseyle tam kaynaşamadın."; }) });
  ekle("Eğlence", y >= 6 && typeof hayvanlarSayfasi === "function" && { a: "Evcil hayvanlar", d: hayvanOzet(), f: () => sayfaAc(hayvanlarSayfasi) });

  const bos = !canli("sevgili").length && !canli("es").length;
  ekle("Aşk", y >= 15 && bos && { a: "Sevgili ara", f: () => sayfaAc(sevgiliSayfasi) });

  ekle("Resmî işler", y >= 30 && canli("cocuk").length && typeof vasiyetSayfasi === "function" && { a: "Vasiyet", d: vasiyetOzet(), f: () => sayfaAc(vasiyetSayfasi) });
  ekle("Resmî işler", y >= 18 && !S.ehliyet && { a: S.surucu ? "Sürücü kursu" : "Sürücü kursuna yazıl", d: S.surucu ? (S.surucu.yazili ? "Direksiyon sınavı seni bekliyor" : "Yazılı sınav seni bekliyor") : tl(fx(32000)), f: () => sayfaAc(kursSayfasi) });
  ekle("Resmî işler", y >= 18 && { a: S.gurbet ? "Türkiye'ye dön" : "Başka bir şehre taşın", d: S.gurbet ? "Bir şehir seç; gurbet biter" : null, f: () => sayfaAc(sehirSayfasi) });
  ekle("Resmî işler", y >= 18 && S.para > fx(5000) && { a: "Bağış yap", d: tl(fx(5000)), f: () => yap(() => { para(-fx(5000)); S.karma += 3; st("mutluluk", 3); return `${sec(["Bir köy okuluna", "Hayvan barınağına", "Afet bölgesine", "Bir öğrenci bursuna"])} bağış yaptın.`; }) });

  ekle("Şans oyunları", y >= 18 && { a: "Kumarhane", d: salonOzet(), kapali: kumarKapali(), f: () => sayfaAc(salonSayfasi) });
  ekle("Şans oyunları", y >= 18 && typeof kumarSayfasi === "function" && { a: "Şans oyunları", d: kumarOzet(), f: () => sayfaAc(kumarSayfasi) });

  ekle("Yasa dışı", y >= 14 && typeof sucSayfasi === "function" && { a: "Suç dünyası", d: sucOzet(), cls: "tehlike", f: () => sayfaAc(sucSayfasi) });
  return etkinlikListesi(L);
}
function etkinlikListesi(L) {
  const gruplar = [...new Set(L.map((x) => x.grup))];
  return { b: "Etkinlikler", h: gruplar.map((g) => bolum(g, L.filter((x) => x.grup === g).map(satir).join(""))).join("") };
}
function suc(ad, p, kazanc, ceza) {
  S.karma -= 4;
  if (sans(p)) { const y = rnd(ceza[0], ceza[1]); hapse(y, ad); return { m: `Polis seni suçüstü yakaladı. ${ad[0].toLocaleUpperCase("tr") + ad.slice(1)} suçundan ${y} yıl hapis cezası aldın.`, t: "kotu" }; }
  para(kazanc); st("mutluluk", 2);
  return `İşi temiz bitirdin: ${tl(kazanc)} cebinde. Ama her siren sesinde yüreğin ağzına geliyor.`;
}
function piyango() {
  const n = fx(200); para(-n);
  const r = Math.random();
  if (r < 1 / 30000) { const k = fx(rnd(80, 250) * 1e6); para(k); rozetVer("piyango"); st("mutluluk", 30); return { m: `BÜYÜK İKRAMİYE! Bilet numaran tuttu: ${tl(k)} kazandın!`, t: "iyi" }; }
  if (r < 1 / 400) { const k = fx(rnd(20, 300) * 1000); para(k); st("mutluluk", 10); return { m: `Biletine ${tl(k)} ikramiye çıktı!`, t: "iyi" }; }
  if (r < 0.1) { para(n); return "Amorti çıktı; paranı geri aldın."; }
  return "Biletine bir şey çıkmadı. \"Seneye kesin\" dedin.";
}
function doktorSayfasi() {
  const l = [];
  const bilinen = S.hastalik.filter((h) => h.bilinen);
  for (const h of bilinen) {
    const d = HASTALIKLAR.find((x) => x.id === h.id);
    if (d.nakil) continue; // yalnız organ nakliyle iyileşir (hastane.js)
    const ucret = fx((10000 + d.zor * 140000) * (S.ssig ? 0.3 : 1));
    const tedavi = (p, para2, yer) => yap(() => { if (S.bu["t" + h.id]) return `${d.ad} için bu yıl zaten tedavi gördün.`; S.bu["t" + h.id] = 1; if (para2) para(-para2); if (sans(p)) { S.hastalik = S.hastalik.filter((x) => x !== h); st("saglik", rnd(3, 8)); return { m: `${yer} ${d.ad.toLocaleLowerCase("tr")} tedavin başarılı oldu.`, t: "iyi" }; } st("mutluluk", -3); return `${yer} tedavi gördün ama ${d.ad.toLocaleLowerCase("tr")} geçmedi.`; });
    l.push(bolum(d.ad, [
      satir({ a: "Devlet hastanesi", d: "Ücretsiz · uzun kuyruk", f: () => tedavi((1 - d.zor) * 0.7, 0, "Devlet hastanesinde") }),
      satir({ a: "Özel hastane", d: tl(ucret), kapali: S.para < ucret ? "Paran yetmiyor" : null, f: () => tedavi(Math.min(0.95, (1 - d.zor) * 0.95 + 0.1), ucret, "Özel hastanede") }),
      satir({ a: "Aktardan bitki çayı", d: tl(fx(600)), f: () => tedavi(0.04, fx(600), "Bitki çaylarıyla") }),
    ].join("")));
  }
  l.push(bolum("Genel", satir({ a: "Check-up yaptır", d: "Gizli hastalıkları bulur", f: () => yap(() => { if (S.bu.check) return "Bu yıl zaten tahlil yaptırdın."; S.bu.check = 1; const gizli = S.hastalik.find((h) => !h.bilinen); if (gizli) { gizli.bilinen = 1; return `Tahliller bir şey buldu: ${hastalikAd(gizli.id)}.`; } st("saglik", 2); return "Tahlillerin temiz çıktı."; }) })));
  return { b: "Doktor", h: (bilinen.length ? "" : '<p class="not">Bilinen bir hastalığın yok.</p>') + l.join("") };
}
function tatilSayfasi() {
  const T = [
    { a: "Karadeniz yaylaları", n: 22000, m: 6, s: 2 }, { a: "Kapadokya'da balon turu", n: 30000, m: 7, s: 0 },
    { a: "Bodrum'da bir hafta", n: 60000, m: 9, s: 1 }, { a: "Antalya'da her şey dahil", n: 75000, m: 9, s: 1 }, { a: "Doğu Ekspresi ile Kars", n: 40000, m: 8, s: 0 },
  ];
  return { b: "Tatil", h: bolum("Nereye gidelim?", T.map((t) => { const n = fx(t.n); return satir({ a: t.a, r: tl(n), kapali: S.para < n ? "Paran yetmiyor" : null, f: () => yap(() => { para(-n); if (t.yd) S.bayrak.yurtdisi = (S.bayrak.yurtdisi || 0) + 1; const f = azal("tatil"); st("mutluluk", Math.round(t.m * (f || 0.2))); st("saglik", t.s); if (canli("es")[0]) yakin(canli("es")[0], 8); return `${t.a} tatilinden döndün. ${sec(["Bavulun hediyelerle doldu.", "Yüzlerce fotoğraf çektin.", "Telefonu hiç açmadın.", "Bir daha dönmek istemedin."])}`; }) }); }).join("")) };
}
function sehirSayfasi() {
  return { b: "Taşın", h: bolum("Hangi şehre?", SEHIRLER.filter((c) => c.ad !== S.sehir).map((c) => satir({ a: c.ad, d: `Kira çarpanı ×${NF1.format(c.k)}`, f: () => yap(() => { gurbetBitir(); S.sehir = c.ad; S.evde = false; if (S.is && !S.is.yarim) S.is.perf = kis(S.is.perf - 5); st("mutluluk", 3); return `Eşyalarını toplayıp ${ek(c.ad, "e")} taşındın.`; }) })).join("")) };
}
let adayP = null;
function sevgiliSayfasi() {
  if (canli("sevgili").length || canli("es").length) return iliskiSayfasi();
  if (!adayP || adayP.sahip !== S.id + "-" + S.yas) { adayP = aday(); adayP.sahip = S.id + "-" + S.yas; }
  const a = adayP;
  const t = (v, l) => `<button class="btn kucuk ${S.tercih === v ? "ana" : ""}" data-a="${act(() => { S.tercih = v; adayP = null; sayfaCiz(); })}">${l}</button>`;
  const h = `<div class="tercih"><span>Kimi arıyorsun?</span>${t("K", "Kadın")}${t("E", "Erkek")}${t("H", "Fark etmez")}</div>
  <div class="kisi aday"><span class="buyuk">${avatar(a.gor, a.yas, a.cins, { mutluluk: 70 })}</span><div><b>${esc(a.ad)} ${esc(a.soyad)}</b><span>${a.yas} yaşında · ${esc(a.meslek)}</span>
  <span class="etiket">Görünüş</span>${bar(a.gorunus, "gorunus")}<span class="etiket">Zekâ</span>${bar(a.zeka, "zeka")}</div></div>
  <div class="tuslar yan"><button class="btn ana" data-a="${act(() => yap(() => { if (S.bu.flort >= 4) return "Bu yıl yeterince reddedildin; biraz ara ver."; S.bu.flort = (S.bu.flort || 0) + 1; const p = 0.3 + (typeof stilEt === "function" ? stilEt("bulus") * 0.02 : 0) + (S.st.gorunus - a.gorunus) / 160 + (S.st.mutluluk - 50) / 300 + (S.para > fx(500000) ? 0.06 : 0); if (sans(kis(p, 0.08, 0.85))) { const k = kisiEkle({ tip: "sevgili", cins: a.cins, ad: a.ad, soyad: a.soyad, yas: a.yas, gor: a.gor, gorunus: a.gorunus, zeka: a.zeka, meslek: a.meslek, yakinlik: rnd(55, 75) }); if (a.maasId) k.maas = meslekBul(a.maasId).maas; adayP = null; st("mutluluk", 8); sayfaKapat(); return { m: `${a.ad} çıkma teklifini kabul etti! Artık sevgilisiniz.`, t: "iyi" }; } adayP = null; st("mutluluk", -3); return `${a.ad} kibarca reddetti.`; }))}">Çıkma teklif et</button>
  <button class="btn" data-a="${act(() => { if ((S.bu.bak || 0) >= 6) { tost("Bu yıl çevrende kimse kalmadı"); return; } S.bu.bak = (S.bu.bak || 0) + 1; adayP = null; sayfaCiz(); })}">Başkasına bak</button></div>`;
  return { b: "Sevgili ara", h };
}

/* ================= Ölüm ekranı ve devam ================= */
function olumEkrani() {
  const el = $("olum");
  el.dataset.acik = "1";
  const cocuklar = canli("cocuk");
  const es = aile("es").slice(-1)[0];
  const sat = [
    ["Meslek", sonMeslek()], ["Eğitim", EGITIM_AD[S.egitim] + (S.bolum ? `, ${bolumAd(S.bolum)}` : "")], ["Servet", tl(netServet())],
    ["Eş", es ? `${es.ad} ${es.soyad}` : aile("eski").some((p) => p.eskiEs) ? "Boşanmış" : "Hiç evlenmedi"], ["Çocuk", aile("cocuk").length ? aile("cocuk").map((c) => c.ad).join(", ") : "Yok"],
    ...(S.bayrak.makam ? [["Makam", MAKAM[S.bayrak.makam].ad]] : []),
    ...(S.ynGec && S.ynGec.yasa ? [["Çıkardığın yasa", S.ynGec.yasa]] : []),
    ...(S.takipci >= 1e4 ? [["Takipçi", binlik(S.takipci)]] : []),
    ["Hedefler", (S.hedefler || []).map((h) => (h.tamam ? "✓ " : "✗ ") + ((HEDEFLER.find((x) => x.id === h.id) || {}).ad || "")).join(" · ") || "—"],
  ];
  el.innerHTML = `<div class="tas">
    <div class="tas-av">${avatar(S.gor, S.yas, S.cins, { olu: true, bg: "#2a2e3d" })}</div>
    <h2>${esc(S.ad)} ${esc(S.soyad)}</h2><p class="tarih">${S.dogum} – ${S.olumYil}</p>
    <p class="soz">“${esc(S.soz || "")}”</p>
    <p class="neden">${S.yas} yaşında, ${esc(S.olumSebep.startsWith("uykusunda") ? S.olumSebep : S.olumSebep + " nedeniyle")} aramızdan ayrıldı.</p>
    <dl>${sat.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
    <div class="tuslar">${typeof raporEkrani === "function" ? `<button class="btn rapor-btn" data-a="${act(() => raporEkrani())}">Ömür raporunu gör</button>` : ""}${cocuklar.length ? `<button class="btn ana" data-a="${act(() => cocukSec())}">Çocuğunla devam et</button>` : ""}
    <button class="btn ${cocuklar.length ? "" : "ana"}" data-a="${act(() => { el.hidden = true; delete el.dataset.acik; girisAc(true); })}">Yeni bir hayat</button>
    <button class="btn duz" data-a="${act(() => { el.hidden = true; delete el.dataset.acik; S.olumGoruldu = true; ciz(); })}">Günlüğe bak</button></div></div>`;
  el.hidden = false;
}
function cocukSec() {
  const c = canli("cocuk");
  const es = canli("es")[0], toplam = Math.max(0, Math.round(netServet() * (es ? 0.5 : 1)));
  const vas = typeof vasiyetOzet === "function" ? vasiyetOzet() : "Eşit paylaşım";
  sor({ b: "Kiminle devam edelim?", m: `Vasiyet: ${vas.toLocaleLowerCase("tr")}. Çocuğun eşi, çocukları ve işi seninle gelir.`, s: c.map((k) => ({ a: `${k.ad} ${k.soyad}`, d: `${k.yas} yaşında${typeof cocukDurum === "function" ? " · " + cocukDurum(k) : k.meslek ? " · " + k.meslek : ""}${typeof mirasPayi === "function" ? ` · miras ${kisaTL(mirasPayi(k, toplam))}` : ""}`, direkt: true, f: () => devam(k) })).concat([{ a: "Vazgeç", direkt: true, f: () => olumEkrani() }]) });
  $("olum").hidden = true; delete $("olum").dataset.acik;
}
function devam(c) {
  const eski = S;
  const n = canli("cocuk").length;
  const es = canli("es")[0];
  const toplam = Math.max(0, Math.round(netServet() * (es ? 0.5 : 1)));
  const miras = typeof mirasPayi === "function" ? mirasPayi(c, toplam) : Math.round(toplam / n);
  const kardesler = canli("cocuk").filter((k) => k !== c);
  const eskiMeslek = sonMeslek();
  const eskiServet = netServet();
  yeniHayatBos();
  Object.assign(S, {
    ad: c.ad, soyad: c.soyad, cins: c.cins, dogum: eski.dogum + eski.yas - c.yas, yas: c.yas, sehir: eski.sehir,
    sinif: miras / eski.fiyat > 8e6 ? "varlikli" : miras / eski.fiyat > 600000 ? "orta" : "dar",
    st: { saglik: rnd(70, 98), mutluluk: rnd(35, 65), zeka: kis(c.zeka), gorunus: kis(c.gorunus) },
    fiyat: eski.fiyat, enf: eski.enf, altinR: eski.altinR, nesil: eski.nesil + 1, gor: c.gor, tercih: c.cins === "E" ? "K" : "E",
    askerlik: c.cins === "E" ? (c.yas >= 22 ? "yapildi" : "yok") : "muaf", evde: c.yas < 18, aileServet: es ? Math.round((toplam / eski.fiyat) * 0.7) : 0, ehliyet: c.yas >= 20 && sans(0.7),
  });
  S.egitim = c.egitim || (c.yas >= 18 ? 3 : c.yas >= 14 ? 2 : c.yas >= 10 ? 1 : 0);
  S.bolum = c.bolum || null;
  if (c.isId) { const m = meslekBul(c.isId); S.is = { id: m.id, unvan: m.un[0], kurum: sec(m.kurum), sv: 0, maas: m.maas, perf: 55, yil: Math.max(0, c.yas - 23), yarim: false }; S.calismaYil = S.is.yil; }
  if (c.yas >= 6 && c.yas < 18) {
    const tur = c.yas < 10 ? "ilk" : c.yas < 14 ? "orta" : "lise";
    S.okul = { tur, ad: okulAdi(tur === "ilk" ? "İlkokulu" : tur === "orta" ? "Ortaokulu" : "Anadolu Lisesi"), notu: kis(c.zeka * 0.7 + 15), sinif: c.yas - 5, lise: tur === "lise" ? "mahalle" : undefined };
  }
  kisiEkle({ tip: eski.cins === "K" ? "anne" : "baba", cins: eski.cins, ad: eski.ad, soyad: eski.soyad, yas: eski.yas, gor: eski.gor, canli: false, olumYas: eski.yas, yakinlik: c.yakinlik, meslek: eskiMeslek.toLocaleLowerCase("tr") });
  if (es) kisiEkle({ tip: es.cins === "K" ? "anne" : "baba", cins: es.cins, ad: es.ad, soyad: es.soyad, yas: es.yas, gor: es.gor, yakinlik: rnd(55, 90), meslek: es.meslek });
  kardesler.forEach((k) => kisiEkle({ tip: "kardes", cins: k.cins, ad: k.ad, soyad: k.soyad, yas: k.yas, gor: k.gor, yakinlik: k.yakinlik, meslek: k.meslek, zeka: k.zeka, gorunus: k.gorunus }));
  S.para = miras;
  ozellikKur(S);
  S.atalar = [...(eski.atalar || []), { ad: eski.ad, soyad: eski.soyad, cins: eski.cins, gor: eski.gor, dogum: eski.dogum, olum: eski.olumYil, yas: eski.yas, meslek: eskiMeslek, nesil: eski.nesil, servet: eskiServet }];
  S.log = [];
  kayit(`${S.dogum + S.yas}`, "baslik");
  kayit(`${eski.cins === "K" ? "Annen" : "Baban"} ${eski.ad} ${eski.soyad} ${eski.yas} yaşında hayatını kaybetti. Hayata ${S.ad} olarak devam ediyorsun.`, "sistem");
  if (miras) kayit(`Mirastan payına ${tl(miras)} düştü.`, "para");
  if (typeof devamAktar === "function") devamAktar(c);
  rozetVer("nesil");
  kaydet();
  oyunAc();
}
function yeniHayatBos() {
  const sinif = AILE_SINIF[1];
  S = { v: 1, nid: 0, ad: "", soyad: "", cins: "E", dogum: 2026, yas: 0, sehir: "İstanbul", sinif: sinif.id, st: { saglik: 80, mutluluk: 60, zeka: 50, gorunus: 50 }, para: 0, fiyat: 1, enf: 0.3, altinR: 1, karma: 0, egitim: 0, bolum: null, uniP: 0, okul: null, hazirlik: 0, is: null, gecmis: [], calismaYil: 0, emekli: null, askerlik: "muaf", ehliyet: false, sabika: 0, hapis: null, hastalik: [], kisiler: [], varlik: [], altin: 0, log: [], bu: {}, bayrak: {}, evde: true, tercih: "E", olu: false, nesil: 1, torun: 0, aileServet: 0, id: Date.now() };
}

/* ================= Giriş ekranı ================= */
function girisAc(yeniForm) {
  kuyruk.length = 0;
  $("dlg").hidden = true;
  $("oyun").hidden = true;
  $("olum").hidden = true;
  const el = $("giris");
  el.hidden = false;
  const kayitli = yukle(KAYIT, null);
  const devamVar = kayitli && !kayitli.olu;
  const aile = $("giris-aile");
  if (!aile.children.length) {
    const kisiler = [[sec(["E", "K"]), 34], [sec(["E", "K"]), 7], [sec(["E", "K"]), 74]];
    aile.innerHTML = kisiler.map(([c, y], i) => `<div>${avatar(gorunusUret(c), y, c, { mutluluk: 90, bg: ["#3a2f7d", "#1d4f7a", "#5b2a6e"][i] })}</div>`).join("");
  }
  if (yeniForm) return formAc();
  $("giris-ic").innerHTML = `
    <span class="rozetcik"><i></i>Hayat simülasyonu</span>
    <h1>Ömür</h1>
    <p class="alt">Bir hayatı yıl yıl yaşa: doğ, büyü, LGS'ye ve YKS'ye gir, âşık ol, iş bul, ev al, torun sev. Her seçim bir iz bırakır.</p>
    <div class="tuslar">
      ${typeof yuvaKartlari === "function" ? yuvaKartlari() : ""}${devamVar && typeof yuvaKartlari !== "function" ? `<button class="btn ana buyuk" id="g-devam" data-a="${act(() => { S = kayitli; S.bu = S.bu || {}; oyunAc(); })}">Devam et<small>${esc(kayitli.ad)} ${esc(kayitli.soyad)} · ${kayitli.yas} yaşında</small></button>` : ""}
      <button class="btn ${devamVar ? "" : "ana"} buyuk" id="g-yeni" data-a="${act(() => (typeof yuvaliBasla === "function" ? yuvaliBasla(formAc) : formAc()))}">Yeni hayat<small>Adını, şehrini sen seç</small></button>
      <button class="btn buyuk" id="g-rastgele" data-a="${act(() => { const f = () => { yeniHayat(); kaydet(); oyunAc(); }; typeof yuvaliBasla === "function" ? yuvaliBasla(f) : f(); })}">Rastgele doğ<small>Kader seçsin</small></button>
      <div class="ikili"><button class="btn" id="g-mezar" data-a="${act(mezarAc)}">Mezarlık</button><button class="btn" id="g-rozet" data-a="${act(rozetAc)}">Rozetler</button></div>
    </div>
    <p class="dipnot">Bir oyundur; kişiler, kurumlar ve olaylar kurgudur.</p>`;
}
function formAc() {
  const cins = sec(["E", "K"]);
  const f = { cins, ad: adSec(cins), soyad: sec(SOYADLAR), sehir: agirlikli(SEHIRLER).ad };
  $("giris-ic").innerHTML = `
    <h1 class="kucuk">Yeni hayat</h1>
    <form id="form" class="form" novalidate>
      <fieldset class="cins"><legend>Cinsiyet</legend>
        <label><input type="radio" name="cins" id="f-e" value="E" ${f.cins === "E" ? "checked" : ""}><span>Erkek</span></label>
        <label><input type="radio" name="cins" id="f-k" value="K" ${f.cins === "K" ? "checked" : ""}><span>Kadın</span></label>
      </fieldset>
      <label for="f-ad">Ad</label><input id="f-ad" maxlength="20" value="${esc(f.ad)}" autocomplete="off">
      <label for="f-soyad">Soyad</label><input id="f-soyad" maxlength="20" value="${esc(f.soyad)}" autocomplete="off">
      <label for="f-sehir">Doğduğun şehir</label>
      <select id="f-sehir">${SEHIRLER.map((c) => `<option ${c.ad === f.sehir ? "selected" : ""}>${c.ad}</option>`).join("")}</select>
      <div class="tuslar yan"><button type="button" class="btn" data-a="${act(() => { const c = document.querySelector('input[name="cins"]:checked').value; $("f-ad").value = adSec(c); $("f-soyad").value = sec(SOYADLAR); $("f-sehir").value = agirlikli(SEHIRLER).ad; })}">Rastgele</button>
      <button type="submit" class="btn ana">Doğ</button></div>
      <button type="button" class="btn duz" data-a="${act(() => girisAc())}">Geri</button>
    </form>`;
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = document.querySelector('input[name="cins"]:checked').value;
    const ad = $("f-ad").value.trim() || adSec(c), soyad = $("f-soyad").value.trim() || sec(SOYADLAR);
    yeniHayat({ cins: c, ad, soyad, sehir: $("f-sehir").value });
    kaydet(); oyunAc();
  });
  document.querySelectorAll('input[name="cins"]').forEach((r) => r.addEventListener("change", () => { $("f-ad").value = adSec(r.value); }));
}
function mezarAc() {
  const mz = yukle(MEZAR, []);
  $("giris-ic").innerHTML = `<h1 class="kucuk">Mezarlık</h1>
    ${mz.length ? `<div class="mezarlar">${mz.map((m) => `<div class="mezar"><span class="mini">${avatar(m.gor, m.yas, m.cins, { olu: true, bg: "#2a2e3d" })}</span><div><b>${esc(m.ad)} ${esc(m.soyad)}</b><small>${m.dogum}–${m.olum} · ${m.yas} yaşında · ${esc(m.sebep)}</small><small>${esc(m.meslek)} · ${tl(m.servet)}${m.nesil > 1 ? ` · ${m.nesil}. kuşak` : ""}</small></div></div>`).join("")}</div>` : '<p class="alt">Henüz kimse burada yatmıyor. Uzun ömürler!</p>'}
    <button class="btn" data-a="${act(() => girisAc())}">Geri</button>`;
}
function rozetAc() {
  const r = yukle(ROZET, []);
  $("giris-ic").innerHTML = `<h1 class="kucuk">Rozetler</h1><p class="alt">${r.length} / ${ROZETLER.length} rozet açıldı. Rozetler bütün hayatların boyunca birikir.</p>
    <div class="rozetler">${ROZETLER.map((z) => `<div class="rozet ${r.includes(z.id) ? "acik" : ""}"><i>${r.includes(z.id) ? "★" : "☆"}</i><b>${esc(z.ad)}</b><small>${esc(z.acik)}</small></div>`).join("")}</div>
    <button class="btn" data-a="${act(() => girisAc())}">Geri</button>`;
}
function oyunAc() {
  $("giris").hidden = true;
  $("olum").hidden = true;
  delete $("olum").dataset.acik;
  $("oyun").hidden = false;
  cizilen = -1;
  ciz(true);
  if (S.olu) olumEkrani();
  else if (S.okul && S.okul.tur === "lgs" && !kuyruk.length) lgsSecim(S.bayrak.lgs || 300);
}

/* ================= Menü (üst sağ) ================= */
function menuSayfasi() {
  const mz = yukle(MEZAR, []);
  return { b: "Menü", h: bolum("Oyun", [
    satir({ a: "Hayat özeti", d: `${S.nesil}. kuşak · ${EGITIM_AD[S.egitim]}`, f: () => sayfaAc(ozetSayfasi) }),
    satir({ a: "Hayat grafiği", d: "Yıllara göre sağlık, mutluluk, zekâ, görünüş ve servet", f: () => sayfaAc(grafikSayfasi) }),
    satir({ a: "Soy ağacı", d: `${S.nesil}. kuşak · ${S.atalar.length} ata`, f: () => sayfaAc(typeof soyAgaciSayfasi === "function" ? soyAgaciSayfasi : soyAgaci) }),
    typeof gundemSayfasi === "function" ? satir({ a: "Ülke gündemi", d: `${S.ulke && S.ulke.salgin ? "Salgın dönemi" : DURUM_AD[(S.ulke && S.ulke.durum) || "normal"]} · deprem hazırlığı`, f: () => sayfaAc(gundemSayfasi) }) : "",
    satir({ a: "Hedefler ve hayaller", d: `${hedefOzet()} hedef${S.hayal && typeof hayalBul === "function" && hayalBul() ? ` · hayal: ${hayalBul().ad.toLocaleLowerCase("tr")}` : ""}`, f: () => sayfaAc(hedefSayfasi) }),
    typeof rozetSayfasi === "function" ? satir({ a: "Rozetler", d: `${yukle(ROZET, []).length} / ${ROZETLER.length} açıldı`, f: () => sayfaAc(rozetSayfasi) }) : "",
    typeof yuvaSayfasi === "function" ? satir({ a: "Kayıt yuvaları", d: `${yuvalar().filter((x) => x.s).length} / ${YUVA_SAYI} dolu${S._yuva ? ` · bu hayat ${S._yuva}. yuvada` : ""}`, f: () => sayfaAc(yuvaSayfasi) }) : "",
    satir({ a: "Ses efektleri", d: "Yıl geçişleri ve sonuçlar için kısa sesler", r: sesAcik() ? "Açık" : "Kapalı", ok: false, f: () => { yaz("omur_ses", !sesAcik()); ses("tik"); sayfaYenile(); } }),
    b3Var() ? satir({ a: "Canlı sahneler", d: "Düğün, doğum, mezuniyet gibi anlar üç boyutlu oynar", r: cnAcik() ? "Açık" : "Kapalı", ok: false, f: () => { yaz(CN_ANAHTAR, !cnAcik()); ses("tik"); sayfaYenile(); } }) : "",
    b3Var() ? satir({ a: "3B görünüm", d: "Oyun takılırsa Hafif'i seç", r: b3Kad.sec == null ? "Otomatik" : B3_KADEME[b3Kad.sec].ad, ok: false, f: () => { b3KademeSec(b3Kad.sec == null ? 0 : b3Kad.sec > 1 ? null : b3Kad.sec + 1); ses("tik"); sayfaYenile(); } }) : "",
    typeof clVar === "function" && clVar() ? satir({ a: "Akıllı cevaplar", d: "Karşındakilerin sözlerini Claude yazar, senin Claude kullanımından harcar", r: cl.ac === 1 ? "Açık" : "Kapalı", ok: false, f: () => clDegis(cl.ac !== 1) }) : "",
    satir({ a: "Ana menüye dön", d: "Hayatın kayıtlı kalır", f: () => { sayfaKapat(); girisAc(); } }),
    satir({ a: "Bu hayatı bitir", d: "Yeni bir hayata başla", cls: "tehlike", f: () => sor({ b: "Yeni hayat", m: "Bu hayat silinecek. Emin misin?", s: [{ a: "Evet, yeni hayat", direkt: true, f: () => { try { localStorage.removeItem(KAYIT); } catch (e) {} if (S && S._yuva && typeof yuvaSil === "function") yuvaSil(S._yuva); S = null; sayfaKapat(); girisAc(true); } }, { a: "Vazgeç" }] }) }),
  ].join("")) + bolum("Hakkında", `<p class="not">Fiyatlar 2026 Türk lirasıyla sabittir; enflasyon yoktur. Kayıt bu tarayıcıda tutulur. Mezarlıkta ${mz.length} hayat var.</p>` + satir({ a: "Fotoğraf kaynakları", d: "Araba fotoğraflarını çekenler ve lisansları", f: () => sayfaAc(otoKaynakSayfasi) })) };
}
function ozetSayfasi() {
  const rows = [
    ["Doğum", `${S.dogum}, ${S.sehir}`], ["Eğitim", EGITIM_AD[S.egitim] + (S.bolum ? ` · ${bolumAd(S.bolum)}` : "")],
    ["LGS", S.bayrak.lgs ? NF.format(S.bayrak.lgs) : "—"], ["YKS", S.bayrak.yks ? NF.format(S.bayrak.yks) : "—"],
    ["Askerlik", { yok: "Yapılmadı", yapildi: "Yapıldı", bedelli: "Bedelli", muaf: "Yok" }[S.askerlik]], ["Ehliyet", S.ehliyet ? "Var" : "Yok"],
    ["Çalışma yılı", S.calismaYil], ["Sabıka", S.sabika ? `${S.sabika} kayıt` : "Temiz"],
    ["Bilinen hastalıklar", S.hastalik.filter((h) => h.bilinen).map((h) => hastalikAd(h.id)).join(", ") || "Yok"], ["Torun", S.torun || 0],
    ["Mizaç", S.kisilik.map((k) => `${kisilikAd(k)} (${KISILIK.find((x) => x.id === k).acik.toLocaleLowerCase("tr")})`).join(", ")],
    ["Yaşadığı yer", yerAd()],
    ["Doğal yetenek", S.yetenek && S.yetenek.bilinen ? YETENEKLER.find((y) => y.id === S.yetenek.id).ad : "Henüz keşfedilmedi"],
    ["Hobiler", Object.entries(S.hobi).filter(([, v]) => v >= 15).map(([k, v]) => `${YETENEKLER.find((y) => y.id === k).ad} (${HOBI_SEVIYE(v).toLocaleLowerCase("tr")})`).join(", ") || "—"],
    ["Hayat hedefleri", hedefOzet()],
    ["Takipçi", `${binlik(S.takipci)} · ${sohretAd()}`],
    ["Siyaset", S.siyaset ? `${MAKAM[S.siyaset.m].ad} · ${S.siyaset.parti}` : S.bayrak.makam ? `Eski ${MAKAM[S.bayrak.makam].ad.toLocaleLowerCase("tr")}` : "—"],
    ["Gezilen ülkeler", S.ulkeler.length ? S.ulkeler.map((u) => (ULKELER.find((x) => x.id === u) || { ad: u }).ad).join(", ") : "—"],
  ];
  return { b: "Hayat özeti", h: `<div class="liste">${satir({ a: "Hayat grafiği", d: "Yıllara göre değişimi gör", f: () => sayfaAc(grafikSayfasi) })}</div><dl class="dl">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl>` };
}

/* ================= Başlat ================= */
function bagla() {
  $("btnYas").addEventListener("click", () => { if (S && S.olu) { S.olumGoruldu = false; olumEkrani(); } else yasIlerlet(); });
  $("nav-okul").addEventListener("click", (e) => { navAc(e.currentTarget, kariyerSayfasi); });
  $("nav-varlik").addEventListener("click", (e) => { navAc(e.currentTarget, varlikSayfasi); });
  $("nav-iliski").addEventListener("click", (e) => { navAc(e.currentTarget, iliskiSayfasi); });
  $("nav-etkinlik").addEventListener("click", (e) => { navAc(e.currentTarget, etkinlikSayfasi); });
  $("menuBtn").addEventListener("click", () => sayfaAc(menuSayfasi, true));
  $("telBtn").addEventListener("click", () => { if (S && !S.olu) cepAc(); });
  $("cuzdan").addEventListener("click", () => { if (!S.olu) navAc($("nav-varlik"), varlikSayfasi); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!$("sheet").hidden && !kuyruk.length) sayfaGeri(); }
    if ((e.key === " " || e.key === "Enter") && e.target === document.body && !$("oyun").hidden && $("sheet").hidden && !kuyruk.length) { e.preventDefault(); yasIlerlet(); }
  });
}
function navAc(btn, fn) {
  if (S.olu) return;
  const acik = btn.classList.contains("on") && !$("sheet").hidden;
  sayfaKapat();
  if (acik) return;
  btn.classList.add("on");
  sayfaAc(fn, true);
}
function basla(veri) {
  bagla();
  const h = window.claude && window.claude.hot;
  if (h && h.snapshot) h.snapshot(() => ({ S }));
  const s = (veri && veri.S) || yukle(KAYIT, null);
  if (s && s.v === 1) { S = s; S.bu = S.bu || {}; ozellikKur(S); }
  if (S && !S.olu && veri && veri.S) oyunAc(); else girisAc();
}
