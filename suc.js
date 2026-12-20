/* ÖMÜR — suç ve adalet: suç dünyası, gözaltı ve mahkeme, cezaevi hayatı, tahliye sonrası.
   Polisin seni ne kadar izlediği (iz) ve suçtaki tecrüben (usta) yakalanma ihtimalini belirler. */

function sucKur(s) {
  s.suc = s.suc || { usta: 0, iz: 0, temiz: 0, beraat: 0, erteli: null };
  return s.suc;
}
const sucD = () => sucKur(S);

const SUCLAR = [
  { id: "yankesici", a: "Yankesicilik", suc: "yankesicilik", yas: 14, p: 0.25, kaz: [500, 5000], ceza: [1, 1], iz: 6, d: "Kalabalık otobüste cüzdan avla" },
  { id: "market", a: "Marketten hırsızlık", suc: "hırsızlık", yas: 12, p: 0.18, kaz: [200, 1500], ceza: [1, 1], iz: 3, d: "Küçük iş, küçük risk" },
  { id: "hirsiz", a: "Eve hırsız gir", suc: "konut dokunulmazlığını ihlal ve hırsızlık", yas: 16, p: 0.35, kaz: [20000, 200000], ceza: [1, 3], iz: 12 },
  { id: "dolandir", a: "Telefonla dolandırıcılık", suc: "nitelikli dolandırıcılık", yas: 18, p: 0.36, zeka: true, kaz: [40000, 500000], ceza: [2, 5], iz: 14, d: "\"Polisiz, hesabınız tehlikede\" senaryosu · zekâ işe yarar" },
  { id: "araba", a: "Araba çal", suc: "araç hırsızlığı", yas: 18, p: 0.42, kaz: [150000, 500000], ceza: [2, 4], iz: 16 },
  { id: "uyusturucu", a: "Uyuşturucu sat", suc: "uyuşturucu ticareti", yas: 18, p: 0.33, kaz: [100000, 900000], ceza: [5, 10], iz: 20, d: "Çok kazandırır, çok yakar" },
  { id: "siber", a: "Banka sistemine sız", suc: "bilişim yoluyla nitelikli hırsızlık", yas: 18, p: 0.4, zekaMin: 72, zeka: true, kaz: [400000, 3000000], ceza: [3, 7], iz: 22, d: "Yalnızca çok zeki olanlar dener" },
  { id: "vergi", a: "Vergi kaçır", suc: "vergi kaçakçılığı", yas: 18, p: 0.22, isletme: true, kaz: null, ceza: [1, 3], iz: 10, d: "İşletmenin cirosunu az göster" },
  { id: "kuyumcu", a: "Kuyumcu soy", suc: "silahlı yağma", yas: 18, p: 0.6, kaz: [1000000, 6000000], ceza: [6, 12], iz: 35, d: "Kamera her yerde" },
];
function sucIhtimal(c) {
  const s = sucD();
  let p = c.p * (1 - Math.min(0.45, s.usta / 220)) + s.iz / 260;
  if (c.zeka) p -= (S.st.zeka - 50) / 260;
  if (kisilikVar("sansli")) p -= 0.03;
  return kis(p, 0.04, 0.95);
}
const riskAd = (p) => (p < 0.15 ? "Düşük risk" : p < 0.3 ? "Orta risk" : p < 0.5 ? "Yüksek risk" : "Çok yüksek risk");
function sucOzet() {
  const s = sucD();
  if (S.sabika) return `${S.sabika} sabıka kaydı · ${s.iz >= 40 ? "polis seni izliyor" : "risk ve ödül"}`;
  return s.usta ? `Tecrübe ${Math.round(s.usta)} · iz ${Math.round(s.iz)}` : "Risk ve ödül";
}
function sucSayfasi() {
  const s = sucD();
  let h = `<div class="mk"><span class="etiket">Sicil</span><b class="${S.sabika ? "kotu" : "iyi"}">${S.sabika ? `${S.sabika} sabıka kaydı` : "Tertemiz"}</b>
    <div class="mk-iki"><div><span>Suç tecrüben</span>${bar(s.usta, "")}</div><div><span>Polis takibi</span>${bar(s.iz, "stres")}</div></div>
    <small>${s.erteli ? `Ertelenmiş ${s.erteli.y} yıllık cezan var; ${s.erteli.kalan} yıl içinde yeniden yakalanırsan bu ceza da eklenir.` : s.iz >= 40 ? "Polis seni tanıyor; bir süre sakin durmak akıllıca olur." : "Tecrübe yakalanma riskini düşürür, her iş polisin dikkatini çeker."}</small></div>`;
  const L = SUCLAR.filter((c) => S.yas >= c.yas).map((c) => {
    const isl = c.isletme ? S.varlik.find((v) => v.tip === "isletme") : null;
    const kapali = c.isletme && !isl ? "İşletmen yok" : c.zekaMin && S.st.zeka < c.zekaMin ? "Bu iş için yeterince zeki değilsin" : c.isletme && S.bu.vergi ? "Bu yıl zaten yaptın" : null;
    const p = sucIhtimal(c);
    return satir({ a: c.a, d: `${riskAd(p)} · ${c.d || `${c.ceza[0]}${c.ceza[1] > c.ceza[0] ? "–" + c.ceza[1] : ""} yıl hapis riski`}`, cls: "tehlike", kapali, f: () => yap(() => sucIsle(c, isl)) });
  });
  return { b: "Suç dünyası", h: h + bolum("Ne yapacaksın?", L.join("")) + '<p class="not">Oyundaki suçlar kurgudur; gerçek hayatta bedeli çok ağırdır.</p>' };
}
function sucIsle(c, isl) {
  const s = sucD();
  S.karma -= c.id === "market" ? 1 : 4;
  const p = sucIhtimal(c);
  if (c.isletme) S.bu.vergi = 1;
  if (sans(p)) {
    const y = rnd(c.ceza[0], c.ceza[1]);
    s.iz = kis(s.iz + 10);
    gozalti(c.suc, y);
    return null;
  }
  let kaz = c.kaz ? fx(rnd(c.kaz[0] / 100, c.kaz[1] / 100) * 100) : Math.round((isl ? isl.ciro || 2000000 : 0) * rnd(6, 14) / 100 * S.fiyat);
  kaz = Math.max(kaz, fx(100));
  para(kaz);
  s.usta = kis(s.usta + rnd(3, 7));
  s.iz = kis(s.iz + c.iz * rnd(6, 12) / 10);
  s.temiz++;
  st("mutluluk", 2);
  if (typeof ruh === "function" && S.ruh) S.ruh.stres = kis(S.ruh.stres + Math.round(c.iz / 4));
  const m = {
    market: `Montunun içine birkaç çikolata ve bir şampuan sakladın; kasadan sakin sakin çıktın.`,
    yankesici: `Tramvayda bir cüzdanı fark ettirmeden aldın: ${tl(kaz)}.`,
    hirsiz: `Tatildeki bir ailenin evinden ${tl(kaz)} değerinde eşya çıkardın.`,
    dolandir: `Telefonda kendini savcı olarak tanıttın; yaşlı bir adam ${tl(kaz)} havale etti. İçinde bir yer sızladı.`,
    araba: `Gece yarısı bir SUV'u düz kontakla çalıştırıp parçacıya ${tl(kaz)}'ye sattın.`,
    uyusturucu: `Bir yıl boyunca kulüplerin arka kapısında iş yaptın: ${tl(kaz)}.`,
    siber: `Bir bankanın açığını bulup paravan hesaplara ${tl(kaz)} aktardın. İzini kripto cüzdanlarda kaybettirdin.`,
    vergi: `Faturasız satışlarla cironu az gösterdin; ${tl(kaz)} vergi cebinde kaldı.`,
    kuyumcu: `Maskeyle girdiğin kuyumcudan ${tl(kaz)} değerinde altın çıkardın. Haberlerde görüntülerin dönüyor.`,
  }[c.id];
  return `${m} Her siren sesinde yüreğin ağzına geliyor.`;
}
/* eski çağrılar (devlet, işletme) için uyumluluk */
suc = function (ad, p, kazanc, ceza) {
  S.karma -= 4;
  if (sans(p)) { gozalti(ad, rnd(ceza[0], ceza[1])); return null; }
  para(kazanc); st("mutluluk", 2); sucD().usta = kis(sucD().usta + 4); sucD().iz = kis(sucD().iz + 10);
  return `İşi temiz bitirdin: ${tl(kazanc)} cebinde. Ama her siren sesinde yüreğin ağzına geliyor.`;
};

/* ---------- Gözaltı ve mahkeme ---------- */
function gozalti(ad, yil) {
  const s = sucD();
  const ek2 = s.erteli ? s.erteli.y : 0;
  const tutar = yil + ek2;
  const avk = [...S.kisiler].filter((p) => p.canli && p.tip !== "pet" && /avukat/i.test(p.meslek || "")).sort((a, b) => b.yakinlik - a.yakinlik)[0];
  const aF = fx(90000), uF = fx(650000);
  const Ad = ad[0].toLocaleUpperCase("tr") + ad.slice(1);
  sor({ b: "Gözaltı", m: `Sabaha karşı kapın çalındı. ${Ad} suçundan gözaltına alındın. Savcılık ${tutar} yıl hapis istiyor${ek2 ? ` (ertelenen eski cezan da dahil)` : ""}. Duruşmaya nasıl hazırlanacaksın?`, s: [
    { a: "Devlet avukatı", d: "Ücretsiz · dosyana pek bakamaz", f: () => mahkeme(ad, tutar, 0.07, 1) },
    avk && { a: `${avk.ad} ${avk.soyad} savunsun`, d: `${iliskiAd(avk)} · avukat`, f: () => { yakin(avk, -6); return mahkeme(ad, tutar, 0.25 + avk.yakinlik / 500, 0.8, `${avk.ad} dosyanı gece gündüz çalıştı.`); } },
    { a: "Avukat tut", d: tl(aF), kapali: S.para < aF, f: () => { para(-aF); return mahkeme(ad, tutar, 0.2, 0.8); } },
    { a: "Ünlü ceza avukatı", d: tl(uF), kapali: S.para < uF, f: () => { para(-uF); return mahkeme(ad, tutar, 0.42, 0.6, "Avukatın duruşmada savcının bütün delillerini tek tek çürüttü."); } },
    { a: "Suçunu itiraf et", d: "Etkin pişmanlık · ceza azalır, beraat olmaz", f: () => { S.karma += 3; return mahkeme(ad, tutar, 0, 0.6, "Hâkimin karşısında her şeyi anlattın.", true); } },
  ].filter(Boolean) });
}
function mahkeme(ad, yil, beraatP, carpan, onsoz, itiraf) {
  const s = sucD();
  const ek2 = s.erteli ? s.erteli.y : 0;
  const pre = onsoz ? onsoz + " " : "";
  if (!itiraf && sans(kis(beraatP + (S.st.zeka - 50) / 600 - S.sabika * 0.03, 0, 0.8))) {
    s.beraat++; s.iz = kis(s.iz - 10); st("mutluluk", 10);
    if (s.beraat === 1) kayit("Hayatında ilk kez bir mahkeme salonundan özgür çıktın.");
    return { m: `${pre}Mahkeme delil yetersizliğinden beraatine karar verdi! Adliyenin merdivenlerinden inerken bacakların titriyordu.`, t: "iyi" };
  }
  const y = Math.max(1, Math.round(yil * carpan));
  if (y <= 2 && !S.sabika && !ek2 && sans(itiraf ? 0.75 : 0.55)) {
    S.sabika++;
    s.erteli = { y, kalan: 3 };
    st("mutluluk", -4);
    return { m: `${pre}${y} yıl hapis cezası aldın ama ilk suçun olduğu için cezan ertelendi. Üç yıl içinde yeniden suç işlersen bu cezayı da yatacaksın.`, t: "kotu" };
  }
  s.erteli = null;
  hapse(y, ad);
  return { m: `${pre}Mahkeme ${ad} suçundan ${y} yıl hapis cezasına hükmetti. Kelepçeler takılırken salonda annenin ağladığını duydun.`, t: "kotu" };
}

/* ---------- Cezaevi ---------- */
const _hapseEski = hapse;
hapse = function (yil, suc) {
  _hapseEski(yil, suc);
  Object.assign(S.hapis, { toplam: yil, iyi: 50, saygi: 20, cete: false, kurs: null, kursY: 0, okul: 0, gecen: 0 });
  const sv = canli("sevgili")[0];
  if (sv && sans(0.55)) { ayril(sv); kayit(`${sv.ad} seni bekleyemeyeceğini söyleyen bir mektup gönderdi.`, "kotu"); }
  const es = canli("es")[0];
  if (es && yil >= 4 && sans(0.3)) { kayit(`${es.ad} cezaevine boşanma evraklarıyla geldi.`, "kotu"); bosan(es); }
  if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 20);
};
const KURSLAR = [
  { id: "asci", ad: "Aşçılık", yil: 1 },
  { id: "kuafor", ad: "Berberlik", yil: 1 },
  { id: "insaat", ad: "Duvar ustalığı", yil: 1 },
  { id: "yazilimci", ad: "Bilgisayar programcılığı", yil: 2, zeka: 60 },
];
function cezaeviSayfasi() {
  const h0 = S.hapis;
  const L = [];
  const ekle = (grup, o) => { if (o) L.push({ grup, ...o }); };
  const iyiHal = (d) => { h0.iyi = kis(h0.iyi + d); };
  ekle("Koğuş hayatı", { a: "Avluda spor yap", f: () => yap(() => { const f = azal("spor"); if (!f) return "Bu yıl yeterince şınav çektin."; st("saglik", Math.round(4 * f)); st("gorunus", Math.round(2 * f)); S.hapis.saygi = kis((S.hapis.saygi || 20) + 2); return sec(["Avluda şınav ve barfiks çektin.", "Koğuştakilerle avluda top oynadınız.", "Her sabah avlunun etrafında yüz tur attın."]); }) });
  ekle("Koğuş hayatı", { a: "Kütüphaneye git", f: () => yap(() => { const f = azal("kitap"); if (!f) return "Kütüphanede okumadığın kitap kalmadı."; st("zeka", Math.round(3 * f)); iyiHal(2); return `${sec(["Suç ve Ceza", "İnce Memed", "Tutunamayanlar", "Saatleri Ayarlama Enstitüsü", "Kürk Mantolu Madonna", "Monte Kristo Kontu", "Sefiller"])} okudun.`; }) });
  ekle("Koğuş hayatı", { a: "Atölyede çalış", d: "Az para · iyi hal artar", kapali: S.bu.atolye ? "Bu yıl çalışıyorsun" : null, f: () => yap(() => { S.bu.atolye = 1; const n = fx(rnd(8, 16) * 1000); para(n); iyiHal(8); return `Cezaevi atölyesinde ${sec(["ayakkabı", "mobilya", "tekstil ürünleri", "halı"])} ürettin; yıl boyunca ${tl(n)} biriktirdin.`; }) });
  if (!h0.kurs) ekle("Kendini geliştir", { a: "Meslek kursuna yazıl", d: "Tahliyeden sonra iş bulmak kolaylaşır", f: () => sor({ b: "Meslek kursu", m: "Cezaevinde hangi kursa katılacaksın?", s: [...KURSLAR.map((k) => ({ a: k.ad, d: `${k.yil} yıl`, kapali: k.zeka && S.st.zeka < k.zeka, f: () => { h0.kurs = k.id; h0.kursY = k.yil; iyiHal(5); return `${k.ad} kursuna yazıldın.`; } })), { a: "Vazgeç" }] }) });
  else ekle("Kendini geliştir", { a: "Meslek kursu", d: h0.kursY > 0 ? `${KURSLAR.find((k) => k.id === h0.kurs).ad} · ${h0.kursY} yıl kaldı` : `${KURSLAR.find((k) => k.id === h0.kurs).ad} sertifikan var`, kapali: "Devam ediyor" });
  if (S.egitim < 3) ekle("Kendini geliştir", { a: "Açık liseye kaydol", d: h0.okul ? `${h0.okul}/2 yıl` : "İki yılda lise diploması", kapali: h0.okul ? "Okuyorsun" : null, f: () => yap(() => { h0.okul = 1; iyiHal(5); return "Cezaevinden açık liseye kaydoldun. Koğuşta gece lambasının altında ders çalışıyorsun."; }) });
  const ziyaretci = [...canli("anne"), ...canli("baba"), ...canli("es"), ...canli("cocuk"), ...canli("kardes"), ...canli("arkadas")].filter((p) => p.yas >= 6);
  ekle("Dışarıyla bağ", ziyaretci.length && { a: "Mektup yaz", d: "Yakınlarınla bağını koru", f: () => sor({ b: "Mektup", m: "Kime yazacaksın?", s: [...ziyaretci.slice(0, 5).map((p) => ({ a: `${p.ad} (${iliskiAd(p).toLocaleLowerCase("tr")})`, f: () => { const k = "mk" + p.id; if (S.bu[k]) return `${ek(p.ad, "e")} bu yıl zaten yazdın.`; S.bu[k] = 1; yakin(p, 8); st("mutluluk", 2); return sans(0.25 + p.yakinlik / 150) ? `${ek(p.ad, "e")} uzun bir mektup yazdın. Cevabı geldi; zarfı açmadan önce bir süre elinde tuttun.` : `${ek(p.ad, "e")} mektup yazdın. Cevap gelmedi.`; } })), { a: "Vazgeç" }] }) });
  const gelir = ziyaretci.filter((p) => p.yakinlik >= 45);
  ekle("Dışarıyla bağ", ziyaretci.length && { a: "Açık görüş iste", d: gelir.length ? "Sevdiklerinle aynı masada otur" : "Kimse gelmek istemeyebilir", kapali: S.bu.gorus ? "Bu yıl görüştün" : null, f: () => yap(() => { S.bu.gorus = 1; if (!gelir.length) { st("mutluluk", -5); return { m: "Görüş günü bekledin ama kimse gelmedi. Koğuşa döndüğünde kimseyle konuşmadın.", t: "kotu" }; } const p = sec(gelir); yakin(p, 10); st("mutluluk", 8); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 6); return { m: `${p.ad} açık görüşe geldi. ${p.tip === "cocuk" && p.yas < 12 ? "Kucağına koştu; bir saat boyunca bırakmadın." : "Çay içip eski günlerden konuştunuz."}`, t: "iyi" }; }) });
  ekle("Dışarıyla bağ", { a: "Avukatla itiraz et", d: `${tl(fx(60000))} · cezanda indirim için`, kapali: S.bu.itiraz ? "İtirazın değerlendiriliyor" : S.para < fx(60000) ? "Paran yetmiyor" : h0.kalan <= 1 ? "Az kaldı" : null, f: () => yap(() => { S.bu.itiraz = 1; para(-fx(60000)); if (sans(0.25)) { h0.kalan = Math.max(1, h0.kalan - rnd(1, 2)); return { m: `İstinaf mahkemesi itirazını kısmen kabul etti! Kalan cezan ${h0.kalan} yıla indi.`, t: "iyi" }; } return "İstinaf itirazını reddetti. Avukatın Yargıtay'a gitmeyi önerdi."; }) });
  ekle("Tehlikeli işler", { a: "Kavga çıkar", cls: "tehlike", f: () => yap(() => { S.bu.kavga = 1; iyiHal(-15); if (sans(0.45 + (h0.cete ? 0.2 : 0) + (S.st.saglik - 60) / 400)) { h0.saygi = kis(h0.saygi + 15); st("mutluluk", 3); return "Koğuşta kimin sözünün geçtiğini gösterdin."; } st("saglik", -12); h0.kalan += 1; return { m: "Kavgada yaralandın; disiplin cezasıyla cezan bir yıl uzadı.", t: "kotu" }; }) });
  ekle("Tehlikeli işler", !h0.cete && { a: "Koğuş ağasının ekibine katıl", d: "Koruma sağlar · iyi hal düşer", cls: "tehlike", f: () => yap(() => { h0.cete = true; h0.saygi = kis(h0.saygi + 25); iyiHal(-20); sucD().usta = kis(sucD().usta + 8); return "Koğuşun ağası seni ekibine aldı. Artık kimse sana dokunamaz; ama ağa senden de bir şeyler isteyecek."; }) });
  ekle("Tehlikeli işler", h0.cete && { a: "Ekipten ayrıl", f: () => yap(() => { h0.cete = false; if (sans(0.4)) { st("saglik", -15); return { m: "Ağa ayrılmanı hoş karşılamadı; banyoda dayak yedin.", t: "kotu" }; } iyiHal(10); return "Ekipten ayrıldın. Ağa omuz silkti."; }) });
  ekle("Tehlikeli işler", { a: "Gardiyanla anlaş", d: `${tl(fx(20000))} · telefon ve sigara`, cls: "tehlike", kapali: S.para < fx(20000) ? "Paran yetmiyor" : S.bu.gardiyan ? "Bu yıl anlaştın" : null, f: () => yap(() => { S.bu.gardiyan = 1; para(-fx(20000)); if (sans(0.2)) { iyiHal(-25); h0.kalan += 1; return { m: "Gardiyan yakalandı ve seni de ele verdi. Hücre cezası ve bir yıl ek ceza aldın.", t: "kotu" }; } st("mutluluk", 6); h0.saygi = kis(h0.saygi + 5); return "Gardiyan koğuşa gizlice bir telefon soktu. Geceleri yorgan altında dışarıyı arıyorsun."; }) });
  ekle("Tehlikeli işler", { a: "Firar et", cls: "tehlike", d: "Çok riskli", f: () => yap(() => { if (S.bu.firar) return "Gardiyanlar seni gözlüyor; bu yıl imkânsız."; S.bu.firar = 1; if (sans(0.08 + (h0.cete ? 0.05 : 0))) { S.hapis = null; rozetVer("firari"); st("mutluluk", 12); sucD().iz = 100; S.bayrak.firari = 1; return { m: "Çamaşırhaneden tünel kazıp kaçtın! Artık özgürsün, ama hep arkanı kollayacaksın.", t: "iyi" }; } h0.kalan += 2; iyiHal(-30); st("mutluluk", -6); return { m: "Duvarın dibinde yakalandın. Cezana iki yıl eklendi.", t: "kotu" }; }) });
  const gruplar = [...new Set(L.map((x) => x.grup))];
  const ust = `<div class="mk"><span class="etiket">Cezaevindesin</span><b class="kotu">${h0.kalan} yıl kaldı</b><small>Suç: ${esc(h0.suc)} · toplam ${h0.toplam || h0.kalan + (h0.gecen || 0)} yıl</small>
    <div class="mk-iki"><div><span>İyi hal</span>${bar(h0.iyi ?? 50, "yak")}</div><div><span>Koğuşta saygınlık</span>${bar(h0.saygi ?? 20, "")}</div></div>
    <small>${(h0.iyi ?? 50) >= 65 ? "İyi halin sürerse cezanın bir kısmını dışarıda, denetimli serbestlikle tamamlayabilirsin." : "İyi hal puanın yükselirse erken tahliye ihtimalin artar."}</small></div>`;
  return { b: "Cezaevi", h: ust + gruplar.map((g) => bolum(g, L.filter((x) => x.grup === g).map(satir).join(""))).join("") };
}
const CEZAEVI_OLAY = [
  { k: () => true, f: (h) => { const p = kisiEkle({ tip: "arkadas", yas: S.yas + rnd(-8, 12), yakinlik: rnd(45, 65), meslek: "", kogus: true }); st("mutluluk", 3); return `Koğuşa yeni gelen ${p.ad} ile ranzalarınız yan yana. Geceleri uzun uzun konuşuyorsunuz.`; } },
  { k: () => true, f: (h) => { st("mutluluk", -4); return sec(["Koğuşta sayım sırasında biri bayıldı; herkes saatlerce ayakta bekletildi.", "Kalorifer bütün kış çalışmadı; battaniyelere sarılıp uyudunuz.", "Bayram sabahı koğuşta kimse konuşmadı; herkes dışarıdakileri düşünüyordu."]); } },
  { k: (h) => h.saygi < 30 && !h.cete, f: (h) => { st("saglik", -8); h.saygi = kis(h.saygi + 5); return { m: "Yemekhanede birkaç kişi tepsini devirdi. Karşılık vermeden yerdeki yemeği topladın.", t: "kotu" }; } },
  { k: (h) => h.cete, f: (h) => { if (sans(0.5)) { h.kalan += 1; h.iyi = kis(h.iyi - 15); return { m: "Ağa senden koğuşa yasak madde sokmanı istedi. Arama sırasında yakalandın; cezana bir yıl eklendi.", t: "kotu" }; } para(fx(30000)); return "Ağa için koğuşlar arasında haber taşıdın. Karşılığında kantine para yatırıldı."; } },
  { k: (h) => h.iyi >= 60, f: (h) => { h.iyi = kis(h.iyi + 5); st("mutluluk", 3); return "Cezaevi müdürü seni kütüphane sorumlusu yaptı. Günlerin artık biraz daha hızlı geçiyor."; } },
  { k: () => S.yas >= 25 && sans(0.3), f: (h) => { st("saglik", -6); return "Revirde sıra beklerken ateşin çıktı; doktora ancak üç gün sonra çıkabildin."; } },
  { k: (h) => h.kalan >= 3 && sans(0.08), f: (h) => { const d = Math.ceil(h.kalan / 3); h.kalan -= d; st("mutluluk", 12); return { m: `Meclisten infaz düzenlemesi çıktı! Cezandan ${d} yıl indirildi.`, t: "iyi" }; } },
];
hapisYili = function () {
  const h = S.hapis;
  h.gecen = (h.gecen || 0) + 1;
  h.kalan--;
  if (h.iyi == null) Object.assign(h, { toplam: h.kalan + 1, iyi: 50, saygi: 20 });
  if (!S.bu.kavga) h.iyi = kis(h.iyi + 4);
  st("mutluluk", -rnd(3, 7));
  if (h.kursY > 0) { h.kursY--; if (!h.kursY) { kayit(`${KURSLAR.find((k) => k.id === h.kurs).ad} kursunu bitirip sertifikanı aldın.`, "iyi"); S.bayrak.kurs = h.kurs; } }
  if (h.okul) { h.okul++; if (h.okul > 2) { h.okul = 0; S.egitim = Math.max(S.egitim, 3); kayit("Cezaevinden açık lise diplomanı aldın.", "iyi"); st("mutluluk", 6); } }
  const yakinlar = [...canli("anne"), ...canli("baba"), ...canli("es"), ...canli("cocuk"), ...canli("kardes"), ...canli("arkadas")];
  yakinlar.forEach((p) => { if (!p.kogus) yakin(p, -2); });
  const denetim = h.kalan > 0 && h.gecen >= Math.ceil((h.toplam || 1) / 2) && h.iyi >= 65 && !h.cete && sans(0.45);
  if (denetim || h.kalan <= 0) {
    const once = h.kalan;
    S.hapis = null;
    if (typeof ruh === "function" && S.ruh) S.ruh.stres = kis(S.ruh.stres - 15);
    const karsilayan = yakinlar.filter((p) => p.yakinlik >= 55 && !p.kogus).sort((a, b) => b.yakinlik - a.yakinlik)[0];
    kayit(denetim ? `İyi halin sayesinde ${once} yıl erken, denetimli serbestlikle tahliye edildin.` : "Cezaevinden tahliye oldun.", "iyi");
    kayit(karsilayan ? `${karsilayan.ad} kapıda seni bekliyordu. Uzun süre hiçbir şey söylemeden sarıldınız.` : "Kapıda kimse yoktu; poşetini alıp otobüsle şehre döndün.");
    st("mutluluk", karsilayan ? 15 : 8);
    sucD().cikis = S.yas;
    sucD().iz = Math.round(sucD().iz * 0.5);
    return;
  }
  kayit(`Cezaevinde bir yıl daha geçti. ${h.kalan} yılın kaldı.`);
  const ol = CEZAEVI_OLAY.filter((o) => o.k(h));
  if (ol.length && sans(0.8)) { const r = sec(ol).f(h); if (r) { const m = typeof r === "string" ? r : r.m; kayit(m, r.t || "olay"); dlgEkle({ b: "Cezaevinde", m }); } }
};
YIL_KANCA.push(() => {
  const s = sucD();
  s.iz = Math.round(s.iz * 0.62);
  if (s.erteli && !S.hapis) { s.erteli.kalan--; if (s.erteli.kalan <= 0) { s.erteli = null; kayit("Ertelenen cezanın denetim süresi bitti; dosyan kapandı.", "iyi"); } }
});

OLAYLAR.push(
  { id: "sc-polis-kapi", w: 2, k: (s) => !s.hapis && s.suc && s.suc.iz >= 45, b: "Kapıda polis", m: "Sabah erkenden kapın çalındı. Polis evde arama yapmak istiyor.", s: [
    { a: "İçeri al", f: () => { if (sans(0.35)) { gozalti("suç eşyası bulundurma", rnd(1, 3)); return null; } sucD().iz = kis(sucD().iz - 15); return "Polis evi baştan aşağı aradı ama bir şey bulamadı."; } },
    { a: "Avukatını ara", f: () => { para(-fx(15000)); sucD().iz = kis(sucD().iz - 8); return "Avukatın arama kararını sordu; polis eli boş döndü. Ama seni artık daha yakından izliyorlar."; } },
    { a: "Arka kapıdan kaç", cls: "tehlike", f: () => { if (sans(0.5)) { gozalti("polisten kaçma ve suç", rnd(2, 4)); return null; } sucD().iz = 100; return "Bahçe duvarından atlayıp kaçtın. Artık arananlar listesindesin."; } },
  ] },
  { id: "sc-ortak", w: 1.5, k: (s) => !s.hapis && s.suc && s.suc.usta >= 25 && s.yas >= 18, b: "Eski suç ortağı", m: () => `Eski tanıdıklardan ${sec(["Kör Ali", "Topal Necmi", "Kel Sinan", "Çirkin Cemo"])} aradı: "Büyük bir iş var, bir kişi eksiğiz."`, s: [
    { a: "Varım", cls: "tehlike", f: () => { S.karma -= 5; if (sans(0.38 - sucD().usta / 500)) { gozalti("örgütlü hırsızlık", rnd(3, 7)); return null; } const n = fx(rnd(400, 2500) * 1000); para(n); sucD().usta = kis(sucD().usta + 8); sucD().iz = kis(sucD().iz + 25); return `Bir nakliye kamyonunu boşalttınız. Payına ${tl(n)} düştü.`; } },
    { a: "Ben o işleri bıraktım", f: () => { S.karma += 3; st("mutluluk", 2); return "Telefonu kapattın. Bir daha arayacağını sanmıyorsun."; } },
  ] },
  { id: "sc-sabika-is", w: 2, k: (s) => !s.hapis && s.sabika && s.suc && s.suc.cikis != null && s.yas - s.suc.cikis <= 3 && !s.is, b: "Sabıka kaydı", m: "Bir iş görüşmesinde insan kaynakları müdürü adli sicil kaydını istedi.", s: [
    { a: "Dürüstçe anlat", f: () => { if (sans(0.35)) { S.karma += 2; const m = meslekBul(S.bayrak.kurs || sec(["garson", "kurye", "insaat", "fabrika"])); if (m && !hataliIs(m)) { return basvurDirekt(m, "Müdür bir süre sustu, sonra \"Herkes ikinci bir şansı hak eder\" dedi."); } } st("mutluluk", -4); return "Müdür nazikçe teşekkür etti. Telefonun bir daha çalmadı."; } },
    { a: "Görüşmeden kalk", f: () => { st("mutluluk", -3); return "Kâğıdı masaya bırakıp çıktın."; } },
  ] },
  { id: "sc-sertifika", w: 2.5, k: (s) => !s.hapis && s.bayrak.kurs && !s.is && s.yas >= 18 && s.yas < 60, b: "Sertifikan işe yaradı", m: () => `Cezaevinde aldığın ${KURSLAR.find((k) => k.id === S.bayrak.kurs).ad.toLocaleLowerCase("tr")} sertifikasını gören bir işveren seni denemek istiyor.`, s: [
    { a: "Hemen başlarım", f: () => { const m = meslekBul(S.bayrak.kurs); return basvurDirekt(m, "İlk gün herkesten erken geldin."); } },
    { a: "Şimdilik değil" },
  ] },
  { id: "sc-firari-yakalandi", w: 3, k: (s) => !s.hapis && s.bayrak.firari && s.suc && s.suc.iz >= 30, f: () => { if (sans(0.4)) { S.bayrak.firari = 0; hapse(rnd(3, 6), "firar ve eski cezası"); return { m: "Bir kimlik kontrolünde tanındın. Firari olarak yakalanıp cezaevine geri gönderildin.", t: "kotu" }; } return "Sokakta bir polis arabası yavaşladı; nefesini tuttun. Araba geçip gitti."; } },
  { id: "sc-ikinci-sans", w: 1.5, k: (s) => !s.hapis && s.sabika && s.suc && s.suc.cikis != null && s.yas - s.suc.cikis >= 5 && s.karma >= 0, f: () => { st("mutluluk", 4); S.karma += 2; return "Mahallede gençlere cezaevinde geçen yıllarını anlattın. Biri sonra yanına gelip \"Sayende vazgeçtim\" dedi."; } },
);
/* sertifika ya da sabıka olaylarında doğrudan işe yerleştirir */
function hataliIs(m) { return !m || (m.sabikasiz && S.sabika) || (m.eg || 0) > S.egitim; }
function basvurDirekt(m, onsoz) {
  if (!m || hataliIs(m)) { st("mutluluk", 2); return `${onsoz} Ama aradıkları pozisyon için eğitimin yetmedi.`; }
  if (S.is) isBirak();
  S.is = { id: m.id, unvan: m.un ? m.un[0] : m.ad, kurum: m.kurum ? sec(m.kurum) : sec(["Köşe Kafe", "Semt Lokantası", "Mahalle Berberi", "Yapı Kooperatifi"]), sv: 0, maas: m.maas, perf: 55, yil: 0, yarim: !m.un };
  st("mutluluk", 8);
  return { m: `${onsoz} ${S.is.unvan} olarak işe başladın.`, t: "iyi" };
}
