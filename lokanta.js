"use strict";
/* Kendi kafen ya da restoranın: menü ve fiyatlar, konsept, isim isim çalışanlar, müşteri yorumları, tezgâhta bir gün.
   Para hesabının temeli sirket.js'te kalır; buradaki seçimler ciroyu, kâr oranını ve itibarı oynatır.
   v.lok = { kon, menu: { yemek: fiyat oranı }, ekip: [{ ad, soyad, cins, yas, gor, rol, yet, maas, moral, huy, yil }],
             yorum: [{ ad, gor, cins, yas, p, m, yil, c }], puan, satis: { yemek: pay }, yeni } */

const lokMu = (v) => !!v && v.tip === "isletme" && (v.tur === "kafe" || v.tur === "restoran");
/* id: [ad, fiyat, maliyet, ilgi, çizim, renk, sipariş cümlesi] */
const YEMEK = {
  kafe: {
    turk: ["Türk kahvesi", 90, 15, 1.1, "fincan", "#5a3218", "Yanında lokumla, köpüğü bol bir kahve. Telvesi dibinde kalsın."],
    cay: ["Demli çay", 40, 6, 1.1, "ince", "#a5301c", "İnce belli bardakta, tavşan kanı olsun."],
    latte: ["Latte", 140, 40, 1.2, "fincan", "#c79a6b", "Bol sütlü, sıcak bir kahve. Üstüne kalp çizerseniz sevinirim."],
    buzlu: ["Buzlu kahve", 150, 42, 1.1, "uzun", "#7a4a28", "Dışarısı yanıyor. Kahve olsun ama buz gibi olsun."],
    cikolata: ["Sıcak çikolata", 150, 45, 0.9, "fincan", "#4a2414", "Kahve içmem. Sıcak, tatlı, içimi ısıtacak bir şey."],
    limonata: ["Limonata", 110, 25, 1, "uzun", "#f0d24a", "Ekşi, soğuk, nane yapraklı bir şey rica edeyim."],
    cilek: ["Çilekli smoothie", 170, 60, 0.9, "uzun", "#e2607a", "Meyveli, pembe, pipetle içilen o şeyden."],
    kruvasan: ["Kruvasan", 120, 45, 1, "hamur", "#d99a45", "Kat kat, tereyağlı, ay gibi bir şey vardı vitrinde."],
    cheese: ["Yanık cheesecake", 190, 70, 1.2, "dilim", "#e8c98e", "Üstü yanık olan peynirli pastadan bir dilim."],
    kurabiye: ["Damla çikolatalı kurabiye", 70, 20, 0.9, "kurabiye", "#c58a4a", "Çocuğun eline verebileceğim küçük, çikolatalı bir şey."],
    tost: ["Karışık tost", 160, 60, 1.1, "tost", "#d9a05a", "Kaşarı uzasın, içinde sucuk da olsun."],
    kahvalti: ["Serpme kahvaltı", 390, 170, 1.2, "tabak", "#e5533d", "İki kişiyiz ve hiçbir şeyi seçemedik. Zeytin, peynir, reçel, hepsi gelsin."],
  },
  restoran: {
    mercimek: ["Mercimek çorbası", 120, 30, 1.1, "kase", "#d98a2b", "Önce sıcak bir çorba. Limonu yanında olsun."],
    lahmacun: ["Lahmacun", 120, 45, 1.2, "yuvarlak", "#c9582e", "İncecik, çıtır, içine maydanoz koyup dürüm yapacağım."],
    kofte: ["Izgara köfte", 380, 170, 1.2, "tabak", "#6a3a22", "Yanında piyaz ve közlenmiş biberle gelen etten."],
    kebap: ["Acılı kebap", 420, 195, 1.1, "tabak", "#a5361f", "Zırhla çekilmiş, şişten yeni çıkmış, acılı olanı."],
    tavuk: ["Tavuk şiş", 340, 140, 1, "tabak", "#e0a24a", "Kırmızı et yemiyorum. Şişte, ızgarada bir şey olur."],
    balik: ["Izgara levrek", 560, 285, 0.9, "balik", "#8fa9b5", "Deniz kokusu alayım. Kılçığını ayıklarsanız çok iyi olur."],
    manti: ["Mantı", 320, 110, 1.1, "kase", "#efe2cc", "Bir kaşığa kırk tane sığanından, yoğurdu sarımsaklı."],
    karniyarik: ["Karnıyarık", 290, 110, 0.9, "tabak", "#5a3a66", "Patlıcanlı, kıymalı, annemin yaptığı gibi."],
    kuru: ["Kuru fasulye ve pilav", 230, 70, 1, "tabak", "#c97a3a", "Milli yemeğimiz. Yanına turşu da koyun."],
    enginar: ["Zeytinyağlı enginar", 260, 90, 0.8, "kase", "#9db56a", "Et yemiyorum. Soğuk, hafif, zeytinyağlı bir şey."],
    kunefe: ["Künefe", 240, 80, 1.1, "yuvarlak", "#e39a35", "Peyniri uzayan, sıcak şerbetli tatlıdan."],
    sutlac: ["Fırın sütlaç", 150, 45, 1, "kase", "#f1e2c2", "Hafif bir tatlı. Üstü kızarmış, sütlü olanı."],
    ayran: ["Yayık ayranı", 60, 12, 1, "uzun", "#f4f6f8", "Köpüklü, buz gibi. İçinde yoğurttan başka bir şey olmasın."],
  },
};
/* sev: öne çıkan yemekler, esnek: fiyata duyarlılık (küçük = pahalıyı kabul eder) */
const KONSEPT = {
  kafe: [
    { id: "mahalle", ad: "Mahalle kafesi", d: "Herkes birbirini tanır, fiyata dikkat eder", sev: ["cay", "turk", "tost", "kahvalti"], esnek: 2.2, r: "#c0523a", z: "#f3d9b8" },
    { id: "kahveci", ad: "Nitelikli kahveci", d: "Kahve meraklısı gelir, iyisine para verir", sev: ["turk", "latte", "buzlu", "kruvasan"], esnek: 1.5, r: "#2f4a44", z: "#d9d2c3" },
    { id: "kitap", ad: "Kitap kafe", d: "Sakin müşteri, uzun oturur", sev: ["cikolata", "cay", "kurabiye", "cheese"], esnek: 1.9, r: "#4a4a86", z: "#e6dcc6" },
    { id: "tatli", ad: "Tatlı atölyesi", d: "Fotoğraf çeken gençler, vitrine bakar", sev: ["cheese", "cilek", "kurabiye", "cikolata"], esnek: 1.7, r: "#c4577e", z: "#fbe3e6" },
  ],
  restoran: [
    { id: "esnaf", ad: "Esnaf lokantası", d: "Öğlen dolar, uygun fiyat ister", sev: ["mercimek", "kuru", "karniyarik", "sutlac"], esnek: 2.2, r: "#a8472f", z: "#f0dfc4" },
    { id: "ocak", ad: "Ocakbaşı", d: "Akşam sofraları, et sevenler", sev: ["kebap", "lahmacun", "kofte", "kunefe"], esnek: 1.8, r: "#7a2a22", z: "#e2c79b" },
    { id: "balikci", ad: "Balık lokantası", d: "Hafta sonu müşterisi, manzara arar", sev: ["balik", "enginar", "mercimek", "ayran"], esnek: 1.6, r: "#2a6286", z: "#dcebef" },
    { id: "sef", ad: "Şef restoranı", d: "Az masa, yüksek hesap, titiz müşteri", sev: ["enginar", "balik", "manti", "sutlac"], esnek: 1.35, r: "#33323d", z: "#cfc7b8" },
  ],
};
const LK_HUY = { guler: ["Güler yüzlü", 8], hizli: ["Eli çabuk", 7], titiz: ["Titiz", 6], sadik: ["Sadık", 3], gec: ["Sabahları geç kalır", -5], sakar: ["Haftada bir bardak kırar", -5], suskun: ["Az konuşur", 0] };
const lkMax = (v) => (v.tur === "kafe" ? 8 : 9), lkIdeal = (v) => islTur(v).ideal;
const lkYemek = (v) => YEMEK[v.tur], lkKon = (v) => KONSEPT[v.tur].find((k) => k.id === v.lok.kon) || KONSEPT[v.tur][0];
const lkUnvan = (v, p) => (p.rol === "servis" ? "Garson" : v.tur === "kafe" ? (p.yet >= 75 ? "Baş barista" : "Barista") : p.yet >= 75 ? "Şef" : "Aşçı");
const lkAdilMaas = (v, yet) => Math.round((islTur(v).maas * (0.72 + yet / 180)) / 500) * 500;
const lkFiyat = (v, id, r) => Math.max(5, Math.round((lkYemek(v)[id][1] * r * S.fiyat) / 5) * 5);
function lkKisi(v, rol, yet, T = null) {
  const R = T || Math.random, sc = (a) => a[Math.floor(R() * a.length)], cins = R() < 0.5 ? "E" : "K";
  return { ad: sc(cins === "E" ? ADLAR_E : ADLAR_K), soyad: sc(SOYADLAR), cins, yas: 19 + Math.floor(R() * 34), gor: gorunusUret(cins), rol, yet, maas: lkAdilMaas(v, yet), moral: 60 + Math.floor(R() * 20), huy: sc(Object.keys(LK_HUY)), yil: yrYil() };
}
function lokKur(v, yeni) {
  if (v.lok) return v.lok;
  const K = KONSEPT[v.tur][0], ids = [...new Set([...K.sev, ...Object.keys(YEMEK[v.tur])])].slice(0, 6);
  v.lok = { kon: K.id, menu: Object.fromEntries(ids.map((x) => [x, 1])), ekip: [], yorum: [], puan: 3.6, satis: null, yeni: yeni ? 1 : 0 };
  if (v.fiyatP === "ucuz") ids.forEach((x) => { v.lok.menu[x] = 0.9; }); if (v.fiyatP === "pahali") ids.forEach((x) => { v.lok.menu[x] = 1.2; });
  v.fiyatP = "normal"; lokEs(v); return v.lok;
}
/* sirket.js'teki sayılarla isim isim ekibi eşitler */
function lokEs(v) {
  isletmeKur(v); if (!v.lok) return lokKur(v); const L = v.lok, diger = (v.sube - 1) * lkIdeal(v), n = Math.max(0, v.calisan - diger);
  while (L.ekip.length > n) L.ekip.splice(Math.floor(Math.random() * L.ekip.length), 1);
  while (L.ekip.length < n) L.ekip.push(lkKisi(v, L.ekip.filter((p) => p.rol === "mutfak").length <= L.ekip.length / 2 ? "mutfak" : "servis", rnd(38, 62)));
  if (v.fiyatP !== "normal") { const f = v.fiyatP === "ucuz" ? -0.1 : 0.1; for (const k in L.menu) L.menu[k] = kis(+(L.menu[k] + f).toFixed(1), 0.6, 1.8); v.fiyatP = "normal"; }
  return L;
}
const lkSay = (v) => { v.calisan = v.lok.ekip.length + (v.sube - 1) * lkIdeal(v); };
/* yılın gözde iki yemeği */
const lkModa = (v) => { const r = tohum("moda" + yrYil() + v.tur), L = Object.keys(lkYemek(v)), a = r.sec(L); return [a, r.sec(L.filter((x) => x !== a))]; };
/* 0-100: mutfak ve servis düzeyi */
function lkDuzey(v, rol) {
  const E = v.lok.ekip.filter((p) => p.rol === rol), ben = rol === "servis" && isletmeler()[0] === v && sahipBasinda() ? 1 : 0; if (!E.length && !ben) return 22;
  const t = E.reduce((a, p) => a + p.yet + (LK_HUY[p.huy] || [0, 0])[1] + (p.moral - 60) / 5, 0) + ben * 58; return Math.round(kis(t / (E.length + ben), 5, 100));
}
function lkMenuHesap(v) {
  const L = v.lok, Y = lkYemek(v), K = lkKon(v), M = lkModa(v), mut = lkDuzey(v, "mutfak"), X = Object.entries(L.menu).filter(([id]) => Y[id]);
  let A = 0, gel = 0, mal = 0, taban = 0; const pay = {};
  for (const [id, r] of X) { const [, f, m, ilgi] = Y[id], c = ilgi * (K.sev.includes(id) ? 1.2 : 1) * (M.includes(id) ? 1.35 : 1) * Math.exp(-(r - 1) * K.esnek) * (0.8 + mut / 250); A += c; gel += c * f * r; mal += c * m; taban += c * f; pay[id] = c; }
  const oran = taban ? gel / taban : 1, marj = gel ? (gel - mal) / gel : 0, top = A || 1; for (const k in pay) pay[k] = Math.round((pay[k] / top) * 100);
  return { talep: Math.pow(A / 7.4, 0.75), oran, marj, pay };
}
/* fiyat adaleti: konseptin kaldıracağından pahalıysa eksi */
const lkAdil = (v) => { const X = Object.values(v.lok.menu), o = X.reduce((a, b) => a + b, 0) / (X.length || 1); return (1 + (2.2 - lkKon(v).esnek) * 0.35 - o) * 100; };
const lkHedefPuan = (v) => kis(1.6 + lkDuzey(v, "mutfak") / 42 + lkDuzey(v, "servis") / 62 + (v.kalite - 50) / 90 + kis(lkAdil(v), -40, 15) / 45, 1, 5);
function lokEtki(v) {
  const L = v.lok, H = lkMenuHesap(v), t = islTur(v);
  const x = H.talep * H.oran * (1 + (lkDuzey(v, "servis") - 50) / 500), ciro = kis(x > 1 ? 1 + (x - 1) * 0.65 : x, 0.35, 1.4), marj = kis((H.marj - 0.7) * 0.7, -0.15, 0.12);
  return { ciro, marj, maas: (L.ekip.reduce((a, p) => a + p.maas, 0) - L.ekip.length * t.maas) * 12, di: Math.round((L.puan - 3.5) * 3) };
}
/* ================= Yorumlar ================= */
function lkYorum(v) {
  const L = v.lok, Y = lkYemek(v), ids = Object.keys(L.menu), id = sec(ids) || Object.keys(Y)[0], ad = Y[id][0].toLocaleLowerCase("tr"), g = L.ekip.filter((p) => p.rol === "servis"), gar = g.length ? sec(g) : null, mut = lkDuzey(v, "mutfak"), ser = lkDuzey(v, "servis"), adil = lkAdil(v), K = [];
  const e = (p, w, ...m) => K.push({ p, w, m: sec(m) });
  e(5, Math.max(0, mut - 45) / 10, `${ek(Y[id][0], "i")} yedim, eve gidince rüyama girdi.`, `Buranın ${ad} konusunda rakibi yok.`, `${Y[id][0]} için şehrin öbür ucundan geliyorum.`);
  e(1, Math.max(0, 55 - mut) / 9, `${Y[id][0]} soğuk geldi, ısıtıp getirdiler, yine soğuktu.`, `${ek(Y[id][0], "i")} annem yapsa ona da kötü derdim.`);
  e(5, Math.max(0, ser - 45) / 12, gar ? `${gar.ad} adımı ve ne içtiğimi hatırladı. Bir daha başka yere gitmem.` : "İşletmeci masaya kendisi geldi, çok ilgiliydi.");
  e(2, Math.max(0, 55 - ser) / 9, gar ? `${gar.ad} siparişi iki kez yanlış getirdi, üçüncüde ben de unuttum.` : "Yirmi dakika menü bekledim, sonra kendim aldım.", "Hesap istedim, bahar geldi, hesap gelmedi.");
  e(2, Math.max(0, -adil) / 5, `Bir ${ad} için ${tl(lkFiyat(v, id, L.menu[id] || 1))} nedir arkadaşlar?`, "Lezzet iyi ama hesabı görünce iştahım kapandı.");
  e(5, Math.max(0, adil) / 9, "Bu fiyata bu porsiyon, umarım batmazsınız.", "Öğrenci dostu. Cüzdanım teşekkür ediyor.");
  e(2, Math.max(0, 48 - v.kalite) / 8, "Masa sallanıyor, altına kendi ders notumu koydum.", "Tuvaletin kapısı kapanmıyor, bilginize.");
  e(4, Math.max(0, v.kalite - 60) / 14, "İçerisi çok şık, köşedeki masa benim olsun.", "Işıklar, müzik, sandalye, hepsi yerli yerinde.");
  e(4, 0.8, "Güzel yer. Kedisi de var, puanı kediye verdim.", "Fena değil, yine gelirim."); e(3, 0.7, "Ne çok iyi ne çok kötü. Karnım doydu.", "Yağmurdan kaçarken girdim, fena olmadı.");
  if (ids.length <= 4) e(2, 2, "Menü üç satır. Seçerken yorulmadım gerçekten.");
  let r = Math.random() * K.reduce((a, x) => a + x.w, 0); const x = K.find((q) => (r -= q.w) <= 0) || K[8], cins = sec(["E", "K"]);
  return { ad: adSec(cins), s: sec(SOYADLAR)[0], cins, yas: rnd(18, 66), gor: gorunusUret(cins), p: x.p, m: x.m, yil: yrYil() };
}
function lokYilSonu(v) {
  const L = v.lok, not = [];
  L.puan = kis(+(L.puan * 0.45 + lkHedefPuan(v) * 0.55 + rnd(-2, 2) / 10).toFixed(1), 1, 5); L.satis = lkMenuHesap(v).pay;
  L.yorum = [...Array.from({ length: rnd(3, 5) }, () => lkYorum(v)), ...L.yorum].slice(0, 14);
  for (const p of [...L.ekip]) {
    const adil = lkAdilMaas(v, p.yet); p.yas++; p.yet = kis(p.yet + rnd(0, 3)); p.moral = kis(Math.round(p.moral + (p.maas / adil - 1) * 60 + (p.huy === "sadik" ? 3 : 0) + rnd(-7, 4)));
    if (p.moral < 25 && L.ekip.length && sans(0.5)) { L.ekip = L.ekip.filter((x) => x !== p); lkSay(v); not.push(`${v.ad} çalışanı ${p.ad} mutsuzdu, önlüğünü bırakıp gitti.`); }
  }
  if (L.puan >= 4.7 && v.toplamKar > 0) rozetVer("bes_yildiz");
  return not;
}
if (!ROZETLER.some((r) => r.id === "bes_yildiz")) ROZETLER.push({ id: "bes_yildiz", ad: "Beş yıldız", acik: "Kafen ya da restoranın 4,7 puana ulaşsın" });

/* ================= Çizimler ================= */
function yemekCiz(tur, id) {
  const [, , , , c, r] = YEMEK[tur][id], k = renkKat(r, "#000000", 0.25), a = renkKat(r, "#ffffff", 0.35), tab = '<ellipse cx="50" cy="74" rx="42" ry="9" fill="#00000022"/>';
  const D = {
    fincan: `<ellipse cx="50" cy="76" rx="34" ry="7" fill="#fff"/><ellipse cx="50" cy="75" rx="25" ry="4" fill="#dfe3e8"/><path d="M26 42h44v12a20 20 0 0 1-20 20h-4a20 20 0 0 1-20-20z" fill="#fff"/><path d="M69 46h6a8 8 0 0 1 0 16h-7" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="48" cy="42" rx="22" ry="6.500" fill="${r}"/><ellipse cx="48" cy="42" rx="11" ry="3" fill="${a}"/><path d="M40 30q-5-6 0-12M52 30q-5-6 0-12" stroke="#fff" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    ince: `<ellipse cx="50" cy="78" rx="26" ry="6" fill="#fff"/><path d="M36 22h28q1 14-4 24 7 10 2 30H38q-5-20 2-30-5-10-4-24z" fill="#ffffff55"/><path d="M37 30h26q0 9-4 16 6 10 2 28H39q-4-18 2-28-4-7-4-16z" fill="${r}"/><path d="M43 34q0 8 3 12" stroke="${a}" stroke-width="3" fill="none"/>`,
    uzun: `${tab}<path d="M32 26h36l-5 50H37z" fill="#ffffff66"/><path d="M33.500 36h33l-4 38H37.500z" fill="${r}"/><path d="M33.500 36h33l-.7 7H34.200z" fill="${a}"/><path d="M54 40l9-30" stroke="#ff7a6b" stroke-width="4" stroke-linecap="round"/><rect x="40" y="44" width="9" height="9" rx="2" fill="#fff" opacity=".55" transform="rotate(14 44 48)"/><rect x="50" y="53" width="9" height="9" rx="2" fill="#fff" opacity=".45" transform="rotate(-10 54 57)"/>`,
    hamur: `<ellipse cx="50" cy="72" rx="40" ry="10" fill="#fff"/><path d="M14 64q4-30 36-32 32 2 36 32-10 4-16-6-8-8-20-8t-20 8q-6 10-16 6z" fill="${r}"/><path d="M30 40l6 14M43 33l2 16M57 33l-2 16M70 40l-6 14" stroke="${k}" stroke-width="3.500" stroke-linecap="round"/>`,
    dilim: `<ellipse cx="50" cy="74" rx="40" ry="9" fill="#fff"/><path d="M18 48l58-16v24L18 70z" fill="${r}"/><path d="M18 48l58-16 6 8-56 15z" fill="#6a3c1c"/><path d="M76 32l6 8v22l-6-6z" fill="${k}"/><path d="M18 66l58-15v5L18 71z" fill="#b98350"/>`,
    kurabiye: `<ellipse cx="50" cy="72" rx="40" ry="10" fill="#fff"/><circle cx="37" cy="54" r="19" fill="${k}"/><circle cx="60" cy="50" r="21" fill="${r}"/><g fill="#3d2010"><circle cx="54" cy="42" r="3.500"/><circle cx="66" cy="46" r="3.500"/><circle cx="57" cy="57" r="3.500"/><circle cx="70" cy="58" r="3"/><circle cx="29" cy="52" r="3.500"/><circle cx="36" cy="64" r="3"/></g>`,
    tost: `<ellipse cx="50" cy="73" rx="42" ry="10" fill="#fff"/><path d="M16 62l34-26 34 26z" fill="${r}"/><path d="M16 62h68v7H16z" fill="#ffd35c"/><path d="M22 69q4 9 8 0M58 69q4 11 9 0" fill="#ffd35c"/><path d="M16 68h68v5H16z" fill="${k}"/><path d="M36 58l12-12M48 60l14-13" stroke="${k}" stroke-width="3"/>`,
    kase: `<ellipse cx="50" cy="77" rx="28" ry="5" fill="#00000022"/><path d="M14 44h72q-2 32-28 32H42Q16 76 14 44z" fill="#fff"/><path d="M18 58q18 8 64 0" stroke="#4f86b8" stroke-width="3.500" fill="none"/><ellipse cx="50" cy="44" rx="36" ry="10" fill="${k}"/><ellipse cx="50" cy="44" rx="32" ry="8" fill="${r}"/><path d="M38 42q6-4 12 0t12 0" stroke="#c23b22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 47l5 2M58 48l6-2" stroke="#4f8a3a" stroke-width="3" stroke-linecap="round"/>`,
    yuvarlak: `<ellipse cx="50" cy="60" rx="43" ry="22" fill="#fff"/><ellipse cx="50" cy="57" rx="36" ry="17" fill="#e2b06a"/><ellipse cx="50" cy="56" rx="31" ry="14" fill="${r}"/><g fill="#5f9a45"><circle cx="38" cy="53" r="3"/><circle cx="54" cy="49" r="2.500"/><circle cx="64" cy="57" r="3"/><circle cx="48" cy="62" r="2.500"/></g>`,
    tabak: `<ellipse cx="50" cy="60" rx="44" ry="23" fill="#fff"/><ellipse cx="50" cy="58" rx="34" ry="16" fill="#eef0f2"/><g fill="${r}"><rect x="26" y="45" width="30" height="9" rx="4.500" transform="rotate(-9 41 49)"/><rect x="29" y="55" width="32" height="9" rx="4.500" transform="rotate(-6 45 59)"/></g><circle cx="68" cy="52" r="7" fill="#d8402f"/><circle cx="68" cy="52" r="4" fill="#ef7a62"/><path d="M56 68q8-7 17-3" stroke="#5f9a45" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    balik: `<ellipse cx="50" cy="60" rx="45" ry="22" fill="#fff"/><path d="M14 58q20-20 50-6l16-10-3 17 5 13-19-7q-29 11-49-7z" fill="${r}"/><path d="M14 58q22 7 50 7-29 10-50-7z" fill="${a}"/><circle cx="25" cy="56" r="2.500" fill="#1b2430"/><path d="M40 50v12M48 49v14M56 50v12" stroke="${k}" stroke-width="2.500"/><path d="M66 74a9 9 0 0 1 17-4z" fill="#ffd94a"/>`,
  };
  return `<svg viewBox="0 0 100 90" aria-hidden="true">${D[c]}</svg>`;
}
function dukkanCiz(v) {
  const K = lkKon(v), r = K.r, a = renkKat(r, "#ffffff", 0.88), ad = v.ad, f = Math.min(19, 330 / Math.max(8, ad.length)), n = Math.round(v.itibar / 17), T = tohum(v.ad + yrYil());
  const kafa = Array.from({ length: Math.min(6, n) }, (_, i) => { const x = 52 + i * 26 + (i > 2 ? 62 : 0), t = TENLER[T.ara(0, 5)], s = SACLAR[T.ara(0, 5)]; return `<g transform="translate(${x} ${132 + (i % 2) * 3})"><path d="M-10 20q0-13 10-13t10 13z" fill="${T.sec(["#4f7a9a", "#b0563f", "#6b7f4c", "#7a5a86", "#d0a24a"])}"/><circle r="7" fill="${t}"/><path d="M-7.500-1a7.500 7.500 0 0 1 15 0q-7-4-15 0z" fill="${s}"/></g>`; }).join("");
  return `<svg viewBox="0 0 360 210" role="img" aria-label="${esc(ad)}"><rect width="360" height="210" fill="#a7d5ea"/><path d="M0 30h26V8h40v26h34V0h170v26h30V12h40v24h20v110H0z" fill="#8db5cb"/><rect y="180" width="360" height="30" fill="#b9b1a4"/><path d="M0 180h360" stroke="#e4ddd0" stroke-width="4"/><rect x="22" y="34" width="316" height="146" fill="${K.z}"/><rect x="22" y="34" width="316" height="8" fill="${renkKat(K.z, "#000000", 0.18)}"/>
    <rect x="34" y="50" width="292" height="32" rx="4" fill="${r}"/><text x="180" y="${66 + f * 0.36}" font-size="${f.toFixed(1)}" font-weight="800" text-anchor="middle" fill="${a}" font-family="Plus Jakarta Sans, Segoe UI, sans-serif">${esc(ad)}</text>
    <g><rect x="36" y="104" width="112" height="60" fill="#5b4433"/><rect x="40" y="108" width="104" height="52" fill="#f5d692"/><rect x="212" y="104" width="112" height="60" fill="#5b4433"/><rect x="216" y="108" width="104" height="52" fill="#f5d692"/><path d="M66 108v8M118 108v8M242 108v8M294 108v8" stroke="#5b4433" stroke-width="2"/><g fill="#fff6d8"><circle cx="66" cy="119" r="5"/><circle cx="118" cy="119" r="5"/><circle cx="242" cy="119" r="5"/><circle cx="294" cy="119" r="5"/></g></g><g clip-path="none">${kafa}</g><path d="M40 152h104v8H40zM216 152h104v8H216z" fill="#7d5a3c"/>
    <rect x="156" y="100" width="48" height="80" fill="#5b4433"/><rect x="161" y="105" width="38" height="70" fill="#cfe5ea"/><circle cx="194" cy="142" r="2.500" fill="#e8c25a"/><rect x="167" y="116" width="26" height="13" rx="2" fill="#fff"/><text x="180" y="126" font-size="8.500" font-weight="800" text-anchor="middle" fill="#1d7a45" font-family="Segoe UI, sans-serif">AÇIK</text>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${30 + i * 23.1} 84h23.200v14a11.600 9 0 0 1-23.200 0z" fill="${i % 2 ? "#fff" : r}"/>`).join("")}
    ${[56, 262].map((x) => `<g transform="translate(${x} 166)"><ellipse cx="22" cy="4" rx="21" ry="5" fill="#fff"/><path d="M22 8v25M12 34h20" stroke="#444" stroke-width="3.500"/><path d="M15 1v-7h9v7z" fill="${r}"/><path d="M-8 6v28M-8 18H4v16M52 6v28M52 18H40v16" stroke="#7a5638" stroke-width="4" fill="none"/></g>`).join("")}<g><rect x="336" y="156" width="20" height="25" rx="3" fill="#a5583a"/><path d="M346 157q-14-20-6-34 6 8 6 16 2-14 10-18 4 18-10 36z" fill="#4c8a4a"/></g></svg>`;
}
const lkYildiz = (p) => `<span class="lk-y" role="img" aria-label="5 üzerinden ${String(p).replace(".", ",")}"><i style="width:${(p / 5) * 100}%">★★★★★</i>★★★★★</span>`;

/* ================= Sayfalar ================= */
let lkSekme = "genel", lkGun = null;
const _yonetLk = isletmeYonet;
isletmeYonet = function (v) { if (!S.varlik.includes(v) || !lokMu(v)) return _yonetLk(v); return lokantaSayfasi(v); };
function lkAcilis(v) {
  const L = v.lok; if (!lkAcilis.ad || lkAcilis.v !== v) { lkAcilis.v = v; lkAcilis.ad = v.ad; }
  return { b: "Açılış", cls: "yr yr-lok", tabela: [v.tur === "kafe" ? "Kafeni kur" : "Restoranını kur", "Açılıştan önce son hazırlık", "tencere"], h: `<div class="lk-on">${dukkanCiz(v)}</div>
    <label class="lk-ad"><span>Tabelada ne yazsın?</span><input maxlength="26" value="${esc(v.ad)}" autocomplete="off"></label>
    <h3>Nasıl bir yer olsun?</h3><div class="hs-sec">${KONSEPT[v.tur].map((k) => `<button class="${L.kon === k.id ? "on" : ""}" aria-pressed="${L.kon === k.id}" data-a="${act(() => { L.kon = k.id; L.menu = Object.fromEntries([...new Set([...k.sev, ...Object.keys(YEMEK[v.tur])])].slice(0, 6).map((x) => [x, 1])); ses("tik"); kaydet(); sayfaCiz(true); })}"><i style="background:${k.r}"></i><span><b>${k.ad}</b><small>${k.d}</small></span></button>`).join("")}</div>
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { L.yeni = 0; lkSekme = "menu"; yap(() => ({ b: "Hayırlı olsun", m: `${v.ad} kapılarını açtı. İlk müşterin karşı dükkânın sahibiydi, hesabı ısrarla ödedi.`, t: "iyi" })); })}"><span class="st-m"><b>Kapıları aç</b></span></button></div>`,
    bagla: (el) => { const I = el.querySelector(".lk-ad input"); I.onchange = () => { v.ad = I.value.trim() || lkAcilis.ad; kaydet(); sayfaCiz(true); }; } };
}
function lokantaSayfasi(v) {
  const L = lokEs(v) && v.lok; if (L.yeni) return lkAcilis(v);
  const E = lokEtki(v), S1 = [["genel", "Genel"], ["menu", "Menü"], ["ekip", "Ekip"], ["yorum", "Yorumlar"]];
  const ust = `<div class="lk-ust"><div class="lk-on">${dukkanCiz(v)}</div><div class="lk-bil"><b>${esc(v.ad)}</b><div>${lkYildiz(L.puan)}<strong>${String(L.puan.toFixed(1)).replace(".", ",")}</strong><small>${L.yorum.length ? `${L.yorum.length} yorum` : "Henüz yorum yok"}</small></div><small>${lkKon(v).ad}, ${v.sube > 1 ? `${v.sube} şube` : esc(S.sehir)}</small></div></div>
    <div class="kf-sek lk-sek" role="group" aria-label="Bölümler">${S1.map(([k, a]) => `<button class="${lkSekme === k ? "on" : ""}" aria-pressed="${lkSekme === k}" data-a="${act(() => { lkSekme = k; ses("tik"); sayfaCiz(true); })}">${a}</button>`).join("")}</div>`;
  const h = { genel: lkGenel, menu: lkMenu, ekip: lkEkip, yorum: lkYorumlar }[lkSekme](v, L, E);
  return { b: v.ad, cls: "yr yr-lok", tabela: [v.tur === "kafe" ? "Kafen" : "Restoranın", "İşletme yönetimi", "tencere"], h: ust + h };
}
function lkGenel(v, L) {
  const t = document.createElement("template"); t.innerHTML = _yonetLk(v).h; for (const s of [".isl-bas"]) { const x = t.content.querySelector(s); if (x) x.remove(); }
  const k = document.createElement("div"); k.append(t.content); const key = "tz" + S.varlik.indexOf(v), acik = lkGun && lkGun.v === v;
  const kon = `<div class="hs-sec">${KONSEPT[v.tur].map((c) => { const f = fx(islFiyat(v) * 0.12), on = L.kon === c.id; return `<button class="${on ? "on" : ""}" aria-pressed="${on}"${!on && S.para < f ? ' aria-disabled="true"' : ""} data-a="${act(() => { if (on) return; sor({ b: "Konsepti değiştir", m: `${v.ad} artık ${c.ad.toLocaleLowerCase("tr")} olacak. Tabela, masa ve boya masrafı ${tl(f)}.`, s: [{ a: "Değiştir", ana: true, f: () => { para(-f); L.kon = c.id; v.itibar = kis(v.itibar - 3); return `${v.ad} üç günlüğüne kapandı ve ${c.ad.toLocaleLowerCase("tr")} olarak yeniden açıldı.`; } }, { a: "Vazgeç", direkt: true, f: () => {} }] }); })}"><i style="background:${c.r}"></i><span><b>${c.ad}</b><small>${on ? "Şu anki konseptin" : c.d}</small></span>${on ? "" : `<strong>${tl(f)}</strong>`}</button>`; }).join("")}</div>`;
  return `<button class="satir yr-b lk-tez" data-a="${act(() => { if (!acik) lkGunBasla(v, key); sayfaAc(() => tezgahSayfasi(v)); })}"${S.bu[key] && !acik ? ' aria-disabled="true"' : ""}><i>${yrIk("tencere")}</i><span class="st-m"><b>Bugün tezgâh sende</b><small>${S.bu[key] && !acik ? "Bu yıl tezgâha geçtin" : "Siparişleri doğru anla, bahşişi kap"}</small></span></button>${k.innerHTML}<h3>Konsept</h3>${kon}`;
}
function lkMenu(v, L) {
  const Y = lkYemek(v), M = lkModa(v), K = lkKon(v), H = lkMenuHesap(v), E = lokEtki(v), n = Object.keys(L.menu).length, cv = (f) => act(() => { f(); ses("tik"); kaydet(); sayfaCiz(true); });
  const et = (id) => [M.includes(id) ? '<em class="moda">Bu yıl moda</em>' : "", K.sev.includes(id) ? "<em>Konsepte uygun</em>" : ""].join("");
  const adil = lkAdil(v), et2 = Math.round((E.ciro * (1 + E.marj * 2) - 1) * 100);
  const sat = Object.keys(L.menu).filter((id) => Y[id]).map((id) => { const r = L.menu[id], d = Math.round(r * 10); return `<div class="lk-ye"><span>${yemekCiz(v.tur, id)}</span><div><b>${Y[id][0]}</b><small>Siparişlerin %${H.pay[id]}'${{ 1: "i", 2: "si", 3: "ü", 4: "ü", 5: "i", 6: "sı", 7: "si", 8: "i", 9: "u", 0: "ı" }[H.pay[id] % 10]}, maliyeti ${tl(fx(Y[id][2]))}</small><p>${et(id)}</p></div>
      <div class="lk-f"><button aria-label="${Y[id][0]} fiyatını düşür" data-a="${cv(() => { L.menu[id] = Math.max(6, d - 1) / 10; })}"${d <= 6 ? ' aria-disabled="true"' : ""}>−</button><b class="${r >= 1.4 ? "pah" : r <= 0.8 ? "ucuz" : ""}">${tl(lkFiyat(v, id, r))}</b><button aria-label="${Y[id][0]} fiyatını artır" data-a="${cv(() => { L.menu[id] = Math.min(18, d + 1) / 10; })}"${d >= 18 ? ' aria-disabled="true"' : ""}>+</button><button class="sil" data-a="${cv(() => { if (Object.keys(L.menu).length > 3) delete L.menu[id]; })}"${n <= 3 ? ' aria-disabled="true"' : ""}>Çıkar</button></div></div>`; }).join("");
  return `<div class="lk-durum"><div><span>Menünün kâra etkisi</span><b class="${et2 < 0 ? "kt" : ""}">${et2 >= 0 ? "+" : "−"}%${Math.abs(et2)}</b></div><div><span>Müşterinin gözünde fiyat</span><b class="${adil < -12 ? "kt" : ""}">${adil < -25 ? "Çok pahalı" : adil < -8 ? "Pahalı" : adil < 12 ? "Normal" : "Uygun"}</b></div></div>
    <h3>Menün, ${n} / ${lkMax(v)}</h3><div class="lk-menu">${sat}</div>
    <h3>Ekleyebileceklerin</h3><div class="gd-g lk-ek">${Object.keys(Y).filter((id) => !L.menu[id]).map((id) => `<button data-a="${cv(() => { if (Object.keys(L.menu).length < lkMax(v)) L.menu[id] = 1; })}"${n >= lkMax(v) ? ' aria-disabled="true"' : ""}><span>${yemekCiz(v.tur, id)}</span><b>${Y[id][0]}</b><small>${tl(lkFiyat(v, id, 1))}</small><p>${et(id)}</p></button>`).join("")}</div>`;
}
function lkAdaylar(v) {
  const r = tohum("aday" + yrYil() + v.ad), al = S.bu.lkAl || [];
  if (!lkAdaylar.c || lkAdaylar.k !== yrYil() + v.ad) { lkAdaylar.k = yrYil() + v.ad; lkAdaylar.c = Array.from({ length: 5 }, (_, i) => { const p = lkKisi(v, i % 2 ? "servis" : "mutfak", r.ara(28, i === 0 ? 92 : 80), r); p.maas = Math.round((p.maas * (0.92 + r() * 0.2)) / 500) * 500; p.no = i; return p; }); }
  return lkAdaylar.c.filter((p) => !al.includes(v.ad + p.no));
}
function lkEkip(v, L) {
  const yild = (y) => `<span class="lk-yet" aria-label="Ustalık ${y}"><i style="width:${y}%"></i></span>`, n = L.ekip.length, max = lkIdeal(v) + 2;
  const kart = (p, alt) => `<div class="lk-ki"><span class="lk-av">${avatar(p.gor, p.yas, p.cins, { bg: "#4a3a30" })}</span><div><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>${lkUnvan(v, p)}, ${p.yas} yaşında. ${LK_HUY[p.huy][0]}</small>${yild(p.yet)}</div>${alt}</div>`;
  const ek1 = L.ekip.map((p) => { const adil = p.maas / lkAdilMaas(v, p.yet), yz = p.moral >= 60 ? ["iy", "Mutlu"] : p.moral >= 35 ? ["", "Eh işte"] : ["kt", "Mutsuz"]; return kart(p, `<em class="${yz[0]}">${yz[1]}</em><button class="satir yr-b" data-a="${act(() => sor({ b: `${p.ad} ${p.soyad}`, m: `${lkUnvan(v, p)}, ayda ${tl(fx(p.maas))} alıyor. ${adil < 0.93 ? "Piyasanın altında kazandığını biliyor." : adil > 1.1 ? "Maaşından çok memnun." : "Maaşı piyasaya uygun."}`, s: [
      { a: "Zam yap", d: `Yeni maaşı ${tl(fx(Math.round(p.maas * 1.1 / 500) * 500))}`, f: () => { p.maas = Math.round(p.maas * 1.1 / 500) * 500; p.moral = kis(p.moral + 18); return `${ek(p.ad, "e")} zam yaptın. O akşam kapanışı şarkı söyleyerek yaptı.`; } },
      { a: "Kursa gönder", d: `${tl(fx(18000))}, ustalığı artar`, kapali: S.para < fx(18000) || p.kurs === S.yas || p.yet >= 95, f: () => { if (S.para < fx(18000) || p.kurs === S.yas || p.yet >= 95) return; para(-fx(18000)); p.kurs = S.yas; p.yet = kis(p.yet + rnd(6, 12), 0, 98); p.moral = kis(p.moral + 6); return `${p.ad} ${p.rol === "servis" ? "servis" : v.tur === "kafe" ? "kahve" : "mutfak"} kursundan sertifikayla döndü ve onu tezgâhın üstüne astı.`; } },
      { a: "İşten çıkar", d: `Tazminat ${tl(fx(p.maas * 3))}`, f: () => { para(-fx(p.maas * 3)); L.ekip = L.ekip.filter((x) => x !== p); lkSay(v); L.ekip.forEach((x) => { x.moral = kis(x.moral - 6); }); return `${p.ad} ile yollarını ayırdın. Mutfakta o gün kimse konuşmadı.`; } },
      { a: "Kapat", direkt: true, f: () => {} }] }))}"><span class="st-m"><b>Konuş</b></span></button>`); }).join("");
  const ad = lkAdaylar(v).map((p) => kart(p, `<strong>${tl(fx(p.maas))}</strong><button class="satir yr-b al" data-a="${act(() => yap(() => { if (L.ekip.length >= max) return; (S.bu.lkAl = S.bu.lkAl || []).push(v.ad + p.no); L.ekip.push({ ...p, yil: yrYil() }); lkSay(v); return `${p.ad} ${p.soyad} önlüğünü taktı. İlk günü ${sec(["bir bardak kırarak", "üç bahşişle", "müşterilerin adını ezberleyerek", "terlemiş ama gülerek"])} bitirdi.`; }))}"${n >= max ? ' aria-disabled="true"' : ""}><span class="st-m"><b>İşe al</b></span></button>`)).join("");
  return `<div class="as-olc"><div><span>Mutfak</span>${bar(lkDuzey(v, "mutfak"))}<b>${lkDuzey(v, "mutfak")}</b></div><div><span>Servis</span>${bar(lkDuzey(v, "servis"))}<b>${lkDuzey(v, "servis")}</b></div></div><p class="not">${n < lkIdeal(v) - 1 ? "Kadron eksik, müşteri bekliyor. " : ""}Bu dükkân için ${lkIdeal(v)} kişi idealdir${isletmeler()[0] === v && sahipBasinda() ? ", biri sensin" : ""}. En fazla ${max} kişi çalıştırabilirsin.</p>
    <h3>Ekibin</h3><div class="lk-e">${ek1 || '<p class="not">Dükkânda senden başka kimse yok.</p>'}</div><h3>İş başvuruları</h3><div class="lk-e">${ad || '<p class="not">Bu yılki başvurular bitti.</p>'}</div>`;
}
function lkYorumlar(v, L) {
  if (!L.yorum.length) return `<p class="not">İlk yorumlar yıl sonunda gelir. Müşteriler yemeğe, servise, fiyata ve dükkânın hâline bakar.</p>`;
  const say = [5, 4, 3, 2, 1].map((p) => L.yorum.filter((y) => y.p === p).length), m = Math.max(1, ...say);
  const cevap = (y) => act(() => sor({ b: `${y.ad} yazmış`, m: y.m, s: [
    { a: y.p >= 4 ? "Teşekkür et" : "Özür dile", f: () => { y.c = y.p >= 4 ? "Teşekkür ederiz, çayımız her zaman hazır." : "Haklısınız, düzelttik. Tekrar bekleriz."; v.itibar = kis(v.itibar + 1); return `${y.ad} cevabını beğendi.`; } },
    { a: "İkram için davet et", d: tl(fx(600)), f: () => { para(-fx(600)); y.c = "Bir sonraki tatlınız bizden."; v.itibar = kis(v.itibar + 2); if (y.p <= 3 && sans(0.6)) { y.p = Math.min(5, y.p + 2); return `${y.ad} geldi, yedi ve puanını değiştirdi.`; } return `${y.ad} iki arkadaşıyla geldi. İkram üç kişilik oldu.`; } },
    { a: "Esprili bir cevap yaz", f: () => { y.c = y.p >= 4 ? "Bu yorumu çerçeveletiyoruz." : "Haklısınız, aşçıyı bir hafta kendi yemeğini yemeye mahkûm ettik."; if (sans(0.55)) { v.itibar = kis(v.itibar + 4); return { m: "Cevabın ekran görüntüsü olup elden ele dolaştı. Herkes çok güldü.", t: "iyi" }; } v.itibar = kis(v.itibar - 3); return "Espri tutmadı. Altına \"Müşteriyle dalga geçiyorlar\" yazdılar."; } },
    { a: "Kapat", direkt: true, f: () => {} }] }));
  return `<div class="lk-oz"><div><b>${L.puan.toFixed(1).replace(".", ",")}</b>${lkYildiz(L.puan)}</div><dl>${say.map((n, i) => `<div><dt>${5 - i}</dt><dd><i style="width:${(n / m) * 100}%"></i></dd></div>`).join("")}</dl></div>
    <div class="lk-yo">${L.yorum.map((y) => `<article><header><span>${avatar(y.gor, y.yas, y.cins, { bg: "#d8cbbb" })}</span><div><b>${esc(y.ad)} ${esc(y.s)}.</b><small>${lkYildiz(y.p)} ${y.yil}</small></div></header><p>${esc(y.m)}</p>${y.c ? `<blockquote><b>Senin cevabın</b>${esc(y.c)}</blockquote>` : `<button data-a="${cevap(y)}">Cevap yaz</button>`}</article>`).join("")}</div>`;
}

/* ================= Tezgâhta bir gün ================= */
function lkGunBasla(v, key) {
  S.bu[key] = 1; const Y = lkYemek(v), L = Object.keys(v.lok.menu).filter((x) => Y[x]), H = Object.keys(Y), M = [];
  let havuz = karis(L); for (let i = 0; i < 5; i++) { if (!havuz.length) havuz = karis(L); const d = havuz.pop(), cins = sec(["E", "K"]); M.push({ d, sik: karis([d, ...karis(H.filter((x) => x !== d)).slice(0, 2)]), cins, yas: rnd(18, 72), gor: gorunusUret(cins), ad: adSec(cins) }); }
  lkGun = { v, M, i: 0, dogru: 0, sec: null, bah: 0 }; kaydet();
}
function tezgahSayfasi(v) {
  const G = lkGun; if (!G || G.v !== v) return lokantaSayfasi(v); const m = G.M[G.i], Y = lkYemek(v), c = G.sec, ok = c != null && m.sik[c] === m.d;
  return { b: "Tezgâh", cls: "yr yr-lok", tabela: ["Tezgâh sende", `${G.i + 1}. müşteri, bahşiş ${tl(G.bah)}`, "tencere"], h: `<div class="lk-mus"><span>${avatar(m.gor, m.yas, m.cins, { bg: false, mutluluk: c == null ? 55 : ok ? 95 : 15 })}</span><p>${c == null ? esc(Y[m.d][6]) : ok ? "Tam istediğim buydu, elinize sağlık." : `Ben ${esc(Y[m.d][0].toLocaleLowerCase("tr"))} istemiştim.`}</p></div><div class="lk-tab"></div>
    <div class="lk-sip">${m.sik.map((id, i) => `<button class="${c == null ? "" : id === m.d ? "ok" : c === i ? "yok" : "s"}"${c != null ? ' aria-disabled="true"' : ""} data-a="${act(() => { if (G.sec != null) return; G.sec = i; const d = m.sik[i] === m.d; if (d) { G.dogru++; G.bah += fx(rnd(4, 14) * 10); } ses(d ? "iyi" : "kotu"); sayfaCiz(true); })}"><span>${yemekCiz(v.tur, id)}</span><b>${Y[id][0]}</b></button>`).join("")}</div>
    ${c != null ? `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (G.i < 4) { G.i++; G.sec = null; ses("tik"); sayfaCiz(); return; } lkGun = null; if (yigin.length > 1) yigin.pop(); yap(() => { para(G.bah); v.itibar = kis(v.itibar + G.dogru - 2); st("mutluluk", G.dogru >= 4 ? 5 : G.dogru >= 2 ? 1 : -3); v.lok.ekip.forEach((p) => { p.moral = kis(p.moral + 4); }); return { b: "Kepenk indi", m: `Beş müşterinin ${G.dogru} tanesine istediğini verdin${G.bah ? ` ve ${tl(G.bah)} bahşiş topladın` : ""}. ${G.dogru >= 4 ? "Ekibin seni alkışladı." : G.dogru >= 2 ? "Ayakların şişti ama keyfin yerinde." : "Ekibin yarın dinlenmeni önerdi."}`, t: G.dogru >= 3 ? "iyi" : "olay" }; }); })}"><span class="st-m"><b>${G.i < 4 ? "Sıradaki müşteri" : "Kepengi indir"}</b></span></button></div>` : ""}` };
}
ONCE_KANCA.push(() => { lkGun = null; });
KUR_KANCA.push(() => { lkGun = null; lkSekme = "genel"; });

/* ================= Olaylar ================= */
const lkL = () => S.varlik.filter((v) => lokMu(v) && v.lok && !v.lok.yeni), lkVar = (s) => !s.hapis && lkL().length > 0;
const lkSecO = () => { const v = sec(lkL()); lokEs(v); S.bu.lkI = S.varlik.indexOf(v); return v; }, lkAl = () => (lokMu(S.varlik[S.bu.lkI]) ? S.varlik[S.bu.lkI] : lkL()[0]);
const lkUsta = (v) => v.lok.ekip.filter((p) => p.rol === "mutfak").sort((a, b) => b.yet - a.yet)[0];
OLAYLAR.push(
  { id: "lk-gurme", w: 2, k: lkVar, b: "Köşedeki müşteri", m: () => `${ek(lkSecO().ad, "in")} köşe masasındaki kişi her lokmadan sonra deftere bir şey yazıyor. Bu ünlü bir yemek yazarı.`, s: [
    { a: "Mutfağa güven", f: () => { const v = lkAl(); if (sans(lkDuzey(v, "mutfak") / 95)) { v.itibar = kis(v.itibar + 14); v.lok.puan = kis(v.lok.puan + 0.3, 1, 5); return { m: "Pazar günü yazısı çıktı: \"Bu şehirde bir masa seçecek olsam burayı seçerim.\"", t: "iyi" }; } v.itibar = kis(v.itibar - 9); return { m: "Yazısının başlığı: \"Peçeteler güzeldi.\"", t: "kotu" }; } },
    { a: "Masaya kendin servis yap", f: () => { const v = lkAl(); v.itibar = kis(v.itibar + 5); return "Hikâyeni sordu, dükkânı nasıl açtığını anlattın. Yazıda yemekten çok sen vardın."; } },
    { a: "Hesabı alma", f: () => { const v = lkAl(); if (sans(0.5)) { v.itibar = kis(v.itibar - 6); return "\"Beni satın almaya çalıştılar\" diye yazdı."; } v.itibar = kis(v.itibar + 3); return "Parayı masaya bıraktı ama kapıda gülümsedi."; } },
  ] },
  { id: "lk-sef", w: 2, k: (s) => lkVar(s) && lkL().some((v) => (lkUsta(v) || { yet: 0 }).yet >= 60), b: "Rakip kapıda", m: () => { const v = sec(lkL().filter((x) => (lkUsta(x) || { yet: 0 }).yet >= 60)); S.bu.lkI = S.varlik.indexOf(v); const p = lkUsta(v); return `Karşı caddedeki rakip, ${v.ad} mutfağının yıldızı ${ek(p.ad, "e")} çok daha yüksek maaş teklif etmiş.`; }, s: [
    { a: "Maaşını yükselt", f: () => { const v = lkAl(), p = lkUsta(v); if (!p) return "Ama o çoktan gitmişti."; p.maas = Math.round(p.maas * 1.3 / 500) * 500; p.moral = kis(p.moral + 20); return `${p.ad} kalmaya karar verdi ve o akşam menüye yeni bir sos ekledi.`; } },
    { a: "Birlikte geçen yılları hatırlat", f: () => { const v = lkAl(), p = lkUsta(v); if (!p) return "Ama o çoktan gitmişti."; if (sans(p.moral / 110)) { p.moral = kis(p.moral + 5); return `${p.ad} gözlerini sildi: "Burası benim de dükkânım."`; } v.lok.ekip = v.lok.ekip.filter((x) => x !== p); lkSay(v); return { m: `${p.ad} sarıldı, özür diledi ve gitti.`, t: "kotu" }; } },
    { a: "Yolun açık olsun", f: () => { const v = lkAl(), p = lkUsta(v); if (!p) return "Ama o çoktan gitmişti."; v.lok.ekip = v.lok.ekip.filter((x) => x !== p); lkSay(v); S.karma += 2; return `${p.ad} giderken tarif defterini sana bıraktı.`; } },
  ] },
  { id: "lk-teklif", w: 1.6, k: lkVar, b: "Yüzük tatlının içinde", m: () => `Genç bir müşteri ${lkSecO().ad} mutfağına yüzük kutusuyla geldi: "Bu akşam evlenme teklif edeceğim, yardım eder misiniz?"`, s: [
    { a: "Bütün ekip seferber olsun", f: () => { const v = lkAl(); v.itibar = kis(v.itibar + 7); st("mutluluk", 5); v.lok.ekip.forEach((p) => { p.moral = kis(p.moral + 8); }); return { m: "Işıkları kıstınız, garsonlar mum yaktı. Cevap \"Evet\" oldu ve bütün dükkân alkışladı.", t: "iyi" }; } },
    { a: "Yüzüğü tatlının içine koy", f: () => { const v = lkAl(); if (sans(0.3)) { para(-fx(12000)); v.itibar = kis(v.itibar - 2); return "Yüzük yanlış masaya gitti ve bir amca az kalsın yutuyordu. Diş masrafını sen ödedin."; } v.itibar = kis(v.itibar + 5); return "Kaşık yüzüğe değince çıkan sesi herkes duydu."; } },
    { a: "Biz yalnızca yemek yaparız", f: () => { st("mutluluk", -1); return "Genç kutuyu cebine koyup hesabı ödedi."; } },
  ] },
  { id: "lk-dolap", w: 1.6, k: lkVar, b: "Elektrik kesildi", m: () => `${lkSecO().ad} mutfağında soğutucu altı saattir çalışmıyor. İçerisi malzeme dolu.`, s: [
    { a: () => `Hepsini çöpe at (${tl(fx(35000))})`, f: () => { para(-fx(35000)); const v = lkAl(); v.itibar = kis(v.itibar + 1); return "İçin yandı ama kimse zehirlenmedi. Ustan \"Doğrusunu yaptın\" dedi."; } },
    { a: "Mahalleye bedava sofra kur", f: () => { para(-fx(35000)); const v = lkAl(); v.itibar = kis(v.itibar + 9); S.karma += 4; return { m: "Mum ışığında kaldırıma masa dizdiniz. Bütün sokak geldi.", t: "iyi" }; } },
    { a: "Kokusu yok, kullan", f: () => { const v = lkAl(); S.karma -= 4; if (sans(0.55)) { para(-fx(90000)); v.itibar = kis(v.itibar - 18); return { m: "Altı müşteri hastanelik oldu. Ceza kesildi, adın haberlere çıktı.", t: "kotu" }; } return "Kimse bir şey anlamadı. Sen bütün gece uyuyamadın."; } },
  ] },
  { id: "lk-sac", w: 1.6, k: lkVar, b: "Tabakta saç teli", m: () => `${ek(lkSecO().ad, "in")} ortasında bir müşteri ayağa kalktı ve elindeki saç telini herkese gösterdi.`, s: [
    { a: "Özür dile, hesabı sil", f: () => { const v = lkAl(); para(-fx(1500)); v.itibar = kis(v.itibar - 1); return "Müşteri sakinleşti. Çıkarken garsona bahşiş bile bıraktı."; } },
    { a: "\"Saç sarı, ekipte sarışın yok\"", f: () => { const v = lkAl(); if (sans(0.45)) { v.itibar = kis(v.itibar + 3); return "Salon güldü. Müşteri kendi saçına baktı ve sessizce oturdu."; } v.itibar = kis(v.itibar - 9); return "Tartışmanın videosu akşama her yerdeydi."; } },
    { a: "Bütün ekibe bone dağıt", f: () => { const v = lkAl(); para(-fx(4000)); v.kalite = kis(v.kalite + 6); return "Ertesi gün herkes bonesiyle poz verdi. Denetimden tam not aldınız."; } },
  ] },
);
