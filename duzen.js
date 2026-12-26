"use strict";
/* Menü düzeni: uzun sayfaları sekmelere ayırır, benzer satırları aynı başlık altında toplar.
   Diğer modüller sayfalara satır eklemeye devam eder; bu dosya en son çalışır ve hazır HTML'i yeniden dizer. */

const SEKME = {};
/* sayfa HTML'ini parçala: { bas: başlıktan önceki ögeler, bol: [{ b, satir: [{ ad, html, kapali, tehlike, soluk }], ek }] } */
function sayfaParcala(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  const bas = [], bol = [];
  let b = null;
  for (const el of t.content.children) {
    if (el.tagName === "H3") { b = { b: el.textContent, satir: [], ek: "" }; bol.push(b); continue; }
    if (el.classList.contains("liste")) {
      if (!b) { b = { b: "", satir: [], ek: "" }; bol.push(b); }
      for (const s of el.children) {
        const ad = s.querySelector(".st-m b");
        b.satir.push({ ad: ad ? ad.textContent : "", html: s.outerHTML, kapali: s.hasAttribute("aria-disabled"), tehlike: s.classList.contains("tehlike"), soluk: s.classList.contains("soluk") });
      }
      continue;
    }
    if (b) b.ek += el.outerHTML; else bas.push(el.outerHTML);
  }
  return { bas: bas.join(""), bol };
}
const bolumHam = (b, ic) => (ic ? `${b ? `<h3>${esc(b)}</h3>` : ""}<div class="liste">${ic}</div>` : "");

/* ayrı işlev: kapanış yalnızca iki kısa metin tutsun, sayfa içeriğini değil */
function sekmeAct(sayfa, id) { return act(() => { SEKME[sayfa] = id; sayfaCiz(); }); }
/* sekmeler: [{ id, ad, h }] — az satır varsa sekmesiz, alt alta gösterilir */
function sekmeli(sayfa, bas, L, satirSayisi) {
  L = L.filter((x) => x.h);
  if (L.length < 2 || satirSayisi <= 8) return bas + L.map((x) => x.h).join("");
  const sec0 = L.some((x) => x.id === SEKME[sayfa]) ? SEKME[sayfa] : L[0].id;
  return `<div class="sekmeler" role="tablist">${L.map((x) => `<button class="sekme${x.id === sec0 ? " on" : ""}" role="tab" aria-selected="${x.id === sec0}" data-a="${sekmeAct(sayfa, x.id)}">${esc(x.ad)}</button>`).join("")}</div>`
    + bas + L.map((x) => `<div class="sekme-ic" role="tabpanel"${x.id === sec0 ? "" : " hidden"}>${x.h}</div>`).join("");
}
/* kural(bölüm, satır) → [sekme, yeni başlık]; sira: bölüm başlıklarının sırası */
function yenidenDiz(sayfa, html, sekmeler, kural, sira = []) {
  const P = sayfaParcala(html), G = new Map();
  let n = 0;
  const kutu = (sk, b) => { const k = sk + "|" + b; if (!G.has(k)) G.set(k, { sk, b, satir: [], ek: "" }); return G.get(k); };
  for (const b of P.bol) {
    let son = null;
    for (const s of b.satir) { const [sk, ad] = kural(b.b, s); son = kutu(sk, ad == null ? b.b : ad); son.satir.push(s); n++; }
    if (b.ek) { if (!son) { const [sk, ad] = kural(b.b, { ad: "" }); son = kutu(sk, ad == null ? b.b : ad); } son.ek += b.ek; }
  }
  const yer = (b) => { const i = sira.indexOf(b); return i < 0 ? 99 : i; };
  const L = sekmeler.map(([id, ad]) => ({ id, ad, h: [...G.values()].filter((g) => g.sk === id).sort((a, b) => yer(a.b) - yer(b.b)).map((g) => (bolumHam(g.b, g.satir.map((s) => s.html).join("")) || (g.b ? `<h3>${esc(g.b)}</h3>` : "")) + g.ek).join("") }));
  return { html: sekmeli(sayfa, P.bas, L, n), G, P, L, n };
}
const eslesen = (L, ad, yoksa) => { const k = L.find(([re]) => re.test(ad)); return k ? k.slice(1) : yoksa; };

/* ---------- Etkinlikler ---------- */
const ETK_KURAL = [
  [/^Emekli hayat/, "kendin", "Emeklilik"],
  [/^(Kitap oku|Hobiler|Yabancı dil)/, "kendin", "Kendini geliştir"],
  [/^(Doktora git|Ruh sağlığı|Estetik)/, "kendin", "Sağlık"],
  [/^(Yurt dışı|Yurt içinde|Dünya turu)/, "eglence", "Gezi"],
  [/^(Gece hayatı|Konserler|Tavla|Penaltı)/, "eglence", "Eğlence"],
  [/^(Kumarhane|Şans oyunları)/, "eglence", "Şans oyunları"],
  [/^(Sevgili ara|Kalp Kalbe)/, "cevre", "Aşk"],
  [/^(Telefonun|Arkadaş edin|Evcil hayvan|Mahalle)/, "cevre", "Çevren"],
  [/^(Sosyal medya|Siyaset)/, "sahne", "Şöhret ve siyaset"],
  [/^(Sanat ve sahne|Spor )/, "sahne", "Sanat ve spor"],
  [/^Suç dünyası/, "isler", "Yasa dışı"],
];
const _etkinlikDuzen = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikDuzen();
  if (S.hapis) return r;
  r.h = yenidenDiz("etkinlik", r.h, [["kendin", "Kendin"], ["eglence", "Eğlence"], ["cevre", "Çevren"], ["sahne", "Sahne"], ["isler", "İşlemler"]],
    (b, s) => eslesen(ETK_KURAL, s.ad, b === "Beden ve zihin" ? ["kendin"] : b === "Resmî işler" ? ["isler"] : ["eglence"]),
    ["Emeklilik", "Beden ve zihin", "Kendini geliştir", "Sağlık", "Gezi", "Eğlence", "Şans oyunları", "Aşk", "Çevren", "Sanat ve spor", "Şöhret ve siyaset", "Resmî işler", "Yasa dışı"]).html;
  return r;
};

/* ---------- Kariyer ve okul ---------- */
const _kariyerDuzen = kariyerSayfasi;
kariyerSayfasi = function () {
  const r = _kariyerDuzen();
  if (S.hapis) return r;
  const ILAN = ["İş ilanları", "Başka bir iş ara", "Yarı zamanlı işler"];
  const D = yenidenDiz("kariyer", r.h, [["simdi", S.okul ? "Okulun" : S.is ? "İşin" : S.emekli ? "Emeklilik" : "Durumun"], ["ilan", "İş ilanları"], ["egitim", "Eğitim"], ["gecmis", "Geçmiş"]],
    (b, s) => ILAN.includes(b) ? (s.kapali && b !== "Yarı zamanlı işler" ? ["ilan", "Şartları tutmayan işler"] : ["ilan", b === "İş ilanları" ? "Sana uygun işler" : b]) : b === "Eğitim" ? ["egitim"] : ["Geçmiş işlerin", "Yıllıkların"].includes(b) ? ["gecmis"] : ["simdi"],
    ["Yarı zamanlı işler", "Sana uygun işler", "Başka bir iş ara", "Şartları tutmayan işler"]);
  // başvurulamayan ilanlar katlanır
  r.h = D.html.replace(/<h3>Şartları tutmayan işler<\/h3>(<div class="liste">[\s\S]*?<\/div>)(?=<h3>|<\/div>|<p|$)/, (_, ic) => `<details class="katla"><summary>Şartları tutmayan ${(ic.match(/class="satir/g) || []).length} iş</summary>${ic}</details>`);
  return r;
};

/* ---------- Varlıklar ---------- */
const _varlikDuzen = varlikSayfasi;
varlikSayfasi = function () {
  const r = _varlikDuzen();
  if (S.hapis || S.yas < 18) return r;
  r.h = yenidenDiz("varlik", r.h, [["sahip", "Sahip oldukların"], ["al", "Satın al"], ["yatirim", "Para ve yatırım"]],
    (b, s) => b === "Satın al" ? (/^(Bütçen|Banka|Altın|Borsa)/.test(s.ad) ? ["yatirim", "Para ve yatırım"] : /^(Kendi iş|Şirket kur)/.test(s.ad) ? ["yatirim", "Kendi işin"] : ["al", "Alışveriş"]) : ["sahip"],
    ["Borç", "Evin ve araçların", "Sahip oldukların", "Konut", "Para ve yatırım", "Kendi işin"]).html;
  return r;
};

/* ---------- İlişkiler ---------- */
const _iliskiDuzen = iliskiSayfasi;
iliskiSayfasi = function () {
  const r = _iliskiDuzen();
  if (S.hapis) return r;
  const kart = (p) => satir({ sol: `<span class="mini">${kisiAvatar(p)}</span>`, a: `${p.ad} ${p.soyad} ♥`, d: `${iliskiAd(p)} · ${typeof gnIpucu === "function" ? gnIpucu(p) : ""}`, ek: bar(p.yakinlik, "yak"), f: () => sayfaAc(() => kisiSayfasi(p)) });
  const gizli = canli("arkadas").filter((p) => p.gonul && (p.gonul.his || p.gonul.fwb));
  let h = r.h;
  if (gizli.length) h += bolum("Kalbinden geçenler", gizli.map(kart).join(""));
  if (S.yas >= 15 && !canli("es").length && !canli("sevgili").length) h += bolum("Yeni biriyle tanış", satir({ a: "Sevgili ara", d: "Çevrendeki insanlar", f: () => sayfaAc(sevgiliSayfasi) }) + (S.yas >= 18 && typeof uygSayfasi === "function" ? satir({ a: UYG_AD, d: "Tanışma uygulaması", f: () => (telefonVar() ? cepAc("kalp") : sayfaAc(uygSayfasi)) }) : ""));
  r.h = yenidenDiz("iliski", h, [["aile", "Aile"], ["ask", "Aşk"], ["ark", "Arkadaşlar"], ["diger", "Diğer"]],
    (b, s) => b === "Ailen" || b === "Çocukların" ? ["aile", s.soluk ? "Kaybettiklerin" : b] : ["Aşk", "Kalbinden geçenler", "Yeni biriyle tanış", "Eskiler"].includes(b) ? ["ask", b === "Aşk" ? "Hayatındaki kişi" : b] : b.startsWith("Arkadaş") ? ["ark", s.soluk ? "Kaybettiğin dostlar" : b] : ["diger"],
    ["Çocukların", "Ailen", "Kaybettiklerin", "Hayatındaki kişi", "Kalbinden geçenler", "Yeni biriyle tanış", "Eskiler", "Arkadaş grubun", "Arkadaşların", "Kaybettiğin dostlar"]).html;
  return r;
};

/* ---------- Kişi sayfası: eylemleri türüne göre grupla ---------- */
const CIFT_RE = /^(Evlenme teklif|Kız iste|Ailesi seni|Nişan yap|Düğünü planla|Çocuk sahibi|Evlat edin|Evlilik terapi|Baş başa bir gece|Sarıl)/;
const _kisiSayfasiDuzen = kisiSayfasi;
kisiSayfasi = function (p) {
  const r = _kisiSayfasiDuzen(p);
  if (!p || !p.canli || p.tip === "pet" || p.tip === "dusman" || !S.kisiler.includes(p)) return r;
  const cift = ["es", "sevgili"].includes(p.tip);
  r.h = yenidenDiz("kisi", r.h, [["tek", ""]],
    (b, s) => ["tek", s.tehlike ? "Zor kararlar" : cift && (CIFT_RE.test(s.ad) || b === "Gönül işleri") ? "İlişkiniz" : b === "Ne yapmak istersin?" ? "Birlikte" : b],
    ["İlişkiniz", "Birlikte", "Gönül işleri", "Arkadaşlık"]).html;
  // tehlikeli kararlar her zaman en altta
  const i = r.h.indexOf("<h3>Zor kararlar</h3>");
  if (i >= 0) { const j = r.h.indexOf("</div>", i) + 6; r.h = r.h.slice(0, i) + r.h.slice(j) + r.h.slice(i, j); }
  return r;
};

/* ---------- Menü ---------- */
const _menuDuzen = menuSayfasi;
menuSayfasi = function () {
  const r = _menuDuzen.apply(this, arguments);
  r.h = yenidenDiz("menu", r.h, [["tek", ""]],
    (b, s) => ["tek", b !== "Oyun" ? b : /^(Hayat özeti|Hayat grafiği|Soy ağacı|Hedefler|Ülke gündemi)/.test(s.ad) ? "Hayatın" : /^(Ana menü|Bu hayatı)/.test(s.ad) ? "Çıkış" : /^(Ses|Telefona|Uygulama|Canlı sahneler|3B görünüm|Akıllı cevaplar)/.test(s.ad) ? "Ayarlar" : "Oyun"],
    ["Hayatın", "Oyun", "Ayarlar", "Çıkış", "Hakkında"]).html;
  return r;
};
