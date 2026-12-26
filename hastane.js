"use strict";
/* Hastane: ameliyatlar, yatış (oda, ziyaretçiler, refakatçi), organ nakli ve bekleme listesi, kan ve organ bağışı.
   Durum: S.yatis = { ad, top, gun, iyi, agri, moral, ref, oda, ziy, cicek, not, olay, olayM, olayP, kul },
   S.organ = { o, yil, sira, sor: {} }, S.ssig (tamamlayıcı sağlık sigortası), S.kanBag, S.bayrak.organBag / tekBobrek */

/* hs: iyileştirdiği hastalık, n: özel hastane fiyatı, bas: başarı, risk: ölüm riski, gun: yatış */
const AMELIYAT = [
  { id: "safra", hs: "safra", ad: "Safra kesesi ameliyatı", n: 85000, bas: 0.98, risk: 0.002, gun: 3 },
  { id: "belfitigi", hs: "belfitigi", ad: "Bel fıtığı ameliyatı", n: 160000, bas: 0.8, risk: 0.002, gun: 4 },
  { id: "katarakt", hs: "katarakt", ad: "Katarakt ameliyatı", n: 45000, bas: 0.97, risk: 0, gun: 2 },
  { id: "diz", hs: "diz", ad: "Diz protezi", n: 240000, bas: 0.93, risk: 0.004, gun: 6 },
  { id: "kalp", hs: "kalp", ad: "Kalp baypas ameliyatı", n: 650000, bas: 0.84, risk: 0.03, gun: 8 },
  { id: "kanser", hs: "kanser", ad: "Tümör ameliyatı", n: 520000, bas: 0.6, risk: 0.02, gun: 8 },
  { id: "bobrek", hs: "bobrek", ad: "Böbrek nakli", n: 900000, bas: 0.92, risk: 0.02, gun: 9, nakil: 1 },
  { id: "karaciger", hs: "karaciger", ad: "Karaciğer nakli", n: 1400000, bas: 0.87, risk: 0.05, gun: 10, nakil: 1 },
  { id: "apandisit", ad: "Apandisit ameliyatı", n: 70000, bas: 1, risk: 0.003, gun: 3, acil: 1 },
];
const HS_DOKTOR = [["Devlet hastanesi", "Ücretsiz, nöbetçi cerrah", 0, -0.08, 1.3], ["Özel hastane", "Uzman cerrah, tek kişilik oda", 1, 0, 1], ["Tanınmış profesör", "Alanında en iyi isimlerden", 2.2, 0.06, 0.6]];
const hsFiyat = (n) => fx(n * (S.ssig ? 0.3 : 1));
const hsRisk = (A, i) => Math.min(0.35, A.risk * HS_DOKTOR[i][4] * (1 + Math.max(0, S.yas - 60) / 25) * (S.st.saglik < 35 ? 1.6 : 1));
const hsBas = (A, i) => kis(A.bas + HS_DOKTOR[i][3], 0.05, 0.99);
const hsYuzde = (p) => (p <= 0 ? "yok denecek kadar az" : p < 0.01 ? "%1'den az" : `%${Math.round(p * 100)}`);
const kanGrubum = () => tohum(S.ad + S.dogum + "k").sec(KAN);
const kanGrubu = (p) => tohum(p.ad + p.soyad + p.id + "kan").sec(KAN);
const kanHarf = (k) => k.split(" ")[0];
/* 0 herkese, A A'ya ve AB'ye, B B'ye ve AB'ye verebilir */
const kanUyar = (ver, al) => { const v = kanHarf(ver), a = kanHarf(al); return v === "0" || v === a || a === "AB"; };
const hsYakin = (y = 40) => ["es", "sevgili", "anne", "baba", "kardes", "cocuk", "arkadas"].flatMap((t) => canli(t)).filter((p) => p.yakinlik >= y && p.yas >= 16);

/* ================= Yatış ================= */
const ODA_HUY = [["Emekli tren makinisti", "Gece boyunca istasyon isimlerini sayıklıyor."], ["Pazarcı", "Hemşirelere bile limon satmaya çalışıyor."], ["Edebiyat öğretmeni", "Yarım kalan romanını sana yüksek sesle okuyor."], ["Minibüs şoförü", "Her ziyaretçiye en kısa yolu tarif ediyor."], ["Halk oyunları hocası", "Alçılı ayağıyla ritim tutuyor."], ["Balıkçı", "Tuttuğu balık her anlatışta biraz daha büyüyor."]];
/* o: { ad, top, iyi, agri, ref, ozel } */
function hsYat(o) {
  if (S.yatis) hsTaburcu(true);
  const cins = S.cins, [is, huy] = sec(ODA_HUY);
  S.yatis = { ad: o.ad, top: o.top, gun: 1, iyi: o.iyi || 30, agri: o.agri || 65, moral: kis(45 + (o.ref ? 12 : 0)), ref: o.ref || null, no: rnd(201, 648), cicek: 0, ziy: [], kul: [], olay: null,
    oda: o.ozel ? null : { ad: adSec(cins), soyad: sec(SOYADLAR), cins, yas: kis(S.yas + rnd(-12, 18), 18, 88), gor: gorunusUret(cins), is, huy, il: 30 }, not: o.not || "Gözlerini açtığında tavandaki floresan lambayı gördün. Kolunda serum var." };
  dlgEkle({ b: o.b || "Hastanedesin", m: o.m || `${o.ad} yüzünden hastaneye yatırıldın. Doktor yaklaşık ${o.top} gün kalacağını söyledi.`, s: [
    { a: "Odana geç", ana: true, direkt: true, f: () => sayfaAc(yatisSayfasi, true) },
    { a: "Günleri hızlı geç", d: "Taburcu olduğun güne atla", direkt: true, f: () => { hsTaburcu(); kaydet(); ciz(); } }] });
}
const hsEt = (Y, o) => { for (const k of ["iyi", "agri", "moral"]) if (o[k]) Y[k] = kis(Y[k] + o[k]); if (o.oda && Y.oda) Y.oda.il = kis(Y.oda.il + o.oda); };
const HS_EYLEM = [
  { id: "dinlen", ad: "Dinlen", d: "Ağrı azalır, toparlanırsın", ik: "ay", f: (Y) => { hsEt(Y, { iyi: 12, agri: -14 }); return sec(["Öğlene kadar uyudun. Serum bitmiş, hemşire sessizce değiştirmiş.", "Perdeyi çektin ve ilk kez ağrısız uyudun."]); } },
  { id: "yuru", ad: "Koridorda yürü", d: "En hızlı iyileşme, ağrı yapar", ik: "yuru", k: (Y) => (Y.agri > 62 ? "Ağrın çok, ayağa kalkamazsın" : null), f: (Y) => { if (sans(0.12)) { hsEt(Y, { iyi: -6, agri: 14 }); return "Koridorun sonunda başın döndü. Hasta bakıcı seni tekerlekli sandalyeyle geri getirdi."; } hsEt(Y, { iyi: 21, agri: 9, moral: 3 }); return "Serum askısıyla koridoru iki kez turladın. Hemşire deskindekiler alkışladı."; } },
  { id: "agri", ad: "Ağrı kesici iste", d: "Ağrıyı hemen keser", ik: "hap", k: (Y) => (Y.agri < 25 ? "Ağrın yok" : null), f: (Y) => { hsEt(Y, { agri: -30, iyi: 4 }); return "Hemşire iğneyi yaptı: \"Şimdi rahatlarsın.\" Haklıydı."; } },
  { id: "sohbet", ad: "Oda arkadaşınla konuş", d: "Moral ve arkadaşlık", ik: "sohbet", k: (Y) => (Y.oda ? null : "Tek kişilik odadasın"), f: (Y) => { hsEt(Y, { moral: 12, oda: 20, iyi: 6 }); return `${Y.oda.ad} ${sec(["sana ameliyat izini gösterdi ve hikâyesini üç farklı şekilde anlattı.", "ile yemek tepsilerinizi takas ettiniz: sen çorbayı verdin, muhallebiyi aldın.", "ile gece yarısı fısıldayarak dertleştiniz."])}`; } },
  { id: "yemek", ad: "Gizlice börek ye", d: "Moral çok artar, doktor kızabilir", ik: "tencere", f: (Y) => { if (sans(0.35)) { hsEt(Y, { moral: 6, iyi: -9, agri: 8 }); return "Doktor yastığın altındaki börek poşetini buldu. Midene de iyi gelmedi."; } hsEt(Y, { moral: 18, iyi: 4 }); return `${Y.ref && kisi(Y.ref) ? kisi(Y.ref).ad : "Hasta bakıcı"} böreği ceketinin içinde getirdi. Hayatında yediğin en güzel börekti.`; } },
  { id: "ara", ad: "Sevdiğin birini ara", d: "Moral ve yakınlık", ik: "telefon", f: (Y) => { const p = sec(hsYakin(20)); hsEt(Y, { moral: 9, iyi: 5 }); if (!p) return "Rehberi baştan sona gezdin, sonra telefonu kapatıp pencereden baktın."; yakin(p, 4); return `${ek(p.ad, "i")} aradın. "Ben iyiyim" dedin; sesinden anladı ama bir şey demedi.`; } },
];
const HS_OLAY = [
  { id: "ziyaret", b: "Kapı çalındı", cok: 1, k: (Y) => hsYakin(35).some((p) => !Y.ziy.includes(p.id) && p.id !== Y.ref), m: (Y) => { const p = sec(hsYakin(35).filter((x) => !Y.ziy.includes(x.id) && x.id !== Y.ref)); Y.olayP = p.id; Y.ziy.push(p.id); return `${iliskiAd(p)} ${p.ad} elinde ${sec(["kolonya ve meyve suyuyla", "bir demet papatyayla", "iki kilo mandalinayla", "ev yapımı çorbayla"])} geldi.`; }, s: [
    ["Uzun uzun sohbet et", (Y) => { const p = kisi(Y.olayP); Y.cicek++; yakin(p, 8); hsEt(Y, { moral: 15, iyi: 4, agri: 3 }); return `${p.ad} ziyaret saati bitene kadar gitmedi. Güvenlik iki kez uyardı.`; }],
    ["Dertlerini ona anlat", (Y) => { const p = kisi(Y.olayP); Y.cicek++; yakin(p, 12); hsEt(Y, { moral: 10 }); return `Korktuğunu ilk kez yüksek sesle söyledin. ${p.ad} elini tuttu.`; }],
    ["Uyuyor numarası yap", (Y) => { const p = kisi(Y.olayP); yakin(p, -4); hsEt(Y, { iyi: 8 }); return `${p.ad} on dakika başucunda bekledi, getirdiklerini bırakıp parmak ucunda çıktı.`; }]] },
  { id: "ates", b: "Gece ateşin çıktı", m: () => "Saat üçte titreyerek uyandın. Ameliyat yerin sıcak.", s: [
    ["Hemşire düğmesine bas", (Y) => { hsEt(Y, { iyi: 3, moral: -3 }); return "Nöbetçi doktor antibiyotiği değiştirdi. Sabaha ateşin düştü."; }],
    ["Sabahı bekle", (Y) => { if (sans(0.55)) { hsEt(Y, { iyi: -18, agri: 18 }); Y.top += 1; st("saglik", -3); return "Enfeksiyon ilerledi. Doktor kaşlarını çattı ve bir gün daha yazdı."; } hsEt(Y, { iyi: -2 }); return "Şanslıydın, ateş kendiliğinden düştü."; }]] },
  { id: "horul", b: "Horultu", k: (Y) => !!Y.oda, m: (Y) => `${Y.oda.ad} öyle horluyor ki serum şişesi titriyor.`, s: [
    ["Nazikçe uyandır", (Y) => { hsEt(Y, { oda: -4, iyi: 4 }); return `${Y.oda.ad} "Ben uyumuyordum ki" dedi ve iki dakika sonra yeniden başladı.`; }],
    ["Pamukla kulağını tıka", (Y) => { hsEt(Y, { iyi: 7, moral: 3 }); return "Hemşireden aldığın pamuk işe yaradı. Sabah kahvaltı anonsunu da duymadın."; }],
    ["Sen de ıslıkla eşlik et", (Y) => { hsEt(Y, { oda: 14, moral: 8 }); return "Bütün kat gülmekten uyuyamadı. Sabah size \"koro\" diyorlardı."; }]] },
  { id: "vizit", b: "Doktor viziti", tek: 1, m: () => "Doktor arkasında altı stajyerle girdi: \"Nasılız bakalım?\"", s: [
    ["Ağrılarını tek tek anlat", (Y) => { hsEt(Y, { agri: -12, iyi: 9 }); return "Doktor ilacını değiştirdi. Stajyerler sırayla karnına bastırdı."; }],
    ["\"Turp gibiyim, eve gideyim\"", (Y) => { if (Y.iyi >= 55) { Y.top = Math.max(Y.gun, Y.top - 2); return "Doktor dosyana baktı ve iki gün erken çıkmana izin verdi."; } hsEt(Y, { moral: -4 }); return "Doktor gülümsedi: \"Bir de yürüyerek söyle bakalım.\" Kalkamadın."; }]] },
  { id: "cocuk", b: "Koridordaki çocuk", m: () => "Yan odadaki küçük çocuk iğneden korktuğu için koridorda saklanıyor.", s: [
    ["Ona kendi serumunu göster", (Y) => { hsEt(Y, { moral: 12 }); S.karma += 3; return "\"Bak benimki de var, süper güç veriyor\" dedin. Çocuk kolunu kendisi uzattı."; }],
    ["Hemşireye haber ver", (Y) => { hsEt(Y, { moral: 2 }); return "Hemşire çocuğu çizgi film açarak ikna etti."; }]] },
  { id: "fatura", b: "Yanlış tepsi", m: () => "Öğle yemeğinde önüne başkasının diyet tepsisi geldi: iki dal maydanoz ve yoğurt.", s: [
    ["Kibarca değiştirmelerini iste", (Y) => { hsEt(Y, { iyi: 5, moral: 3 }); return "On dakika sonra sıcak köfte geldi. Bekleyişe değdi."; }],
    ["Şikâyet etmeden ye", (Y) => { hsEt(Y, { moral: -3, iyi: 6 }); return "Maydanozu yavaş yavaş çiğnedin. Diyetisyen seni örnek hasta ilan etti."; }]] },
];
function hsGun(e) {
  const Y = S.yatis; if (!Y || Y.olay) return;
  Y.not = e.f(Y); hsEt(Y, { iyi: 5 + Math.round(Y.moral / 25) + (Y.ref ? 2 : 0), agri: -6 }); Y.gun++;
  if (Y.iyi >= 100 || Y.gun > Y.top) return hsTaburcu();
  const uy = HS_OLAY.filter((o) => (o.cok || !Y.kul.includes(o.id)) && !o.tek && (!o.k || o.k(Y))), v = HS_OLAY.find((o) => o.tek), o = Y.gun === 3 && !Y.kul.includes(v.id) ? v : sans(0.72) && uy.length ? (sans(0.45) && uy.some((x) => x.id === "ziyaret") ? uy.find((x) => x.id === "ziyaret") : sec(uy)) : null;
  if (o) { Y.kul.push(o.id); Y.olay = o.id; Y.olayM = o.m(Y); }
}
function hsSec(i) { const Y = S.yatis, o = Y && HS_OLAY.find((x) => x.id === Y.olay); if (!o) return; Y.olay = null; Y.not = o.s[i][1](Y); }
function hsTaburcu(sessiz) {
  const Y = S.yatis; if (!Y) return; S.yatis = null;
  const kalan = Math.max(0, Y.top - Y.gun + 1), iyi = kis(Y.iyi + kalan * 9), s = Math.round((iyi - 45) / 7);
  st("saglik", s); st("mutluluk", Y.moral >= 60 ? 4 : Y.moral >= 35 ? 0 : -4);
  const r = Y.ref && kisi(Y.ref); if (r && r.canli) yakin(r, 8);
  let m = `Hastaneden taburcu oldun. ${iyi >= 85 ? "Kapıdan yürüyerek çıktın." : iyi >= 55 ? "Bir süre daha evde dinleneceksin." : "Tam iyileşmeden eve gönderildin; merdivenler gözünde büyüdü."}${r && r.canli ? ` ${r.ad} bavulunu taşıdı.` : ""}`;
  if (Y.oda && Y.oda.il >= 60) { const p = Y.oda; kisiEkle({ tip: "arkadas", cins: p.cins, ad: p.ad, soyad: p.soyad, yas: p.yas, yakinlik: kis(p.il + 5), gor: p.gor }); m += ` Oda arkadaşın ${p.ad} ile numaralarınızı aldınız.`; }
  kayit(m, iyi >= 55 ? "iyi" : "olay"); if (!sessiz) dlgEkle({ b: "Geçmiş olsun", m }, true);
}
function odaCiz(Y) {
  const gece = Y.gun % 2 === 0, n = Math.min(5, Y.cicek), z = Math.max(4, 22 - Math.round(Y.iyi / 6));
  const cicek = Array.from({ length: n }, (_, i) => `<g transform="translate(${292 + i * 9} ${96 - (i % 2) * 5})"><path d="M0 0v16" stroke="#4d8a58" stroke-width="1.6"/><circle r="4.6" fill="${["#ff8fa8", "#ffd166", "#c59bff", "#ff9d5c", "#fff"][i]}"/><circle r="1.7" fill="#7a4b20"/></g>`).join("");
  return `<svg viewBox="0 0 360 178" aria-hidden="true"><rect width="360" height="178" fill="#cfe5e4"/><rect y="138" width="360" height="40" fill="#9fc0bf"/><rect x="22" y="16" width="96" height="66" rx="4" fill="${gece ? "#1d2b52" : "#8fcff0"}" stroke="#fff" stroke-width="5"/>${gece ? '<circle cx="94" cy="34" r="8" fill="#f6edc6"/><circle cx="46" cy="32" r="1.4" fill="#fff"/><circle cx="60" cy="50" r="1.4" fill="#fff"/>' : '<circle cx="44" cy="36" r="9" fill="#ffd95e"/><path d="M66 58q8-12 18-4 12-4 14 8H64z" fill="#fff" opacity=".9"/>'}<path d="M70 16v66" stroke="#fff" stroke-width="4"/>
    <rect x="232" y="14" width="86" height="50" rx="6" fill="#22323c"/><polyline points="238,40 256,40 262,${40 - z} 269,${40 + z} 275,40 292,40 297,${40 - z * 0.8} 303,${40 + z * 0.8} 308,40 313,40" fill="none" stroke="#5fe39a" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M206 150V26h14" stroke="#7d8f97" stroke-width="3.4" fill="none"/><rect x="213" y="26" width="15" height="25" rx="4" fill="#eaf6ff" stroke="#8fa9b5"/><path d="M220 51q2 34-32 46" stroke="#a9c3cf" stroke-width="2" fill="none"/>
    <rect x="276" y="112" width="66" height="40" rx="4" fill="#f4f1ea"/><rect x="276" y="126" width="66" height="2" fill="#cfc8b8"/>${n ? `<path d="M288 112h${n * 9 + 6}l-4-14h-${n * 9 - 2}z" fill="#7fb0d8"/>` : '<rect x="300" y="98" width="12" height="14" rx="2" fill="#bfe0ef"/>'}${cicek}
    <rect x="24" y="92" width="10" height="66" rx="3" fill="#7d8f97"/><rect x="30" y="118" width="178" height="22" rx="5" fill="#eef3f5"/><rect x="204" y="106" width="8" height="52" rx="3" fill="#7d8f97"/><rect x="36" y="100" width="54" height="24" rx="10" fill="#fff"/><path d="M84 122q8-22 40-20 50-2 78 16v16H84z" fill="#79b8b6"/><path d="M84 122q8-12 40-11 50-1 78 13" stroke="#a7d6d3" stroke-width="3" fill="none"/></svg>`;
}
function yatisSayfasi() {
  const Y = S.yatis; if (!Y) return doktorSayfasi();
  const b = (f) => act(() => { f(); kaydet(); ciz(); if (S.yatis) sayfaYenile(); else sayfaKapat(); }), o = Y.olay && HS_OLAY.find((x) => x.id === Y.olay), r = Y.ref && kisi(Y.ref), ol = (ad, v) => `<div><span>${ad}</span>${bar(v)}<b>${v}</b></div>`, yuz = (g, y, c) => avatar(g, y, c, { mutluluk: 50, bg: "#cfe5e4" }), z = o && o.id === "ziyaret" && kisi(Y.olayP);
  const h = `<div class="hs-oda">${odaCiz(Y)}<span>${avatar({ ...S.gor, giy: { t: "tisort", r: "#b9d8d6" }, aks: [] }, S.yas, S.cins, { mutluluk: Y.moral, bg: false, yorgun: Y.agri > 50 })}</span></div>
    <div class="hs-bas"><b>${esc(Y.ad)}</b><small>${Y.gun}. gün, en fazla ${Y.top} gün${r ? ` · Refakatçin ${esc(r.ad)}` : ""}</small></div>
    <div class="as-olc">${ol("İyileşme", Y.iyi)}${ol("Ağrı", Y.agri)}${ol("Moral", Y.moral)}</div>
    <p class="hs-not" aria-live="polite">${esc(Y.not)}</p>
    ${o ? `<div class="as-olay hs-olay">${z ? `<span class="hs-z">${kisiAvatar(z)}</span>` : ""}<b>${esc(o.b)}</b><p>${esc(Y.olayM)}</p>${o.s.map(([ad], i) => `<button data-a="${b(() => hsSec(i))}">${esc(ad)}</button>`).join("")}</div>`
    : `<h3>Bugün ne yapacaksın?</h3><div class="as-ey">${HS_EYLEM.map((e) => { const n = e.k ? e.k(Y) : null; return `<button class="satir yr-b" data-a="${b(() => hsGun(e))}"${n ? ' aria-disabled="true"' : ""}><i>${yrIk(e.ik)}</i><span class="st-m"><b>${e.ad}</b><small>${n || e.d}</small></span></button>`; }).join("")}</div>`}
    ${Y.oda ? `<h3>Oda arkadaşın</h3><div class="as-kom"><span>${yuz(Y.oda.gor, Y.oda.yas, Y.oda.cins)}</span><div><b>${esc(Y.oda.ad)}, ${Y.oda.yas}</b><small>${Y.oda.is}. ${Y.oda.huy}</small>${bar(Y.oda.il, "yak")}</div></div>` : ""}
    <div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${b(() => hsTaburcu())}"><span class="st-m"><b>Günleri hızlı geç</b><small>Seçim yapmadan taburcu ol</small></span></button></div>`;
  return { b: "Hastane odası", cls: "yr yr-oda", tabela: ["Şifa Hastanesi", Y.oda ? `Oda ${Y.no}, iki kişilik` : `Oda ${Y.no}, tek kişilik`, "saglik"], h };
}
ONCE_KANCA.push(() => { if (S.yatis) hsTaburcu(true); });

/* ================= Ameliyat ================= */
let hsRef = null, hsSecD = 0;
function ameliyatOl(A, i, don) {
  const f = i ? hsFiyat(A.n * HS_DOKTOR[i][2]) : 0; if (S.para < f) return;
  para(-f); S.bu["am" + A.id] = 1;
  const ref = hsRef && kisi(hsRef) && kisi(hsRef).canli ? hsRef : null; hsRef = null;
  if (sans(hsRisk(A, i))) { kayit(`${A.ad} için ameliyat masasına yattın.`); sayfaKapat(); return ol("ameliyat komplikasyonu"); }
  const ok = sans(hsBas(A, i)), hs = A.hs && S.hastalik.find((h) => h.id === A.hs); let m;
  if (ok) { if (hs) S.hastalik = S.hastalik.filter((h) => h !== hs); if (A.nakil) { S.organ = null; S.bayrak.nakil = 1; } m = `${A.ad} başarılı geçti.${A.id === "katarakt" ? " Bandaj açılınca ilk gördüğün şey duvardaki saatin saniye ibresiydi." : A.nakil ? " Doktor \"Yeni organın çalışmaya başladı\" dedi." : ""}`; }
  else m = A.nakil ? "Vücudun yeni organı kabul etmedi. Yeniden bekleme listesindesin." : `${A.ad} istendiği gibi sonuç vermedi. Doktor "Bir yıl sonra yeniden bakalım" dedi.`;
  if (don) { yakin(don, 15); kayit(`${iliskiAd(don)} ${don.ad} sana ${A.id === "bobrek" ? "böbreğini" : "karaciğerinin bir parçasını"} verdi.`, "iyi"); don.verici = 1; }
  kayit(m, ok ? "iyi" : "kotu"); st("saglik", ok ? 3 : -5);
  sayfaKapat(); hsYat({ ad: A.ad, top: A.gun, iyi: ok ? 32 : 18, agri: ok ? 62 : 78, ref, ozel: i > 0, b: ok ? "Ameliyattan çıktın" : "Ameliyat bitti", m });
}
function ameliyatSayfasi(id, don) {
  const A = AMELIYAT.find((x) => x.id === id), Y = hsYakin(45).filter((p) => p.yas >= 18 && (!don || p.id !== don.id)).sort((a, b) => b.yakinlik - a.yakinlik).slice(0, 6), yap2 = S.bu["am" + id];
  const f = (i) => hsFiyat(A.n * HS_DOKTOR[i][2]); if (S.para < f(hsSecD)) hsSecD = 0;
  const kapali = yap2 && !don;
  return { b: A.ad, cls: "yr yr-hastane yr-amel", tabela: ["Şifa Hastanesi", A.ad, "saglik"], h: `<div class="hs-form"><small>Ameliyat onam formu</small><b>${A.ad}</b>${don ? `<p>Verici: ${esc(don.ad)}, kan grubu ${kanGrubu(don)}</p>` : ""}<dl><div><dt>Başarı ihtimali</dt><dd>${hsYuzde(hsBas(A, hsSecD))}</dd></div><div><dt>Hayati risk</dt><dd class="${hsRisk(A, hsSecD) >= 0.03 ? "kt" : ""}">${hsYuzde(hsRisk(A, hsSecD))}</dd></div><div><dt>Yatış</dt><dd>${A.gun} gün</dd></div></dl></div>
    <h3>Nerede olacaksın?</h3><div class="hs-sec">${HS_DOKTOR.map(([ad, d], i) => { const yok = S.para < f(i); return `<button class="${hsSecD === i ? "on" : ""}" aria-pressed="${hsSecD === i}" data-a="${act(() => { hsSecD = i; ses("tik"); sayfaCiz(true); })}"${yok ? ' aria-disabled="true"' : ""}><span><b>${ad}</b><small>${yok ? "Paran yetmiyor" : d}</small></span><strong>${i ? tl(f(i)) : "Ücretsiz"}</strong></button>`; }).join("")}</div>
    <h3>Yanında kim kalsın?</h3>${Y.length ? `<div class="hs-ref">${Y.map((p) => `<button class="${hsRef === p.id ? "on" : ""}" aria-pressed="${hsRef === p.id}" data-a="${act(() => { hsRef = hsRef === p.id ? null : p.id; ses("tik"); sayfaCiz(true); })}"><span>${kisiAvatar(p)}</span><b>${esc(p.ad)}</b><small>${iliskiAd(p)}</small></button>`).join("")}</div>` : '<p class="not">Refakatçi olacak kadar yakın kimsen yok. Hemşireler seninle ilgilenecek.</p>'}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { ameliyatOl(A, hsSecD, don); kaydet(); ciz(); dlgGoster(); })}"${kapali ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${kapali ? "Bu yıl bu ameliyatı oldun" : "Formu imzala"}</b><small>${kapali ? "Gelecek yıl yeniden değerlendirilir" : "Seni ameliyathaneye alacaklar"}</small></span></button></div>` };
}

/* ================= Organ nakli ================= */
const nakilH = () => S.hastalik.find((h) => h.bilinen && ["bobrek", "karaciger"].includes(h.id));
const HS_ORGAN = { bobrek: "böbrek", karaciger: "karaciğer" };
function nakilSayfasi() {
  const h = nakilH(); if (!h) return doktorSayfasi();
  const O = S.organ, ad = HS_ORGAN[h.id], ben = kanGrubum(), L = ["anne", "baba", "kardes", "cocuk", "es", "arkadas"].flatMap((t) => canli(t)).filter((p) => p.yas >= 18 && p.yas <= 66 && !p.verici && (p.tip !== "arkadas" || p.yakinlik >= 65)).slice(0, 12);
  const sorD = (p) => act(() => yap(() => {
    O.sor[p.id] = 1; const u = kanUyar(kanGrubu(p), ben) && tohum(p.ad + p.id + "doku")() < (["es", "arkadas"].includes(p.tip) ? 0.5 : 0.75);
    if (!sans(kis(p.yakinlik / 115 + (["anne", "baba"].includes(p.tip) ? 0.35 : p.tip === "arkadas" ? -0.15 : 0.05), 0.03, 0.97))) { yakin(p, -3); return `${p.ad} gözlerini kaçırdı: "Çok korkuyorum, yapamam." Ona kızamadın.`; }
    if (!u) { yakin(p, 6); return `${p.ad} hiç düşünmeden "Alın benden" dedi. Ama doku testi uyumsuz çıktı. İkiniz de koridorda sessizce oturdunuz.`; }
    O.don = p.id; yakin(p, 8); return { m: `${p.ad} hiç düşünmeden kabul etti ve testler uyumlu çıktı. Ameliyat günü alabilirsin.`, t: "iyi" };
  }));
  const don = O && O.don && kisi(O.don) && kisi(O.don).canli ? kisi(O.don) : null;
  return { b: "Nakil merkezi", cls: "yr yr-hastane yr-nakil", tabela: ["Nakil Merkezi", `${ad[0].toLocaleUpperCase("tr") + ad.slice(1)} bekleme listesi`, "kalp"], h: `<div class="hs-sira">${O ? `<small>Listedeki sıran</small><b>${O.sira}</b><p>${S.yas - O.yil ? `${S.yas - O.yil} yıldır bekliyorsun.` : "Bu yıl listeye girdin."} Uygun organ çıkınca telefonun çalacak.</p>` : `<small>Bekleme listesi</small><b>—</b><p>Henüz listede değilsin.</p>`}<div><span>Kan grubun<em>${ben}</em></span><span>${h.id === "bobrek" ? "Diyaliz" : "İlaç tedavisi"}<em>${O ? "Haftada üç gün" : "Başlamadı"}</em></span></div></div>
    ${O ? "" : `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => yap(() => { S.organ = { o: h.id, yil: S.yas, sira: rnd(60, 420), sor: {} }; return { m: `Organ bekleme listesine yazıldın. ${h.id === "bobrek" ? "Haftada üç gün diyalize gireceksin." : "Her hafta kontrole geleceksin."}` }; }))}"><span class="st-m"><b>Listeye yazıl ve tedaviye başla</b><small>Tedavi sağlığının düşmesini yavaşlatır</small></span></button></div>`}
    ${don ? `<h3>Vericin hazır</h3><div class="as-kom"><span>${kisiAvatar(don)}</span><div><b>${esc(don.ad)} ${esc(don.soyad)}</b><small>${iliskiAd(don)}, kan grubu ${kanGrubu(don)}, testler uyumlu</small></div></div><div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => sayfaAc(() => ameliyatSayfasi(h.id, don)))}"><span class="st-m"><b>Ameliyatı planla</b></span></button></div>`
    : O ? `<h3>Canlı verici ara</h3>${L.length ? `<div class="hs-ver">${L.map((p) => { const u = kanUyar(kanGrubu(p), ben), s = O.sor[p.id]; return `<button class="satir yr-b" data-a="${sorD(p)}"${s || !u ? ' aria-disabled="true"' : ""}><span class="hs-vy">${kisiAvatar(p)}</span><span class="st-m"><b>${esc(p.ad)}</b><small>${iliskiAd(p)}, ${p.yas} yaşında</small></span><i class="${u ? "hs-olur" : ""}">${kanGrubu(p)}<small>${s ? "Soruldu" : u ? "Uyabilir" : "Uymaz"}</small></i></button>`; }).join("")}</div>` : '<p class="not">Verici olabilecek yetişkin bir yakının yok.</p>'}` : ""}` };
}
function organCikti() {
  const O = S.organ, h = O && S.hastalik.find((x) => x.id === O.o); if (!h) return;
  const A = AMELIYAT.find((x) => x.id === O.o);
  dlgEkle({ b: "Gece yarısı telefon", m: `Organ nakli merkezi arıyor: "Size uygun bir ${HS_ORGAN[O.o]} çıktı. Dört saat içinde hastanede olmanız gerekiyor."`, s: [
    { a: "Hemen yola çık", ana: true, direkt: true, f: () => { hsRef = (hsYakin(45).sort((a, b) => b.yakinlik - a.yakinlik)[0] || {}).id || null; ameliyatOl(A, 0); kaydet(); ciz(); } },
    { a: "Sıradaki çocuğa versinler", direkt: true, f: () => { S.karma += 15; st("mutluluk", 6); O.sira = rnd(8, 40); kayit("Listede senden sonra dokuz yaşında bir çocuk olduğunu öğrendin ve sıranı ona verdin.", "iyi"); kaydet(); ciz(); } }] });
}
YIL_KANCA.push(() => {
  if (S.hastalik.some((h) => h.id === "diyabet") && S.yas >= 40 && sans(0.007)) hastalikEkle("bobrek");
  if (S.beden && S.beden.alkol >= 60 && S.yas >= 30 && sans(0.04)) hastalikEkle("karaciger");
  const O = S.organ; if (!O) return;
  if (!S.hastalik.some((h) => h.id === O.o)) { S.organ = null; return; }
  O.sor = {}; if (O.don && !(kisi(O.don) || {}).canli) O.don = null;
  st("saglik", O.o === "bobrek" ? 6 : 5); st("mutluluk", -2);
  O.sira = Math.max(1, Math.round(O.sira * rnd(35, 70) / 100));
  if (!S.hapis && S.yas > O.yil && sans(O.sira <= 12 ? 0.65 : O.sira <= 60 ? 0.35 : 0.15)) S._organCik = 1;
});
/* organ haberi, yılın diğer olaylarından sonra gelir */
const _olaySecHs = olaylariSec;
olaylariSec = function () { _olaySecHs.apply(this, arguments); if (S._organCik) { S._organCik = 0; if (S.organ && !S.olu) organCikti(); } };

/* ---------- doktor sayfasına ekler ---------- */
const ssigUcret = () => 14000 + Math.max(0, S.yas - 40) * 500;
giderKanca(() => (S.ssig && !S.hapis ? ssigUcret() : 0), "saglik", "Sağlık sigortası");
const _doktorHs = doktorSayfasi;
doktorSayfasi = function () {
  if (S.yatis) return yatisSayfasi();
  const r = _doktorHs(), n = nakilH(), L = AMELIYAT.filter((a) => a.hs && !a.nakil && S.hastalik.some((h) => h.bilinen && h.id === a.hs));
  if (n) r.h += bolum("Organ nakli", satir({ a: "Nakil merkezi", d: S.organ ? `Bekleme listesinde ${S.organ.sira}. sıradasın` : `${hastalikAd(n.id)} için bekleme listesi ve verici`, f: () => sayfaAc(nakilSayfasi) }));
  if (L.length) r.h += bolum("Ameliyat", L.map((a) => satir({ a: a.ad, d: `${hastalikAd(a.hs)} için · başarı ${hsYuzde(hsBas(a, 1))}`, kapali: S.bu["am" + a.id] ? "Bu yıl ameliyat oldun" : null, f: () => { hsRef = null; hsSecD = 0; sayfaAc(() => ameliyatSayfasi(a.id)); } })).join(""));
  if (S.yas >= 18 && !S.hapis) r.h += bolum("Bağış ve sigorta", [
    satir({ a: "Kan bağışı yap", d: S.kanBag ? `Bugüne kadar ${S.kanBag} kez bağışladın` : `Kan grubun ${kanGrubum()}`, kapali: S.bu.kan ? "Bu yıl kan verdin" : S.yas > 65 ? "65 yaşından sonra kan verilmez" : S.st.saglik < 45 ? "Sağlığın kan vermeye uygun değil" : null, f: () => yap(() => { S.bu.kan = 1; S.kanBag = (S.kanBag || 0) + 1; S.karma += 3; st("mutluluk", 3); if (S.kanBag === 10) { st("mutluluk", 6); return { m: "Onuncu kan bağışında sana altın madalya taktılar. Hemşire \"Otuz kişiye dokundun\" dedi.", t: "iyi" }; } return sec(["Kan verdin, vişne suyunu içtin. Bir hafta sonra telefonuna mesaj geldi: \"Bağışınız bir hastaya ulaştı.\"", "Koltukta on dakika uzandın. Yan koltuktaki kişi ilk kez veriyormuş, elini tuttun."]); }) }),
    satir({ a: S.bayrak.organBag ? "Organ bağış kartın var" : "Organ bağış kartı al", d: S.bayrak.organBag ? "Dokununca bağıştan vazgeçersin" : "Öldüğünde organların başkalarına hayat verir", f: () => yap(() => { S.bayrak.organBag = S.bayrak.organBag ? 0 : 1; if (S.bayrak.organBag && !S.bayrak.organBag1) { S.bayrak.organBag1 = 1; S.karma += 5; st("mutluluk", 3); } return S.bayrak.organBag ? "Organ bağış kartını cüzdanına koydun ve ailene haber verdin." : "Organ bağışından vazgeçtin."; }) }),
    satir({ a: S.ssig ? "Sağlık sigortasını iptal et" : "Tamamlayıcı sağlık sigortası", d: S.ssig ? `Yılda ${tl(fx(ssigUcret()))} ödüyorsun, özel hastane %70 ucuz` : `Yılda ${tl(fx(ssigUcret()))} · özel hastane %70 ucuzlar`, f: () => yap(() => { S.ssig = S.ssig ? 0 : 1; return S.ssig ? "Tamamlayıcı sağlık sigortan başladı." : "Sağlık sigortanı iptal ettin."; }) }),
  ].join(""));
  return r;
};
const _etkHs = etkinlikSayfasi;
etkinlikSayfasi = function () { const r = _etkHs(); if (S.yatis) r.h = bolum("Hastane", satir({ a: "Hastane odana dön", d: `${S.yatis.ad}, ${S.yatis.gun}. gün`, f: () => sayfaAc(yatisSayfasi) })) + r.h; return r; };
const _olHs = ol;
ol = function (sebep) {
  S.yatis = null; const bag = S.bayrak.organBag && S.yas < 80, n = rnd(2, 6);
  const r = _olHs.apply(this, arguments);
  if (bag) { const m = `Bağışladığın organlar ${n} kişiye hayat verdi.`; kayit(m, "iyi"); if (kuyruk[0]) kuyruk[0].m += ` ${m}`; kaydet(); }
  return r;
};

/* ================= Olaylar ================= */
const hsP = () => kisi(S.bu.hsP), hsApan = (s) => { S.bayrak.apandisit = 1; const A = AMELIYAT.find((x) => x.id === "apandisit"); hsRef = (hsYakin(45)[0] || {}).id || null; s && st("saglik", -s); ameliyatOl(A, S._hsOz ? 1 : 0); };
OLAYLAR.push(
  { id: "hs-apandisit", w: 0.7, k: (s) => s.yas >= 10 && s.yas <= 55 && !s.hapis && !s.bayrak.apandisit && !s.yatis, b: "Karnında sancı", m: "Gece sağ kasığına öyle bir ağrı saplandı ki yataktan doğrulamıyorsun.", s: [
    { a: "Acile git", f: () => { S._hsOz = 0; hsApan(); return "Apandisitmiş. Seni hemen ameliyata aldılar."; } },
    { a: () => `Özel hastaneye git (${tl(hsFiyat(70000))})`, f: () => { S._hsOz = S.para >= hsFiyat(70000) ? 1 : 0; hsApan(); return S._hsOz ? "Apandisitmiş. Yarım saat içinde ameliyattaydın." : "Paran yetmeyince devlet hastanesine yöneldin. Apandisitmiş, hemen ameliyata aldılar."; } },
    { a: "Sıcak su torbası koy", f: () => { S._hsOz = 0; if (sans(0.6)) { hsApan(14); return { m: "Sabaha karşı apandisitin patladı. Ambulansla yetiştirdiler.", t: "kotu" }; } S.bayrak.apandisit = 0; st("saglik", -3); return "Ağrı sabaha geçti. Ne olduğunu hiç öğrenemedin."; } },
  ] },
  { id: "hs-kirik", w: 0.8, k: (s) => s.yas >= 6 && s.yas <= 16 && !s.yatis, b: "Ağaçtan düştün", m: "Dalın üstündeyken bir çatırtı duydun. Kolun tuhaf bir açıyla duruyor.", s: [
    { a: "Bağır", f: () => { st("saglik", -5); hsYat({ ad: "Kol kırığı", top: 3, iyi: 45, agri: 60 }); return "Kolun iki yerden kırılmış. Alçıya alıp seni birkaç gün hastanede tuttular."; } },
    { a: "Kimseye söyleme", f: () => { st("saglik", -9); st("mutluluk", -4); return "Akşam yemeğinde çatalı tutamayınca anladılar. Kolun biraz eğri kaynadı."; } },
  ] },
  { id: "hs-yakin", w: 2.2, k: (s) => s.yas >= 14 && !s.hapis && !s.yatis && ["anne", "baba", "es", "kardes"].flatMap(canli).some((p) => p.yas >= 35), b: "Hastaneden haber", m: () => { const p = sec(["anne", "baba", "es", "kardes"].flatMap(canli).filter((x) => x.yas >= 35)); S.bu.hsP = p.id; return `${iliskiAd(p)} ${p.ad} fenalaşıp hastaneye kaldırılmış. Bir hafta yatacak.`; }, s: [
    { a: "Refakatçi kal", f: () => { const p = hsP(); yakin(p, 16); st("saglik", -2); if (S.is) S.is.perf = kis(S.is.perf - 4); S.karma += 3; return `Yedi gece plastik sandalyede uyudun. ${p.ad} her uyandığında önce sana baktı.`; } },
    { a: "Her gün ziyaret et", f: () => { const p = hsP(); yakin(p, 9); return `Her akşam uğradın. ${p.ad} hemşirelere seni tanıtmaktan bıkmadı.`; } },
    { a: () => `Özel odaya aldır (${tl(fx(45000))})`, f: () => { const p = hsP(); if (S.para < fx(45000)) { yakin(p, 4); return "Muhasebede fiyatı duyunca vazgeçtin; yine de her gün yanına gittin."; } para(-fx(45000)); yakin(p, 11); return `${p.ad} televizyonlu odayı görünce "Otel gibi" dedi.`; } },
    { a: "Çiçek gönder, gitme", f: () => { const p = hsP(); yakin(p, -9); return `Çiçek vardı, sen yoktun. ${p.ad} bir şey demedi.`; } },
  ] },
  { id: "hs-verici", w: 0.5, k: (s) => s.yas >= 20 && s.yas <= 58 && !s.hapis && !s.yatis && !s.bayrak.tekBobrek && !s.hastalik.some((h) => h.id === "bobrek") && s.st.saglik >= 50 && ["anne", "baba", "kardes", "es"].flatMap(canli).some((p) => p.yakinlik >= 30), b: "Uyumlu tek kişi sensin", m: () => { const p = sec(["anne", "baba", "kardes", "es"].flatMap(canli).filter((x) => x.yakinlik >= 30)); S.bu.hsP = p.id; return `${iliskiAd(p)} ${ek(p.ad, "in")} böbrekleri iflas etti. Bütün aile test yaptırdı; uyumlu çıkan tek kişi sensin.`; }, s: [
    { a: "Böbreğini ver", f: () => { const p = hsP(); S.bayrak.tekBobrek = 1; S.karma += 15; st("saglik", -8); st("mutluluk", 8); yakin(p, 45); hsYat({ ad: "Böbrek bağışı", top: 5, iyi: 40, agri: 65, not: `Yan odada ${p.ad} uyuyor. Artık ikinizin birer böbreği var.` }); return { m: `Ameliyat iyi geçti. ${p.ad} uyanınca ilk seni sordu.`, t: "iyi" }; } },
    { a: "Düşünmek için zaman iste", f: () => { const p = hsP(); yakin(p, -6); if (sans(0.5)) return `Bir ay sonra listeden organ çıktı. ${p.ad} ameliyat oldu, sen rahat bir nefes aldın.`; st("mutluluk", -6); return `${p.ad} diyalize başladı. Her pazartesi, çarşamba ve cuma aklın onda kaldı.`; } },
    { a: "Yapamam", f: () => { const p = hsP(); yakin(p, -28); st("mutluluk", -8); S.karma -= 3; return `${p.ad} "Anlıyorum" dedi. Bayramda aynı masaya oturdunuz ama kimse bu konuyu açmadı.`; } },
  ] },
  { id: "hs-kan", w: 1.2, k: (s) => s.yas >= 18 && s.yas <= 65 && !s.hapis && s.st.saglik >= 45, b: "Acil kan aranıyor", m: () => `Telefonuna mesaj düştü: "${kanGrubum()} kan aranıyor, ${S.sehir} Şehir Hastanesi, küçük bir çocuk için."`, s: [
    { a: "Hemen git", f: () => { S.kanBag = (S.kanBag || 0) + 1; S.karma += 5; st("mutluluk", 5); return "Kapıda çocuğun babası bekliyordu. Bir şey söyleyemedi, sadece sarıldı."; } },
    { a: "Mesajı paylaş", f: () => { S.karma += 1; return "Mesajı üç gruba attın. Bir saat sonra \"Bulundu, sağ olun\" yazdılar."; } },
    { a: "Görmezden gel", f: () => { S.karma -= 2; st("mutluluk", -1); return "Bildirimi kaydırdın. Akşam yatarken aklına geldi."; } },
  ] },
  { id: "hs-kontrol", w: 1.5, k: (s) => !!s.bayrak.nakil && !s.hapis, f: () => { st("mutluluk", 3); return sec(["Nakil sonrası yıllık kontrolün tertemiz çıktı. Doktor seni kapıya kadar geçirdi.", "Nakil yıl dönümünde pastaya iki isim yazdırdın: senin ve hiç tanımadığın vericinin."]); } },
);
