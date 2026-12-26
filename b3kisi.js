"use strict";
/* Oyundaki görünüm bilgisinden (S.gor vb.) 3B insan tarifi çıkarır: yüz hatları tohumdan, saç/sakal/giysi seçimlerden gelir. */

/* her insanın kendi yüz tohumu: ilk görüldüğünde görünümünden türetilir ve kayda yazılır */
function b3Yz(g) { if (g.yz == null) { let h = 2166136261; for (const c of [g.ten, g.sac, g.tip, g.goz, g.renk, g.sakal ? 1 : 0, g.gozluk ? 1 : 0, g.ortu ? 1 : 0].join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; g.yz = h % 1e9; } return g.yz; }
/* [ad, genlik] : -1..1 arası rastgele değer çarpı genlik; işaretine göre ad- ya da ad+ hedefi */
const B3_HAT = [["head-fat", 0.35], ["head-scale-horiz", 0.45], ["head-scale-vert", 0.4], ["forehead-scale-vert", 0.5], ["forehead-trans-z", 0.4], ["forehead-temple", 0.5], ["eyebrows-angle", 0.35], ["eyebrows-trans", 0.6], ["eyebrows-trans-z", 0.5], ["eye-scale", 0.45], ["eye-trans", 0.4], ["eye-height2", 0.4], ["eye-corner1", 0.55], ["eye-corner2", 0.4], ["eye-epicanthus", 0.25], ["eye-eyefold", 0.5], ["eye-push1", 0.4], ["nose-width1", 0.5], ["nose-width2", 0.5], ["nose-width3", 0.5], ["nose-hump", 0.65], ["nose-curve", 0.5], ["nose-base", 0.45], ["nose-point", 0.5], ["nose-point-width", 0.5], ["nose-nostrils-width", 0.4], ["nose-flaring", 0.4], ["nose-scale-depth", 0.4], ["nose-scale-vert", 0.45], ["nose-volume", 0.4], ["nose-septumangle", 0.4], ["mouth-scale-horiz", 0.5], ["mouth-trans", 0.4], ["mouth-upperlip-height", 0.5], ["mouth-lowerlip-height", 0.5], ["mouth-upperlip-volume", 0.55], ["mouth-lowerlip-volume", 0.55], ["mouth-cupidsbow", 0.6], ["mouth-angles", 0.35], ["mouth-philtrum-volume", 0.4], ["cheek-bones", 0.6], ["cheek-volume", 0.45], ["cheek-inner", 0.4], ["chin-width", 0.55], ["chin-height", 0.45], ["chin-prominent", 0.5], ["chin-bones", 0.55], ["chin-prognathism", 0.25], ["ear-scale", 0.4], ["ear-wing", 0.45], ["ear-lobe", 0.5], ["neck-scale-horiz", 0.3]];
const B3_HATK = { "nose-hump": 0.5, "nose-curve": 0.45, "nose-flaring": 0.4, "nose-volume": 0.45, "forehead-scale-vert": 0.4, "head-scale-vert": 0.45, "ear-wing": 0.4, "ear-scale": 0.5, "chin-prognathism": 0.3, "eye-height2": 0.4, "eye-trans": 0.45, "mouth-angles": 0.45, "eyebrows-angle": 0.5, "eye-corner1": 0.6, "cheek-bones": 0.4, "head-fat": 0.7 };
const B3_ORTA = {
  K: { "head-scale-vert-": 0.42, "forehead-scale-vert-": 0.2, "head-invertedtriangular+": 0.22, "head-oval+": 0.12, "eye-scale+": 0.62, "eye-height2+": 0.18, "eye-corner2+": 0.15, "eyebrows-trans+": 0.22, "!kasic": 0.4, "!kaskal": 0.18, "eyebrows-trans-z-": 0.2, "nose-scale-vert-": 0.32, "nose-scale-horiz-": 0.28, "nose-volume-": 0.35, "nose-width2-": 0.15, "nose-width3-": 0.38, "nose-point-width-": 0.25, "nose-flaring-": 0.25, "nose-scale-depth-": 0.12, "nose-hump-": 0.12, "mouth-scale-horiz-": 0.12, "mouth-upperlip-height+": 0.3, "mouth-upperlip-volume+": 0.22, "mouth-lowerlip-volume+": 0.18, "mouth-cupidsbow+": 0.25, "chin-width-": 0.28, "chin-bones-": 0.3, "chin-height-": 0.08, "cheek-bones+": 0.08, "neck-scale-horiz-": 0.35 },
  E: { "!kasic": 0.18, "head-scale-vert-": 0.36, "forehead-scale-vert-": 0.24, "eye-scale+": 0.36, "eye-height2+": 0.06, "nose-scale-vert-": 0.2, "nose-scale-horiz-": 0.16, "nose-volume-": 0.28, "nose-width3-": 0.18, "nose-flaring-": 0.15, "mouth-scale-horiz-": 0.05, "mouth-upperlip-volume+": 0.1, "chin-bones+": 0.28, "chin-prominent+": 0.12, "chin-width+": 0.06, "cheek-volume-": 0.12 },
};
const B3_SEKIL = ["head-oval+", "head-round+", "head-rectangular+", "head-square+", "head-triangular+", "head-invertedtriangular+", "head-diamond+"];
function b3Hat(yz) { const T = tohum("yuz" + yz), H = {}, gs = () => (T() + T() + T() - 1.5) / 1.1; for (const [ad, g] of B3_HAT) H[ad] = Math.max(-1, Math.min(1, gs())) * g * 1.25; const s = Math.floor(T() * 7); H.sekil = [B3_SEKIL[s], 0.25 + T() * 0.45]; H.kas = Math.floor(T() * 8); H.kasGuc = 0.8 + T() * 0.2; H.kg = T() * 0.55 - 0.2; H.kasl = T(); H.boy = T(); return H; }
/* e: tohum ya da { yz, yo }; yo elle tasarlanmış hatlardır ve tohumdan gelenlerin yerine geçer */
const b3HatG = (e) => (e && typeof e === "object" ? { ...b3Hat(b3Yz(e)), ...(e.yo || {}) } : b3Hat(e));
const b3Soyu = (g) => (g.yo ? { yz: b3Yz(g), yo: g.yo } : b3Yz(g));
function b3Yuzu(g, yas, cins) {
  const H = b3HatG({ yz: b3Yz(g), yo: g.yo }); if (g.eb && g.eb.length && !g.yo) { const E = g.eb.map(b3HatG); for (const [ad] of B3_HAT) H[ad] = H[ad] * 0.45 + (E.reduce((s, e) => s + e[ad], 0) / E.length) * 0.75; if (g.yz % 3) H.sekil = E[g.yz % E.length].sekil; }
  /* rastgele hatlar yumuşak: herkes farklı ama kimse çarpık değil. Elle tasarlanan yüzde (yo) kaydırıcı ne dediyse o */
  const Y = {}, ko = yas < 13 ? 0.5 : 1, yo = g.yo || {}; for (const [ad] of B3_HAT) { const v = H[ad] * ko * (ad in yo ? 1 : B3_HATK[ad] || 0.6); if (Math.abs(v) > 0.03) Y[ad + (v < 0 ? "-" : "+")] = Math.abs(v); } Y[H.sekil[0]] = H.sekil[1] * (yo.sekil ? 1 : 0.55) * ko;
  const art = (ad, v) => { const z = ad.slice(-1) === "+" ? ad.slice(0, -1) + "-" : ad.slice(0, -1) + "+", k = Y[z] || 0; if (k > v) Y[z] = k - v; else { delete Y[z]; Y[ad] = (Y[ad] || 0) + v - k; } };
  if (g.ten >= 4) { art("nose-width3+", 0.3); art("nose-nostrils-width+", 0.25); art("mouth-upperlip-volume+", 0.35); art("mouth-lowerlip-volume+", 0.3); art("nose-hump-", 0.2); if (g.ten === 5) art("forehead-nubian+", 0.25); }
  /* ortalama yüz: kısa ve dengeli baş, iri gözler, ince burun, dolgun dudak, belirgin çene */
  const T = B3_ORTA[cins === "K" ? "K" : "E"], ol = yas < 13 ? 0.55 : 1; for (const ad in T) art(ad, T[ad] * ol);
  if (yas < 3) { art("cheek-volume-", 0.1); art("mouth-upperlip-volume-", 0.5); art("mouth-lowerlip-volume-", 0.45); art("mouth-upperlip-height-", 0.35); art("nose-scale-vert-", 0.3); art("nose-scale-horiz-", 0.2); art("mouth-scale-horiz-", 0.3); art("chin-height-", 0.2); }
  if (yas < 13) { art("eye-scale+", 0.5); art("cheek-volume+", 0.22); art("nose-scale-depth-", 0.25); art("nose-scale-vert-", 0.2); art("head-round+", 0.2); art("forehead-scale-vert-", 0.15); }
  if (yas > 58) { const y = Math.min(1, (yas - 58) / 25); art("eye-bag+", 0.3 * y); art("mouth-laugh-lines+", 0.3 * y); art("ear-scale+", 0.2 * y); art("mouth-upperlip-volume-", 0.25 * y); }
  return [Y, H];
}
/* başörtüsünün kendiliğinden gelen renkleri: gerçek şal tonları */
const B3_SAL = ["#b98d86", "#8d9a83", "#c9b79c", "#5f7390", "#a8a29a", "#7d4a55", "#9c86a6", "#4f6b6a"];
/* kesim → saç paketi */
const B3_SAC = { E: { 0: "yan", 1: "klasik", 7: "geri", 2: "kivE", 5: "topuzE", 4: "uzunE", 8: "percem", 9: "kutE", 10: "fade", 11: "pompa", 12: "crop", 13: "dik", 14: "mohawk", 15: "mullet", 16: "perde", 17: "kivF", 18: "samuray", 19: "afro", 20: "rasta", 21: "sira" }, K: { 0: "uzun", 6: "kakul", 2: "kut", 3: "kivK", 1: "topuz", 4: "atk", 5: "orgu", 7: "kisa", 8: "duz", 9: "asim", 10: "percemK", 11: "dalga", 12: "masa", 13: "bel", 14: "bob", 15: "perdeK", 16: "kurt", 17: "pixie", 18: "yuksek", 19: "yarim", 20: "ikitopuz", 21: "ense", 22: "ikikuyruk", 23: "tac", 24: "arkaorgu", 25: "afro", 26: "orgulu", 27: "sira" } };
/* yanları makineyle alınan kesimlerde deri daha koyu görünür */
const B3_KISA_YAN = { fade: 0.92, crop: 0.9, kivF: 0.92, mohawk: 0.7, sira: 0.8, samuray: 0.9 };
/* yaşına uymayan kesim en yakın sade kesime döner; g.ks: kesimi oyuncu seçti (1 kuaförde, 2 karakter yaratmada), dokunulmaz */
const B3_YASA = { E: [[50, { fade: "klasik", pompa: "geri", crop: "yan", dik: "klasik", mohawk: "klasik", mullet: "yan", perde: "yan", kivF: "kivE", samuray: "topuzE", rasta: "kivE", sira: "klasik" }]], K: [[58, { bel: "kut", yuksek: "topuz", ikitopuz: "ense", ikikuyruk: "kisa", perdeK: "kut", kurt: "kisa", orgulu: "ense", sira: "topuz", yarim: "kut", orgu: "ense", masa: "kut", dalga: "kut" }]] };
const B3_COCUK = { geri: "percem", topuzE: "percem", uzunE: "percem", pompa: "yan", dik: "percem", mohawk: "crop", mullet: "percem", samuray: "percem", perde: "percem", bel: "uzun", dalga: "uzun", masa: "kivK", yuksek: "atk", ense: "topuz", pixie: "kisa", kurt: "percemK" };
const b3Sec1 = (T, L) => L[Math.floor(T() * L.length)];
const B3_KOTR = ["#3b5a80", "#2b3c55", "#5d7ea3", "#26282e"], B3_KUMR = ["#2e3138", "#3f4657", "#5c5346", "#6b6f78", "#22283a"];
/* yetişkin kadın kombinleri: üste göre [alt, renkler]; altın türüne göre ayakkabı */
const B3_DENIM = ["#7f9cbd", "#3b5a80", "#2b3c55", "#9db4cc"], B3_ETEKR = ["#26282e", "#8a5a6a", "#2f4f53", "#d8cdb8", "#7b2e3a"], B3_KUMK = ["#d8cdb8", "#26282e", "#5c6248", "#8a5a3a", "#3f4657"];
const B3_KALT = { crop: ["kotSort", "bolKot", "kotEtek"], kolsuz: ["kotEtek", "bolKot", "palazzo", "kotSort"], cropU: ["pileli", "bolKot", "ekoseE"], cropS: ["bolKot", "kotSort", "ekoseE"], omuz: ["bolKot", "belSort", "satenE"], atlet: ["palazzo", "bolKot", "belSort", "kotSort"], askiliB: ["satenE", "palazzo", "bolKot"], bluz: ["ispanyol", "midi", "palazzo", "satenE"], gomlek: ["palazzo", "midi", "pantolonKot", "bolKot", "kumas"], tisort: ["bolKot", "pantolonKot", "midi", "ispanyol"], baskili: ["bolKot", "pantolonKot"], triko: ["midi", "kumas", "palazzo"], blazer: ["kumas", "palazzo"], polo: ["pantolonKot", "midi"] };
const B3_KALTR = (t) => (["kotSort", "bolKot", "kotEtek", "ispanyol", "pantolonKot"].includes(t) ? B3_DENIM : t === "palazzo" || t === "belSort" ? B3_KUMK : t === "kumas" ? B3_KUMR : B3_ETEKR);
const B3_KAYK = { sporA: ["#f0f0ee", "#f0f0ee", "#e6d3cf"], sandalet: ["#8a5a3a", "#1c1a1a", "#d9c7a8"], babet: ["#1c1a1a", "#e8dccb", "#7a2f3a", "#b08a5a"], topuklu: ["#1c1a1a", "#c9a68a", "#7b1e3a"], cizme: ["#1c1a1a", "#4a3224", "#7a4a32"], loafer: ["#1c1a1a", "#6b3a2e", "#8a7a5e"] };
function b3KombinK(ust, yas, ortu, T) {
  const tek = (B3_KALIP[ust.t] || {}).yer === "tek", L = [ust]; let A = B3_KALT[ust.t], alt = null;
  if (!tek) { if (!A) return null; const G = A.filter((t) => (ortu ? ["palazzo", "bolKot", "kumas", "pantolonKot"].includes(t) : yas < 45 || !(B3_KALIP[t] || {}).kisa)); alt = b3Sec1(T, G.length ? G : ["palazzo"]); L.push({ t: alt, r: b3Sec1(T, B3_KALTR(alt)) }); }
  const k = tek ? ust.t : alt, y = T(), ay = ["kotSort", "belSort"].includes(k) ? (y < 0.5 ? "sporA" : "sandalet") : ["kotEtek", "pileli", "ekoseE"].includes(k) ? (y < 0.45 ? "sporA" : y < 0.75 ? "babet" : "cizme") : ["askiliE", "cicekE", "omuzE", "midiE", "yazlik"].includes(k) ? (y < 0.6 ? "sandalet" : y < 0.85 ? "babet" : "topuklu") : k === "trikoE" && y < 0.4 ? "cizme" : ["satenE", "tulum", "kokteyl", "trikoE"].includes(k) ? (y < 0.65 && yas < 60 ? "topuklu" : "babet") : ["midi", "elbise", "puantE", "tunik", "etek"].includes(k) ? (y < 0.55 ? "babet" : y < 0.8 && yas < 60 ? "topuklu" : "loafer") : ["bolKot", "pantolonKot"].includes(k) ? (y < 0.65 ? "sporA" : "babet") : y < 0.4 && yas < 60 ? "topuklu" : y < 0.75 ? "babet" : "loafer";
  L.push({ t: ay, r: b3Sec1(T, B3_KAYK[ay]) }); return L;
}
/* çevredeki yetişkin kadınların günlük üstleri: yaşa göre [tür, ağırlık]; her kadın kendi zevkinde kalır */
const B3_KGUN = [[30, [["crop", 3], ["kolsuz", 2], ["cropU", 2], ["cropS", 2], ["omuz", 1], ["atlet", 2], ["askiliB", 1], ["bluz", 2], ["askiliE", 2], ["omuzE", 1], ["midiE", 1], ["trikoE", 1], ["tulum", 1], ["tisort", 3], ["gomlek", 2]]], [45, [["bluz", 3], ["gomlek", 3], ["tisort", 3], ["blazer", 2], ["triko", 2], ["omuz", 1], ["atlet", 1], ["midiE", 2], ["trikoE", 2], ["elbise", 2], ["puantE", 2], ["tulum", 1], ["askiliE", 1]]], [62, [["bluz", 3], ["gomlek", 3], ["triko", 3], ["blazer", 2], ["elbise", 2], ["puantE", 2], ["midiE", 1], ["tisort", 1]]], [999, [["triko", 4], ["gomlek", 3], ["bluz", 2], ["puantE", 1], ["elbise", 1]]]];
const B3_KREN = { crop: ["#f0eee9", "#26282e", "#e6b8c2", "#a9b99a", "#ecd9a0"], askiliE: ["#d9695f", "#33467a", "#5f7f5a"], omuz: ["#f0eee9", "#7fa3c9", "#e6b8c2"], bluz: ["#f2efe6", "#e6c3c9", "#a9c2de", "#8a9a72"], atlet: ["#f0eee9", "#26282e", "#7d8a5c"], midiE: ["#9fb7a2", "#c7a6ae", "#b5763f", "#2d3a55"], cropS: ["#c9b7d8", "#f0eee9", "#9fb7a2", "#8f939b"], askiliB: ["#1d1f2b", "#e3cfc0", "#7b2e3a"], gomlek: ["#e9edf2", "#8fb0d0", "#d9b8b0", "#f2efe6"], elbise: ["#2f6f62", "#a33b45", "#33467a"] };
function b3KadinGun(def, yas, ortu, T) { const L = ortu ? [["gomlek", 3], ["triko", 2], ["blazer", 1]] : B3_KGUN.find(([y]) => yas < y)[1]; let n = T() * L.reduce((a, x) => a + x[1], 0), t = L[0][0]; for (const [ad, w] of L) { n -= w; if (n < 0) { t = ad; break; } } const q = T(); return { t, r: B3_KREN[t] && q < 0.75 ? b3Sec1(T, B3_KREN[t]) : def }; }
/* yetişkin ve genç erkek kombinleri: üste göre altlar; altın türüne göre ayakkabı */
const B3_ERK_YENI = new Set(["genisT", "genisB", "atletE", "gomE", "ekoseG", "yazG", "tatilG", "hirkaD", "bomber", "yelekli", "kruvaze", "smokin", "kaban"]);
const B3_EALT = { genisT: ["bolKotE", "kargo", "pantolonKot", "bolKotE", "sort"], genisB: ["bolKotE", "kargo", "pantolonKot", "kotSortE"], tisort: ["pantolonKot", "bolKotE", "pantolonKot", "ketenP", "sort"], baskili: ["bolKotE", "pantolonKot", "kargo"], atletE: ["sortB", "sort"], gomE: ["ketenP", "pantolonKot", "pileP"], ekoseG: ["pantolonKot", "bolKotE", "kargo"], yazG: ["ketenP", "ketenP", "pantolonKot", "sort"], tatilG: ["sort", "ketenP"], hirkaD: ["ketenP", "pantolonKot", "kumas"], bomber: ["pantolonKot", "bolKotE", "kargo"], kapson: ["esofman", "bolKotE", "pantolonKot", "kargo"], sweat: ["esofman", "bolKotE", "pantolonKot"], deri: ["pantolonKot"], kot: ["pantolonKot", "ketenP"], polo: ["ketenP", "pantolonKot", "pantolonKot", "sort"], gomlek: ["pantolonKot", "kumas", "pileP"], blazer: ["pileP", "kumas", "pantolonKot"], triko: ["pileP", "pantolonKot", "kumas"], kaban: ["pantolonKot", "kumas"], yelekli: ["kumas"], kruvaze: ["kumas"], smokin: ["kumas"] };
const B3_EALTR = { bolKotE: ["#7f9cbd", "#3b5a80", "#26282e"], kargo: ["#5c6248", "#26282e", "#a5967c", "#4a4e57"], ketenP: ["#d8c9a8", "#7d8a5c", "#2d3a55", "#b9ae98"], pileP: ["#33363d", "#6a5a48", "#22283a"], sort: ["#8a7a5e", "#2d4466", "#33363d", "#7d8a5c"], kotSortE: ["#7f9cbd", "#3b5a80"], sortB: ["#26282e", "#2356a8"], esofman: ["#3a3e46", "#26282e", "#6b7078"] };
const B3_EAYK = { sporA: ["#f0f0ee", "#f0f0ee", "#2b2e35", "#7a2f3a"], terlik: ["#1c1c1e", "#2d3a55"], klasik: ["#1c1a1a", "#3a2419"], loafer: ["#3a2419", "#1c1a1a", "#6b3a2e"], chelsea: ["#1c1a1a", "#5a3a22", "#8a6a4a"], bot: ["#4a3224", "#2a2422", "#6b4a30"] };
function b3KombinE(ust, yas, T) {
  const A = (B3_EALT[ust.t] || ["pantolonKot"]).filter((t) => yas < 60 || !/^(sort|kotSort|bolKot|kargo)/.test(t)), alt = b3Sec1(T, A.length ? A : ["pantolonKot"]), ay = ["yelekli", "kruvaze", "smokin"].includes(ust.t), kr = B3_EALTR[alt] || (alt === "kumas" ? B3_KUMR : B3_KOTR), y = T();
  const ayk = ay ? "klasik" : /sort/i.test(alt) ? (y < 0.72 || ust.t === "sortB" ? "sporA" : "terlik") : alt === "esofman" || alt === "kargo" ? (y < 0.85 ? "sporA" : "bot") : alt === "ketenP" ? (y < 0.5 ? "loafer" : "sporA") : ["kumas", "pileP"].includes(alt) ? (y < 0.4 ? "klasik" : y < 0.75 ? "loafer" : "chelsea") : ["bomber", "kaban", "ekoseG", "gomE", "hirkaD", "triko", "deri"].includes(ust.t) ? (y < 0.35 ? "sporA" : y < 0.72 ? "chelsea" : "bot") : y < 0.82 ? "sporA" : "bot";
  return [ust, { t: alt, r: ay ? (ust.r === "#f0ede4" ? "#17181d" : ust.r) : b3Sec1(T, kr) }, { t: ayk, r: b3Sec1(T, B3_EAYK[ayk]) }];
}
/* çevredeki erkeklerin günlük üstleri: yaşa göre [tür, ağırlık] */
const B3_EGUN = [[18, [["kapson", 4], ["genisT", 3], ["tisort", 3], ["genisB", 2], ["gomlek", 2], ["sweat", 2], ["ekoseG", 1], ["bomber", 1]]], [30, [["genisT", 4], ["tisort", 3], ["kapson", 3], ["genisB", 2], ["bomber", 2], ["gomE", 2], ["yazG", 2], ["polo", 1], ["ekoseG", 1], ["deri", 1], ["kot", 1], ["gomlek", 2], ["sweat", 1]]], [45, [["gomlek", 3], ["polo", 3], ["tisort", 3], ["gomE", 2], ["yazG", 2], ["blazer", 2], ["genisT", 1], ["hirkaD", 1], ["bomber", 1], ["ekoseG", 1], ["triko", 1]]], [62, [["gomlek", 4], ["polo", 3], ["hirkaD", 2], ["gomE", 2], ["blazer", 2], ["triko", 2], ["yazG", 1], ["ekoseG", 1], ["yelekli", 1]]], [999, [["hirkaD", 4], ["gomlek", 4], ["triko", 3], ["yelekli", 2], ["blazer", 1]]]];
const B3_EREN = { genisT: ["#f0eee9", "#26282e", "#7a8b6a", "#b08a6a", "#5c7a8a"], genisB: ["#26282e", "#f0eee9", "#3d4a5c"], gomE: ["#e9edf2", "#8fb0d0", "#d8cdb8", "#7d8a5c"], yazG: ["#f2efe6", "#a9c2de", "#d8c9a8", "#9fb7a2"], bomber: ["#3f4a35", "#26282e", "#2d3a55"], kaban: ["#2a2c33", "#8a6d4c", "#2d3a55", "#5c5f66"], yelekli: ["#3a3d45", "#6a5a48", "#2f4f53"], hirkaD: ["#8a7a6a", "#2d3a55", "#5c6248", "#6e2c38"], deri: ["#26262b", "#5b3826"], kot: ["#4a6d94", "#2b3c55"], polo: ["#2d4466", "#f0eee9", "#2f5a45", "#6e2c38"], gomlek: ["#e9edf2", "#8fb0d0", "#f2efe6", "#c9d6e2"], blazer: ["#34557a", "#33363d", "#4a4238"] };
const b3Agirlikli = (T, L) => { let n = T() * L.reduce((a, x) => a + x[1], 0); for (const [ad, w] of L) { n -= w; if (n < 0) return ad; } return L[0][0]; };
function b3ErkekGun(def, yas, T) { const t = b3Agirlikli(T, B3_EGUN.find(([y]) => yas < y)[1]), q = T(); return { t, r: B3_EREN[t] && q < 0.75 ? b3Sec1(T, B3_EREN[t]) : def }; }
/* üst giysiye yakışan alt ve ayakkabı; kişi kendi altını/ayakkabısını seçtiyse o kalır */
function b3Kombin(ust, g, yas, cins, T, cevre) {
  if (cins === "K" && yas >= 18) { const L = b3KombinK(ust, yas, g.ortu, T); if (L) return L; }
  if (cins === "E" && yas >= 14 && (cevre || B3_ERK_YENI.has(ust.t))) return b3KombinE(ust, yas, T);
  const r = ust.r, K = cins === "K", kot = b3Sec1(T, B3_KOTR), ku = b3Sec1(T, B3_KUMR), L = [ust];
  if (B3_KALIP[ust.t] && B3_KALIP[ust.t].yer === "tek") { L.push(ust.t === "salopet" ? { t: "bot", r: b3Sec1(T, ["#4a3224", "#2a2422", "#6b4a30"]) } : ust.t === "sabahlik" ? { t: "sporA", r: "#e9e4da" } : { t: "loafer", r: b3Sec1(T, ["#1c1a1a", "#6b3a2e", "#8a7a5e"]) }); }
  else {
    const a = { takim: { t: "kumas", r }, blazer: { t: "kumas", r: ku }, spor: { t: "esofman", r, ...(ust.u ? { u: ust.u } : {}) }, kapson: T() < 0.5 ? { t: "esofman", r: "#3a3e46" } : { t: "pantolonKot", r: kot }, deri: { t: "pantolonKot", r: "#26282e" }, kot: { t: "pantolonKot", r: "#2b3c55" }, gomlek: T() < 0.55 ? { t: "kumas", r: ku } : { t: "pantolonKot", r: kot }, triko: { t: "kumas", r: ku } }[ust.t] || { t: "pantolonKot", r: kot };
    const y = { takim: { t: "klasik", r: "#1c1a1a" }, blazer: { t: K ? "loafer" : "klasik", r: "#3a2419" }, deri: { t: "bot", r: b3Sec1(T, ["#4a3224", "#2a2422", "#6b4a30"]) }, triko: { t: "bot", r: b3Sec1(T, ["#4a3224", "#2a2422", "#6b4a30"]) }, gomlek: { t: T() < 0.5 ? "klasik" : "loafer", r: "#3a2419" }, kazak: { t: "bot", r: b3Sec1(T, ["#4a3224", "#2a2422", "#6b4a30"]) } }[ust.t] || { t: "sporA", r: b3Sec1(T, ["#f0f0ee", "#f0f0ee", "#2b2e35", "#7a2f3a"]) };
    L.push(a, y);
  }
  if (yas < 14) L.forEach((x) => { if (["klasik", "loafer"].includes(x.t)) { x.t = "sporA"; x.r = "#f0f0ee"; } });
  return L;
}
/* sokaktaki ve çevredeki insanların bir kısmı marka giyer: tohumdan, hep aynı kişi aynı parça */
let b3MarkaH = null;
function b3MarkaGiy(L, g, yas, cins) {
  if (typeof URUN_L === "undefined") return; const R = tohum("mk" + g.yz), a = R(), b = R(); if (a > (yas < 30 ? 0.6 : 0.34)) return;
  if (!b3MarkaH) { b3MarkaH = { ayak: [], ust: [] }; for (const p of URUN_L) if (p.n < 9000 && MARKA[p.m].g !== "Lüks" && !p.a && p.t !== "esya" && p.t !== "topuklu") { if (["tisort", "baskili", "kapson", "sweat", "polo"].includes(p.t)) b3MarkaH.ust.push(p); else if ((B3_KALIP[p.t] || {}).yer === "ayak") b3MarkaH.ayak.push(p); } }
  const sc = (H) => { const G = H.filter((p) => { const q = giyimBul(p.t); return !q || !q.cins || q.cins === cins; }), p = G[Math.floor(R() * G.length)]; return p && { t: p.t, r: p.r[Math.floor(R() * p.r.length)][1], u: p.u }; }, n = L.length - 1;
  if (b < 0.7 && ["sporA", "bot"].includes(L[n].t)) L[n] = sc(b3MarkaH.ayak) || L[n];
  if (b > 0.42 && ["tisort", "baskili", "kapson", "kazak", "genisT", "genisB"].includes(L[0].t)) L[0] = sc(b3MarkaH.ust) || L[0];
}
/* makyaj, oje, dövme ve piercing. Oyuncununki kayıttan gelir; çevredeki yetişkinlerin bir kısmında hep aynı kalan hafif bir süs olur */
const B3_MKHAZIR = [{ ruj: "#b5655f", rujP: 0.3, allik: "#d9857c" }, { ruj: "#a8564f", rujP: 0.15, allik: "#cf7f74", far: "#a97f68", farT: "dogal" }, { ruj: "#a3142a", rujP: 0.1, allik: "#cc7a70", eye: "kuyruk" }, { ruj: "#c2607a", rujP: 0.6, allik: "#e08c98", eye: "ince" }];
function b3Suslen(t, g, yas, cins, o) {
  const ben = o.sade || typeof S === "undefined" || !S || !S.gor || S.gor.yz === g.yz; let { mk, oj, dv, pr } = g;
  if (!ben && yas >= 18 && mk === undefined && oj === undefined && dv === undefined && pr === undefined) {
    const R = tohum("ss" + g.yz), a = R(), b = R(), c = R(), d = R(), e = R(), K = cins === "K";
    if (K && yas < 72 && a < 0.55) mk = B3_MKHAZIR[a < 0.22 ? 0 : a < 0.38 ? 1 : a < 0.45 ? 2 : 3]; if (K && yas < 66 && b < 0.28) oj = { r: b < 0.12 ? "#a3142a" : b < 0.2 ? "#e2a3a3" : "#5b2330" };
    if (yas < 52 && c < 0.13) dv = [{ d: ["gul", "dalga", "kuslar", "kurt", "papatya", "dag", "tuy", "pusula"][Math.floor(d * 8)], y: e < 0.5 ? "onkolD" : "kol", s: d < 0.5 ? 1 : 0, b: 1 }]; if (yas < 34 && !g.ortu && e > 0.94) pr = { kanat: "top" };
  }
  if (mk && yas >= 15 && Object.keys(mk).length) t.makyaj = mk; if (oj && yas >= 13) t.oje = oj; if (pr && yas >= 16) t.pirsing = pr;
  /* dövme yıllar içinde solar */
  if (dv && dv.length && yas >= 18) t.dovme = dv.map((x) => ({ d: x.d, y: x.y, s: x.s ? 1 : 0, r: x.r ? 1 : 0, b: x.b == null ? 1 : x.b, ...(x.yz ? { yz: x.yz } : {}), sol: Math.round(Math.max(x.sol || 0, x.yas ? Math.min(0.3, Math.max(0, yas - x.yas - 5) * 0.01) : 0) * 20) / 20 }));
}
function b3Tarif(g, yas, cins, o = {}) {
  const [yuz, H] = b3Yuzu(g, yas, cins), T = tohum("ks" + g.yz), K = cins === "K", bebek = yas < 3, cocuk = yas < 13;
  const griT = yas < 38 ? 0 : Math.min(1, (yas - 38) / 34), ana = SACLAR[g.sac] || SACLAR[0], sr = g.boya || renkKat(ana, "#cfccc6", griT), kr = renkKat(renkKat(ana, "#000000", 0.35), "#a19c94", griT * 0.75), ortu = g.ortu && K && yas >= 14;
  const kel = !K && !bebek && !g.ekim && g.tip !== 6 && ((g.tip === 0 && yas >= 48) || yas >= 72), vki = o.vki, t = { cins, yas, ten: g.ten, goz: g.goz, yuz, kas_: (g.yo ? (K ? [5, 6, 1, 0, 5, 6, 0, 1] : [0, 3, 4, 0, 5, 0, 3, 4]) : K ? [0, 7, 3, 0, 5, 7, 0, 3] : [0, 3, 4, 0, 7, 0, 3, 4])[H.kas], kasGuc: H.kasGuc * (cocuk ? 0.75 : 1), kasRenk: yas < 13 ? renkKat(kr, "#a5744f", yas < 3 ? 0.62 : 0.35) : kr, tohum: g.yz, kas: yas < 15 ? 0 : (K ? 0.12 : 0.3) + H.kasl * 0.3, kilo: vki && yas >= 13 ? Math.max(-1, Math.min(1.35, (vki - 22.5) / 11)) : yas < 13 ? H.kg * 0.6 : H.kg + (yas > 40 ? 0.2 : 0) };
  /* saç */
  const uc = !K && (g.tip === 3 || g.tip === 6); let sac = B3_SAC[cins][g.tip] || (K ? "uzun" : "klasik"); if (cocuk && g.giy == null && g.ks !== 1) sac = B3_COCUK[sac] || sac; else if (g.giy == null && !g.ks) for (const [y, D] of B3_YASA[cins]) if (yas >= y) sac = D[sac] || sac; if (yas < 1.5) sac = null;
  if (ortu) { t.ortu = { r: g.ortuR || B3_SAL[(g.renk || 0) % B3_SAL.length] }; t.kazi = 0; } else if (bebek) { t.kazi = yas < 1 ? 0.12 : 0.4; t.kisa = { r: renkKat(sr, "#b98a62", yas < 1 ? 0.5 : 0.3), boy: 0.035 + yas * 0.05 }; t.sac = { ad: null, renk: sr }; if (yas >= 2) t.sac.ad = K ? "kisa" : "percem"; } else if (kel) { t.kelTac = 1; t.kisa = { r: sr, boy: 0.09, tac: 1 }; t.sac = { ad: null, renk: sr }; } else if (uc) { t.kazi = g.tip === 3 ? 0.95 : 0.55; if (g.tip === 3) t.kisa = { r: sr, boy: 0.075 }; t.sac = { ad: null, renk: sr }; } else { t.sac = { ad: sac, renk: sr }; if (sac && B3_KISA_YAN[sac]) t.kazi = B3_KISA_YAN[sac]; }
  /* sakal */
  if (!K && yas >= 17) { const b = g.sakal ? g.bicim || "tam" : "yok"; t.sakal = { tur: yas < 20 && b !== "yok" ? "kirli" : b, renk: renkKat(renkKat(ana, "#000000", 0.15), "#c9c6c0", griT) }; t.golge = b === "yok" ? 0.16 : 0.3; }
  /* giysi */
  const is = yas >= 13 ? o.kiyafet : null; let L; const def = KIYAFET_SADE[(g.renk || 0) % KIYAFET_SADE.length], ust = !bebek && !o.olu && g.giy;
  if (is === "takim") L = b3Kombin({ t: "takim", r: K ? "#2b2f45" : "#22283a" }, g, yas, cins, T); else if (is === "onluk") L = [{ t: "takim", r: "#eef1f4" }, { t: "kumas", r: "#4a5263" }, { t: "loafer", r: "#e9e6df" }]; else if (is === "uniforma") L = [{ t: "mont", r: "#1f2c48" }, { t: "kumas", r: "#1a2238" }, { t: "bot", r: "#1d1d20" }]; else if (is === "asker") L = [{ t: "mont", r: "#5f6b45", desen: "kamuflaj" }, { t: "kumas", r: "#5f6b45", desen: "kamuflaj" }, { t: "bot", r: "#1d1d20" }];
  else if (ust) L = b3Kombin({ ...ust }, g, yas, cins, T);
  else if (bebek) L = [{ t: "spor", r: renkKat(def, "#fff6ea", 0.62) }, { t: "esofman", r: renkKat(def, "#fff6ea", 0.62) }, { t: "sporA", r: "#f0ece4" }];
  else if (cocuk) L = b3Kombin(b3Sec1(T, [{ t: "tisort", r: def }, { t: "kapson", r: def }, { t: "baskili", r: def }, { t: "kazak", r: def }]), g, yas, cins, T);
  else if (K && yas >= 18) L = b3Kombin(b3KadinGun(def, yas, ortu, T), g, yas, cins, T);
  else if (!K && yas >= 14) L = b3Kombin(b3ErkekGun(def, yas, T), g, yas, cins, T, 1);
  else L = b3Kombin(b3Sec1(T, K ? (yas > 60 ? [{ t: "triko", r: def }, { t: "gomlek", r: def }] : [{ t: "gomlek", r: def }, { t: "tisort", r: def }, { t: "triko", r: def }, { t: "blazer", r: def }]) : yas > 60 ? [{ t: "gomlek", r: def }, { t: "triko", r: def }, { t: "blazer", r: def }] : [{ t: "tisort", r: def }, { t: "gomlek", r: def }, { t: "gomlek", r: def }, { t: "kapson", r: def }]), g, yas, cins, T);
  if (!is && !ust && !bebek && !o.olu && yas >= 9 && yas <= 58 && !g.ayk) b3MarkaGiy(L, g, yas, cins);
  if (!is && !bebek) { if (g.alt && !["tek"].includes((B3_KALIP[L[0].t] || {}).yer)) L[1] = { ...g.alt }; if (g.ayk) L[L.length - 1] = { ...g.ayk }; }
  t.giysi = L; t.aks = []; const gz = g.gz ? g.gz : g.gozluk && yas >= 8 ? (g.yz % 2 ? "kemik" : "yuvarlak") : null; if (gz && gz !== "yok") t.aks.push(b3MarkaAks("gz-" + gz, (g.aksU || {})["gz-" + gz])); if (!bebek && !o.olu) for (const a of g.aks || []) t.aks.push(b3MarkaAks(a, (g.aksU || {})[a]));
  if (t.kisa && t.aks.some((a) => a.ad === "bere" || a.ad === "kasket")) { t.kisa.boy = Math.min(t.kisa.boy, 0.05); t.kisa.kiv = 0; }
  if (!bebek && !o.olu) b3Suslen(t, g, yas, cins, o);
  const m = o.mutluluk == null ? 62 : o.mutluluk; t.gulus = m < 35 ? 0 : Math.min(1, 0.12 + (m - 35) / 70); if (m < 35) t.ifade = { uzul: ((35 - m) / 35) * 0.7, kascat: 0.2 };
  return t;
}
