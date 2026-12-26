"use strict";
/* Çocukların kendi hayatı: okul başarısı, ergenlik, üniversite, iş ve terfi, işsizlik,
   evlilik ve boşanma, gerçek torunlar, yaşlılıkta ilgi ya da vefasızlık, vasiyet. */

const OZEL_OKUL = 250000, UNI_DESTEK = 120000;
const SINIF_AD = (y) => (y <= 9 ? `${y - 5}. sınıf` : y <= 13 ? `${y - 5}. sınıf` : `Lise ${y - 13}`);

/* Okul notu: zekâ, aile ilgisi ve özel okul/ders desteğiyle oluşur. */
function cocukNotu(c) {
  const hedef = c.zeka * 0.6 + (c.yakinlik - 50) * 0.22 + 22 + (c.ozelOkul ? 8 : 0) + (c.dersY || 0) * 6 + (c.asi || 0) * -5;
  c.not = kis(Math.round((c.not == null ? hedef : c.not * 0.5 + hedef * 0.5) + rnd(-6, 6)));
  c.dersY = 0;
}
const notAd = (n) => (n >= 85 ? "Takdir alıyor" : n >= 70 ? "Teşekkür alıyor" : n >= 50 ? "Ortalama" : n >= 35 ? "Notları zayıf" : "Sınıfta kalma tehlikesi");

function cocukBuyut(c) {
  const yil = S.dogum + S.yas;
  if (c.yas === 6) { c.not = null; cocukNotu(c); kayit(`${c.ad} okula başladı. İlk gün ağlamadı, sen ağladın.`); }
  if (c.yas > 6 && c.yas < 18) cocukNotu(c);
  if (c.yas < 12) yakin(c, 1);
  if (c.yas === 14 && c.not != null) kayit(`${c.ad} ortaokulu bitirdi; ${c.not >= 75 ? "iyi bir Anadolu lisesine yerleşti" : c.not >= 45 ? "mahalledeki liseye yerleşti" : "meslek lisesine yerleşti"}.`, c.not >= 75 ? "iyi" : "olay");
  /* ergenlik: ilgisizlik ve düşük yakınlık dert getirir */
  if (c.yas >= 13 && c.yas <= 18 && c.yakinlik < 40 && sans(0.22)) {
    c.asi = (c.asi || 0) + 1;
    kayit(`${c.ad} ${sec(["okulu kırıp arkadaşlarıyla internet kafede yakalandı", "gece eve gelmedi; sabaha karşı telefonu açtı", "okulda kavgaya karıştı; disiplin cezası aldı", "cebinde sigara paketiyle yakalandı", "seninle tek kelime konuşmuyor; odasından çıkmıyor"])}.`, "kotu");
    st("mutluluk", -3);
  }
  if (c.yas === 18) {
    c.ozelOkul = false;
    const ok = (c.not != null ? c.not * 0.65 + c.zeka * 0.35 : c.zeka) + (c.dershane ? 8 : 0) + rnd(-12, 12);
    if (ok > 58) { const b = sec(BOLUMLER.filter((b) => !b.onlisans && b.taban < 240 + ok * 3.2)) || sec(BOLUMLER.filter((b) => !b.onlisans)); c.egitim = 5; c.bolum = b.id; c.okuyor = b.sure || 4; kayit(`${c.ad} üniversiteyi kazandı: ${bolumAd(c.bolum)}.`, "iyi"); st("mutluluk", 5); yakin(c, 4); }
    else if (ok > 38) { c.egitim = 4; c.bolum = sec(BOLUMLER.filter((b) => b.onlisans)).id; c.okuyor = 2; kayit(`${c.ad} bir ön lisans programına yerleşti: ${bolumAd(c.bolum)}.`); }
    else { c.egitim = 3; c.okuyor = 0; c.issiz = 1; kayit(`${c.ad} liseyi bitirdi; üniversite sınavında istediğini alamadı.`); }
    c.dershane = 0;
  } else if (c.okuyor > 0 && c.yas > 18) {
    c.okuyor--;
    if (c.okuyor === 0) { c.issiz = 1; kayit(`${c.ad} ${c.egitim >= 5 ? "üniversiteden" : "okulundan"} mezun oldu! Keplerini havaya attılar.`, "iyi"); st("mutluluk", 6); }
  }
  /* iş hayatı */
  if (c.isletme) { if (typeof devirliYili === "function") devirliYili(c); }
  else if (c.sir) { /* aile şirketinde çalışıyor: aisir.js */ }
  else if (c.yas >= 18 && !c.okuyor && !c.isId && c.yas < 60) {
    if (sans(0.38 + (c.egitim || 3) * 0.06 + c.zeka / 500)) cocukIseGir(c);
    else if (c.yas >= 25 && c.issiz && sans(0.2)) kayit(`${c.ad} hâlâ iş arıyor; ${sec(["her gün özgeçmiş gönderiyor", "mülakatlardan eli boş dönüyor", "evde moral bozukluğuyla oturuyor"])}.`, "kotu");
  } else if (c.isId && c.yas < 65) {
    const m = meslekBul(c.isId);
    c.kidem = (c.kidem || 0) + 1; c.tk = (c.tk || 0) + 1;
    if (m && m.un && (c.unvanI || 0) < m.un.length - 1 && c.tk >= 4 && sans(0.1 + c.zeka / 1000)) {
      c.unvanI = (c.unvanI || 0) + 1; c.tk = 0; c.maas = Math.round((c.maas || m.maas) * 1.25); c.meslek = m.un[c.unvanI].toLocaleLowerCase("tr");
      kayit(`${c.ad} terfi etti; artık ${c.meslek}.`, "iyi"); st("mutluluk", 3);
    } else if (sans(0.035)) {
      kayit(`${c.ad} çalıştığı yerden çıkarıldı. ${c.evli ? "Ailesini düşünüp geceleri uyuyamıyor." : "Bir süre sana geri dönmek zorunda kalabilir."}`, "kotu");
      c.isId = null; c.issiz = 1; c.meslek = "işsiz"; st("mutluluk", -3);
    } else c.maas = Math.round((c.maas || (m ? m.maas : 30000)) * 1.01);
  }
  if (c.isId && c.yas >= 65 && !c.sir) { c.emekli = 1; c.isId = null; c.meslek = "emekli"; kayit(`${c.ad} emekli oldu. Zaman ne çabuk geçti.`); }
  /* yurt dışı */
  if (!c.yurtdisi && c.egitim >= 5 && c.isId && c.yas >= 24 && c.yas <= 40 && sans(0.015)) {
    c.yurtdisi = sec(["Berlin", "Amsterdam", "Londra", "Toronto", "Viyana", "Münih", "Dubai", "Stockholm"]);
    kayit(`${c.ad} ${ek(c.yurtdisi, "de")} bir iş buldu ve taşındı. Havalimanında uzun uzun sarıldınız.`, "olay"); yakin(c, -5); st("mutluluk", -3);
  }
  /* evlilik ve boşanma */
  if (!c.evli && c.yas >= 24 && c.yas <= 45 && sans(c.yas < 34 ? 0.12 : 0.04)) { cocukEvlen(c); kayit(`${c.ad}, ${c.esAd} ile sade bir nikâhla evlendi. Nikâh şahidi sen oldun.`, "iyi"); st("mutluluk", 6); }
  else if (c.evli && sans(0.012)) { kayit(`${c.ad} ile ${c.esAd} boşandı. ${c.torunlar && c.torunlar.length ? "En çok torunlar üzüldü." : ""}`.trim(), "kotu"); c.evli = 0; c.bosandi = 1; c.esAd = null; st("mutluluk", -4); }
  /* torunlar */
  if (c.evli && c.yas >= 24 && c.yas <= 42 && (c.torunlar || []).length < 3 && sans((c.torunlar || []).length ? 0.12 : 0.28)) {
    const t = torunDogdu(c);
    kayit(`${c.ad} ${t.cins === "E" ? "bir oğlan" : "bir kız"} bebek sahibi oldu: ${t.ad}! Artık ${S.torun > 1 ? S.torun + " torunun" : "bir torunun"} var.`, "iyi");
  }
  /* yaşlılıkta: ilgili ya da vefasız evlat */
  if (S.yas >= 62 && c.yas >= 25) {
    if (c.yakinlik >= 62 && sans(0.3)) { st("mutluluk", 4); st("saglik", 1); kayit(`${c.ad} ${c.yurtdisi ? `${ek(c.yurtdisi, "den")} gelip bir hafta kaldı` : sec(["ilaçlarını alıp evini temizledi", "seni hastane kontrolüne götürdü", "pazar kahvaltısına geldi, torunları da getirdi", "evine yeni bir koltuk aldı"])}.`, "iyi"); }
    else if (c.yakinlik < 25 && sans(0.3)) { st("mutluluk", -4); kayit(`${c.ad} ${sec(["bayramda bile aramadı", "doğum gününü unuttu", "aylardır uğramıyor", "telefonlarına dönmüyor"])}.`, "kotu"); }
    if (S.para < 0 && c.yakinlik >= 50 && c.isId && sans(0.5)) { const n = Math.round(Math.min(-S.para, fx(rnd(20, 80) * 1000))); para(n); kayit(`${c.ad} borçlarını duyunca sana ${tl(n)} gönderdi.`, "para"); }
  }
}
function cocukIseGir(c) {
  const uy = MESLEKLER.filter((m) => m.eg <= (c.egitim || 3) && (!m.bolum || m.bolum.includes(c.bolum)) && !m.yasMax && !m.carpan && !m.secim);
  const alan = uy.filter((m) => m.bolum && m.bolum.includes(c.bolum));
  const ust = uy.filter((m) => m.eg >= (c.egitim || 3) - 1);
  const m = sec(alan.length && sans(0.8) ? alan : ust.length && sans(0.7) ? ust : uy.length ? uy : MESLEKLER.filter((m) => m.eg <= 1));
  c.isId = m.id; c.unvanI = 0; c.kidem = 0; c.maas = m.maas; c.issiz = 0; c.meslek = (m.un ? m.un[0] : m.ad).toLocaleLowerCase("tr");
  kayit(`${c.ad} ${sec(m.kurum || ["bir şirket"])} bünyesinde ${c.meslek} olarak işe başladı.`, "iyi");
  return m;
}
function cocukEvlen(c, ad) {
  const cins = c.cins === "E" ? "K" : "E";
  c.evli = 1; c.bosandi = 0; c.esAd = ad || adSec(cins); c.esSoyad = sec(SOYADLAR); c.esCins = cins;
  return c;
}
function torunDogdu(c) {
  c.torunlar = c.torunlar || [];
  const cins = sec(["E", "K"]);
  const dolu = new Set([S.ad, ...S.kisiler.map((p) => p.ad), ...c.torunlar.map((t) => t.ad)]);
  const havuz = (cins === "E" ? ADLAR_E : ADLAR_K).filter((a) => !dolu.has(a));
  const t = { ad: sec(havuz.length ? havuz : cins === "E" ? ADLAR_E : ADLAR_K), cins, dogum: S.dogum + S.yas };
  c.torunlar.push(t); c.torunSay = c.torunlar.length;
  S.torun = (S.torun || 0) + 1;
  st("mutluluk", 8);
  return t;
}
function cocukDurum(c) {
  const p = [];
  if (c.yas < 6) p.push(c.yas < 3 ? "Bebek" : "Anaokulunda");
  else if (c.yas < 18) p.push(`${SINIF_AD(c.yas)} · ${notAd(c.not ?? 50)}${c.ozelOkul ? " · özel okul" : ""}`);
  else if (c.okuyor) p.push(`${bolumAd(c.bolum)} öğrencisi`);
  else if (c.isletme) p.push(`${c.isletme.ad} sahibi${c.maas ? ` · ${kisaTL(c.maas * S.fiyat)}/ay` : ""}`);
  else if (c.isId || c.sir) p.push(`${c.meslek[0].toLocaleUpperCase("tr")}${c.meslek.slice(1)}${c.maas ? ` · ${kisaTL(c.maas * S.fiyat)}/ay` : ""}`);
  else if (c.emekli) p.push("Emekli");
  else p.push("İş arıyor");
  if (c.evli) p.push(`${c.esAd} ile evli`); else if (c.bosandi) p.push("Boşanmış");
  if (c.torunlar && c.torunlar.length) p.push(`${c.torunlar.length} çocuğu var`);
  if (c.yurtdisi) p.push(`${ek(c.yurtdisi, "de")} yaşıyor`);
  return p.join(" · ");
}
function cocukGider() {
  let g = 0;
  for (const c of canli("cocuk")) { if (c.ozelOkul && c.yas < 18) g += OZEL_OKUL; if (c.uniDestek && c.okuyor) g += UNI_DESTEK; }
  return g;
}

/* ---- kişi sayfasındaki çocuk eylemleri ---- */
function cocukEylemleri(c, bir) {
  const e = [];
  const k = "k" + c.id;
  if (c.yas >= 6 && c.yas < 18) {
    e.push(satir({ a: "Derslerine yardım et", d: `${notAd(c.not ?? 50)}`, kapali: S.bu[k + "ders"] ? "Bu yıl yeterince çalıştınız" : null, f: () => yap(() => { S.bu[k + "ders"] = 1; c.dersY = (c.dersY || 0) + 1; yakin(c, 4); return `${c.ad} ile ${sec(["kesirleri", "çarpım tablosunu", "fotosentezi", "Osmanlı tarihini", "İngilizce düzensiz fiilleri", "türevi"])} çalıştınız.`; }) }));
    if (c.yas >= 10) e.push(satir({ a: "Özel ders aldır", d: tl(fx(60000)), kapali: S.bu[k + "oz"] ? "Bu yıl aldırdın" : S.para < fx(60000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "oz"] = 1; para(-fx(60000)); c.dersY = (c.dersY || 0) + 2; if (c.yas >= 16) c.dershane = 1; return `${ek(c.ad, "e")} ${c.yas >= 16 ? "dershane ve özel ders" : "özel ders"} ayarladın.`; }) }));
    e.push(c.ozelOkul
      ? satir({ a: "Devlet okuluna aldır", d: `Yılda ${tl(fx(OZEL_OKUL))} tasarruf`, f: () => yap(() => { c.ozelOkul = false; yakin(c, -4); return `${ek(c.ad, "i")} özel okuldan aldın. Arkadaşlarından ayrıldığı için küs.`; }) })
      : satir({ a: "Özel okula yazdır", d: `Yılda ${tl(fx(OZEL_OKUL))} · notlar yükselir`, kapali: S.para < fx(OZEL_OKUL) ? "Paran yetmiyor" : null, f: () => yap(() => { c.ozelOkul = true; return `${ek(c.ad, "i")} ${sec(["Bilge Koleji", "Ufuk Kolejleri", "Yıldız Özel Okulu", "Doğa Koleji"])}'ne yazdırdın.`; }) }));
  }
  if (c.yas >= 10 && c.yas < 25) e.push(satir({ a: "Harçlık ver", d: tl(fx(c.yas < 15 ? 1500 : 5000)), f: () => yap(() => { const f = bir("hc"); const n = fx(c.yas < 15 ? 1500 : 5000); para(-n); yakin(c, Math.round(6 * (f || 0.2))); return `${ek(c.ad, "e")} harçlık verdin; ${c.yas < 15 ? "hemen bakkala koştu" : "\"Sen bir tanesin\" dedi"}.`; }) }));
  if (c.okuyor && c.yas >= 18) e.push(c.uniDestek
    ? satir({ a: "Okul masraflarını kes", d: "Kendi ayakları üstünde dursun", f: () => yap(() => { c.uniDestek = false; yakin(c, -10); return `${c.ad} artık yarı zamanlı çalışarak okuyacak.`; }) })
    : satir({ a: "Okul masraflarını karşıla", d: `Yılda ${tl(fx(UNI_DESTEK))} · yurt ve kitap`, f: () => yap(() => { c.uniDestek = true; yakin(c, 10); return `${ek(c.ad, "in")} yurt ve okul masraflarını üstlendin.`; }) }));
  if (c.yas >= 18 && !c.okuyor && !c.isId && !c.sir && !c.isletme && !c.emekli) e.push(satir({ a: "İş bulmasına yardım et", d: S.is && !S.is.yarim ? "Çevrene sor" : "Tanıdıklara sor", kapali: S.bu[k + "is"] ? "Bu yıl sordun" : null, f: () => yap(() => {
    S.bu[k + "is"] = 1;
    const guc = (S.is && !S.is.yarim ? 0.25 + (S.is.sv || 0) * 0.08 : 0.15) + (S.makam ? 0.3 : 0) + (S.takipci > 1e5 ? 0.1 : 0);
    if (sans(Math.min(0.85, guc))) { cocukIseGir(c); S.log.pop(); yakin(c, 10); return { m: `Birkaç telefonla ${ek(c.ad, "e")} iş ayarladın: ${c.meslek}.`, t: "iyi" }; }
    return "Birkaç kişiye sordun ama kimse olumlu dönmedi.";
  }) }));
  if (c.yas >= 20) e.push(satir({ a: "Para gönder", d: tl(fx(100000)), kapali: S.para < fx(100000) ? "Paran yetmiyor" : null, f: () => yap(() => { const f = bir("pg"); para(-fx(100000)); yakin(c, Math.round(12 * (f || 0.2))); return `${ek(c.ad, "e")} ${tl(fx(100000))} gönderdin. ${c.evli ? "Ev taksitlerine iyi geldi." : "Hemen arayıp teşekkür etti."}`; }) }));
  if (c.yas >= 25 && (c.isId || c.isletme || c.sir) && S.yas >= 30) e.push(satir({ a: "Ondan para iste", kapali: S.bu[k + "pi"] ? "Bu yıl istedin" : null, f: () => yap(() => { S.bu[k + "pi"] = 1; if (sans(0.15 + c.yakinlik / 120)) { const n = Math.round(fx(rnd(15, 60) * 1000) * Math.max(1, (c.unvanI || 0))); para(n); return `${c.ad} hiç sorgulamadan ${tl(n)} gönderdi.`; } yakin(c, -6); return `${c.ad}: \"Bu ay benim de durumum iyi değil.\"`; }) }));
  if (c.torunlar && c.torunlar.length && S.yas >= 40) e.push(satir({ a: "Torunlarla vakit geçir", d: c.torunlar.map((t) => `${t.ad} (${S.dogum + S.yas - t.dogum})`).join(", "), f: () => yap(() => { const f = bir("tv"); if (!f) return "Torunlar bu yıl seni yeterince yordu."; yakin(c, Math.round(5 * f)); st("mutluluk", Math.round(6 * f)); return `${sec(c.torunlar).ad} ile ${sec(["parkta salıncakta sallandınız", "kurabiye yaptınız", "masal okudunuz", "lunaparka gittiniz", "eski fotoğraflara baktınız"])}.`; }) }));
  if (c.evli && c.yas >= 25) e.push(satir({ a: "Ailesini yemeğe davet et", d: `${c.esAd} ile birlikte`, f: () => yap(() => { const f = bir("ye"); if (!f) return "Bu yıl yeterince sofra kurdun."; para(-fx(3000)); yakin(c, Math.round(8 * f)); st("mutluluk", 3); return `${ek(c.ad, "i")} ve ${ek(c.esAd, "i")} akşam yemeğine çağırdın; ${sec(["dolma sardın", "mangal yaktın", "mantı açtın", "balık pişirdin"])}.`; }) }));
  return e;
}

/* ---- vasiyet ---- */
function vasiyetOzet() {
  const v = S.vasiyet || { tip: "esit" };
  if (v.tip === "tek") { const c = kisi(v.id); return c && c.canli ? `Her şey ${ek(c.ad, "e")}` : "Eşit paylaşım"; }
  if (v.tip === "bagis") return "Yarısı hayır kurumlarına";
  return "Eşit paylaşım";
}
function vasiyetSayfasi() {
  const v = S.vasiyet || { tip: "esit" };
  const cs = canli("cocuk");
  const L = [satir({ a: "Çocuklarıma eşit paylaştır", d: v.tip === "esit" ? "Şu anki vasiyetin" : "Yasal paylaşım", kapali: v.tip === "esit" ? "Seçili" : null, f: () => yap(() => { S.vasiyet = { tip: "esit" }; return "Noterde vasiyetini yeniledin: mirasın çocukların arasında eşit bölünecek."; }) })];
  for (const c of cs) L.push(satir({ a: `Her şeyi ${ek(c.ad, "e")} bırak`, d: cocukDurum(c), kapali: v.tip === "tek" && v.id === c.id ? "Seçili" : null, f: () => yap(() => { S.vasiyet = { tip: "tek", id: c.id }; cs.filter((x) => x !== c).forEach((x) => yakin(x, -15)); yakin(c, 8); return `Vasiyetini ${ek(c.ad, "in")} lehine değiştirdin. Kardeşleri duyunca çok kırıldı.`; }) }));
  L.push(satir({ a: "Yarısını hayır kurumlarına bağışla", d: "Kalanı çocuklarına eşit bölünür", kapali: v.tip === "bagis" ? "Seçili" : null, f: () => yap(() => { S.vasiyet = { tip: "bagis" }; S.karma += 5; return "Servetinin yarısını eğitim vakıflarına bırakan bir vasiyet yazdın."; }) }));
  return { b: "Vasiyet", h: `<p class="not">Öldüğünde servetin eşine ve çocuklarına kalır. Çocuğunla devam edersen miras payı bu vasiyete göre hesaplanır.</p>` + bolum("Vasiyetin", L.join("")) };
}
/* devam() için: seçilen çocuğa düşen miras. */
function mirasPayi(c, toplam) {
  const v = S.vasiyet || { tip: "esit" };
  const n = canli("cocuk").length || 1;
  if (v.tip === "tek") { const t = kisi(v.id); if (t && t.canli) return t === c ? toplam : Math.round(toplam * 0.05); }
  if (v.tip === "bagis") return Math.round(toplam * 0.5 / n);
  return Math.round(toplam / n);
}
/* devam() sonrası: çocuğun eşi, çocukları ve işi yeni hayata taşınır. */
function devamAktar(c) {
  if (c.evli && c.esAd) {
    const e = kisiEkle({ tip: "es", cins: c.esCins || (c.cins === "E" ? "K" : "E"), ad: c.esAd, soyad: c.esSoyad || sec(SOYADLAR), yas: Math.max(18, c.yas + rnd(-4, 3)), yakinlik: rnd(55, 85) });
    const m = sec(MESLEKLER.filter((m) => m.eg <= 4 && !m.carpan));
    e.maas = m.maas; e.meslek = m.ad.toLocaleLowerCase("tr");
    S.evde = false;
  }
  for (const t of c.torunlar || []) {
    const yas = S.dogum + S.yas - t.dogum;
    kisiEkle({ tip: "cocuk", cins: t.cins, ad: t.ad, soyad: S.soyad, yas, yakinlik: rnd(70, 90), gorunus: ikiOrt(20, 90), zeka: ikiOrt(20, 95), ebeveyn: S.gor });
  }
  if (c.isletme) { S.varlik.push(isKaydir(c.isletme, S._yasFark || 0)); kayit(`${c.isletme.ad} artık tamamen senin.`, "sistem"); }
  if (c.isId && S.is) {
    const m = meslekBul(c.isId);
    if (m && m.un) { S.is.sv = Math.min(c.unvanI || 0, m.un.length - 1); S.is.unvan = m.un[S.is.sv]; }
    if (c.maas) S.is.maas = c.maas;
  }
  if (!S.is && c.yas >= 18 && !c.okuyor) S.calismaYil = 0;
  if (c.okuyor && c.bolum) S.okul = null;
  if (c.yurtdisi) kayit(`Yıllardır ${ek(c.yurtdisi, "de")} yaşıyordun; cenaze için döndüğün memlekette kalmaya karar verdin.`, "sistem");
}

/* ---- olaylar ---- */
const ckAday = (f) => canli("cocuk").filter(f);
OLAYLAR.push(
  { id: "ck-veli", w: 2, k: () => ckAday((c) => c.yas >= 8 && c.yas < 18 && (c.not ?? 50) < 40).length, b: "Veli toplantısı", m: () => { const c = sec(ckAday((c) => c.yas >= 8 && c.yas < 18 && (c.not ?? 50) < 40)); S._ck = c.id; return `${ek(c.ad, "in")} öğretmeni seni okula çağırdı: \"Dersleri çok kötü gidiyor, sınıfta kalabilir.\"`; }, s: [
    { a: "Oturup onunla konuş", f: () => { const c = kisi(S._ck); yakin(c, 6); c.dersY = (c.dersY || 0) + 1; return `${c.ad} ile uzun uzun konuştunuz; ağlayarak sana sarıldı ve söz verdi.`; } },
    { a: "Telefonunu elinden al", f: () => { const c = kisi(S._ck); yakin(c, -8); c.dersY = (c.dersY || 0) + 2; return `${ek(c.ad, "in")} telefonunu bir ay boyunca aldın. Kapısını çarpıyor ama ders çalışıyor.`; } },
    { a: "Öğretmen abartıyor", f: () => { const c = kisi(S._ck); c.asi = (c.asi || 0) + 1; return "Öğretmenle tartışıp çıktın. Karne günü sürpriz olmadı."; } },
  ] },
  { id: "ck-ergen", w: 2, k: () => ckAday((c) => c.yas >= 14 && c.yas <= 17).length, b: "Gece yarısı", m: () => { const c = sec(ckAday((c) => c.yas >= 14 && c.yas <= 17)); S._ck = c.id; return `Saat 02.00. ${c.ad} hâlâ eve gelmedi ve telefonu kapalı.`; }, s: [
    { a: "Arabaya atla, aramaya çık", f: () => { const c = kisi(S._ck); yakin(c, sans(0.5) ? 4 : -4); st("mutluluk", -2); return `${ek(c.ad, "i")} bir arkadaşının evinin önünde buldun. Eve dönerken ikiniz de hiç konuşmadınız.`; } },
    { a: "Bekle, gelince konuşursun", f: () => { const c = kisi(S._ck); if (sans(0.75)) { yakin(c, 3); return `${c.ad} sabaha karşı geldi: \"Telefonumun şarjı bitti.\" Uzun bir konuşma yaptınız.`; } st("mutluluk", -6); para(-fx(8000)); return `${c.ad} karakoldan aradı; bir kavgaya karışmış. Gidip aldın.`; } },
    { a: "Polisi ara", f: () => { const c = kisi(S._ck); yakin(c, -10); return `Polis ${ek(c.ad, "i")} parkta arkadaşlarıyla buldu. Seni utandırdığını söyleyip küstü.`; } },
  ] },
  { id: "ck-geri-don", w: 2, k: () => ckAday((c) => c.yas >= 23 && !c.isId && !c.sir && !c.isletme && !c.okuyor && !c.emekli && !c.evli).length && !S.olu, b: "Eve dönmek istiyor", m: () => { const c = sec(ckAday((c) => c.yas >= 23 && !c.isId && !c.sir && !c.isletme && !c.okuyor && !c.emekli && !c.evli)); S._ck = c.id; return `${c.ad} kirasını ödeyemiyor. \"Bir süre yanına taşınabilir miyim?\" diye soruyor.`; }, s: [
    { a: "Kapım her zaman açık", f: () => { const c = kisi(S._ck); yakin(c, 12); para(-fx(30000)); return `${c.ad} eski odasına yerleşti. Buzdolabı hiç dolu durmuyor ama ev şenlendi.`; } },
    { a: "Kirasına yardım edeyim", f: () => { const c = kisi(S._ck); yakin(c, 6); para(-fx(70000)); return `${ek(c.ad, "in")} birkaç aylık kirasını ödedin.`; } },
    { a: "Kendi yolunu bulmalısın", f: () => { const c = kisi(S._ck); yakin(c, -14); if (sans(0.4)) { cocukIseGir(c); S.log.pop(); return `${c.ad} çok kırıldı ama iki ay içinde kendine iş buldu: ${c.meslek}.`; } return `${c.ad} bir arkadaşının kanepesinde yatıyor. Seninle konuşmuyor.`; } },
  ] },
  { id: "ck-yurtdisi", w: 1.2, k: () => ckAday((c) => !c.yurtdisi && c.isId && c.egitim >= 4 && c.yas >= 23 && c.yas <= 38).length, b: "Yurt dışı teklifi", m: () => { const c = sec(ckAday((c) => !c.yurtdisi && c.isId && c.egitim >= 4 && c.yas >= 23 && c.yas <= 38)); S._ck = c.id; S._cks = sec(["Berlin", "Amsterdam", "Londra", "Toronto", "Viyana", "Dublin"]); return `${ek(c.ad, "e")} ${ek(S._cks, "den")} iş teklifi geldi. Maaşı üç katı. Senin fikrini soruyor.`; }, s: [
    { a: "Git, geleceğini kur", f: () => { const c = kisi(S._ck); c.yurtdisi = S._cks; c.maas = Math.round((c.maas || 40000) * 2.5); yakin(c, 6); st("mutluluk", -3); return `${c.ad} ${ek(S._cks, "e")} taşındı. Her pazar görüntülü konuşuyorsunuz.`; } },
    { a: "Burada kal, yanımızda ol", f: () => { const c = kisi(S._ck); if (sans(0.5)) { yakin(c, 4); return `${c.ad} teklifi geri çevirdi. \"Siz buradayken gidemezdim\" dedi.`; } c.yurtdisi = S._cks; yakin(c, -10); return `${c.ad} yine de gitti. Vedalaşmanız soğuk geçti.`; } },
  ] },
  { id: "ck-bosanma", w: 1, k: () => ckAday((c) => c.evli && c.yas >= 28).length, b: "Evliliği sallantıda", m: () => { const c = sec(ckAday((c) => c.evli && c.yas >= 28)); S._ck = c.id; return `${c.ad} ağlayarak aradı: ${c.esAd} ile evlilikleri bitmek üzere.`; }, s: [
    { a: "Barışmaları için aracı ol", f: () => { const c = kisi(S._ck); if (sans(0.55)) { yakin(c, 8); return { m: `${ek(c.ad, "i")} ve ${ek(c.esAd || "eşi", "i")} bir akşam yemeğinde barıştırdın.`, t: "iyi" }; } c.evli = 0; c.bosandi = 1; const e = c.esAd; c.esAd = null; yakin(c, -3); return { m: `Araya girdin ama ${c.ad} ile ${e || "eşi"} yine de boşandı.`, t: "kotu" }; } },
    { a: "Ne karar verirse arkasındayım", f: () => { const c = kisi(S._ck); yakin(c, 10); if (sans(0.5)) { c.evli = 0; c.bosandi = 1; const e = c.esAd; c.esAd = null; return `${c.ad} ile ${e} boşandı. Bir süre senin yanında kaldı.`; } return `${c.ad} biraz düşündükten sonra evliliğine bir şans daha vermeye karar verdi.`; } },
  ] },
  { id: "ck-mezuniyet-hediye", w: 1.2, k: () => ckAday((c) => c.yas >= 20 && c.yas <= 25 && c.okuyor === 1).length, b: "Mezuniyet yaklaşıyor", m: () => { const c = sec(ckAday((c) => c.yas >= 20 && c.yas <= 25 && c.okuyor === 1)); S._ck = c.id; return `${c.ad} bu yıl mezun olacak. Ona ne hediye edeceksin?`; }, s: [
    { a: "Araba al", f: () => { const c = kisi(S._ck); const n = fx(900000); if (S.para < n) return "Arabaya paran yetmedi; güzel bir saat aldın."; para(-n); yakin(c, 20); return `Mezuniyet töreninde ${ek(c.ad, "e")} araba anahtarı verdin; çığlık attı.`; } },
    { a: "Saat al", f: () => { const c = kisi(S._ck); para(-fx(15000)); yakin(c, 7); return `${ek(c.ad, "e")} arkasına adını kazıttığın bir saat aldın.`; } },
    { a: "Sarılmak yeter", f: () => { const c = kisi(S._ck); yakin(c, 2); return `${ek(c.ad, "e")} sımsıkı sarıldın. Gözlerin doldu.`; } },
  ] },
);
