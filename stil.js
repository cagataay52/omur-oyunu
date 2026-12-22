"use strict";
/* Gardırop ve kuaför: saç, sakal, boya, kıyafet, gözlük ve aksesuar. Seçimler portreye işlenir (portre.js).
   Durum: S.stil = { dolap: [{ t, r, y, m }], aks: [], uz, boyaY, duzenli, gunluk, asOnce }, görünüm S.gor içinde:
   tip, boya, ekim, bicim, gz, giy: { t, r }, aks */

const stil = () => S.stil || (S.stil = { dolap: [], aks: [], uz: 0 });
/* [tip, ad, saç uzunluğu 0-3] */
const KESIM = {
  E: [[0, "Yandan ayrık", 0], [1, "Klasik", 0], [7, "Geriye taranmış", 1], [2, "Kıvırcık", 1], [3, "Üç numara", 0], [6, "Kazıtılmış", 0], [5, "Topuz", 2], [4, "Uzun", 3]],
  K: [[0, "Uzun düz", 3], [6, "Kâküllü uzun", 3], [2, "Küt", 1], [3, "Kıvırcık", 2], [1, "Topuz", 2], [4, "At kuyruğu", 3], [5, "İki örgü", 3], [7, "Kısacık", 0]],
};
const BOYALAR = [["#17120f", "Siyah"], ["#4a2c1c", "Kestane"], ["#7d4a26", "Karamel"], ["#a8452a", "Bakır"], ["#c79a55", "Bal köpüğü"], ["#e3cf9f", "Platin"], ["#7a2338", "Vişne"], ["#3c5fa8", "Mavi"], ["#c6527f", "Pembe"], ["#5e4397", "Mor"], ["#2f7d62", "Yeşil"]];
const SAKALLAR = [["yok", "Sinekkaydı"], ["kirli", "Kirli sakal"], ["tam", "Kısa sakal"], ["keci", "Keçi sakalı"], ["biyik", "Bıyık"], ["uzun", "Uzun sakal"]];
const ORTULER = [[null, "Kendi örtün"], ["#2f5f63", "Petrol"], ["#6e2c38", "Bordo"], ["#2d4466", "Lacivert"], ["#a37c35", "Hardal"], ["#4b3a66", "Mor"], ["#c7a6ae", "Gül kurusu"], ["#e2dccf", "Krem"], ["#20232b", "Siyah"]];
/* t: çizim adı, is/bulus/gece: o ortama uygunluk (-3..3) */
const GIYIM = [
  { t: "tisort", ad: "Düz tişört", n: 700, is: -1, bulus: 0, gece: 0, r: ["#f0eee9", "#26282e", "#3f6f8f", "#a33b45", "#6b7f4c"] },
  { t: "baskili", ad: "Baskılı tişört", n: 900, is: -2, bulus: 0, gece: 1, r: ["#3d4248", "#f0eee9", "#2f5a45", "#6a4a86"] },
  { t: "gomlek", ad: "Gömlek", n: 1800, is: 2, bulus: 2, gece: 1, r: ["#e9edf2", "#8fb0d0", "#2d4466", "#d9b8b0", "#33363d"] },
  { t: "kapson", ad: "Kapüşonlu", n: 1900, is: -2, bulus: -1, gece: 0, r: ["#6b7078", "#26282e", "#7a2f3a", "#2f5a7a", "#c98a2e"] },
  { t: "triko", ad: "Balıkçı yaka", n: 2400, is: 1, bulus: 2, gece: 1, r: ["#26282e", "#d8cdb8", "#7a4a32", "#2f4f53", "#6e2c38"] },
  { t: "kazak", ad: "Desenli kazak", n: 2600, is: 0, bulus: 1, gece: -1, r: ["#7a2f3a", "#2d4466", "#2f5a45"] },
  { t: "kot", ad: "Kot ceket", n: 3400, is: -1, bulus: 1, gece: 2, r: ["#4a6d94", "#2b3c55", "#8ba3bd"] },
  { t: "spor", ad: "Eşofman takımı", n: 2800, is: -2, bulus: -2, gece: -2, r: ["#26282e", "#2d6a5a", "#28407a", "#8f2f3f"] },
  { t: "blazer", ad: "Blazer ceket", n: 6500, is: 3, bulus: 2, gece: 2, r: ["#34557a", "#33363d", "#8a7a5e", "#5b2f45"] },
  { t: "deri", ad: "Deri ceket", n: 9500, is: -1, bulus: 2, gece: 3, r: ["#26262b", "#5b3826", "#6e2430"] },
  { t: "takim", ad: "Takım elbise", n: 12000, is: 3, bulus: 1, gece: 1, r: ["#22283a", "#3b3f47", "#4a3a30", "#2b4a5c"] },
  { t: "elbise", ad: "Desenli elbise", n: 4200, cins: "K", is: 1, bulus: 3, gece: 2, r: ["#2f6f62", "#a33b45", "#d08a3a", "#33467a"] },
  { t: "abiye", ad: "Abiye", n: 14000, cins: "K", is: -2, bulus: 2, gece: 3, r: ["#7b1e3a", "#1d1f2b", "#1f5a52", "#54307a"] },
];
/* mağaza: [ad, açıklama, fiyat çarpanı, dayanma yılı, şıklık eki] */
const MAGAZA = [["Salı Pazarı", "Ucuz, iki yılda eskir", 0.3, 2, -1], ["Dolap Dolusu", "Her yerde şubesi var", 1, 5, 0], ["Maison Lâl", "Özel dikim, yıllarca giyilir", 5, 10, 1]];
const AKSESUAR = [["kolye", "Kolye", 5500], ["kupe", "Küpe", 1800], ["atki", "Atkı", 900], ["bere", "Bere", 500], ["kasket", "Kasket", 800], ["gz-kemik", "Kemik çerçeve gözlük", 3200], ["gz-yuvarlak", "Yuvarlak gözlük", 3800], ["gz-gunes", "Güneş gözlüğü", 4500]];

const giyimBul = (t) => GIYIM.find((x) => x.t === t);
const dolapUst = () => { const g = S.gor.giy; return g ? stil().dolap.find((x) => x.t === g.t && x.r === g.r) : null; };
const eskidi = (x) => S.yas - x.y >= MAGAZA[x.m][3];
/* üstündeki kıyafetin bir ortama uygunluğu: is, bulus, gece */
function stilEt(k) {
  const x = S && S.gor && dolapUst(); if (!x) return 0;
  return kis(giyimBul(x.t)[k] + MAGAZA[x.m][4] - (eskidi(x) ? 2 : 0), -3, 4);
}
const stilAd = (v) => (v >= 3 ? "çok uygun" : v >= 1 ? "uygun" : v >= 0 ? "idare eder" : "uygunsuz");
const stilPortre = (g, o = {}) => avatar(g, S.yas, S.cins, { mutluluk: 68, kirp: false, vb: "8 12 84 89", bg: "#3a3148", ...o });
const askida = (t, r) => avatar({ ten: 2, sac: 0, tip: 1, goz: 0, renk: 0, giy: { t, r } }, 26, ["elbise", "abiye"].includes(t) ? "K" : "E", { askida: 1 });

/* iş üniforması yalnız "iş kıyafeti" seçiliyken görünür */
const _kiyafetStil = kiyafetTuru;
kiyafetTuru = function () { const t = _kiyafetStil(); return S && S.stil && S.stil.gunluk && S.gor.giy ? null : t; };

/* ================= Kuaför ================= */
let kfT = null, kfSalon = 0, kfSek = "kesim";
const kfTaslak = () => (kfT && kfT.sahip === S.id + "-" + S.yas ? kfT : (kfT = { sahip: S.id + "-" + S.yas, tip: S.gor.tip, boya: S.gor.boya || null, bicim: S.gor.sakal ? S.gor.bicim || "tam" : "yok", ekim: 0, ortu: !!S.gor.ortu, ortuR: S.gor.ortuR || null, acik: 0 }));
const kesimUz = (t) => (KESIM[S.cins].find((x) => x[0] === t) || [0, "", 0])[2];
const kfGor = (T) => { const g = { ...S.gor, tip: T.tip, boya: T.boya || undefined, sakal: T.bicim !== "yok", bicim: T.bicim, ortu: T.acik ? false : T.ortu, ortuR: T.ortuR || undefined }; if (T.ekim) g.ekim = 1; return g; };
function kfHesap(T) {
  const L = [], e = S.cins === "E", x = [1, 4][kfSalon], g = S.gor;
  if (T.tip !== g.tip) { L.push([`Kesim: ${KESIM[S.cins].find((k) => k[0] === T.tip)[1]}`, (e ? 600 : 1100) * x]); if (kesimUz(T.tip) > Math.max(kesimUz(g.tip), stil().uz) + 1) L.push(["Kaynak saç", 14000]); }
  if ((T.boya || null) !== (g.boya || null)) L.push([T.boya ? `Boya: ${BOYALAR.find((b) => b[0] === T.boya)[1]}` : "Kendi rengine dönüş", 2600 * x]);
  if (e && T.bicim !== (g.sakal ? g.bicim || "tam" : "yok")) L.push([`Sakal: ${SAKALLAR.find((s) => s[0] === T.bicim)[1]}`, 250 * x]);
  if (T.ekim) L.push(["Saç ekimi", 95000]);
  return { L: L.map(([a, n]) => [a, fx(n)]), n: L.reduce((t, k) => t + fx(k[1]), 0), degis: L.length > 0 };
}
function kfUygula() {
  const T = kfTaslak(), H = kfHesap(T), g = S.gor, D = stil(); if (!H.degis) return "Aynaya baktın ve hiçbir şeyi değiştirmemeye karar verdin.";
  if (S.para < H.n) return "Bunun için paran yetmiyor.";
  para(-H.n);
  const kesim = T.tip !== g.tip, boya = (T.boya || null) !== (g.boya || null), facia = !kfSalon && (kesim || boya) && sans(0.12), m = [];
  Object.assign(g, kfGor({ ...T, acik: 0 })); if (!T.boya) delete g.boya; if (!T.ortuR) delete g.ortuR;
  if (kesim) { D.uz = kesimUz(T.tip); m.push(`Yeni saç kesimin: ${KESIM[S.cins].find((k) => k[0] === T.tip)[1].toLocaleLowerCase("tr")}.`); }
  if (T.boya && boya) { D.boyaY = S.yas; m.push(`Saçını ${BOYALAR.find((b) => b[0] === T.boya)[1].toLocaleLowerCase("tr")} rengine boyattın.`); } else if (boya) m.push("Saçın kendi rengine döndü.");
  if (T.ekim) { S.bayrak.sacEkim = 1; m.push("Saç ekimi altı saat sürdü. İlk ay başında bandajla gezdin, sonra saçların çıkmaya başladı."); }
  if (!kesim && !boya && !T.ekim) m.push(T.bicim === "yok" ? "Sakalını tamamen kestirdin; yüzün üşüdü." : `Artık ${SAKALLAR.find((s) => s[0] === T.bicim)[1].toLocaleLowerCase("tr")} bırakıyorsun.`);
  kfT = null;
  if (facia) {
    g.tip = S.cins === "E" ? 6 : 7; D.uz = 0; if (boya && T.boya) g.boya = "#2f7d62";
    st("gorunus", -4); st("mutluluk", -5);
    return { b: "Saç faciası", m: `${sec(["Kalfa telefona dalınca makine saçının ortasından geçti.", "\"Bir santim al\" dedin, bir santim bıraktı."])} Düzeltmek için hepsini kısalttılar${boya && T.boya ? " ve boya yeşile döndü" : ""}. Paranı da almışlardı.`, t: "kotu" };
  }
  const ilk = !S.bu.kuafor; S.bu.kuafor = 1;
  if (ilk) { st("gorunus", kfSalon ? 3 : 2); st("mutluluk", kfSalon ? 4 : 3); }
  if (T.ekim) st("gorunus", 6);
  return { b: "Aynadaki sen", m: m.join(" "), t: "iyi" };
}
function kuaforSayfasi() {
  const T = kfTaslak(), H = kfHesap(T), e = S.cins === "E", kr = (o) => act(() => { Object.assign(T, o); ses("tik"); sayfaCiz(true); }), mini = (o) => avatar(kfGor({ ...T, ...o }), S.yas, S.cins, { mutluluk: 60, bg: "#4a4058" });
  const SEK = [["kesim", "Kesim"], ["boya", "Renk"], ...(e ? [["sakal", "Sakal"]] : [["ortu", "Başörtüsü"]])]; if (!SEK.some((s) => s[0] === kfSek)) kfSek = "kesim";
  const kart = (on, a, r, ad, alt) => `<button class="kf-k${on ? " on" : ""}" aria-pressed="${on}" data-a="${a}"><span>${r}</span><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</button>`;
  const kel = e && ((S.gor.tip === 0 && S.yas >= 48) || S.yas >= 72) && !S.gor.ekim;
  const ic = kfSek === "kesim" ? `<div class="kf-g">${KESIM[S.cins].map(([t, ad, u]) => kart(T.tip === t, kr({ tip: t, acik: 1 }), mini({ tip: t, acik: 1 }), ad, t === S.gor.tip ? "Şimdiki" : u > Math.max(kesimUz(S.gor.tip), stil().uz) + 1 ? "Kaynak ister" : "")).join("")}</div>${kel ? `<div class="dv-l kf-ek"><button class="satir yr-b" aria-pressed="${!!T.ekim}" data-a="${kr({ ekim: T.ekim ? 0 : 1 })}"><span class="st-m"><b>${T.ekim ? "Saç ekiminden vazgeç" : "Saç ekimi yaptır"}</b><small>Dökülen saçların yerine kalıcı saç</small></span><strong>${tl(fx(95000))}</strong></button></div>` : ""}`
    : kfSek === "boya" ? `<div class="kf-r">${[[null, "Kendi rengin"], ...BOYALAR].map(([r, ad]) => `<button class="${T.boya === r ? "on" : ""}" aria-pressed="${T.boya === r}" data-a="${kr({ boya: r, acik: 1 })}"><i style="background:${r || SACLAR[S.gor.sac]}"></i><span>${ad}</span></button>`).join("")}</div><p class="not">Boya iki yılda akar. ${S.yas >= 38 ? "Beyazlarını da kapatır." : ""}</p>${S.gor.boya ? `<div class="dv-l"><button class="satir yr-b" aria-pressed="${!!stil().duzenli}" data-a="${act(() => { stil().duzenli = stil().duzenli ? 0 : 1; kaydet(); sayfaCiz(true); })}"><span class="st-m"><b>Düzenli boyat: ${stil().duzenli ? "açık" : "kapalı"}</b><small>Yılda ${tl(fx(7800))}, rengin hiç akmaz</small></span></button></div>` : ""}`
    : kfSek === "sakal" ? `<div class="kf-g">${SAKALLAR.map(([b, ad]) => kart(T.bicim === b, kr({ bicim: b }), mini({ bicim: b }), ad)).join("")}</div>${S.yas < 20 ? '<p class="not">Sakalın henüz tam çıkmıyor; 20 yaşından sonra gürleşir.</p>' : ""}`
    : `<div class="kf-r">${[[false, null, "Açık"], ...ORTULER.map(([r, ad]) => [true, r, ad])].map(([o, r, ad]) => { const on = T.ortu === o && (!o || T.ortuR === r); return `<button class="${on ? "on" : ""}" aria-pressed="${on}" data-a="${kr({ ortu: o, ortuR: r, acik: 0 })}"><i style="background:${o ? r || KIYAFET_SADE[(S.gor.renk + 3) % KIYAFET_SADE.length] : "transparent"}"></i><span>${ad}</span></button>`; }).join("")}</div><p class="not">Bu senin tercihin. Ücretsizdir ve oyunda başka bir şeyi etkilemez.</p>`;
  const ortuDegis = T.ortu !== !!S.gor.ortu || (T.ortu && (T.ortuR || null) !== (S.gor.ortuR || null));
  const bit = act(() => { if (ortuDegis && !H.degis) { S.gor.ortu = T.ortu; if (T.ortuR) S.gor.ortuR = T.ortuR; else delete S.gor.ortuR; kfT = null; kayit(T.ortu ? "Aynanın karşısında örtünü bağladın." : "Saçlarını açık bırakmaya karar verdin."); kaydet(); ciz(); sayfaYenile(); return; } yap(kfUygula); });
  const h = `<div class="kf-ayna"><div>${stilPortre(kfGor(T))}</div></div>
    <div class="kf-salon" role="group" aria-label="Kuaför seç">${[["Mahalle " + (e ? "berberi" : "kuaförü"), "Uygun fiyat, risk var"], ["Makas Sanat", "4 kat fiyat, hata yapmaz"]].map(([a, d], i) => `<button class="${kfSalon === i ? "on" : ""}" aria-pressed="${kfSalon === i}" data-a="${act(() => { kfSalon = i; sayfaCiz(true); })}"><b>${a}</b><small>${d}</small></button>`).join("")}</div>
    <div class="kf-sek" role="tablist">${SEK.map(([k, ad]) => `<button role="tab" aria-selected="${kfSek === k}" class="${kfSek === k ? "on" : ""}" data-a="${act(() => { kfSek = k; sayfaCiz(true); })}">${ad}</button>`).join("")}</div>${ic}
    <div class="kf-fis">${H.L.length ? H.L.map(([a, n]) => `<div><span>${a}</span><b>${tl(n)}</b></div>`).join("") : `<p>${ortuDegis ? "Örtü tercihin değişecek." : "Bir model seç, aynada kendini gör."}</p>`}<button class="kf-tamam" data-a="${bit}"${(!H.degis && !ortuDegis) || S.para < H.n ? ' aria-disabled="true"' : ""}>${S.para < H.n ? `Paran yetmiyor (${tl(H.n)})` : H.degis ? `Koltuğa otur · ${tl(H.n)}` : ortuDegis ? "Böyle olsun" : "Seçim yap"}</button></div>`;
  return { b: "Kuaför", cls: "yr yr-kuafor", tabela: [kfSalon ? "Makas Sanat" : e ? "Berber Salonu" : "Kuaför Salonu", "Koltuk boş, buyurun", "makas"], h };
}

/* ================= Gardırop ================= */
function giy(x) { S.gor.giy = { t: x.t, r: x.r }; stil().gunluk = 1; }
function gardiropSayfasi() {
  const D = stil(), u = dolapUst(), is = _kiyafetStil(), yen = (f) => act(() => { f(); ses("tik"); kaydet(); ciz(); sayfaYenile(); });
  const isGor = is && !(D.gunluk && S.gor.giy), aksAd = (k) => AKSESUAR.find((a) => a[0] === k)[1], takili = (k) => (k.startsWith("gz-") ? S.gor.gz === k.slice(3) : (S.gor.aks || []).includes(k));
  const tak = (k) => yen(() => { if (k.startsWith("gz-")) S.gor.gz = takili(k) ? "yok" : k.slice(3); else { let A = S.gor.aks || []; if (A.includes(k)) A = A.filter((x) => x !== k); else { if (["bere", "kasket"].includes(k)) A = A.filter((x) => !["bere", "kasket"].includes(x)); A = A.concat(k); } S.gor.aks = A; } });
  const h = `<div class="gd-boy"><div class="gd-p">${stilPortre(S.gor, { kiyafet: isGor ? is : null })}</div><div class="gd-y"><b>${isGor ? "İş kıyafetin" : u ? giyimBul(u.t).ad : "Her zamanki kıyafetin"}</b>${u && !isGor ? `<small>${MAGAZA[u.m][0]}${eskidi(u) ? ", eskidi" : ""}</small>` : ""}${u ? [["is", "İş görüşmesi"], ["bulus", "Buluşma"], ["gece", "Gece"]].map(([k, ad]) => { const v = stilEt(k); return `<span class="${v >= 1 ? "iy" : v < 0 ? "kt" : ""}">${ad}<em>${stilAd(v)}</em></span>`; }).join("") : "<small>Dolabından bir şey giyince iş görüşmelerinde ve buluşmalarda etkisi olur.</small>"}</div></div>
    ${is && S.gor.giy ? `<div class="kf-salon" role="group" aria-label="Ana ekranda görünen">${[[0, "İş kıyafeti"], [1, "Kendi kıyafetin"]].map(([v, a]) => `<button class="${(D.gunluk ? 1 : 0) === v ? "on" : ""}" aria-pressed="${(D.gunluk ? 1 : 0) === v}" data-a="${yen(() => { D.gunluk = v; })}"><b>${a}</b></button>`).join("")}</div>` : ""}
    <h3>Dolabın</h3>${D.dolap.length ? `<div class="gd-g">${D.dolap.map((x) => { const on = u === x; return `<button class="gd-a${on ? " on" : ""}" aria-pressed="${on}" data-a="${act(() => sayfaAc(() => parcaSayfasi(x)))}"><span>${askida(x.t, x.r)}</span><b>${giyimBul(x.t).ad}</b><small>${on ? "Üzerinde" : eskidi(x) ? "Eskidi" : MAGAZA[x.m][0]}</small></button>`; }).join("")}</div>` : '<p class="gd-bos">Askılar boş. İlk parçanı mağazadan seç.</p>'}
    ${D.aks.length ? `<h3>Aksesuarların</h3><div class="kf-r gd-aks">${D.aks.map((k) => `<button class="${takili(k) ? "on" : ""}" aria-pressed="${takili(k)}" data-a="${tak(k)}"><span>${aksAd(k)}</span></button>`).join("")}</div>` : ""}
    <div class="yr-karar">${S.gor.giy ? `<button class="satir yr-b yr-iki" data-a="${yen(() => { delete S.gor.giy; })}"><span class="st-m"><b>Eski kıyafetine dön</b></span></button>` : ""}<button class="satir yr-b yr-ana" data-a="${act(() => sayfaAc(magazaSayfasi))}"><span class="st-m"><b>Mağazaya git</b><small>${S.para < fx(300) ? "Cebinde çok az para var" : "Kıyafet, gözlük ve aksesuar"}</small></span></button></div>`;
  return { b: "Gardırop", cls: "yr yr-gardirop", tabela: ["Gardırop", `${D.dolap.length} parça kıyafet`, "aski"], h };
}
function parcaSayfasi(x) {
  const D = stil(); if (!D.dolap.includes(x)) return gardiropSayfasi();
  const g = giyimBul(x.t), on = dolapUst() === x, son = (f) => act(() => { f(); kaydet(); ciz(); sayfaGeri(); }), v = (k) => kis(g[k] + MAGAZA[x.m][4] - (eskidi(x) ? 2 : 0), -3, 4);
  return { b: g.ad, cls: "yr yr-gardirop", tabela: [g.ad, MAGAZA[x.m][0], "aski"], h: `<div class="gd-dene">${stilPortre({ ...S.gor, giy: { t: x.t, r: x.r } })}</div><div class="gd-puan">${[["is", "İş görüşmesi"], ["bulus", "Buluşma"], ["gece", "Gece"]].map(([k, ad]) => `<div class="${v(k) >= 1 ? "iy" : v(k) < 0 ? "kt" : ""}"><small>${ad}</small><b>${stilAd(v(k))}</b></div>`).join("")}</div><p class="not">${S.dogum + x.y} yılında aldın. ${eskidi(x) ? "Artık eskidi, eskisi kadar iyi durmuyor." : `Yaklaşık ${MAGAZA[x.m][3] - (S.yas - x.y)} yıl daha giyilir.`}</p>
    <div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => yap(() => { D.dolap = D.dolap.filter((k) => k !== x); if (on) delete S.gor.giy; S.karma += 1; sayfaGeri(); return `${g.ad} parçasını yıkayıp giysi kumbarasına bıraktın.`; }))}"><span class="st-m"><b>Giysi kumbarasına bırak</b><small>Bir başkası giysin</small></span></button><button class="satir yr-b yr-ana" data-a="${son(() => (on ? delete S.gor.giy : giy(x)))}"><span class="st-m"><b>${on ? "Çıkar" : "Giy"}</b></span></button></div>` };
}
let mgSec = 1, mgT = null;
const mgIndirim = (t) => tohum(`${t}${yrYil()}ind`)() < 0.2;
const mgFiyat = (g, m) => fx(g.n * MAGAZA[m][2] * (mgIndirim(g.t) ? 0.6 : 1));
function magazaSayfasi() {
  const L = GIYIM.filter((g) => !g.cins || g.cins === S.cins), D = stil();
  const h = `<div class="kf-sek" role="tablist">${MAGAZA.map(([ad], i) => `<button role="tab" aria-selected="${mgSec === i}" class="${mgSec === i ? "on" : ""}" data-a="${act(() => { mgSec = i; sayfaCiz(true); })}">${ad}</button>`).join("")}</div><p class="gd-ack">${MAGAZA[mgSec][1]}. Cebinde ${tl(S.para)} var.</p>
    <div class="gd-g">${L.map((g) => { const f = mgFiyat(g, mgSec), i = mgIndirim(g.t); return `<button class="gd-a" data-a="${act(() => { mgT = { t: g.t, r: g.r[0] }; sayfaAc(deneSayfasi); })}">${i ? "<em>İndirim</em>" : ""}<span>${askida(g.t, g.r[tohum(g.t + yrYil() + mgSec).ara(0, g.r.length - 1)])}</span><b>${g.ad}</b><small${S.para < f ? ' class="neden"' : ""}>${tl(f)}</small></button>`; }).join("")}</div>
    <h3>Aksesuar ve gözlük</h3><div class="dv-l">${AKSESUAR.map(([k, ad, n]) => { const f = fx(n), var_ = D.aks.includes(k); return `<button class="satir yr-b" data-a="${act(() => yap(() => { para(-f); D.aks.push(k); if (k.startsWith("gz-")) S.gor.gz = k.slice(3); else S.gor.aks = (S.gor.aks || []).filter((x) => !(["bere", "kasket"].includes(k) && ["bere", "kasket"].includes(x))).concat(k); if (!S.bu.aks) { S.bu.aks = 1; st("mutluluk", 1); } return `${ad} aldın ve hemen taktın.`; }))}"${var_ || S.para < f ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${ad}</b><small>${var_ ? "Dolabında var" : S.para < f ? "Paran yetmiyor" : "Alınca takılır, gardıroptan çıkarabilirsin"}</small></span><strong>${tl(f)}</strong></button>`; }).join("")}</div>`;
  return { b: "Giyim mağazası", cls: "yr yr-gardirop", tabela: [MAGAZA[mgSec][0], "Yeni sezon askılarda", "aski"], h };
}
function deneSayfasi() {
  const T = mgT, g = T && giyimBul(T.t); if (!g) return magazaSayfasi();
  const f = mgFiyat(g, mgSec), D = stil(), var_ = D.dolap.some((x) => x.t === T.t && x.r === T.r), v = (k) => kis(g[k] + MAGAZA[mgSec][4], -3, 4), dolu = D.dolap.length >= 24;
  return { b: "Deneme kabini", cls: "yr yr-gardirop", tabela: [MAGAZA[mgSec][0], "Deneme kabini", "aski"], h: `<div class="gd-dene">${stilPortre({ ...S.gor, giy: T })}</div>
    <div class="gd-renk" role="group" aria-label="Renk">${g.r.map((r) => `<button class="${T.r === r ? "on" : ""}" aria-pressed="${T.r === r}" aria-label="Renk seçeneği" style="background:${r}" data-a="${act(() => { T.r = r; ses("tik"); sayfaCiz(true); })}"></button>`).join("")}</div>
    <div class="gd-ad"><b>${g.ad}</b><strong>${tl(f)}</strong></div><div class="gd-puan">${[["is", "İş görüşmesi"], ["bulus", "Buluşma"], ["gece", "Gece"]].map(([k, ad]) => `<div class="${v(k) >= 1 ? "iy" : v(k) < 0 ? "kt" : ""}"><small>${ad}</small><b>${stilAd(v(k))}</b></div>`).join("")}</div>
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => yap(() => { para(-f); const x = { t: T.t, r: T.r, y: S.yas, m: mgSec }; D.dolap.push(x); giy(x); if (!S.bu.giysi) { S.bu.giysi = 1; st("mutluluk", mgSec === 2 ? 5 : 3); if (mgSec === 2) st("gorunus", 1); } sayfaGeri(); return `${g.ad} aldın ve üstünden çıkarmadan mağazadan ayrıldın.`; }))}"${var_ || dolu || S.para < f ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${var_ ? "Bu zaten dolabında" : dolu ? "Dolabında yer kalmadı" : S.para < f ? "Paran yetmiyor" : "Satın al ve giy"}</b></span></button></div>` };
}

/* ---------- menü ve yıllık işleyiş ---------- */
const _etkStil = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkStil();
  if (S.yas >= 13 && !S.hapis && !S.asker) r.h += bolum("Bakım ve giyim", [satir({ a: "Kuaför", d: S.cins === "E" ? "Saç, sakal ve boya" : "Saç, boya ve başörtüsü", f: () => { kfT = null; sayfaAc(kuaforSayfasi); } }), satir({ a: "Gardırop", d: dolapUst() ? `Üzerinde ${giyimBul(dolapUst().t).ad.toLocaleLowerCase("tr")} var` : "Kıyafetlerin ve aksesuarların", f: () => sayfaAc(gardiropSayfasi) }), satir({ a: "Giyim mağazası", d: "Üç mağaza, her yıl yeni indirim", f: () => sayfaAc(magazaSayfasi) })].join(""));
  return r;
};
const _askBaslaStil = askereBasla;
askereBasla = function () { const g = S.gor; stil().asOnce = { tip: g.tip, sakal: g.sakal, bicim: g.bicim, boya: g.boya }; Object.assign(g, { tip: 3, sakal: false }); delete g.boya; return _askBaslaStil.apply(this, arguments); };
YIL_KANCA.push(() => {
  const D = S.stil; if (!D) return; D.uz = Math.min(3, (D.uz || 0) + 1);
  if (D.asOnce && !S.asker) { const o = D.asOnce; if (S.gor.tip === 3) S.gor.tip = o.tip; S.gor.sakal = o.sakal; if (o.bicim) S.gor.bicim = o.bicim; delete D.asOnce; }
  if (S.gor.boya && !D.duzenli && S.yas - (D.boyaY == null ? S.yas : D.boyaY) >= 2) { delete S.gor.boya; kayit("Saçının boyası aktı, dipten kendi rengin çıktı."); }
  if (D.duzenli && !S.gor.boya) D.duzenli = 0;
  const u = dolapUst(); if (u && S.yas - u.y === MAGAZA[u.m][3]) kayit(`${giyimBul(u.t).ad} eskidi; dirsekleri parladı, rengi soldu.`);
});
GIDER_KANCA.push(() => (S.stil && S.stil.duzenli && S.gor.boya && !S.hapis ? 7800 : 0));

const stU = (...t) => { const u = S.gor && S.stil && dolapUst(); return u && (!t.length || t.includes(u.t)); };
OLAYLAR.push(
  { id: "st-cep", w: 1.2, k: (s) => !s.hapis && s.yas >= 14 && s.stil && s.stil.dolap.length >= 3, f: () => { const n = fx(sec([200, 500, 1000])); para(n); return `Dolabın dibindeki eski bir ceketin cebinden ${tl(n)} çıktı.`; } },
  { id: "st-okul", w: 5, k: (s) => s.yas >= 14 && s.yas < 18 && !s.hapis && !!s.gor.boya, b: "Müdür kapıda", m: "Müdür yardımcısı bahçe kapısında saçına uzun uzun baktı: \"Bu renk ne evladım?\"", s: [
    { a: "Özür dile, boyat", f: () => { delete S.gor.boya; st("mutluluk", -4); return "Ertesi gün saçın eski rengindeydi. Arkadaşların bir hafta yas tuttu."; } },
    { a: "\"Doğal rengim\" de", f: () => { if (sans(0.3)) { st("mutluluk", 5); return "Müdür yardımcısı güldü ve seni içeri aldı. Koridorda alkış koptu."; } st("mutluluk", -2); return "Velin okula çağrıldı. Akşam yemeği çok sessiz geçti."; } },
  ] },
  { id: "st-aile", w: 4, k: (s) => s.yas < 25 && !s.hapis && canli("anne").length > 0 && (!!s.gor.boya || (s.cins === "E" && [4, 5].includes(s.gor.tip))), b: "Annen saçını gördü", m: () => `Annen seni kapıda görünce elindeki tabağı bıraktı: "${S.cins === "E" && [4, 5].includes(S.gor.tip) ? "Bu saç kesilecek" : "Komşulara ne diyeceğiz"}."`, s: [
    { a: "Şakaya vur", f: () => { yakin(canli("anne")[0], 5); st("mutluluk", 3); return "\"Sana da aynısından yaptıralım\" dedin. Annen gülmemeye çalıştı ama başaramadı."; } },
    { a: "\"Benim saçım\" de", f: () => { yakin(canli("anne")[0], -7); return "Kapıyı biraz sert kapattın. Annen iki gün seninle az konuştu."; } },
  ] },
  { id: "st-isyeri", w: 4, k: (s) => !!s.is && !s.is.yarim && !s.hapis && stilEt("is") <= -2 && !!s.stil.gunluk && !_kiyafetStil(), b: "Kıyafet uyarısı", m: () => `Müdürün seni kenara çekti: "Yarın müşteri geliyor, üstündeki ${giyimBul(dolapUst().t).ad.toLocaleLowerCase("tr")} pek olmaz."`, s: [
    { a: "Yarın düzgün giyin", f: () => { const L = S.stil.dolap.filter((x) => giyimBul(x.t).is >= 2 && !eskidi(x)); if (L.length) { giy(L[0]); perf(6); return `Ertesi gün ${giyimBul(L[0].t).ad.toLocaleLowerCase("tr")} ile geldin. Müdürün başparmağını kaldırdı.`; } para(-fx(1500)); perf(3); return "Akşam alelacele bir gömlek aldın. Etiketi gün boyu ensene battı."; } },
    { a: "Rahatına bak", f: () => { perf(-7); st("mutluluk", 3); return "Ertesi gün aynı kıyafetle geldin. Toplantıya seni çağırmadılar."; } },
  ] },
  { id: "st-iltifat", w: 2, k: (s) => !s.hapis && s.yas >= 15 && stU() && stilEt("bulus") >= 2, f: () => { st("mutluluk", 3); const p = sec(canli("arkadas").concat(canli("es"), canli("sevgili"))); if (p) yakin(p, 3); return p ? `${p.ad} seni görünce durdu: "Bu sana çok yakışmış."` : "Yolda tanımadığın biri kıyafetini nereden aldığını sordu."; } },
  { id: "st-ayni", w: 2, k: (s) => !s.hapis && s.yas >= 18 && stU("elbise", "abiye", "takim", "blazer", "kazak"), b: "Aynı kıyafet", m: () => `Bir davette kapıdan girer girmez aynı ${giyimBul(dolapUst().t).ad.toLocaleLowerCase("tr")} ile birini gördün. O da seni gördü.`, s: [
    { a: "Yanına gidip fotoğraf çektir", f: () => { st("mutluluk", 6); if (sans(0.45)) { const p = arkadasEkle(); return `Bütün gece "ikizler" diye anıldınız. ${p.ad} artık arkadaşın.`; } return "Fotoğraf gecenin en çok beğenilen karesi oldu."; } },
    { a: "Bütün gece ondan kaç", f: () => { st("mutluluk", -3); return "Gece boyunca sütunların arkasında durdun. Yine de aynı karede çıktınız."; } },
  ] },
  { id: "st-berber", w: 1.6, k: (s) => !s.hapis && s.yas >= 18 && !!s.bu.kuafor, f: () => { st("mutluluk", 2); return sec([`${S.cins === "E" ? "Berber" : "Kuaför"} saçını keserken mahallede kim evlenmiş, kim taşınmış hepsini öğrendin.`, `${S.cins === "E" ? "Berber" : "Kuaför"} aynayı ensene tuttu. Her zamanki gibi "çok güzel" dedin.`]); } },
);
