"use strict";
/* Doğduğun aile: şansa fakir, orta halli ya da zengin.
   Ailenin evi, arabası, anne babanın işi, geliri; doğumdaki kader kartı; aileden istekler,
   sınıfa özel olaylar, ailenin yükselmesi ve düşmesi.
   Durum: S.sinif = dar | orta | varlikli (bugünkü hâli)
          S.aileD = { dog: doğduğun sınıf, ev, kira, oto: { mod, set } | null, deg: son değişim yaşı, kat: aileye katkın, kolej, anahtar, var: { alınanlar } } */

const AL_AD = { dar: "Fakir", orta: "Orta halli", varlikli: "Zengin" };
const AL_RESIM = { dar: "salon1", orta: "salon2", varlikli: "salon3" };
/* işler: [ad, aylık net 2026 TL, ağırlık] */
const AL_IS = {
  dar: { K: [["ev hanımı", 0, 5], ["temizlik görevlisi", 28500, 3], ["tekstil işçisi", 29000, 2], ["bulaşıkçı", 28000, 1], ["çaycı", 28500, 1], ["tarla işçisi", 22000, 2]],
    E: [["inşaat işçisi", 34000, 3], ["hamal", 27000, 2], ["hurdacı", 24000, 2], ["pazarcı", 30000, 2], ["apartman görevlisi", 28500, 2], ["çoban", 26000, 1], ["balıkçı", 27000, 1], ["fabrika işçisi", 31000, 2], ["işsiz", 0, 1]] },
  orta: { K: [["öğretmen", 62000, 3], ["hemşire", 64000, 3], ["memur", 52000, 3], ["muhasebeci", 54000, 2], ["terzi", 36000, 1], ["kuaför", 38000, 1], ["bankacı", 60000, 1], ["ev hanımı", 0, 4]],
    E: [["öğretmen", 62000, 3], ["memur", 55000, 3], ["esnaf", 68000, 3], ["polis", 65000, 2], ["tekniker", 54000, 2], ["muhasebeci", 56000, 1], ["aşçı", 48000, 1], ["tır şoförü", 63000, 2], ["ustabaşı", 55000, 2], ["bakkal", 50000, 1]] },
  varlikli: { K: [["iş insanı", 520000, 2], ["doktor", 180000, 2], ["avukat", 170000, 2], ["iç mimar", 150000, 2], ["diş hekimi", 210000, 1], ["galeri sahibi", 240000, 1], ["ev hanımı", 0, 2]],
    E: [["iş insanı", 780000, 3], ["müteahhit", 900000, 3], ["fabrika sahibi", 1200000, 2], ["otel sahibi", 850000, 2], ["ihracatçı", 720000, 2], ["holding yöneticisi", 560000, 2], ["cerrah", 420000, 1]] },
};
const AL_MAAS = { emekli: 24000 }; for (const c of Object.values(AL_IS)) for (const L of Object.values(c)) for (const [a, n] of L) AL_MAAS[a] = Math.max(AL_MAAS[a] || 0, n);
const AL_PATRON = ["iş insanı", "müteahhit", "fabrika sahibi", "otel sahibi", "ihracatçı"];
/* evler: [ad, kira mı] */
const AL_EV = {
  dar: [["Sobalı bir gecekondu", 0], ["Zemin katta kiralık iki oda", 1], ["Çatı katında kiralık iki oda", 1], ["Avlulu eski bir ev", 0]],
  orta: [["Kooperatiften üç oda bir salon", 0], ["Sitede üç oda bir salon", 0], ["Aile apartmanında bir daire", 0], ["Kiralık üç oda bir salon", 1]],
  varlikli: [["Bahçeli, iki katlı villa", 0], ["Koruya bakan taş köşk", 0], ["Sitede müstakil villa", 0]],
};
const AL_OTO = { dar: ["sahin", "toros", "murat124"], orta: ["linea", "megane2", "astrah", "focus2", "corolla10", "accent", "egea", "clio", "i20", "doblo", "corolla", "duster2"], varlikli: ["tiguan", "a3", "bmw3", "mercc", "xc90", "x5", "cayenne", "range"] };
const AL_HARC = { dar: 250, orta: 1000, varlikli: 4500 };

const aileSinif = () => AILE_SINIF.find((x) => x.id === S.sinif) || AILE_SINIF[1];
const aileBuyuk = () => [...canli("anne"), ...canli("baba")];
/* evdeki çocukluk ve gençlik: aile olaylarının yaşandığı dönem */
const aileEvde = (s) => s.evde && !s.hapis && !s.asker && aileBuyuk().length > 0;
function aileMeslek(sn, cins) { const L = (AL_IS[sn] || AL_IS.orta)[cins]; return agirlikli(L.map(([ad, , w]) => ({ ad, w }))).ad; }
function aileOtoSec(sn, servet, T = Math.random) {
  if (T() < { dar: 0.62, orta: 0.12, varlikli: 0 }[sn]) return null;
  let L = AL_OTO[sn].filter((id) => OTO_ID[id]); if (sn === "varlikli") { const u = L.filter((id) => OTO_ID[id].f <= Math.max(6.5e6, servet * 0.5)); if (u.length) L = u; }
  const mod = L[Math.floor(T() * L.length)]; return { mod, set: Math.floor(T() * otoSetler(mod).length) };
}
function aileKur(s, yeni) {
  if (s.aileD) return s.aileD; const sn = AL_EV[s.sinif] ? s.sinif : (s.sinif = "orta"), T = yeni ? Math.random : tohum(`aile${s.id}${s.soyad}`), e = AL_EV[sn][Math.floor(T() * AL_EV[sn].length)];
  return (s.aileD = { dog: sn, ev: e[0], kira: e[1], oto: aileOtoSec(sn, s.aileServet || 0, T), deg: 0, kat: 0, var: {} });
}
KUR_KANCA.push((s) => { aileKur(s, s.yas === 0); });
/* aylık gelir, 2026 TL; işi listede olmayan (eski kayıt) sınıfına göre sayılır */
function aileGelir() {
  const B = aileBuyuk(); if (!B.length) return 0; let n = B.reduce((t, p) => t + (p.meslek in AL_MAAS ? AL_MAAS[p.meslek] : { dar: 27000, orta: 52000, varlikli: 300000 }[S.sinif]), 0);
  if (S.sinif === "dar") n = Math.min(62000, Math.max(24000, n)); else if (S.sinif === "orta") n = Math.min(150000, Math.max(62000, n)); else n = Math.max(380000, n); return Math.round(n / 500) * 500;
}
function aileOto() { const o = S.aileD && S.aileD.oto, q = o && OTO_ID[o.mod]; if (!q || !aileBuyuk().length) return null; return { tip: "araba", aile: 1, mod: o.mod, set: o.set, mt: 0, ad: otoAd(q), renk: (otoSetler(o.mod)[o.set] || otoSetler(o.mod)[0]).r[1], deger: q.f, vid: "aile", yil: S.dogum }; }
const aileEvTuru = () => (S.sinif === "varlikli" ? "villa" : /gecekondu|Avlulu/.test(S.aileD.ev) ? "mustakil" : S.sinif === "dar" ? "2+1" : "3+1");
/* çocukken cebe giren para, yıllık */
const aileHarclik = () => AL_HARC[S.sinif] * 12;

/* ================= doğum: kader kartı ================= */
let alTur = 0;
function dogumKarti() {
  if (!S || S.yas || S.olu || !S.aileD) return; const D = S.aileD, sn = S.sinif, sira = Object.keys(AL_AD), top = AILE_SINIF.reduce((t, x) => t + x.w, 0), an = canli("anne")[0], ba = canli("baba")[0], o = aileOto(), tur = ++alTur;
  const kisi = (p, a) => (p ? `<div class="ail-b">${snYuz(p, 42)}<span><small>${a}</small><b>${esc(p.ad)}, ${esc(p.meslek)}</b></span></div>` : "");
  const h = `<p class="ail-soru" aria-hidden="true">Hangi ailede doğacaksın?</p><div class="ail-cark" aria-hidden="true">${sira.map((k) => `<div class="ail-k" data-k="${k}"><img src="${snYol(AL_RESIM[k])}" alt=""><span><b>${AL_AD[k]}</b><small>%${Math.round((AILE_SINIF.find((x) => x.id === k).w / top) * 100)} ihtimal</small></span></div>`).join("")}</div>
    <div class="ail-son"><h2>${AL_AD[sn]} bir ailede doğdun</h2><div class="ail-bl">${kisi(an, "Annen")}${kisi(ba, "Baban")}
      <div class="ail-b">${snSimge("ev")}<span><small>Eviniz</small><b>${esc(D.ev)}</b></span></div>
      <div class="ail-b">${o ? `<i class="ail-o">${otoImg(o.mod, o.set)}</i>` : snSimge("araba")}<span><small>${o ? "Arabanız" : "Araba"}</small><b>${o ? esc(o.ad) : "Yok, dolmuş var"}</b></span></div></div>
      <p class="ail-g">Eve ayda yaklaşık <b>${tl(fx(aileGelir()))}</b> giriyor.</p></div>`;
  sor({ cls: "dogum", h, s: [{ a: "Hayata başla", ana: true, direkt: true, f: () => { alTur++; } }] });
  const kart = document.querySelector("#dlg .kart.dogum"); if (!kart) return; kart.setAttribute("aria-label", `${AL_AD[sn]} bir ailede doğdun`); kart.removeAttribute("aria-labelledby");
  const K = [...kart.querySelectorAll(".ail-k")], hedef = sira.indexOf(sn), bitir = () => { if (tur !== alTur || kart.classList.contains("bitti")) return; K.forEach((k, i) => { k.classList.toggle("on", i === hedef); k.classList.toggle("yok", i !== hedef); }); kart.classList.add("bitti"); if (document.contains(kart)) ses(sn === "varlikli" ? "iyi" : "tik"); };
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return bitir();
  const adim = 12 + hedef; let i = 0; const git = () => { if (tur !== alTur || !kart.isConnected || kart.classList.contains("bitti")) return; K.forEach((k, j) => k.classList.toggle("on", j === i % 3)); if (i >= adim) return void setTimeout(bitir, 420); i++; setTimeout(git, 70 + Math.pow(i / adim, 3) * 260); };
  git(); kart.addEventListener("click", (e) => { if (!e.target.closest(".btn")) bitir(); });
}

/* ================= ailenin sayfası ================= */
/* fiyatlar 2026 TL; yil: her yıl istenebilir, yoksa bir kez */
const AL_ISTEK = [
  { id: "bisiklet", a: "Bisiklet", yas: [6, 14], f: 14000, et: () => { st("mutluluk", 8); st("saglik", 3); }, m: "Bisikletin kapıda duruyordu. İlk gün iki kez düştün, üçüncüsünde sokağın sonuna kadar gittin." },
  { id: "parti", a: "Doğum günü partisi", yas: [5, 15], f: 15000, yil: 1, et: () => { st("mutluluk", 6); if (sans(0.5)) arkadasEkle(); }, m: "Pastanın mumlarını tek nefeste söndürdün. Dileğini kimseye söylemedin." },
  { id: "ders", a: "Özel ders", yas: [8, 17], f: 60000, yil: 1, k: () => S.okul, et: () => { st("zeka", 2); S.hazirlik += 3; if (S.okul.notu != null) S.okul.notu = kis(S.okul.notu + 8); }, m: "Haftada iki akşam özel ders aldın. Kesirler artık seni korkutmuyor." },
  { id: "konsol", a: "Oyun konsolu", yas: [8, 17], f: 34000, et: () => { st("mutluluk", 9); }, m: "Konsol geldi. Bir hafta boyunca ev halkı televizyonun yüzünü göremedi." },
  { id: "tatil", a: "Deniz tatili", yas: [3, 17], f: 95000, yil: 1, et: () => { st("mutluluk", 7); st("saglik", 2); aileBuyuk().forEach((p) => yakin(p, 4)); }, m: "Ailece denize gittiniz. Dönüş yolunda herkesin burnu soyulmuştu." },
  { id: "dil", a: "Yurt dışında dil okulu", yas: [13, 17], f: 380000, et: () => { st("zeka", 4); st("mutluluk", 6); }, m: "Altı hafta İngiltere'de bir ailenin yanında kaldın. Yağmuru ve kahvaltıdaki fasulyeyi unutmayacaksın." },
  { id: "kolej", a: "Özel okul", yas: [6, 17], f: 520000, k: () => S.okul && ["ilk", "orta", "lise"].includes(S.okul.tur) && !S.aileD.kolej && S.okul.lise !== "kolej", et: () => { S.aileD.kolej = 1; S.okul.ad = `Özel ${S.sehir} Koleji`; st("zeka", 1); }, m: "Kaydın özel okula alındı. Sınıfta on sekiz kişisiniz, yemekhanede iki çeşit salata var." },
];
const AL_HAYIR = {
  dar: ["\"Keşke\" dedi, başka bir şey diyemedi.", "\"Bu ay kira var\" dedi. Bir daha sormadın.", "\"Bakarız\" dedi. Bunun hayır demek olduğunu biliyorsun."],
  orta: ["\"Bu yıl taksitler bitsin, seneye bakarız\" dedi.", "Hesap makinesini çıkardı, iki kere topladı, sonra başını salladı.", "\"Önce ihtiyaçlar\" dedi."],
  varlikli: ["\"Her istediğin olmaz\" dedi. Bunu ilk kez duydun.", "\"Önce karneni göreyim\" dedi."],
};
function aileSans(x) { const g = Math.max(1, aileGelir() * 12), B = aileBuyuk(), yk = B.reduce((t, p) => t + p.yakinlik, 0) / (B.length || 1); return kis(0.96 * Math.exp((-x.f / g) * { dar: 24, orta: 8, varlikli: 3 }[S.sinif]) * (0.72 + yk / 330) * 100, 2, 97) / 100; }
function aileIste(x) {
  const p = sec(aileBuyuk()); S.bu["al-" + x.id] = 1; S.bu.alis = (S.bu.alis || 0) + 1;
  if (!sans(aileSans(x))) { st("mutluluk", S.sinif === "dar" ? -2 : -3); return { b: x.a, m: `${ek(p.ad, "e")} sordun. ${sec(AL_HAYIR[S.sinif])}`, t: "olay" }; }
  if (!x.yil) S.aileD.var[x.id] = 1; x.et(); yakin(p, 3); let m = x.m; if (S.sinif === "dar") { st("mutluluk", 3); yakin(p, 4); m += ` ${p.ad} bunun için aylarca ek işe gitmiş; sonradan öğrendin.`; } return { b: x.a, m, t: "iyi" };
}
/* yazın çalışmak: kazandığını eve verebilir ya da kendine saklarsın */
const AL_YAZ = [["simit sattın", "Tablayı başının üstünde taşımayı üçüncü günde öğrendin."], ["pazarda tezgâh başında durdun", "Domatesin en iyisini artık uzaktan tanıyorsun."], ["berberde çıraklık yaptın", "Bütün yaz süpürge elindeydi, ustan sonunda makası da verdi."], ["bir bakkalda çalıştın", "Mahallede kim ne yer, kim borcunu ne zaman öder, hepsini öğrendin."], ["çay bahçesinde garsonluk yaptın", "Bir tepside on iki bardak taşıyabiliyorsun."]];
function aileYaz() {
  S.bu.alyaz = 1; const [is, son] = S.sinif === "varlikli" ? ["aile işinde staj yaptın", "Fotokopi makinesini herkesten iyi kullanıyorsun."] : sec(AL_YAZ), n = fx(rnd(11, 19) * 1000 + (S.yas - 11) * 1500);
  sor({ b: "Yaz bitti", m: `Yaz boyunca ${is}. ${son} Eline ${tl(n)} geçti.`, s: [
    { a: "Parayı eve ver", f: () => { S.aileD.kat += n / S.fiyat; S.karma += 2; aileBuyuk().forEach((p) => yakin(p, 7)); st("mutluluk", 2); return S.sinif === "dar" ? `Zarfı mutfak masasına bıraktın. ${alAn(1)} uzun süre açmadı, sonra kira kutusuna koydu.` : "Zarfı masaya koydun. \"Bu senin emeğin\" dediler ama yüzlerindeki gururu gördün."; } },
    { a: "Kendine sakla", f: () => { para(n); st("mutluluk", 4); return "Kazandığın ilk parayı üç kere saydın. Cebin dolu, sırtın dik."; } },
  ] });
}
function ailePara(n) {
  if (S.para < fx(n)) return "Paran yetmiyor."; para(-fx(n)); const D = S.aileD; D.kat += n; S.aileServet = (S.aileServet || 0) + Math.round(n * 0.4); S.karma += n >= 100000 ? 4 : 2; aileBuyuk().forEach((p) => yakin(p, n >= 100000 ? 9 : 5)); st("mutluluk", 3); const p = sec(aileBuyuk());
  if (S.sinif === "dar" && D.kat >= 750000) { aileDegis("orta"); return { b: "Ailen rahatladı", m: `Yıllardır gönderdiğin paralarla ailen eski evden çıktı. ${p.ad} yeni evin balkonunu gösterirken ağladı.`, t: "iyi" }; }
  return { m: n >= 100000 ? `Ailene ${tl(fx(n))} gönderdin. ${p.ad} telefonda bir süre konuşamadı.` : `Ailene ${tl(fx(n))} gönderdin. "Gerek yoktu" dediler, sesleri başka söylüyordu.`, t: "iyi" };
}
function aileSayfasi() {
  const D = aileKur(S), P = snAilePlan(), o = aileOto(), B = aileBuyuk(), kucuk = S.yas < 18 && aileEvde(S), mal = (ik, a, d, s = "") => `<div class="sf-mal">${ik}<span><b>${a}</b><small>${d}</small></span><strong>${s}</strong></div>`;
  let h = `<div class="sf-top"><span>${B.length ? "Ailenin durumu" : "Doğduğun aile"}</span><b>${B.length ? aileAd() : AL_AD[D.dog]}</b></div>`;
  if (!B.length) h += `<p class="not">Annen de baban da artık hayatta değil. ${AL_AD[D.dog]} bir ailede doğmuştun.</p>`;
  else {
    h += mal(snSimge("cuzdan"), "Eve giren para", "Aylık, yaklaşık", tl(fx(aileGelir()))) + mal(snSimge("ev"), esc(D.ev), `${esc(S.gurbet ? SEHIRLER[0].ad : S.sehir)}, ${D.kira ? "kirada" : "kendi evleri"}`) + mal(o ? `<i class="ail-o">${otoImg(o.mod, o.set)}</i>` : snSimge("araba"), o ? esc(o.ad) : "Araba yok", o ? "Ailenin arabası" : "Bir yere giderken dolmuşa binersiniz");
    B.forEach((p) => { h += mal(snYuz(p, 40), esc(p.ad), `${iliskiAd(p)}, ${esc(p.meslek || "")}`); }); if (D.dog !== S.sinif) h += `<p class="not">Sen doğduğunda ailen ${{ dar: "fakirdi", orta: "orta halliydi", varlikli: "zengindi" }[D.dog]}.</p>`;
  }
  if (kucuk && S.yas >= 3) h += bolum("Ailenden iste", AL_ISTEK.filter((x) => S.yas >= x.yas[0] && S.yas <= x.yas[1] && !D.var[x.id] && (!x.k || x.k())).map((x) => { const s = aileSans(x); return satir({ a: x.a, d: `${tl(fx(x.f))} · ${s > 0.7 ? "Büyük ihtimalle olur" : s > 0.35 ? "Olabilir" : s > 0.12 ? "Zor" : "Çok zor"}`, kapali: S.bu["al-" + x.id] ? "Bu yıl sordun" : S.bu.alis >= 3 ? "Bu yıl yeterince istedin" : null, f: () => yap(() => aileIste(x)) }); }).join(""));
  if (kucuk && S.yas >= 11) h += bolum("Yaz tatili", satir({ a: S.sinif === "varlikli" ? "Aile işinde staj yap" : "Yazın çalış", d: S.sinif === "varlikli" ? "Harçlığını kendin çıkar" : "Kazandığını eve ver ya da kendine sakla", kapali: S.bu.alyaz ? "Bu yaz çalıştın" : null, f: () => { aileYaz(); } }));
  if (S.yas >= 18 && B.length && !S.hapis) h += bolum("Ailene destek ol", [10000, 50000, 250000].map((n) => satir({ a: `${tl(fx(n))} gönder`, d: { 10000: "Mutfak masrafına katkı", 50000: "Birkaç aylık fatura ve kira", 250000: "Yıllardır erteledikleri şeyler için" }[n], kapali: S.para < fx(n) ? "Paran yetmiyor" : S.bu["alp" + n] ? "Bu yıl gönderdin" : null, f: () => yap(() => { S.bu["alp" + n] = 1; return ailePara(n); }) })).join("")) + (D.kat > 0 ? `<p class="not">Bugüne kadar ailene ${tl(fx(D.kat))} destek oldun.</p>` : "");
  return { b: "Ailen", cls: "sn-sf ail-say", h: `${P.K.length ? snFoto(P) : ""}<div class="sf-kart">${h}</div>`, bagla: snSayfaBagla(P.K.length ? { ad: "aile", P, ust: 124, alt: "Sen ve ailen" } : null) };
}
const aileAd = () => AL_AD[S.sinif] || "Orta halli";
const _iliskiAile = iliskiSayfasi;
iliskiSayfasi = function () { const r = _iliskiAile(); if (!S.hapis && S.aileD && aileBuyuk().length) r.h += bolum("Ailenin durumu", satir({ a: "Ailenin evi, geliri, arabası", d: `${aileAd()} aile, ${S.aileD.ev.toLocaleLowerCase("tr")}`, f: () => sayfaAc(aileSayfasi) })); return r; };
const _ozetAile = ozetSayfasi;
ozetSayfasi = function () { const r = _ozetAile(); if (S.aileD) r.h = r.h.replace("</dl>", `<dt>Doğduğu aile</dt><dd>${AL_AD[S.aileD.dog]}${S.aileD.dog !== S.sinif && aileBuyuk().length ? `, şimdi ${aileAd().toLocaleLowerCase("tr")}` : ""}</dd></dl>`); return r; };

/* ================= ailenin yükselmesi ve düşmesi ================= */
function aileDegis(yeni) {
  const D = S.aileD, eski = S.sinif; if (eski === yeni) return; S.sinif = yeni; D.deg = S.yas; const e = sec(AL_EV[yeni]); D.ev = e[0]; D.kira = e[1]; const T = aileSinif(), yuk = ["dar", "orta", "varlikli"].indexOf(yeni) > ["dar", "orta", "varlikli"].indexOf(eski);
  S.aileServet = yuk ? Math.max(S.aileServet || 0, rnd(T.birikim[0], T.birikim[1])) : Math.min(S.aileServet || 0, rnd(T.birikim[0], T.birikim[1])); D.oto = aileOtoSec(yeni, S.aileServet);
}
const AL_DEGIS = {
  "dar>orta": [["Memurluk haberi", (p) => `${p.ad} yıllardır girdiği sınavı kazandı. Artık memur; ay başı belli, maaş belli.`, "memur"], ["Dükkânın anahtarı", (p) => `${p.ad} biriktirdiğini ortaya koyup küçük bir dükkân açtı. İlk ay zarar etti, altıncı ay eve yeni bir buzdolabı geldi.`, "esnaf"], ["Usta oldu", (p) => `${p.ad} fabrikada ustabaşı oldu. O akşam mutfakta ilk kez tatil konuşuldu.`, "ustabaşı"]],
  "orta>varlikli": [["Tarladan yol geçti", (p) => `Dededen kalan tarla imara açıldı. ${p.ad} imzayı atarken eli titredi. Artık başka bir mahallede oturuyorsunuz.`, null], ["İşler büyüdü", (p) => `${ek(p.ad, "in")} küçük işi büyüdü, yurt dışından siparişler geliyor. Eve artık bir muhasebeci uğruyor.`, "iş insanı"]],
  "orta>dar": [["Dükkân kapandı", (p) => `${ek(p.ad, "in")} işi yürümedi, kapıya kilit vuruldu. Arabayı sattınız, daha küçük bir eve taşındınız.`, "işsiz"], ["Kefil oldu", (p) => `${p.ad} bir akrabasına kefil olmuştu. Borç size kaldı. Geceleri mutfaktan fısıltılı konuşmalar geliyor.`, null]],
  "varlikli>orta": [["Şirket battı", (p) => `${ek(p.ad, "in")} şirketi iflas etti. Villa satıldı, şoför gitti. Eşyaların yarısı yeni eve sığmadı.`, "muhasebeci"], ["Ortak kaçtı", (p) => `${ek(p.ad, "in")} ortağı kasayı boşaltıp yurt dışına kaçtı. Geriye borçlar ve uzun bir mahkeme kaldı.`, "esnaf"]],
};
function aileYili() {
  const D = aileKur(S), y = S.yas; if (S.olu || !aileBuyuk().length) return;
  for (const p of aileBuyuk()) if (p.yas === 64 && S.sinif !== "varlikli" && p.meslek && !["ev hanımı", "emekli", "işsiz"].includes(p.meslek)) { p.meslek = "emekli"; kayit(`${iliskiAd(p)} ${p.ad} emekli oldu. İlk hafta evdeki bütün muslukları tamir etti.`); }
  if (D.anahtar && S.ehliyet && !S.hapis) { D.anahtar = 0; aileArabaVer(); kayit("Ehliyetini aldın, çekmecedeki anahtar artık senin.", "iyi"); }
  if (y < 18 && S.evde) {
    if (D.kolej && S.okul && S.okul.tur !== "lgs") { S.hazirlik += 1; if (S.okul.notu != null) S.okul.notu = kis(S.okul.notu + 3); if (sans(0.4)) st("zeka", 1); }
    if (y >= 3) { if (S.sinif === "varlikli") { if (sans(0.3)) st("zeka", 1); if (sans(0.25)) st("saglik", 1); } else if (S.sinif === "dar") { if (sans(0.3)) st("saglik", -1); if (sans(0.25)) st("mutluluk", -1); } }
  }
  if (y >= 3 && y <= 24 && S.evde && !S.hapis && y - (D.deg || 0) >= 5) {
    const r = Math.random(), yon = S.sinif === "dar" ? (r < 0.024 ? "orta" : null) : S.sinif === "orta" ? (r < 0.008 ? "varlikli" : r < 0.022 ? "dar" : null) : r < 0.014 ? "orta" : null; if (yon) aileOlay(yon);
  }
}
function aileOlay(yon) {
  const eski = S.sinif, k = `${eski}>${yon}`, [b, m, is] = sec(AL_DEGIS[k]), B = aileBuyuk(), p = B.find((q) => q.tip === "baba" && !["emekli"].includes(q.meslek)) || B.find((q) => q.meslek !== "emekli") || B[0], iyi = ["dar>orta", "orta>varlikli"].includes(k), t = m(p); aileDegis(yon); if (is) p.meslek = is; const D = S.aileD; let ekm = "";
  if (!iyi && D.kolej) { D.kolej = 0; if (S.okul && S.okul.lise !== "kolej" && ["ilk", "orta", "lise"].includes(S.okul.tur)) { S.okul.ad = okulAdi({ ilk: "İlkokulu", orta: "Ortaokulu", lise: "Anadolu Lisesi" }[S.okul.tur]); ekm = " Özel okulun taksiti ödenemeyince devlet okuluna geçtin."; } }
  st("mutluluk", iyi ? 9 : -11); kayit(t + ekm, iyi ? "iyi" : "kotu"); const o = aileOto(); kuyruk.push({ b, cls: "dogum bitti", m: t + ekm, h: `<div class="ail-cark tek" aria-hidden="true"><div class="ail-k on"><img src="${snYol(AL_RESIM[yon])}" alt=""><span><b>${AL_AD[yon]}</b><small>${esc(D.ev)}${o ? `, ${esc(o.ad)}` : ""}</small></span></div></div>` });
}
ONCE_KANCA.push(aileYili);
function aileArabaVer() { const mod = sec(["clio", "polo", "corsa", "p208", "i20", "mini"].filter((id) => OTO_ID[id])), q = OTO_ID[mod], set = Math.floor(Math.random() * otoSetler(mod).length), y = S.dogum + S.yas; S.varlik.push({ tip: "araba", tur: "hatch", mod, mt: 0, set, ad: otoAd(q), renk: otoSetler(mod)[set].r[1], deger: q.f, yil: y, my: y }); return otoAd(q); }

/* özel kolej: zengin aile öder, yüksek puan burs getirir */
if (!LISELER.some((l) => l.id === "kolej")) LISELER.push({ id: "kolej", ad: "Özel Kolej", taban: 0, yks: 20, ozel: 1 });
const aileKolej = (puan) => (S.sinif === "varlikli" && aileBuyuk().length ? "Ücretini ailen öder" : puan >= 440 ? "Puanınla tam burslu" : null);
/* aile şirketi: iş listesinde görünmez, yalnızca aileden gelir */
if (!MESLEKLER.some((m) => m.id === "aileis")) MESLEKLER.push({ id: "aileis", ad: "Aile şirketi", eg: 9, gizli: 1, secim: 1, maas: 88000, un: ["Yönetici adayı", "Departman müdürü", "Genel müdür yardımcısı", "Genel müdür"], kurum: ["Aile şirketi"] });

/* ================= rozetler ================= */
ROZETLER.push({ id: "sifirdan", ad: "Sıfırdan zirveye", acik: "Fakir bir ailede doğup 20 milyon TL servet yap" }, { id: "omuz", ad: "Ailenin direği", acik: "Ailene toplam 500 bin TL destek ol" });
const _rozetAile = rozetKontrol;
rozetKontrol = function () { _rozetAile(); if (!S || !S.aileD) return; if (S.aileD.dog === "dar" && S.nesil === 1 && netServet() / (S.fiyat || 1) >= 2e7) rozetVer("sifirdan"); if (S.aileD.kat >= 500000) rozetVer("omuz"); };

/* ================= sınıfa özel olaylar ================= */
/* anne ölmüşse yazılarda baba geçer; "annenle baban" diyen olaylar ikisi de varken çıkar */
const alAn = (b) => (b ? (canli("anne").length ? "Annen" : "Baban") : canli("anne").length ? "annen" : "baban"), alIki = () => canli("anne").length > 0 && canli("baba").length > 0;
const alK = (sn, a, b, k) => (s) => s.sinif === sn && s.yas >= a && s.yas <= b && aileEvde(s) && (!k || k(s));
const alA = () => canli("anne")[0] || canli("baba")[0], alB = () => canli("baba")[0] || canli("anne")[0], alHep = (n) => aileBuyuk().forEach((p) => yakin(p, n)), alNot = (n) => { if (S.okul && S.okul.notu != null) S.okul.notu = kis(S.okul.notu + n); }, alArk = (n) => canli("arkadas").forEach((p) => yakin(p, n));
OLAYLAR.push(
  /* ---------- fakir ---------- */
  { id: "al-ayakkabi", w: 3, k: alK("dar", 7, 14), b: "Delik ayakkabı", m: () => `Ayakkabının altı delindi, yağmurda çorabın ıslanıyor. ${alA().ad} "Yenisini alalım" diyor ama sesinden hesap yaptığını anlıyorsun.`, s: [
    { a: "Bir kış daha idare eder", f: () => { st("mutluluk", -1); yakin(alA(), 8); return { m: "Saçını okşadı, bir şey demedi. Bir hafta sonra yatağının ucunda yeni bir ayakkabı kutusu vardı.", t: "iyi" }; } },
    { a: "Pazardan ucuz bir çift alalım", f: () => { st("mutluluk", 2); return "Bir numara büyük aldınız. Önüne gazete kâğıdı koydunuz, seneye de giyersin."; } },
    { a: "Herkesinki gibi markalı isterim", f: () => { yakin(alA(), -6); if (sans(0.2)) { st("mutluluk", 6); return "Nasıl olduysa aldılar. O ay evde et pişmedi."; } st("mutluluk", -5); return "Kapıyı çarpıp odana girdin. İçeride kimse konuşmadı."; } } ] },
  { id: "al-soba", w: 3, k: alK("dar", 4, 13), b: "Sobanın başında", m: "Kar yağdı, okullar tatil. Evin tek sıcak yeri sobanın başı, herkes aynı odada.", s: [
    { a: "Kestane közleyelim", f: () => { st("mutluluk", 5); alHep(3); return { m: "Kestaneler patladıkça güldünüz. O akşam televizyonu kimse açmadı.", t: "iyi" }; } },
    { a: "Ödevimi burada yaparım", f: () => { st("zeka", 2); alNot(3); return "Defterinin köşesi sobadan biraz sarardı ama ödevin bitti."; } },
    { a: "Yorganın altından çıkmam", f: () => { st("mutluluk", 1); st("saglik", -1); return "Burnun üşüdü, gerisi sıcaktı."; } } ] },
  { id: "al-gezi", w: 3, k: alK("dar", 8, 15, (s) => s.okul), b: "Okul gezisi", m: () => `Sınıf geziye gidiyor, ücreti ${tl(fx(2500))}. İzin kâğıdı çantanda; eve göstersen mi, göstermesen mi?`, s: [
    { a: "Kâğıdı evde göster", f: () => { const p = alB(); if (sans(0.45)) { st("mutluluk", 7); yakin(p, 4); return { m: `${p.ad} cüzdanını iki kez açıp kapattı, sonra kâğıdı imzaladı. Gezide bir magnet aldın, hâlâ buzdolabında.`, t: "iyi" }; } st("mutluluk", -4); return `${p.ad} "Bu ay olmaz" dedi, gözlerini kaçırdı.`; } },
    { a: "Öğretmenine durumu anlat", f: () => { if (sans(0.7)) { st("mutluluk", 7); return { m: "Okul aile birliği ücretini karşıladı, kimseye de söylemediler. Otobüste cam kenarına oturdun.", t: "iyi" }; } st("mutluluk", -2); return "Öğretmenin çok uğraştı ama liste dolmuştu. Sana geziden bir kartpostal getirdi."; } },
    { a: "Hiç söyleme", f: () => { st("mutluluk", -3); S.karma += 1; return "Gezi günü karnının ağrıdığını söyledin. Kâğıdı bir kitabın arasında sakladın."; } } ] },
  { id: "al-elektrik", w: 2, k: alK("dar", 7, 17, (s) => s.okul), b: "Işıklar kesildi", m: "Fatura gecikince elektriği kestiler. Mumlar çıktı. Yarın da sınavın var.", s: [
    { a: "Mum ışığında çalış", f: () => { st("zeka", 2); st("saglik", -1); alNot(5); return "Gözlerin yandı ama son sayfaya kadar geldin."; } },
    { a: "Komşuda çalış", f: () => { st("zeka", 1); alNot(3); return "Komşu teyze masayı boşalttı, çayını tazeledi, televizyonun sesini kıstı."; } },
    { a: "Erken yat", f: () => { st("mutluluk", 1); alNot(-4); return "Karanlıkta herkes erkenden uyudu. Sınavda bildiklerini yazdın."; } } ] },
  { id: "al-cirak", w: 2, k: alK("dar", 12, 16, (s) => s.okul), b: "Çıraklık teklifi", m: "Mahalledeki oto tamircisi çırak arıyor. Okuldan sonra gelirsen haftalık verecek.", s: [
    { a: "Çalış, parayı eve ver", f: () => { S.aileD.kat += 14000; S.karma += 2; alHep(6); alNot(-5); return "Her cumartesi zarfı mutfak masasına bıraktın. Kimse saymadı, herkes gördü."; } },
    { a: "Çalış, kendine biriktir", f: () => { para(fx(14000)); alNot(-5); st("mutluluk", 3); return "Ellerin kir pas içinde ama cebinde kendi paran var."; } },
    { a: "Derslerime bakacağım", f: () => { st("zeka", 2); alNot(4); return "Usta \"Doğru yapıyorsun\" dedi. \"Ben senin yaşında yapmadım.\""; } } ] },
  { id: "al-burs", w: 3, k: alK("dar", 10, 17, (s) => s.okul && s.st.zeka >= 55 && !s.bayrak.alburs), b: "Burs sınavı", m: "Öğretmenin seni bir vakfın bursuna önerdi. Yazılı sınavı ve görüşmesi var.", s: [
    { a: "Sınava gir", f: () => { S.bayrak.alburs = 1; if (sans(S.st.zeka / 115)) { para(fx(24000)); S.hazirlik += 4; st("mutluluk", 9); alHep(5); return { m: `Bursu kazandın! Mektubu ${alAn()} üç kere okudu, sonra çerçeveletti.`, t: "iyi" }; } st("mutluluk", -4); return "Sınavın iyi geçti ama senden bir puan yükseği vardı."; } },
    { a: "Utandığın için gitme", f: () => { S.bayrak.alburs = 1; st("mutluluk", -3); return "Görüşmede evi anlatmak istemedin. Kâğıt çekmecede kaldı."; } } ] },
  { id: "al-tabak", w: 2, k: alK("dar", 4, 17), f: () => { st("mutluluk", 3); return "Ay sonunda üst komşu elinde bir tabak dolmayla kapıyı çaldı. Tabağı boş göndermediniz, içine iki portakal koydunuz."; } },
  { id: "al-mont", w: 2, k: alK("dar", 6, 13), f: () => { st("saglik", 1); return "Kuzeninden kalan montla kışı geçirdin. Kolları uzundu ama çok sıcak tutuyordu."; } },
  { id: "al-pazar", w: 2, k: alK("dar", 8, 15), b: "Akşam pazarı", m: () => `Akşam olunca pazarda fiyatlar düşer. ${alA().ad} seni de götürdü, torbanın biri sende.`, s: [
    { a: "Pazarlığı ben yaparım", f: () => { if (sans(0.6)) { para(fx(300)); st("mutluluk", 4); return { m: "Domatesi yarı fiyatına aldın. Paranın üstü sana kaldı.", t: "iyi" }; } return "Tezgâhtar gülüp yanağını sıktı, fiyatı indirmedi."; } },
    { a: "Ağır torbayı ben taşırım", f: () => { st("saglik", 1); yakin(alA(), 5); return "Eve kadar hiç durmadın. Avucunda torbanın izi kaldı."; } },
    { a: "Arkadaşların görmesin diye saklan", f: () => { st("mutluluk", -2); yakin(alA(), -4); return `Tezgâhın arkasında bekledin. ${alAn(1)} fark etti ama bir şey söylemedi.`; } } ] },
  { id: "al-ilkmaas", w: 6, k: (s) => s.sinif === "dar" && s.yas >= 18 && s.is && !s.is.yarim && s.is.yil <= 1 && !s.bayrak.alilk && !s.hapis && aileBuyuk().length > 0, b: "İlk maaşın", m: () => `İlk maaşın yattı. ${alA().ad} hiçbir şey istemiyor ama buzdolabının sesi evin öbür ucundan duyuluyor.`, s: [
    { a: () => `Yeni buzdolabı al (${tl(fx(32000))})`, f: () => { S.bayrak.alilk = 1; if (S.para < fx(32000)) { yakin(alA(), 4); return "Bu ay yetmedi ama söz verdin. Söz de bir şeydir."; } para(-fx(32000)); S.aileD.kat += 32000; S.karma += 3; alHep(10); st("mutluluk", 5); return { m: `Eski dolabı iki kişi zor indirdiniz. ${alAn(1)} yenisinin kapağını akşama kadar açıp kapattı.`, t: "iyi" }; } },
    { a: () => `Eve ${tl(fx(10000))} bırak`, f: () => { S.bayrak.alilk = 1; if (S.para < fx(10000)) return "Hesabına baktın, bu ay sana bile yetmiyor."; para(-fx(10000)); S.aileD.kat += 10000; S.karma += 2; alHep(6); return "Parayı şekerliğin altına koydun. Akşam telefon çaldı: \"Oğlum kızım, ne gerek vardı?\"".replace("Oğlum kızım", S.cins === "E" ? "Oğlum" : "Kızım"); } },
    { a: "Bu benim emeğim", f: () => { S.bayrak.alilk = 1; st("mutluluk", 3); yakin(alA(), -3); return "Kendine güzel bir ayakkabı aldın. Bu sefer altı sağlam, numarası da tam."; } } ] },
  /* ---------- orta halli ---------- */
  { id: "al-koy", w: 3, k: alK("orta", 5, 16), b: "Köy mü, deniz mi?", m: () => `${alB().ad} izin aldı ama bütçe ikisine birden yetmiyor. Sana da soruyorlar.`, s: [
    { a: "Köye gidelim", f: () => { st("saglik", 3); st("mutluluk", 4); return "Dut ağacından inmedin. Dönüşte bagajda üç kasa domates, bir bidon zeytinyağı vardı."; } },
    { a: "Beş gün denize", f: () => { st("mutluluk", 7); return "Beş günün beşinde de denizden mosmor çıktın. Pansiyonun kahvaltısında hep aynı reçel vardı."; } },
    { a: "Evde kalalım, para dursun", f: () => { st("mutluluk", -2); alHep(5); return "Balkona leğen koyup ayaklarınızı soktunuz. Fena da olmadı."; } } ] },
  { id: "al-taksit", w: 2, k: alK("orta", 8, 17, (s) => !s.bayrak.albil), b: "Dokuz taksit", m: () => `Eve bilgisayar alınacak. ${alB().ad} taksitleri kâğıda döküp sordu: "Bilgisayar mı, bu yazki tatil mi?"`, s: [
    { a: "Bilgisayar", f: () => { S.bayrak.albil = 1; st("zeka", 3); st("mutluluk", 3); return "Bilgisayar salona kuruldu. Üstüne dantel örtü de geldi."; } },
    { a: "Tatil", f: () => { st("mutluluk", 6); return "Tatile gittiniz. Ödevleri yine komşunun bilgisayarında yaptın."; } },
    { a: "İkisi de olmaz mı?", f: () => { if (sans(0.25)) { S.bayrak.albil = 1; st("mutluluk", 9); st("zeka", 2); return { m: "İkramiye tam zamanında yattı. İkisi de oldu.", t: "iyi" }; } st("mutluluk", -2); return "Kâğıdı bir daha topladı. Sonuç değişmedi, ikisi de seneye kaldı."; } } ] },
  { id: "al-kurs", w: 2, k: alK("orta", 11, 17, (s) => s.okul), b: "Tek kursluk bütçe", m: "Bu yıl bir kursa yetecek kadar para ayrıldı. Hangisi olsun?", s: [
    { a: "Matematik", f: () => { st("zeka", 2); S.hazirlik += 3; alNot(5); return "Cumartesi sabahları kursa gittin. Otobüste formül ezberledin."; } },
    { a: "Basketbol", f: () => { st("saglik", 4); st("gorunus", 1); return "Forman bir beden büyüktü. İlk maçta iki sayı attın, ikisini de hatırlıyorsun."; } },
    { a: "Gitar", f: () => { st("mutluluk", 5); return "Üç akor öğrendin. Aile üç akoru iki ay dinledi."; } } ] },
  { id: "al-misafir", w: 2, k: alK("orta", 4, 17), f: () => { st("mutluluk", 2); return "Salon misafir gelir diye bütün yıl kapalı durdu. Misafir geldi, mutfakta oturdu."; } },
  { id: "al-ekstre", w: 1.5, k: alK("orta", 7, 17), f: () => { st("mutluluk", 1); return "Kredi kartı ekstresi buzdolabına mıknatısla asıldı. O ay kimse buzdolabını sık açmadı."; } },
  /* ---------- zengin ---------- */
  { id: "al-dadi", w: 3, k: alK("varlikli", 4, 8, alIki), b: "Annenle baban işte", m: "Annenle baban toplantıdan toplantıya koşuyor. Günlerin dadınla geçiyor.", s: [
    { a: "Dadıyla kurabiye yap", f: () => { st("mutluluk", 5); alHep(-3); return "Mutfağın her yeri un oldu. İlk kurabiyeyi dadın yedi, \"Harika\" dedi. Değildi."; } },
    { a: "Ben de işe gelmek istiyorum", f: () => { alHep(6); st("mutluluk", 3); return { m: "Toplantı masasının altında resim yaptın. Bir ortak eğilip boya kalemi uzattı.", t: "iyi" }; } } ] },
  { id: "al-cadir", w: 2.5, k: alK("varlikli", 5, 14), b: "Bahçede yüz kişi", m: "Doğum günün için bahçeye çadır kuruldu, palyaço geldi. Yüz davetliden altısını tanıyorsun.", s: [
    { a: "Herkesle oyna", f: () => { st("mutluluk", 6); arkadasEkle(); return "Akşama kadar koştun. Tanıdığın çocuk sayısı on bire çıktı."; } },
    { a: "Davetsiz sınıf arkadaşını çağır", f: () => { S.karma += 3; st("mutluluk", 5); const p = arkadasEkle(); if (p) yakin(p, 15); return { m: "Şoför gidip onu evinden aldı. Hediyesi elleriyle yaptığı bir kitap ayracıydı, en çok onu sakladın.", t: "iyi" }; } },
    { a: "Odana çık", f: () => { st("mutluluk", -2); st("zeka", 1); return "Pastayı sensiz kestiler. Pencereden baktın, kimse yukarı bakmadı."; } } ] },
  { id: "al-ekkart", w: 2.5, k: alK("varlikli", 13, 17), b: "Ek kart", m: () => `${alB().ad} sana ek kart çıkardı. Sınırı yüksek, kuralı tek: ay sonunda ekstreye birlikte bakacaksınız.`, s: [
    { a: "Arkadaşlarına ısmarla", f: () => { st("mutluluk", 6); alArk(6); yakin(alB(), -4); return "O ay herkes seni çok sevdi. Ekstre üç sayfa geldi."; } },
    { a: "Yalnız gerekeni al", f: () => { yakin(alB(), 8); S.karma += 1; return { m: "Ekstrede iki kitap ve bir otobüs bileti vardı. Kâğıdı katlayıp cebine koydu, gülümsedi.", t: "iyi" }; } },
    { a: "Baştan aşağı yenilen", f: () => { st("mutluluk", 8); st("gorunus", 3); yakin(alB(), -9); return "Aynada bir süre kendine baktın. Kart ertesi gün iptal oldu."; } } ] },
  { id: "al-soyad", w: 2, k: alK("varlikli", 10, 17, (s) => s.okul), b: "Soyadın", m: "Sınıfta biri, notlarının ailenin okula yaptığı bağıştan geldiğini söyledi.", s: [
    { a: "Bir sonraki sınavda göster", f: () => { if (sans(S.st.zeka / 105)) { st("mutluluk", 5); st("zeka", 2); alNot(6); return { m: "Öğretmen kâğıtları karıştırıp okudu. En yüksek not seninkiydi.", t: "iyi" }; } st("mutluluk", -5); return "Çok çalıştın ama orta bir not aldın. Kimse bir şey söylemedi, bu daha kötüydü."; } },
    { a: "Gülüp geç", f: () => { st("mutluluk", -1); return "Güldün. Akşam yatakta yeniden düşündün."; } },
    { a: "Ailene söyle, müdürü arasınlar", f: () => { S.karma -= 3; alArk(-6); st("mutluluk", 1); return "Çocuk özür diledi. Ertesi gün teneffüste yanın boştu."; } } ] },
  { id: "al-otobus", w: 2, k: alK("varlikli", 9, 16, (s) => s.okul), b: "Şoför mü, otobüs mü?", m: "Seni okula her gün şoför bırakıyor. Arkadaşların otobüste olanları anlatıp gülüyor, sen dinliyorsun.", s: [
    { a: "Yarın ben de otobüse bineceğim", f: () => { st("mutluluk", 5); alArk(5); return { m: "Ayakta gittin, iki kez kapıya sıkıştın. Teneffüste anlatacak bir şeyin vardı.", t: "iyi" }; } },
    { a: "Arabayla devam", f: () => { st("mutluluk", 1); return "Yol sessiz ve serin geçti. Şoför radyoda senin kanalını açtı."; } } ] },
  { id: "al-uyku", w: 2, k: alK("varlikli", 6, 13), b: "Hafta sonu programı", m: "Piyano, tenis, İngilizce… Hafta sonu programın evdeki büyüklerinkinden dolu.", s: [
    { a: "Piyanoya devam", f: () => { st("zeka", 3); return "Yıl sonunda küçük bir salonda çaldın. Bir yerde takıldın, kimse anlamadı."; } },
    { a: "Tenise devam", f: () => { st("saglik", 3); st("gorunus", 1); return "Servisin düzeldi. Topların yarısı hâlâ komşunun bahçesinde."; } },
    { a: "Sokakta oynamak istiyorum", f: () => { st("mutluluk", 6); if (sans(0.6)) arkadasEkle(); return "Dizlerin yara içinde, yüzün gülerek döndün."; } } ] },
  { id: "al-sofra", w: 1.5, k: alK("varlikli", 8, 16, alIki), f: () => { st("mutluluk", -2); return "On iki kişilik masada akşam yemeğini tek başına yedin. Annenle baban pazar günü bunu telafi etti."; } },
  { id: "al-anahtar", w: 14, k: (s) => s.sinif === "varlikli" && s.yas >= 18 && s.yas <= 20 && !s.hapis && !s.asker && !s.bayrak.alanah && aileBuyuk().length > 0, b: "Kutunun içindeki", m: () => `${alB().ad} küçük bir kutu uzattı. İçinden bir araba anahtarı çıktı. "On sekiz yaşına borcumuzdu" dedi.`, s: [
    { a: "Anahtarı al", f: () => { S.bayrak.alanah = 1; st("mutluluk", 9); if (!S.ehliyet) { S.aileD.anahtar = 1; return "Anahtar çekmeceye kondu. Ehliyetini alınca araba senin."; } return { m: `${aileArabaVer()} kapının önünde duruyordu. Sigortası ve yakıtı artık sana ait.`, t: "iyi" }; } },
    { a: "Parasını isterim", f: () => { S.bayrak.alanah = 1; const n = fx(500000); para(n); yakin(alB(), -5); return `Kutuyu geri aldı, hesabına ${tl(n)} yatırdı. Yüzünden ne düşündüğü okunmuyordu.`; } },
    { a: "Kendi paramla alacağım", f: () => { S.bayrak.alanah = 1; S.karma += 3; alHep(12); st("mutluluk", 3); return { m: "Bir süre sana baktı, sonra elini omzuna koydu. O anahtar hâlâ onun masasında duruyor.", t: "iyi" }; } } ] },
  { id: "al-sirket", w: 6, k: (s) => s.sinif === "varlikli" && s.yas >= 22 && s.yas <= 32 && !s.hapis && !s.asker && !s.okul && !s.bayrak.alsir && !(s.is && s.is.id === "aileis") && aileBuyuk().some((p) => AL_PATRON.includes(p.meslek)), b: "Yeni masa", m: () => { const p = aileBuyuk().find((q) => AL_PATRON.includes(q.meslek)); return `${ek(p.ad, "in")} ofisine bir masa daha konmuş. Üstünde senin adın yazıyor.`; }, s: [
    { a: "Aile şirketinde başla", f: () => { S.bayrak.alsir = 1; const m = meslekBul("aileis"); if (S.is) isBirak(); S.is = { id: m.id, unvan: m.un[0], kurum: `${S.soyad} Şirketler Grubu`, sv: 0, maas: m.maas, perf: 55, yil: 0, yarim: false }; alHep(8); return { m: "İlk gün herkes ayağa kalktı. Kahveni kimin yapacağını sordular, kendin yaptın.", t: "iyi" }; } },
    { a: "Kendi yolumu çizeceğim", f: () => { S.bayrak.alsir = 1; alHep(-5); S.karma += 1; st("mutluluk", 5); return "Masa boş kaldı. Kapıdan çıkarken hafiflediğini hissettin."; } } ] },
);

/* ================= balondaki sözler ================= */
const AL_SOZ = {
  dar: ["Bu montun kolları uzun ama sıcak tutuyor.", "Sobanın yanındaki yer benim.", "Ay sonu gelince evde herkes az konuşuyor.", "Büyüyünce anneme kocaman bir mutfak alacağım.", "Simidin susamını sona saklıyorum."],
  varlikli: ["Evde saklambaç oynadık, beni hâlâ arıyorlar.", "Şoför bugün radyoyu bana bıraktı.", "Bu evde kaç oda var, hep sayıyı karıştırıyorum.", "Keşke bu akşam hep birlikte yesek."],
};
const _soz0 = snDusunce;
snDusunce = function () { if (S.yas >= 5 && S.yas < 18 && S.evde && !S.hapis && AL_SOZ[S.sinif] && S.st.mutluluk >= 35 && aileBuyuk().length && tohum(`als${snHayat()}${S.yas}|${snSozNo}`)() < 0.4) { const L = AL_SOZ[S.sinif]; return L[(S.yas + snSozNo) % L.length]; } return _soz0(); };

/* anne babanın işiyle ilgili sözler */
Object.assign(SH_MESLEK, {
  "inşaat işçisi": ["Altıncı kata tuğla çıkardık, asansör yarın gelecekmiş", "Bugün rüzgâr vardı, iskelede şarkı söyleyerek ısındık"], "temizlik görevlisi": ["Üç kat sildim, son basamakta biri çamurla geldi", "Bugün bir ofiste unutulmuş saksıyı suladım, kendine geldi"],
  hurdacı: ["Bir radyo buldum, çalışıyor. Satmaya kıyamadım", "Arabayı yokuş yukarı ittim, dizlerim konuşuyor"], pazarcı: ["Sabah dörtte haldeydim, akşama domates kalmadı", "Bağırmaktan sesim gitti, çay iyi gelir"], hamal: ["Bugün dördüncü kata çamaşır makinesi çıkardım", "Sırtım tutuldu ama iş bitti"],
  çoban: ["Kuzulardan biri kayboldu, dere kenarında buldum", "Hava güzeldi, sürü de uysaldı"], "tarla işçisi": ["Gün doğmadan tarladaydık, öğlene kadar iki sıra bitirdik"], "tekstil işçisi": ["Bugün üç yüz yaka diktim, gözümü kapatsam yaka görüyorum"], "apartman görevlisi": ["Üç numaranın musluğu, yedi numaranın ekmeği derken akşam oldu"],
  "tır şoförü": ["Sınırda altı saat bekledim, çayı orada demledik"], ustabaşı: ["Bant iki kez durdu, ikisinde de sigorta attı"], tekniker: ["Arıza kaydı on yedi, tornavida bir tane"],
  "iş insanı": ["Üç toplantı, bir havaalanı, sıfır öğle yemeği", "Bugün imza attım, hayırlısı"], müteahhit: ["Ruhsat işi uzadı, beton bekliyor", "Şantiyeyi gezdim, balkonlar güzel oldu"], "fabrika sahibi": ["Yeni makine geldi, kutusu evimizden büyük"], "otel sahibi": ["Bir misafir havuzun suyunu soğuk bulmuş, deniz kaç derece bilmiyor"],
  ihracatçı: ["Konteyner limanda, evrak yolda, ben ortadayım"], "holding yöneticisi": ["Bir sunum için iki sunum yaptık"], cerrah: ["Dokuz saat ayaktaydım ama iyi geçti", "Bugün bir aileye güzel haber verdim"], "iç mimar": ["Müşteri beyaz istedi, on dört beyaz gösterdim"], "galeri sahibi": ["Bir tablo sattım, asarken ben de özledim"],
});
