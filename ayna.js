"use strict";
/* Makyaj masası, dövmeci ve piercing: seçilen her şey aynadaki 3B karakterde anında görünür.
   Kayıt: S.gor.mk (makyaj), .oj (oje), .dv (dövmeler), .pr (takılar); çizimleri b3ten.js ve dovme.js yapar. */

Object.assign(SIMGE, { makyaj: '<path d="M9 21h6v-8H9zM10 13V8.500l3.500-4V13M9 17h6"/>', igne: '<path d="M20 4l-6.500 6.500M15 5l4 4M13 7l4 4-7.500 7.500H5.500v-4zM5.500 18.500L3 21"/>' });
/* ================= Makyaj masası ================= */
const MK_RUJ = [["#b5655f", "Gül kurusu", 1], ["#c9827a", "Çıplak pembe", 1], ["#d9707c", "Şeker pembe", 1], ["#cf6f58", "Mercan", 1], ["#a8564f", "Kiremit"], ["#c2607a", "Leylak pembe"], ["#d02f5c", "Fuşya"], ["#c21f33", "Kırmızı"], ["#a3142a", "Vişne"], ["#741630", "Bordo"], ["#6d2c4c", "Mürdüm"], ["#7d4a3a", "Kahve"], ["#2b1319", "Gece"]];
const MK_FAR = [["#b98d74", "Kum"], ["#a07058", "Toprak"], ["#8a5a3c", "Bronz"], ["#c08088", "Gül"], ["#a85f80", "Mürver"], ["#6b4a86", "Mor"], ["#3f5280", "Gece mavisi"], ["#2f6b5e", "Zümrüt"], ["#4a4a52", "Duman"], ["#c79a4c", "Altın"], ["#8d97a8", "Gümüş"]];
const MK_FART = [["dogal", "Doğal"], ["dumanli", "Dumanlı"], ["isiltili", "Işıltılı"]], MK_EYE = [[null, "Yok"], ["ince", "İnce"], ["kuyruk", "Kuyruklu"], ["grafik", "Kalın"]];
const MK_ALLIK = [["#d9857c", "Şeftali"], ["#e08c98", "Pembe"], ["#c9705f", "Mercan"], ["#b3604f", "Tarçın"], ["#a84f60", "Böğürtlen"]];
const MK_OJE = [["#e8b9ab", "Çıplak"], ["#e2a3a3", "Pudra"], ["#d9577c", "Pembe"], ["#c21f33", "Kırmızı"], ["#7a1730", "Bordo"], ["#5b2330", "Vişne çürüğü"], ["#6d5a9c", "Mor"], ["#27407a", "Lacivert"], ["#2f6b5e", "Zümrüt"], ["#d8dade", "Gümüş"], ["#c9a04c", "Altın"], ["#16161a", "Siyah"], ["#f2efe8", "Beyaz"]];
/* [ad, makyaj, 18 yaşından önce de olur] */
const MK_HAZIR = [
  ["Günlük", { ruj: "#b5655f", rujP: 0.5, allik: "#d9857c" }, 1], ["Taze pembe", { ruj: "#d9707c", rujP: 1, allik: "#e08c98" }, 1],
  ["Ofis", { ruj: "#a8564f", far: "#a07058", farT: "dogal", eye: "ince", allik: "#d9857c" }], ["Kırmızı ruj", { ruj: "#c21f33", rujP: 0.1, far: "#b98d74", farT: "dogal", eye: "kuyruk", allik: "#d9857c" }],
  ["Dumanlı göz", { ruj: "#c9827a", far: "#4a4a52", farT: "dumanli", eye: "ince", allik: "#b3604f" }], ["Altın gece", { ruj: "#741630", rujP: 0.4, far: "#c79a4c", farT: "isiltili", sim: 1, eye: "kuyruk", allik: "#b3604f" }],
  ["Mor akşam", { ruj: "#6d2c4c", rujP: 0.3, far: "#6b4a86", farT: "isiltili", sim: 1, eye: "ince", allik: "#a84f60" }], ["Gece kuşu", { ruj: "#2b1319", far: "#4a4a52", farT: "dumanli", eye: "grafik" }], ["Yalnız göz kalemi", { eye: "ince" }],
];
const MK_SET = [["Çarşı seti", "Ucuz, bazen kızarıklık yapar", 900, 1500], ["Kaliteli set", "Gün boyu kalır, cildi yormaz", 4200, 4800]];
const mkGenc = () => S.yas < 18;
/* anahtar sırası sabit kalsın ki aynı makyaj aynı dokuyu paylaşsın */
const mkDuz = (m) => { const o = {}; for (const k of ["ruj", "rujP", "far", "farT", "sim", "eye", "allik"]) if (m[k]) o[k] = m[k]; if (!o.far) { delete o.farT; delete o.sim; } if (!o.ruj) delete o.rujP; return Object.keys(o).length ? o : null; };
let mkT = null, mkSek = "hazir";
const mkTaslak = () => { const k = `${S.id}-${S.yas}`; if (!mkT || mkT.sahip !== k) mkT = { sahip: k, m: { ...(S.gor.mk || {}) }, oj: S.gor.oj ? { ...S.gor.oj } : null, set: 0 }; return mkT; };
const mkAyni = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
/* makyajın ağırlığı: 0 yok, 1 hafif, 2 belirgin */
const mkAgir = (m) => (!m ? 0 : m.farT === "dumanli" || m.farT === "isiltili" || m.eye === "grafik" || ["#2b1319", "#6d2c4c", "#741630", "#d02f5c"].includes(m.ruj) ? 2 : 1);
/* aynada yüz açık görünsün: bere, kasket ve güneş gözlüğü çıkar */
const aynaGor = (e) => { const g = { ...S.gor, ...e }; if (g.aks) g.aks = g.aks.filter((a) => !["bere", "kasket", "atki"].includes(a)); if (g.gz === "gunes") g.gz = "yok"; return g; };
function mkUygula() {
  const T = mkTaslak(), g = S.gor, D = stil(), y = mkDuz(T.m), al = !D.mkS && (y || T.oj) ? MK_SET[T.set] : null, degis = !mkAyni(y, g.mk), ojd = !mkAyni(T.oj, g.oj);
  if (al) { if (S.para < fx(al[2])) return "Bu set için paran yetmiyor."; para(-fx(al[2])); D.mkS = T.set + 1; }
  if (y) g.mk = y; else delete g.mk; if (T.oj) g.oj = { ...T.oj }; else delete g.oj; mkT = null;
  if (y && !S.bu.makyaj) { S.bu.makyaj = 1; st("mutluluk", 2); st("gorunus", 1); }
  const m = []; if (al) m.push(`${al[0]} aldın.`);
  if (degis) m.push(!y ? "Yüzünü yıkadın, aynada her zamanki sen vardın." : mkAgir(y) === 2 ? sec(["Aynadan geri çekilip baktın. Bu gece kimse seni kaçırmaz.", "Son bir dokunuş, sonra aynaya göz kırptın."]) : sec(["Beş dakikada bitti. Hem sensin hem biraz daha dinlenmiş bir sen.", "Hafif dokunuşlar yetti, yüzüne renk geldi."]));
  if (ojd) m.push(T.oj ? `Tırnaklarını ${T.oj.f ? "french yaptın" : `${(MK_OJE.find((x) => x[0] === T.oj.r) || ["", "yeni"])[1].toLocaleLowerCase("tr")} rengine boyadın`} ve kurusun diye ellerini salladın.` : "Ojelerini sildin.");
  return { b: "Aynadaki sen", m: m.join(" "), t: "iyi" };
}
function makyajSayfasi() {
  const T = mkTaslak(), g = S.gor, genc = mkGenc(), D = stil(), y = mkDuz(T.m), degis = !mkAyni(y, g.mk) || !mkAyni(T.oj, g.oj), al = !D.mkS && (y || T.oj) ? MK_SET[T.set] : null;
  const SEK = [["hazir", "Hazır"], ["ruj", "Ruj"], ...(genc ? [] : [["goz", "Göz"]]), ["allik", "Allık"], ["oje", "Oje"]]; if (!SEK.some((s) => s[0] === mkSek)) mkSek = "hazir";
  const kr = (o) => act(() => { Object.assign(T.m, o); ses("tik"); sayfaCiz(true); }), oj = (o) => act(() => { T.oj = o; ses("tik"); sayfaCiz(true); });
  const renk = (L, on, f, yok) => `<div class="ay-r">${yok ? `<button class="ay-yok${on ? "" : " on"}" aria-pressed="${!on}" data-a="${f(null)}"><i></i><span>${yok}</span></button>` : ""}${L.map(([r, ad]) => `<button class="${on === r ? "on" : ""}" aria-pressed="${on === r}" data-a="${f(r)}"><i style="background:${r}"></i><span>${ad}</span></button>`).join("")}</div>`;
  const cip = (L, on, f) => `<div class="ay-c">${L.map(([k, ad]) => `<button class="${on === k ? "on" : ""}" aria-pressed="${on === k}" data-a="${f(k)}">${ad}</button>`).join("")}</div>`;
  const noktalar = (m) => `<span class="ay-n">${[m.far, m.allik, m.ruj].map((r) => (r ? `<i style="background:${r}"></i>` : "")).join("") || '<i style="background:#16161a"></i>'}</span>`;
  const ic = mkSek === "hazir" ? `<div class="ay-h">${MK_HAZIR.filter((x) => !genc || x[2]).map(([ad, m]) => { const on = mkAyni(mkDuz(m), y); return `<button class="${on ? "on" : ""}" aria-pressed="${on}" data-a="${act(() => { T.m = { ...m }; ses("tik"); sayfaCiz(true); })}">${noktalar(m)}<b>${ad}</b></button>`; }).join("")}<button class="${y ? "" : "on"}" aria-pressed="${!y}" data-a="${act(() => { T.m = {}; ses("tik"); sayfaCiz(true); })}"><span class="ay-n"></span><b>Makyajsız</b></button></div>`
    : mkSek === "ruj" ? renk(MK_RUJ.filter((x) => !genc || x[2]), T.m.ruj, (r) => kr({ ruj: r }), "Yok") + (T.m.ruj ? cip([[0, "Mat"], [0.5, "Saten"], [1, "Parlak"]], [0, 0.5, 1].reduce((a, b) => (Math.abs(b - (T.m.rujP || 0)) < Math.abs(a - (T.m.rujP || 0)) ? b : a)), (k) => kr({ rujP: k })) : "")
    : mkSek === "goz" ? `<h3>Far</h3>${renk(MK_FAR, T.m.far, (r) => kr({ far: r, farT: T.m.farT || "dogal" }), "Yok")}${T.m.far ? cip(MK_FART, T.m.farT || "dogal", (k) => kr({ farT: k, sim: k === "isiltili" ? 1 : 0 })) : ""}<h3>Göz kalemi</h3>${cip(MK_EYE, T.m.eye || null, (k) => kr({ eye: k }))}`
    : mkSek === "allik" ? renk(MK_ALLIK, T.m.allik, (r) => kr({ allik: r }), "Yok")
    : renk(MK_OJE, T.oj && T.oj.r, (r) => oj(r ? { r, ...(T.oj && T.oj.f ? { f: 1 } : {}) } : null), "Yok") + (T.oj ? cip([[0, "Düz"], [1, "French"]], T.oj.f ? 1 : 0, (k) => oj({ r: T.oj.r, ...(k ? { f: 1 } : {}) })) : "");
  const gr = aynaGor({ mk: y || undefined, oj: T.oj || undefined });
  const yer = mkSek === "oje" ? { yer: ["oje", 0], yakinAd: "Eller" } : { yakinAd: { ruj: "Dudak", goz: "Göz" }[genc ? "" : mkSek] || "Yüz", odak: (!genc && { ruj: "dudak", goz: "goz" }[mkSek]) || "yuz" };
  const h = `${b3SahneYa("ayna", { gor: gr, yas: S.yas, cins: S.cins, av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), mutluluk: 58, sade: 1 }, kad: "yuz", ...yer, dekor: "ayna", et: "Aynadaki görüntün", yedek: `<div class="kf-ayna"><div>${stilPortre(gr)}</div></div>` })}
    <div class="kf-sek" role="tablist">${SEK.map(([k, ad]) => `<button role="tab" aria-selected="${mkSek === k}" class="${mkSek === k ? "on" : ""}" data-a="${act(() => { mkSek = k; ses("tik"); sayfaCiz(true); })}">${ad}</button>`).join("")}</div><div class="ay-ic">${ic}</div>
    ${al ? `<h3>Önce bir makyaj seti al</h3><div class="kf-salon" role="group" aria-label="Makyaj seti">${MK_SET.map(([a, d, n], i) => `<button class="${T.set === i ? "on" : ""}" aria-pressed="${T.set === i}" data-a="${act(() => { T.set = i; sayfaCiz(true); })}"><b>${a}</b><small>${tl(fx(n))}, ${d.toLocaleLowerCase("tr")}</small></button>`).join("")}</div>` : D.mkS === 1 ? `<div class="dv-l kf-ek"><button class="satir yr-b" data-a="${act(() => yap(() => { const n = fx(MK_SET[1][2]); if (S.para < n) return "Kaliteli set için paran yetmiyor."; para(-n); D.mkS = 2; return "Eski seti çöpe attın. Yenisinin kapağı bile sessiz kapanıyor."; }))}"><span class="st-m"><b>Kaliteli sete geç</b><small>Cildi yormaz, gün boyu kalır</small></span><strong>${tl(fx(MK_SET[1][2]))}</strong></button></div>` : ""}
    ${D.mkS ? `<p class="not">Makyaj ya da oje kullandığın yıllarda malzeme gideri ${tl(fx(MK_SET[D.mkS - 1][3]))}.</p>` : ""}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (degis) yap(mkUygula); })}"${!degis || (al && S.para < fx(al[2])) ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${!degis ? "Bir şey seç, aynada gör" : al ? (S.para < fx(al[2]) ? "Paran yetmiyor" : "Seti al ve böyle çık") : y || T.oj ? "Böyle çık" : "Temizle"}</b>${degis && al ? `<small>${tl(fx(al[2]))}</small>` : ""}</span></button></div>`;
  return { b: "Makyaj masası", cls: "yr yr-ayna", tabela: ["Makyaj masası", D.mkS ? MK_SET[D.mkS - 1][0] : "Dene, beğenirsen setini al", "makyaj"], h };
}

/* ================= Dövmeci ve piercing ================= */
const DV_SALON = [["Arka sokak", "Ucuz, hata yapabilir"], ["Mürekkep Atölyesi", "3 kat fiyat, temiz iş"]], DV_BOY = [["Küçük", 0.7], ["Orta", 1], ["Büyük", 1.6]];
const DV_YER = ["kol", "onkol", "onkolD", "bilek", "el", "boyun", "ense", "baldir", "ayak"], DV_YERAD = { kol: "Üst kol", onkol: "Ön kol içi", onkolD: "Ön kol dışı", bilek: "Bilek", el: "El üstü", boyun: "Boyun", ense: "Ense", baldir: "Baldır", ayak: "Ayak bileği" };
const PR_METAL = [["#dfe2e8", "Çelik"], ["#d9b25c", "Altın"], ["#d99a86", "Pembe altın"], ["#2b2d33", "Siyah"]];
/* [yer, ad, fiyat, 16 yaşında aile izniyle olur] */
const PR_YER = [["kanat", "Hızma", 900, 1], ["kikirdak", "Kulak kıkırdağı", 800, 1], ["septum", "Septum", 1300], ["kas", "Kaş", 1200], ["dudak", "Dudak", 1300]];
const dvListe = () => S.gor.dv || [], dvKap = (d) => d === "kaplama", dvSarYer = ["kol", "onkol", "onkolD", "bilek", "baldir", "ayak"], dvKapYer = ["kol", "onkol", "onkolD", "baldir"];
const dvOlur = (d, y) => !DV_[d].sar || (dvKap(d) ? dvKapYer : dvSarYer).includes(y);
/* aynı yerdeki eski dövme yenisinin altında kalır */
const dvCakis = (a, b) => (a.s ? 1 : 0) === (b.s ? 1 : 0) && (a.y === b.y || (/^onkol/.test(a.y) && /^onkol/.test(b.y) && (DV_[a.d].sar || DV_[b.d].sar)));
const dvYerAd = (x) => (x.y === "ense" || x.y === "boyun" ? "" : x.s ? "Sağ " : "Sol ") + (x.y === "ense" || x.y === "boyun" ? DV_YERAD[x.y] + (x.y === "boyun" ? (x.s ? ", sağ" : ", sol") : "") : DV_YERAD[x.y].toLocaleLowerCase("tr"));
/* giysiyle örtülemeyen yerler */
const dvGorunur = (g = S.gor) => (g.dv || []).some((x) => ["el", "boyun"].includes(x.y) && (x.sol || 0) < 0.6), prGorunur = (g = S.gor) => !!(g.pr && (g.pr.septum || g.pr.kas || g.pr.dudak));
let dvT = null, dvSek = "dovme";
const dvTaslak = () => { const k = `${S.id}-${S.yas}`; if (!dvT || dvT.sahip !== k) dvT = { sahip: k, d: "gul", y: "kol", s: 0, r: 0, b: 1, yz: "", st: 0, pr: S.gor.pr ? JSON.parse(JSON.stringify(S.gor.pr)) : { r: PR_METAL[0][0] }, bk: "kanat" }; return dvT; };
const dvYeni = (T) => ({ d: T.d, y: T.y, s: T.y === "ense" ? 0 : T.s, r: T.r, b: DV_[T.d].sar ? 1 : T.b, ...(DV_[T.d].yazili && T.yz ? { yz: T.yz } : {}) });
const dvFiyat = (T) => { const kat = dvKap(T.d) ? 6.5 : DV_[T.d].sar ? 1.7 : DV_BOY[T.b][1]; return fx(Math.round((2200 * kat * (T.r ? 1.4 : 1) * [1, 3][T.st]) / 50) * 50); };
const DV_LAZER = 5200;
/* katalog küçük resimleri; bir kez çizilir */
const DV_RES = new Map();
function dvRes(d, o = {}) { const k = [d, o.r ? 1 : 0, o.yz || ""].join("|"); if (DV_RES.has(k)) return DV_RES.get(k); let u = ""; try { const B = 176, oran = dovmeOran(d), w = oran > 1 ? Math.round(B / oran) : B, c = document.createElement("canvas"), t = document.createElement("canvas"); c.width = w; c.height = Math.max(8, Math.round(w * oran)); dovmeCiz(c, d, { r: o.r, yz: o.yz, m: "#15171f" }); t.width = t.height = B; t.getContext("2d").drawImage(c, (B - c.width) / 2, (B - c.height) / 2); u = t.toDataURL("image/png"); } catch (e) {} if (DV_RES.size > 90) DV_RES.delete(DV_RES.keys().next().value); DV_RES.set(k, u); return u; }
/* yazılacak isim önerileri */
const dvOner = () => { const L = []; for (const t of ["es", "sevgili", "cocuk", "anne", "baba"]) for (const p of canli(t)) if (p.ad && p.ad.length <= 10 && !L.includes(p.ad)) L.push(p.ad); return L.slice(0, 6); };
const dvTarihler = () => [...new Set([S.dogum, ...canli("cocuk").map((c) => S.dogum + S.yas - c.yas)])].slice(0, 5).map(String);
const dvYazim = (s) => String(s || "").replace(/[^\p{L}\p{N} .&+'’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12);
/* acele eden dövmecinin yazım hatası: iki harf yer değiştirir ya da biri eksik kalır */
const dvBoz = (s) => { const a = [...s]; if (a.length < 3) return s; const i = rnd(1, a.length - 2); if (sans(0.5) && a[i] !== a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; else a.splice(i, 1); return a.join(""); };
/* stüdyoda kollar ve baldır açıkta durur, ense için saç toplanır */
const dvGor = (e, y) => { const g = aynaGor(e), K = S.cins === "K"; g.giy = { t: K ? (S.gor.ortu ? "tisort" : "atlet") : "atletE", r: "#d9d6cf" }; if (!giyimBul(g.giy.t)) g.giy = { t: "tisort", r: "#d9d6cf" }; g.alt = { t: K ? "sort" : "sortB", r: "#3b414d" }; g.ayk = { t: K ? "sandalet" : "terlik", r: "#2a2c33" }; if (["ense", "boyun"].includes(y)) { g.ks = 1; g.tip = K ? 1 : 6; delete g.aks; } return g; };
function dvYap() {
  const T = dvTaslak(), Y = dvYeni(T), n = dvFiyat(T), g = S.gor, L = dvListe(), eski = L.filter((x) => dvCakis(x, Y)), ilk = !L.length; if (S.para < n) return "Bunun için paran yetmiyor.";
  para(-n); Y.yas = S.yas; const m = []; let kotu = 0;
  if (!T.st && Y.yz && !DV_[Y.d].tarih && sans(0.16)) { const b = dvBoz(Y.yz); if (b !== Y.yz) { Y.asil = Y.yz; Y.yz = b; kotu = 1; st("mutluluk", -10); m.push(`Aynaya bakınca dondun: kolunda "${Y.asil}" yerine "${b}" yazıyor. Dövmeci "böyle de güzel" dedi.`); } }
  g.dv = L.filter((x) => !eski.includes(x)).concat(Y);
  if (!kotu) { m.push(eski.length ? `Eski dövmenin üstünü ${DV_[Y.d].ad.toLocaleLowerCase("tr")} deseniyle kapattılar. Altında bir şey olduğunu artık yalnız sen biliyorsun.` : dvKap(Y.d) ? "Üç uzun gün sürdü. Kolun baştan sona doldu." : sec([`İğnenin sesi kesildiğinde elini uzatıp aynayı istedin. ${DV_[Y.d].ad} tam hayal ettiğin gibi.`, `İlk beş dakika dişini sıktın, sonra alıştın. ${DV_[Y.d].ad} artık seninle.`])); st("mutluluk", ilk ? 8 : 5); }
  st("saglik", -1); if (!T.st && sans(0.13)) { st("saglik", -7); kotu = 1; m.push("İki gün sonra yeri kızardı ve şişti. Antibiyotikle geçti."); }
  const p = Y.yz && S.kisiler.find((x) => x.canli && x.ad === Y.yz && ["es", "sevgili", "cocuk", "anne", "baba"].includes(x.tip)); if (p) { yakin(p, ["es", "sevgili"].includes(p.tip) ? 14 : 10); m.push(`${p.ad} adını görünce ${["anne", "baba"].includes(p.tip) ? "kızmayı unuttu, gözleri doldu" : "bir süre konuşamadı"}.`); }
  if (ilk) kayit("İlk dövmeni yaptırdın."); dvT = null; if (!p || p.tip !== "anne") dvAnne();
  return { b: kotu ? "Pek planladığın gibi olmadı" : "Yeni dövmen", m: m.join(" "), t: kotu ? "kotu" : "iyi" };
}
/* annenin tepkisi: ilk dövmede ve her yeni dövmede bir ihtimal */
function dvAnne(pr) {
  const a = canli("anne")[0]; if (!a || S.yas > 45 || S.hapis || S.gurbet || !sans(pr ? 0.4 : (stil().dvAn = (stil().dvAn || 0) + 1) === 1 ? 0.85 : 0.35)) return; const e = pr ? "takını" : "dövmeni";
  kuyruk.push({ b: `Annen ${e} gördü`, m: pr ? `${a.ad} çayı koyarken yüzüne baktı ve durdu: "O ne öyle, kapı zili gibi?"` : `${a.ad} kolundaki izi görünce elindeki çay bardağını yavaşça masaya bıraktı: "Şaka de bana. Yıkayınca çıkıyor de."`, s: [
    { a: pr ? "\"Yakışmış ama, itiraf et\"" : "\"Çıkıyor\" de", f: () => { if (pr) { if (sans(0.5)) { yakin(a, 3); return "Uzun uzun baktı. \"Yandan iyi duruyor\" dedi ve hemen konuyu değiştirdi."; } yakin(a, -5); return "\"İtiraf edecek bir şey yok\" dedi, mutfağa gitti."; } if (sans(0.35)) { yakin(a, 2); return "Rahatladı. Bir hafta sonra hâlâ orada olduğunu görünce kahkahayla karışık bir terlik fırlattı."; } yakin(a, -9); return "Islak mendille ovalamaya başladı. Çıkmayınca iki gün konuşmadı."; } },
    { a: pr ? "Yanındayken çıkar" : "Ne anlama geldiğini anlat", f: () => { yakin(a, pr ? 4 : 3); st("mutluluk", pr ? -2 : 3); return pr ? "Eve girerken çıkarıp cebine koydun. O da görmemiş gibi yaptı." : "Sonuna kadar dinledi. Beğenmedi ama \"en azından düşünmüşsün\" dedi."; } },
    { a: "\"Benim bedenim\" de", f: () => { yakin(a, -8); st("mutluluk", 2); return "Sofrada tabak sesinden başka ses çıkmadı. Bir hafta sonra kendisi aradı."; } },
  ] });
}
function prYap() {
  const T = dvTaslak(), g = S.gor, es = g.pr || {}, y = T.pr, ek_ = PR_YER.filter(([k]) => y[k] && !es[k]), n = prFiyat(T); if (S.para < n) return "Bunun için paran yetmiyor.";
  if (S.yas < 18 && ek_.length) { const v = ["anne", "baba"].map((t) => canli(t)[0]).filter(Boolean).sort((a, b) => b.yakinlik - a.yakinlik)[0]; if (!v || !sans(v.yakinlik >= 70 ? 0.8 : v.yakinlik >= 45 ? 0.45 : 0.15)) { T.pr = JSON.parse(JSON.stringify(g.pr || { r: PR_METAL[0][0] })); if (v) { yakin(v, -2); st("mutluluk", -3); } return { b: "İzin çıkmadı", m: v ? `18 yaşından küçükler için imza gerekiyor. ${v.ad} kâğıdı okudu, katladı ve cebine koydu: "18 olunca konuşuruz."` : "18 yaşından küçükler için aile imzası gerekiyor. İmzalayacak kimse yoktu.", t: "kotu" }; } stil().prIz = v.ad; }
  para(-n); const kal = PR_YER.some(([k]) => y[k]); if (kal) g.pr = JSON.parse(JSON.stringify(y)); else delete g.pr; const iz = stil().prIz; delete stil().prIz; dvT = null; const m = []; let kotu = 0;
  if (ek_.length) { m.push(iz ? `${iz} imzayı attı ama kapıda beklemeyi tercih etti.` : "", ek_.length > 1 ? "Üst üste birkaç sızı, sonra aynada parlayan yeni takılar." : `Bir anlık sızı, sonra ayna. ${ek_[0][1]} yerine oturdu.`); st("mutluluk", 5); if (!T.st && sans(0.16)) { st("saglik", -5); kotu = 1; m.push("Yeri iltihaplandı, iki hafta tuzlu suyla temizledin."); } if (!iz) dvAnne(1); } else m.push(kal ? "Takılarını değiştirdin." : "Takılarını çıkardın. Delikler birkaç haftada kapandı.");
  return { b: kotu ? "Pek planladığın gibi olmadı" : "Aynadaki sen", m: m.filter(Boolean).join(" "), t: kotu ? "kotu" : "iyi" };
}
const prFiyat = (T) => { const es = S.gor.pr || {}, y = T.pr; let n = 0; for (const [k, , f] of PR_YER) if (y[k] && !es[k]) n += f * [1, 2.5][T.st]; if (PR_YER.some(([k]) => y[k] && es[k] && (y[k] !== es[k] || y.r !== es.r))) n += 450; return fx(Math.round(n / 10) * 10); };
function dvLazer(x) {
  const n = fx(DV_LAZER * (dvKap(x.d) ? 3 : 1)), L = dvListe(); if (!L.includes(x)) return null; if ((S.bu.lazer || 0) >= 2) return "Cilt dinlenmeden yeni seans olmuyor. Seneye devam edeceksin."; if (S.para < n) return "Lazer seansı için paran yetmiyor.";
  para(-n); S.bu.lazer = (S.bu.lazer || 0) + 1; st("saglik", -1); x.sol = Math.round(((x.sol || 0) + (x.r ? 0.3 : 0.36)) * 100) / 100;
  if (x.sol >= 0.98) { S.gor.dv = L.filter((q) => q !== x); if (!S.gor.dv.length) delete S.gor.dv; st("mutluluk", 4); return { b: "Tertemiz", m: `Son seanstan sonra ${DV_[x.d].ad.toLocaleLowerCase("tr")} deseninden geriye yalnız soluk bir gölge kaldı, o da güneşte kayboldu.`, t: "iyi" }; }
  return { b: "Lazer seansı", m: `Lastik çarpması gibi bir his, üstüne buz torbası. Dövmen belirgin biçimde açıldı, ${x.sol > 0.6 ? "bir seans" : "birkaç seans"} daha gerekiyor.`, t: "olay" };
}
/* yana kayan şeritler yeniden çizilince yerinde kalır; ilk açılışta seçili olan ortaya gelir */
let dvKay = {};
function dvKaydir(el) { el.querySelectorAll(".ay-kay").forEach((x, i) => { const k = dvSek + i + (x.classList.contains("ay-dk") ? "" : x.firstElementChild.getAttribute("aria-label") || ""), o = x.querySelector(".on"); x.scrollLeft = dvKay[k] != null ? dvKay[k] : 0; if (o) { const a = o.getBoundingClientRect(), b = x.getBoundingClientRect(); if (a.left < b.left + 8 || a.right > b.right - 8) x.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; } x.addEventListener("scroll", () => { dvKay[k] = x.scrollLeft; }, { passive: true }); }); }
function dovmeSayfasi() {
  const T = dvTaslak(), L = dvListe(), buyuk = S.yas >= 18, SEK = [...(buyuk ? [["dovme", "Dövme"]] : []), ["pirs", "Piercing"], ...(L.length ? [["var", `Dövmelerin (${L.length})`]] : [])]; if (!SEK.some((s) => s[0] === dvSek)) dvSek = SEK[0][0];
  const kr = (o) => act(() => { Object.assign(T, o); if (o.d && !dvOlur(T.d, T.y)) T.y = "kol"; if (o.y && !dvOlur(T.d, T.y)) T.d = "gul"; if (o.d) T.yz = ""; ses("tik"); sayfaCiz(true); }), sekme = (k) => { dvSek = k; ses("tik"); sayfaCiz(true); };
  const cip = (Q, on, f, ad) => `<div class="ay-c" role="group" aria-label="${ad}">${Q.map(([k, a]) => `<button class="${on === k ? "on" : ""}" aria-pressed="${on === k}" data-a="${f(k)}">${a}</button>`).join("")}</div>`;
  const salon = `<div class="kf-salon" role="group" aria-label="Stüdyo seç">${DV_SALON.map(([a, d], i) => `<button class="${T.st === i ? "on" : ""}" aria-pressed="${T.st === i}" data-a="${kr({ st: i })}"><b>${a}</b><small>${dvSek === "pirs" && i ? "2,5 kat fiyat, temiz iş" : d}</small></button>`).join("")}</div>`;
  let ic, gr, bak, alt, yazi;
  if (dvSek === "dovme") {
    if (S.gor.ortu && ["ense", "boyun"].includes(T.y)) T.y = "kol";
    const Y = dvYeni(T), D = DV_[T.d], n = dvFiyat(T), eski = L.filter((x) => dvCakis(x, Y)), oner = D.yazili ? (D.tarih ? dvTarihler() : dvOner()) : [];
    gr = dvGor({ dv: L.filter((x) => !eski.includes(x)).concat(Y) }, T.y); bak = { yer: [T.y, Y.s], yakinAd: "Dövme" };
    ic = `<div class="ay-kay ay-dk"><div class="ay-d">${Object.keys(DV_).map((k) => `<button class="${T.d === k ? "on" : ""}" aria-pressed="${T.d === k}" data-a="${kr({ d: k })}"><img src="${dvRes(k, { r: T.r })}" alt="" width="88" height="88"><b>${DV_[k].ad}</b></button>`).join("")}</div></div>
    <h3>Nereye?</h3><div class="ay-kay">${cip(DV_YER.filter((k) => !S.gor.ortu || !["ense", "boyun"].includes(k)).map((k) => [k, DV_YERAD[k]]), T.y, (k) => kr({ y: k }), "Dövmenin yeri")}</div>${T.y === "ense" ? "" : cip([[0, "Sol"], [1, "Sağ"]], T.s, (k) => kr({ s: k }), "Taraf")}
    <div class="ay-c ay-iki">${[[0, "Siyah"], [1, "Renkli"]].map(([k, a]) => `<button class="${T.r === k ? "on" : ""}" aria-pressed="${T.r === k}" data-a="${kr({ r: k })}">${a}</button>`).join("")}${D.sar ? "" : DV_BOY.map(([a], i) => `<button class="${T.b === i ? "on" : ""}${i ? "" : " ay-ara"}" aria-pressed="${T.b === i}" data-a="${kr({ b: i })}">${a}</button>`).join("")}</div>
    ${D.yazili ? `<label class="ay-yz"><span>${D.tarih ? "Hangi tarih?" : T.d === "sonsuz" ? "İçine isim (istersen)" : "Ne yazsın?"}</span><input maxlength="12" value="${esc(T.yz)}" placeholder="${D.tarih ? S.dogum + S.yas : "Bir isim ya da kelime"}" autocomplete="off" autocapitalize="words" enterkeyhint="done"></label>${oner.length ? `<div class="ay-kay">${cip(oner.map((x) => [x, esc(x)]), T.yz, (k) => kr({ yz: k }), "Öneriler")}</div>` : ""}` : ""}<h3>Stüdyo</h3>${salon}`;
    const bos = D.yazili && T.d !== "sonsuz" && !T.yz;
    alt = `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (!bos) yap(dvYap); })}"${bos || S.para < n ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${bos ? (D.tarih ? "Önce tarihi yaz" : "Önce ne yazacağını seç") : S.para < n ? "Paran yetmiyor" : eski.length ? "Eskisinin üstüne yaptır" : "Koltuğa otur"}</b><small>${tl(n)}, ${dvYerAd(Y).toLocaleLowerCase("tr")}</small></span></button></div>`;
    yazi = (I) => { T.yz = dvYazim(I.value); sayfaCiz(true); };
  } else if (dvSek === "pirs") {
    const es = S.gor.pr || {}, n = prFiyat(T), degis = !mkAyni(PR_YER.map(([k]) => T.pr[k] || 0).concat(PR_YER.some(([k]) => T.pr[k]) ? T.pr.r : 0), PR_YER.map(([k]) => es[k] || 0).concat(PR_YER.some(([k]) => es[k]) ? es.r : 0)), sgT = (k) => (T.pr.sag && T.pr.sag[k] ? 1 : 0);
    gr = aynaGor({ pr: T.pr }); if (T.bk === "kikirdak" && S.cins === "K" && !S.gor.ortu) { gr.ks = 1; gr.tip = 1; } bak = { odak: { kanat: "burun", septum: "burun", kas: "goz", dudak: "dudak", kikirdak: sgT("kikirdak") ? "kulakR" : "kulakL" }[T.bk], yakinAd: "Takı" };
    const tak = (k, v) => act(() => { if (v) T.pr[k] = v; else delete T.pr[k]; T.bk = k; ses("tik"); sayfaCiz(true); }), yan = (k, s) => act(() => { const o = { ...(T.pr.sag || {}) }; if (s) o[k] = 1; else delete o[k]; if (Object.keys(o).length) T.pr.sag = o; else delete T.pr.sag; T.bk = k; sayfaCiz(true); });
    ic = `<div class="ay-p">${PR_YER.map(([k, ad, f, g16]) => { const v = T.pr[k], kap = !buyuk && !g16; return `<div class="${v ? "on" : ""}"><p><b>${ad}</b><small>${kap ? "18 yaşından sonra" : k === "kikirdak" && S.gor.ortu ? "Örtünün altında kalır" : tl(fx(f * [1, 2.5][T.st]))}</small></p>${kap ? "" : `<span role="group" aria-label="${ad}">${[[null, "Yok"], ["top", k === "septum" ? "Nal" : "Top"], ["halka", "Halka"]].map(([t, a]) => `<button class="${(v || null) === t ? "on" : ""}" aria-pressed="${(v || null) === t}" data-a="${tak(k, t)}">${a}</button>`).join("")}</span>${v && k !== "septum" ? `<span role="group" aria-label="Taraf">${[[0, "Sol"], [1, "Sağ"]].map(([t, a]) => `<button class="${sgT(k) === t ? "on" : ""}" aria-pressed="${sgT(k) === t}" data-a="${yan(k, t)}">${a}</button>`).join("")}</span>` : ""}`}</div>`; }).join("")}</div>
    <h3>Renk</h3><div class="ay-r">${PR_METAL.map(([r, ad]) => `<button class="${T.pr.r === r ? "on" : ""}" aria-pressed="${T.pr.r === r}" data-a="${act(() => { T.pr.r = r; ses("tik"); sayfaCiz(true); })}"><i style="background:linear-gradient(135deg, ${renkKat(r, "#ffffff", 0.55)}, ${r} 55%, ${renkKat(r, "#000000", 0.35)})"></i><span>${ad}</span></button>`).join("")}</div>${buyuk ? "" : '<p class="not">18 yaşından önce aileden biri imza vermeli.</p>'}<h3>Stüdyo</h3>${salon}`;
    alt = `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (degis) yap(prYap); })}"${!degis || S.para < n ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${!degis ? "Bir takı seç" : S.para < n ? "Paran yetmiyor" : n ? "Koltuğa otur" : "Böyle olsun"}</b>${degis && n ? `<small>${tl(n)}</small>` : ""}</span></button></div>`;
  } else {
    if (!L.includes(T.sc)) T.sc = L[0]; const x = T.sc, n = fx(DV_LAZER * (dvKap(x.d) ? 3 : 1)), kalan = S.kisiler.find((p) => p.ad === (x.asil || x.yz) && p.tip === "eski"); gr = dvGor({}, x.y); bak = { yer: [x.y, x.s ? 1 : 0], yakinAd: "Dövme" };
    ic = `<div class="ay-kay ay-dk"><div class="ay-d">${L.map((q) => `<button class="${q === x ? "on" : ""}" aria-pressed="${q === x}" data-a="${act(() => { T.sc = q; ses("tik"); sayfaCiz(true); })}"><img src="${dvRes(q.d, { r: q.r, yz: q.yz })}" alt="" width="88" height="88" style="opacity:${(1 - (q.sol || 0) * 0.8).toFixed(2)}"><b>${q.yz ? esc(q.yz) : DV_[q.d].ad}</b><small>${dvYerAd(q)}</small></button>`).join("")}</div></div>
    <p class="not">${x.yas ? `${S.dogum + x.yas} yılında yaptırdın.` : ""}${x.asil ? ` "${esc(x.asil)}" yazacaktı.` : ""}${kalan ? " Artık birlikte değilsiniz ama adı hâlâ üstünde." : ""}${x.sol ? ` Lazerle açılıyor, %${Math.round(x.sol * 100)} silindi.` : ""}</p>`;
    alt = `<div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => { Object.assign(T, { y: x.y, s: x.s ? 1 : 0, d: x.yz ? "gul" : x.d, b: 2, yz: "" }); sekme("dovme"); })}"><span class="st-m"><b>Üstünü kapattır</b><small>Yeni bir desen seç</small></span></button><button class="satir yr-b yr-ana" data-a="${act(() => yap(() => dvLazer(x)))}"${S.para < n ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Lazerle sil</b><small>Seansı ${tl(n)}</small></span></button></div>`;
  }
  const h = `${b3SahneYa("dovmeci", { gor: gr, yas: S.yas, cins: S.cins, av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), mutluluk: 52, sade: 1 }, kad: "yuz", ...bak, dekor: "dovmeci", et: "Aynadaki görüntün", yedek: dvSek === "pirs" ? `<div class="kf-ayna"><div>${stilPortre(gr)}</div></div>` : `<div class="ay-duz"><img src="${dvRes(dvSek === "var" ? T.sc.d : T.d, dvSek === "var" ? { r: T.sc.r, yz: T.sc.yz } : { r: T.r, yz: T.yz })}" alt=""></div>` })}
    <div class="kf-sek" role="tablist">${SEK.map(([k, ad]) => `<button role="tab" aria-selected="${dvSek === k}" class="${dvSek === k ? "on" : ""}" data-a="${act(() => sekme(k))}">${ad}</button>`).join("")}</div><div class="ay-ic">${ic}</div>${alt}`;
  return { b: "Dövme ve piercing", cls: "yr yr-ayna yr-dovmeci", tabela: [dvSek === "var" ? "Dövmelerin" : T.st ? DV_SALON[1][0] : "Arka sokak dövmecisi", dvSek === "pirs" ? "Piercing" : "Dövme ve piercing", "igne"], h, bagla: (el) => { const I = el.querySelector(".ay-yz input"); if (I && yazi) I.onchange = () => yazi(I); dvKaydir(el); } };
}

/* ================= Menü, yıl, etkiler ================= */
const _etkAyna = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkAyna(); if (S.yas < 15 || S.hapis || S.asker) return r;
  const n = dvListe().length, L = [satir({ a: "Makyaj masası", d: S.gor.mk || S.gor.oj ? "Makyajını değiştir ya da sil" : "Ruj, göz, allık ve oje", f: () => { mkT = null; sayfaAc(makyajSayfasi); } })]; if (S.yas >= 16) L.push(satir({ a: "Dövme ve piercing", d: S.yas < 18 ? "18 yaşına kadar yalnız hızma ve kulak" : n ? `${n} dövmen var` : "Desenini ve yerini seç, üstünde gör", f: () => { dvT = null; dvKay = {}; sayfaAc(dovmeSayfasi); } }));
  const i = r.h.indexOf("Bakım ve giyim</h3>"), j = i < 0 ? -1 : r.h.indexOf("</button>", i); if (j < 0) r.h += bolum("Bakım ve giyim", L.join("")); else r.h = r.h.slice(0, j + 9) + L.join("") + r.h.slice(j + 9);
  return r;
};
/* işte, buluşmada ve gecede bıraktığı izlenim */
function susEt(k) { const g = S && S.gor; if (!g) return 0; const a = mkAgir(g.mk); return k === "is" ? (a === 2 ? -1 : 0) + (dvGorunur() ? -1 : 0) + (prGorunur() ? -1 : 0) : k === "bulus" ? (a ? 1 : 0) : a; }
const _stilEtAyna = stilEt;
stilEt = function (k) { const v = _stilEtAyna(k); return S && S.gor && (S.gor.mk || S.gor.dv || S.gor.pr) ? kis(v + susEt(k), -3, 4) : v; };
giderKanca(() => (S.stil && S.stil.mkS && (S.gor.mk || S.gor.oj) && !S.hapis && !S.asker ? MK_SET[S.stil.mkS - 1][3] : 0), "yasam", "Makyaj malzemesi");
/* askere takı ve makyajla gidilmez */
const _askBaslaAyna = askereBasla;
askereBasla = function () { const g = S.gor, o = {}; for (const k of ["mk", "oj", "pr"]) if (g[k]) { o[k] = g[k]; delete g[k]; } if (Object.keys(o).length) stil().asSus = o; return _askBaslaAyna.apply(this, arguments); };
YIL_KANCA.push(() => { const D = S.stil; if (D && D.asSus && !S.asker) { Object.assign(S.gor, D.asSus); delete D.asSus; } });

/* üniformalı işler görünen dövmeyi kabul etmez; ötekilerde görüşmeyi etkiler */
const AY_UNIFORMA = ["polis", "astsubay", "subay"], _uygunAyna = uygunluk, _basvurAyna = basvur;
uygunluk = function (m) { const r = _uygunAyna(m); return r || (AY_UNIFORMA.includes(m.id) && S.gor && dvGorunur() ? "El ve boyun dövmesiyle bu göreve alınmazsın" : r); };
basvur = function (m) { const r = _basvurAyna(m); return typeof r === "string" && !m.kpss && /olumsuz sonuçlandı/.test(r) && susEt("is") < 0 ? `${m.ad} görüşmesinde müdürün gözü sürekli ${dvGorunur() ? "dövmene" : prGorunur() ? "yüzündeki takıya" : "makyajına"} kaydı. Başvurun olumsuz sonuçlandı.` : r; };

const ayDv = (f) => (s) => !s.hapis && !s.asker && !!(s.gor && s.gor.dv && s.gor.dv.some((x) => f(x, s))), ayAd = (x) => x.asil || x.yz;
OLAYLAR.push(
  { id: "mk-anne", w: 6, k: (s) => s.yas >= 15 && s.yas < 18 && !s.hapis && !!(s.gor.mk || s.gor.oj) && canli("anne").length > 0, b: "Annen makyajını fark etti", m: () => `${canli("anne")[0].ad} kapıda durup yüzüne baktı: "Bu ne hâl, düğün mü var?"`, s: [
    { a: "\"Bana öğretsene\" de", f: () => { yakin(canli("anne")[0], 9); st("mutluluk", 5); return "Önce burun kıvırdı, sonra kendi çantasını getirdi. Aynanın önünde bir saat güldünüz."; } },
    { a: "Hemen sil", f: () => { delete S.gor.mk; yakin(canli("anne")[0], 3); st("mutluluk", -3); return "Yüzünü yıkadın. Annen havluyu uzatırken \"böyle de güzelsin\" dedi."; } },
    { a: "Omuz silk ve çık", f: () => { yakin(canli("anne")[0], -6); st("mutluluk", 2); return "Kapı arkandan kapandı. Akşam yemeğinde konu açılmadı ama hava ağırdı."; } },
  ] },
  { id: "mk-okul", w: 4, k: (s) => s.yas >= 15 && s.yas < 18 && !s.hapis && !!(s.gor.oj || s.gor.mk || s.gor.pr), b: "Kapıda kontrol", m: () => (S.gor.pr ? "Nöbetçi öğretmen yüzündeki takıyı gösterdi: \"O burada kalacak.\"" : "Nöbetçi öğretmen yüzüne ve ellerine baktı: \"Lavabo şurada, seni bekliyorum.\""), s: [
    { a: "Dediğini yap", f: () => { st("mutluluk", -2); return "Beş dakika sonra sınıftaydın. Arka sıradakiler alkışladı."; } },
    { a: "\"Alerjim var, bu ilaç\" de", f: () => { if (sans(0.35)) { st("mutluluk", 5); return "Öğretmen gülmemek için başını çevirdi. \"Geç bakalım\" dedi."; } st("mutluluk", -4); canli("anne").concat(canli("baba")).slice(0, 1).forEach((p) => yakin(p, -4)); return "Velin arandı. Akşam bir de evde anlattın."; } },
  ] },
  { id: "mk-alerji", w: 4, k: (s) => !s.hapis && !!s.gor.mk && !!s.stil && s.stil.mkS === 1, b: "Gözlerin kızardı", m: "Sabah gözlerin şiş uyandın. Ucuz setin arkasındaki yazıyı ilk kez okudun: içeriği yazmıyor.", s: [
    { a: "Doktora git", f: () => { para(-fx(900)); st("saglik", -2); return "Krem verdiler. Doktor seti çöpe atmanı söyledi."; } },
    { a: "Kaliteli set al", f: () => { const n = fx(MK_SET[1][2]); if (S.para < n) { st("saglik", -4); return "Fiyatına baktın, kapattın. Kızarıklık bir haftada geçti."; } para(-n); S.stil.mkS = 2; st("saglik", -1); return "Yeni set pahalıydı ama bir daha gözlerin yanmadı."; } },
    { a: "Geçer de", f: () => { st("saglik", -6); return "Geçti ama iki hafta sürdü. Herkes ağladığını sandı."; } },
  ] },
  { id: "mk-iltifat", w: 2, k: (s) => !s.hapis && s.yas >= 18 && !!s.gor.mk, f: () => { st("mutluluk", 3); const m = S.gor.mk; return m.ruj && mkAgir(m) ? sec(["Kasadaki kadın eğilip fısıldadı: \"Rujunun markasını söyler misin?\"", "Bir arkadaşın makyajını kendi düğünü için de yapmanı istedi."]) : "Bugün üç kişi sana dinlenmiş göründüğünü söyledi."; } },
  { id: "mk-erkek", w: 2, k: (s) => !s.hapis && s.yas >= 16 && s.cins === "E" && !!(s.gor.mk || s.gor.oj), b: "Yolda bir laf", m: "Durakta biri yüzüne ve ellerine bakıp yanındakine yüksek sesle güldü.", s: [
    { a: "Duymazdan gel", f: () => { st("mutluluk", -2); return "Kulaklığını taktın. Otobüste yanına oturan kişi \"çok yakışmış\" dedi."; } },
    { a: "\"Sana da yaparım\" de", f: () => { if (sans(0.7)) { st("mutluluk", 5); return "Durak koptu. Gülen kişi de sonunda gülümsedi, bu kez başka türlü."; } st("mutluluk", -4); return "Tartışma uzadı, otobüsü kaçırdın."; } },
  ] },
  { id: "dv-is", w: 5, k: (s) => !!s.is && !s.is.yarim && !s.hapis && !!s.stil && s.stil.dvIs !== s.is.id && (dvGorunur(s.gor) || prGorunur(s.gor)), b: "Müdürün odası", m: () => `Müdürün lafı dolandırdı, sonunda söyledi: "${dvGorunur() ? "Müşterinin gözü dövmene takılıyor" : "Müşterinin gözü yüzündeki takıya takılıyor"}. Bir çaresi yok mu?"`, s: [
    { a: "Mesaide gizle", f: () => { S.stil.dvIs = S.is.id; perf(3); st("mutluluk", -3); return dvGorunur() ? "Her sabah on dakikan kapatıcıyla geçiyor. Müdür memnun, sen idare ediyorsun." : "Her sabah çıkarıp cebine koyuyorsun. Müdür memnun, sen idare ediyorsun."; } },
    { a: "\"İşime bakın\" de", f: () => { S.stil.dvIs = S.is.id; if (S.is.perf >= 55 || sans(0.35)) { st("mutluluk", 5); perf(1); return "Son üç ayın rakamlarını önüne koydun. Konu bir daha açılmadı."; } perf(-9); st("mutluluk", -2); return "\"Rakamlara da bakıyoruz\" dedi. Toplantı soğuk bitti."; } },
  ] },
  { id: "dv-eski", w: 9, k: (s) => ayDv((x) => x.yz && !x.bitti && (x.sol || 0) < 0.6 && s.kisiler.some((p) => p.tip === "eski" && p.ad === ayAd(x)))(s), b: "Kalan isim", m: () => { const x = dvListe().find((q) => q.yz && !q.bitti && S.kisiler.some((p) => p.tip === "eski" && p.ad === ayAd(q))); return `Aynada gözün yine oraya takıldı. ${ayAd(x)} gitti ama adı hâlâ üstünde.`; }, s: [
    { a: "Lazere başla", f: () => { const x = dvListe().find((q) => q.yz && !q.bitti && S.kisiler.some((p) => p.tip === "eski" && p.ad === ayAd(q))); x.bitti = 1; const r = dvLazer(x); return r && r.m ? r.m : r; } },
    { a: "Üstünü gülle kapattır", f: () => { const x = dvListe().find((q) => q.yz && !q.bitti && S.kisiler.some((p) => p.tip === "eski" && p.ad === ayAd(q))), n = fx(4900); if (S.para < n) { x.bitti = 1; return "Fiyatı sordun, sonra uzun kollu giydin."; } para(-n); Object.assign(x, { d: "gul", b: 2, r: 1, yas: S.yas }); delete x.yz; delete x.asil; delete x.sol; st("mutluluk", 6); return "Harfler gülün yapraklarının altında kayboldu. Dövmeci \"bunu ayda üç kez yapıyorum\" dedi."; } },
    { a: "Kalsın, o da benim geçmişim", f: () => { const x = dvListe().find((q) => q.yz && !q.bitti && S.kisiler.some((p) => p.tip === "eski" && p.ad === ayAd(q))); x.bitti = 1; const e = canli("es").concat(canli("sevgili"))[0]; if (e) { yakin(e, -7); return `${e.ad} bir şey demedi ama o kolundan tarafa oturmamaya başladı.`; } st("mutluluk", 1); return "Kimse sormadı, sen de anlatmadın."; } },
  ] },
  { id: "dv-cocuk", w: 3, k: (s) => ayDv(() => true)(s) && canli("cocuk").some((c) => c.yas >= 3 && c.yas <= 9), f: () => { const c = canli("cocuk").find((q) => q.yas >= 3 && q.yas <= 9), x = sec(dvListe()); yakin(c, 5); st("mutluluk", 5); return `${c.ad} keçeli kalemle kendi koluna senin ${DV_[x.d].ad.toLocaleLowerCase("tr")} dövmenin aynısını çizmiş. Üç gün yıkatmadı.`; } },
  { id: "dv-es", w: 2.5, k: (s) => !s.hapis && !s.asker && s.yas >= 18 && s.yas < 50 && canli("arkadas").some((p) => p.yas >= 18 && p.yakinlik >= 65) && !(s.gor.dv || []).some((x) => x.y === "bilek"), b: "Aynısından iki tane", m: () => { const p = S.bu.dvEs = canli("arkadas").filter((q) => q.yas >= 18 && q.yakinlik >= 65)[0].id; return `${S.kisiler.find((q) => q.id === p).ad} telefondan küçük bir desen gösterdi: "Bileğimize aynısını yaptıralım mı?"`; }, s: [
    { a: "Yaptır", f: () => { const p = S.kisiler.find((q) => q.id === S.bu.dvEs), n = fx(1500); if (S.para < n) return "Paran çıkışmadı. Tükenmez kalemle çizdiniz, akşama silindi."; para(-n); (S.gor.dv || (S.gor.dv = [])).push({ d: sec(["ay", "dalga", "sonsuz", "gunes"]), y: "bilek", s: 0, r: 0, b: 1, yas: S.yas }); if (p) yakin(p, 12); st("mutluluk", 8); return `Yan yana iki koltuk, iki küçük dövme. ${p ? p.ad : "Arkadaşın"} acıdan şarkı söyledi.`; } },
    { a: "\"Bana göre değil\" de", f: () => { const p = S.kisiler.find((q) => q.id === S.bu.dvEs); if (p) yakin(p, -3); return "Omuz silkti. Bir hafta sonra tek başına yaptırdı ve fotoğrafını sana attı."; } },
  ] },
  { id: "dv-torun", w: 3, k: (s) => s.yas >= 60 && ayDv(() => true)(s), f: () => { st("mutluluk", 4); const x = sec(dvListe()); return `Parkta bir çocuk ${dvYerAd(x).toLocaleLowerCase("tr")} üstündeki ${DV_[x.d].ad.toLocaleLowerCase("tr")} dövmesini sordu. "${x.yas ? S.dogum + x.yas : "Çok eski bir"} yılından kalma" dedin, gözleri büyüdü.`; } },
  { id: "dv-foto", w: 1.6, k: (s) => ayDv((x) => (x.sol || 0) < 0.2 && x.b !== 0)(s) && s.yas < 55, b: "Vitrine konacak kadar", m: "Dövmecin mesaj attı: \"Fotoğrafını stüdyonun duvarına asabilir miyim? Karşılığında sana bir indirim.\"", s: [
    { a: "Olur", f: () => { para(fx(1200)); st("mutluluk", 4); return "Artık koca bir posterde yalnız kolun var. Altında adın yazmıyor ama sen biliyorsun."; } },
    { a: "Adımı da yaz", f: () => { st("mutluluk", 5); return "Yazdılar. Mahalleden iki kişi seni posterden tanıdı."; } },
    { a: "Olmaz", f: () => "\"Saygı duyarım\" yazdı ve kalp attı." },
  ] },
  { id: "pr-takildi", w: 3, k: (s) => !s.hapis && !s.asker && !!s.gor.pr && s.yas >= 16, f: () => { st("saglik", -2); return sec(["Kazağını çıkarırken takın ilmeğe takıldı. Beş dakika kapüşonun içinde yardım bekledin.", "Metal dedektörü öttü. Güvenlik önce kemerini, sonra yüzünü gösterdi."]); } },
);
