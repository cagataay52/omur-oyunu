/* ÖMÜR — evcil hayvanlar: türler ve ırklar, sağlık ve beslenme, veteriner, eğitim, yaşlılık ve veda.
   Hayvanlar S.kisiler içinde tip "pet" olarak tutulur; p.cins E/K cinsiyetidir, ırk p.irk'tadır. */

const HAYVAN_TUR = {
  kedi: { ad: "Kedi", iyelik: "Kedin", omur: [13, 19], mama: 900, vet: 2500, sev: 6, ses: "mırladı", adlar: ["Pamuk", "Tekir", "Duman", "Boncuk", "Mırmır", "Zeytin", "Sarman", "Fıstık", "Limon", "Gece", "Lokum", "Paşa"],
    irk: [["Sokak kedisi", 0], ["Tekir", 0], ["Van kedisi", 15000], ["Ankara kedisi", 12000], ["British Shorthair", 25000], ["İran kedisi", 20000], ["Scottish Fold", 30000]] },
  kopek: { ad: "Köpek", iyelik: "Köpeğin", omur: [10, 15], mama: 1600, vet: 3500, sev: 8, ses: "kuyruğunu salladı", adlar: ["Karabaş", "Çomar", "Paşa", "Bulut", "Zeus", "Lokum", "Badem", "Max", "Fındık", "Şanslı", "Kömür", "Leo"],
    irk: [["Sokak köpeği (melez)", 0], ["Kangal", 12000], ["Golden Retriever", 35000], ["Labrador", 30000], ["Alman Kurdu", 28000], ["Pug", 25000], ["Pomeranian", 30000]] },
  kus: { ad: "Muhabbet kuşu", iyelik: "Kuşun", omur: [6, 11], mama: 150, vet: 1200, sev: 3, ses: "cıvıldadı", adlar: ["Cik Cik", "Maviş", "Limon", "Sarıkız", "Pıtır", "Şakrak"], irk: [["Muhabbet kuşu", 600], ["Sultan papağanı", 3000], ["Kanarya", 1500]] },
  papagan: { ad: "Papağan", iyelik: "Papağanın", omur: [30, 50], mama: 600, vet: 3000, sev: 5, ses: "adını tekrarladı", adlar: ["Koko", "Rio", "Paşa", "Cuco", "Zümrüt"], irk: [["Jako", 60000], ["Amazon papağanı", 45000], ["Ara", 120000]] },
  tavsan: { ad: "Tavşan", iyelik: "Tavşanın", omur: [7, 11], mama: 400, vet: 1800, sev: 4, ses: "burnunu oynattı", adlar: ["Pofuduk", "Havuç", "Kar", "Pamuk", "Zıpzıp"], irk: [["Hollanda cüce tavşanı", 2500], ["Aslan baş tavşan", 3500]] },
  balik: { ad: "Akvaryum balığı", iyelik: "Balığın", omur: [3, 7], mama: 100, vet: 0, sev: 2, ses: "camın kenarına yüzdü", adlar: ["Nemo", "Kırmızı", "Pul", "Dori", "Kabarcık"], irk: [["Japon balığı", 300], ["Beta balığı", 450], ["Lepistes sürüsü", 600]] },
};
const ht = (p) => HAYVAN_TUR[p.tur] || HAYVAN_TUR.kedi;
const MAMA = [{ id: 0, ad: "Ucuz mama", x: 0.6, sag: -3 }, { id: 1, ad: "Standart mama", x: 1, sag: 0 }, { id: 2, ad: "Premium mama", x: 1.9, sag: 3 }];

function hayvanHazirla(p) {
  const t = ht(p);
  if (p.sag == null) p.sag = rnd(70, 90);
  if (p.omur == null) p.omur = rnd(t.omur[0], t.omur[1]);
  if (p.mama == null) p.mama = 1;
  if (!p.irk) p.irk = t.irk[0][0];
  if (p.renk == null) p.renk = rnd(0, 6);
  if (p.egitim == null) p.egitim = p.tur === "kopek" ? rnd(0, 20) : 0;
  return p;
}
const hayvanlar = () => canli("pet").map(hayvanHazirla);
function hayvanOzet() {
  const l = hayvanlar();
  if (!l.length) return "Barınaktan sahiplen ya da bir dost edin";
  return l.map((p) => `${p.ad}${p.hasta ? " (hasta)" : ""}`).join(", ");
}
function hayvanEkle(tur, irk, ad, yas, o = {}) {
  const t = HAYVAN_TUR[tur];
  const p = kisiEkle({ tip: "pet", tur, irk, ad: ad || sec(t.adlar), yas, yakinlik: o.yak || 62, cins: sec(["E", "K"]), ...o });
  delete p.yak;
  hayvanHazirla(p);
  return p;
}
const petAd = (p) => `${p.ad} (${ht(p).ad.toLocaleLowerCase("tr")})`;

/* ---------- Sahiplenme ---------- */
function hayvanlarSayfasi() {
  const l = hayvanlar();
  let h = "";
  if (l.length) h += bolum("Dostların", l.map((p) => satir({ sol: `<span class="mini">${petAvatar(p)}</span>`, a: p.ad, d: `${p.irk} · ${p.yas ? p.yas + " yaşında" : "birkaç aylık"}${p.hasta ? ` · ${p.hasta}` : ""}`, ek: bar(p.sag, "yak"), f: () => sayfaAc(() => hayvanSayfasi(p)) })).join(""));
  const olen = aile("pet").filter((p) => !p.canli);
  const ev = S.yas < 18 && S.evde;
  const kapali = S.hapis ? "Cezaevindesin" : l.length >= 4 ? "Evde yer kalmadı" : S.bu.sahiplen ? "Bu yıl yeni bir dost edindin" : null;
  h += bolum("Yeni bir dost", [
    satir({ a: "Barınaktan sahiplen", d: "Ücretsiz · bir cana yuva olursun", kapali, f: () => barinak() }),
    satir({ a: "Petshoptan ya da üreticiden al", d: "Irk seçebilirsin", kapali: kapali || (S.yas < 12 ? "Henüz çok küçüksün" : null), f: () => sayfaAc(petshopSayfasi) }),
  ].join(""));
  if (olen.length) h += bolum("Anısına", olen.slice(-6).reverse().map((p) => satir({ sol: `<span class="mini">${petAvatar(p)}</span>`, a: p.ad, d: `${ht(p).ad} · ${p.olumYas || p.yas} yaşında öldü`, cls: "soluk" })).join(""));
  if (ev) h = '<p class="not">Ailenle yaşadığın için yeni bir hayvan almadan önce onların da ikna olması gerekir.</p>' + h;
  return { b: "Evcil hayvanlar", h };
}
function aileIzin() {
  if (!(S.yas < 18 && S.evde)) return true;
  const ebeveyn = [...canli("anne"), ...canli("baba")];
  if (!ebeveyn.length) return true;
  const ort = ebeveyn.reduce((a, p) => a + p.yakinlik, 0) / ebeveyn.length;
  return sans(0.35 + ort / 200);
}
function barinak() {
  const adaylar = [];
  for (let i = 0; i < 3; i++) {
    const tur = sec(["kedi", "kedi", "kopek", "kopek", "tavsan"]);
    const t = HAYVAN_TUR[tur];
    adaylar.push({ tur, irk: t.irk[0][0], yas: rnd(0, tur === "tavsan" ? 3 : 9), ad: sec(t.adlar), not: sec(["çok uysal", "biraz ürkek", "oyuncu", "tek gözü görmüyor", "yaşlı ama sevecen", "kafesinin kapısında seni bekliyor", "diğer hayvanlarla iyi anlaşıyor"]) });
  }
  sor({ b: "Barınak", m: "Gönüllü seni kafeslerin arasında gezdirdi. Hangisine yuva olacaksın?", s: [
    ...adaylar.map((a) => ({ a: `${a.ad} · ${HAYVAN_TUR[a.tur].ad.toLocaleLowerCase("tr")}, ${a.yas || "birkaç aylık"}${a.yas ? " yaşında" : ""}`, d: a.not, f: () => {
      if (!aileIzin()) { st("mutluluk", -5); return `Ailen "${sec(["Evde tüy istemiyorum", "Ona kim bakacak?", "Apartmanda olmaz"])}" dedi. ${a.ad} barınakta kaldı.`; }
      S.bu.sahiplen = 1;
      const p = hayvanEkle(a.tur, a.irk, a.ad, a.yas, { yak: 70 });
      if (/tek gözü|yaşlı/.test(a.not)) p.sag = Math.min(p.sag, 60);
      S.karma += 4; st("mutluluk", 8);
      return { m: `${p.ad} artık ailenin bir parçası. Eve ilk geldiği gece ${p.tur === "kopek" ? "kapının önünden ayrılmadı" : "koltuğun altına saklandı"}.`, t: "iyi" };
    } })),
    { a: "Vazgeç" },
  ] });
}
function petshopSayfasi() {
  const L = [];
  for (const [tur, t] of Object.entries(HAYVAN_TUR)) {
    L.push(bolum(t.ad, t.irk.map(([irk, fiyat]) => {
      const n = fx(fiyat);
      return satir({ a: irk, d: `${n ? tl(n) : "Ücretsiz"} · ömrü ${t.omur[0]}–${t.omur[1]} yıl · aylık mama ${tl(fx(t.mama))}`, kapali: S.para < n ? "Paran yetmiyor" : null, f: () => sor({ b: irk, m: "Adını ne koyacaksın?", s: [...[...t.adlar].sort(() => Math.random() - 0.5).slice(0, 4).map((ad) => ({ a: ad, f: () => {
        if (!aileIzin()) { st("mutluluk", -5); return `Ailen ikna olmadı; ${ad} dükkânda kaldı.`; }
        para(-n); S.bu.sahiplen = 1; sayfaGeri();
        const p = hayvanEkle(tur, irk, ad, tur === "balik" ? 0 : rnd(0, 1));
        if (n >= fx(20000) && sans(0.25)) { p.sag = rnd(45, 65); p.hasta = "Kalıtsal rahatsızlık"; }
        st("mutluluk", 7);
        return { m: `${ad} adında bir ${irk.toLocaleLowerCase("tr")} aldın.${p.hasta ? " Veteriner ilk muayenede kalıtsal bir rahatsızlık fark etti." : ""}`, t: p.hasta ? "kotu" : "iyi" };
      } })), { a: "Vazgeç" }] }) });
    }).join("")));
  }
  return { b: "Petshop", h: '<p class="not">Barınaklarda yuva bekleyen binlerce hayvan var. Irk hayvanlarında kalıtsal hastalıklar daha sık görülür.</p>' + L.join("") };
}

/* ---------- Tek bir hayvanın sayfası ---------- */
const _kisiSayfasiEski = kisiSayfasi;
kisiSayfasi = function (p) {
  if (p && p.tip === "pet" && p.canli && S.kisiler.includes(p)) return hayvanSayfasi(p);
  return _kisiSayfasiEski(p);
};
const _iliskiAdEski = iliskiAd;
iliskiAd = function (p) { return p && p.tip === "pet" ? ht(p).iyelik : _iliskiAdEski(p); };
function hayvanSayfasi(p) {
  if (!p.canli || !S.kisiler.includes(p)) return hayvanlarSayfasi();
  hayvanHazirla(p);
  const t = ht(p);
  const k = "pt" + p.id;
  const bir = (key) => { const n = (S.bu[k + key] = (S.bu[k + key] || 0) + 1); return n === 1 ? 1 : n === 2 ? 0.4 : 0; };
  const yasli = p.yas >= p.omur * 0.75;
  const e = [];
  if (p.tur !== "balik") e.push(satir({ a: "Oyna", f: () => yap(() => { const f = bir("oy"); if (!f) return `${p.ad} yoruldu; bugünlük yeter.`; yakin(p, 8 * f); st("mutluluk", Math.round(4 * f)); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - Math.round(3 * f)); return `${p.ad} ile oynadın. ${{ kedi: "Bir ip parçasıyla saatlerce oyalandı.", kopek: "Topu getirip ayağının dibine bıraktı, sonra yine, sonra yine.", kus: "Omzuna konup kulağını didikledi.", papagan: "Sana yeni öğrendiği bir kelimeyi gösterdi.", tavsan: "Salonda zikzak çizerek koştu." }[p.tur] || ""}`; }) }));
  else e.push(satir({ a: "Akvaryumu izle", f: () => yap(() => { const f = bir("oy"); if (!f) return "Balıklar da biraz yalnız kalmak istiyor."; st("mutluluk", Math.round(2 * f)); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - Math.round(3 * f)); return "Akvaryumun ışığında balıkları izledin; zihnin sakinledi."; }) }));
  if (p.tur === "kopek") e.push(satir({ a: "Yürüyüşe çıkar", d: "İkiniz için de iyi", f: () => yap(() => { const f = bir("yr"); if (!f) return `${p.ad} kapının önünde uyuyakaldı.`; yakin(p, 5 * f); p.sag = kis(p.sag + 3 * f); st("saglik", Math.round(2 * f)); return sec([`${p.ad} ile sahil boyunca yürüdünüz.`, `Parkta ${p.ad} başka köpeklerle oynarken bankta oturdun.`, `${p.ad} bir kediyi kovalamak isteyince tasmayla birlikte sürüklendin.`]); }) }));
  if (p.tur === "kopek") e.push(satir({ a: "Eğitime gönder", d: `${tl(fx(12000))} · itaat ${Math.round(p.egitim)}/100`, kapali: p.egitim >= 90 ? "Zaten çok terbiyeli" : S.para < fx(12000) ? "Paran yetmiyor" : S.bu[k + "eg"] ? "Bu yıl kursa gitti" : null, f: () => yap(() => { S.bu[k + "eg"] = 1; para(-fx(12000)); p.egitim = kis(p.egitim + rnd(20, 35)); yakin(p, 3); return `${p.ad} köpek eğitim kursuna gitti. Artık "otur" ve "bekle" komutlarını biliyor.`; }) }));
  if (p.tur === "papagan" || p.tur === "kus") e.push(satir({ a: "Konuşmayı öğret", f: () => yap(() => { const f = bir("kn"); if (!f) return `${p.ad} bugün sadece cıvıldamak istiyor.`; if (sans(p.tur === "papagan" ? 0.5 : 0.15)) { p.kelime = (p.kelime || 0) + 1; st("mutluluk", 4); return `${p.ad} ilk kez "${sec([S.ad, "Günaydın", "Çay?", "Seni seviyorum", "Kapıyı kapat"])}" dedi!`; } return `${p.ad} bütün gün seni dinledi ama tek kelime söylemedi.`; }) }));
  e.push(satir({ a: "Mamasını değiştir", d: `${MAMA[p.mama].ad} · aylık ${tl(Math.round(t.mama * MAMA[p.mama].x * S.fiyat))}`, f: () => sor({ b: "Mama", m: `${p.ad} için hangi mamayı alacaksın?`, s: [...MAMA.map((m) => ({ a: m.ad, d: `Aylık ${tl(Math.round(t.mama * m.x * S.fiyat))}`, f: () => { p.mama = m.id; return `${p.ad} artık ${m.ad.toLocaleLowerCase("tr")} yiyor.`; } })), { a: "Vazgeç" }] }) }));
  if (t.vet) e.push(satir({ a: p.hasta ? "Veterinerde tedavi ettir" : "Veteriner kontrolü", d: p.hasta ? `${p.hasta} · ${tl(fx(t.vet * (p.agir ? 12 : 4)))}` : `${tl(fx(t.vet))} · aşılar ve muayene`, kapali: S.para < fx(t.vet * (p.hasta ? (p.agir ? 12 : 4) : 1)) ? "Paran yetmiyor" : S.bu[k + "vt"] ? "Bu yıl götürdün" : null, f: () => yap(() => vetGit(p)) }));
  if (t.vet && !p.kisir && ["kedi", "kopek", "tavsan"].includes(p.tur) && p.yas >= 1) e.push(satir({ a: "Kısırlaştır", d: `${tl(fx(t.vet * 2))} · yavru sürprizi olmaz, ömrü uzar`, kapali: S.para < fx(t.vet * 2) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(t.vet * 2)); p.kisir = true; p.omur += 1; return `${p.ad} kısırlaştırıldı. İki gün boyunca sana küs yaşadı.`; }) }));
  if (S.yas >= 13 && p.tur !== "balik") e.push(satir({ a: "Fotoğrafını paylaş", d: "Sosyal medyada sevimli dostlar çok sevilir", f: () => yap(() => { const f = azal("pet-foto"); if (!f) return "Takipçilerin bu yıl yeterince kedi fotoğrafı gördü."; const n = Math.round((80 + p.yakinlik * 3 + S.takipci * rnd(2, 6) / 100) * f * rnd(6, 14) / 10); if (sans(0.06)) { const v = n * rnd(15, 40); takipciEkle(v); p.unlu = true; st("mutluluk", 8); return { m: `${ek(p.ad, "in")} ${sec(["şaşkın suratlı", "yarı uykulu", "kutuya sığmaya çalıştığı"])} fotoğrafı viral oldu! +${binlik(v)} takipçi. ${p.ad} artık bir fenomen.`, t: "iyi" }; } takipciEkle(n); st("mutluluk", 2); return `${ek(p.ad, "in")} fotoğrafını paylaştın; +${binlik(n)} takipçi.`; }) }));
  if (["kedi", "kopek"].includes(p.tur) && !yasli && p.irk !== t.irk[0][0] && p.sag >= 70) e.push(satir({ a: "Güzellik yarışmasına sok", d: `${tl(fx(3000))} katılım`, kapali: S.bu[k + "yr2"] ? "Bu yıl yarıştı" : S.para < fx(3000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "yr2"] = 1; para(-fx(3000)); const p1 = 0.12 + p.sag / 600 + p.egitim / 500 + p.mama * 0.04; if (sans(p1)) { const n = fx(rnd(15, 60) * 1000); para(n); st("mutluluk", 8); p.kupa = (p.kupa || 0) + 1; return { m: `${p.ad} ${p.tur === "kedi" ? "kedi" : "köpek"} güzellik yarışmasında birinci oldu! ${tl(n)} ödül ve bir kurdele.`, t: "iyi" }; } return `${p.ad} jüriye ${sec(["havladı", "tısladı", "sırtını döndü", "uyuyakaldı"])}; derece alamadı.`; }) }));
  if (yasli && p.sag < 35 && t.vet) e.push(satir({ a: "Acı çekmemesi için uyut", d: "Veterinerin önerisi", cls: "tehlike", f: () => sor({ b: "Veda", m: `${p.ad} çok yaşlandı ve acı çekiyor. Veteriner onu uyutmayı öneriyor.`, s: [{ a: "Son kez sarıl ve vedalaş", f: () => { kisiOldu(p, "uyutuldu"); S.karma += 1; return { m: `${p.ad} kucağında, sakin bir şekilde gözlerini kapadı. Tasmasını bir süre elinde tuttun.`, t: "kotu" }; } }, { a: "Henüz hazır değilim" }] }) }));
  e.push(satir({ a: "Başka bir yuvaya ver", cls: "tehlike", f: () => sor({ b: "Sahiplendirme", m: `${ek(p.ad, "i")} gerçekten başka bir aileye vermek mi istiyorsun?`, s: [{ a: "Evet, iyi bir aile bul", f: () => { p.canli = false; p.verildi = true; p.tip = "eskipet"; S.karma -= 2; st("mutluluk", -6); return `${ek(p.ad, "i")} bahçeli bir eve sahiplendirdin. Giderken arkasına baktı.`; } }, { a: "Vazgeç" }] }) }));
  const durum = p.sag >= 75 ? "Sağlıklı ve enerjik" : p.sag >= 50 ? "İdare eder" : p.sag >= 30 ? "Halsiz" : "Çok hasta";
  const cips = [p.hasta && `<span class="cip eks">${esc(p.hasta)}</span>`, p.kisir && '<span class="cip">Kısır</span>', yasli && '<span class="cip">Yaşlı</span>', p.unlu && '<span class="cip art">Fenomen</span>', p.kupa && `<span class="cip art">${p.kupa} kupa</span>`, p.kelime && `<span class="cip">${p.kelime} kelime biliyor</span>`].filter(Boolean).join("");
  const h = `<div class="kisi"><span class="buyuk">${petAvatar(p)}</span><div><b>${esc(p.ad)}</b><span>${esc(t.ad)} · ${esc(p.irk)} · ${p.cins === "E" ? "erkek" : "dişi"}</span><small>${p.yas || "birkaç aylık"}${p.yas ? " yaşında" : ""} · ${durum}</small><span class="etiket">Sağlık</span>${bar(p.sag, "")}<span class="etiket">Sana bağlılığı</span>${bar(p.yakinlik, "yak")}${cips ? `<div class="cips">${cips}</div>` : ""}</div></div>` + bolum("Ne yapmak istersin?", e.join(""));
  return { b: p.ad, h };
}
function vetGit(p) {
  const t = ht(p), k = "pt" + p.id;
  S.bu[k + "vt"] = 1;
  if (p.hasta) {
    const n = fx(t.vet * (p.agir ? 12 : 4));
    para(-n);
    if (sans(p.agir ? 0.6 : 0.88)) { const h = p.hasta; p.hasta = null; p.agir = false; p.sag = kis(p.sag + 25); yakin(p, 5); return { m: `${ek(p.ad, "in")} ${h.toLocaleLowerCase("tr")} tedavisi başarılı geçti. Eve dönünce mamasına koştu.`, t: "iyi" }; }
    p.sag = kis(p.sag - 8);
    return { m: `Veteriner elinden geleni yaptı ama ${p.ad} tam iyileşemedi.`, t: "kotu" };
  }
  para(-fx(t.vet));
  p.sag = kis(p.sag + 6); yakin(p, -2);
  if (p.yas >= p.omur * 0.6 && sans(0.3)) { p.hasta = sec(["Böbrek yetmezliği", "Eklem iltihabı", "Kalp üfürümü", "Diş eti hastalığı"]); p.agir = p.hasta !== "Diş eti hastalığı"; return `Kontrolde ${ek(p.ad, "in")} ${p.hasta.toLocaleLowerCase("tr")} olduğu ortaya çıktı; erken fark edildi.`; }
  return `${p.ad} aşılarını oldu. Veteriner "Turp gibi" dedi; ${p.ad} ise iğneyi hiç affetmedi.`;
}

/* ---------- Yıllık akış ---------- */
function petOlum(p) {
  hayvanHazirla(p);
  let o = p.yas >= p.omur ? 0.35 + (p.yas - p.omur) * 0.15 : p.yas >= p.omur - 2 ? 0.08 : 0.008;
  if (p.sag < 25) o += 0.25; else if (p.sag < 45) o += 0.07;
  if (p.hasta && p.agir) o += 0.06;
  return Math.min(0.95, o);
}
YIL_KANCA.push(() => {
  for (const p of hayvanlar()) {
    const t = ht(p);
    const yasli = p.yas >= p.omur * 0.75;
    let d = MAMA[p.mama].sag + rnd(-4, 4) - (yasli ? rnd(3, 8) : 0) - (p.hasta ? (p.agir ? 12 : 5) : 0);
    if (S.hapis) d -= 3;
    p.sag = kis(p.sag + d);
    if (!p.hasta && sans(0.05 + (yasli ? 0.12 : 0) + (p.mama === 0 ? 0.04 : 0))) {
      p.hasta = sec(p.tur === "balik" ? ["Beyaz nokta hastalığı"] : p.tur === "kus" || p.tur === "papagan" ? ["Solunum enfeksiyonu", "Tüy dökme"] : ["İshal", "Kulak enfeksiyonu", "Deri mantarı", "Böbrek yetmezliği", "Eklem iltihabı", "Kalp üfürümü"]);
      p.agir = ["Böbrek yetmezliği", "Kalp üfürümü", "Eklem iltihabı"].includes(p.hasta);
      if (p.tur === "balik") { p.hasta = null; p.sag = kis(p.sag - 30); }
      else kayit(`${ek(p.ad, "in")} ${p.hasta.toLocaleLowerCase("tr")} belirtileri gösteriyor. Veterinere götürmen gerekebilir.`, "kotu");
    }
    if (p.hasta && !p.agir && sans(0.3)) { p.hasta = null; }
    if (p.tur === "kopek" && !S.hapis) st("saglik", 1);
    if (p.yakinlik < 90) yakin(p, rnd(0, 3));
  }
  // yavrular
  for (const p of hayvanlar()) {
    if (p.cins !== "K" || p.kisir || !["kedi", "kopek", "tavsan"].includes(p.tur) || p.yas < 1 || p.yas > 8) continue;
    if (sans(p.tur === "tavsan" ? 0.35 : 0.18)) S._yavru = p.id;
  }
});
giderKanca(() => S.hapis || (S.yas < 18 && S.evde) ? 0 : hayvanlar().reduce((a, p) => a + ht(p).mama * MAMA[p.mama].x * 12 + ht(p).vet * 0.6, 0), "diger", "Evcil hayvan bakımı");

const _kisiOlduPet = kisiOldu;
kisiOldu = function (p, sebep) {
  if (!p || p.tip !== "pet") return _kisiOlduPet.apply(this, arguments);
  p.canli = false;
  p.olumYas = p.yas;
  const t = ht(p);
  const bag = p.yakinlik >= 60 && p.tur !== "balik";
  if (sebep !== "uyutuldu") kayit(p.tur === "balik" ? `${p.ad} bir sabah akvaryumun yüzeyinde hareketsiz yatıyordu.` : `${t.iyelik} ${p.ad} ${p.yas} yaşında ${p.yas >= p.omur - 1 ? sec(["yaşlılıktan, uykusunda", "en sevdiği köşede, sessizce"]) : sec(["kısa bir hastalığın ardından", "bir gece aniden"])} öldü.${["kedi", "kopek", "tavsan"].includes(p.tur) ? " Onu bahçeye, bir ağacın dibine gömdünüz." : ""}`, "kotu");
  st("mutluluk", bag ? -rnd(8, 14) : -rnd(2, 4));
  if (S.ruh && bag) S.ruh.stres = kis(S.ruh.stres + 8);
};

OLAYLAR.push(
  { id: "hy-yavru", w: 6, k: (s) => s._yavru && kisi(s._yavru) && kisi(s._yavru).canli, b: "Yavrular!", m: () => { const p = kisi(S._yavru); S._yavru = null; S._hy = p.id; const n = rnd(2, p.tur === "tavsan" ? 7 : 5); S._hyn = n; return `${p.ad} ${n} yavru doğurdu! Sepetin içinde kıpır kıpır, gözleri henüz açılmamış ${n} minik can var.`; }, s: [
    { a: "Hepsine yuva bul", f: () => { const p = kisi(S._hy); S.karma += 3; st("mutluluk", 5); return `Yavruları tek tek arkadaşlarına ve komşulara sahiplendirdin.`; } },
    { a: "Birini yanında tut", f: () => { const p = kisi(S._hy); const y = hayvanEkle(p.tur, p.irk, null, 0, { yak: 75 }); st("mutluluk", 7); return `Yavrulardan birini, ${ek(y.ad, "i")}, yanında tuttun; diğerlerine yuva buldun.`; } },
    { a: "Sat", d: "Irklıysa para eder", f: () => { const p = kisi(S._hy); const t = ht(p); const fiyat = (t.irk.find((x) => x[0] === p.irk) || [0, 0])[1]; const n = Math.round(fx(fiyat) * 0.5 * S._hyn); para(n); S.karma -= 1; return n ? `Yavruları ilanla sattın: ${tl(n)}.` : "Melez yavruları kimse satın almak istemedi; sonunda hepsini ücretsiz verdin."; } },
  ] },
  { id: "hy-kayip", w: 0.6, k: (s) => hayvanlar().some((p) => ["kedi", "kopek"].includes(p.tur) && p.yas >= 1), b: "Kayıp", m: () => { const p = sec(hayvanlar().filter((p) => ["kedi", "kopek"].includes(p.tur))); S._hy = p.id; return `${p.ad} açık kalan kapıdan çıkıp kayboldu. Akşam oldu, hâlâ dönmedi.`; }, s: [
    { a: "Sokak sokak ara, ilan as", f: () => { const p = kisi(S._hy); if (sans(0.75)) { yakin(p, 10); st("mutluluk", 5); return { m: `Üç gün sonra bir esnaf aradı: ${p.ad} fırının önünde uyuyormuş! Kucağına alınca titriyordu.`, t: "iyi" }; } p.canli = false; p.tip = "eskipet"; p.kayip = true; st("mutluluk", -12); return { m: `Haftalarca aradın ama ${p.ad} bir daha dönmedi. Her gece kapının önüne biraz mama bırakıyorsun.`, t: "kotu" }; } },
    { a: "Kendi döner", f: () => { const p = kisi(S._hy); if (sans(p.tur === "kedi" ? 0.6 : 0.4)) { return `${p.ad} iki gün sonra sanki hiçbir şey olmamış gibi kapıda belirdi.`; } p.canli = false; p.tip = "eskipet"; p.kayip = true; st("mutluluk", -10); return { m: `${p.ad} bir daha dönmedi.`, t: "kotu" }; } },
  ] },
  { id: "hy-isirma", w: 1, k: (s) => hayvanlar().some((p) => p.tur === "kopek" && p.egitim < 40), b: "Köpeğin birini ısırdı", m: () => { const p = sec(hayvanlar().filter((p) => p.tur === "kopek" && p.egitim < 40)); S._hy = p.id; return `${p.ad} parkta koşan bir çocuğa saldırıp bacağını ısırdı. Ailesi çok öfkeli.`; }, s: [
    { a: "Özür dile, masrafları karşıla", f: () => { const n = fx(rnd(20, 60) * 1000); para(-n); S.karma += 1; return `Hastane masraflarını ve bir de oyuncak aldın: ${tl(n)}. Aile sonunda yumuşadı.`; } },
    { a: "\"Çocuk üstüne koştu\" de", f: () => { if (sans(0.5)) { const n = fx(rnd(80, 200) * 1000); para(-n); return { m: `Aile dava açtı; mahkeme ${tl(n)} tazminata hükmetti.`, t: "kotu" }; } return "Aile söylenerek uzaklaştı."; } },
  ] },
  { id: "hy-karsilama", w: 1.5, k: (s) => hayvanlar().some((p) => ["kopek", "kedi"].includes(p.tur) && p.yakinlik >= 75), f: () => { const p = sec(hayvanlar().filter((p) => ["kopek", "kedi"].includes(p.tur) && p.yakinlik >= 75)); st("mutluluk", 4); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 4); return p.tur === "kopek" ? `Kötü bir günün sonunda eve geldin; ${p.ad} kapıda öyle bir sevindi ki bütün gün unutuldu.` : `Hasta yattığın gün ${p.ad} bütün gece göğsünün üstünde mırlayarak uyudu.`; } },
  { id: "hy-yasli", w: 2, k: (s) => hayvanlar().some((p) => p.tur !== "balik" && p.yas >= p.omur * 0.8), f: () => { const p = sec(hayvanlar().filter((p) => p.tur !== "balik" && p.yas >= p.omur * 0.8)); yakin(p, 4); return `${p.ad} artık eskisi gibi koşamıyor; ${p.tur === "kopek" ? "merdivenleri kucağında çıkarıyorsun" : "güneşli pencerenin önünden pek kalkmıyor"}. Ama seni görünce hâlâ ${ht(p).ses}.`; } },
  { id: "hy-mobilya", w: 1, k: (s) => hayvanlar().some((p) => p.tur === "kedi" && p.yas <= 4), f: () => { const p = sec(hayvanlar().filter((p) => p.tur === "kedi" && p.yas <= 4)); para(-fx(rnd(3, 12) * 1000)); return `${p.ad} yeni koltuğun kenarlarını tırmalama tahtasına çevirdi. Koltukçu "Kılıf geçirelim" dedi.`; } },
  { id: "hy-sokak", w: 1.2, k: (s) => s.yas >= 10 && !s.hapis && hayvanlar().length < 4, b: "Sokaktaki can", m: "Yağmurlu bir akşam, bir çöp konteynerinin yanında topallayan bir sokak köpeği gördün.", s: [
    { a: "Veterinere götür, sahiplen", f: () => { if (!aileIzin()) { para(-fx(2000)); S.karma += 2; return "Veterinere götürüp tedavi ettirdin ama ailen eve almana izin vermedi; bir barınağa yerleştirdin."; } para(-fx(3500)); const p = hayvanEkle("kopek", "Sokak köpeği (melez)", null, rnd(1, 6), { yak: 80 }); p.sag = 55; S.karma += 4; st("mutluluk", 6); return { m: `Ona ${p.ad} adını verdin. İlk haftalarda elini uzatınca irkiliyordu; şimdi peşinden ayrılmıyor.`, t: "iyi" }; } },
    { a: "Mama ve su bırak", f: () => { S.karma += 1; return "Yanına bir kap mama ve su bıraktın."; } },
    { a: "Geç git" },
  ] },
);

/* ---------- Avatar ---------- */
const PET_RENK = ["#e9a15a", "#5b5b5b", "#f2ede4", "#2b2b2b", "#c98e4a", "#9a7b5c", "#d8c3a0"];
petAvatar = function (p) {
  const renk = PET_RENK[(p.renk ?? p.id) % PET_RENK.length];
  const bg = p.canli === false ? "#d6d2ca" : "#f3ead9";
  const svg = (ic) => `<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${bg}"/>${ic}</svg>`;
  if (p.tur === "kopek") return svg(`<ellipse cx="28" cy="46" rx="10" ry="20" fill="${renk}" opacity=".8" transform="rotate(18 28 46)"/><ellipse cx="72" cy="46" rx="10" ry="20" fill="${renk}" opacity=".8" transform="rotate(-18 72 46)"/><ellipse cx="50" cy="54" rx="24" ry="24" fill="${renk}"/><ellipse cx="50" cy="66" rx="12" ry="9" fill="#f6efe3"/><circle cx="41" cy="50" r="3" fill="#222"/><circle cx="59" cy="50" r="3" fill="#222"/><ellipse cx="50" cy="62" rx="4.5" ry="3.4" fill="#222"/>`);
  if (p.tur === "kus" || p.tur === "papagan") {
    const g = p.tur === "papagan" ? ["#3aa35b", "#e24b3b", "#f2c94c"] : ["#6cc04a", "#f2e14c", "#4aa0e0"][renkSec(p, 3)];
    const govde = Array.isArray(g) ? g[0] : g;
    return svg(`<ellipse cx="50" cy="58" rx="20" ry="24" fill="${govde}"/><circle cx="50" cy="38" r="15" fill="${govde}"/><ellipse cx="50" cy="64" rx="11" ry="14" fill="#fff" opacity=".35"/><circle cx="44" cy="35" r="3" fill="#222"/><circle cx="44.8" cy="34.2" r=".9" fill="#fff"/><path d="M52,38 Q62,40 55,47 Q51,44 52,38 Z" fill="${p.tur === "papagan" ? "#333" : "#f2a03b"}"/>${Array.isArray(g) ? `<path d="M36,70 L30,92 L44,76 Z" fill="${g[1]}"/><path d="M64,70 L70,92 L56,76 Z" fill="${g[2]}"/>` : `<path d="M44,80 L50,94 L56,80 Z" fill="${govde}"/>`}`);
  }
  if (p.tur === "tavsan") return svg(`<ellipse cx="40" cy="26" rx="7" ry="20" fill="${renk}"/><ellipse cx="60" cy="26" rx="7" ry="20" fill="${renk}"/><ellipse cx="40" cy="27" rx="3.4" ry="14" fill="#f2b8b8"/><ellipse cx="60" cy="27" rx="3.4" ry="14" fill="#f2b8b8"/><ellipse cx="50" cy="60" rx="24" ry="22" fill="${renk}"/><circle cx="41" cy="56" r="3" fill="#222"/><circle cx="59" cy="56" r="3" fill="#222"/><ellipse cx="50" cy="64" rx="3" ry="2.2" fill="#e58a8a"/><path d="M47,70 L50,74 L53,70" stroke="#7a6a5a" stroke-width="1" fill="none"/>`);
  if (p.tur === "balik") return svg(`<rect x="14" y="24" width="72" height="56" rx="10" fill="#9ed6f0" opacity=".7"/><ellipse cx="48" cy="52" rx="18" ry="11" fill="#f08a3b"/><path d="M64,52 L78,42 L78,62 Z" fill="#f08a3b"/><circle cx="38" cy="49" r="2.4" fill="#222"/><circle cx="30" cy="34" r="2" fill="#fff" opacity=".8"/><circle cx="36" cy="28" r="1.4" fill="#fff" opacity=".8"/><path d="M20,78 Q26,66 24,58 M80,78 Q74,68 76,60" stroke="#3f9a5a" stroke-width="3" fill="none"/>`);
  return svg(`<path d="M28,44 L32,18 L48,34 Z M72,44 L68,18 L52,34 Z" fill="${renk}"/><ellipse cx="50" cy="56" rx="25" ry="22" fill="${renk}"/><ellipse cx="41" cy="52" rx="3" ry="4" fill="#3f6b2a"/><ellipse cx="59" cy="52" rx="3" ry="4" fill="#3f6b2a"/><path d="M47,60 L53,60 L50,63 Z" fill="#e58a8a"/><path d="M30,62 L18,60 M30,66 L19,68 M70,62 L82,60 M70,66 L81,68" stroke="#7a6a5a" stroke-width="1"/>`);
};
const renkSec = (p, n) => (p.renk ?? p.id) % n;
