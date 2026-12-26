/* Ömür — mahalle ve komşular: apartman komşuları, apartman toplantısı, aidat ve yöneticilik,
   mahalle itibarı, bayram ziyaretleri, ramazan, kurban, aşure ve hıdırellez gibi gelenekler.
   Durum S.mah = { anahtar, ad, apt, komsu[], itibar, yonetici, protesto, aidatBorc, sid }. */

const KOMSU_TIP = [
  { tip: "Dedikoducu teyze", cins: "K", yas: [58, 76] },
  { tip: "Emekli öğretmen", yas: [64, 80] },
  { tip: "Genç çift", yas: [25, 33] },
  { tip: "Öğrenci evi", yas: [19, 23] },
  { tip: "Huysuz amca", cins: "E", yas: [62, 82] },
  { tip: "Kalabalık aile", yas: [35, 48] },
  { tip: "Mahallenin bakkalı", cins: "E", yas: [45, 65] },
  { tip: "Gece çalışan hemşire", cins: "K", yas: [28, 45] },
  { tip: "Kedici abla", cins: "K", yas: [30, 55] },
  { tip: "Yeni taşınan", yas: [28, 50] },
];
const MAH_ADLARI = ["Çınarlı", "Gül", "Yıldız", "Bahçelievler", "Esentepe", "Hürriyet", "Cumhuriyet", "Kavaklı", "Merkez", "Fatih", "Yeşiltepe", "Çamlık", "Selvili", "Barbaros"];
const APT_ADLARI = ["Huzur", "Saadet", "Lale", "Papatya", "Güneş", "Mavi Köşk", "Deniz", "Nur", "Kardelen", "Akasya"];

const mahAnahtar = () => `${S.sehir}|${S.evde ? "aile" : evSahibi() ? "ev" : "kira"}|${S.gurbet ? "gurbet" : ""}`;
function komsuUret(tipler) {
  const t = tipler || KOMSU_TIP.slice().sort(() => Math.random() - 0.5).slice(0, 5);
  const M = S.mah || { sid: 0 };
  return t.map((x) => { const cins = x.cins || sec(["E", "K"]); return { i: ++M.sid, ad: adSec(cins), soyad: sec(SOYADLAR), cins, gor: gorunusUret(cins), yas: rnd(x.yas[0], x.yas[1]), tip: x.tip, kat: rnd(1, 6), il: rnd(35, 60) }; });
}
function mahHazir() {
  if (S.yas < 4 || S.hapis) return null;
  const a = mahAnahtar();
  if (!S.mah || S.mah.anahtar !== a) {
    const eski = S.mah;
    S.mah = { anahtar: a, ad: `${sec(MAH_ADLARI)} Mahallesi`, apt: `${sec(APT_ADLARI)} Apartmanı`, komsu: [], itibar: 50, yonetici: false, protesto: false, aidatBorc: 0, sid: eski ? eski.sid : 0, gelis: S.yas };
    S.mah.komsu = komsuUret();
  }
  return S.mah;
}
const mahKendi = () => !S.evde && S.yas >= 18;
const itibarAd = (v) => (v >= 80 ? "Mahallenin gözdesi" : v >= 60 ? "Sevilen komşu" : v >= 40 ? "Sıradan komşu" : v >= 20 ? "Hakkında konuşuluyor" : "Mahallenin baş belası");
const ilAd = (v) => (v >= 75 ? "Can dostun" : v >= 55 ? "İyi komşu" : v >= 35 ? "Selamlaşıyorsunuz" : v >= 15 ? "Soğuk" : "Küssünüz");
const AIDAT = 1200;

function mahalleSayfasi() {
  const M = mahHazir();
  if (!M) return { b: "Mahalle", h: `<p class="not">Mahalle hayatı biraz büyüyünce başlar.</p>` };
  const k = "mh-";
  let h = `${typeof mh3Kapak === "function" ? mh3Kapak() : ""}<div class="mk"><span class="etiket">${esc(M.ad)} · ${esc(M.apt)}</span><b>${itibarAd(M.itibar)}</b>
    <div class="mk-iki"><div><span>Mahalle itibarın</span><b>${Math.round(M.itibar)}</b></div><div><span>Aylık aidat</span><b>${mahKendi() ? (M.yonetici ? "Muafsın" : tl(fx(AIDAT))) : "Ailen ödüyor"}</b></div>
    <div><span>Görevin</span><b>${M.yonetici ? "Apartman yöneticisi" : "Kat maliki"}</b></div><div><span>Aidat borcu</span><b class="${M.aidatBorc ? "eks" : ""}">${M.aidatBorc ? tl(M.aidatBorc * S.fiyat) : "Yok"}</b></div></div>
    <span class="etiket">İtibar</span>${bar(M.itibar, "yak")}</div>`;
  h += bolum("Komşuların", M.komsu.map((c) => satir({ sol: `<span class="mini">${avatar(c.gor, c.yas, c.cins, { bg: "#e4ded2" })}</span>`, a: `${c.ad} ${c.soyad}`, d: `${c.tip} · ${c.kat}. kat · ${ilAd(c.il)}`, ek: bar(c.il, "yak"), f: () => sayfaAc(() => komsuSayfasi(c)) })).join(""));
  const A = [];
  if (S.yas >= 18) {
    A.push(satir({ a: "Apartman toplantısına katıl", d: "Gündemde neler var?", kapali: S.bu[k + "top"] ? "Bu yılki toplantı yapıldı" : null, f: () => aptToplanti() }));
    if (mahKendi() && !M.yonetici) A.push(satir({ a: "Yöneticiliğe aday ol", d: "Aidattan muaf olursun; dertler senin olur", kapali: S.yas < 23 ? "Biraz daha büyümelisin" : S.bu[k + "aday"] ? "Bu yıl aday oldun" : null, f: () => yap(() => { S.bu[k + "aday"] = 1; if (sans(0.2 + M.itibar / 140)) { M.yonetici = true; M.protesto = false; M.itibar = kis(M.itibar + 4); return { m: `${ek(M.apt, "in")} yeni yöneticisi sensin! Önceki yönetici dosyaları ve bir poşet makbuzu kapına bıraktı.`, t: "iyi" }; } return `Seçimi ${sec(M.komsu).ad} kazandı. "Gençlere fırsat verelim" diyen sendin oysa.`; }) }));
    if (M.yonetici) A.push(satir({ a: "Yöneticilikten istifa et", cls: "tehlike", f: () => yap(() => { M.yonetici = false; M.itibar = kis(M.itibar - 3); return "Yöneticilikten istifa ettin. Kimse istemediği için toplantı üç saat sürdü."; }) }));
    if (mahKendi() && !M.yonetici) A.push(M.protesto
      ? satir({ a: "Aidatları ödemeye başla", d: M.aidatBorc ? `Birikmiş borç ${tl(M.aidatBorc * S.fiyat)} da ödenir` : "", kapali: S.para < M.aidatBorc * S.fiyat ? "Paran yetmiyor" : null, f: () => yap(() => { para(-M.aidatBorc * S.fiyat); M.aidatBorc = 0; M.protesto = false; M.itibar = kis(M.itibar + 5); return "Birikmiş aidatlarını ödedin. Yönetici ilk kez sana gülümsedi."; }) })
      : satir({ a: "Aidatı ödemeyi bırak", d: "Asansör yıllardır bozuk…", cls: "tehlike", f: () => yap(() => { M.protesto = true; M.itibar = kis(M.itibar - 8); return "\"Asansör çalışana kadar aidat yok!\" dedin. Apartman grubunda mesajlar bir anda çoğaldı."; }) }));
  }
  h += bolum("Apartman", A.join(""));
  const G = [];
  if (S.yas >= 16) {
    G.push(satir({ a: "Aşure pişirip dağıt", d: tl(fx(800)), kapali: S.bu[k + "asure"] ? "Bu yıl dağıttın" : null, f: () => yap(() => { S.bu[k + "asure"] = 1; para(-fx(800)); M.itibar = kis(M.itibar + 3); for (const c of M.komsu) c.il = kis(c.il + rnd(1, 4)); return `Kocaman bir tencere aşure pişirdin; nar taneleri, ceviz ve tarçınla süsleyip bütün kapıları çaldın. ${sec(M.komsu).ad} kâseni ertesi gün börekle geri getirdi.`; }) }));
    G.push(satir({ a: "Komşulara bayram tatlısı götür", d: "Baklava ya da şekerpare", kapali: S.bu[k + "tatli"] ? "Bu yıl götürdün" : null, f: () => yap(() => { S.bu[k + "tatli"] = 1; para(-fx(600)); M.itibar = kis(M.itibar + 2); const c = sec(M.komsu); c.il = kis(c.il + 6); return `Kapı kapı dolaşıp tatlı dağıttın. ${c.ad}: "Tabağı boş göndermeyiz" dedi; tabak bir hafta sonra sarmayla döndü.`; }) }));
    G.push(satir({ a: "Hıdırellez'de dilek as", d: "Gül ağacına bir dilek", kapali: S.bu[k + "hid"] ? "Bu yıl dileğini astın" : null, f: () => sor({ b: "Hıdırellez", m: "5 Mayıs gecesi gül dalına ne dilersin?", s: [
      { a: "Bir ev", f: () => hidirellez("ev") }, { a: "Aşk", f: () => hidirellez("ask") }, { a: "Sağlık", f: () => hidirellez("saglik") }, { a: "Para", f: () => hidirellez("para") },
    ] }) }));
  }
  if (mahKendi()) G.push(satir({ a: "Sokak iftarı düzenle", d: `Ramazan'da bütün sokağa · ${tl(fx(15000))}`, kapali: S.bu[k + "iftar"] ? "Bu yıl düzenledin" : S.para < fx(15000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "iftar"] = 1; para(-fx(15000)); M.itibar = kis(M.itibar + 7); for (const c of M.komsu) c.il = kis(c.il + 5); S.karma = (S.karma || 0) + 3; st("mutluluk", 5); return "Sokağa uzun masalar kurdunuz. Ezanla birlikte bütün mahalle aynı sofrada orucunu açtı; çocuklar pide kuyruğundan dönerken yarısını yemişti."; }) }));
  h += bolum("Gelenekler", G.join(""));
  return { b: "Mahalle", h };
}
function hidirellez(d) {
  S.bu["mh-hid"] = 1;
  S._hid = { d, yas: S.yas };
  st("mutluluk", 2);
  return "Dileğini bir kâğıda yazıp gül ağacının dalına astın. Sabah ateşin üstünden atladınız; bakalım bu yıl ne getirecek.";
}

function komsuSayfasi(c) {
  const M = mahHazir();
  if (!M || !M.komsu.includes(c)) return mahalleSayfasi();
  const k = "mh-k" + c.i + "-";
  const bir = (x) => { if (S.bu[k + x]) return false; S.bu[k + x] = 1; return true; };
  let h = `<div class="mk"><div class="oh-kafa"><span class="oh-av">${avatar(c.gor, c.yas, c.cins, { bg: "#e4ded2" })}</span><div><span class="etiket">${esc(c.tip)} · ${c.kat}. kat</span><b>${esc(c.ad)} ${esc(c.soyad)}</b><small>${c.yas} yaşında · ${ilAd(c.il)}</small></div></div><span class="etiket">Komşuluk</span>${bar(c.il, "yak")}</div>`;
  const L = [
    satir({ a: "Merdivende selamlaş, hatır sor", kapali: S.bu[k + "s"] ? "Bu yıl konuştunuz" : null, f: () => yap(() => { bir("s"); c.il = kis(c.il + rnd(2, 5)); return sec([`${c.ad} ile kapı önünde yarım saat havadan sudan konuştunuz.`, `${c.ad} sana ${sec(["torunlarının", "çocuklarının", "kedisinin", "kirasının", "dizinin"])} fotoğraflarını gösterdi.`, `${c.ad} "Bu apartmanda bir sen adam gibisin" dedi. Herkese söylüyor olabilir.`]); }) }),
    satir({ a: "Çaya davet et", kapali: S.yas < 14 ? "Bunun için biraz küçüksün" : S.bu[k + "c"] ? "Bu yıl davet ettin" : null, f: () => yap(() => { bir("c"); c.il = kis(c.il + rnd(4, 9)); M.itibar = kis(M.itibar + 1); return c.tip === "Dedikoducu teyze" ? `${c.ad} çayın yanında apartmandaki herkesin sırrını anlattı. Senin sırlarını da başkalarına anlatacağı kesin.` : `${c.ad} ile ince belli bardaklarda çay içtiniz; ${sec(["eski mahalleyi", "pazardaki fiyatları", "deprem yönetmeliğini", "maçı"])} konuştunuz.`; }) }),
    satir({ a: "Yemek götür", d: "Tabak boş dönmez", kapali: S.yas < 12 ? "Bunun için biraz küçüksün" : S.bu[k + "y"] ? "Bu yıl götürdün" : null, f: () => yap(() => { bir("y"); c.il = kis(c.il + rnd(5, 10)); para(-fx(300)); return sans(0.6) ? `${ek(c.ad, "e")} sıcak sıcak ${sec(["mercimek çorbası", "kuru fasulye", "fırın makarna", "kek"])} götürdün. Tabak ertesi gün ${sec(["içli köfteyle", "sarmayla", "baklavayla", "poğaçayla"])} geri geldi.` : `${ek(c.ad, "e")} yemek götürdün. Tabağın iki aydır dönmedi; artık onun tabağı.`; }) }),
    satir({ a: "Yardım et", d: c.yas >= 65 ? "Pazar çantaları, ilaçlar, faturalar" : "Taşınma, tamir, çocuk bakımı", kapali: S.yas < 10 ? "Bunun için biraz küçüksün" : S.bu[k + "h"] ? "Bu yıl yardım ettin" : null, f: () => yap(() => { bir("h"); c.il = kis(c.il + rnd(6, 12)); M.itibar = kis(M.itibar + 3); S.karma = (S.karma || 0) + 2; st("saglik", -1); return c.yas >= 65 ? `${ek(c.ad, "in")} faturalarını internetten ödedin, ilaçlarını eczaneden aldın. "Allah senden razı olsun evladım" dedi.` : `${ek(c.ad, "in")} ${sec(["yeni dolabını kurdun", "balkondaki gideri açtın", "taşınmasına yardım ettin", "çocuğuna bir akşam baktın"])}.`; }) }),
  ];
  if (S.yas >= 18) L.push(satir({ a: "Borç iste", d: "Küçük bir miktar", kapali: c.il < 55 ? "O kadar samimi değilsiniz" : S.bu[k + "b"] ? "Bu yıl istedin" : null, f: () => yap(() => { bir("b"); if (sans(0.35 + c.il / 200)) { const n = fx(rnd(2, 10) * 1000); para(n); c.il = kis(c.il - 5); c.alacak = (c.alacak || 0) + n / S.fiyat; return `${c.ad} sana ${tl(n)} verdi: "Acelesi yok."`; } c.il = kis(c.il - 8); return `${c.ad} "Ay bu ay bizim de durum kötü" dedi.`; }) }));
  if (c.alacak) L.push(satir({ a: "Borcunu öde", d: tl(c.alacak * S.fiyat), kapali: S.para < c.alacak * S.fiyat ? "Paran yetmiyor" : null, f: () => yap(() => { para(-c.alacak * S.fiyat); c.alacak = 0; c.il = kis(c.il + 10); return `${ek(c.ad, "e")} borcunu bir kutu çikolatayla birlikte geri verdin.`; }) }));
  L.push(satir({ a: "Dedikodusunu yap", cls: "tehlike", kapali: S.bu[k + "d"] ? "Bu yıl yeterince konuştun" : null, f: () => yap(() => { bir("d"); st("mutluluk", 1); if (sans(0.4)) { c.il = kis(c.il - 25); M.itibar = kis(M.itibar - 6); return `Anlattıkların ${ek(c.ad, "in")} kulağına gitti. Artık merdivende seni görünce kapısını kapatıyor.`; } return `${c.ad} hakkında bildiklerini ${sec(M.komsu.filter((x) => x !== c)).ad} ile paylaştın. Bir süre eğlenceliydi.`; }) }));
  L.push(satir({ a: "Gürültüden şikâyet et", cls: "tehlike", kapali: S.yas < 16 ? "Bunu ailen halleder" : S.bu[k + "sk"] ? "Bu yıl şikâyet ettin" : null, f: () => yap(() => { bir("sk"); if (sans(0.5)) { c.il = kis(c.il - 6); return `${c.ad} özür diledi; artık geceleri çamaşır makinesini çalıştırmıyor.`; } c.il = kis(c.il - 20); M.itibar = kis(M.itibar - 3); return `${c.ad} "Sen kendi gürültüne bak" dedi ve kapıyı yüzüne kapattı. Apartman grubunda isim vermeden bir mesaj paylaştı; herkes kimi kastettiğini anladı.`; }) }));
  h += bolum("Ne yapmak istersin?", L.join(""));
  return { b: c.ad, h };
}

const GUNDEM = [
  { m: "Asansör yine bozuldu; tamir için her daireden ek ödeme isteniyor.", s: [
    { a: "Ödemeyi kabul et", f: (M) => { if (mahKendi() && !M.yonetici) para(-fx(5000)); M.itibar = kis(M.itibar + 3); return "Ek ödemeyi kabul ettiniz. Asansör iki hafta sonra çalıştı; üç hafta sonra yine bozuldu."; } },
    { a: "Yönetici önce hesap versin", f: (M) => { M.itibar = kis(M.itibar + (M.yonetici ? -6 : 2)); return M.yonetici ? "Kendinden hesap sordun. Toplantı tuhaf bir hâl aldı." : "Yöneticiden makbuzları istedin. Bir kısmı bulundu."; } },
  ] },
  { m: "Otopark meselesi: Birisi her gün iki yere park ediyor.", s: [
    { a: "Numara verilsin, herkes kendi yerine", f: (M) => { M.itibar = kis(M.itibar + 4); return "Otoparka numaralar boyandı. İki yere park eden komşu artık sana selam vermiyor."; } },
    { a: "Kimseyi kırmayalım", f: (M) => { M.itibar = kis(M.itibar + 1); return "Konu bir sonraki toplantıya kaldı. Her yıl olduğu gibi."; } },
  ] },
  { m: "Kapıcı maaşına zam isteniyor; bazıları kapıcıyı tamamen kaldırmak istiyor.", s: [
    { a: "Zam yapılsın", f: (M) => { if (mahKendi() && !M.yonetici) para(-fx(3000)); M.itibar = kis(M.itibar + 4); S.karma = (S.karma || 0) + 1; return "Kapıcı efendiye zam yapıldı. Ertesi sabah kapında taze ekmek vardı."; } },
    { a: "Kapıcıya gerek yok", f: (M) => { M.itibar = kis(M.itibar - 4); return "Oylama sonunda kapıcı kaldırıldı. Çöpleri artık herkes kendisi indiriyor; yani kimse indirmiyor."; } },
  ] },
  { m: "Çatı akıtıyor; en üst kattakiler isyanda. Deprem güçlendirmesi de gündemde.", s: [
    { a: "Güçlendirme yapılsın", f: (M) => { if (mahKendi() && !M.yonetici) para(-fx(12000)); M.itibar = kis(M.itibar + 5); return "Uzun tartışmalardan sonra deprem güçlendirmesine karar verildi. Kolonlara karbon lif sarıldı; içiniz biraz rahatladı."; } },
    { a: "Sadece çatı onarılsın", f: (M) => { if (mahKendi() && !M.yonetici) para(-fx(3000)); return "Çatıya izolasyon yapıldı. Güçlendirme \"seneye\" kaldı."; } },
  ] },
  { m: "Bahçeye kedi evi konsun mu? Huysuz komşu karşı, kedici komşu ısrarcı.", s: [
    { a: "Kedi evi konsun", f: (M) => { M.itibar = kis(M.itibar + 2); for (const c of M.komsu) if (c.tip === "Kedici abla") c.il = kis(c.il + 15); else if (c.tip === "Huysuz amca") c.il = kis(c.il - 10); return "Bahçeye iki kedi evi kondu. Mahallenin bütün kedileri ertesi gün taşındı."; } },
    { a: "Konmasın", f: (M) => { for (const c of M.komsu) if (c.tip === "Kedici abla") c.il = kis(c.il - 15); else if (c.tip === "Huysuz amca") c.il = kis(c.il + 10); return "Kedi evi reddedildi. Kediler yine de geldi; sadece evleri yok."; } },
  ] },
];
function aptToplanti() {
  S.bu["mh-top"] = 1;
  const M = mahHazir(), g = sec(GUNDEM);
  const kim = sec(M.komsu);
  sor({ b: "Apartman toplantısı", m: `Zemin kattaki boş dairede, plastik sandalyelerde toplandınız. ${kim.ad} söz alıyor: ${g.m}`, s: g.s.map((x) => ({ a: x.a, f: () => { const r = x.f(M); st("mutluluk", -1); return r; } })).concat([{ a: "Toplantıdan erken kaç", f: () => { M.itibar = kis(M.itibar - 2); return "\"Ocakta yemeğim var\" deyip çıktın. Kararlar sensiz alındı; aidat arttı."; } }]) });
  return null;
}

/* ---------- yıl akışı ---------- */
giderKanca(() => {
  const M = S.mah;
  if (!M || !mahKendi() || M.yonetici || M.protesto || M.anahtar !== mahAnahtar()) return 0;
  return AIDAT * 12;
}, "ev", "Apartman aidatı");
YIL_KANCA.push(() => {
  const M = mahHazir();
  if (!M) return;
  if (M.protesto && mahKendi() && !M.yonetici) { M.aidatBorc += AIDAT * 12; M.itibar = kis(M.itibar - 3); if (M.aidatBorc >= AIDAT * 24) S._mhAidat = 1; }
  if (M.yonetici && sans(0.5)) S._mhYon = 1;
  for (const c of M.komsu) { c.yas++; c.il = kis(Math.round(c.il + (50 - c.il) * 0.12)); }
  // yaşlı komşular vefat eder, yerine yenisi gelir
  const olen = M.komsu.find((c) => c.yas >= 75 && sans(0.04 + (c.yas - 75) * 0.015));
  if (olen) { S._mhOlum = { ad: olen.ad, il: olen.il, tip: olen.tip }; M.komsu = M.komsu.filter((c) => c !== olen); const yeni = komsuUret([sec(KOMSU_TIP.filter((t) => t.tip === "Yeni taşınan" || t.tip === "Genç çift" || t.tip === "Öğrenci evi"))])[0]; M.komsu.push(yeni); S._mhYeni = yeni.i; }
  else if (sans(0.06)) { const gid = sec(M.komsu.filter((c) => c.yas < 70)); if (gid) { M.komsu = M.komsu.filter((c) => c !== gid); const yeni = komsuUret([sec(KOMSU_TIP)])[0]; M.komsu.push(yeni); S._mhYeni = yeni.i; kayit(`Komşun ${gid.ad} başka bir şehre taşındı. Kamyon gidince merdiven boşluğu bir garip kaldı.`); } }
  // itibar ortalamaya döner
  M.itibar = kis(Math.round(M.itibar + (50 - M.itibar) * 0.12 + M.komsu.reduce((t, c) => t + (c.il - 50), 0) / 250));
  // hıdırellez dileği
  if (S._hid && S._hid.yas < S.yas) {
    const d = S._hid.d; S._hid = null;
    if (sans(0.3)) {
      if (d === "para") { const n = fx(rnd(5, 30) * 1000); para(n); kayit(`Hıdırellez'de dilediğin para bir şekilde geldi: ${tl(n)} beklenmedik bir ödeme aldın.`, "iyi"); }
      else if (d === "saglik") { st("saglik", 5); kayit("Hıdırellez'de dilediğin gibi bütün yıl turp gibiydin.", "iyi"); }
      else if (d === "ask") { st("mutluluk", 3); kayit("Hıdırellez dileğin aklında; kalbin bu yıl biraz daha açık.", "iyi"); }
      else kayit("Hıdırellez'de bir ev dilemiştin; emlak ilanlarına bakarken içinde bir umut var.");
    }
  }
});

/* ---------- etkinlik sayfasına bağlantı ---------- */
const _etkinlikMah = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikMah();
  const M = mahHazir();
  if (M) r.h += bolum("Mahalle", satir({ a: "Mahalle ve komşular", d: `${M.ad} · ${itibarAd(M.itibar)}`, f: () => sayfaAc(mahalleSayfasi) }));
  return r;
};

/* ---------- olaylar ---------- */
const mhK = () => (S.mah && S.mah.komsu) || [];
OLAYLAR.push(
  { id: "mh-bayram-ziyaret", w: 2.5, k: (s) => s.yas >= 18 && !s.hapis && !s.evde && !s.bu["mh-bz"], b: "Bayram sabahı", m: () => { S.bu["mh-bz"] = 1; return `${sec(["Ramazan", "Kurban"])} Bayramı geldi. Kolonyalar hazır, şekerler kâsede. Bu bayramı nasıl geçireceksin?`; }, s: [
    { a: "Büyükleri tek tek ziyaret et", f: () => { const L = [...canli("anne"), ...canli("baba"), ...canli("kardes").filter((p) => p.yas > S.yas)]; for (const p of L) yakin(p, 8); st("mutluluk", 4); if (S.mah) S.mah.itibar = kis(S.mah.itibar + 2); return L.length ? `${L.map((p) => p.ad).slice(0, 3).join(", ")} ve bütün büyüklerin elini öptün. Midende üç tabak baklava, cebinde kolonya kokusu var.` : "Ailenin büyükleri artık yok; mahallenin büyüklerini dolaştın. Emekli öğretmen seni görünce ağladı."; } },
    { a: "Kapıya gelen çocuklara harçlık ve şeker ver", f: () => { para(-fx(1500)); if (S.mah) { S.mah.itibar = kis(S.mah.itibar + 4); } st("mutluluk", 3); return "Kapı sabahtan akşama kadar çaldı. Kâsedeki şekerler öğlene bitti; son gelenlere bozuk para verdin."; } },
    { a: "Bayramı tatille değerlendir", f: () => { para(-fx(20000)); st("mutluluk", 5); for (const p of [...canli("anne"), ...canli("baba")]) yakin(p, -6); return "Dokuz günlük tatili güneyde geçirdin. Annen telefonda \"Bayram bayram gibi değildi\" dedi."; } },
    { a: "Evde dinlen", f: () => { st("saglik", 2); return "Bayramın üç gününü de pijamayla geçirdin. Görüntülü aramada herkese el salladın."; } },
  ] },
  { id: "mh-ramazan", w: 1.5, k: (s) => s.yas >= 12 && !s.hapis && !s.bu["mh-rm"], b: "Ramazan", m: () => { S.bu["mh-rm"] = 1; return "Ramazan geldi. Sahur davulcusu gece üçte sokaktan geçiyor; akşamları fırının önünde pide kuyruğu var."; }, s: [
    { a: "Oruç tut", f: () => { st("saglik", sans(0.5) ? 1 : -1); st("mutluluk", 3); S.karma = (S.karma || 0) + 1; return sec(["Otuz günün hepsini tuttun. İlk hafta zor geçti, sonra alıştın; iftar topu patladığında hissettiğin şey tarif edilemez.", "Orucunu tuttun; öğleden sonra kimse seninle konuşmaya cesaret edemedi.", "Oruç tuttun; her akşam iftara başka bir eve davetliydin."]); } },
    { a: "Davulcuya bahşiş ver", f: () => { para(-fx(500)); if (S.mah) S.mah.itibar = kis(S.mah.itibar + 2); return "Bayram sabahı davulcu kapıya geldi; bahşişini verdin, o da sana mani söyledi."; } },
    { a: "Komşuları iftara çağır", f: () => { para(-fx(3000)); if (S.mah) { S.mah.itibar = kis(S.mah.itibar + 5); for (const c of mhK()) c.il = kis(c.il + 4); } st("mutluluk", 4); return "Sofraya on kişi sığdırdınız. Hurmayla açtınız; çayları balkonda içtiniz."; } },
  ] },
  { id: "mh-kurban-et", w: 1.2, k: (s) => s.yas >= 6 && !s.hapis && mhK().length && !s.bu["mh-ke"], b: "Kurban eti", m: () => { S.bu["mh-ke"] = 1; const c = sec(mhK()); S._mhK = c.i; return `Kurban Bayramı'nın ilk günü ${c.ad} kapıya bir poşet kurban eti getirdi.`; }, s: [
    { a: "Teşekkür et, kavurma yap", f: () => { const c = mhK().find((x) => x.i === S._mhK); if (c) c.il = kis(c.il + 6); st("mutluluk", 2); return "Akşam kavurma yaptınız. Bütün apartman kokudan anladı."; } },
    { a: "İhtiyacı olan birine ver", f: () => { const c = mhK().find((x) => x.i === S._mhK); if (c) c.il = kis(c.il + 3); S.karma = (S.karma || 0) + 3; return "Eti sokağın sonundaki yalnız yaşayan teyzeye götürdün. Dua etti, sen utandın."; } },
  ] },
  { id: "mh-cenaze", w: 30, k: () => !!S._mhOlum, b: "Komşunu kaybettin", m: () => { const o = S._mhOlum; return `${o.tip === "Emekli öğretmen" ? "Emekli öğretmen" : "Komşun"} ${o.ad} hayatını kaybetti. Apartmanın kapısına siyah kurdeleli bir ilan asıldı.`; }, s: [
    { a: "Helva kavur, cenazeye git", f: () => { const o = S._mhOlum; S._mhOlum = null; if (S.mah) S.mah.itibar = kis(S.mah.itibar + 5); st("mutluluk", -3); return `${ek(o.ad, "in")} cenazesine gittin; eve dönünce irmik helvası kavurup komşulara dağıttın. ${o.il >= 60 ? "Onu çok özleyeceksin." : ""}`; } },
    { a: "Taziye mesajı bırak", f: () => { const o = S._mhOlum; S._mhOlum = null; st("mutluluk", -1); return `${ek(o.ad, "in")} ailesine kısa bir taziye notu bıraktın.`; } },
  ] },
  { id: "mh-yeni-komsu", w: 25, k: () => !!S._mhYeni && mhK().some((c) => c.i === S._mhYeni) && !S._mhOlum, b: "Yeni komşu", m: () => { const c = mhK().find((x) => x.i === S._mhYeni); return `Karşı daireye ${c.ad} taşındı. Kamyondan inen eşyalar merdivenleri tıkadı.`; }, s: [
    { a: "Hoş geldin börekle git", f: () => { const c = mhK().find((x) => x.i === S._mhYeni); S._mhYeni = 0; c.il = kis(c.il + 20); if (S.mah) S.mah.itibar = kis(S.mah.itibar + 2); return `${ek(c.ad, "e")} sıcak bir tepsi börekle kapıyı çaldın. Daha ilk günden çayına davet edildin.`; } },
    { a: "Eşyaları taşımaya yardım et", f: () => { const c = mhK().find((x) => x.i === S._mhYeni); S._mhYeni = 0; c.il = kis(c.il + 15); st("saglik", -2); return `${ek(c.ad, "in")} buzdolabını üç kat çıkardınız. Belin hâlâ ağrıyor ama bir dost kazandın.`; } },
    { a: "Merdiven boşalınca selam verirsin", f: () => { S._mhYeni = 0; return "Bir hafta sonra asansörde karşılaştınız; ikiniz de telefonunuza baktınız."; } },
  ] },
  { id: "mh-aidat-icra", w: 30, k: () => !!S._mhAidat && S.mah && S.mah.protesto, b: "Aidat davası", m: () => { S._mhAidat = 0; return `Yönetim birikmiş ${tl(S.mah.aidatBorc * S.fiyat)} aidat borcun için avukata başvurdu. Kapına ihtarname yapıştırıldı.`; }, s: [
    { a: "Faiziyle öde", f: () => { const M = S.mah, n = M.aidatBorc * S.fiyat * 1.2; para(-n); M.aidatBorc = 0; M.protesto = false; M.itibar = kis(M.itibar + 2); return `Gecikme faiziyle birlikte ${tl(n)} ödedin. Asansör hâlâ bozuk.`; } },
    { a: "Mahkemede görüşürüz", f: () => { const M = S.mah; if (sans(0.25)) { M.aidatBorc = Math.round(M.aidatBorc * 0.5); M.itibar = kis(M.itibar - 4); return "Bilirkişi asansör masraflarının yarısının usulsüz olduğunu buldu. Borcun yarıya indi; kavga bitmedi."; } const n = M.aidatBorc * S.fiyat * 1.45; para(-n); M.aidatBorc = 0; M.protesto = false; M.itibar = kis(M.itibar - 6); return { m: `Davayı kaybettin. Faiz, avukatlık ücreti ve masraflarla ${tl(n)} ödedin.`, t: "kotu" }; } },
  ] },
  { id: "mh-yonetici-dert", w: 20, k: () => !!S._mhYon && S.mah && S.mah.yonetici, b: "Yöneticinin derdi", m: () => { S._mhYon = 0; const c = sec(mhK()); S._mhK = c.i; return sec([`${c.ad} gece yarısı kapını çaldı: "Kalorifer neden yanmıyor?"`, `${c.ad} aidatı üç aydır ödemiyor ve "Asansörü ben kullanmıyorum" diyor.`, `Çatıdan su geliyor; ${c.ad} senden hemen usta bulmanı istiyor.`, `Apartman grubunda ${c.ad} senin hakkında "hesap vermiyor" diye yazdı.`]); }, s: [
    { a: "Hemen ilgilen", f: () => { const c = mhK().find((x) => x.i === S._mhK); if (c) c.il = kis(c.il + 8); S.mah.itibar = kis(S.mah.itibar + 4); st("mutluluk", -2); return "Telefonla üç usta aradın, birini buldun, işi çözdün. Kimse teşekkür etmedi; ama sorun da çıkmadı."; } },
    { a: "Bir dahaki toplantıda konuşuruz", f: () => { const c = mhK().find((x) => x.i === S._mhK); if (c) c.il = kis(c.il - 10); S.mah.itibar = kis(S.mah.itibar - 4); return "Konuyu erteledin. Apartman grubundaki mesaj sayısı 200'ü geçti."; } },
  ] },
  { id: "mh-dedikodu", w: 1.2, k: (s) => s.yas >= 16 && mhK().some((c) => c.tip === "Dedikoducu teyze"), b: "Mahalle dedikodusu", m: () => { const c = mhK().find((x) => x.tip === "Dedikoducu teyze"); S._mhK = c.i; return `${c.ad} senin hakkında mahallede bir şeyler anlatıyormuş: "${sec(["Gece geç geliyor", "Evine her gün başka biri geliyor", "İşten atılmış diyorlar", "Borç içindeymiş"])}".`; }, s: [
    { a: "Yüzleş", f: () => { const c = mhK().find((x) => x.i === S._mhK); if (sans(0.5)) { c.il = kis(c.il + 5); return `${c.ad} "Ben mi dedim? Asla!" dedi; bir daha da demedi.`; } c.il = kis(c.il - 15); S.mah.itibar = kis(S.mah.itibar - 3); return `${c.ad} ile merdivenlerde ağız dalaşına girdiniz. Bu da ayrı bir dedikodu oldu.`; } },
    { a: "Çaya çağır, gönlünü al", f: () => { const c = mhK().find((x) => x.i === S._mhK); c.il = kis(c.il + 12); return `${c.ad} çayını içti, kurabiyeni övdü. Ertesi gün mahallede senin ne kadar \"hanım hanımcık / beyefendi\" olduğunu anlatıyordu.`; } },
    { a: "Umursama", f: () => { S.mah.itibar = kis(S.mah.itibar - 2); return "Umursamadın. Dedikodu bir hafta dolaştı, sonra başkasına geçti."; } },
  ] },
  { id: "mh-su-kesinti", w: 1, k: (s) => s.yas >= 8 && mhK().length, f: () => { const c = sec(mhK()); c.il = kis(c.il + 4); return sec([`Mahallede iki gün su kesildi. ${c.ad} bidonlarla kapına su getirdi.`, `Elektrikler kesildi; bütün apartman mumların ışığında merdivende sohbet etti.`, `Doğalgaz arızası yüzünden mahallede herkes birbirinin evinde duş aldı.`]); } },
  { id: "mh-veresiye", w: 1, k: (s) => s.yas >= 18 && s.para < fx(5000) && mhK().some((c) => c.tip === "Mahallenin bakkalı"), b: "Veresiye defteri", m: () => { const c = mhK().find((x) => x.tip === "Mahallenin bakkalı"); return `Ay sonu geldi, cüzdan boş. Bakkal ${c.ad} "Deftere yazarım, sonra ödersin" diyor.`; }, s: [
    { a: "Deftere yazdır", f: () => { const c = mhK().find((x) => x.tip === "Mahallenin bakkalı"); const n = fx(rnd(15, 40) * 100); c.alacak = (c.alacak || 0) + n / S.fiyat; c.il = kis(c.il + 2); st("mutluluk", 2); return `Ekmek, peynir, deterjan… ${tl(n)} deftere yazıldı. Komşu sayfasından ödeyebilirsin.`; } },
    { a: "Gerek yok, idare ederim", f: () => { st("mutluluk", -2); return "Bir hafta makarna ile idare ettin."; } },
  ] },
  { id: "mh-asker-ugurlama", w: 0.8, k: (s) => s.yas >= 12 && mhK().some((c) => c.tip === "Kalabalık aile"), b: "Asker uğurlaması", m: () => "Kalabalık ailenin oğlu askere gidiyor. Sokakta davul zurna çalıyor, konvoy hazırlanıyor.", s: [
    { a: "Konvoya katıl, harçlık tak", f: () => { para(-fx(500)); S.mah.itibar = kis(S.mah.itibar + 3); return "Omuzlarda havaya atıldı; sen de cebine bir harçlık sıkıştırdın. Annesi ağlarken herkes ağladı."; } },
    { a: "Balkondan el salla", f: () => "Balkondan el salladın; konvoy kornalarla uzaklaştı." },
  ] },
  { id: "mh-balkon", w: 1, k: (s) => s.yas >= 18 && !s.evde && mhK().length, b: "Balkon meselesi", m: () => { const c = sec(mhK()); S._mhK = c.i; return `Üst kattaki ${c.ad} balkonda halı silkeliyor; tozlar senin çamaşırlarının üstüne yağıyor.`; }, s: [
    { a: "Kibarca söyle", f: () => { const c = mhK().find((x) => x.i === S._mhK); c.il = kis(c.il + (sans(0.6) ? 3 : -8)); return sans(0.6) ? `${c.ad} özür diledi; artık sabah erken silkeliyor.` : `${c.ad} "Benim balkonum" dedi.`; } },
    { a: "Sen de akşam saksıları sula", f: () => { const c = mhK().find((x) => x.i === S._mhK); c.il = kis(c.il - 12); S.mah.itibar = kis(S.mah.itibar - 2); return `Saksılarından süzülen sular ${ek(c.ad, "in")} balkonuna aktı. Savaş başladı.`; } },
  ] },
);
