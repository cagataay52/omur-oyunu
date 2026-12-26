"use strict";
/* Miras: anne ve baba öldükten sonra tereke (ev, tarla, nakit, borç, yadigâr) kardeşlerle paylaşılır.
   Durum: S.miras = { yil, ad, L: [{ k, ad, sehir, tur, deger, kime }], nakit, borc, kar: { pid: huy }, oran, sabir, arab, vas, not, red: [] }
   kime: "sat" | "ben" | kardeşin kimliği. Tutarlar 2026 parasıyladır. */

const MR_HUY = {
  acele: ["Hemen satmak istiyor", "Satalım, herkes parasını alsın, bitsin."],
  duygusal: ["Evi satmaya kıyamıyor", "O ev satılmaz. Orada büyüdük biz."],
  acgozlu: ["Daha fazlasını istiyor", "Anneme babama en çok ben baktım."],
  uyumlu: ["Kavga istemiyor", "Siz nasıl uygun görürseniz."],
};
const MR_YADIGAR = ["Babanın köstekli saati", "Annenin dikiş makinesi", "Aile fotoğraf albümü", "Dedenin bağlaması", "Annenin bakır cezvesi", "Babanın daktilosu"];
const MR_ORAN = [["Bana fazla", 0.15], ["Eşit", 0], ["Onlara fazla", -0.15]];
const mrSay = (L) => L.map((k) => k.ad).join(", ").replace(/, ([^,]*)$/, " ve $1");
const mrKardes = () => canli("kardes").slice(0, 6);
const mrTam = (n) => fx(Math.round(n));

function mirasAc(p) {
  const T = Math.max(0, S.aileServet || 0), sn = S.sinif || "orta", L = []; S.aileServet = 0;
  let nakit = T, evVar = sans({ dar: 0.35, orta: 0.7, varlikli: 1 }[sn] || 0.6), tarla = sans(0.3), ev = 0;
  if (evVar) { if (T > 4e6) { ev = Math.round(T * 0.45); nakit -= ev; } else ev = rnd(sn === "dar" ? 11 : 20, sn === "dar" ? 19 : 36) * 1e5; L.push({ k: "ev", tur: ev > 9e6 ? "villa" : ev > 3e6 ? "3+1" : "2+1", ad: "Baba evi", sehir: S.gurbet ? SEHIRLER[0].ad : S.sehir, deger: ev, kime: "sat" }); }
  if (tarla) { const d = rnd(4, 22), il = sec(SEHIRLER).ad; L.push({ k: "tarla", ad: `${d} dönüm tarla`, sehir: il, deger: d * rnd(45, 85) * 1000, kime: "sat" }); }
  let borc = sans({ dar: 0.45, orta: 0.3, varlikli: 0.15 }[sn] || 0.3) ? rnd(8, sn === "varlikli" ? 160 : 75) * 1e4 : 0;
  if (sans(0.12)) borc += rnd(60, 200) * 1e4;
  if (S.yas >= 20 && !S.hapis && sans(0.04)) { const g = sec(["E", "K"]), k = kisiEkle({ tip: "kardes", cins: g, yas: Math.max(18, S.yas + rnd(-8, 8)), yakinlik: 22 }); kayit(`Cenazede kimsenin tanımadığı biri en arkada duruyordu: ${k.ad}. "Ben de onun ${g === "E" ? "oğluyum" : "kızıyım"}" dedi. Kayıtlar doğruluyor; yeni bir kardeşin var.`); }
  const K = mrKardes(), net = nakit + L.reduce((t, x) => t + x.deger, 0) - borc;
  if (!L.length && nakit < 15000 && !borc) return kayit(`Anne babandan geriye ${sec(MR_YADIGAR).toLocaleLowerCase("tr")} ve bir kutu fotoğraf kaldı.`);
  if (S.yas < 18 || S.hapis) { const pay = net > 0 ? mrTam(net / (K.length + 1)) : 0; if (pay) para(pay); return kayit(pay ? `Anne babandan kalanlar satıldı. ${S.yas < 18 ? "Vasin" : "Avukatın"} payına düşen ${tl(pay)} mirası hesabına yatırdı.` : "Anne babandan kalan borç malından fazlaydı; mirası senin adına reddettiler.", pay ? "para" : "olay"); }
  L.push({ k: "yadigar", ad: sec(MR_YADIGAR), deger: 0, kime: "ben" });
  const kar = {}; for (const k of K) kar[k.id] = k.yas < 18 ? "uyumlu" : k.yakinlik >= 68 && sans(0.5) ? "uyumlu" : sec(["acele", "duygusal", "acgozlu", "acele", "duygusal", "uyumlu"]);
  const anneB = S.kisiler.filter((x) => ["anne", "baba"].includes(x.tip)), bag = anneB.reduce((t, x) => t + x.yakinlik, 0) / (anneB.length || 1);
  const vas = K.length && L.some((x) => x.k === "ev") && sans(0.18) ? (sans(bag / 130) ? "ben" : sec(K).id) : null;
  S.miras = { yil: S.yas, ad: p.ad, L, nakit, borc, kar, oran: 1, sabir: 3, arab: 0, vas, red: [], not: vas ? (vas === "ben" ? "Noterden bir zarf çıktı: baba evi vasiyetle sana bırakılmış." : `Noterden bir zarf çıktı: baba evi vasiyetle ${ek(kisi(vas).ad, "e")} bırakılmış.`) : K.length ? "Cenazenin kırkıncı gününde hepiniz mutfak masasının etrafında toplandınız." : "Tek mirasçı sensin. Anahtarlar masanın üstünde duruyor." };
  dlgEkle({ b: "Miras", m: `Anne babandan ${[...L.filter((x) => x.deger).map((x) => x.ad.toLocaleLowerCase("tr")), nakit >= 15000 ? tl(mrTam(nakit)) + " para" : "", borc ? tl(mrTam(borc)) + " borç" : ""].filter(Boolean).join(", ")} kaldı.${K.length ? ` ${K.length + 1} kardeş paylaşacaksınız.` : ""} ${net < 0 ? "Borç maldan fazla; bu yıl içinde reddedebilirsin." : ""}`, s: [
    { a: "Miras dosyasını aç", ana: true, direkt: true, f: () => sayfaAc(mirasSayfasi, true) }, { a: "Şimdi konuşmak istemiyorum", d: "Varlıklar sayfasından dönebilirsin", direkt: true, f: () => {} }] });
}

/* plandaki paylaşım: herkesin nakit farkı (+ alır, - öder) */
function mirasHesap() {
  const M = S.miras, K = mrKardes(), n = K.length + 1; let top = M.nakit - M.borc; const mal = { ben: 0 }; K.forEach((k) => (mal[k.id] = 0));
  for (const x of M.L) {
    if (!x.deger) continue; if (x.kime !== "sat" && x.kime !== "ben" && !K.some((k) => k.id === x.kime)) x.kime = "sat";
    if (x.k === "ev" && M.vas && x.kime === M.vas) continue; // vasiyetle bırakılan ev paya katılmaz
    top += x.kime === "sat" ? x.deger * 0.94 : x.deger; if (x.kime !== "sat") mal[x.kime] += x.deger;
  }
  const o = K.length ? MR_ORAN[M.oran][1] : 0, pay = top / n, benP = top > 0 ? pay * (1 + o) : pay, digP = K.length ? (top - benP) / K.length : 0;
  return { top, ben: benP, fark: benP - mal.ben, dig: digP, kf: (k) => digP - mal[k.id] };
}
function mirasIhtimal(k) {
  const M = S.miras, h = M.kar[k.id] || "uyumlu", ev = M.L.find((x) => x.k === "ev"), y = M.L.find((x) => x.k === "yadigar"), o = MR_ORAN[M.oran][1]; if (k.yas < 18) return 1;
  let p = 0.5 + (k.yakinlik - 50) / 120 - (o > 0 ? 0.35 : 0) + (o < 0 ? 0.25 : 0) + (M.arab ? 0.2 : 0) + (y && y.kime === k.id ? (h === "duygusal" ? 0.25 : 0.1) : 0);
  if (h === "uyumlu") p += 0.25;
  if (h === "acgozlu") p += -0.2 + (o < 0 ? 0.2 : 0) + (ev && ev.kime === k.id ? 0.3 : 0);
  if (ev && h === "acele") p += ev.kime === "sat" ? 0.2 : ev.kime === k.id ? 0.1 : -0.15;
  if (ev && h === "duygusal") p += ev.kime === "sat" ? -0.35 : 0.2;
  if (ev && M.vas) p += M.vas === k.id ? (ev.kime === k.id ? 0.3 : -0.5) : ev.kime === M.vas ? -0.15 : 0.1;
  const f = mirasHesap().kf(k); if (f < -2.5e6) p -= 0.25; // ödeyeceği para çok
  return kis(p, 0.02, 0.97);
}
/* aile evinde yaşıyordun ve ev başkasına gitti */
function mrEvden(M) {
  if (!S.evde || S.yas < 18 || S.hapis || !M.L.some((x) => x.k === "ev")) return "";
  S.evde = false; return " Baba evini boşaltıp kendine başka bir yer tuttun.";
}
function mirasBitir(H, bas, t) {
  const M = S.miras, L = M.L.filter((x) => x.kime === "ben"), m = [bas]; S.miras = null;
  if (Math.round(H.fark)) para(mrTam(H.fark));
  for (const x of L) {
    if (x.k === "ev") { const v = { tip: "ev", tur: x.tur, ad: "Baba evi", deger: x.deger, sehir: x.sehir, yil: yrYil(), miras: 1 }, ilk = !evSahibi(); S.varlik.push(v); vidAl(v); if (ilk) S.evde = false; else { v.kir = "bos"; kiraSor(v); } m.push("Baba evinin tapusu artık sende."); }
    if (x.k === "tarla") { S.varlik.push({ tip: "tarla", ad: x.ad[0].toLocaleUpperCase("tr") + x.ad.slice(1), deger: x.deger, sehir: x.sehir, yil: yrYil(), miras: 1, mod: "ortak" }); m.push(`${ek(x.sehir, "de")}ki tarla sana kaldı.`); }
    if (x.k === "yadigar") { S.bayrak.yadigar = x.ad; st("mutluluk", 4); m.push(`${x.ad} sende kaldı.`); }
  }
  if (Math.round(H.fark)) m.push(H.fark > 0 ? `Payına ${tl(mrTam(H.fark))} nakit düştü.` : L.some((x) => x.deger) ? `Diğer paylar için ${tl(mrTam(-H.fark))} ödedin.` : `Borçtan payına düşen ${tl(mrTam(-H.fark))} tutarı ödedin.`);
  if (!L.some((x) => x.k === "ev")) m.push(mrEvden(M).trim());
  const s = m.filter(Boolean).join(" "); kayit(s, t || "para"); return { b: "Miras paylaşıldı", m: s };
}
function mirasMahkeme(zorla) {
  const M = S.miras, K = mrKardes(), n = K.length + 1; if (!zorla) para(-fx(60000));
  M.L.forEach((x) => { x.kime = x.k === "yadigar" ? (sans(1 / n) ? "ben" : "sat") : "sat"; });
  const top = M.nakit - M.borc + M.L.reduce((t, x) => t + x.deger * 0.78, 0);
  K.forEach((k) => yakin(k, -20)); st("mutluluk", -6);
  return mirasBitir({ fark: top / n }, `${zorla ? "Kardeşin ortaklığın giderilmesi davası açtı." : "Ortaklığın giderilmesi davası açtın."} Dava iki yıl sürdü; mallar icrada değerinin altına satıldı ve para eşit bölündü.`, "olay");
}
const mrBitti = (r) => { sayfaKapat(); dlgEkle(r, true); kaydet(); ciz(); };
function mirasTeklif() {
  const M = S.miras, K = mrKardes(), H = mirasHesap(), red = K.filter((k) => !sans(mirasIhtimal(k)));
  if (!red.length) { K.forEach((k) => yakin(k, MR_ORAN[M.oran][1] < 0 ? 14 : MR_ORAN[M.oran][1] > 0 ? -4 : 5)); st("mutluluk", 4); return mrBitti(mirasBitir(H, K.length ? "Herkes noterde imzaladı ve sonra birlikte çay içtiniz." : "Mirası kabul ettin.", "iyi")); }
  M.sabir--; M.red = red.map((k) => k.id); red.forEach((k) => yakin(k, -4));
  const k = red[0]; M.not = `${red.length > 1 ? mrSay(red) + " teklifini kabul etmedi." : `${k.ad} teklifini kabul etmedi.`} ${k.ad}: "${MR_HUY[M.kar[k.id] || "uyumlu"][1]}"`;
}
function mirasSayfasi() {
  const M = S.miras; if (!M) return varlikSayfasi();
  const K = mrKardes(), H = mirasHesap(), net = H.top, b = (f) => act(() => { f(); kaydet(); ciz(); if (S.miras && yigin.length) sayfaYenile(); }), sec1 = (f) => act(() => { f(); ses("tik"); sayfaCiz(true); });
  const resim = (x) => x.k === "ev" ? evCiz(x.tur, tohum("baba" + S.dogum + S.soyad)) : x.k === "tarla" ? tarlaCiz() : yadigarCiz(x.ad), yetmez = H.fark < 0 && S.para < mrTam(-H.fark) && M.L.some((x) => x.deger && x.kime === "ben");
  const his = (p) => (p >= 0.68 ? ["iy", "Sıcak bakıyor"] : p >= 0.4 ? ["", "Kararsız"] : ["kt", "Karşı çıkıyor"]);
  const h = `<div class="mr-kagit"><small>Veraset ve intikal dosyası</small><b>${esc(S.soyad)} ailesi terekesi</b><dl>${M.L.filter((x) => x.deger).map((x) => `<div><dt>${esc(x.ad)}, ${esc(x.sehir)}</dt><dd>${tl(mrTam(x.deger))}</dd></div>`).join("")}${M.nakit >= 1000 ? `<div><dt>Bankadaki para</dt><dd>${tl(mrTam(M.nakit))}</dd></div>` : ""}${M.borc ? `<div class="kt"><dt>Borçlar</dt><dd>−${tl(mrTam(M.borc))}</dd></div>` : ""}</dl></div>
    <p class="mr-not" aria-live="polite">${esc(M.not)}</p>
    ${K.length ? `<h3>Kardeşlerin</h3><div class="mr-k">${K.map((k) => { const p = mirasIhtimal(k), [c, a] = his(p); return `<div><span>${kisiAvatar(k)}</span><div><b>${esc(k.ad)}</b><small>${k.yas < 18 ? "Reşit değil, vasisi eşit payı kabul eder" : MR_HUY[M.kar[k.id] || "uyumlu"][0]}</small></div><em class="${c}">${a}</em></div>`; }).join("")}</div>` : ""}
    <h3>${K.length ? "Kim neyi alsın?" : "Ne yapacaksın?"}</h3><div class="mr-l">${M.L.map((x) => `<div class="mr-m"><span class="mr-r">${resim(x)}</span><div><b>${esc(x.ad)}</b><small>${x.deger ? `${tl(mrTam(x.deger))}${x.k === "ev" && M.vas ? `, vasiyetle ${M.vas === "ben" ? "sana" : ek(kisi(M.vas).ad, "e")} bırakıldı` : ""}` : "Para etmez ama herkes istiyor"}</small></div><div class="mr-s" role="group" aria-label="${esc(x.ad)}">${[...(x.deger ? [["sat", K.length ? "Sat, bölüş" : "Sat"]] : []), ["ben", K.length ? "Ben alayım" : "Bende kalsın"], ...K.filter((k) => k.yas >= 18).map((k) => [k.id, k.ad])].map(([v, a]) => `<button class="${x.kime === v ? "on" : ""}" aria-pressed="${x.kime === v}" data-a="${sec1(() => { x.kime = v; })}">${esc(a)}</button>`).join("")}</div></div>`).join("")}</div>
    ${K.length && net > 0 ? `<h3>Paylar</h3><div class="kf-sek" role="group" aria-label="Paylar">${MR_ORAN.map(([a], i) => `<button class="${M.oran === i ? "on" : ""}" aria-pressed="${M.oran === i}" data-a="${sec1(() => { M.oran = i; })}">${a}</button>`).join("")}</div>` : ""}
    <div class="mr-ozet"><span>${H.fark >= 0 ? "Eline geçecek nakit" : M.L.some((x) => x.deger && x.kime === "ben") ? "Üste ödeyeceğin" : "Borçtan payın"}</span><b class="${H.fark < 0 ? "kt" : ""}">${tl(mrTam(Math.abs(H.fark)))}</b>${yetmez ? "<small>Bu kadar nakdin yok. Bir malı satmayı ya da kardeşine bırakmayı dene.</small>" : ""}</div>
    ${M.sabir > 0 || !K.length ? `<div class="yr-karar mr-t"><button class="satir yr-b yr-ana" data-a="${b(mirasTeklif)}"${yetmez ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${K.length ? "Bu paylaşımı teklif et" : "Mirası kabul et"}</b><small>${K.length ? `${M.sabir} teklif hakkın kaldı` : "Tapu ve hesaplar üzerine geçer"}</small></span></button></div>` : '<p class="mr-not">Artık kimse masaya oturmuyor. Arabulucu tut ya da işi mahkemeye bırak.</p>'}
    <h3>Diğer yollar</h3><div class="dv-l">${K.length ? `<button class="satir yr-b" data-a="${b(() => { para(-fx(25000)); M.arab = 1; M.sabir = Math.max(M.sabir, 2); M.not = "Arabulucu herkese sırayla söz verdi. İlk kez kimse kimsenin sözünü kesmedi."; })}"${M.arab || S.para < fx(25000) ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Arabulucu tut</b><small>${M.arab ? "Arabulucu masada" : S.para < fx(25000) ? "Paran yetmiyor" : "Herkes daha ılımlı olur"}</small></span><strong>${tl(fx(25000))}</strong></button>
      <button class="satir yr-b" data-a="${b(() => { K.forEach((k) => yakin(k, 25)); S.karma += 6; st("mutluluk", 3); S.miras = null; const e = mrEvden(M); mrBitti({ b: "Payından vazgeçtin", m: `Noterde payını ${mrSay(K)} için devrettin. Çıkışta uzun uzun sarıldınız.${e}` }); kayit("Miras payını kardeşlerine bıraktın.", "iyi"); })}"><span class="st-m"><b>Payını kardeşlerine bırak</b><small>Hiçbir şey almazsın, aranız düzelir</small></span></button>
      <button class="satir yr-b" data-a="${b(() => mrBitti(mirasMahkeme()))}"${S.para < fx(60000) ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Mahkemeye git</b><small>${S.para < fx(60000) ? "Avukat için paran yetmiyor" : "Mallar ucuza satılır, kardeşlerin küser"}</small></span><strong>${tl(fx(60000))}</strong></button>` : ""}
      <button class="satir yr-b" data-a="${b(() => { S.miras = null; const m = "Sulh hukuk mahkemesinde mirası reddettin. Ne mal aldın ne de borç." + mrEvden(M); kayit(m); mrBitti({ b: "Mirası reddettin", m }); })}"${S.yas > M.yil ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Mirası reddet</b><small>${S.yas > M.yil ? "Üç aylık süre geçti" : net < 0 ? "Borç maldan fazla, reddetmek mantıklı" : "Mal da borç da sana geçmez"}</small></span></button></div>`;
  return { b: "Miras", cls: "yr yr-miras", tabela: ["Miras dosyası", K.length ? `${K.length + 1} mirasçı` : "Tek mirasçı", "liste"], h };
}
YIL_KANCA.push(() => {
  const M = S.miras; if (!M) return; const K = mrKardes(), g = S.yas - M.yil; if (g < 1) return;
  if (S.hapis || g >= 3 || (!K.length && g >= 2)) { if (K.length) { const r = mirasMahkeme(true); dlgEkle(r); } else { M.L.forEach((x) => { if (x.deger) x.kime = "sat"; }); mirasBitir(mirasHesap(), "Bekleyen miras işlemleri devlet eliyle tamamlandı ve mallar satıldı."); } return; }
  K.forEach((k) => yakin(k, -5)); if (K.length) { M.sabir = Math.max(M.sabir, 1); kayit("Miras hâlâ paylaşılmadı. Bayramda aynı sofraya oturmadınız.", "kotu"); }
});

/* ---------- çizimler ---------- */
const tarlaCiz = () => `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="84" fill="#a9d8ee"/><circle cx="96" cy="17" r="9" fill="#ffe08a"/><path d="M0 40q30-16 62-4t58-6v54H0z" fill="#7fae5a"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-14 + i * 22} 84L${44 + i * 6} 42" stroke="${i % 2 ? "#c79b4a" : "#a97c35"}" stroke-width="7"/>`).join("")}<rect x="16" y="30" width="15" height="11" fill="#e9dcc3"/><path d="M13 31l10-9 11 9z" fill="#a94a34"/></svg>`;
function yadigarCiz(ad) {
  const s = /saat/.test(ad) ? '<path d="M60 14q-18-6-28 6" stroke="#b98a34" stroke-width="3" fill="none" stroke-dasharray="3 2"/><circle cx="60" cy="46" r="23" fill="#d9a942"/><circle cx="60" cy="46" r="18" fill="#fbf5e4"/><path d="M60 34v12l8 6" stroke="#3a2c1a" stroke-width="2.6" fill="none"/><rect x="56" y="17" width="8" height="7" rx="2" fill="#b98a34"/>'
    : /dikiş/.test(ad) ? '<path d="M28 62h66v7H28z" fill="#8a5a34"/><path d="M36 60V34h42V26h12v34h-8V44H48v16z" fill="#22262c"/><circle cx="92" cy="38" r="8" fill="#c9a44a"/><path d="M41 44v18" stroke="#c9ccd2" stroke-width="2"/><path d="M52 39h20" stroke="#d9a942" stroke-width="2"/>'
    : /albüm/.test(ad) ? '<rect x="30" y="18" width="60" height="50" rx="4" fill="#7a2f3a"/><rect x="37" y="25" width="46" height="36" fill="#f3e9d5"/><circle cx="52" cy="40" r="6" fill="#b98a64"/><circle cx="67" cy="40" r="6" fill="#8d6a4c"/><path d="M43 58q9-14 18 0q8-14 17 0z" fill="#5b6f84"/>'
    : /bağlama/.test(ad) ? '<ellipse cx="42" cy="55" rx="20" ry="15" transform="rotate(-30 42 55)" fill="#a8662e"/><path d="M50 47L96 15" stroke="#6b3d1c" stroke-width="5"/><path d="M40 56L97 14" stroke="#f1e2c0" stroke-width="1"/><circle cx="43" cy="54" r="4" fill="#4a2a12"/>'
    : /cezve/.test(ad) ? '<path d="M40 34h36l-6 32H46z" fill="#c4743a"/><path d="M74 40l30-14" stroke="#7a4a26" stroke-width="6" stroke-linecap="round"/><path d="M40 34h36" stroke="#eab183" stroke-width="4"/><path d="M52 26q-4-6 0-11M63 26q-4-6 0-11" stroke="#fff" stroke-opacity=".7" stroke-width="2.400" fill="none"/>'
    : '<rect x="28" y="40" width="64" height="26" rx="5" fill="#2f3a42"/><rect x="38" y="16" width="44" height="24" fill="#f6f0e0"/><rect x="32" y="34" width="56" height="8" rx="3" fill="#1c2328"/><g fill="#d8dce2">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${37 + i * 6.6}" cy="50" r="2.200"/><circle cx="${40 + i * 6}" cy="58" r="2.200"/>`).join("") + "</g>";
  return `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="84" fill="#d8c6a4"/><rect y="62" width="120" height="22" fill="#a8845a"/>${s}</svg>`;
}

/* ---------- tarla ---------- */
function tarlaSayfasi(v) {
  if (!S.varlik.includes(v)) return varlikSayfasi();
  const M = { ortak: ["Ortakçıya ver", "Her yıl değerinin %3,5'i kadar gelir"], ek: ["Kendin ek", "Kazancı yüksek, havaya bağlı, biraz yorar"], bos: ["Boş bırak", "Ne gelir ne gider"] };
  return { b: v.ad, cls: "yr yr-miras", tabela: [v.ad, v.sehir, "elma"], h: `<div class="mr-tarla">${tarlaCiz()}</div><div class="mr-ozet"><span>Bugünkü değeri</span><b>${tl(v.deger * S.fiyat)}</b>${v.son != null ? `<small>Geçen yıl ${v.son >= 0 ? `${tl(fx(v.son))} kazandırdı` : `${tl(fx(-v.son))} zarar ettirdi`}</small>` : ""}</div>
    <h3>Bu yıl ne yapılsın?</h3><div class="hs-sec">${Object.entries(M).map(([k, [a, d]]) => `<button class="${(v.mod || "ortak") === k ? "on" : ""}" aria-pressed="${(v.mod || "ortak") === k}" data-a="${act(() => { v.mod = k; ses("tik"); kaydet(); sayfaCiz(true); })}"><span><b>${a}</b><small>${d}</small></span></button>`).join("")}</div>
    <div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => sor({ b: "Tarlayı sat", m: `Köydeki komşun ${tl(v.deger * S.fiyat * 0.93)} veriyor.`, s: [{ a: "Sat", f: () => { const n = Math.round(v.deger * S.fiyat * 0.93); para(n); S.varlik = S.varlik.filter((x) => x !== v); sayfaKapat(); return `${v.ad} satıldı: ${tl(n)}. Sınır taşının yanında son bir kez durdun.`; } }, { a: "Vazgeç" }] }))}"><span class="st-m"><b>Tarlayı sat</b></span></button></div>` };
}
gelirKanca((f) => {
  let n = 0; const L = []; for (const v of S.varlik) if (v.tip === "tarla") {
    v.deger *= 1 + rnd(-2, 7) / 100; const m = v.mod || "ortak", o = m === "bos" ? null : m === "ortak" || S.hapis ? 0.035 : rnd(-4, 17) / 100;
    if (o == null) { v.son = null; continue; } v.son = Math.round(v.deger * o); n += v.son * f; if (m === "ek" && !S.hapis) { st("saglik", -1); L.push(v.son >= 0 ? `Hasat iyiydi; tarla ${tl(fx(v.son))} kazandırdı.` : `Kuraklık vurdu; tarla ${tl(fx(-v.son))} zarar etti.`); }
  }
  return n ? { n: Math.round(n), not: L[0] || `Tarla geliri: ${tl(Math.round(n))}.` } : null;
}, "Tarla geliri");

/* ---------- menü ve olaylar ---------- */
const mirasSatir = () => bolum("Miras", satir({ a: "Miras dosyası", d: mrKardes().length ? "Kardeşlerinle paylaşım bekliyor" : "İşlemler seni bekliyor", f: () => sayfaAc(mirasSayfasi) }));
const _varlikMiras = varlikSayfasi;
varlikSayfasi = function () { const r = _varlikMiras(); if (S.miras && !S.hapis) r.h += mirasSatir(); return r; };
const _iliskiMiras = iliskiSayfasi;
iliskiSayfasi = function () { const r = _iliskiMiras(); if (S.miras && !S.hapis) r.h = mirasSatir() + r.h; return r; };
const mrK = () => kisi(S.bu.mrK), mrVar = (s) => !!s.miras && !s.hapis && mrKardes().some((k) => k.yas >= 18);
const mrEsya = () => S.bayrak.yadigar, mrT = () => S.varlik.find((v) => v.tip === "tarla");
OLAYLAR.push(
  { id: "mr-anahtar", w: 14, k: mrVar, b: "Baba evinde ışık yanıyor", m: () => { const k = sec(mrKardes().filter((x) => x.yas >= 18)); S.bu.mrK = k.id; return `Paylaşım bitmeden ${k.ad} eve girmiş ve eşyaları koliliyor.`; }, s: [
    { a: "Gidip birlikte toplayın", f: () => { const k = mrK(); yakin(k, 14); if (S.miras) S.miras.sabir = Math.min(3, S.miras.sabir + 1); return `Eski bir çekmecede karne ve mektuplar buldunuz. ${k.ad} ile gece yarısına kadar yerde oturup okudunuz.`; } },
    { a: "Kilidi değiştir", f: () => { const k = mrK(); yakin(k, -20); if (S.miras && S.miras.sabir > 1) S.miras.sabir--; return `${k.ad} ertesi gün kapıda kaldı. Telefonu açmadın.`; } },
    { a: "Bir şey deme", f: () => { yakin(mrK(), -3); st("mutluluk", -2); return "Kolilerin içinde ne olduğunu hiç öğrenemedin."; } },
  ] },
  { id: "mr-enise", w: 10, k: mrVar, b: "Damat da masaya oturdu", m: () => { const k = sec(mrKardes().filter((x) => x.yas >= 18)); S.bu.mrK = k.id; return `${ek(k.ad, "in")} eşi pazar kahvaltısında hesap makinesi çıkardı: "Bizim payımız eksik."`; }, s: [
    { a: "\"Bu bizim aramızda\" de", f: () => { const k = mrK(); yakin(k, sans(0.5) ? 8 : -8); return `Masada çatal sesi kesildi. ${k.ad} gözlerini tabağından kaldırmadı.`; } },
    { a: "Hesabı birlikte yapın", f: () => { yakin(mrK(), 9); if (S.miras) S.miras.arab = 1; return "Üç kez topladınız, üçünde de aynı sayı çıktı. Hava yumuşadı."; } },
  ] },
  { id: "mr-yadigar", w: 1.3, k: (s) => !!s.bayrak.yadigar && !s.hapis, f: () => { st("mutluluk", 4); const a = mrEsya(); return /saat/.test(a) ? "Babanın köstekli saatini kurdun. Hâlâ beş dakika ileri." : /dikiş/.test(a) ? "Annenin dikiş makinesinde bir perde diktin. Pedalın sesi seni çocukluğuna götürdü." : /albüm/.test(a) ? "Aile albümünü açtın. Bir fotoğrafın arkasında annenin el yazısını buldun." : /bağlama/.test(a) ? "Dedenin bağlamasını akort ettirdin. İlk türküde bir teli koptu." : /cezve/.test(a) ? "Annenin bakır cezvesinde kahve yaptın. Köpüğü onunki gibi olmadı ama yaklaştı." : "Babanın daktilosunda bir mektup yazdın. \"A\" harfi yine takıldı."; } },
  { id: "mr-imar", w: 0.7, k: (s) => !!mrT() && !s.hapis, b: "Tarladan yol geçiyor", m: () => `${ek(mrT().sehir, "de")}ki tarlanın yanından çevre yolu geçecekmiş. Bir müteahhit seni arıyor.`, s: [
    { a: () => `Hemen sat (${tl(mrT() ? mrT().deger * 1.6 * S.fiyat : 0)})`, f: () => { const v = mrT(), n = Math.round(v.deger * 1.6 * S.fiyat); para(n); S.varlik = S.varlik.filter((x) => x !== v); return { m: `Tarlayı değerinin çok üstüne sattın: ${tl(n)}.`, t: "iyi" }; } },
    { a: "Bekle, daha da artar", f: () => { const v = mrT(); if (sans(0.5)) { v.deger *= 2.4; return { m: "İmar çıktı. Tarlanın değeri ikiye katlandı.", t: "iyi" }; } v.deger *= 0.95; return "Yolun yeri değişti. Müteahhit bir daha aramadı."; } },
    { a: "Orası dedemin toprağı", f: () => { st("mutluluk", 4); S.karma += 2; return "Telefonu kapattın. O yaz tarlanın başına bir ceviz fidanı diktin."; } },
  ] },
);
