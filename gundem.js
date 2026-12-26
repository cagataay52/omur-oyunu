/* ÖMÜR — ülke gündemi ve afetler: ekonomik kriz ve büyüme dönemleri, deprem, sel ve yangın, salgın,
   teknoloji dönüşümü, milli sevinçler. Her yıl ekonomiDunyasi'ndan hemen sonra çalışır ve herkesi aynı anda etkiler. */

const DEPREM_RISK = { "İstanbul": 0.03, "İzmir": 0.025, "Kocaeli": 0.03, "Sakarya": 0.03, "Düzce": 0.03, "Bursa": 0.02, "Hatay": 0.03, "Kahramanmaraş": 0.03, "Malatya": 0.025, "Erzincan": 0.03, "Bolu": 0.025, "Denizli": 0.02, "Muğla": 0.015, "Van": 0.025, "Bingöl": 0.025, "Elazığ": 0.025, "Adana": 0.015, "Antalya": 0.012, "Balıkesir": 0.02, "Manisa": 0.02, "Aydın": 0.02 };
const SEL_IL = ["Rize", "Trabzon", "Artvin", "Giresun", "Ordu", "Samsun", "Kastamonu", "Bartın", "Zonguldak"];
const YANGIN_IL = ["Antalya", "Muğla", "İzmir", "Aydın", "Mersin", "Adana", "Çanakkale"];
const TEKNOLOJI_RISK = ["cagri", "kasiyer", "muhasebe", "bankaci", "fabrika", "kurye"];

function ulkeKur(s) {
  s.ulke = s.ulke || { durum: "normal", kalan: 0, salgin: 0, tarih: [], soku: 0, talep: 1, dask: false, canta: false };
  return s.ulke;
}
const ulke = () => ulkeKur(S);
const gYil = () => S.dogum + S.yas;
function gundemYaz(m, tur, onemli) {
  const u = ulke();
  u.tarih.push({ yil: gYil(), m, tur });
  if (u.tarih.length > 80) u.tarih.splice(0, u.tarih.length - 80);
  kayit(`Türkiye gündemi: ${m}`, onemli ? (tur === "kotu" ? "kotu" : tur === "iyi" ? "iyi" : "sistem") : "sistem");
}
const DURUM_AD = { normal: "Olağan bir dönem", kriz: "Ekonomik kriz", buyume: "Ekonomik büyüme", salgin: "Salgın" };
function gundemTalep(v) { const u = S.ulke; if (!u) return 1; let x = u.talep || 1; if (u.salgin && v && ["restoran", "kafe", "kuafor", "otel"].includes(v.tur)) x *= 0.6; return x; }

/* ---------- Yıllık akış ---------- */
ONCE_KANCA.push(() => {
  const u = ulke();
  u.soku = 0; u.talep = 1;
  if (S.yas < 1) return;
  // süregelen dönemler
  if (u.kalan > 0) {
    u.kalan--;
    if (u.durum === "kriz") { u.talep = 0.8; u.soku = -0.06; if (!u.kalan) { u.durum = "normal"; gundemYaz("Ekonomi toparlanıyor; kriz dönemi sona erdi.", "iyi"); } else gundemYaz(sec(["Kriz derinleşiyor; işsizlik artıyor.", "Şirketler yatırımlarını erteledi; piyasalarda durgunluk sürüyor.", "Kriz sürüyor; dükkânların camlarında \"Devren kiralık\" yazıları çoğaldı."]), "kotu"); }
    if (u.durum === "buyume") { u.talep = 1.15; u.soku = 0.05; if (!u.kalan) { u.durum = "normal"; gundemYaz("Büyüme hızı yavaşladı; ekonomi normale döndü."); } }
  }
  for (const e of canli("es")) if (e.isiz && sans(u.durum === "kriz" ? 0.2 : 0.5)) { e.isiz = false; e.maas = Math.round((e.eskiMaas || 30000) * 0.95); kayit(`${e.ad} yeniden iş buldu.`, "iyi"); }
  if (u.salgin > 0) { u.salgin--; u.talep *= 0.85; if (!u.salgin) gundemYaz("Salgın sona erdi; maskeler çıkarıldı, sokaklar yeniden kalabalık.", "iyi"); else salginYili(); }
  // yeni bir gelişme
  const r = Math.random();
  if (u.durum === "normal" && r < 0.055) krizBasla();
  else if (u.durum === "normal" && r < 0.11) { u.durum = "buyume"; u.kalan = rnd(2, 4); u.talep = 1.15; u.soku = 0.18; gundemYaz(sec(["Ekonomi rekor büyüme açıkladı; ihracat ve yatırımlar patlama yaşıyor.", "Yabancı yatırımcılar ülkeye akın ediyor; borsa tarihî zirvede."]), "iyi", true); S.varlik.filter((v) => v.tip === "ev").forEach((v) => (v.deger *= 1.08)); }
  if (!u.salgin && sans(0.012) && S.yas >= 2) salginBasla();
  depremKontrol();
  if (sans(0.18)) kucukGundem();
});
function krizBasla() {
  const u = ulke();
  u.durum = "kriz"; u.kalan = rnd(1, 3); u.talep = 0.75; u.soku = -0.28;
  gundemYaz(sec(["Kurda sert dalgalanma ekonomik krize dönüştü; borsa çöktü.", "Büyük bir bankanın batmasıyla finansal kriz patlak verdi.", "Küresel durgunluk ülkeyi de vurdu; ekonomik kriz başladı."]), "kotu", true);
  S.varlik.filter((v) => v.tip === "ev").forEach((v) => (v.deger *= 0.88));
  if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6);
  const i = S.is;
  if (i && !i.yarim && !meslekBul(i.id)?.kpss && !S.hapis && sans(0.18 - (i.perf - 50) / 400)) {
    kayit(`Kriz yüzünden ${i.kurum} küçülmeye gitti; işten çıkarılanların arasında sen de vardın.`, "kotu");
    st("mutluluk", -10); isBirak();
    if (S.calismaYil >= 1) { const n = Math.round(i.maas * S.fiyat * Math.min(12, 1 + S.calismaYil * 0.5)); para(n); kayit(`${tl(n)} kıdem tazminatı aldın.`, "para"); }
  }
  for (const c of canli("cocuk")) if (c.isId && c.yas < 60 && sans(0.1)) { c.isId = null; c.issiz = 1; c.meslek = "işsiz"; c.krizde = true; kayit(`${c.ad} krizde işini kaybetti.`, "kotu"); }
  for (const e of canli("es")) if (e.maas && sans(0.1)) { e.eskiMaas = e.maas; e.maas = 0; e.isiz = true; kayit(`${e.ad} krizde işini kaybetti; evin tek geliri artık sensin.`, "kotu"); }
}
function salginBasla() {
  const u = ulke();
  u.salgin = rnd(1, 2); u.talep *= 0.75;
  gundemYaz("Yeni bir virüs salgını ülkeye ulaştı; okullar uzaktan eğitime geçti, sokağa çıkma kısıtlamaları başladı.", "kotu", true);
  if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 8);
  st("mutluluk", -6);
  salginYili();
}
function salginYili() {
  const yasli = S.yas >= 65, kronik = S.hastalik.some((h) => h.bilinen);
  if (sans(0.35)) {
    const agir = sans(yasli ? 0.25 : kronik ? 0.12 : 0.04);
    st("saglik", agir ? -rnd(15, 30) : -rnd(3, 8));
    kayit(agir ? "Virüse yakalandın ve hastanede, oksijen desteğiyle iki hafta yattın." : "Virüse yakalandın; bir hafta ateşler içinde evde yattın.", "kotu");
  }
  if (S.okul && ["ilk", "orta", "lise"].includes(S.okul.tur) && S.okul.notu != null) { S.okul.notu = kis(S.okul.notu - rnd(2, 6)); kayit("Uzaktan eğitim yılı: ekran başında dersleri takip etmek zor oldu."); }
  if (S.is && !S.is.yarim && ["yazilimci", "muhasebe", "bankaci", "cagri", "muhendis", "mimar"].includes(S.is.id)) kayit("Şirketin evden çalışmaya geçti; pijamayla toplantılara katılıyorsun.");
  for (const p of [...canli("anne"), ...canli("baba")].filter((p) => p.yas >= 70)) if (sans(0.05)) kisiOldu(p, "salgın sırasında virüs yüzünden");
}
function depremKontrol() {
  const risk = DEPREM_RISK[S.sehir] || 0.004;
  if (sans(risk * 0.45)) { depremOl(true); return; }
  if (sans(0.025)) {
    const il = sec(Object.keys(DEPREM_RISK).filter((x) => x !== S.sehir));
    gundemYaz(`${ek(il, "de")} büyük bir deprem oldu; binlerce bina yıkıldı. Bütün ülke yasta.`, "kotu", true);
    st("mutluluk", -4);
    if (S.yas >= 16 && !S.hapis) S._depremYardim = il;
  }
}
function depremOl(bizim) {
  const u = ulke();
  gundemYaz(`${ek(S.sehir, "de")} yıkıcı bir deprem oldu.`, "kotu", true);
  st("mutluluk", -15);
  if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 25);
  const yara = sans(u.canta ? 0.12 : 0.22);
  if (yara) { st("saglik", -rnd(15, 35)); kayit(sec(["Enkazın altında saatlerce kaldın; arama kurtarma ekipleri seni çıkardığında gün ağarıyordu.", "Düşen bir dolabın altında kaldın; bacağın kırıldı."]), "kotu"); }
  else kayit(u.canta ? "Deprem çantanı kaptığın gibi sokağa çıktın; o gece battaniyene sarılıp çadırda uyudun." : "Sallantı durunca pijamalarla sokağa koştun. Gece boyunca arabada bekledin.", "kotu");
  for (const v of S.varlik.filter((v) => v.tip === "ev" && (!v.sehir || v.sehir === S.sehir))) {
    const r = Math.random(), guclu = v.guclu ? 0.35 : 1;
    if (r < 0.12 * guclu) {
      const kayip = v.deger * S.fiyat; v.sil = true;
      const ode = u.dask ? Math.min(kayip, fx(1600000)) : 0;
      if (ode) para(ode);
      kayit(`${v.ad || "Evin"} yıkıldı.${ode ? ` Deprem sigortan ${tl(ode)} ödedi.` : " Sigortan olmadığı için hiçbir şey alamadın."}`, "kotu");
    } else if (r < 0.45 * guclu) {
      const kayip = v.deger * 0.3; v.deger -= kayip;
      const ode = u.dask ? Math.min(kayip * S.fiyat, fx(600000)) : 0;
      if (ode) para(ode);
      kayit(`${v.ad || "Evin"} ağır hasar aldı; duvarlarda derin çatlaklar var.${ode ? ` Deprem sigortan ${tl(ode)} ödedi.` : ""}`, "kotu");
    } else kayit(`${v.ad || "Evin"} depremi hasarsız atlattı.${v.guclu ? " Güçlendirme işe yaradı." : ""}`, "iyi");
  }
  S.varlik = S.varlik.filter((v) => !v.sil);
  const yakinlar = S.kisiler.filter((p) => p.canli && p.tip !== "pet" && ["anne", "baba", "kardes", "es", "cocuk", "arkadas"].includes(p.tip) && !p.uzak);
  for (const p of yakinlar) if (sans(p.yas >= 65 ? 0.04 : 0.015)) kisiOldu(p, "depremde enkaz altında kalarak");
  if (S.is && !S.is.yarim && sans(0.2)) { S.is.perf = kis(S.is.perf - 8); kayit("İş yerin hasar gördü; aylarca geçici bir binada çalıştınız."); }
  u.talep *= 0.8;
}
function kucukGundem() {
  const L = [
    [1.5, () => { st("mutluluk", 5); gundemYaz(sec(["Milli takım büyük bir turnuvada yarı finale yükseldi; bütün şehirler sokaklara döküldü.", "Milli voleybolcular olimpiyat şampiyonu oldu! Maç sonu herkes balkonlardaydı.", "Milli atlet dünya rekoru kırdı; adını bütün ülke öğrendi."]), "iyi"); }],
    [1, () => { if (S.is && S.is.maas && S.is.maas < 60000 && !S.gurbet) { S.is.maas = Math.round(S.is.maas * 1.08); gundemYaz("Asgari ücrete ara zam geldi; düşük maaşlar yükseldi.", "iyi"); } else gundemYaz("Asgari ücret tartışmaları gündemin ilk sırasında."); }],
    [1, () => { gundemYaz("Yapay zekâ dönüşümü hızlandı; birçok sektörde işler değişiyor."); if (S.is && TEKNOLOJI_RISK.includes(S.is.id) && sans(0.25)) { kayit(`${S.is.kurum} işini yapay zekâya devretti; pozisyonun kaldırıldı.`, "kotu"); isBirak(); st("mutluluk", -8); } else if (S.is && S.is.id === "yazilimci") { S.is.maas = Math.round(S.is.maas * 1.1); kayit("Sektörde yazılımcıya talep patladı; maaşına zam geldi.", "iyi"); } }],
    [YANGIN_IL.includes(S.sehir) ? 2 : 0.6, () => { const il = YANGIN_IL.includes(S.sehir) && sans(0.5) ? S.sehir : sec(YANGIN_IL); gundemYaz(`${ek(il, "de")} orman yangınları günlerce sürdü; binlerce hektar ormanlık alan kül oldu.`, "kotu"); if (il === S.sehir) { st("saglik", -3); st("mutluluk", -5); S._afetYardim = il; } }],
    [SEL_IL.includes(S.sehir) ? 2 : 0.6, () => { const il = SEL_IL.includes(S.sehir) && sans(0.5) ? S.sehir : sec(SEL_IL); gundemYaz(`${ek(il, "de")} sel felaketi yaşandı; dereler taştı, köprüler yıkıldı.`, "kotu"); if (il === S.sehir) { const a = S.varlik.find((v) => v.tip === "araba"); if (a && sans(0.4)) { a.deger *= 0.4; kayit("Sel sularına kapılan araban ağır hasar gördü.", "kotu"); } st("mutluluk", -4); } }],
    [0.8, () => { gundemYaz(sec(["İstanbul'da dev bir uluslararası fuar düzenlendi; oteller doldu taştı.", "Türkiye'nin ilk yerli uydusu uzaya fırlatıldı; herkes canlı yayını izledi.", "Yeni hızlı tren hattı açıldı; şehirler arası yolculuk yarıya indi."]), "iyi"); st("mutluluk", 2); }],
    [0.8, () => { gundemYaz(sec(["Kuraklık yüzünden barajlarda su seviyesi kritik düzeye indi; su kesintileri başladı.", "Gıda fiyatları gündemde; pazarda domatesin fiyatı konuşuluyor."])); st("mutluluk", -1); }],
  ];
  const top = L.reduce((a, x) => a + x[0], 0);
  let r = Math.random() * top;
  for (const [w, f] of L) { if (r < w) { f(); return; } r -= w; }
}

/* borsa: ülke şokları hisselere de yansır (borsaYili'nden sonra, aynı yıl içinde) */
YIL_KANCA.push(() => {
  const b = S.borsa, u = S.ulke;
  if (!b || !u || !u.soku) return;
  for (const h of HISSELER) {
    const x = u.soku * (h.sektor === "Banka" || h.sektor === "Turizm" ? 1.3 : h.sektor === "Gıda" ? 0.5 : 1) * rnd(70, 130) / 100;
    const once = b.f[h.id] / (1 + (b.d[h.id] || 0));
    b.f[h.id] = Math.max(0.5, Math.round(b.f[h.id] * (1 + x) * 100) / 100);
    b.d[h.id] = b.f[h.id] / once - 1;
  }
});
giderKanca(() => (S.ulke && S.ulke.dask ? S.varlik.filter((v) => v.tip === "ev").length * 2500 : 0), "ev", "Deprem sigortası");

/* ---------- Gündem sayfası ---------- */
function gundemSayfasi() {
  const u = ulke();
  const evler = S.varlik.filter((v) => v.tip === "ev");
  const risk = DEPREM_RISK[S.sehir] || 0.004;
  let h = `<div class="mk"><span class="etiket">${gYil()} · Türkiye</span><b class="${u.durum === "kriz" || u.salgin ? "kotu" : u.durum === "buyume" ? "iyi" : ""}">${u.salgin ? "Salgın dönemi" : DURUM_AD[u.durum]}</b>
    <small>${u.durum === "kriz" ? "İşten çıkarmalar arttı, işletmelerin müşterisi azaldı, ev fiyatları düştü." : u.durum === "buyume" ? "İşletmeler daha çok kazanıyor, borsa ve ev fiyatları yükseliyor." : "Ekonomi ne çok iyi ne çok kötü."} ${ek(S.sehir, "de")} deprem riski: ${risk >= 0.025 ? "çok yüksek" : risk >= 0.015 ? "yüksek" : risk > 0.004 ? "orta" : "düşük"}.</small></div>`;
  const L = [];
  if (evler.length) L.push(satir({ a: u.dask ? "Deprem sigortası (DASK) aktif" : "Evlerine deprem sigortası yaptır", d: u.dask ? `Yılda ${tl(fx(2500) * evler.length)} · hasarda ödeme yapar` : `Ev başına yılda ${tl(fx(2500))}`, f: () => yap(() => { u.dask = !u.dask; return u.dask ? "Evlerinin deprem sigortasını yaptırdın. Poliçeyi çekmecene koydun." : "Deprem sigortanı yenilemedin."; }) }));
  const zayif = evler.filter((v) => !v.guclu);
  if (zayif.length) L.push(satir({ a: "Evini güçlendir", d: `${zayif[0].ad || "Ev"} · ${tl(Math.round(zayif[0].deger * S.fiyat * 0.08))}`, kapali: S.para < zayif[0].deger * S.fiyat * 0.08 ? "Paran yetmiyor" : null, f: () => yap(() => { const v = zayif[0]; para(-Math.round(v.deger * S.fiyat * 0.08)); v.guclu = true; v.deger *= 1.04; return `${v.ad || "Evin"} için mühendislere zemin etüdü yaptırdın; kolonlar karbon lifle güçlendirildi.`; }) }));
  if (!u.canta && S.yas >= 12) L.push(satir({ a: "Deprem çantası hazırla", d: `${tl(fx(2500))} · su, fener, düdük, ilk yardım`, kapali: S.para < fx(2500) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(2500)); u.canta = true; return "Kapının yanına bir deprem çantası koydun. İçinde su, konserve, fener, düdük ve evrak fotokopileri var."; }) }));
  if (L.length) h += bolum("Hazırlık", L.join(""));
  const t = [...u.tarih].reverse().slice(0, 24);
  h += bolum("Yakın tarih", t.length ? `<div class="ruh-kaynak">${t.map((x) => `<div><span>${esc(x.m)}</span><b class="${x.tur === "kotu" ? "eks" : x.tur === "iyi" ? "art" : ""}">${x.yil}</b></div>`).join("")}</div>` : '<p class="not">Henüz kayda değer bir gelişme olmadı.</p>');
  return { b: "Ülke gündemi", h };
}

OLAYLAR.push(
  { id: "gd-yardim", w: 8, k: (s) => s._depremYardim || s._afetYardim, b: "Afet bölgesi", m: () => { const il = S._depremYardim || S._afetYardim; S._gd = il; S._depremYardim = S._afetYardim = null; return `${ek(il, "de")} yaşanan felaket yüzünden insanlar evsiz kaldı. Nasıl yardım edeceksin?`; }, s: [
    { a: "Gönüllü olarak bölgeye git", f: () => { S.karma += 6; st("saglik", -3); st("mutluluk", 4); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6); if (S.is) S.is.perf = kis(S.is.perf - 3); return { m: `İki hafta boyunca ${ek(S._gd, "de")} çadır kurdun, yemek dağıttın. Bir çocuk sana sarılıp "Abla/abi, geri gelecek misin?" diye sordu.`.replace("Abla/abi", S.cins === "K" ? "Abla" : "Abi"), t: "iyi" }; } },
    { a: "Bağış yap", d: "₺10.000", f: () => { if (S.para < fx(10000)) return "Hesabında bağış yapacak kadar para yoktu; sosyal medyada yardım çağrılarını paylaştın."; para(-fx(10000)); S.karma += 3; return "Bir yardım kuruluşuna bağış yaptın."; } },
    { a: "Kan bağışla", f: () => { S.karma += 2; st("saglik", -1); return "Kızılay çadırının önündeki uzun kuyrukta bekleyip kan verdin."; } },
    { a: "Şimdilik bir şey yapamam" },
  ] },
  { id: "gd-kriz-firsat", w: 2.5, k: (s) => s.ulke && s.ulke.durum === "kriz" && s.para > fx(2e6), b: "Krizde fırsat", m: "Kriz yüzünden ev ve hisse fiyatları dibe vurdu. Bir emlakçı \"Şimdi alan kazanır\" diyor.", s: [
    { a: "Borsada hisse topla", f: () => { const n = Math.round(S.para * 0.3); const ok = HISSELER.filter((h) => h.sektor !== "Kripto"); const h = sec(ok); hisseAl(h.id, n); return `${h.ad} hisselerine ${tl(n)} yatırdın. Herkes satarken sen aldın.`; } },
    { a: "Nakitte kal", f: () => "Riske girmedin; paran bankada güvende." },
  ] },
  { id: "gd-isiz-cocuk", w: 2, k: (s) => S.kisiler.some((p) => p.canli && p.krizde && p.issiz && p.tip === "cocuk"), b: "Çocuğun işsiz", m: () => { const c = S.kisiler.find((p) => p.canli && p.krizde && p.issiz && p.tip === "cocuk"); c.krizde = false; S._gd = c.id; return `${c.ad} krizde işini kaybettiğinden beri evden çıkmıyor.`; }, s: [
    { a: "Kendini toparlayana kadar destek ol", d: "₺60.000", f: () => { const c = kisi(S._gd); if (S.para < fx(60000)) { yakin(c, 4); return `Maddi destek olacak durumda değildin ama ${c.ad} ile her akşam iş ilanlarına birlikte baktınız.`; } para(-fx(60000)); yakin(c, 12); c.issiz = 0; return `${ek(c.ad, "e")} birkaç ay destek oldun; moralini toplayıp yeniden iş aramaya başladı.`; } },
    { a: "Kendi ayakları üstünde durmalı", f: () => { const c = kisi(S._gd); yakin(c, -6); return `${c.ad} biraz kırıldı ama ertesi gün iş ilanlarına bakmaya başladı.`; } },
  ] },
);
