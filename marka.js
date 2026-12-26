"use strict";
/* Gerçek markalar ve ürünleri. Marka ve ürün adları sahiplerinindir; oyun bu markalarla bağlantılı değildir.
   Fiyatlar 2026 Türkiye mağaza fiyatlarına yakındır ve oyunda enflasyonla yürür (fx).
   Ürün: { u, m, ad, t, n, r }: u kısa kod, m marka, t oyundaki giysi türü (stil.js GIYIM; ortama uygunluk oradan gelir), n fiyat,
   r: [renk adı, ana renk (dolapta ürünün rengini tanıtan kod), 3B renkleri]. kl, hr: ayakkabı kalıbı ve çizim haritası (b3marka.js). des: giysi baskısı. */

const MARKA = {
  nike: { ad: "Nike", g: "Spor", e: 1, r: ["#111111", "#ffffff"], a: "Sneaker, eşofman ve spor giyim" },
  jordan: { ad: "Jordan", g: "Spor", e: 1, r: ["#8c1522", "#ffffff"], a: "Basketboldan sokağa" },
  adidas: { ad: "adidas", g: "Spor", e: 1, r: ["#0b0b0c", "#ffffff"], a: "Üç şerit: Samba, Superstar, eşofman" },
  puma: { ad: "PUMA", g: "Spor", r: ["#ba0c2f", "#ffffff"], a: "Suede ve spor giyim" },
  nb: { ad: "New Balance", g: "Spor", r: ["#cf0a2c", "#ffffff"], a: "574, 530 ve koşu mirası" },
  converse: { ad: "Converse", g: "Sokak", r: ["#101010", "#ffffff"], a: "1917'den beri Chuck Taylor" },
  vans: { ad: "Vans", g: "Sokak", r: ["#c8102e", "#ffffff"], a: "Kaykaycıların ayakkabısı" },
  ua: { ad: "Under Armour", g: "Spor", r: ["#1d1d1f", "#ffffff"], a: "Antrenman giyimi" },
  champion: { ad: "Champion", g: "Sokak", r: ["#f4f3f0", "#111111"], a: "Kalın pamuklu sweatshirt" },
  tnf: { ad: "The North Face", g: "Outdoor", e: 1, r: ["#e21a22", "#ffffff"], a: "Mont, polar ve çanta" },
  timberland: { ad: "Timberland", g: "Outdoor", r: ["#6b4a1f", "#ffffff"], a: "Sarı bot" },
  dm: { ad: "Dr. Martens", g: "Sokak", r: ["#15120c", "#f2c230"], a: "Sarı dikişli bot" },
  ugg: { ad: "UGG", g: "Outdoor", r: ["#3a2a1e", "#ffffff"], a: "Koyun postu bot" },
  crocs: { ad: "Crocs", g: "Sokak", r: ["#3f9c35", "#ffffff"], a: "Delikli terlik" },
  levis: { ad: "Levi's", g: "Denim", r: ["#c41230", "#ffffff"], a: "501 ve kot ceket" },
  mavi: { ad: "Mavi", g: "Denim", r: ["#123c7c", "#ffffff"], a: "İstanbul'dan kot" },
  tommy: { ad: "Tommy Hilfiger", g: "Klasik", e: 1, r: ["#0a1f44", "#ffffff"], a: "Kırmızı, beyaz, lacivert" },
  lacoste: { ad: "Lacoste", g: "Klasik", e: 1, r: ["#00573f", "#ffffff"], a: "Timsahlı polo" },
  ck: { ad: "Calvin Klein", g: "Klasik", e: 1, r: ["#1b1b1b", "#ffffff"], a: "Sade çizgiler" },
  zara: { ad: "Zara", g: "Mağaza", r: ["#f4f3f0", "#111111"], a: "Her hafta yeni sezon" },
  lcw: { ad: "LC Waikiki", g: "Mağaza", r: ["#1563af", "#ffffff"], a: "Uygun fiyat, her ilde şube" },
  koton: { ad: "Koton", g: "Mağaza", r: ["#111111", "#ffffff"], a: "Günlük ve ofis" },
  defacto: { ad: "DeFacto", g: "Mağaza", r: ["#1c1c1c", "#ffffff"], a: "Temel parçalar" },
  rayban: { ad: "Ray-Ban", g: "Aksesuar", r: ["#c8102e", "#ffffff"], a: "Wayfarer ve Aviator" },
  casio: { ad: "Casio", g: "Aksesuar", r: ["#0d3c8c", "#ffffff"], a: "Dijital klasikler" },
  swatch: { ad: "Swatch", g: "Aksesuar", r: ["#ffffff", "#e2001a"], a: "İsviçre malı, renkli" },
  rolex: { ad: "Rolex", g: "Lüks", e: 2, r: ["#006039", "#d8b45c"], a: "Sıra beklenen saatler" },
  lv: { ad: "Louis Vuitton", g: "Lüks", e: 2, r: ["#4a2f1c", "#d9b77a"], a: "Monogramlı çantalar" },
  gucci: { ad: "Gucci", g: "Lüks", e: 2, r: ["#0f3d2e", "#e4c98a"], a: "Yeşil, kırmızı şerit" },
};
const MARKA_G = ["Spor", "Sokak", "Outdoor", "Denim", "Klasik", "Mağaza", "Aksesuar", "Lüks"];

/* ---------- ürünler ---------- */
const mrZit = (h) => { const [r, g, b] = [1, 3, 5].map((e) => parseInt(h.substr(e, 2), 16)); return r * 0.3 + g * 0.6 + b * 0.1 > 140 ? "#17171a" : "#f4f3ef"; };
const mrKoyu = (h) => { const n = [1, 3, 5].map((e) => parseInt(h.substr(e, 2), 16)), k = n[0] + n[1] + n[2] < 130; return "#" + n.map((v) => Math.round(k ? v + 26 : v * 0.68).toString(16).padStart(2, "0")).join(""); };
const URUNLER = (() => {
  const B = "#f4f3ef", S = "#17171a", G = "#8d9096", GR = "#b9bcc2", L = "#1b2a4a", K = "#b3202c", Y = "#1f5a45", BJ = "#d8cbb2", GUM = "#b98a52", KR = "#e9e4d6", U = {};
  const lg = (i, yer, en, r, ek) => ({ k: "logo", i, yer, en, ...(r ? { r } : {}), ...ek }), ek = (m, L) => { for (const [u, ad, t, n, r, o = {}] of L) U[u] = { u, m, ad, t, n, r, ...o }; };
  /* tek logolu giysi: logo rengi üçüncü alanda verilmezse kumaşa zıt renk */
  const tek = (i, yer, en, ek_) => ({ des: (v) => [lg(i, yer, en, v[2] || mrZit(v[1]), ek_)] }), sapka = (i, le, L_) => L_.map(([a, r, lr]) => [a, r, { r, i, le, ...(lr === 0 ? {} : { lr: lr || mrZit(r) }) }]);
  const seritli = (yer, i, en, yaka) => (v) => [{ k: "serit", yer, ...(yaka ? { yaka } : {}), r: v[2] || mrZit(v[1]) }, ...(i ? [lg(i, yer === "kol" ? "sol" : "uyluk", en, v[2] || mrZit(v[1]))] : [])];
  const polo = (i, en, renkli) => ({ des: (v) => [{ k: "pat", r: mrKoyu(v[1]) }, lg(i, "sol", en, v[2] || (renkli ? timsah(v[1]) : mrZit(v[1])))] });
  const timsah = (r) => (r === "#1f6a4a" || r === "#1c5a40" ? B : mrZit(r) === "#17171a" ? null : "#46b06e"), ay = (kl, hr) => ({ kl, hr });
  ek("nike", [
    ["naf1", "Air Force 1 '07", "sporA", 6599, [["Beyaz", B, [B, B, B, B, B, B, B, B, B, B]], ["Beyaz, siyah", "#5a5a5e", [B, S, S, B, B, S, B, B, S, S]], ["Siyah", S, [S, S, S, S, S, S, S, S, S, S]]], ay("ykort", "af1")],
    ["ndunk", "Dunk Low", "sporA", 5999, [["Siyah beyaz", S, [B, S, S, B, B, S, B, B, S, S]], ["Açık mavi", "#8fb8de", [B, "#8fb8de", "#8fb8de", B, B, B, B, B, "#8fb8de", "#8fb8de"]], ["Yeşil", "#1f5a3c", [B, "#1f5a3c", "#1f5a3c", B, B, B, B, B, "#1f5a3c", "#1f5a3c"]], ["Bordo", "#6e1f2c", [B, "#6e1f2c", "#6e1f2c", B, B, B, B, B, "#6e1f2c", "#6e1f2c"]]], ay("ykort", "dunk")],
    ["nam90", "Air Max 90", "sporA", 7499, [["Beyaz, kırmızı", "#c8102e", [B, "#e3e4e6", S, "#9a9da3", B, B, B, S, "#c8102e", S, "#c8102e"]], ["Siyah", S, [S, "#2a2b30", B, "#3a3b40", B, S, S, S, S, S, "#4a4b52"]], ["Beyaz, lacivert", L, [B, "#d9dde4", L, "#aeb6c4", B, B, B, L, L, L, L]]], ay("ykosu", "am90")],
    ["npeg", "Pegasus koşu ayakkabısı", "sporA", 5799, [["Siyah", S, [S, S, B, S, B, S, S, S, S, S]], ["Beyaz", B, [B, "#e6e7ea", S, "#d5d8dc", B, B, B, B, B, S]], ["Turuncu", "#f0592a", ["#f0592a", "#f0592a", S, "#d8481c", B, S, "#f0592a", S, S, S]]], ay("ykosu", "kosu1")],
    ["ntis", "Sportswear tişört", "tisort", 1299, [["Siyah", S], ["Beyaz", B], ["Kırmızı", K, B], ["Gri", GR]], tek("nike", "gogus", 1.5, { dy: 0.35 })],
    ["njdi", "Swoosh göğüs tişörtü", "tisort", 1099, [["Beyaz", B], ["Siyah", S], ["Lacivert", L]], tek("nike", "sol", 0.5)],
    ["nhood", "Club Fleece kapüşonlu", "kapson", 3199, [["Gri", GR, S], ["Siyah", S], ["Lacivert", L], ["Yeşil", "#3f5a48"]], tek("nikeY", "gogus", 1.75, { dy: 0.25 })],
    ["nswe", "Club Fleece sweatshirt", "sweat", 2799, [["Siyah", S], ["Gri", GR, S], ["Krem", KR]], tek("nike", "sol", 0.55)],
    ["ntak", "Tech eşofman takımı", "spor", 6999, [["Siyah", S], ["Gri", G, S], ["Lacivert", L]], { des: (v) => [lg("nike", "sol", 0.5, mrZit(v[1]))], desA: (v) => [lg("nike", "uyluk", 0.42, mrZit(v[1]))] }],
    ["nesf", "Club eşofman altı", "esofman", 2299, [["Siyah", S], ["Gri", GR, S], ["Lacivert", L]], tek("nike", "uyluk", 0.45)],
    ["nsort", "Dri-FIT şort", "sort", 1399, [["Siyah", S], ["Lacivert", L], ["Gri", G]], tek("nike", "uyluk", 0.42, { dy: 0.1 })],
    ["ntayt", "Pro tayt", "tayt", 1899, [["Siyah", S], ["Lacivert", L]], tek("nike", "uyluk", 0.4, { dy: 0.35 })],
    ["nkas", "Swoosh şapka", "kasket", 1099, sapka("nike", 0.62, [["Siyah", S], ["Beyaz", B], ["Lacivert", L], ["Kırmızı", K]]), { a: "kasket" }],
    ["nber", "Swoosh bere", "bere", 999, sapka("nike", 0.56, [["Siyah", S], ["Gri", G]]), { a: "bere" }],
    ["ncan", "Brasilia spor çantası", "esya", 1999, [["Siyah", S], ["Kırmızı", K]], { c: "sporcanta", i: "nike", z: "Spor yapınca ek form kazandırır", e: "spor" }],
    ["ntop", "Futbol topu", "esya", 1299, [["Beyaz", B], ["Sarı", "#e4e23a"]], { c: "top", i: "nike", z: "Çocuklarla ve arkadaşlarla daha çok top oynatır", e: "spor" }],
    ["ncor", "Everyday çorap, üçlü", "esya", 599, [["Beyaz", B], ["Siyah", S]], { c: "corap", i: "nike", z: "Ucuz, güzel hediye" }],
  ]);
  ek("jordan", [
    ["jaj1", "Air Jordan 1 High OG", "sporA", 8999, [["Chicago", "#b5121b", [B, "#b5121b", S, B, B, S, S, S, S, "#b5121b", S]], ["Bred", S, [S, "#b5121b", S, S, B, S, S, S, S, "#b5121b", S]], ["Royal", "#1c3fa0", [S, "#1c3fa0", S, S, B, S, S, S, S, "#1c3fa0", S]], ["Yeşil", "#1f5a3c", [B, "#1f5a3c", S, B, B, S, S, S, S, "#1f5a3c", S]]], { ...ay("yyuksek", "aj1"), kap: 1 }],
    ["jtis", "Jumpman tişört", "tisort", 1599, [["Siyah", S], ["Beyaz", B], ["Kırmızı", "#a3182a", B]], tek("jordan", "gogus", 1.0, { dy: 0.2 })],
    ["jhood", "Essentials kapüşonlu", "kapson", 3999, [["Siyah", S], ["Kırmızı", "#8c1522", B], ["Gri", GR, S]], tek("jordan", "gogus", 1.0, { dy: 0.2 })],
    ["jsort", "Basketbol şortu", "sort", 2299, [["Siyah", S], ["Kırmızı", "#a3182a", B], ["Beyaz", B]], tek("jordan", "uyluk", 0.5, { dy: 0.05 })],
    ["jkas", "Jumpman şapka", "kasket", 1399, sapka("jordan", 0.42, [["Siyah", S], ["Kırmızı", "#a3182a"]]), { a: "kasket" }],
    ["jtop", "Basketbol topu", "esya", 1799, [["Turuncu", "#c8622a"]], { c: "basket", i: "jordan", z: "Boyun posun uzamaz ama kondisyonun artar", e: "spor" }],
  ]);
  ek("adidas", [
    ["asam", "Samba OG", "sporA", 5169, [["Beyaz", B, [B, B, S, "#cfc6b4", GUM, B, B, B, S, GUM]], ["Siyah", S, [S, S, B, "#3a3a3e", GUM, B, S, B, S, GUM]], ["Yeşil", Y, [Y, Y, B, "#2f6a54", GUM, B, Y, B, Y, GUM]], ["Pembe", "#e3a9b4", ["#e3a9b4", "#e3a9b4", B, "#d594a0", GUM, B, "#e3a9b4", B, "#e3a9b4", GUM]]], ay("yince", "samba")],
    ["asup", "Superstar", "sporA", 5299, [["Beyaz, siyah", B, [B, B, S, B, B, B, B, B, S, B]], ["Siyah, beyaz", S, [S, S, B, B, B, S, S, S, B, B]], ["Beyaz, lacivert", L, [B, B, L, B, B, B, B, B, L, B]]], ay("ykort", "superstar")],
    ["agaz", "Gazelle", "sporA", 4999, [["Lacivert", "#1d3f7a", ["#1d3f7a", "#1d3f7a", B, "#1d3f7a", GUM, B, "#1d3f7a", B, B, GUM]], ["Kırmızı", K, [K, K, B, K, GUM, B, K, B, B, GUM]], ["Yeşil", Y, [Y, Y, B, Y, GUM, B, Y, B, B, GUM]], ["Siyah", S, [S, S, B, S, GUM, B, S, B, B, GUM]]], ay("yince", "gazelle")],
    ["astan", "Stan Smith", "sporA", 4999, [["Beyaz, yeşil", "#1f7a4d", [B, "#1f7a4d", B, B, B, B, B, B, B, B]], ["Beyaz, lacivert", L, [B, L, B, B, B, B, B, B, B, B]]], ay("yince", "stan")],
    ["aultra", "Ultraboost", "sporA", 8999, [["Siyah", S, [S, S, "#2a2b30", S, B, S, S, S, S, S]], ["Beyaz", B, [B, B, "#dfe1e5", B, B, B, B, B, B, S]], ["Mavi", "#2c5fb8", ["#2c5fb8", "#2c5fb8", B, "#2c5fb8", B, B, "#2c5fb8", S, S, S]]], ay("ykosu", "ultra")],
    ["atis", "Trefoil tişört", "tisort", 1499, [["Siyah", S], ["Beyaz", B], ["Mavi", "#2356a8", B], ["Kırmızı", K, B]], tek("yoncaY", "gogus", 1.2, { dy: 0.1 })],
    ["a3s", "Essentials 3 şerit tişört", "tisort", 1299, [["Beyaz", B], ["Siyah", S], ["Lacivert", L]], { des: seritli("kol", "adidasY", 0.62) }],
    ["ahood", "Adicolor kapüşonlu", "kapson", 3699, [["Siyah", S], ["Gri", GR, S], ["Yeşil", Y], ["Mavi", "#2356a8", B]], { des: seritli("kol", "yonca", 0.6, 1.55) }],
    ["aswe", "Trefoil sweatshirt", "sweat", 3199, [["Gri", GR, S], ["Siyah", S], ["Krem", KR]], tek("yoncaY", "gogus", 1.3, { dy: 0.1 })],
    ["atak", "Firebird eşofman takımı", "spor", 6499, [["Siyah", S], ["Kırmızı", K, B], ["Lacivert", L], ["Yeşil", Y]], { des: seritli("kol", "yonca", 0.55), desA: seritli("bacak", "yonca", 0.5) }],
    ["aesf", "3 şerit eşofman altı", "esofman", 2599, [["Siyah", S], ["Lacivert", L], ["Gri", G, B]], { des: seritli("bacak", "yonca", 0.5) }],
    ["asort", "3 şerit şort", "sort", 1599, [["Siyah", S], ["Kırmızı", K, B], ["Lacivert", L]], { des: seritli("bacak", "yonca", 0.45) }],
    ["atayt", "3 şerit tayt", "tayt", 1999, [["Siyah", S], ["Lacivert", L]], { des: seritli("bacak") }],
    ["akas", "Trefoil şapka", "kasket", 1199, sapka("yonca", 0.44, [["Siyah", S], ["Beyaz", B], ["Yeşil", Y]]), { a: "kasket" }],
    ["aber", "Trefoil bere", "bere", 1099, sapka("yonca", 0.4, [["Siyah", S], ["Gri", G]]), { a: "bere" }],
    ["acan", "Classic sırt çantası", "esya", 1899, [["Siyah", S], ["Lacivert", L]], { c: "sirtcanta", i: "yonca", z: "Okulda ve işte düzenli görünürsün", e: "okul" }],
    ["atop", "Futbol topu", "esya", 1199, [["Beyaz", B], ["Mavi", "#2356a8"]], { c: "top", i: "adidas", z: "Çocuklarla ve arkadaşlarla daha çok top oynatır", e: "spor" }],
    ["acor", "Trefoil çorap, üçlü", "esya", 649, [["Beyaz", B], ["Siyah", S]], { c: "corap", i: "yonca", z: "Ucuz, güzel hediye" }],
  ]);
  ek("puma", [
    ["psue", "Suede Classic", "sporA", 4299, [["Siyah", S, [S, S, B, S, B, B, S, B, B, B]], ["Kırmızı", K, [K, K, B, K, B, B, K, B, B, B]], ["Mavi", "#2356a8", ["#2356a8", "#2356a8", B, "#2356a8", B, B, "#2356a8", B, B, B]], ["Yeşil", Y, [Y, Y, B, Y, GUM, B, Y, B, B, GUM]]], ay("yince", "suede")],
    ["ptis", "Essentials logo tişört", "tisort", 999, [["Siyah", S], ["Beyaz", B], ["Kırmızı", K, B]], tek("pumaY", "gogus", 1.35, { dy: 0.2 })],
    ["phood", "Essentials kapüşonlu", "kapson", 2499, [["Siyah", S], ["Gri", GR, S], ["Bordo", "#6e1f2c"]], tek("pumaY", "gogus", 1.4, { dy: 0.2 })],
    ["ptak", "T7 eşofman takımı", "spor", 5499, [["Siyah", S], ["Kırmızı", K, B]], { des: (v) => [{ k: "serit", yer: "kol", n: 1, w: 0.42, r: mrZit(v[1]) }, lg("puma", "sol", 0.5, mrZit(v[1]))], desA: (v) => [{ k: "serit", yer: "bacak", n: 1, w: 0.42, r: mrZit(v[1]) }, lg("puma", "uyluk", 0.45, mrZit(v[1]))] }],
    ["pkas", "Logo şapka", "kasket", 899, sapka("puma", 0.5, [["Siyah", S], ["Kırmızı", K]]), { a: "kasket" }],
    ["ptop", "Futbol topu", "esya", 999, [["Beyaz", B]], { c: "top", i: "puma", z: "Çocuklarla ve arkadaşlarla daha çok top oynatır", e: "spor" }],
  ]);
  ek("nb", [
    ["n574", "574", "sporA", 5299, [["Gri", G, [G, "#8f9299", "#e9e9e6", "#6f737b", "#f0efe9", "#c9cacb", G, "#77797f", B, "#3a3a3e"]], ["Lacivert", L, ["#2a3d63", L, "#e9e9e6", "#1f2f50", "#f0efe9", "#2a3d63", "#2a3d63", "#8d9096", B, "#3a3a3e"]], ["Bordo", "#6e1f2c", ["#7d2a38", "#6e1f2c", "#e9e9e6", "#5b1823", "#f0efe9", "#7d2a38", "#7d2a38", "#8d9096", B, "#3a3a3e"]]], ay("ykosuN", "nb574")],
    ["n530", "530", "sporA", 5999, [["Beyaz, gümüş", B, [B, "#c4c8cd", "#1d2f5a", "#c4c8cd", "#f5f4ef", B, B, B, B, "#d5d8dc"]], ["Bej", BJ, ["#ece3d2", "#cdbd9f", "#8a7453", "#cdbd9f", "#f5f4ef", "#ece3d2", "#ece3d2", B, B, "#d5d8dc"]], ["Siyah", S, [S, "#3a3b40", GR, "#3a3b40", B, S, S, S, S, "#5a5b60"]]], ay("ykosuN", "nb530")],
    ["nbtis", "Essentials tişört", "tisort", 1199, [["Beyaz", B], ["Lacivert", L], ["Siyah", S]], tek("nbY", "gogus", 1.3, { dy: 0.25 })],
    ["nbhood", "Essentials kapüşonlu", "kapson", 3199, [["Gri", GR, S], ["Lacivert", L], ["Siyah", S]], tek("nbY", "gogus", 1.35, { dy: 0.2 })],
    ["nbkas", "Logo şapka", "kasket", 1099, sapka("nb", 0.5, [["Lacivert", L], ["Siyah", S]]), { a: "kasket" }],
  ]);
  ek("converse", [
    ["cchu", "Chuck Taylor All Star, yüksek", "sporA", 3499, [["Siyah", S, [S, S, "#1b3f8f", B, B, B, S, KR, B, "#c9c9c9", S]], ["Beyaz", B, [B, B, "#1b3f8f", B, B, B, B, KR, B, "#c9c9c9", K]], ["Kırmızı", K, [K, K, "#1b3f8f", B, B, B, K, KR, B, "#c9c9c9", S]], ["Lacivert", L, ["#22345c", "#22345c", "#1b3f8f", B, B, B, "#22345c", KR, B, "#c9c9c9", K]]], ay("ykanvasY", "chuck")],
    ["cox", "Chuck Taylor All Star, alçak", "sporA", 2999, [["Kırmızı", K, [K, K, "#1b3f8f", B, B, B, K, KR, B, "#c9c9c9", S]], ["Siyah", S, [S, S, "#1b3f8f", B, B, B, S, KR, B, "#c9c9c9", S]], ["Beyaz", B, [B, B, "#1b3f8f", B, B, B, B, KR, B, "#c9c9c9", K]]], ay("ykanvas", "chuckA")],
    ["ctis", "All Star tişört", "tisort", 1099, [["Siyah", S], ["Beyaz", B]], tek("converse", "gogus", 1.4, { dy: 0.2 })],
    ["ccan", "Go 2 sırt çantası", "esya", 1799, [["Siyah", S], ["Lacivert", L]], { c: "sirtcanta", i: "converse", z: "Okulda ve işte düzenli görünürsün", e: "okul" }],
  ]);
  ek("vans", [
    ["vold", "Old Skool", "sporA", 4199, [["Siyah", S, [S, S, B, S, B, B, S, KR, K, "#d8d8d8"]], ["Lacivert", L, ["#22345c", "#22345c", B, "#22345c", B, B, "#22345c", KR, K, "#d8d8d8"]], ["Bordo", "#6e1f2c", ["#6e1f2c", "#6e1f2c", B, "#6e1f2c", B, B, "#6e1f2c", KR, K, "#d8d8d8"]]], ay("ykanvas", "oldskool")],
    ["vslip", "Classic Slip-On, damalı", "sporA", 3799, [["Dama", "#8a8a8c", [B, S, S, B, B, B, B, KR, K, "#d8d8d8"]], ["Kırmızı dama", K, [B, K, K, B, B, B, B, KR, K, "#d8d8d8"]], ["Siyah", S, [S, S, S, S, B, B, S, KR, K, "#d8d8d8"]]], ay("ykanvasS", "slipon")],
    ["vtis", "Classic tişört", "tisort", 1199, [["Siyah", S], ["Beyaz", B], ["Kırmızı", K, B]], tek("vans", "gogus", 1.4, { dy: 0.3 })],
    ["vhood", "Classic kapüşonlu", "kapson", 2999, [["Siyah", S], ["Gri", GR, S]], tek("vans", "gogus", 1.4, { dy: 0.25 })],
    ["vkas", "Logo şapka", "kasket", 1099, sapka("vans", 0.6, [["Siyah", S], ["Kırmızı", K]]), { a: "kasket" }],
  ]);
  ek("ua", [
    ["utis", "Tech antrenman tişörtü", "tisort", 1299, [["Siyah", S], ["Mavi", "#2356a8", B], ["Gri", G, S]], tek("ua", "sol", 0.45)],
    ["uhood", "Rival kapüşonlu", "kapson", 2799, [["Siyah", S], ["Gri", GR, S]], tek("ua", "gogus", 1.1, { dy: 0.2 })],
    ["usort", "Launch şort", "sort", 1499, [["Siyah", S], ["Lacivert", L]], tek("ua", "uyluk", 0.36, { dy: 0.1 })],
    ["utayt", "HeatGear tayt", "tayt", 1799, [["Siyah", S]], tek("ua", "uyluk", 0.36, { dy: 0.35 })],
    ["ucan", "Undeniable spor çantası", "esya", 2299, [["Siyah", S]], { c: "sporcanta", i: "ua", z: "Spor yapınca ek form kazandırır", e: "spor" }],
  ]);
  ek("champion", [
    ["cswe", "Reverse Weave sweatshirt", "sweat", 3499, [["Gri", GR], ["Lacivert", L], ["Bordo", "#6e1f2c"]], { des: (v) => [lg("champion", "gogus", 1.9, v[1] === GR ? null : B, { dy: 0.25 })] }],
    ["chood", "Reverse Weave kapüşonlu", "kapson", 3999, [["Siyah", S], ["Gri", GR]], { des: (v) => [lg("champion", "gogus", 1.9, v[1] === GR ? null : B, { dy: 0.2 })] }],
    ["chtis", "Script tişört", "tisort", 1099, [["Beyaz", B], ["Lacivert", L]], { des: (v) => [lg("champion", "gogus", 1.8, v[1] === B ? null : B, { dy: 0.3 })] }],
  ]);
  const omuz = (r) => (v) => [{ k: "kapitone", a: 0.62 }, { k: "omuz", y: 0.55, r }, lg("tnf", "sol", 0.8, "#f4f3ef", { dy: 0.3, dx: 0.25 }), lg("tnf", "sagsirt", 0.8, "#f4f3ef")];
  ek("tnf", [
    ["tnup", "1996 Retro Nuptse mont", "puf", 16999, [["Sarı", "#e0b02a"], ["Siyah", S], ["Kırmızı", K], ["Yeşil", "#4a5a3c"]], { des: omuz(S), kap: 1 }],
    ["thood", "Drew Peak kapüşonlu", "kapson", 3999, [["Siyah", S], ["Gri", GR, S], ["Haki", "#5c6248"]], tek("tnf", "gogus", 1.35, { dy: 0.2 })],
    ["ttis", "Simple Dome tişört", "tisort", 1499, [["Beyaz", B], ["Siyah", S], ["Yeşil", "#3f5a48"]], tek("tnf", "sol", 0.62)],
    ["tber", "Dock Worker bere", "bere", 1499, sapka("tnf", 0.62, [["Siyah", S], ["Hardal", "#b98a2e"], ["Gri", G]]), { a: "bere" }],
    ["tcan", "Borealis sırt çantası", "esya", 5999, [["Siyah", S], ["Yeşil", "#3f5a48"]], { c: "sirtcanta", i: "tnf", z: "Okulda ve işte düzenli görünürsün", e: "okul" }],
  ]);
  ek("timberland", [
    ["tb6", "6 inç Premium bot", "bot", 10999, [["Buğday", "#c08a45", ["#c08a45", "#5a3a22", "#c08a45", "#c08a45", GUM, "#8a6a3e", "#c08a45", "#d9b98a", "#4a3420", "#c9a24a"]], ["Siyah", S, [S, S, S, S, "#26262a", S, S, "#3a352c", "#3a3a3e", "#8a8a8e"]], ["Koyu kahve", "#5b3a26", ["#5b3a26", "#3a2418", "#5b3a26", "#5b3a26", GUM, "#4a3420", "#5b3a26", "#8a6a4a", "#3a2418", "#c9a24a"]]], ay("ybot", "timber")],
    ["tbtis", "Ağaç logolu tişört", "tisort", 1399, [["Beyaz", B], ["Siyah", S], ["Haki", "#5c6248"]], tek("timberland", "gogus", 1.4, { dy: 0.25 })],
  ]);
  ek("dm", [["dm14", "1460 bot", "bot", 9499, [["Siyah", S, [S, S, S, S, "#2a221a", S, S, "#3a352c", "#e0b52e", "#6b6b6b"]], ["Vişne", "#5a1420", ["#5a1420", "#5a1420", "#5a1420", "#5a1420", "#2a221a", "#5a1420", "#5a1420", "#3a352c", "#e0b52e", "#6b6b6b"]], ["Beyaz", B, [B, B, B, B, B, B, B, KR, "#e0b52e", "#c9c9c9"]]], ay("ybot", "dm1460")]]);
  ek("ugg", [["ugm", "Classic Mini", "bot", 9999, [["Kestane", "#a5703f", ["#a5703f", "#9c6938", "#a5703f", "#a5703f", KR, KR, "#a5703f", "#dcc7a4", "#5a3a22", "#c9b48f"]], ["Siyah", S, [S, "#222226", S, S, S, S, S, "#2a2a2e", "#3a3a3e", "#2a2a2e"]], ["Gri", G, [G, "#858890", G, G, "#d8d8d8", G, G, "#c9cacb", "#4a4b52", "#c9cacb"]]], ay("yugg", "ugg")]]);
  ek("crocs", [["crc", "Classic Clog", "sporA", 2799, [["Yeşil", "#4faa48", ["#4faa48", "#48a041", B, "#1c3f1a", "#4faa48", B, "#4faa48", "#48a041", B, "#48a041"]], ["Beyaz", B, [B, B, G, "#7a7a7e", B, B, B, B, B, B]], ["Pembe", "#f0a3bd", ["#f0a3bd", "#e998b3", B, "#8a4a5e", "#f0a3bd", B, "#f0a3bd", "#e998b3", B, "#e998b3"]], ["Lacivert", L, ["#22345c", "#1f3055", B, "#0b1224", "#22345c", B, "#22345c", "#1f3055", B, "#1f3055"]]], { ...ay("ycrocs", "crocs"), rahat: 1 }]]);
  ek("levis", [
    ["l501", "501 Original", "pantolonKot", 3499, [["Orta mavi", "#4f729c"], ["Koyu mavi", "#2b3c55"], ["Siyah", "#26282e"], ["Açık mavi", "#8ba8c6"]], { des: () => [lg("levis", "bel", 0.36, null, { dy: -0.35, dx: -0.3 })] }],
    ["ltru", "Trucker kot ceket", "kot", 5499, [["Orta mavi", "#4a6d94"], ["Koyu mavi", "#2b3c55"], ["Siyah", "#2a2c32"]], { des: () => [lg("levis", "sol", 0.22, null, { dy: 0.18, dx: 0.25 })] }],
    ["ltis", "Batwing tişört", "tisort", 1299, [["Beyaz", B], ["Siyah", S], ["Gri", GR]], { des: () => [lg("levis", "gogus", 1.35, null, { dy: 0.2 })] }],
    ["lhood", "Batwing kapüşonlu", "kapson", 3299, [["Siyah", S], ["Gri", GR]], { des: () => [lg("levis", "gogus", 1.35, null, { dy: 0.2 })] }],
    ["lkem", "Deri kemer", "esya", 1899, [["Kahve", "#6b4226"], ["Siyah", S]], { c: "kemer", i: "levisT", z: "Pantolonun artık düşmüyor", e: "is" }],
  ]);
  ek("mavi", [
    ["mjea", "Slim kot pantolon", "pantolonKot", 1899, [["Koyu mavi", "#2b3c55"], ["Orta mavi", "#4a6d94"], ["Siyah", "#26282e"]], {}],
    ["mcek", "Kot ceket", "kot", 2799, [["Orta mavi", "#4f729c"], ["Koyu mavi", "#2b3c55"]], {}],
    ["mtis", "Logo tişört", "tisort", 699, [["Beyaz", B, "#123c7c"], ["Lacivert", L], ["Mavi", "#3f6fa8", B]], tek("mavi", "gogus", 1.2, { dy: 0.3 })],
    ["mhood", "Logo kapüşonlu", "kapson", 1599, [["Lacivert", L], ["Gri", GR, "#123c7c"]], tek("mavi", "gogus", 1.2, { dy: 0.25 })],
  ]);
  ek("tommy", [
    ["tpol", "1985 polo", "polo", 4499, [["Beyaz", B], ["Lacivert", L], ["Kırmızı", K]], { des: (v) => [{ k: "pat", r: mrKoyu(v[1]) }, { k: "kolucu", r: v[1] === L ? K : L, b: [[0.05, 0.13]] }, lg("tommyB", "sol", 0.42)] }],
    ["thoo", "Flag kapüşonlu", "kapson", 6499, [["Lacivert", L], ["Gri", GR], ["Beyaz", B]], { des: () => [lg("tommyB", "gogus", 1.15, null, { dy: 0.25 })] }],
    ["ttee", "Hilfiger tişört", "tisort", 2199, [["Beyaz", B, L], ["Lacivert", L], ["Kırmızı", K, B]], tek("hilfiger", "gogus", 2.0, { dy: 0.35 })],
    ["tgom", "Oxford gömlek", "gomlek", 5499, [["Beyaz", "#f2f3f5"], ["Açık mavi", "#a9c2de"]], { des: () => [lg("tommyB", "sol", 0.28)] }],
    ["tkas", "Flag şapka", "kasket", 1999, sapka("tommyB", 0.4, [["Lacivert", L, 0], ["Beyaz", B, 0]]), { a: "kasket" }],
  ]);
  ek("lacoste", [
    ["lpol", "L.12.12 polo", "polo", 5999, [["Yeşil", "#1f6a4a"], ["Beyaz", B], ["Lacivert", L], ["Siyah", S], ["Pembe", "#e8b4c0"]], { ...polo("timsah", 0.42, 1), kap: 1 }],
    ["lkaz", "Pamuklu sweatshirt", "sweat", 6499, [["Gri", GR], ["Lacivert", L], ["Yeşil", "#1f6a4a"]], { des: (v) => [lg("timsah", "sol", 0.42, timsah(v[1]))] }],
    ["ltak", "Sport eşofman takımı", "spor", 11999, [["Lacivert", L], ["Yeşil", "#1c5a40"], ["Siyah", S]], { des: (v) => [{ k: "serit", yer: "kol", n: 1, w: 0.16, r: B }, lg("timsah", "sol", 0.42, timsah(v[1]))], desA: (v) => [{ k: "serit", yer: "bacak", n: 1, w: 0.16, r: B }, lg("timsah", "uyluk", 0.36, timsah(v[1]))] }],
    ["lakas", "Pamuklu şapka", "kasket", 2499, sapka("timsah", 0.42, [["Yeşil", "#1f6a4a", B], ["Beyaz", B, 0], ["Lacivert", L, "#46b06e"]]), { a: "kasket" }],
  ]);
  ek("ck", [
    ["ckt", "Monogram tişört", "tisort", 2299, [["Siyah", S], ["Beyaz", B]], tek("ck", "gogus", 1.6, { dy: 0.25 })],
    ["ckh", "Jeans kapüşonlu", "kapson", 5499, [["Siyah", S], ["Gri", GR, S]], tek("ck", "sol", 0.8)],
    ["ckj", "Slim kot pantolon", "pantolonKot", 4999, [["Siyah", "#26282e"], ["Koyu mavi", "#2b3c55"]], {}],
  ]);
  ek("zara", [
    ["zbla", "Kruvaze blazer", "blazer", 4299, [["Siyah", "#26282e"], ["Bej", "#b7a68a"], ["Lacivert", "#22304a"]], {}],
    ["zder", "Suni deri ceket", "deri", 3999, [["Siyah", "#26262b"], ["Kahve", "#5b3826"]], {}],
    ["zgom", "Rahat kesim gömlek", "gomlek", 1799, [["Beyaz", "#eceef1"], ["Açık mavi", "#a9c2de"], ["Siyah", "#2a2c31"]], {}],
    ["zkum", "Pileli kumaş pantolon", "kumas", 1799, [["Siyah", "#26282e"], ["Bej", "#a5967c"], ["Gri", "#7d818a"]], {}],
    ["ztri", "Balıkçı yaka triko", "triko", 1999, [["Siyah", "#26282e"], ["Ekru", "#e2d9c6"], ["Kahve", "#6b4a35"]], {}],
    ["zelb", "Midi elbise", "tunik", 2499, [["Siyah", "#26282e"], ["Bordo", "#6e2c38"], ["Haki", "#5c6248"]], {}],
    ["zkok", "Saten kokteyl elbisesi", "kokteyl", 3299, [["Siyah", "#1d1f2b"], ["Zümrüt", "#23504a"], ["Bordo", "#6e1f33"]], {}],
    ["zlof", "Deri ayakkabı", "klasik", 2999, [["Siyah", "#1c1a1a"], ["Kahve", "#4a2f20"]], {}],
  ]);
  ek("lcw", [
    ["wtis", "Basic tişört", "tisort", 249, [["Beyaz", B], ["Siyah", S], ["Mavi", "#3f6f8f"], ["Yeşil", "#6b7f4c"]], {}],
    ["wgom", "Slim fit gömlek", "gomlek", 699, [["Beyaz", "#eceef1"], ["Açık mavi", "#a9c2de"], ["Lacivert", "#2d4466"]], {}],
    ["wkot", "Standart kot pantolon", "pantolonKot", 799, [["Orta mavi", "#4a6d94"], ["Koyu mavi", "#2b3c55"], ["Siyah", "#26282e"]], {}],
    ["wkap", "Kapüşonlu sweatshirt", "kapson", 699, [["Gri", "#8f939b"], ["Lacivert", L], ["Bordo", "#6e2c38"]], {}],
    ["weso", "Eşofman altı", "esofman", 499, [["Gri", "#6b7078"], ["Siyah", S], ["Lacivert", L]], {}],
    ["wmon", "Şişme mont", "puf", 1999, [["Siyah", S], ["Haki", "#4a5a3c"], ["Lacivert", L]], { des: () => [{ k: "kapitone", a: 0.55 }] }],
    ["wsab", "Sabahlık", "sabahlik", 799, [["Pudra", "#d9b8b0"], ["Ekru", "#e9e4da"]], {}],
    ["wspo", "Günlük spor ayakkabı", "sporA", 999, [["Beyaz", "#f0f0ee"], ["Siyah", "#2b2e35"]], {}],
  ]);
  ek("koton", [
    ["kyaz", "Çiçekli yazlık elbise", "yazlik", 1299, [["Pudra", "#f0dcd6"], ["Mavi", "#b9d2ea"], ["Yeşil", "#dfe3a8"]], {}],
    ["kbla", "Blazer ceket", "blazer", 2199, [["Lacivert", "#22304a"], ["Gri", "#5b5f68"], ["Bej", "#b7a68a"]], {}],
    ["kkum", "Kumaş pantolon", "kumas", 999, [["Siyah", "#26282e"], ["Lacivert", "#22304a"]], {}],
    ["ktis", "Logo tişört", "tisort", 449, [["Beyaz", B], ["Siyah", S]], tek("koton", "gogus", 1.1, { dy: 0.3 })],
    ["kkaz", "Desenli kazak", "kazak", 999, [["Bordo", "#7a2f3a"], ["Lacivert", "#2d4466"]], {}],
    ["kete", "Kalem etek", "etek", 799, [["Siyah", "#26282e"], ["Bordo", "#6e2c38"]], {}],
  ]);
  ek("defacto", [
    ["dtis", "Bisiklet yaka tişört", "tisort", 249, [["Siyah", S], ["Beyaz", B], ["Bordo", "#6e2c38"]], {}],
    ["dkap", "Fit kapüşonlu", "kapson", 799, [["Siyah", S], ["Haki", "#5c6248"], ["Gri", "#8f939b"]], tek("defacto", "sol", 0.8)],
    ["deso", "Jogger eşofman altı", "esofman", 599, [["Siyah", S], ["Gri", "#6b7078"]], {}],
    ["dkot", "Slim fit kot", "pantolonKot", 899, [["Koyu mavi", "#2b3c55"], ["Açık mavi", "#7f9cbc"]], {}],
    ["dsor", "Bermuda şort", "sort", 499, [["Bej", "#a5967c"], ["Lacivert", "#2d4466"]], {}],
    ["dpol", "Pike polo", "polo", 499, [["Lacivert", L], ["Beyaz", B], ["Yeşil", "#3f5a48"]], { des: (v) => [{ k: "pat", r: mrKoyu(v[1]) }] }],
  ]);
  ek("rayban", [
    ["rway", "Original Wayfarer", "gozluk", 7499, [["Siyah", S, { r: S, cam: "#16241c" }], ["Kaplumbağa", "#5a3420", { r: "#5a3420", cam: "#2a1c12" }]], { a: "gz-kemik", kap: 1 }],
    ["ravi", "Aviator Classic", "gozluk", 7999, [["Altın, yeşil cam", "#c9a45a", { r: "#c9a45a", cam: "#1c2a1c" }], ["Gümüş, mavi cam", "#9aa0a8", { r: "#9aa0a8", cam: "#1c2f55" }], ["Siyah", S, { r: "#1c1c20", cam: "#0c0c0e" }]], { a: "gz-gunes", kap: 1 }],
    ["rrou", "Round Metal", "gozluk", 7499, [["Altın, yeşil cam", "#c9a45a", { r: "#c9a45a", cam: "#1c2a1c" }], ["Gümüş, mavi cam", "#9aa0a8", { r: "#9aa0a8", cam: "#22406e" }]], { a: "gz-yuvarlak" }],
  ]);
  const st = (z) => ({ z, e: "is", kol: 1 });
  ek("casio", [
    ["cf91", "F-91W", "esya", 1199, [["Siyah", S]], { c: "dijital", ...st("1989'dan beri aynı saat, pili yedi yıl gider") }],
    ["ca16", "A168 Vintage", "esya", 2999, [["Gümüş", "#b9bcc2"], ["Altın", "#c9a45a"]], { c: "dijitalM", ...st("Mavi ışığı karanlıkta bütün odayı aydınlatır") }],
    ["cgsh", "G-Shock GA-2100", "esya", 6499, [["Siyah", S], ["Yeşil", "#4a5a3c"], ["Kırmızı", K]], { c: "gshock", ...st("Düşse de kırılmaz") }],
  ]);
  ek("swatch", [
    ["sgen", "Gent", "esya", 3999, [["Siyah", S], ["Kırmızı", "#d8232e"], ["Mavi", "#2c5fb8"]], { c: "swatch", ...st("Plastik, hafif, İsviçre malı") }],
  ]);
  ek("rolex", [
    ["rsub", "Submariner Date", "esya", 620000, [["Siyah", S], ["Yeşil", "#0f5a3a"]], { c: "submariner", ...st("Sırası uzun, değeri yıldan yıla artar"), e: "luks", artar: 0.05, kap: 1 }],
    ["rdat", "Datejust 36", "esya", 520000, [["Gümüş", "#c9ccd2"], ["Mavi", "#1f3f7a"]], { c: "datejust", ...st("Takım elbisenin altına en çok bu gider"), e: "luks", artar: 0.03, kap: 1 }],
  ]);
  ek("lv", [
    ["lvn", "Neverfull MM", "esya", 98000, [["Monogram", "#5a3a24"]], { c: "tote", z: "Kapıda çantana, sonra sana bakarlar", e: "luks", artar: 0.02, kap: 1 }],
    ["lvk", "Keepall 45", "esya", 115000, [["Monogram", "#5a3a24"]], { c: "keepall", z: "Hafta sonu çantası, bagaj ücretinden pahalı", e: "luks", artar: 0.02 }],
    ["lvc", "Kısa cüzdan", "esya", 29000, [["Monogram", "#5a3a24"]], { c: "cuzdan", z: "İçine koyacak para kaldıysa", e: "luks" }],
  ]);
  ek("gucci", [
    ["gutis", "Logo baskılı tişört", "tisort", 27000, [["Beyaz", B], ["Siyah", S]], { des: (v) => [{ k: "kup", a: 1.18, b: 1.30, r: "#1f5a3c" }, { k: "kup", a: 1.30, b: 1.42, r: "#a3182a" }, { k: "kup", a: 1.42, b: 1.54, r: "#1f5a3c" }, lg("gucci2", "gogus", 1.5, mrZit(v[1]), { dy: 0.28 })] }],
    ["guesf", "Şeritli eşofman takımı", "spor", 98000, [["Lacivert", L], ["Siyah", S]], { des: () => [{ k: "serit", yer: "kol", n: 3, w: 0.13, g: 0, r: "#1f5a3c", r2: "#a3182a" }], desA: () => [{ k: "serit", yer: "bacak", n: 3, w: 0.13, g: 0, r: "#1f5a3c", r2: "#a3182a" }] }],
    ["gukem", "Çift G kemer", "esya", 24000, [["Siyah", S], ["Kahve", "#6b4226"]], { c: "kemerGG", z: "Toka gömleğin üstünden görünmek zorunda", e: "luks" }],
    ["gucan", "Marmont omuz çantası", "esya", 118000, [["Siyah", S], ["Kırmızı", "#8c1522"]], { c: "marmont", z: "İçine telefon ve ruj sığar", e: "luks", artar: 0.01 }],
  ]);
  return U;
})();
const URUN_L = Object.values(URUNLER);
