"use strict";
/* Markalar çarşısı: marka vitrini, marka mağazası, markalı deneme kabini, giyilmeyen ürünler (saat, çanta, top), ikinci el satış ve olaylar.
   Ürünler marka.js içindedir. Görseller marka/ klasöründe: <marka>.js (o markanın bütün resimleri, ilk gerektiğinde iner; ekrana gelmeyen resim açılmaz), logolar.webp (5 sütun).
   Durum: S.stil.aksM = [{ u, r, y }] markalı şapka ve gözlükler · S.stil.esya = [{ u, r, y, k }] giyilmeyenler (k: kullanılıyor) · S.gor.aksU = { kasket: [u, r] } */

const MR_AD = Object.keys(MARKA);
const mrYer = (i, kol, top) => { const s = Math.ceil(top / kol), x = i % kol, y = Math.floor(i / kol); return `background-size:${kol * 100}% ${s * 100}%;background-position:${(x / (kol - 1)) * 100}% ${s > 1 ? (y / (s - 1)) * 100 : 0}%`; };
/* ürünün hazır çizilmiş görseli */
/* ürün resmi: paket indiyse hemen, inmediyse yeri ayrılır ve paket gelince doldurulur */
const MRP = {}, MRS = {}, MRA = {};
function mrPak(m, o) { Object.assign(MRP, o); }
function mrAdres(a) {
  if (MRA[a]) return MRA[a]; const j = a.lastIndexOf("-"), P = MRP[a.slice(0, j)], i = +a.slice(j + 1); if (!P || !P[i]) return "";
  const t = atob(P[i]), b = new Uint8Array(t.length); for (let q = 0; q < t.length; q++) b[q] = t.charCodeAt(q);
  P[i] = 0; return (MRA[a] = URL.createObjectURL(new Blob([b], { type: "image/webp" })));
}
const mrDoldur = () => { for (const x of document.querySelectorAll("i[data-mru]")) { const a = mrAdres(x.dataset.mru); if (a) { x.style.backgroundImage = `url(${a})`; x.removeAttribute("data-mru"); } } };
function mrIndir(m, kez = 0) {
  if (MRS[m]) return; MRS[m] = 1; const s = document.createElement("script"); s.src = `marka/${m}.js`; s.async = true;
  s.onload = () => { s.remove(); mrDoldur(); }; s.onerror = () => { s.remove(); MRS[m] = 0; if (kez < 5) setTimeout(() => { if (document.querySelector("i[data-mru]")) mrIndir(m, kez + 1); }, 1500 * (kez + 1)); };
  document.head.appendChild(s);
}
function urunRes(u, r) { const a = `${u}-${Math.max(0, URUNLER[u].r.findIndex((v) => v[1] === r))}`, y = mrAdres(a); if (!y) mrIndir(URUNLER[u].m); return `<i class="crs-u" aria-hidden="true" ${y ? `style="background-image:url(${y})"` : `data-mru="${a}"`}></i>`; }
const markaLogo = (m) => `<i class="crs-l" aria-hidden="true" style="${mrYer(MR_AD.indexOf(m), 5, MR_AD.length)}"></i>`;
const markaRenk = (m) => `--mr:${MARKA[m].r[0]};--mrf:${MARKA[m].r[1]}`;
const urunUygun = (p) => { const g = giyimBul(p.t); return !g || giyimUygun(g); };
const urunIndirim = (p) => { if (p.kap || MARKA[p.m].g === "Lüks") return 0; const T = tohum(`${p.u}${yrYil()}mi`); return T() < 0.2 ? [0.2, 0.3, 0.4, 0.5][Math.floor(T() * 4)] : 0; };
const urunFiyat = (p) => fx(p.n * (1 - urunIndirim(p)));
/* aranan modeller bazı yıllar tükenir */
const urunYok = (p) => !!p.kap && tohum(`${p.u}${yrYil()}stok`)() < 0.3;
const aksEs = (v, x) => (x ? !!v && v[0] === x.u && v[1] === x.r : !v);
const aksVar = (v) => (stil().aksM || []).some((x) => aksEs(v, x));
const urunVar = (p, r) => (p.t === "esya" ? (stil().esya || []).some((x) => x.u === p.u && x.r === r) : p.a ? aksVar([p.u, r]) : stil().dolap.some((x) => x.u === p.u && x.r === r && !x.c));
const urunBende = (p) => p.r.some((v) => urunVar(p, v[1]));
const urunKat = (p) => (p.t === "esya" ? "diger" : p.a ? "aks" : giyimBul(p.t).yer);
const URUN_KAT = [["ayak", "Ayakkabı"], ["ust", "Üst"], ["tek", "Elbise"], ["alt", "Alt"], ["aks", "Şapka ve gözlük"], ["diger", "Saat, çanta, diğer"]];
const yuvarF = (n) => { const k = Math.pow(10, Math.max(1, Math.floor(Math.log10(Math.max(10, n))) - 1)); return Math.round(n / k) * k; };
/* ikinci el değeri: aranan modeller değerini korur, bazıları değerlenir */
function ikinciEl(x) { const p = URUNLER[x.u], yil = Math.max(0, S.yas - x.y); return yuvarF(fx(p.n) * (x.c ? 0.04 : p.artar ? 0.95 * Math.pow(1 + p.artar, yil) : (p.kap ? 0.95 : 0.5) * Math.max(0.12, 1 - yil * (p.kap ? 0.08 : 0.17)))); }

/* ---------- vitrin ---------- */
let crGrup = "hep", mrKat = "hep";
const crGozde = () => { const T = tohum(`gozde${yrYil()}`), L = URUN_L.filter((p) => urunUygun(p) && !urunYok(p) && MARKA[p.m].g !== "Mağaza"), o = []; while (o.length < 8 && L.length) { const p = L.splice(Math.floor(T() * L.length), 1)[0]; if (o.filter((q) => q.m === p.m).length < 2 && o.filter((q) => q.t === p.t).length < 2) o.push(p); } return o; };
const fiyatYaz = (p) => { const i = urunIndirim(p); return `${i ? `<s>${tl(fx(p.n))}</s> ` : ""}<strong${i ? ' class="ind"' : ""}>${tl(urunFiyat(p))}</strong>`; };
/* ürüne dokununca: giyilen kabine, giyilmeyen ürün sayfasına gider */
function urunAc(p, r) {
  if (urunYok(p) && !urunBende(p)) return tost(`${MARKA[p.m].ad} ${p.ad} bu yıl tükendi. Seneye yeniden bak.`);
  const v = r || (p.r.find((q) => urunVar(p, q[1])) || p.r[0])[1]; if (p.t === "esya") return sayfaAc(() => esyaVitrin(p, urunRenk[p.u] || v));
  mgD = null; const D = mgTas(); urunGiy(D, p, v); sayfaAc(deneSayfasi);
}
const urunRenk = {};
const urunGiy = (D, p, r) => { if (p.a) { const k = p.a; if (k.startsWith("gz-")) { for (const q of Object.keys(D.aksU)) if (q.startsWith("gz-")) delete D.aksU[q]; D.gz = k.slice(3); } else { D.aks = D.aks.filter((y) => !["bere", "kasket"].includes(y)).concat(k); delete D.aksU.bere; delete D.aksU.kasket; } D.aksU[k] = [p.u, r]; D.sec = { u: p.u, r, aks: k }; } else mgGiy(D, p.t, r, p.u); };
const urunKart = (p) => { const yok = urunYok(p) && !urunBende(p), i = urunIndirim(p); return `<button class="crs-k${yok ? " yok" : ""}" data-a="${act(() => urunAc(p))}"><span class="crs-t">${i ? `<em>%${Math.round(i * 100)}</em>` : yok ? '<em class="yk">Tükendi</em>' : p.kap ? '<em class="kp">Aranan</em>' : ""}${urunRes(p.u, p.r[0][1])}</span><b>${esc(p.ad)}</b><small>${urunBende(p) ? "Sende var" : p.r.length > 1 ? `${p.r.length} renk` : esc(p.r[0][0])}</small><span class="crs-f">${fiyatYaz(p)}</span></button>`; };
/* giyim mağazasının üstündeki geçiş */
const carsiSerit = () => `<button class="crs-gec" data-a="${act(() => sayfaAc(carsiSayfasi))}"><span class="st-m"><b>Markalar çarşısı</b><small>${MR_AD.length} gerçek marka, ${URUN_L.length} ürün</small></span><span class="crs-gl">${["nike", "adidas", "levis", "lacoste"].map((m) => `<u style="${markaRenk(m)}">${markaLogo(m)}</u>`).join("")}</span></button>`;
function carsiSayfasi() {
  const G = ["hep", ...MARKA_G], L = MR_AD.filter((m) => crGrup === "hep" || MARKA[m].g === crGrup), ind = URUN_L.filter((p) => urunIndirim(p) && urunUygun(p)).length;
  const h = `<div class="crs-cuz"><span>Cebinde <b>${tl(S.para)}</b></span><span>${ind} üründe indirim</span></div>
    <h3>Bu yılın gözdeleri</h3><div class="crs-vit">${crGozde().map((p) => `<button style="${markaRenk(p.m)}" data-a="${act(() => urunAc(p))}"><small>${MARKA[p.m].ad}</small>${urunRes(p.u, p.r[0][1])}<b>${esc(p.ad)}</b><span>${tl(urunFiyat(p))}</span></button>`).join("")}</div>
    <h3>Markalar</h3><div class="crs-cip" role="group" aria-label="Marka türü">${G.map((g) => `<button class="${crGrup === g ? "on" : ""}" aria-pressed="${crGrup === g}" data-a="${act(() => { crGrup = g; ses("tik"); sayfaCiz(true); })}">${g === "hep" ? "Hepsi" : g}</button>`).join("")}</div>
    <div class="crs-g">${L.map((m) => `<button class="crs-m" data-a="${act(() => { mrKat = "hep"; sayfaAc(() => markaSayfasi(m)); })}"><span style="${markaRenk(m)}">${markaLogo(m)}</span><b>${esc(MARKA[m].ad)}</b><small>${esc(MARKA[m].a)}</small></button>`).join("")}</div>
    <p class="not">Marka ve ürün adları sahiplerine aittir; oyunun bu markalarla bağı yoktur. Fiyatlar yaklaşıktır.</p>`;
  return { b: "Markalar çarşısı", cls: "yr yr-markalar", tabela: ["Markalar çarşısı", `${MR_AD.length} marka bir arada`, "aski"], h };
}
function markaSayfasi(m) {
  const M = MARKA[m], T = URUN_L.filter((p) => p.m === m && urunUygun(p)), K = URUN_KAT.filter(([k]) => T.some((p) => urunKat(p) === k)); if (mrKat !== "hep" && !K.some(([k]) => k === mrKat)) mrKat = "hep";
  const L = T.filter((p) => mrKat === "hep" || urunKat(p) === mrKat);
  const h = `<div class="crs-ban" style="${markaRenk(m)}">${markaLogo(m)}<p>${esc(M.a)}</p></div>
    <div class="crs-cuz"><span>${T.length} ürün</span><span>Cebinde <b>${tl(S.para)}</b></span></div>
    ${K.length > 1 ? `<div class="crs-cip" role="group" aria-label="Ürün türü">${[["hep", "Hepsi"], ...K].map(([k, ad]) => `<button class="${mrKat === k ? "on" : ""}" aria-pressed="${mrKat === k}" data-a="${act(() => { mrKat = k; ses("tik"); sayfaCiz(true); })}">${ad}</button>`).join("")}</div>` : ""}
    <div class="crs-ug">${L.map(urunKart).join("")}</div>
    <p class="not">Giysilere dokununca deneme kabininde üstünde görürsün.</p>`;
  return { b: M.ad, cls: "yr yr-markalar", tabela: [M.ad, M.g, "aski"], h };
}

/* ---------- markalı deneme kabini ---------- */
function urunKabini(D) {
  const sc = D.sec, p = URUNLER[sc.u], M = MARKA[p.m], v = p.r.find((q) => q[1] === sc.r) || p.r[0], kt = urunKat(p), P = mgSepet(D), top = P.reduce((a, q) => a + q.f, 0), dolu = stil().dolap.length + P.filter((q) => q.k !== "aks").length > MG_DOLAP, yn = (f) => act(() => { f(); ses("tik"); sayfaCiz(true); }), g = giyimBul(p.t);
  const kad = p.a ? "yuz" : kt === "ayak" ? "ayak" : "boy"; if (D.kad !== kad) { D.kad = kad; D.kadY = 1; }
  const gor = mgGor(D), o = { gor, yas: S.yas, cins: S.cins, av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), mutluluk: 72 }, kad, ayak: 1, dekor: "marka", doner: kad === "boy" ? 1 : 0, et: "Aynadaki sen", yedek: `<div class="crs-yed">${urunRes(p.u, v[1])}</div>` }; if (D.kadY) { o.kadH = kad; D.kadY = 0; }
  const ayni = URUN_L.filter((q) => q.m === p.m && q.u !== p.u && q.t !== "esya" && urunUygun(q) && !urunYok(q)).sort((a, b) => (urunKat(b) === kt) - (urunKat(a) === kt)), puan = (k) => kis(g[k] + (M.e || 0), -3, 4), var_ = urunVar(p, v[1]);
  return { b: "Deneme kabini", cls: "yr yr-markalar yr-kabin", tabela: [M.ad, "Deneme kabini", "aski"], h: `<div style="${markaRenk(p.m)};--mrl:${mrYer(MR_AD.indexOf(p.m), 5, MR_AD.length).replace("background-size:", "").replace(";background-position:", ";--mrp:")}">${b3SahneYa("kabin", o)}</div>
    <div class="crs-ad"><span><small>${esc(M.ad)}</small><b>${esc(p.ad)}</b></span><span class="crs-f">${var_ ? "<strong>Sende var</strong>" : fiyatYaz(p)}</span></div>
    <p class="crs-rn">Renk: <b>${esc(v[0])}</b></p><div class="crs-rs" role="group" aria-label="Renk">${p.r.map((q) => `<button class="${q === v ? "on" : ""}" aria-pressed="${q === v}" aria-label="${esc(q[0])}" data-a="${yn(() => urunGiy(D, p, q[1]))}">${urunRes(p.u, q[1])}</button>`).join("")}</div>
    ${g ? gdPuan(puan) : ""}
    ${P.length ? `<div class="gd-sp"><h4>Alacakların</h4>${P.map((q) => `<div>${q.k === "aks" ? "" : `<i style="background:${q.x.r}"></i>`}<span>${esc(q.ad)}</span><b>${tl(q.f)}</b><button aria-label="${esc(q.ad)} vazgeç" data-a="${yn(() => { q.at(); })}">×</button></div>`).join("")}</div>` : ""}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => yap(() => mgAl(D)))}"${!P.length || dolu || S.para < top ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${!P.length ? "Üstündekilerin hepsi zaten senin" : dolu ? "Dolabında yer kalmadı" : S.para < top ? `Paran yetmiyor, ${tl(top)}` : `Satın al ve giy · ${tl(top)}`}</b></span></button></div>
    ${ayni.length ? `<h3>Bununla dene</h3><div class="crs-yan">${ayni.slice(0, 14).map((q) => { const k = q.a ? (D.aksU[q.a] || [])[0] === q.u : (D[giyYuva(q.t)] || {}).u === q.u; return `<button class="${k ? "on" : ""}" aria-pressed="${k}" data-a="${yn(() => urunGiy(D, q, q.r[0][1]))}">${urunRes(q.u, k && !q.a ? D[giyYuva(q.t)].r : q.r[0][1])}<small>${esc(q.ad)}</small><b>${tl(urunFiyat(q))}</b></button>`; }).join("")}</div>` : ""}` };
}

/* ---------- giyilmeyen ürünler ---------- */
const ESYA_ETKI = { spor: "Her yıl sağlığına küçük bir katkısı olur", okul: "Öğrenciyken her yıl zekâna küçük bir katkısı olur", is: "Kullanırken iş görüşmelerinde artı puan", luks: "Kullanırken her ortamda artı puan" };
const esyaYeri = (p) => (p.kol ? "saat" : p.c.startsWith("kemer") ? "kemer" : "canta"), esyaTakilir = (p) => p.e === "is" || p.e === "luks";
/* takılı eşyaların ortama katkısı en çok bir puandır */
const esyaEk = (k) => ((S.stil && S.stil.esya) || []).some((x) => x.k && URUNLER[x.u] && (URUNLER[x.u].e === "luks" || (URUNLER[x.u].e === "is" && k === "is"))) ? 1 : 0;
const esyaKullan = (x) => { const y = esyaYeri(URUNLER[x.u]); for (const q of stil().esya) if (q !== x && URUNLER[q.u] && esyaTakilir(URUNLER[q.u]) && esyaYeri(URUNLER[q.u]) === y) delete q.k; if (x.k) delete x.k; else x.k = 1; };
function esyaVitrin(p, r) {
  const M = MARKA[p.m], v = p.r.find((q) => q[1] === (urunRenk[p.u] || r)) || p.r[0], f = urunFiyat(p), vr = urunVar(p, v[1]), yok = urunYok(p);
  const al = () => { if (S.para < f) return null; para(-f); const K = stil(), x = { u: p.u, r: v[1], y: S.yas }; (K.esya || (K.esya = [])).push(x); if (esyaTakilir(p)) esyaKullan(x); st("mutluluk", p.e === "luks" ? 6 : 3); if (p.e === "luks") st("gorunus", 1); sayfaGeri(); return `${M.ad} ${p.ad} aldın. ${p.z}.`; };
  return { b: p.ad, cls: "yr yr-markalar", tabela: [M.ad, "Ürün", "aski"], h: `<div class="crs-buy">${urunRes(p.u, v[1])}</div>
    <div class="crs-ad"><span><small>${esc(M.ad)}</small><b>${esc(p.ad)}</b></span><span class="crs-f">${fiyatYaz(p)}</span></div>
    ${p.r.length > 1 ? `<p class="crs-rn">Renk: <b>${esc(v[0])}</b></p><div class="crs-rs" role="group" aria-label="Renk">${p.r.map((q) => `<button class="${q === v ? "on" : ""}" aria-pressed="${q === v}" aria-label="${esc(q[0])}" data-a="${act(() => { urunRenk[p.u] = q[1]; ses("tik"); sayfaCiz(true); })}">${urunRes(p.u, q[1])}</button>`).join("")}</div>` : ""}
    <ul class="crs-oz"><li>${esc(p.z)}</li>${p.e ? `<li>${ESYA_ETKI[p.e]}</li>` : ""}${p.artar ? "<li>İkinci elde değerini korur, yıllar geçtikçe artar</li>" : ""}</ul>
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => yap(al))}"${vr || yok || S.para < f ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${vr ? "Bunu zaten aldın" : yok ? "Bu yıl tükendi" : S.para < f ? `Paran yetmiyor, ${tl(f)}` : `Satın al · ${tl(f)}`}</b></span></button></div>` };
}
/* gardıroptaki bölüm */
const esyaBolumu = () => { const L = (stil().esya || []).filter((x) => URUNLER[x.u]); return L.length ? `<h3>Saat, çanta ve diğerleri</h3><div class="gd-g crs-ak">${L.map((x) => { const p = URUNLER[x.u]; return `<button class="gd-a${x.k ? " on" : ""}" data-a="${act(() => sayfaAc(() => esyaSayfasi(x)))}"><span class="crs-z">${urunRes(x.u, x.r)}</span><b>${esc(p.ad)}</b><small>${x.k ? "Kullanıyorsun" : MARKA[p.m].ad}</small></button>`; }).join("")}</div>` : ""; };
function esyaSayfasi(x) {
  const K = stil(); if (!(K.esya || []).includes(x)) return gardiropSayfasi(); const p = URUNLER[x.u], M = MARKA[p.m], sf = ikinciEl(x), at = () => { K.esya = K.esya.filter((q) => q !== x); };
  const kim = S.kisiler.filter((q) => q.canli && ["es", "sevgili", "anne", "baba", "kardes", "cocuk", "arkadas"].includes(q.tip) && !(q.tip === "cocuk" && q.yas < 5)).sort((a, b) => b.yakinlik - a.yakinlik).slice(0, 5);
  const ver = (q) => { at(); const n = Math.min(25, Math.round(6 + Math.log10(1 + p.n / 500) * 7)); yakin(q, n); st("mutluluk", 3); return `${M.ad} ${p.ad} artık ${q.ad} için. Paketi açınca bir an konuşamadı, sonra sana sarıldı.`; };
  return { b: p.ad, cls: "yr yr-gardirop", tabela: [p.ad, M.ad, "aski"], h: `<div class="crs-buy">${urunRes(x.u, x.r)}</div><p class="not">${S.dogum + x.y} yılında aldın. ${esc(p.z)}.${p.e ? ` ${ESYA_ETKI[p.e]}.` : ""}</p>
    <div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => yap(() => { at(); para(sf); sayfaGeri(); return `${M.ad} ${p.ad} ikinci elde ${tl(sf)} etti.`; }))}"><span class="st-m"><b>İkinci el sat</b><small>${tl(sf)} eder</small></span></button>
    ${kim.length ? `<button class="satir yr-b yr-iki" data-a="${act(() => sor({ b: "Kime hediye edeceksin?", m: `${M.ad} ${p.ad}`, s: [...kim.map((q) => ({ a: `${q.ad}, ${iliskiAd(q).toLocaleLowerCase("tr")}`, f: () => { const m = ver(q); sayfaGeri(); return m; } })), { a: "Vazgeç", direkt: true, f: () => {} }] }))}"><span class="st-m"><b>Birine hediye et</b></span></button>` : ""}
    ${esyaTakilir(p) ? `<button class="satir yr-b yr-ana" data-a="${act(() => { esyaKullan(x); ses("tik"); kaydet(); sayfaCiz(true); })}"><span class="st-m"><b>${x.k ? "Kullanmayı bırak" : "Kullan"}</b></span></button>` : ""}</div>` };
}
YIL_KANCA.push(() => {
  const E = ((S.stil && S.stil.esya) || []).map((x) => URUNLER[x.u]).filter(Boolean); if (!E.length || S.hapis) return;
  if (S.yas < 65 && E.some((p) => p.e === "spor")) st("saglik", 1); if (S.yas < 25 && E.some((p) => p.e === "okul")) st("zeka", 1);
});

/* ---------- olaylar ---------- */
const mrUst = (f) => { if (!S.gor || !S.stil) return null; for (const k of ["ayk", "giy"]) { const x = yuvaDolap(k), p = prc(x); if (p && (!f || f(p, x))) return x; } return null; };
const mrVer = (u, r, ek_) => { const p = URUNLER[u], K = stil(), v = r || sec(p.r)[1]; if (p.t === "esya") (K.esya || (K.esya = [])).push({ u, r: v, y: S.yas }); else if (p.a) (K.aksM || (K.aksM = [])).push({ u, r: v, y: S.yas }); else K.dolap.push({ t: p.t, r: v, u, y: S.yas, m: 3, ...(ek_ || {}) }); return p; };
const mrYerVar = () => stil().dolap.length < MG_DOLAP, mrCocuk = () => canli("cocuk").filter((c) => c.yas >= 8 && c.yas <= 17);
let mrO = {};
OLAYLAR.push(
  { id: "crs-cekilis", w: 1.6, k: (s) => !s.hapis && !s.asker && s.yas >= 15 && s.yas <= 55 && mrYerVar() && s.para >= fx(9000), b: "Sınırlı sayıda", m: "Air Jordan 1 bu sabah saat onda çıkıyor. Uygulama çekilişle satıyor, mağazanın önünde de gece yarısından beri sıra var.", s: [
    { a: "Çekilişe katıl", f: () => { const p = URUNLER.jaj1; if (sans(0.3)) { para(-fx(p.n)); mrVer("jaj1"); st("mutluluk", 7); return { b: "Kazandın", m: `Bildirim geldi: "Tebrikler." ${tl(fx(p.n))} çekildi, kutu iki gün sonra kapıdaydı.`, t: "iyi" }; } st("mutluluk", -2); return "Ekranda aynı cümle: \"Bu sefer olmadı.\" On dakika sonra aynı ayakkabı ikinci elde üç katına satılıyordu."; } },
    { a: "Geceden sıraya gir", f: () => { const p = URUNLER.jaj1; st("saglik", -2); if (sans(0.6)) { para(-fx(p.n)); mrVer("jaj1"); st("mutluluk", 6); return "Sabaha kadar termosla çay içtiniz. Kapı açılınca kalan son üç çiftten birini aldın."; } st("mutluluk", -3); return "Önündeki kişi son çifti aldı. Eve donmuş ayaklarla döndün."; } },
    { a: "Boş ver, uyu", f: () => "Alarmı kapatıp öbür tarafa döndün. Eski ayakkabın hâlâ sağlam." },
  ] },
  { id: "crs-cakma", w: 1.8, k: (s) => !s.hapis && !s.asker && s.yas >= 14 && s.yas <= 60 && mrYerVar() && s.para >= fx(1200), b: "Pazarda tanıdık bir logo", m: () => { mrO.u = sec(["asam", "naf1", "ndunk", "lpol", "tnup", "asup"]); const p = URUNLER[mrO.u]; return `Pazarcı sesini alçalttı: "Aynı fabrikadan çıkma bu." Tezgâhta ${MARKA[p.m].ad} ${p.ad} duruyordu, etiketinde ${tl(fx(p.n * 0.12))} yazıyordu.`; }, s: [
    { a: "Al, kim anlayacak", f: () => { const p = URUNLER[mrO.u] || URUNLER.asam; para(-fx(p.n * 0.12)); mrVer(p.u, null, { c: 1 }); if (sans(0.45)) { st("mutluluk", -3); return "Ertesi gün bir arkadaşın eğilip baktı: \"Bunun logosu ters değil mi?\" Odadaki herkes baktı."; } st("mutluluk", 2); return "Kimse bir şey demedi. Yağmurda boyası biraz aktı, onu da kimse görmedi."; } },
    { a: "Gülümseyip geç", f: () => "Pazarcı arkandan seslendi: \"Bak abi iki tane alana çorap da var!\"" },
  ] },
  { id: "crs-cocuk", w: 2.2, k: (s) => !s.hapis && s.yas >= 25 && mrCocuk().length > 0, b: "Herkeste var", m: () => { const c = sec(mrCocuk()); mrO.c = c.id; mrO.u = sec(["naf1", "asam", "cchu", "vold", "n530"]); const p = URUNLER[mrO.u]; return `${c.ad} telefonundan bir fotoğraf gösterdi: ${MARKA[p.m].ad} ${p.ad}. "Sınıfta bir tek bende yok." Fiyatı ${tl(fx(p.n))}.`; }, s: [
    { a: "Al", f: () => { const c = S.kisiler.find((q) => q.id === mrO.c), p = URUNLER[mrO.u] || URUNLER.naf1; if (S.para < fx(p.n)) { st("mutluluk", -3); return "Kasada kart geçmedi. Eve dönerken ikiniz de konuşmadınız."; } para(-fx(p.n)); if (c) { yakin(c, 9); c.gor && (c.gor.ayk = { t: p.t, r: p.r[0][1], u: p.u }); } st("mutluluk", 4); return `${c ? c.ad : "Çocuğun"} o gece ayakkabıları yatağının yanına koyup uyudu.`; } },
    { a: "Karnesine bağla", f: () => { const c = S.kisiler.find((q) => q.id === mrO.c); if (c) { yakin(c, -1); if (c.zeka != null) c.zeka = kis(c.zeka + 2); } return "Pazarlık uzun sürdü. Sonunda buzdolabına bir ders programı asıldı."; } },
    { a: "\"Marka insanı değil\" de", f: () => { const c = S.kisiler.find((q) => q.id === mrO.c); if (c) yakin(c, sans(0.35) ? 3 : -5); return "Uzun bir konuşma yaptın. Ne kadarını dinlediği yüzünden okunmuyordu."; } },
  ] },
  { id: "crs-okul", w: 3, k: (s) => s.yas >= 13 && s.yas <= 17 && !s.hapis && !mrUst(), b: "Koridorda ayakkabılar", m: "Teneffüste herkes yeni ayakkabısını gösteriyordu. Biri senin ayaklarına bakıp bir şey fısıldadı.", s: [
    { a: "Annenden ya da babandan iste", f: () => { const b = canli("anne").concat(canli("baba")); if (!b.length) return "Evde bunu isteyecek kimse yoktu."; if (sans(0.45) && mrYerVar()) { const p = mrVer(sec(["naf1", "asup", "cchu", "vold", "psue"])); st("mutluluk", 7); yakin(b[0], 4); return { m: `Ay sonunda masanın üstünde bir kutu vardı: ${MARKA[p.m].ad} ${p.ad}. Gardırobunda seni bekliyor.`, t: "iyi" }; } st("mutluluk", -3); return "\"Ayakkabı ayakkabıdır\" dendi ve konu kapandı."; } },
    { a: "Umursama", f: () => { st("mutluluk", sans(0.5) ? 2 : -3); return "Öğlen maçta üç gol attın. Kimse ayakkabına bakmıyordu."; } },
  ] },
  { id: "crs-ayni", w: 1.6, k: (s) => !s.hapis && s.yas >= 14 && !!mrUst((p, x) => !x.c), f: () => { const x = mrUst((p, q) => !q.c), p = prc(x); st("mutluluk", 2); return sec([`Metroda karşında oturan kişinin üstünde de aynı ${MARKA[p.m].ad} ${p.ad} vardı. İkiniz de fark ettiniz, ikiniz de başka yere baktınız.`, `Biri sokakta durdurup sordu: "${p.ad} bu değil mi, kaçtı?" Fiyatı söyleyince ıslık çaldı.`]); } },
  { id: "crs-luks", w: 1.4, k: (s) => !s.hapis && s.yas >= 18 && ((s.stil && s.stil.esya) || []).some((x) => x.k && URUNLER[x.u] && URUNLER[x.u].e === "luks"), b: "Koluna takılan bakış", m: () => { const x = stil().esya.find((q) => q.k && URUNLER[q.u].e === "luks"), p = URUNLER[x.u]; mrO.u = x.u; return `Gece geç saatte arkandan iki kişi yürüyordu. Gözleri ${MARKA[p.m].ad} ${p.ad} üzerindeydi.`; }, s: [
    { a: "Kalabalık bir yere gir", f: () => { if (sans(0.8)) return "Açık bir büfeye girip çay söyledin. On dakika sonra sokak boştu."; const K = stil(), i = K.esya.findIndex((q) => q.u === mrO.u); if (i >= 0) K.esya.splice(i, 1); st("mutluluk", -10); return { m: "Köşeyi dönemeden yetiştiler. Sana bir şey olmadı ama o gitti.", t: "kotu" }; } },
    { a: "Dönüp yüzlerine bak", f: () => { if (sans(0.5)) return "Bir an durdular, sonra karşı kaldırıma geçtiler."; const K = stil(), i = K.esya.findIndex((q) => q.u === mrO.u); if (i >= 0) K.esya.splice(i, 1); st("saglik", -8); st("mutluluk", -9); return { m: "Kısa ve kötü bir boğuşma oldu. Dirseğinde bir yara, bileğinde boşluk kaldı.", t: "kotu" }; } },
  ] },
  { id: "crs-sponsor", w: 2.4, k: (s) => !s.hapis && s.yas >= 16 && s.takipci >= 5e4 && mrYerVar(), b: "Marka iş birliği", m: () => { mrO.m = sec(["nike", "adidas", "puma", "nb", "vans", "mavi", "koton"]); return `${MARKA[mrO.m].ad} pazarlama ekibinden mesaj geldi: bir koli ürün ve ${tl(fx(Math.min(400000, 8000 + S.takipci * 0.12)))}. Karşılığında üç paylaşım istiyorlar.`; }, s: [
    { a: "Kabul et", f: () => { const L = URUN_L.filter((p) => p.m === mrO.m && urunUygun(p) && p.t !== "esya" && !p.a), n = Math.min(3, MG_DOLAP - stil().dolap.length), A = []; for (let i = 0; i < n && L.length; i++) A.push(mrVer(L.splice(Math.floor(Math.random() * L.length), 1)[0].u)); para(fx(Math.min(400000, 8000 + S.takipci * 0.12))); st("mutluluk", 5); return { m: `Koli geldi: ${A.map((p) => p.ad).join(", ")}. Hepsi gardırobunda.`, t: "iyi" }; } },
    { a: "\"Kullanmadığımı övmem\" de", f: () => { S.karma += 1; if (S.takipci) S.takipci = Math.round(S.takipci * 1.03); return "Bunu paylaştığında yorumlar ikiye bölündü. Takipçin biraz arttı."; } },
  ] },
  { id: "crs-hediye", w: 2, k: (s) => !s.hapis && s.yas >= 13 && mrYerVar() && canli("es").concat(canli("sevgili"), canli("anne"), canli("kardes")).some((p) => p.yakinlik >= 60), f: () => { const q = sec(canli("es").concat(canli("sevgili"), canli("anne"), canli("kardes")).filter((p) => p.yakinlik >= 60)), p = mrVer(sec(URUN_L.filter((x) => x.n < 7000 && urunUygun(x) && MARKA[x.m].g !== "Lüks").map((x) => x.u))); st("mutluluk", 5); yakin(q, 3); return `Doğum gününde ${q.ad} eline bir paket tutuşturdu. İçinden ${MARKA[p.m].ad} ${p.ad} çıktı.`; } },
);
