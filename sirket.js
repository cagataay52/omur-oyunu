"use strict";
/* Kendi işin: işletmeler artık yönetilen birer şirket. Eleman, şube, itibar, fiyat politikası,
   reklam, yönetici, vergi; yıl yıl ciro ve kâr; satış, kapatma ve çocuğa devir. */

/* Türler (2026 TL, yıllık): ciro şube başına olağan ciro, marj brüt kâr oranı, ideal şube başı çalışan sayısı,
   maas aylık eleman maaşı, kira aylık şube kirası, risk dalgalanma. */
const ISLETME_TUR = {
  bufe: { ad: "Büfe", ciro: 2400000, marj: 0.28, ideal: 1, maas: 28000, kira: 15000, risk: 0.12, reklam: 15000, simge: "dukkan" },
  kuafor: { ad: "Kuaför salonu", ciro: 2500000, marj: 0.65, ideal: 2, maas: 28000, kira: 20000, risk: 0.12, reklam: 20000 },
  firin: { ad: "Fırın", ciro: 5000000, marj: 0.4, ideal: 3, maas: 28000, kira: 25000, risk: 0.1, reklam: 25000 },
  kafe: { ad: "Kafe", ciro: 6000000, marj: 0.45, ideal: 4, maas: 30000, kira: 40000, risk: 0.2, reklam: 40000 },
  eticaret: { ad: "E-ticaret mağazası", ciro: 4000000, marj: 0.35, ideal: 2, maas: 30000, kira: 10000, risk: 0.3, reklam: 60000 },
  market: { ad: "Mahalle marketi", ciro: 14000000, marj: 0.2, ideal: 4, maas: 30000, kira: 50000, risk: 0.14, reklam: 40000 },
  restoran: { ad: "Restoran", ciro: 11000000, marj: 0.42, ideal: 7, maas: 32000, kira: 70000, risk: 0.22, reklam: 80000 },
  yazilim: { ad: "Yazılım şirketi", ciro: 8000000, marj: 0.85, ideal: 6, maas: 75000, kira: 35000, risk: 0.32, reklam: 120000, egitim: 4 },
  galeri: { ad: "Oto galeri", ciro: 30000000, marj: 0.13, ideal: 3, maas: 40000, kira: 60000, risk: 0.24, reklam: 100000 },
};
/* ISLETMELER (veri.js) satın alma listesidir; yeni türler eklenir. */
for (const [id, fiyat] of [["kuafor", 700000], ["firin", 1200000], ["restoran", 3500000], ["yazilim", 3000000]])
  if (!ISLETMELER.some((x) => x.id === id)) ISLETMELER.push({ id, ad: ISLETME_TUR[id].ad, fiyat, risk: ISLETME_TUR[id].risk });
ISLETMELER.sort((a, b) => a.fiyat - b.fiyat);

const yoneticiMaas = (v) => Math.max(40000, Math.round(islTur(v).maas * 1.5 + islTur(v).ciro * v.sube / 600));
const isletmeler = () => S.varlik.filter((v) => v.tip === "isletme");
const islTur = (v) => ISLETME_TUR[v.tur] || ISLETME_TUR.bufe;
const islFiyat = (v) => (ISLETMELER.find((x) => x.id === v.tur) || { fiyat: 1e6 }).fiyat;

/* Eski kayıtlardaki işletmeleri yeni alanlarla tamamlar. */
function isletmeKur(v) {
  if (v.sube) return v;
  const t = islTur(v);
  Object.assign(v, { sube: 1, calisan: Math.max(0, t.ideal - (sahipBasinda() ? 1 : 0)), itibar: 50, kalite: 55, fiyatP: "normal", yonetici: false, gecmis: [], kurulus: v.yil || S.dogum + S.yas, zararYil: 0, toplamKar: 0 });
  return v;
}
/* Sahibi işinin başında mı? Tam zamanlı işi, cezaevi ya da ileri yaş bunu engeller. */
function sahipBasinda() { return !S.hapis && !(S.is && !S.is.yarim) && S.yas < 75 && !(S.siyaset && S.siyaset.m >= 3); }

function isletmeHesap(v, ilk) {
  const t = islTur(v);
  const sahip = ilk && sahipBasinda() ? 1 : 0;
  const gereken = t.ideal * v.sube;
  const kadro = v.calisan + sahip + (v.yonetici ? 1 : 0);
  const kapasite = Math.min(1.1, kadro / Math.max(1, gereken));
  const fp = v.fiyatP === "ucuz" ? { talep: 1.15, marj: -0.06 } : v.fiyatP === "pahali" ? { talep: v.itibar >= 70 ? 0.95 : 0.82, marj: 0.08 } : { talep: 1, marj: 0 };
  let talep = (0.55 + v.itibar / 100 * 0.9) * (0.8 + v.kalite / 250) * fp.talep * (v.reklamYil === S.yas ? 1.12 : 1);
  if (v.sube > 1) talep *= 1 - Math.min(0.25, (v.sube - 1) * 0.04); // şubeler birbirinin müşterisini çeker
  return { t, sahip, gereken, kapasite, fp, talep };
}
function isletmeYili(f) {
  let gelir = 0, gider = 0;
  const notlar = [];
  isletmeler().forEach((v, i) => {
    isletmeKur(v);
    if (lokMu(v)) lokEs(v);
    const h = isletmeHesap(v, i === 0);
    const { t } = h, L = lokMu(v) ? lokEtki(v) : { ciro: 1, marj: 0, maas: 0, di: 0 };
    const sok = 1 + (Math.random() * 2 - 1) * t.risk;
    const ciro = t.ciro * v.sube * h.talep * Math.min(1, h.kapasite) ** 0.7 * sok * (typeof gundemTalep === "function" ? gundemTalep(v) : 1) * L.ciro;
    const marj = Math.max(0.03, t.marj + h.fp.marj + L.marj + (v.kalite - 55) / 900);
    const maliyet = ciro * (1 - marj) + v.calisan * t.maas * 12 + L.maas + v.sube * t.kira * 12 + (v.yonetici ? yoneticiMaas(v) * 12 : 0);
    let kar = ciro - maliyet;
    const vergi = kar > 0 ? kar * 0.22 : 0;
    kar -= vergi;
    /* itibar ve kalite */
    let di = (v.kalite - 55) / 15 + (h.kapasite < 0.8 ? -6 : h.kapasite >= 1 ? 2 : -1) + rnd(-3, 3);
    if (!h.sahip && !v.yonetici && i === 0) di -= 3;
    if (v.fiyatP === "ucuz") di += 1;
    di += L.di;
    v.itibar = kis(Math.round(v.itibar + di));
    v.kalite = kis(Math.round(v.kalite - 2));
    v.ciro = Math.round(ciro / 1) / 1; v.kar = Math.round(kar);
    v.gecmis = [...(v.gecmis || []), { y: S.dogum + S.yas, ciro: Math.round(ciro), kar: Math.round(kar) }].slice(-12);
    v.toplamKar = (v.toplamKar || 0) + kar;
    if (lokMu(v)) notlar.push(...lokYilSonu(v));
    v.deger = Math.max(islFiyat(v) * 0.3 * v.sube, Math.max(0, kar) * 3.5 + islFiyat(v) * 0.5 * v.sube) / 1;
    if (kar >= 0) { gelir += kar * f; v.zararYil = 0; rozetVer("patron"); }
    else { gider += -kar * f; v.zararYil = (v.zararYil || 0) + 1; }
    notlar.push(`${v.ad}${v.sube > 1 ? ` (${v.sube} şube)` : ""}: ciro ${tl(ciro * f)}, ${kar >= 0 ? `net kâr ${tl(kar * f)}` : `zarar ${tl(-kar * f)}`}.`);
    if (v.zararYil >= 3 && sans(0.35)) { v.sil = 1; st("mutluluk", -14); notlar.push(`${v.ad} üst üste zarar edince battı. Kepenkleri indirdin; borçlar sana kaldı.`); gider += islFiyat(v) * 0.15 * f; }
    if (kar > t.ciro * 0.25 && v.sube >= 3) rozetVer("zincir");
  });
  S.varlik = S.varlik.filter((v) => !v.sil);
  return { gelir, gider, notlar };
}
/* Çocuğa devredilmiş işletme: çocuğun geliri. */
function devirliYili(c) {
  const v = c.isletme;
  if (!v) return;
  const t = ISLETME_TUR[v.tur] || ISLETME_TUR.bufe;
  const r = t.ciro * v.sube * (0.55 + v.itibar / 100 * 0.9) * t.marj * (1 + (Math.random() * 2 - 1) * t.risk) - v.sube * t.kira * 12 - v.calisan * t.maas * 12;
  v.itibar = kis(v.itibar + Math.round((c.zeka - 50) / 12 + rnd(-3, 3)));
  c.maas = Math.max(15000, Math.round(r / 12));
  if (r < 0 && sans(0.08)) { kayit(`${ek(c.ad, "e")} devrettiğin ${v.ad} kapandı. ${c.ad} çok üzgün.`, "kotu"); c.isletme = null; c.isId = null; c.issiz = 1; c.meslek = "işsiz"; yakin(c, -5); }
}

/* ---- sayfalar ---- */
function karGrafik(v) {
  const g = v.gecmis || [];
  if (g.length < 2) return "";
  const m = Math.max(1, ...g.map((x) => Math.abs(x.kar)));
  return `<div class="isl-grafik">${g.map((x) => `<i class="${x.kar >= 0 ? "art" : "eks"}" style="height:${Math.max(4, Math.round(Math.abs(x.kar) / m * 100))}%" title="${x.y}: ${tl(x.kar * S.fiyat)}"></i>`).join("")}</div><div class="isl-grafik-alt"><span>${g[0].y}</span><span>Yıllık net kâr</span><span>${g[g.length - 1].y}</span></div>`;
}
function isletmeYonet(v) {
  if (!S.varlik.includes(v)) return isletmeSayfasi();
  isletmeKur(v);
  const t = islTur(v);
  const ilk = isletmeler()[0] === v;
  const h = isletmeHesap(v, ilk);
  const kadroD = `${v.calisan} eleman${h.sahip ? " + sen" : ""}${v.yonetici ? " + yönetici" : ""}`;
  const kutu = (a, d, c) => `<div><span class="etiket">${a}</span><b${c ? ` class="${c}"` : ""}>${d}</b></div>`;
  let x = `<div class="isl-bas"><b>${esc(v.ad)}</b><small>${t.ad} · ${S.dogum + S.yas - (v.kurulus || v.yil)} yıllık · ${v.sube} şube</small></div>`;
  x += `<div class="beden-kart">${kutu("Son yıl ciro", v.ciro != null ? kisaTL(v.ciro * S.fiyat) : "Henüz yok")}${kutu("Son yıl net kâr", v.kar != null ? kisaTL(v.kar * S.fiyat) : "Henüz yok", v.kar == null ? "" : v.kar >= 0 ? "iyi" : "kotu")}${kutu("Kadro", `${kadroD}`, h.kapasite < 0.85 ? "kotu" : h.kapasite > 1.05 ? "orta" : "iyi")}${kutu("Piyasa değeri", kisaTL(v.deger * S.fiyat))}</div>`;
  x += `<span class="etiket">İtibar · ${v.itibar}</span>${bar(v.itibar, "yak")}<span class="etiket">Dükkân ve hizmet kalitesi · ${v.kalite}</span>${bar(v.kalite)}`;
  x += karGrafik(v);
  if (!h.sahip && !v.yonetici && ilk) x += `<p class="not"><b>İşinin başında değilsin.</b> ${S.is && !S.is.yarim ? "Tam zamanlı çalıştığın için" : "Şu an"} işletmeyle ilgilenemiyorsun; itibar düşüyor. Bir yönetici tutmayı düşün.</p>`;
  else x += `<p class="not">Bu kadro için ${h.gereken} kişi gerekir${h.sahip ? " (sen de tezgâhtasın)" : ""}. Eksik kadro müşteri kaçırır, fazlası maaş yükü olur.</p>`;
  const L = [];
  if (!v.lok) L.push(satir({ a: "Eleman al", d: `Aylık ${tl(fx(t.maas))}`, f: () => yap(() => { v.calisan++; return `${v.ad} için yeni bir eleman işe aldın: ${adSec(sec(["E", "K"]))}.`; }) }));
  if (!v.lok && v.calisan > 0) L.push(satir({ a: "Eleman çıkar", d: "Tazminat öder, maaş yükünden kurtulursun", f: () => yap(() => { v.calisan--; para(-fx(t.maas * 3)); v.itibar = kis(v.itibar - 2); return `Bir elemanı işten çıkardın; ${tl(fx(t.maas * 3))} tazminat ödedin.`; }) }));
  L.push(v.yonetici
    ? satir({ a: "Yöneticiyi çıkar", d: "İşin başına kendin geçersin", f: () => yap(() => { v.yonetici = false; return "Yöneticiyle yollarınızı ayırdın."; }) })
    : satir({ a: "Yönetici tut", d: `Aylık ${tl(fx(yoneticiMaas(v)))} · sen olmadan da işler yürür`, f: () => yap(() => { v.yonetici = true; return `${v.ad} için deneyimli bir müdür tuttun.`; }) }));
  const fpAd = { ucuz: "Ucuz · daha çok müşteri, düşük kâr", normal: "Piyasa fiyatı", pahali: "Pahalı · az müşteri, yüksek kâr (itibar yüksekse iyi çalışır)" };
  if (!v.lok) for (const k of ["ucuz", "normal", "pahali"]) L.push(satir({ a: `Fiyat: ${{ ucuz: "ucuz", normal: "normal", pahali: "pahalı" }[k]}`, d: fpAd[k], kapali: v.fiyatP === k ? "Şu anki fiyat politikan" : null, f: () => yap(() => { v.fiyatP = k; return `${v.ad} fiyat listesini değiştirdin.`; }) }));
  L.push(satir({ a: "Reklam ver", d: `${tl(fx(t.reklam * v.sube))} · bu yıl müşteri artar`, kapali: v.reklamYil === S.yas ? "Bu yıl reklam verdin" : S.para < fx(t.reklam * v.sube) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(t.reklam * v.sube)); v.reklamYil = S.yas; v.itibar = kis(v.itibar + 3); return sec([`${v.ad} için sosyal medyada reklam verdin.`, `Mahalleye ${v.ad} broşürleri dağıttırdın.`, `Yerel radyoda ${v.ad} reklamı çıktı.`]); }) }));
  const yenileme = fx(islFiyat(v) * 0.2 * v.sube);
  L.push(satir({ a: "Dükkânı yenile", d: `${tl(yenileme)} · kalite artar`, kapali: v.yenileYil && S.yas - v.yenileYil < 3 ? "Yakın zamanda yeniledin" : S.para < yenileme ? "Paran yetmiyor" : null, f: () => yap(() => { para(-yenileme); v.yenileYil = S.yas; v.kalite = kis(v.kalite + 30); v.itibar = kis(v.itibar + 4); return `${v.ad} baştan aşağı yenilendi; yeni tabelası uzaktan görünüyor.`; }) }));
  const subeF = fx(islFiyat(v) * 0.85);
  const subeEngel = v.itibar < 55 ? "İtibarın en az 55 olmalı" : v.sube >= 2 && !v.yonetici ? "Önce bir yönetici tut" : S.para < subeF ? `${tl(subeF - S.para)} eksiğin var` : null;
  L.push(satir({ a: "Yeni şube aç", d: `${tl(subeF)} · ${t.ideal} eleman daha gerekir`, kapali: subeEngel, f: () => yap(() => { para(-subeF); v.sube++; v.calisan += t.ideal; st("mutluluk", 5); return { m: `${v.ad} ${v.sube}. şubesini açtı! ${t.ideal} kişiyi daha işe aldın.`, t: "iyi" }; }) }));
  if (v.sube > 1) L.push(satir({ a: "Bir şubeyi kapat", d: "Kira ve maaş yükü azalır", f: () => yap(() => { v.sube--; v.calisan = Math.max(0, v.calisan - t.ideal); para(Math.round(islFiyat(v) * 0.25 * S.fiyat)); return "Bir şubenin kepenklerini indirdin; demirbaşları sattın."; }) }));
  const cs = canli("cocuk").filter((c) => c.yas >= 20 && !c.isletme && !c.sir);
  const D = [];
  const teklif = Math.round(v.deger * S.fiyat * (0.85 + Math.random() * 0.25));
  D.push(satir({ a: "İşletmeyi sat", d: `Alıcının teklifi ${tl(teklif)}`, f: () => sor({ b: "İşletmeyi sat", m: `${v.ad} için ${tl(teklif)} teklif var. Satıyor musun?`, s: [{ a: "Sat", ana: true, f: () => { S.varlik = S.varlik.filter((z) => z !== v); para(teklif); st("mutluluk", 3); sayfaKapat(); return { m: `${v.ad} el değiştirdi. Hesabına ${tl(teklif)} geçti.`, t: "para" }; } }, { a: "Vazgeç" }] }) }));
  for (const c of cs) D.push(satir({ a: `${ek(c.ad, "e")} devret`, d: c.isId ? `Şu an ${c.meslek}` : "Şu an işsiz", f: () => sor({ b: "Devir", m: `${v.ad} artık ${ek(c.ad, "in")} olacak. Kârı da ona kalır.`, s: [{ a: "Devret", ana: true, f: () => { S.varlik = S.varlik.filter((z) => z !== v); c.isletme = v; c.isId = null; c.issiz = 0; c.okuyor = 0; c.meslek = `${t.ad.toLocaleLowerCase("tr")} sahibi`; c.maas = Math.max(15000, Math.round((v.kar || 0) / 12)); yakin(c, 15); st("mutluluk", 6); sayfaKapat(); return { m: `${v.ad} tabelasına ${ek(c.ad, "in")} adını da yazdırdın. Artık işin başında o var.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) }));
  D.push(satir({ a: "Kapat", cls: "tehlike", d: "Demirbaşları satarsın", f: () => sor({ b: "Kapat", m: `${ek(v.ad, "i")} kapatmak istediğine emin misin?`, s: [{ a: "Kapat", f: () => { const n = Math.round(islFiyat(v) * 0.25 * v.sube * S.fiyat); S.varlik = S.varlik.filter((z) => z !== v); para(n); st("mutluluk", -8); sayfaKapat(); return { m: `${ek(v.ad, "i")} kapattın; demirbaşlardan ${tl(n)} kurtardın.`, t: "kotu" }; } }, { a: "Vazgeç" }] }) }));
  return { b: v.ad, h: x + bolum("Yönetim", L.join("")) + bolum("Sahiplik", D.join("")) };
}
function isletmeSayfasi() {
  let h = "";
  const benim = isletmeler();
  if (benim.length) h += bolum("İşletmelerin", benim.map((v) => { isletmeKur(v); return satir({ a: v.ad, d: `${v.sube} şube · itibar ${v.itibar}${v.kar != null ? ` · son yıl ${v.kar >= 0 ? "kâr" : "zarar"} ${kisaTL(Math.abs(v.kar) * S.fiyat)}` : ""}`, r: kisaTL(v.deger * S.fiyat), f: () => sayfaAc(() => isletmeYonet(v)) }); }).join(""));
  h += `<p class="not">Her işletmenin cirosu itibara, kaliteye, kadroya ve fiyat politikana bağlıdır. İşinin başında durursan sen de çalışırsın; tam zamanlı bir işin varsa bir yönetici gerekir. Kârdan %22 vergi kesilir.</p>`;
  h += bolum("Ne kuracaksın?", ISLETMELER.map((x) => {
    const t = ISLETME_TUR[x.id] || {};
    const f = fx(x.fiyat);
    const tahmin = t.ciro ? (t.ciro * t.marj - Math.max(0, t.ideal - 1) * t.maas * 12 - t.kira * 12) * 0.78 : 0;
    const engel = S.yas < 20 ? "En az 20 yaşında olmalısın" : t.egitim && S.egitim < t.egitim ? "Üniversite mezunu olmalısın" : S.para < f ? `${tl(f - S.para)} eksiğin var` : null;
    return satir({ a: x.ad, d: `Risk ${x.risk > 0.25 ? "yüksek" : x.risk > 0.15 ? "orta" : "düşük"} · ${t.ideal} kişilik kadro · yıllık kâr ~${kisaTL(fx(Math.max(0, tahmin)))}`, r: tl(f), kapali: engel, f: () => yap(() => {
      if (S.para < f) return "Sermayen yetmiyor.";
      para(-f);
      const ad = `${sec([S.soyad, S.ad, "Yıldız", "Bereket", "Anadolu", "Güven", "Lezzet", "Kardelen"])} ${x.ad}`;
      const v = isletmeKur({ tip: "isletme", tur: x.id, ad, deger: f / S.fiyat, yil: S.dogum + S.yas });
      S.varlik.push(v);
      if (lokMu(v)) lokKur(v, true);
      st("mutluluk", 6);
      sayfaKapat();
      setTimeout(() => sayfaAc(() => isletmeYonet(v)), 0);
      return { m: `${ad} açıldı! Açılışta lokma dağıttın.`, t: "iyi" };
    }) });
  }).join(""));
  return { b: "Kendi işin", h };
}

/* ---- olaylar ---- */
const islSec = () => { const l = isletmeler(); const v = sec(l); S._isl = S.varlik.indexOf(v); isletmeKur(v); return v; };
const islAl = () => S.varlik[S._isl] && S.varlik[S._isl].tip === "isletme" ? S.varlik[S._isl] : isletmeler()[0];
const islVar = () => S.varlik.some((v) => v.tip === "isletme");
OLAYLAR.push(
  { id: "i-vergi", w: 1.5, k: islVar, b: "Vergi denetimi", m: () => `Maliye müfettişleri ${ek(islSec().ad, "in")} defterlerini incelemeye geldi.`, s: [
    { a: "Defterler temiz, buyurun", f: () => { const v = islAl(); if (sans(0.75)) return `Müfettişler ${ek(v.ad, "in")} defterlerinde bir şey bulamadı.`; const n = fx(rnd(40, 160) * 1000) * v.sube; para(-n); return { m: `Birkaç eksik fatura çıktı; ${tl(n)} vergi cezası ödedin.`, t: "kotu" }; } },
    { a: "Müfettişe zarf uzat", cls: "tehlike", f: () => { const v = islAl(); if (sans(0.5)) { para(-fx(50000)); return "Müfettiş zarfı aldı, denetim beş dakikada bitti."; } S.sabika++; para(-fx(400000)); v.itibar = kis(v.itibar - 15); return { m: "Müfettiş rüşvet teklifini tutanağa geçirdi. Hem ağır ceza ödedin hem adın gazetelere çıktı.", t: "kotu" }; } },
  ] },
  { id: "i-rakip", w: 1.5, k: islVar, b: "Karşıya rakip açıldı", m: () => `${ek(islSec().ad, "in")} tam karşısına büyük bir zincir şube açtı. Açılışta her şeyi yarı fiyatına satıyorlar.`, s: [
    { a: "Fiyatları düşür", f: () => { const v = islAl(); v.fiyatP = "ucuz"; v.itibar = kis(v.itibar + 2); return "Sen de fiyatları indirdin; müşterilerin sana sadık kaldı ama kâr marjın eridi."; } },
    { a: "Kaliteyle fark yarat", f: () => { const v = islAl(); para(-fx(islFiyat(v) * 0.1)); v.kalite = kis(v.kalite + 15); return "Ürünlerini ve hizmetini bir üst seviyeye taşıdın."; } },
    { a: "Bir şey yapma", f: () => { const v = islAl(); v.itibar = kis(v.itibar - 10); return "Müşterilerinin bir kısmı karşıya kaydı."; } },
  ] },
  { id: "i-calisan-hirsiz", w: 1.2, k: () => isletmeler().some((v) => v.calisan > 0), f: () => { const v = sec(isletmeler().filter((v) => v.calisan > 0)); const n = fx(rnd(20, 120) * 1000); para(-n); v.calisan--; return { m: `${ek(v.ad, "in")} kasasından aylardır para çalan elemanı yakaladın; ${tl(n)} gitmiş. Kovdun.`, t: "kotu" }; } },
  { id: "i-viral", w: 1.2, k: islVar, f: () => { const v = islSec(); v.itibar = kis(v.itibar + 14); st("mutluluk", 4); return { m: `Ünlü bir yemek blogcusu ${ek(v.ad, "i")} övdü; video milyonlarca izlendi. Kapıda kuyruk var!`, t: "iyi" }; } },
  { id: "i-kotu-yorum", w: 1.2, k: islVar, f: () => { const v = islSec(); v.itibar = kis(v.itibar - 10); return { m: `${v.ad} hakkında internette kötü bir yorum yayıldı: \"Hizmet berbat, fiyat kazık.\"`, t: "kotu" }; } },
  { id: "i-denetim", w: 1, k: () => isletmeler().some((v) => ["kafe", "restoran", "firin", "bufe"].includes(v.tur)), f: () => { const v = sec(isletmeler().filter((v) => ["kafe", "restoran", "firin", "bufe"].includes(v.tur))); if (v.kalite >= 50) return `Belediye zabıtası ${ek(v.ad, "i")} denetledi; her şey yolunda çıktı.`; const n = fx(60000); para(-n); v.itibar = kis(v.itibar - 6); return { m: `Gıda denetiminde ${ek(v.ad, "de")} eksikler bulundu; ${tl(n)} ceza ve üç gün kapatma.`, t: "kotu" }; } },
  { id: "i-kira", w: 1.2, k: islVar, b: "Kira zammı", m: () => `${ek(islSec().ad, "in")} dükkân sahibi kirayı ikiye katlamak istiyor.`, s: [
    { a: "Kabul et", f: () => { const v = islAl(); para(-fx(islTur(v).kira * 6)); return "Pazarlık yapamadın; kira farkını ödüyorsun."; } },
    { a: "Pazarlık yap", f: () => { const v = islAl(); if (sans(0.5 + S.st.zeka / 300)) return "Ev sahibini yarı zamma razı ettin."; v.itibar = kis(v.itibar - 6); para(-fx(islTur(v).kira * 8)); return "Pazarlık uzadı; dükkân sahibi mahkemeye gitti. Hem masraf hem zam."; } },
    { a: "Yer değiştir", f: () => { const v = islAl(); para(-fx(islFiyat(v) * 0.15)); v.itibar = kis(v.itibar - 8); v.kalite = kis(v.kalite + 10); return "Yeni ve daha geniş bir dükkâna taşındın; eski müşterilerin bir kısmı yeni yeri bulamadı."; } },
  ] },
  { id: "i-satin-alma", w: 1, k: () => isletmeler().some((v) => v.itibar >= 65 && (v.kar || 0) > 0), b: "Satın alma teklifi", m: () => { const v = sec(isletmeler().filter((v) => v.itibar >= 65 && (v.kar || 0) > 0)); S._isl = S.varlik.indexOf(v); S._islT = Math.round(v.deger * S.fiyat * (1.3 + Math.random() * 0.5)); return `Büyük bir şirket ${ek(v.ad, "i")} satın almak istiyor: ${tl(S._islT)} teklif ediyorlar.`; }, s: [
    { a: "Sat", f: () => { const v = islAl(); S.varlik = S.varlik.filter((z) => z !== v); para(S._islT); st("mutluluk", 8); return { m: `${v.ad} için el sıkıştınız. Hesabına ${tl(S._islT)} geçti.`, t: "iyi" }; } },
    { a: "Satmam, büyüteceğim", f: () => { const v = islAl(); v.itibar = kis(v.itibar + 2); st("mutluluk", 2); return "Teklifi geri çevirdin. \"Bu tabela benim emeğim\" dedin."; } },
  ] },
  { id: "i-buyuk-siparis", w: 1, k: () => isletmeler().some((v) => ["firin", "restoran", "yazilim", "eticaret", "kafe"].includes(v.tur)), b: "Büyük sipariş", m: () => { const v = sec(isletmeler().filter((v) => ["firin", "restoran", "yazilim", "eticaret", "kafe"].includes(v.tur))); S._isl = S.varlik.indexOf(v); return v.tur === "yazilim" ? `Bir banka ${ek(v.ad, "den")} mobil uygulama istiyor. İş büyük ama teslim süresi çok kısa.` : `Bir fabrika ${ek(v.ad, "den")} her gün 300 kişilik yemek ve ikram istiyor.`; }, s: [
    { a: "Kabul et", f: () => { const v = islAl(); const t = islTur(v); if (v.calisan + 1 >= t.ideal * v.sube && sans(0.7)) { const n = fx(t.ciro * 0.12); para(n); v.itibar = kis(v.itibar + 6); return { m: `Siparişi zamanında teslim ettin; ${tl(n)} kazandın.`, t: "iyi" }; } v.itibar = kis(v.itibar - 10); return { m: "Kadron yetmedi; teslimatlar gecikti, müşteri sözleşmeyi feshetti.", t: "kotu" }; } },
    { a: "Kapasitemiz yetmez", f: () => "Siparişi kibarca geri çevirdin." },
  ] },
  { id: "i-eleman-istifa", w: 1, k: () => isletmeler().some((v) => v.calisan > 1), b: "Usta eleman gidiyor", m: () => { const v = sec(isletmeler().filter((v) => v.calisan > 1)); S._isl = S.varlik.indexOf(v); return `${ek(v.ad, "in")} en iyi elemanı rakipten daha yüksek maaş teklifi aldı.`; }, s: [
    { a: "Maaşına zam yap", f: () => { const v = islAl(); para(-fx(islTur(v).maas * 4)); v.kalite = kis(v.kalite + 3); return "Zam yaptın; eleman kaldı ve sana minnettar."; } },
    { a: "Gitsin", f: () => { const v = islAl(); v.calisan--; v.kalite = kis(v.kalite - 8); return "Eleman gitti; yerine birini bulana kadar işler aksadı."; } },
  ] },
);
