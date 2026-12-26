"use strict";
/* Üniversite hayatı: kalınan yer, oda ve ev arkadaşları, vize ve final haftası, kulüpler, kampüs, staj ve öğrenci bütçesi.
   Durum: S.okul.un = { il, kal, ki: [kişi], duz, sos, kul, kulY, bas, harc, aile, burs, alt: [ders], tr: [{ s, d }], hoca, staj, tek, viz, fin, aday, bos, zam }
   Süren sınav haftası S.bu.unS, süren staj S.bu.unJ içinde durur; yıl geçince kendiliğinden biter. */

const UN_IL = { "Boğaziçi": "İstanbul", "Orta Doğu Teknik": "Ankara", "İstanbul Teknik": "İstanbul", "Koç": "İstanbul", "Bilkent": "Ankara", "Hacettepe": "Ankara", "Ankara": "Ankara", "İstanbul": "İstanbul", "Ege": "İzmir", "Dokuz Eylül": "İzmir", "Marmara": "İstanbul", "Yıldız Teknik": "İstanbul", "Gazi": "Ankara", "Karadeniz Teknik": "Trabzon", "Çukurova": "Adana", "Atatürk": "Erzurum", "Selçuk": "Konya", "Akdeniz": "Antalya", "Erciyes": "Kayseri", "Anadolu": "Eskişehir", "Bursa Uludağ": "Bursa", "Ondokuz Mayıs": "Samsun", "Van Yüzüncü Yıl": "Van", "Kastamonu": "Kastamonu", "Bitlis Eren": "Bitlis", "Kırşehir Ahi Evran": "Kırşehir" };
/* her sınıfa üç alan dersi */
const UN_DERS = Object.fromEntries(Object.entries({
  tip: "Anatomi|Histoloji|Tıbbi Biyoloji|Fizyoloji|Biyokimya|Mikrobiyoloji|Patoloji|Farmakoloji|Halk Sağlığı|Dahiliye|Genel Cerrahi|Çocuk Sağlığı|Nöroloji|Kadın Doğum|Radyoloji|Acil Tıp|Psikiyatri|Aile Hekimliği",
  dis: "Diş Anatomisi|Tıbbi Biyoloji|Maddeler Bilgisi|Protez I|Fizyoloji|Dolgu Laboratuvarı|Endodonti|Ortodonti|Çene Cerrahisi|Periodontoloji|Çocuk Diş Hekimliği|Protez II|Klinik Uygulama|İmplantoloji|Ağız Radyolojisi",
  eczacilik: "Genel Kimya|Botanik|Anatomi|Organik Kimya|Fizyoloji|Mikrobiyoloji|Farmakoloji|Farmasötik Kimya|Farmakognozi|Klinik Eczacılık|Toksikoloji|Farmasötik Teknoloji|Eczane İşletmeciliği|İlaç Etkileşimleri|Eczane Uygulaması",
  bilgisayar: "Matematik I|Programlamaya Giriş|Fizik I|Veri Yapıları|Ayrık Matematik|Mantık Devreleri|Algoritmalar|İşletim Sistemleri|Veritabanı|Yapay Zekâ|Bilgisayar Ağları|Yazılım Mühendisliği",
  hukuk: "Medeni Hukuk|Anayasa Hukuku|Roma Hukuku|Borçlar Hukuku|Ceza Hukuku|İdare Hukuku|Eşya Hukuku|Ticaret Hukuku|Ceza Muhakemesi|İcra ve İflas|Miras Hukuku|İş Hukuku",
  elektrik: "Matematik I|Fizik II|Devre Analizi|Elektronik I|Sinyaller|Elektromanyetik|Kontrol Sistemleri|Güç Elektroniği|Mikroişlemciler|Haberleşme|Yüksek Gerilim|Elektrik Makineleri",
  mimarlik: "Temel Tasarım|Teknik Çizim|Yapı Bilgisi|Mimari Proje I|Mimarlık Tarihi|Malzeme|Mimari Proje II|Statik|Kent Planlama|Mimari Proje III|Restorasyon|Şantiye Yönetimi",
  psikoloji: "Psikolojiye Giriş|İstatistik|Biyolojik Temeller|Gelişim Psikolojisi|Sosyal Psikoloji|Araştırma Yöntemleri|Kişilik Kuramları|Bilişsel Psikoloji|Psikopatoloji|Klinik Psikoloji|Test ve Ölçme|Görüşme Teknikleri",
  insaat: "Matematik I|Teknik Resim|Statik|Mukavemet|Topografya|Yapı Malzemesi|Betonarme I|Zemin Mekaniği|Hidrolik|Çelik Yapılar|Deprem Mühendisliği|Yapı Yönetimi",
  ogretmen: "Eğitime Giriş|Temel Matematik|Çocuk Edebiyatı|Eğitim Psikolojisi|Fen Laboratuvarı|İlk Okuma Yazma|Sınıf Yönetimi|Matematik Öğretimi|Drama|Özel Eğitim|Okul Deneyimi|Öğretmenlik Uygulaması",
  hemsirelik: "Anatomi|Hemşirelik Esasları|Biyokimya|İç Hastalıkları|Farmakoloji|Mikrobiyoloji|Cerrahi Hemşireliği|Kadın Sağlığı|Çocuk Hemşireliği|Ruh Sağlığı|Halk Sağlığı|Klinik Uygulama",
  iktisat: "Mikro İktisat|Matematik|Hukuka Giriş|Makro İktisat|İstatistik|Muhasebe|Ekonometri|Para ve Banka|İktisat Tarihi|Uluslararası İktisat|Kamu Maliyesi|Türkiye Ekonomisi",
  isletme: "İşletmeye Giriş|Genel Muhasebe|Matematik|Pazarlama|Örgütsel Davranış|İstatistik|Finansal Yönetim|Üretim Yönetimi|Ticaret Hukuku|Stratejik Yönetim|Marka Yönetimi|İnsan Kaynakları",
  gazetecilik: "İletişime Giriş|Haber Yazma|Basın Tarihi|Fotoğrafçılık|İletişim Hukuku|Röportaj|Dijital Habercilik|Editörlük|Siyasal İletişim|Belgesel|Basın Etiği|Uygulama Gazetesi",
  ilahiyat: "Arapça|Kur'an Okuma|İslam Tarihi|Tefsir|Hadis|Siyer|Fıkıh|Kelam|Din Psikolojisi|Dinler Tarihi|Hitabet|Tasavvuf",
  beden: "Anatomi|Atletizm|Yüzme|Hareket Eğitimi|Voleybol|Spor Psikolojisi|Egzersiz Fizyolojisi|Antrenman Bilgisi|Basketbol|Spor Yönetimi|Beslenme|Öğretmenlik Uygulaması",
  turizm: "Turizme Giriş|Yiyecek ve İçecek|Mesleki İngilizce|Ön Büro|Turizm Coğrafyası|Muhasebe|Otel Yönetimi|Pazarlama|Rusça|Etkinlik Yönetimi|Seyahat Acentesi|Turizm Hukuku",
  adalet: "Hukuk Dili|Kalem Mevzuatı|Medeni Hukuk|Yazışma Teknikleri|Ceza Muhakemesi|İcra Bilgisi",
  programci: "Programlama Temelleri|Web Tasarımı|Matematik|Veritabanı|Mobil Programlama|Sunucu Yönetimi",
  anestezi: "Anatomi|Anestezi I|Fizyoloji|Reanimasyon|Farmakoloji|Klinik Uygulama",
  asci: "Mutfak Teknikleri|Gıda Güvenliği|Türk Mutfağı|Pastacılık|Dünya Mutfağı|Menü Planlama",
}).map(([k, v]) => [k, v.split("|")]));
const UN_ORTAK = ["Türk Dili", "İnkılap Tarihi", "Seçmeli: Sinema", "Bitirme Projesi", "Seçmeli: Dans", "Mezuniyet Tezi"];
/* id: [ad, aylık ücret, oda arkadaşı sayısı, açıklama, kayıt ya da depozito] */
const UN_KAL = {
  yurt: ["Devlet yurdu", 600, 3, "Dört kişilik oda. Kapı 23.00'te kapanır.", 0],
  ozel: ["Özel yurt", 7500, 1, "İki kişilik oda. Çamaşır, temizlik ve sessizlik dahil.", 7500],
  ev: ["Öğrenci evi", 5200, 2, "Üç kişi, bir banyo, sıfır kural. Bulaşık sizde.", 9000],
  aile: ["Ailenin yanı", 0, 0, "Yemek hazır, eve giriş saati de hazır.", 0],
};
const UN_HARC = [["Makarna ekonomisi", 0, "Yemekhane, çay, bir de makarna. Paran kalır, neşen biraz kaçar."], ["Dengeli", 800, "Haftada bir dışarıda yemek, ayda bir sinema."], ["Her akşam dışarı", 5500, "Kahveler, konserler, hesabı ödeyen hep sen."]];
/* huy: [ad, açıklama, yıllık etki] */
const UN_HUY = {
  titiz: ["Titiz", "Bardağın altına altlık koymanı bekliyor", (o, u) => { u.duz = kis(u.duz + 14); }],
  daginik: ["Dağınık", "Çorabının tekini hiç bulamadı", (o, u) => { u.duz = kis(u.duz - 14); }],
  gece: ["Gece kuşu", "Çamaşır makinesini gece üçte çalıştırıyor", (o) => { o.notu = kis(o.notu - 1); }],
  calis: ["Çalışkan", "Masasındaki lamba hep açık", (o) => { o.notu = kis(o.notu + 3); }],
  parti: ["Eğlence düşkünü", "Her akşam bir planı var", (o, u) => { o.notu = kis(o.notu - 2); st("mutluluk", 2); u.sos = kis(u.sos + 4); }],
  asci: ["Mutfak ustası", "Annesinden tarif alıp uyguluyor", () => { st("saglik", 1); st("mutluluk", 1); }],
  gitar: ["Gitarcı", "Aynı şarkıyı iki yıldır çalışıyor", () => { S.hobi.muzik = Math.min(100, (S.hobi.muzik || 0) + 2); }],
  hesap: ["Hesapçı", "Yoğurdun üstüne adını yazıyor", () => {}],
  oyun: ["Oyuncu", "Kulaklıkla bağırdığının farkında değil", (o) => { o.notu = kis(o.notu - 1); st("mutluluk", 1); }],
};
/* id: [ad, slogan, renk, yıllık ve etkinlik etkisi, etkinlik metinleri] */
const UN_KULUP = {
  gezi: ["Gezi Kulübü", "Bu cuma Amasra! Son 4 koltuk", "#ffd166", () => { st("mutluluk", 3); st("saglik", 1); }, ["Otobüste sabaha kadar şarkı söylediniz. Dönüşte herkes uyudu.", "Yayla kampında çadırın su aldı ama sucuk ekmek her şeyi düzeltti."]],
  tiyatro: ["Tiyatro Topluluğu", "Oyuncu aranıyor. Tecrübe değil cesaret gerek", "#ef8f7a", () => { st("mutluluk", 2); if (typeof snt === "function" && typeof beceriEk === "function") beceriEk(snt().o, 3); }, ["Prömiyerde repliğini unuttun, doğaçladın. Kimse anlamadı.", "Oyununuz üç gece kapalı gişe oynadı. Salon seksen kişilikti ama olsun."]],
  muzik: ["Müzik Kulübü", "Baterist arıyoruz. Baterin varsa süper", "#8ecae6", () => { S.hobi.muzik = Math.min(100, (S.hobi.muzik || 0) + rnd(4, 7)); st("mutluluk", 2); }, ["Kantinde küçük bir konser verdiniz. Tost sırası bile alkışladı.", "Rektörlük önünde çaldınız, üçüncü şarkıda fiş çekildi."]],
  girisim: ["Girişimcilik Kulübü", "Fikrin var mı? Pizza bizden", "#b7e4a0", () => { if (sans(0.5)) st("zeka", 1); S.bayrak.unGirisim = 1; }, ["Fikir yarışmasında öğrencilere bulaşık yıkayan uygulamayı sundun. Jüri güldü, sonra numaranı istedi.", "Bir iş insanı konuşmaya geldi, herkes kartvizit için sıraya girdi."]],
  robotik: ["Robot Topluluğu", "Robotumuz devrildi. Yardım lazım", "#c9b6f2", () => st("zeka", rnd(0, 2)), ["Çizgi izleyen robotunuz çizgiyi değil jüriyi izledi.", "Üç gece uyumadan robotu yürüttünüz. Yarışmada dördüncü oldunuz."]],
  dans: ["Dans Kulübü", "Salsa, zeybek, ne varsa", "#f7a8c4", () => { st("saglik", 2); st("mutluluk", 2); if (sans(0.4)) st("gorunus", 1); }, ["Şenlikte zeybek oynadınız, meydan sustu.", "İlk salsa dersinde eşinin ayağına bastın. İkinci derste o senin ayağına bastı."]],
  dag: ["Dağcılık Kulübü", "Zirvede çay içiyoruz", "#a8d5ba", () => st("saglik", 3), ["Zirveye çıktınız. Sis yüzünden hiçbir şey görünmedi ama çay sıcaktı.", "Tırmanış duvarında ilk kez en tepeye dokundun."]],
  gonullu: ["Gönüllüler", "Cumartesi köy okulu boyuyoruz", "#ffbf80", () => { S.karma = (S.karma || 0) + 2; st("mutluluk", 2); }, ["Bir köy okulunun duvarlarını boyadınız. Çocuklar bir duvarı kendileri bitirdi.", "Barınağa mama taşıdınız, dönüşte herkesin üstü tüy içindeydi."]],
};
const UN_STAJ = { tip: "doktor", dis: "dishekimi", eczacilik: "eczaci", bilgisayar: "yazilimci", hukuk: "avukat", elektrik: "muhendis", mimarlik: "mimar", psikoloji: "psikolog", insaat: "muhendis", ogretmen: "ogretmen", hemsirelik: "hemsire", iktisat: "bankaci", isletme: "muhasebe", gazetecilik: "gazeteci", ilahiyat: "imam", beden: "antrenor", turizm: "otel", adalet: "zabit", programci: "yazilimci", anestezi: "anestezi", asci: "asci" };

/* ================= Durum ================= */
const unHarf = (n) => (n >= 88 ? "AA" : n >= 80 ? "BA" : n >= 72 ? "BB" : n >= 64 ? "CB" : n >= 56 ? "CC" : n >= 48 ? "DC" : n >= 40 ? "DD" : "FF");
const unGano = (n) => (kis(n) / 25).toFixed(2).replace(".", ",");
const uniOgr = () => !!(S.okul && S.okul.tur === "uni");
function unInsan(yer, T = Math.random, y = S.yas) {
  const sc = (a) => a[Math.floor(T() * a.length)], cins = yer === "o" ? S.cins : T() < 0.5 ? "E" : "K";
  const b = sc(BOLUMLER.filter((x) => !x.onlisans));
  return { cins, ad: sc((cins === "E" ? ADLAR_E : ADLAR_K).filter((a) => a !== S.ad)), soyad: sc(SOYADLAR), gor: gorunusUret(cins), yas: Math.max(18, y + Math.floor(T() * 3) - 1), huy: sc(Object.keys(UN_HUY)), bol: yer === "s" ? S.okul.bolum : b.id, gorunus: ikiOrt(20, 100), zeka: ikiOrt(35, 100), yak: 25 + Math.floor(T() * 25), yer };
}
function unKat(u, p) { p.i = u.no = (u.no || 0) + 1; for (let j = 0; j < 6 && u.ki.some((x) => x.ad === p.ad); j++) p.ad = adSec(p.cins); if (p.yer === "o") for (let j = 0; j < 12 && unOda(u).some((x) => x.huy === p.huy); j++) p.huy = sec(Object.keys(UN_HUY)); u.ki.push(p); return p; }
function unHaz() {
  if (!uniOgr()) return null;
  const o = S.okul;
  if (!o.un) {
    const c = sec(["E", "K"]);
    o.un = { il: UN_IL[uniKisa(o.ad).replace(" (burslu)", "")] || S.sehir, kal: S.evde ? "aile" : "yurt", ki: [], no: 0, duz: 65, sos: 35, kul: null, kulY: 0, harc: 1, aile: 0, burs: 0, alt: [], tr: [], staj: 0, hoca: { ad: adSec(c), soyad: sec(SOYADLAR), cins: c, gor: gorunusUret(c), yas: rnd(38, 60), il: rnd(35, 50) } };
    for (let i = 0; i < 4; i++) unKat(o.un, unInsan("s"));
    unOdaDoldur(o.un);
  }
  return o.un;
}
const unOda = (u) => u.ki.filter((p) => p.yer === "o");
function unOdaDoldur(u) { const n = UN_KAL[u.kal][2] - unOda(u).length; for (let i = 0; i < n; i++) unKat(u, unInsan("o")); u.bos = 0; u.aday = null; }
function unTasin(k) {
  const u = unHaz(), once = u.kal; if (once === k) return null; S.bu.unTas = 1;
  u.ki = u.ki.filter((p) => p.yer !== "o" || p.pid).map((p) => (p.yer === "o" ? { ...p, yer: "s" } : p));
  u.kal = k; S.evde = k === "aile"; u.duz = 70; u.zam = 0; u.bos = 0; u.aday = null;
  if (UN_KAL[k][4]) para(-fx(UN_KAL[k][4]));
  if (k === "ev") { u.bos = 2; u.aday = karis(Object.keys(UN_HUY)).slice(0, 5).map((huy) => ({ ...unInsan("o"), huy })); unSek = "ev"; return "Boyası dökük, balkonu güzel bir ev tuttun. Şimdi kirayı bölüşecek iki kişi lazım."; }
  unOdaDoldur(u);
  if (k === "aile") return "Bavulunu ailenin evine geri taşıdın. Odanda her şey bıraktığın gibi.";
  return k === "yurt" ? `Devlet yurduna yerleştin. ${unOda(u).map((p) => p.ad).join(", ")} ile aynı odadasın. Üst ranza sana kaldı.` : `Özel yurda yerleştin. Oda arkadaşın ${unOda(u)[0].ad} sana hangi dolabın senin olduğunu gösterdi.`;
}
function unKalSor(ilk) {
  const u = unHaz(), aileVar = (canli("anne").length || canli("baba").length) && u.il === S.sehir;
  sor({ b: ilk ? "Nerede kalacaksın?" : "Taşın", m: ilk ? `Okulun ${ek(u.il, "de")}. Dönem başlamadan kalacak yer bulman gerek.` : `Şu an kaldığın yer: ${UN_KAL[u.kal][0].toLocaleLowerCase("tr")}.`, s: Object.entries(UN_KAL).filter(([k]) => (ilk || k !== u.kal) && (k !== "aile" || aileVar)).map(([k, x]) => ({
    a: x[0], d: `${x[1] ? `Ayda ${tl(fx(x[1]))}. ` : "Ücretsiz. "}${x[3]}${x[4] ? ` ${k === "ev" ? "Depozito" : "Kayıt"} ${tl(fx(x[4]))}.` : ""}`, kapali: x[4] && S.para < fx(x[4]), ana: ilk && k === "yurt",
    f: () => { if (x[4] && S.para < fx(x[4])) return null; return k === u.kal ? `Devlet yurduna yerleştin. ${unOda(u).map((p) => p.ad).join(", ")} ile aynı odadasın. Üst ranza sana kaldı.` : unTasin(k); },
  })).concat(ilk ? [] : [{ a: "Vazgeç", direkt: true, f: () => {} }]) });
}
const _uniyeBasla = uniyeBasla;
uniyeBasla = function (u, b) {
  const m = _uniyeBasla(u, b);
  if (uniOgr()) { unSek = "kampus"; unHaz(); unKalSor(true); }
  return typeof m === "string" ? m.replace(" Yurda taşındın.", "") : m;
};

/* ================= Dersler ve notlar ================= */
function unDersler(o) {
  const L = UN_DERS[o.bolum] || UN_DERS.isletme, n = Math.ceil(L.length / 3), s = Math.min(Math.max(1, o.sinif || 1), n) - 1;
  return [...L.slice(s * 3, s * 3 + 3), n === 2 && s === 1 ? UN_ORTAK[1] : s === n - 1 && n > 2 ? UN_ORTAK[3] : UN_ORTAK[Math.min(s, 5)]];
}
const unZor = (d) => (/^(Türk Dili|İnkılap|Seçmeli)/.test(d) ? 1 : tohum(d).ara(2, 3));
/* sınav haftası oynanmadıysa notlar ortalamadan üretilir */
function unTahmin(o) { const r = tohum(`${S.ad}${o.bolum}${o.sinif}`), D = unDersler(o), f = D.map(() => r() * 26 - 13), m = f.reduce((a, b) => a + b, 0) / f.length; return D.map((d, i) => [d, Math.round(kis((o.notu || 50) + f[i] - m, 5, 100))]); }
function unYilNot(o) { const u = o.un, T = unTahmin(o); return T.map(([d, n], i) => { const v = u.viz ? u.viz[i] : n, f = u.fin ? u.fin[i] : n; return [d, Math.round(v * 0.4 + f * 0.6)]; }); }
const _karneUn = karneNot;
karneNot = function (o) { return o.tur === "uni" && o.un ? unYilNot(o) : _karneUn(o); };
const _notUn = notGuncelle;
notGuncelle = function () {
  const o = S.okul, u = o && o.tur === "uni" && o.un;
  if (!u || !(u.viz || u.fin)) return _notUn();
  const L = u._son || unYilNot(o), m = L.reduce((a, x) => a + x[1], 0) / L.length;
  o.notu = kis(Math.round(o.notu * 0.3 + m * 0.7));
};
/* biten öğretim yılı: ev, arkadaşlar, kulüp, notlar */
function unYil() {
  const u = unHaz(), o = S.okul; if (!u) return;
  if (u.bos) unOdaDoldur(u);
  if (u.kal === "aile" && !canli("anne").length && !canli("baba").length) unTasin("yurt");
  const h = [[-3, -1, -3, 0], [0, 0, 1, 0], [4, -1, 7, -3]][u.harc]; st("mutluluk", h[0]); st("saglik", h[1]); u.sos = kis(u.sos + h[2] - 3); o.notu = kis(o.notu + h[3]);
  const k = { yurt: [-1, 0, 4, 0], ozel: [1, 0, 1, 1], ev: [3, 0, 5, -2], aile: [-1, 1, -4, 2] }[u.kal]; st("mutluluk", k[0]); st("saglik", k[1]); u.sos = kis(u.sos + k[2]); o.notu = kis(o.notu + k[3]);
  if (u.kal === "ev") { u.duz = kis(u.duz - rnd(12, 22)); if (u.duz < 25) { st("saglik", -2); st("mutluluk", -2); } }
  for (const p of u.ki) { p.yas++; if (p.yer === "o") { UN_HUY[p.huy][2](o, u); p.yak = kis(p.yak + rnd(-3, 4) - (u.kal === "ev" && u.duz < 30 ? 8 : 0)); if (p.yak < 25) st("mutluluk", -2); } else p.yak = kis(p.yak - rnd(1, 5)); if (p.pid) { const q = kisi(p.pid); if (q && q.canli) p.yak = Math.max(p.yak, Math.round(q.yakinlik)); } }
  if (u.kal !== "aile") for (const p of unOda(u).filter((x) => x.yak < 15 && !x.pid)) { u.ki.splice(u.ki.indexOf(p), 1); const y = unKat(u, unInsan("o")); kayit(`${p.ad} seninle daha fazla kalamayacağını söyleyip taşındı. Yerine ${y.ad} geldi.`, "kotu"); }
  if (u.kul) { u.kulY++; UN_KULUP[u.kul][3](); u.sos = kis(u.sos + 5); }
  u.alt = u.alt.filter(() => !sans(0.45 + (o.notu - 40) / 120));
  const L = unYilNot(o); u._son = L; u.tr.push({ s: o.sinif || 1, d: L });
  const kal = L.filter((x) => x[1] < 40).map((x) => x[0]);
  for (const d of kal) if (!u.alt.includes(d)) u.alt.push(d);
  if (kal.length) kayit(`${kal.join(" ve ")} dersinden kaldın. Gelecek yıl alttan alacaksın.`, "kotu");
  if (o.kalan <= 1 && u.alt.length >= 2 && !u.uzadi) { u.uzadi = 1; o.kalan++; kayit(`Alttan ${u.alt.length} dersin var. Mezuniyetin bir yıl uzadı.`, "kotu"); st("mutluluk", -6); u.alt = []; }
  if (u.burs && o.notu < 70) { u.burs = 0; kayit("Ortalaman 70'in altına düşünce başarı bursun kesildi.", "kotu"); }
}
const _egitimUn = egitimYili;
egitimYili = function () {
  const o = S.okul, uni = uniOgr(); if (uni) unYil();
  _egitimUn();
  if (uni && S.okul === o && o.un) { delete o.un.viz; delete o.un.fin; delete o.un._son; }
};
const _mezunUn = mezuniyet;
mezuniyet = function () {
  const o = S.okul, u = o && o.tur === "uni" ? o.un : null;
  if (u) {
    if (u.staj) o.p = (o.p || 0) + 0.5 * Math.min(2, u.staj);
    if (u.hoca.il >= 75) { o.p = (o.p || 0) + 0.5; S.bayrak.unRef = 1; kayit(`Danışman hocan ${u.hoca.ad} ${u.hoca.soyad} sana bir tavsiye mektubu yazdı.`, "iyi"); }
    if (o.notu >= 87) rozetVer("onur");
  }
  _mezunUn();
  if (!u) return;
  S.uniAn = { ad: o.ad, bol: o.bolum, notu: o.notu, kal: u.kal, kul: u.kul, bas: u.bas ? 1 : 0, yil: S.dogum + S.yas };
  const D = u.ki.filter((p) => !p.pid && !p.sev && p.yak >= 60).sort((a, b) => b.yak - a.yak).slice(0, 2);
  for (const p of D) unDost(p);
  if (S.alb && typeof albEkle === "function") { const E = [...unOda(u), ...u.ki.filter((p) => p.yer !== "o")].sort((a, b) => b.yak - a.yak).slice(0, 3); if (E.length > 1) albEkle(S.yas, "park", "Üniversite ekibi", `${uniKisa(o.ad)}, son gün`, [albBen(S.yas), ...E.map((p) => ({ g: JSON.parse(JSON.stringify(p.gor)), y: p.yas, c: p.cins, a: p.ad }))]); }
  if (u.tek) {
    const m = meslekBul(u.tek.m); if (!m) return;
    const n = uygunluk(m); if (n || S.is && !S.is.yarim) { if (n) kayit(`Staj yaptığın ${u.tek.k} seni bekliyordu ama şartların uymadı: ${n.toLocaleLowerCase("tr")}.`); return; }
    sor({ b: "İş teklifi hazır", m: `Staj yaptığın ${ek(u.tek.k, "den")} aradılar: "Diplomanı aldıysan masan hazır." Görevin ${m.un[0].toLocaleLowerCase("tr")}, aylık maaşın ${tl(fx(m.maas))} olacak.`, s: [
      { a: "Kabul et", ana: true, f: () => { if (uygunluk(m)) return null; if (S.is) isBirak(); S.is = { id: m.id, unvan: m.un[0], kurum: u.tek.k, sv: 0, maas: m.maas, perf: 60, yil: 0, yarim: false }; st("mutluluk", 9); return { m: `İşe alındın! ${ek(u.tek.k, "de")} artık stajyer değilsin, çayını kendin istersen alırsın.`, t: "iyi" }; } },
      { a: "Biraz dinleneceğim", f: () => (st("mutluluk", 3), "Teşekkür edip geri çevirdin. Dört yıl sonra ilk kez alarmsız uyandın.") }] });
  }
};
function unDost(p) { const q = kisiEkle({ tip: "arkadas", ad: p.ad, soyad: p.soyad, cins: p.cins, gor: p.gor, gorunus: p.gorunus, zeka: p.zeka, yas: p.yas, yakinlik: kis(p.yak) }); q.uni = 1; p.pid = q.id; return q; }

/* ================= Para ================= */
const UN_AILE = { dar: 1500, orta: 5000, varlikli: 14000 };
const unKira = (u) => Math.round(UN_KAL[u.kal][1] * (1 + (u.zam || 0)));
giderKanca(() => { const u = uniOgr() && S.okul.un; return u && !S.hapis ? (unKira(u) + UN_HARC[u.harc][1]) * 12 : 0; }, "ev", "Barınma ve okul harcaman");
gelirKanca((f) => { const u = uniOgr() && S.okul.un; if (!u || S.hapis) return null; if (!canli("anne").length && !canli("baba").length) u.aile = 0; const n = (u.aile + u.burs) * 12 * f; return n ? { n } : null; }, "Aile harçlığı ve burs");

/* ================= Çizimler ================= */
const unYuz = (p, x, y, w, o = {}) => albIc(avatar(p.gor, p.yas, p.cins, { bg: false, kirp: false, ...o }), x, y, w, w);
function kampusCiz(ad) {
  const r = tohum(ad + "kampus"), D = r.sec([["#c9785a", "#a85b42", "#f1d9c4"], ["#d9c39a", "#b89a68", "#fff4dc"], ["#9fb0bd", "#738899", "#eef4f7"], ["#b98f7c", "#8f6553", "#f6e6da"]]), kule = r.ara(0, 1), P = [["#e85d4e", 0], ["#3f8fd2", 1], ["#f2b84b", 0], ["#6b4fa0", 1], ["#2f9e6d", 0]];
  const agac = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-14" width="6" height="16" fill="#6b4a35"/><circle cy="-30" r="19" fill="${c}"/><circle cx="-13" cy="-20" r="12" fill="${c}"/><circle cx="13" cy="-20" r="12" fill="${c}"/></g>`;
  const adam = (x, y, c, k) => `<g transform="translate(${x} ${y})"><path d="M-3 0v9M3 0v9" stroke="#26324a" stroke-width="3.400" stroke-linecap="round"/><rect x="-6" y="-14" width="12" height="16" rx="5" fill="${c}"/><circle cy="-19" r="5" fill="${k ? "#c98e66" : "#eab58c"}"/><path d="M-5-20a5 5 0 0 1 10 0q-5-3-10 0z" fill="${k ? "#1f1a1a" : "#5a3a22"}"/><rect x="${k ? 4 : -9}" y="-11" width="5" height="9" rx="2" fill="#2a3550"/></g>`;
  const pen = (x, y) => `<rect x="${x}" y="${y}" width="15" height="20" rx="1.500" fill="#4d7291"/><path d="M${x} ${y + 10}h15M${x + 7.5} ${y}v20" stroke="${D[2]}" stroke-width="1.600"/>`;
  const sut = (x) => `<rect x="${x}" y="66" width="8" height="52" fill="${D[2]}"/><rect x="${x - 2}" y="63" width="12" height="5" fill="${D[2]}"/><rect x="${x - 2}" y="116" width="12" height="5" fill="${D[2]}"/>`;
  return `<svg viewBox="0 0 360 176" role="img" aria-label="${esc(uniKisa(ad))} kampüsü"><rect width="360" height="176" fill="#a9dcf0"/><g fill="#fff" opacity=".9"><path d="M30 34q4-12 17-9 7-11 19-3 13-2 12 12z"/><path d="M262 26q4-10 14-8 7-9 17-2 11-1 10 10z"/></g><path d="M0 100q50-34 110-14t120-6 130 16v80H0z" fill="#8cc3a0"/>
    <g>${kule ? `<rect x="292" y="22" width="30" height="100" fill="${D[0]}"/><path d="M288 24h38l-19-18z" fill="${D[1]}"/><circle cx="307" cy="42" r="10" fill="#fff"/><path d="M307 42v-6M307 42l5 3" stroke="#26324a" stroke-width="2" stroke-linecap="round"/>` : `<rect x="38" y="28" width="28" height="94" fill="${D[0]}"/><rect x="34" y="24" width="36" height="7" fill="${D[1]}"/><circle cx="52" cy="46" r="9" fill="#fff"/><path d="M52 46v-5M52 46h4" stroke="#26324a" stroke-width="2" stroke-linecap="round"/>`}
    <rect x="70" y="64" width="222" height="58" fill="${D[0]}"/><rect x="66" y="58" width="230" height="8" fill="${D[1]}"/>${[80, 102, 124, 222, 244, 266].map((x) => pen(x, 72) + pen(x, 97)).join("")}
    <path d="M142 60l39-24 39 24z" fill="${D[2]}"/><circle cx="181" cy="51" r="5" fill="${D[1]}"/><rect x="146" y="60" width="70" height="60" fill="${D[1]}"/><rect x="170" y="86" width="22" height="34" fill="#3b2a25"/><path d="M181 86v34" stroke="${D[1]}" stroke-width="1.500"/>${[148, 160, 194, 206].map(sut).join("")}<path d="M138 121h86v5h-86zM132 126h98v5h-98z" fill="${D[2]}"/></g>
    <path d="M0 128q180-14 360 0v48H0z" fill="#6fb179"/><path d="M160 131h42l44 45H112z" fill="#ead9b8"/>${agac(24, 142, 1.05, "#3f8f5c")}${agac(338, 140, 1.15, "#4a9a62")}${agac(88, 134, 0.72, "#57a86c")}${agac(262, 134, 0.7, "#3f8f5c")}
    <path d="M52 160q24-12 48 0l-6 8H58z" fill="#e36f5f"/><path d="M58 158h36" stroke="#fff" stroke-width="2" opacity=".7"/>${adam(66, 150, P[r.ara(0, 4)][0], 0)}${adam(84, 151, P[r.ara(0, 4)][0], 1)}${adam(172, 146, P[r.ara(0, 4)][0], 1)}${adam(196, 156, P[r.ara(0, 4)][0], 0)}${adam(288, 152, P[r.ara(0, 4)][0], 0)}${adam(304, 155, P[r.ara(0, 4)][0], 1)}</svg>`;
}
function unOdaCiz(u) {
  const O = unOda(u), ben = { gor: S.gor, yas: S.yas, cins: S.cins }, bas = (p, x, y, w = 46) => (p ? unYuz(p, x, y, w) : "");
  const cam = (x, y, w, h) => `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#9fd3ee"/><path d="M${x} ${y + h}v-${h * 0.35}q${w * 0.25}-14 ${w * 0.5}-2t${w * 0.5}-6v${h * 0.35 + 8}z" fill="#7fb68f"/><path d="M${x + w / 2} ${y}v${h}" stroke="#fff" stroke-width="4"/>`;
  const yat = (x, y, c, w = 104) => `<rect x="${x}" y="${y}" width="${w}" height="14" rx="4" fill="#fff"/><path d="M${x + 34} ${y - 3}h${w - 36}q4 0 4 4v13H${x + 34}z" fill="${c}"/>`;
  let s = "";
  if (u.kal === "yurt") {
    const ranza = (x, c1, c2) => `<path d="M${x} 38v126M${x + 112} 38v126" stroke="#66788c" stroke-width="7" stroke-linecap="round"/>${yat(x + 4, 74, c1)}<rect x="${x}" y="87" width="112" height="6" fill="#66788c"/>${yat(x + 4, 134, c2)}<rect x="${x}" y="147" width="112" height="6" fill="#66788c"/><path d="M${x + 96} 92v54M${x + 108} 92v54M${x + 96} 104h12M${x + 96} 117h12M${x + 96} 130h12" stroke="#66788c" stroke-width="3"/>`;
    s = `<rect width="360" height="190" fill="#d9e3e3"/><rect y="156" width="360" height="34" fill="#a9b6b3"/>${cam(150, 26, 60, 54)}<rect x="146" y="100" width="68" height="7" fill="#9a7450"/><path d="M152 107v51M208 107v51" stroke="#7d5c3d" stroke-width="5"/><rect x="154" y="90" width="22" height="10" fill="#e36f5f"/><rect x="156" y="82" width="18" height="8" fill="#3f8fd2"/><path d="M194 100V84l-10-9" stroke="#33415a" stroke-width="3" fill="none"/><path d="M178 80l12-11 5 8z" fill="#f2b84b"/><rect x="162" y="124" width="36" height="34" rx="3" fill="#7f94a6"/>${ranza(14, "#e08a6b", "#5f8fc4")}${ranza(234, "#7fae86", "#b98ac4")}`;
    s += bas(ben, 16, 32) + bas(O[0], 16, 92) + bas(O[1], 238, 32) + bas(O[2], 238, 92);
  } else if (u.kal === "ozel") {
    s = `<rect width="360" height="190" fill="#e7ddcc"/><rect y="154" width="360" height="36" fill="#c39b71"/>${cam(148, 26, 64, 62)}<path d="M140 20h80" stroke="#7d5c3d" stroke-width="4"/><path d="M140 22h16q-4 40 2 74h-18zM220 22h-16q4 40-2 74h18z" fill="#4f7f8c"/><rect x="150" y="112" width="60" height="7" fill="#fff"/><path d="M156 119v40M204 119v40" stroke="#cfd6da" stroke-width="5"/><rect x="164" y="90" width="34" height="22" rx="2" fill="#26324a"/><rect x="167" y="93" width="28" height="16" fill="#8ecae6"/>${[16, 232].map((x, i) => `<rect x="${x}" y="92" width="7" height="68" fill="#8a623f"/>${yat(x + 6, 128, i ? "#4f8f7a" : "#d3785c", 104)}<rect x="${x}" y="142" width="112" height="12" fill="#a87a50"/><rect x="${x + 28}" y="30" width="52" height="36" rx="2" fill="#fff"/><path d="M${x + 32} 62l12-16 9 9 8-7 15 14z" fill="${i ? "#7fb68f" : "#e6a57e"}"/>`).join("")}`;
    s += bas(ben, 26, 84, 50) + bas(O[0], 242, 84, 50);
  } else if (u.kal === "ev") {
    const kir = u.duz < 35 ? 2 : u.duz < 60 ? 1 : 0, tab = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + (i % 2) * 3}" cy="${y - i * 5}" rx="14" ry="4" fill="${i % 2 ? "#e9eef2" : "#fff"}" stroke="#b9c4cc" stroke-width="1"/>`).join("");
    s = `<rect width="360" height="190" fill="#efe0c4"/><rect y="152" width="360" height="38" fill="#a87c55"/><g stroke="#8f6644" stroke-width="1.500"><path d="M0 164h360M0 176h360M60 152v12M150 164v12M230 152v12M310 164v12"/></g>${cam(28, 26, 66, 56)}<rect x="112" y="24" width="44" height="58" fill="#2a3550"/><circle cx="134" cy="46" r="12" fill="#f2b84b"/><path d="M118 72h32" stroke="#fff" stroke-width="4"/><rect x="246" y="96" width="114" height="60" fill="#d8c6a2"/><rect x="242" y="90" width="118" height="8" fill="#8fa3ad"/><path d="M322 90V70q0-9-12-9" stroke="#7f8f99" stroke-width="5" fill="none"/><rect x="262" y="22" width="84" height="34" rx="2" fill="#c98f5e"/><path d="M304 22v34" stroke="#a87247" stroke-width="2"/><path d="M252 156v-52M300 104v52" stroke="#bba67c" stroke-width="2"/>`;
    s += kir ? tab(272, 88, kir * 5) + tab(338, 88, kir * 3) : tab(272, 88, 2);
    if (kir) s += `<path d="M20 172l34-5 5 9-34 5z" fill="#d9a15e"/><circle cx="222" cy="172" r="4" fill="#d9434f"/><path d="M196 178q8-9 20-5l-3 8z" fill="#5f8fc4"/>`; if (kir > 1) s += `<path d="M64 168l34-3 3 10-34 3z" fill="#e6b777"/><path d="M140 180q12-10 26-3l-5 8z" fill="#e36f5f"/>`;
    s += `<rect x="22" y="104" width="208" height="44" rx="14" fill="#4f7f8c"/><rect x="34" y="128" width="184" height="26" rx="8" fill="#6a9ba7"/><rect x="14" y="116" width="26" height="42" rx="10" fill="#437280"/><rect x="212" y="116" width="26" height="42" rx="10" fill="#437280"/>` + [ben, ...O].map((p, i) => bas(p, 42 + i * 58, 78, 56)).join("");
  } else {
    s = `<rect width="360" height="190" fill="#dfe6cf"/><rect y="154" width="360" height="36" fill="#b98f64"/>${cam(232, 26, 78, 62)}<rect x="20" y="24" width="56" height="42" fill="#fff"/><circle cx="48" cy="42" r="10" fill="#e36f5f"/><path d="M26 62h44" stroke="#c9d0d6" stroke-width="3"/><rect x="92" y="34" width="110" height="7" fill="#9a7450"/><g>${["#e36f5f", "#3f8fd2", "#f2b84b", "#2f9e6d", "#6b4fa0"].map((c, i) => `<rect x="${98 + i * 11}" y="${14 + (i % 2) * 3}" width="9" height="${20 - (i % 2) * 3}" fill="${c}"/>`).join("")}</g><path d="M176 34v-14h14v14z" fill="#f2b84b"/><rect x="22" y="94" width="8" height="68" fill="#8a623f"/>${yat(30, 126, "#5f8fc4", 164)}<rect x="22" y="140" width="176" height="14" fill="#a87a50"/><rect x="236" y="122" width="86" height="8" fill="#9a7450"/><path d="M244 130v30M314 130v30" stroke="#7d5c3d" stroke-width="5"/><ellipse cx="266" cy="120" rx="20" ry="4" fill="#fff"/><path d="M252 118q14-16 28 0z" fill="#e6a53e"/><path d="M296 121l-3-16h13l-3 16z" fill="#a5301c"/><path d="M262 100q5-6 0-12M270 100q5-6 0-12" stroke="#fff" stroke-width="2.500" fill="none"/>` + bas(ben, 46, 78, 60);
  }
  return `<svg viewBox="0 0 360 190" role="img" aria-label="${esc(UN_KAL[u.kal][0])}">${s}</svg>`;
}
function unMasaCiz(E) {
  const g = E.dil, gok = ["#bfe3f2", "#f3cf9a", "#1d2748"][g], duv = ["#dfe7e4", "#ecdcc0", "#39405e"][g], ben = { gor: S.gor, yas: S.yas, cins: S.cins };
  return `<svg viewBox="0 0 360 180" role="img" aria-label="Çalışma masan"><rect width="360" height="180" fill="${duv}"/><rect x="24" y="18" width="92" height="76" fill="#fff"/><rect x="30" y="24" width="80" height="64" fill="${gok}"/>${g === 2 ? '<circle cx="92" cy="40" r="8" fill="#f4eed0"/><g fill="#fff"><circle cx="46" cy="38" r="1.500"/><circle cx="62" cy="52" r="1.500"/><circle cx="52" cy="66" r="1.200"/></g>' : `<circle cx="${g ? 50 : 88}" cy="${g ? 62 : 42}" r="10" fill="${g ? "#e9824a" : "#ffe08a"}"/>`}<path d="M70 24v64" stroke="#fff" stroke-width="4"/>
    <g><rect x="262" y="16" width="76" height="60" fill="#c79b6d"/>${E.L.map((x, i) => `<g transform="translate(${268 + (i % 2) * 35} ${21 + Math.floor(i / 2) * 27})"><rect width="30" height="23" fill="${x.p == null ? "#fff6cf" : "#d4efd9"}"/><path d="M4 7h22M4 12h16M4 17h19" stroke="#9aa4ae" stroke-width="1.800"/></g>`).join("")}</g>
    ${unYuz(ben, 122, 28, 120, { mutluluk: E.en })}
    ${g === 2 ? '<path d="M262 88L214 150h110z" fill="#ffe9a3" opacity=".35"/>' : ""}<rect y="132" width="360" height="48" fill="#a4713f"/><path d="M0 132h360v6H0z" fill="#c08a52"/><path d="M286 134v-34l-22-16" stroke="#26324a" stroke-width="4.500" fill="none"/><path d="M246 94l26-24 10 17z" fill="#e36f5f"/><rect x="272" y="131" width="28" height="5" rx="2" fill="#26324a"/>
    ${["#3f8fd2", "#e8a33d", "#2f9e6d", "#a45fb0"].map((c, i) => `<rect x="${28 + (i % 2) * 5}" y="${124 - i * 10}" width="70" height="10" rx="2" fill="${c}"/><path d="M${34 + (i % 2) * 5} ${129 - i * 10}h12" stroke="#fff" stroke-width="2"/>`).join("")}
    <path d="M140 150l42-8 42 8v16l-42-8-42 8z" fill="#fff"/><path d="M182 142v16M148 153l26-5M148 158l26-5M190 148l26 5M190 153l26 5" stroke="#a9b3bd" stroke-width="1.500"/>${Array.from({ length: Math.min(4, E.top) }, (_, i) => `<g transform="translate(${318 - i * 21} ${150 + (i % 2) * 6})"><path d="M-7-10H7l-2 13H-5z" fill="#fff"/><path d="M7-7q7 1 4 6-2 2-5 1" stroke="#fff" stroke-width="2.200" fill="none"/><ellipse cy="-10" rx="7" ry="2.200" fill="#4a2414"/></g>`).join("")}</svg>`;
}

/* ================= Sınav haftası (oynanır) ================= */
const UN_DILIM = ["Sabah", "Öğle", "Gece"];
function unSinavBasla(tur) {
  const o = S.okul, u = unHaz(), vz = tur === "vize", D = unDersler(o);
  S.bu["un-" + tur] = 1;
  S.bu.unS = { tur, gun: 1, dil: 0, en: 80, kah: 0, top: 0, foto: 0, ark: 0, not: vz ? "Dört ders, iki gün. Hangisinden başlayacaksın?" : "Finaller yarın başlıyor. Planını iyi yap, uykuyu da unutma.",
    L: D.map((d, i) => { const z = unZor(d); return { d, z, g: vz ? 2 + (i > 1 ? 1 : 0) : 2 + i, p: null, h: Math.round(kis((vz ? 20 : 12 + (u.viz ? u.viz[i] * 0.16 : 6)) + (o._ders || 0) * 3 + o.notu * 0.12 - z * 3, 5, 45)) }; }) };
}
function unGece(E, u) {
  const p = unOda(u).find((x) => ["gitar", "parti", "gece", "oyun"].includes(x.huy) && sans(0.3));
  return p ? { p, m: { gitar: `${p.ad} gece yarısı gitarı eline aldı. Aynı şarkı, aynı yerde takılıyor.`, parti: `${p.ad} odaya beş kişiyle geldi. "Siz çalışın, biz sessiziz" dedi.`, gece: `${p.ad} gece ikide tost yapmaya başladı.`, oyun: `${p.ad} kulaklığıyla takım arkadaşlarına bağırıyor.` }[p.huy] } : null;
}
function unDilimBitir(E, en) {
  E.en = kis(E.en + en); E.dil++;
  if (E.dil < 3) return;
  E.dil = 0; E.gun++; E.kah = 0; E.ark = 0; E.en = kis(E.en + 14);
  const L = E.L.filter((x) => x.g === E.gun && x.p == null);
  for (const x of L) x.p = Math.round(kis(x.h * 0.84 + S.st.zeka * 0.1 + (E.en - 40) * 0.12 + 5 + rnd(-6, 6), 0, 100));
  if (L.length) E.not = L.map((x) => `${x.d}: ${x.p >= 80 ? "sorular beklediğin yerden geldi." : x.p >= 56 ? "fena geçmedi, son soru boş kaldı." : x.p >= 40 ? "sınırda, dua ediyorsun." : "adını yazdın, gerisi zor oldu."}`).join(" ");
  if (E.L.every((x) => x.p != null)) E.son = 1;
}
function unCalis(i, grup) {
  const E = S.bu.unS, u = unHaz(), x = E.L[i]; if (!E || E.son || x.p != null) return;
  const g = E.dil, gr = g === 2 ? unGece(E, u) : null;
  const v = (x, k) => { const a = (E.tur === "vize" ? 30 : 25) * k * (0.72 + S.st.zeka / 260) * (E.en >= 35 ? 1 : 0.35 + E.en / 55) * (1.24 - x.z * 0.12) * (x.h > 72 ? 0.55 : 1) * (gr ? 0.55 : 1); x.h = Math.round(kis(x.h + a)); return a; };
  if (grup) {
    const D = E.L.filter((y) => y.p == null).sort((a, b) => a.h - b.h).slice(0, 2); D.forEach((y) => v(y, D.length > 1 ? 0.62 : 0.95));
    E.ark = 1; grup.yak = kis(grup.yak + 4); E.not = `${grup.ad} ile ${D.map((y) => y.d).join(" ve ")} çalıştınız. ${sec(["O anlattı, sen not aldın.", "Yarısı ders, yarısı dedikoduydu ama işe yaradı.", "Birbirinize soru sordunuz, en çok bu akılda kaldı."])}`;
    return unDilimBitir(E, -11);
  }
  const yor = E.en < 35, a = v(x, 1);
  E.not = gr ? `${gr.m} ${x.d} yarım kaldı.` : yor ? `Aynı paragrafı üçüncü kez okudun. ${x.d} kafana girmiyor, biraz uyuman lazım.` : a > 20 ? `${x.d} güzel gitti. ${sec(["Notlarını renkli kalemle özetledin.", "Çıkmış soruların hepsini çözdün.", "Konuyu duvara anlattın, duvar anladı."])}` : `${x.d} çalıştın. ${sec(["Ağır ilerliyor ama ilerliyor.", "Yarısı tamam.", "Formüller artık tanıdık geliyor."])}`;
  if (gr) gr.p.yak = kis(gr.p.yak - 3);
  unDilimBitir(E, [-15, -17, -25][g]);
}
function unDinlen() {
  const E = S.bu.unS; if (!E || E.son) return; const g = E.dil;
  E.not = g === 2 ? "Telefonu kapatıp uyudun. Kafan berrak." : sec(["Bir saat uzanıp gözlerini dinlendirdin.", "Kampüste iki tur attın, hava iyi geldi.", "Kantinde çay içip kimseyle ders konuşmadın."]);
  unDilimBitir(E, g === 2 ? 48 : 26);
}
function unSinavBitir() {
  const E = S.bu.unS, u = unHaz(), o = S.okul, vz = E.tur === "vize", P = E.L.map((x) => x.p), m = Math.round(P.reduce((a, b) => a + b, 0) / P.length);
  u[vz ? "viz" : "fin"] = P; delete S.bu.unS; S.bu["unN" + E.tur] = m;
  if (sayfaUst(unSinavSayfasi)) sayfaGeri();
  yap(() => { st("mutluluk", m >= 72 ? 5 : m < 45 ? -5 : 1); if (m >= 72) st("zeka", 1); if (E.top >= 4) st("saglik", -2); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + (m < 45 ? 6 : -3)); const kal = E.L.filter((x) => x.p < 40).length;
    return { b: vz ? "Vizeler bitti" : "Finaller bitti", m: `${vz ? "Vize" : "Final"} ortalaman ${m}. En iyi dersin ${[...E.L].sort((a, b) => b.p - a.p)[0].d}.${kal ? ` ${kal} derste notun 40'ın altında.` : ""} ${m >= 80 ? "Not listesinin önünde seni gösterdiler." : m >= 56 ? "Rahat bir nefes aldın." : "Listeye bakıp hiçbir şey demeden yemekhaneye gittin."}`, t: m >= 56 ? "iyi" : "kotu" }; });
}
const sayfaUst = (f) => yigin[yigin.length - 1] === f;
function unSinavSayfasi() {
  const E = S.bu.unS, u = unHaz(); if (!u) return kariyerSayfasi(); if (!E) return uniSayfasi();
  const b = (f) => act(() => { f(); ses("tik"); kaydet(); sayfaCiz(true); }), vz = E.tur === "vize", son = vz ? 3 : 5;
  const D = unOda(u).concat(u.ki.filter((p) => p.yer === "s" && p.yak >= 40)).sort((a, c) => c.zeka + c.yak - a.zeka - a.yak)[0];
  const ne = (x) => (x.p != null ? `<em class="un-harf${x.p < 40 ? " kt" : ""}">${unHarf(x.p)}</em>` : `<em>${x.g === E.gun + 1 ? "Yarın" : `${x.g - E.gun} gün sonra`}</em>`);
  const dersler = E.L.map((x, i) => `<button class="un-def${x.p != null ? " bitti" : ""}" ${x.p != null || E.son ? 'aria-disabled="true"' : ""} data-a="${b(() => unCalis(i))}"><b>${esc(x.d)}</b>${ne(x)}<span class="un-dol"><i style="width:${x.p != null ? x.p : x.h}%"></i></span><small>${x.p != null ? `Sınavdan ${x.p} aldın` : `Hazırlık %${x.h}${x.z === 3 ? ", zor ders" : x.z === 1 ? ", kolay ders" : ""}`}</small></button>`).join("");
  const kap = (k, ad, d, f, ik) => `<button class="satir yr-b" ${k ? 'aria-disabled="true"' : ""} data-a="${b(f)}"><i>${yrIk(ik)}</i><span class="st-m"><b>${ad}</b><small>${k || d}</small></span></button>`;
  const h = `<div class="un-ust">${unMasaCiz(E)}</div>
    <div class="un-gun"><div>${Array.from({ length: son - 1 }, (_, i) => `<span class="${i + 1 < E.gun || E.son ? "g" : i + 1 === E.gun ? "b" : ""}">${i + 1}. gün</span>`).join("")}</div><b>${E.son ? "Sınavlar bitti" : UN_DILIM[E.dil]}</b><div class="un-en"><small>Enerji</small>${bar(E.en)}<small>${Math.round(E.en)}</small></div></div>
    <p class="as-not" aria-live="polite">${esc(E.not)}</p>
    <h3>${E.son ? "Notların" : "Hangi derse çalışacaksın?"}</h3><div class="un-defs">${dersler}</div>
    ${E.son ? "" : `<div class="as-ey un-ey">${kap("", E.dil === 2 ? "Uyu" : "Ara ver", E.dil === 2 ? "Enerjin toparlanır" : "Biraz enerji toplarsın", unDinlen, E.dil === 2 ? "kum" : "agac")}
      ${kap(!D ? "Yakın arkadaşın yok" : E.ark ? "Bugün çalıştınız" : "", D ? `${esc(D.ad)} ile çalış` : "Arkadaşla çalış", "En zayıf iki dersine", () => { if (D && !E.ark) unCalis(E.L.findIndex((x) => x.p == null), D); }, "sohbet")}
      ${kap(E.kah >= 3 ? "Elin titriyor, yeter" : "", "Kahve iç", "Vakit almaz, enerji verir", () => { if (E.kah >= 3) return; E.en = kis(E.en + [18, 11, 5][E.kah]); E.kah++; E.top++; E.not = ["Sıcak, şekersiz, tam zamanında.", "İkinci kahve. Artık hızlı konuşuyorsun.", "Üçüncü kahve. Kalbin de ders çalışıyor."][E.kah - 1]; }, "tencere")}
      ${kap(E.foto ? "Aldın" : S.para < fx(200) ? "Paran yetmiyor" : "", "Çıkmış sorular", `Fotokopicide ${tl(fx(200))}`, () => { if (E.foto || S.para < fx(200)) return; para(-fx(200)); E.foto = 1; const x = E.L.filter((y) => y.p == null).sort((p, q) => p.h - q.h)[0]; const n = sans(0.75) ? 18 : 4; x.h = kis(x.h + n); E.not = n > 5 ? `Fotokopici ${x.d} için son beş yılın sorularını verdi. Hoca pek değiştirmemiş.` : `${x.d} soruları on yıl öncesinden kalmaymış. Dersin adı bile farklı.`; }, "liste")}</div>`}
    <div class="yr-karar">${E.son ? `<button class="satir yr-b yr-ana" data-a="${act(unSinavBitir)}"><span class="st-m"><b>Yemekhaneye git</b></span></button>` : ""}</div>`;
  return { b: "Sınav haftası", cls: "yr yr-uni", tabela: [vz ? "Vize haftası" : "Final haftası", `${bolumAd(S.okul.bolum)}, ${S.okul.sinif}. sınıf`, "kalem"], h };
}

/* ================= Staj ================= */
/* [soru, [[cevap, puan, karşılık]]] */
const UN_SORU = [
  ["Bize kendinden bahseder misin?", [["Okulda yaptığım bir projeyi anlatırım", 2, "Not aldı ve bir soru daha sordu."], ["İlkokuldan başlarım", 1, "Ortaokula geldiğinde saatine baktı."], ["Özgeçmişimde yazıyor", 0, "Kâğıda baktı, sonra sana baktı."]]],
  ["En zayıf yanın nedir?", [["Topluluk önünde konuşmak. Kulüpte üstüne gidiyorum", 2, "Dürüst olman hoşuna gitti."], ["Fazla mükemmeliyetçiyim", 1, "Bugün bunu dördüncü kez duydu."], ["Zayıf yanım yok", 0, "Kaşını kaldırdı."]]],
  ["Neden bizi seçtin?", [["Geçen yılki işlerinizi inceledim", 2, "Hangisini beğendiğini sordu, hazırlıklıydın."], ["Çok iyi bir yer diye duydum", 1, "Kimden duyduğunu sordu."], ["Zorunlu stajım var", 0, "En azından dürüst."]]],
  ["Bilmediğin bir iş verildi. Ne yaparsın?", [["Önce araştırır, takılırsam sorarım", 2, "Başını salladı."], ["Hemen birine sorarım", 1, "Bu da olur dedi."], ["Bilmediğimi belli etmem", 0, "Yanındaki öksürdü."]]],
  ["Ekipte biri işini yapmıyor. Ne yaparsın?", [["Önce kendisiyle konuşurum", 2, "Aradığı cevap buydu."], ["Müdüre söylerim", 1, "Biraz erken buldu."], ["Onun işini de yaparım", 0, "Ne kadar dayanacağını sordu."]]],
  ["Beş yıl sonra neredesin?", [["Bu alanda sorumluluk alan biriyim", 2, "Gülümseyip not aldı."], ["Hayat nereye götürürse", 1, "Pencereden dışarı baktı."], ["Sizin koltuğunuzda", 0, "Koltuğunu biraz kendine çekti."]]],
  ["Ücret beklentin nedir?", [["Stajyerlere verdiğiniz ücreti öğrenmek isterim", 2, "Rakamı açıkça söyledi."], ["Yol ve yemek yeter", 1, "Kendini ucuza satma dedi."], ["Müdür maaşının yarısı", 0, "Odada kısa bir sessizlik oldu."]]],
  ["Senin bize bir sorun var mı?", [["Stajyerler hangi işlerde çalışıyor?", 2, "Uzun uzun anlattı."], ["Yok, teşekkür ederim", 1, "Peki dedi."], ["Öğle arası kaç saat?", 0, "Bir saat. Yazıyla da bir."]]],
];
const UN_IS = [
  ["İlk gün. Masan hazır değil, herkes koşturuyor.", [["Birine yardım teklif et", 2, "Öğlene kadar üç kişinin adını, bir kişinin de dosyasını öğrendin."], ["Bir köşede bekle", 0, "Saat üçte biri seni fark etti."], ["Erkenden çık", -1, "Kapıda müdürle karşılaştın."]]],
  ["Müdürün senden kırk sayfa fotokopi istedi.", [["Çekerken dosyayı da oku", 2, "Ertesi günkü toplantıda konuyu bilen tek stajyer sendin."], ["Çek ve bırak", 1, "Kâğıtlar hâlâ sıcaktı, teşekkür etti."], ["Ben bunun için okumadım de", -1, "Makine de müdür de bir an sustu."]]],
  ["Hazır bir raporda kimsenin görmediği bir hata buldun.", [["Raporu hazırlayana sessizce söyle", 2, "Hatayı düzeltti, öğle yemeğini de ısmarladı."], ["Toplantıda herkese göster", 0, "Haklıydın ama raporu hazırlayan sana üç gün selam vermedi."], ["Boş ver", 0, "Hata iki hafta sonra ortaya çıktı."]]],
  ["Cuma, saat 17.55. Acil bir iş geldi.", [["Kal ve bitir", 2, "Işıkları sen kapattın. Pazartesi masanda bir çikolata vardı."], ["Pazartesi ilk iş yaparım de", 1, "Makul bulundu."], ["Fark etmemiş gibi yap", -1, "Asansörde telefonun çaldı."]]],
  ["Yanlışlıkla bütün şirkete e-posta attın.", [["Kısa bir özür yaz", 2, "Genel müdür bile gülen yüzle cevap verdi."], ["E-postayı geri çekmeye çalış", 0, "Herkese bir de geri çekme bildirimi gitti."], ["Bilgisayara virüs girmiş de", -1, "Bilgi işlem iki saat makinende virüs aradı."]]],
  ["Toplantıda birden fikrini sordular.", [["Kısa ve net bir öneri söyle", 2, "Önerini tahtaya yazdılar. Altına da adını."], ["Katılıyorum de", 1, "Neye katıldığını kimse sormadı."], ["Telefona bakıyordun, soruyu tekrar iste", -1, "Soruyu tekrarladılar. Bir de bakış attılar."]]],
  ["Ekip öğle yemeğine çıkıyor, seni çağırmayı unuttular.", [["Ben de gelebilir miyim de", 2, "Yer açtılar. Asıl işler o masada konuşuluyormuş."], ["Masanda tost ye", 0, "Klavyenin arası kırıntı doldu."], ["Birine mesaj atıp dert yan", 0, "Mesajı yanlışlıkla ekip grubuna atmadın, şanslısın."]]],
];
function unFirmalar() {
  const o = S.okul, m = meslekBul(UN_STAJ[o.bolum]) || meslekBul("memur"), r = tohum(S.ad + yrYil() + o.bolum + "staj"), K = (m.kurum || ["Özel Şirket"]).filter((k) => !/Kendi/.test(k)), T = [["Aranan yer", 22000, 7.2, "Başvuran çok, ücret iyi"], ["Orta ölçekli", 12000, 5.4, "Küçük ekip, gerçek iş"], ["Küçük yer", 0, 3.2, "Ücret yok, yemek var"]];
  return T.map(([ad, u, e, d], i) => ({ ad: K[(r.ara(0, 9) + i) % K.length], tur: ad, ucret: u, esik: e, d, m: m.id, un: m.un ? m.un[0] : m.ad, no: i, yuz: null }));
}
const unStajNeden = (o, u) => (u.staj >= 2 ? "İki staj yaptın, bu kadarı yeter" : S.bu.unStaj ? "Bu yılki başvurunu yaptın" : o.sinif < 2 && (BOLUMLER.find((b) => b.id === o.bolum) || {}).sure > 2 ? "Staja ikinci sınıftan itibaren başvurabilirsin" : "");
function unStajBasla(f) {
  S.bu.unStaj = 1; const c = sec(["E", "K"]);
  S.bu.unJ = { f, asama: "gorusme", i: 0, L: karis(UN_SORU.map((_, i) => i)).slice(0, 3), dz: Array.from({ length: 6 }, () => karis([0, 1, 2])), p: 0, ce: null, yon: { ad: adSec(c), soyad: sec(SOYADLAR), cins: c, gor: gorunusUret(c), yas: rnd(34, 56) } };
}
function unStajIler() {
  const J = S.bu.unJ, u = unHaz(), o = S.okul; J.ce = null; J.i++;
  if (J.i < 3) return;
  if (J.asama === "gorusme") {
    const p = J.p + o.notu / 40 + (u.bas ? 0.8 : u.kul ? 0.3 : 0) + (typeof stilEt === "function" && stilEt("is") >= 2 ? 0.7 : 0) + (u.staj ? 0.8 : 0);
    if (p < J.f.esik) { delete S.bu.unJ; sayfaGeri(); return yap(() => { st("mutluluk", -4); return { b: "Staj görüşmesi", m: `${J.f.ad} başka bir adayla devam etmeye karar verdi. ${J.p >= 4 ? "Görüşme iyiydi ama ortalaman ve tecrüben yetmedi." : "Kapıdan çıkarken doğru cevaplar aklına geldi."}` }; }); }
    J.asama = "is"; J.i = 0; J.p = 0; J.L = karis(UN_IS.map((_, i) => i)).slice(0, 3); J.basla = 1; return;
  }
  const son = J.p; delete S.bu.unJ; sayfaGeri();
  yap(() => {
    u.staj++; const n = fx(J.f.ucret * 2); if (n) para(n); st("zeka", 1); st("mutluluk", son >= 4 ? 7 : 2);
    const tek = son >= 4 && !["ogretmen", "imam", "zabit"].includes(J.f.m); if (tek) u.tek = { m: J.f.m, k: J.f.ad };
    return { b: "Staj bitti", m: `${ek(J.f.ad, "de")} iki ay çalıştın${n ? ` ve ${tl(n)} kazandın` : ""}. ${tek ? `${J.yon.ad} elini sıktı: "Mezun olunca kapımız açık, masan hazır."` : son >= 4 ? "Staj defterine en yüksek notu yazdılar." : son >= 2 ? "Staj defterin imzalandı. Özgeçmişine bir satır eklendi." : "Staj defterin imzalandı ama kimse numaranı istemedi."}`, t: son >= 2 ? "iyi" : "olay" };
  });
}
function unStajSayfasi() {
  const J = S.bu.unJ; if (!unHaz()) return kariyerSayfasi(); if (!J) return uniSayfasi();
  const G = J.asama === "gorusme", Q = (G ? UN_SORU : UN_IS)[J.L[J.i]], dz = J.dz[(G ? 0 : 3) + J.i], y = J.yon;
  const h = `<div class="un-ofis"><span>${avatar(y.gor, y.yas, y.cins, { bg: "#c9d6df", kiyafet: "takim" })}</span><div><small>${esc(y.ad)} ${esc(y.soyad)}, ${G ? "insan kaynakları" : "sorumlun"}</small><p>${esc(J.basla && J.i === 0 && J.ce == null ? `Kabul edildin, tebrikler. ${Q[0]}` : Q[0])}</p></div></div>
    <div class="eh-iz un-iz" aria-label="${J.i + 1}. adım, toplam 3">${[0, 1, 2].map((i) => `<i class="${i < J.i || (i === J.i && J.ce != null) ? "ok" : i === J.i ? "su" : ""}"></i>`).join("")}</div>
    <div class="eh-sik un-sik">${dz.map((k) => { const c = Q[1][k]; return `<button class="${J.ce === k ? "sec" : ""}" ${J.ce != null ? 'aria-disabled="true"' : ""} data-a="${act(() => { if (J.ce != null) return; J.ce = k; J.p += c[1]; ses(c[1] > 1 ? "iyi" : "tik"); kaydet(); sayfaCiz(true); })}"><span>${esc(c[0])}</span></button>`; }).join("")}</div>
    ${J.ce != null ? `<p class="as-not" aria-live="polite">${esc(Q[1][J.ce][2])}</p><div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { unStajIler(); kaydet(); if (S.bu.unJ) sayfaCiz(); })}"><span class="st-m"><b>${J.i < 2 ? "Devam et" : G ? "Sonucu bekle" : "Stajı bitir"}</b></span></button></div>` : ""}`;
  return { b: "Staj", cls: "yr yr-uni", tabela: [J.f.ad, G ? "Staj görüşmesi" : "Stajın", "canta"], h };
}

/* ================= Üniversite sayfası ================= */
let unSek = "kampus";
const unYak = (n) => (n >= 75 ? "Çok yakınsınız" : n >= 55 ? "İyi anlaşıyorsunuz" : n >= 35 ? "Selamlaşıyorsunuz" : n >= 18 ? "Aranız soğuk" : "Seninle konuşmuyor");
function uniSayfasi() {
  const u = unHaz(); if (!u) return kariyerSayfasi(); const o = S.okul;
  const S1 = [["kampus", "Kampüs"], ["ders", "Dersler"], ["ev", u.kal === "yurt" ? "Yurt" : u.kal === "ozel" ? "Oda" : "Ev"], ["para", "Para"]];
  const h = `<div class="un-ust">${unSek === "ev" ? unOdaCiz(u) : kampusCiz(o.ad)}</div>
    <div class="un-kim"><div><small>Not ortalaman</small><b>${unGano(o.notu)}</b></div><div><small>Sınıf</small><b>${o.sinif}. sınıf</b></div><div><small>Mezuniyet</small><b>${o.kalan <= 1 ? "Bu yıl" : `${o.kalan} yıl sonra`}</b></div></div>
    <div class="kf-sek" role="group" aria-label="Bölümler">${S1.map(([k, a]) => `<button class="${unSek === k ? "on" : ""}" aria-pressed="${unSek === k}" data-a="${act(() => { unSek = k; ses("tik"); sayfaCiz(true); })}">${a}</button>`).join("")}</div>`;
  return { b: "Üniversite hayatı", cls: "yr yr-uni", tabela: [uniKisa(o.ad), bolumAd(o.bolum), "kep"], h: h + { kampus: unKampus, ders: unDers, ev: unEv, para: unPara }[unSek](u, o) };
}
const unKis = (p) => `<button class="un-ki" data-a="${act(() => unKisiSor(p))}"><span>${avatar(p.gor, p.yas, p.cins, { bg: "#2c4a55" })}</span><b>${esc(p.ad)}</b><small>${p.sev ? "Sevgilin" : p.pid ? "Arkadaşın" : p.yer === "o" ? UN_HUY[p.huy][0] : esc(bolumAd(p.bol))}</small>${bar(p.yak, "yak")}</button>`;
const unSat = (a, d, kapali, f, x = {}) => satir({ a, d, kapali: kapali || null, f: () => { if (!kapali) f(); }, ...x });
function unKampus(u, o) {
  const y = (k) => (S.bu["un" + k] ? "Bu yıl yaptın" : ""), bir = (k) => { S.bu["un" + k] = 1; };
  const L = [
    unSat("Çimlerde otur", "Çay, güneş ve yarım kalan sohbetler", y("Cim"), () => yap(() => { bir("Cim"); u.sos = kis(u.sos + rnd(4, 8)); st("mutluluk", 3); const p = sec(u.ki); p.yak = kis(p.yak + 6); return `${p.ad} ile çimlere oturdunuz. Bir ders kaçtı, kimse üzülmedi.`; }), { ik: 1 }),
    unSat("Yemekhanede yeni bir masaya otur", "Yeni biriyle tanışırsın", y("Ymk") || (u.ki.filter((p) => p.yer === "s").length >= 8 ? "Kampüsün yarısını tanıyorsun" : ""), () => yap(() => { bir("Ymk"); const p = unKat(u, unInsan("s")); p.bol = sec(BOLUMLER.filter((b) => !b.onlisans)).id; p.yak = rnd(35, 50); u.sos = kis(u.sos + 4); return `Yemekte mercimek, pilav ve ${p.ad} vardı. ${bolumAd(p.bol)} okuyor, tuzu uzatırken tanıştınız.`; })),
    unSat(`${u.hoca.ad} Hoca'nın odasına git`, `Danışmanın. ${u.hoca.il >= 75 ? "Mektubunu yazmaya hazır" : u.hoca.il >= 50 ? "Seni tanıyor" : "Adını henüz karıştırıyor"}`, y("Hoc"), () => yap(() => { bir("Hoc"); const n = rnd(6, 12) + (o.notu >= 75 ? 5 : 0); u.hoca.il = kis(u.hoca.il + n); o.notu = kis(o.notu + 2); return u.hoca.il >= 75 ? `${u.hoca.ad} Hoca kapıyı kendisi açtı: "Mezun olurken sana bir mektup yazacağım."` : sec([`${u.hoca.ad} Hoca kitap yığınının arkasından çıkıp çay ikram etti. Ödevinde neyi yanlış yaptığını anladın.`, "Beş dakikalık soru bir saatlik sohbete döndü. Ders notların değil, bakışın değişti."]); })),
    unSat("Bahar şenliği", "Konser, stantlar, çimlerde uyuyanlar", y("Sen"), () => sor({ b: "Bahar şenliği", m: "Kampüs üç gün boyunca panayır yeri. Akşam sevdiğin bir grup çıkacak.", s: [
      { a: "En ön sıraya git", d: "Sesin gider, neşen gelir", f: () => { bir("Sen"); st("mutluluk", 8); st("saglik", -1); u.sos = kis(u.sos + 6); u.ki.forEach((p) => { p.yak = kis(p.yak + 3); }); gcSahneEk("Kampüs şenlik alanı", 2); return "Üç saat en önde zıpladın. Ertesi gün sesin yoktu ama gülüyordun."; } },
      { a: "Stant aç, gözleme sat", d: `Un ve ayran için ${tl(fx(1500))}`, kapali: S.para < fx(1500), f: () => { bir("Sen"); if (S.para < fx(1500)) return null; const n = fx(rnd(6, 38) * 100); para(n - fx(1500)); u.sos = kis(u.sos + 4); return n > fx(1500) ? `Gözlemeler iki saatte bitti. Masraf çıkınca elinde ${tl(n - fx(1500))} kaldı.` : "Yağmur başladı, gözlemelerin yarısını kendiniz yediniz."; } },
      { a: "Kütüphane bugün boştur", d: "Gürültü camdan geliyor", f: () => { bir("Sen"); o._ders = (o._ders || 0) + 1; o.notu = kis(o.notu + 3); st("mutluluk", -2); return "Koca kütüphanede tek başınaydın. Camlar basla titriyordu."; } }] })),
    unSat("Öğrenci temsilciliğine aday ol", u.tem ? "Temsilcisin" : "Sosyal çevren sonucu belirler", u.tem ? "Zaten temsilcisin" : y("Tem") || (o.sinif < 2 ? "İkinci sınıftan itibaren" : ""), () => yap(() => { bir("Tem"); if (u.sos + rnd(-20, 20) >= 58) { u.tem = 1; u.sos = kis(u.sos + 8); st("mutluluk", 6); return { m: "Seçimi kazandın! İlk işin yemekhane zammını rektörlükle konuşmak oldu.", t: "iyi" }; } st("mutluluk", -3); return "Seçimi on iki oyla kaybettin. Afişlerin panoda bir ay daha durdu."; })),
  ];
  const ps = Object.entries(UN_KULUP).map(([k, x], i) => { const on = u.kul === k; return `<button class="un-afis${on ? " on" : ""}" style="--c:${x[2]};--d:${[-1.6, 1.2, 0.8, -1, 1.5, -0.7, 1, -1.3][i]}deg" data-a="${act(() => unKulupSor(k))}"><b>${x[0]}</b><span>${esc(x[1])}</span>${on ? `<em>${u.bas ? "Başkanısın" : "Üyesin"}</em>` : ""}</button>`; }).join("");
  return `<div class="as-olc un-olc"><div><span>Sosyal çevre</span>${bar(u.sos, "yak")}<b>${Math.round(u.sos)}</b></div></div>
    <h3>Kampüste</h3><div class="liste">${L.join("")}</div>
    <h3>Kulüp panosu</h3><div class="un-pano">${ps}</div>
    <h3>Tanıdıkların</h3><div class="un-kis">${u.ki.filter((p) => p.yer === "s").map(unKis).join("")}</div>`;
}
function unKulupSor(k) {
  const u = unHaz(), x = UN_KULUP[k], on = u.kul === k;
  sor({ b: x[0], m: on ? `${u.kulY >= 1 ? `${u.kulY} yıldır üyesin.` : "Bu yıl katıldın."}${u.bas ? " Kulübün başkanı sensin." : ""}` : `${x[1]}.${u.kul ? ` Katılırsan ${UN_KULUP[u.kul][0]} üyeliğin biter.` : ""}`, s: on ? [
    { a: S.bu.unKulE ? "Bu yıl etkinliğe katıldın" : "Etkinliğe katıl", kapali: !!S.bu.unKulE, ana: true, f: () => { if (S.bu.unKulE) return null; S.bu.unKulE = 1; x[3](); u.sos = kis(u.sos + 5); const p = sec(u.ki); p.yak = kis(p.yak + 6); return { m: sec(x[4]), t: "iyi" }; } },
    ...(u.bas ? [] : [{ a: "Başkanlığa aday ol", d: u.kulY < 1 ? "En az bir yıllık üye olmalısın" : S.bu.unKulB ? "Bu yıl aday oldun" : "Sosyal çevren önemli", kapali: u.kulY < 1 || !!S.bu.unKulB, f: () => { if (u.kulY < 1 || S.bu.unKulB) return null; S.bu.unKulB = 1; if (sans(0.2 + u.sos / 130 + u.kulY * 0.08)) { u.bas = 1; u.sos = kis(u.sos + 8); st("mutluluk", 7); if (u.sos >= 70) rozetVer("kampus"); return { m: `${x[0]} başkanı oldun. İlk toplantıya dört kişi geldi, ikisi yanlış salondaydı.`, t: "iyi" }; } return "Başkanlığı bir oyla kaybettin. O oy da yanlış yazılmıştı ama neyse."; } }]),
    { a: "Kulüpten ayrıl", f: () => { u.kul = null; u.kulY = 0; u.bas = 0; return `${x[0]} üyeliğini bitirdin.`; } }, { a: "Kapat", direkt: true, f: () => {} }]
    : [{ a: "Katıl", ana: true, f: () => { u.kul = k; u.kulY = 0; u.bas = 0; u.sos = kis(u.sos + 5); return `${x[0]} üyesi oldun. Tanışma çayında herkes adını ve en sevdiği yemeği söyledi.`; } }, { a: "Vazgeç", direkt: true, f: () => {} }] });
}
function unDers(u, o) {
  const sn = (t, ad, d) => { const sur = S.bu.unS && S.bu.unS.tur === t, not = S.bu["unN" + t], son = t === "vize" ? S.bu["un-final"] : 0; const kapali = sur ? "" : not != null ? `Ortalaman ${not}` : S.bu["un-" + t] ? "Bu yıl girdin" : S.bu.unS ? "Önce süren sınavları bitir" : son ? "Finaller başladı" : ""; return `<button class="un-sinav" ${kapali ? 'aria-disabled="true"' : ""} data-a="${act(() => { if (kapali) return; if (!sur) unSinavBasla(t); kaydet(); sayfaAc(unSinavSayfasi); })}"><b>${ad}</b><small>${kapali || (sur ? "Kaldığın yerden devam et" : d)}</small></button>`; };
  const N = unYilNot(o), kesin = u.viz && u.fin, nd = unStajNeden(o, u), F = unFirmalar();
  const J = S.bu.unJ, st1 = J ? `<button class="un-sinav" data-a="${act(() => sayfaAc(unStajSayfasi))}"><b>${esc(J.f.ad)}</b><small>Kaldığın yerden devam et</small></button>` : nd ? `<p class="not">${nd}.</p>` : `<div class="un-ilan">${F.map((f) => `<button data-a="${act(() => { if (unStajNeden(S.okul, u)) return; unStajBasla(f); kaydet(); sayfaAc(unStajSayfasi); })}">${logo(f.ad)}<span><b>${esc(f.ad)}</b><small>${esc(f.un)} stajyeri. ${f.d}</small></span><strong>${f.ucret ? tl(fx(f.ucret)) : "Ücretsiz"}</strong></button>`).join("")}</div>`;
  return `<div class="un-sinavlar">${sn("vize", "Vize haftası", "Notunun %40'ı, iki gün sürer")}${sn("final", "Final haftası", "Notunun %60'ı, dört gün sürer")}</div>
    <p class="not">Sınavlara kendin girmezsen notların ortalamana göre belirlenir.</p>
    <h3>Bu yılki derslerin</h3><div class="yr-kagit un-tr"><table><thead><tr><th>Ders</th><th>Vize</th><th>Final</th><th>${kesin ? "Harf" : "Tahmin"}</th></tr></thead><tbody>${N.map(([d, n], i) => `<tr><td>${esc(d)}</td><td>${u.viz ? u.viz[i] : "–"}</td><td>${u.fin ? u.fin[i] : "–"}</td><td class="${n < 40 ? "yr-zayif" : ""}">${unHarf(n)}</td></tr>`).join("")}</tbody></table>${u.alt.length ? `<p>Alttan: ${u.alt.map(esc).join(", ")}</p>` : ""}</div>
    <h3>Staj</h3>${u.tek ? `<p class="not">${esc(u.tek.k)} mezun olunca seni işe alacak.</p>` : ""}${st1}
    ${u.tr.length ? `<h3>Geçmiş yıllar</h3><div class="yr-kagit un-tr">${[...u.tr].reverse().map((t) => `<h4>${t.s}. sınıf</h4><table><tbody>${t.d.map(([d, n]) => `<tr><td>${esc(d)}</td><td>${n}</td><td class="${n < 40 ? "yr-zayif" : ""}">${unHarf(n)}</td></tr>`).join("")}</tbody></table>`).join("")}</div>` : ""}`;
}
function unEv(u, o) {
  const O = unOda(u), y = (k) => (S.bu["un" + k] ? "Bu yıl yaptın" : ""); let h = "";
  if (u.bos) h += `<h3>Ev arkadaşı seç, ${u.bos} yer boş</h3><div class="un-aday">${u.aday.map((p) => `<div><span>${avatar(p.gor, p.yas, p.cins, { bg: "#2c4a55" })}</span><div><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>${esc(bolumAd(p.bol))}</small><em>${UN_HUY[p.huy][0]}</em><small>${UN_HUY[p.huy][1]}.</small></div><button data-a="${act(() => yap(() => { if (!u.bos) return null; u.aday = u.aday.filter((q) => q !== p); unKat(u, p); u.bos--; if (!u.bos) u.aday = null; return u.bos ? `${p.ad} odayı görür görmez "tamam" dedi. Bir kişi daha lazım.` : `${p.ad} de taşındı. İlk akşam yerde oturup pizza yediniz, koltuk yarın gelecek.`; }))}">Seç</button></div>`).join("")}</div>`;
  else if (O.length) h += `<h3>${u.kal === "ev" ? "Ev arkadaşların" : O.length > 1 ? "Oda arkadaşların" : "Oda arkadaşın"}</h3><div class="un-kis">${O.map(unKis).join("")}</div>`;
  const L = [];
  if (u.kal === "ev") h += `<div class="as-olc un-olc"><div><span>Evin düzeni</span>${bar(u.duz)}<b>${Math.round(u.duz)}</b></div></div>`;
  if (u.kal === "ev") L.push(unSat("Bulaşıkları yıka", "Kimse yıkamayacaksa sen yıka", y("Bul"), () => yap(() => { S.bu.unBul = 1; u.duz = kis(u.duz + 28); st("mutluluk", -1); O.forEach((p) => { p.yak = kis(p.yak + (p.huy === "titiz" ? 8 : 2)); }); return "İki saat sonra lavabonun rengini hatırladınız. Beyazmış."; })),
    unSat("Temizlik listesi as", "Herkese bir gün, dolapta mıknatısla", y("Lis"), () => yap(() => { S.bu.unLis = 1; if (sans(0.6)) { u.duz = kis(u.duz + 18); return "Liste üç ay tuttu. Öğrenci evi için rekor sayılır."; } O.forEach((p) => { p.yak = kis(p.yak - 5); }); return `${sec(O.length ? O : [{ ad: "Biri" }]).ad} listenin altına "pazar da tatil" yazdı. Tartışma büyüdü.`; })));
  if (u.kal !== "aile" && O.length) L.push(unSat("Birlikte yemek yapın", "Menemen soğanlı mı, soğansız mı?", y("Yem"), () => yap(() => { S.bu.unYem = 1; st("mutluluk", 4); O.forEach((p) => { p.yak = kis(p.yak + rnd(5, 10)); }); if (u.kal === "ev") u.duz = kis(u.duz - 6); return u.kal === "ev" ? "Menemen tartışması oylamayla bitti. Soğansız kazandı, soğan ayrı tabakta geldi." : "Yurt mutfağında tek ocakta makarna yaptınız. Süzgeç yoktu, tişört vardı."; })));
  if (u.kal === "ev") L.push(unSat("Evde parti ver", `İçecek ve cips ${tl(fx(1800))}`, y("Par") || (S.para < fx(1800) ? "Paran yetmiyor" : ""), () => yap(() => { S.bu.unPar = 1; para(-fx(1800)); u.sos = kis(u.sos + rnd(8, 14)); u.duz = kis(u.duz - 25); st("mutluluk", 7); if (sans(0.3)) { u.zam = (u.zam || 0) + 0.08; return { m: "Kırk kişi geldi, on beşini tanıyordun. Alt komşu ev sahibini aradı, kira biraz arttı.", t: "kotu" }; } return "Mutfakta, balkonda, merdivende insan vardı. Sabah koltuğun altında uyuyan biri çıktı."; })));
  if (u.kal === "aile") L.push(unSat("Annenle babanla akşam otur", "Çay, dizi ve meyve tabağı", y("Ail"), () => yap(() => { S.bu.unAil = 1; for (const p of [...canli("anne"), ...canli("baba")]) yakin(p, 5); st("mutluluk", 2); return "Dizinin en heyecanlı yerinde annen elma soydu. Bütün evler böyleymiş."; })));
  L.push(unSat("Taşın", "Kaldığın yeri değiştir", y("Tas"), () => unKalSor(false)));
  return h + `<h3>${u.kal === "yurt" ? "Yurtta" : u.kal === "ozel" ? "Odanda" : "Evde"}</h3><div class="liste">${L.join("")}</div><p class="not">${UN_KAL[u.kal][3]}</p>`;
}
function unPara(u, o) {
  const kyk = S.sinif !== "varlikli" ? GIDER.kyk : 0, is = S.is ? S.is.maas : 0, eb = canli("anne").length + canli("baba").length > 0, yas = GIDER.yasam * (u.kal === "aile" && eb ? 0 : eb ? 0.2 : 0.55);
  const G = [["Öğrenim kredisi", kyk], ["Aileden harçlık", u.aile], ["Başarı bursu", u.burs], [S.is ? S.is.unvan : "", is]].filter((x) => x[1]), C = [[UN_KAL[u.kal][0], unKira(u)], ["Yemek, yol, fatura", yas], ["Dışarıda geçen akşamlar", UN_HARC[u.harc][1]]].filter((x) => x[1]), t = (L) => L.reduce((a, x) => a + x[1], 0), net = t(G) - t(C);
  const sat = (L, i) => L.map(([a, n]) => `<div><dt>${esc(a)}</dt><dd>${i}${tl(fx(n))}</dd></div>`).join("");
  const p = [...canli("anne"), ...canli("baba")].sort((a, b) => b.yakinlik - a.yakinlik)[0];
  return `<div class="yr-kagit un-but"><b>Aylık bütçen</b><dl>${sat(G, "+") || "<div><dt>Gelirin yok</dt><dd></dd></div>"}${sat(C, "−")}<div class="top ${net < 0 ? "kt" : ""}"><dt>${net < 0 ? "Her ay açık" : "Ay sonunda kalan"}</dt><dd>${tl(fx(Math.abs(net)))}</dd></div></dl><small>Cebinde ${tl(S.para)} var.${net < 0 && S.para > 0 ? ` Bu gidişle ${Math.max(1, Math.floor(S.para / fx(-net)))} ay yeter.` : ""}</small></div>
    <h3>Nasıl yaşıyorsun?</h3><div class="hs-sec un-harc">${UN_HARC.map(([a, n, d], i) => `<button class="${u.harc === i ? "on" : ""}" aria-pressed="${u.harc === i}" data-a="${act(() => { u.harc = i; ses("tik"); kaydet(); sayfaCiz(true); })}"><span><b>${a}</b><small>${d}</small></span>${n ? `<strong>${tl(fx(n))}</strong>` : ""}</button>`).join("")}</div>
    <h3>Para bul</h3><div class="liste">${unSat(u.aile ? "Harçlığını artırmalarını iste" : "Ailenden harçlık iste", p ? `${iliskiAd(p)} ${p.ad} ile konuş` : "", !p ? "Sorabileceğin kimse yok" : S.bu.unAile ? "Bu yıl istedin" : "", () => yap(() => {
      S.bu.unAile = 1; const n = Math.round((UN_AILE[S.sinif] || 3000) * (0.6 + p.yakinlik / 160) / 100) * 100, enc = Math.round(UN_AILE[S.sinif] * 1.6 / 100) * 100;
      if (!sans(0.35 + p.yakinlik / 160)) { yakin(p, -3); return `${p.ad} telefonda sustu, sonra "Biz de zor idare ediyoruz" dedi.`; }
      if (u.aile >= enc) return `${p.ad} daha fazlasını gönderemeyeceklerini söyledi.`; u.aile = Math.min(enc, u.aile ? Math.round(u.aile * 1.25 / 100) * 100 : n); return { m: `${p.ad} her ay ${tl(fx(u.aile))} gönderecek. "Kitap al" dedi.`, t: "iyi" }; }))}
    ${unSat("Başarı bursuna başvur", `Ayda ${tl(fx(4000))}. Ortalama 75 üstü ister`, u.burs ? "Bursun var" : S.bu.unBurs ? "Bu yıl başvurdun" : o.notu < 75 ? `Ortalaman ${Math.round(o.notu)}, 75 olmalı` : "", () => yap(() => { S.bu.unBurs = 1; if (sans(0.45 + (o.notu - 75) / 40)) { u.burs = 4000; st("mutluluk", 6); return { m: "Bursu kazandın! Ortalaman 70'in altına düşmedikçe her ay yatacak.", t: "iyi" }; } return "Mülakatta ailenin gelirini uzun uzun sordular. Bursu başkası aldı."; }))}
    ${unSat("Ders notlarını sat", "Fotokopici yüzde veriyor", S.bu.unNot ? "Bu yıl sattın" : o.notu < 60 ? "Notların pek aranmıyor" : "", () => yap(() => { S.bu.unNot = 1; const n = fx(rnd(8, 22) * 100 + (o.notu - 60) * 40); para(n); return `Notların "${ek(S.ad, "in")} defteri" diye elden ele dolaştı. ${tl(n)} kazandın.`; }))}
    ${unSat("Yarı zamanlı iş bak", S.is ? `${S.is.unvan} olarak çalışıyorsun` : "Kafe, market, özel ders, kurye", "", () => { SEKME.kariyer = "ilan"; sayfaAc(kariyerSayfasi); })}</div>`;
}
function unKisiSor(p) {
  const u = unHaz(), k = "unK" + p.i, bir = (x) => { S.bu[k + x] = 1; }, v = (x) => !!S.bu[k + x], dost = () => { if (!p.pid && !p.sev && p.yak >= 70) { unDost(p); return ` ${p.ad} artık yakın arkadaşın.`; } if (p.pid) { const q = kisi(p.pid); if (q) q.yakinlik = Math.max(q.yakinlik, p.yak); } return ""; };
  const oda = p.yer === "o", tek = !canli("sevgili").length && !canli("es").length && !canli("nisanli").length;
  sor({ b: `${p.ad} ${p.soyad}`, m: `${bolumAd(p.bol)} okuyor. ${UN_HUY[p.huy][0]}: ${UN_HUY[p.huy][1].toLocaleLowerCase("tr")}. ${unYak(p.yak)}.`, s: [
    { a: "Kahve içelim mi?", d: v("k") ? "Bu yıl içtiniz" : "Yakınlaşırsınız", kapali: v("k"), ana: true, f: () => { if (v("k")) return null; bir("k"); p.yak = kis(p.yak + rnd(8, 14)); st("mutluluk", 2); u.sos = kis(u.sos + 1); return sec([`${p.ad} ile iki kahve içtiniz, dört saat konuştunuz.`, `${p.ad} sana memleketini anlattı. Yazın gelmeni istedi.`, `${p.ad} ile hocaların taklidini yaptınız. Biri arkadaymış.`]) + dost(); } },
    oda ? { a: "Derdini dinle", d: v("d") ? "Bu yıl konuştunuz" : "Gece ışık kapanınca", kapali: v("d"), f: () => { if (v("d")) return null; bir("d"); p.yak = kis(p.yak + rnd(7, 12)); S.karma = (S.karma || 0) + 1; return `Işık kapanınca ${p.ad} anlatmaya başladı. Uyuduğunuzda ezan okunuyordu.` + dost(); } }
      : { a: "Ders notlarını iste", d: v("n") ? "Bu yıl istedin" : p.yak < 35 ? "Biraz daha yakınlaşmalısınız" : "", kapali: v("n") || p.yak < 35, f: () => { if (v("n") || p.yak < 35) return null; bir("n"); S.okul.notu = kis(S.okul.notu + (p.zeka >= 65 ? 3 : 1)); return p.zeka >= 65 ? `${ek(p.ad, "in")} notları renkli kalemle yazılmıştı. Dersin hocası bile böyle anlatmıyor.` : `${ek(p.ad, "in")} defterinde ders notundan çok araba çizimi vardı.`; } },
    ...(!oda && !p.sev && tek && p.cins === S.tercih ? [{ a: "Hoşlandığını söyle", d: v("a") ? "Bu yıl söyledin" : "", kapali: v("a"), f: () => { if (v("a")) return null; bir("a"); if (sans(kis(12 + p.yak / 2 + (S.st.gorunus - p.gorunus) / 3 + (typeof stilEt === "function" ? stilEt("bulus") * 2 : 0), 5, 88) / 100)) { const q = p.pid && kisi(p.pid) && kisi(p.pid).canli ? kisi(p.pid) : unDost(p); q.tip = "sevgili"; q.yakinlik = kis(p.yak + 10); p.sev = 1; st("mutluluk", 10); return { m: `${p.ad} güldü: "İki aydır söylemeni bekliyordum." Kütüphanede artık yan yana oturuyorsunuz.`, t: "iyi" }; } p.yak = kis(p.yak - 10); st("mutluluk", -5); return `${p.ad} seni kırmamak için uzun bir cümle kurdu. Özeti hayırdı.`; } }] : []),
    ...(oda ? [{ a: u.kal === "ev" ? "Evden ayrılmasını iste" : "Oda değişikliği iste", f: () => { u.ki.splice(u.ki.indexOf(p), 1); st("mutluluk", -2); const y = unKat(u, unInsan("o")); return `${p.ad} eşyalarını iki günde topladı. Yerine ${y.ad} geldi. ${UN_HUY[y.huy][1]}.`; } }] : []),
    { a: "Kapat", direkt: true, f: () => {} }] });
}

/* ---------- kariyer sayfasına bağla ---------- */
const _kariyerUn = kariyerSayfasi;
kariyerSayfasi = function () {
  const r = _kariyerUn();
  if (uniOgr() && !S.hapis) {
    const u = unHaz(), row = bolum("Üniversite hayatı", satir({ a: "Kampüsün, sınavların ve evin", d: `${UN_KAL[u.kal][0]}${u.kul ? `, ${UN_KULUP[u.kul][0]}` : ""}. Vize ve finallere buradan gir`, f: () => sayfaAc(uniSayfasi) })), i = r.h.indexOf("<h3>Okul</h3>");
    r.h = i >= 0 ? r.h.slice(0, i) + row + r.h.slice(i) : row + r.h;
  }
  return r;
};
KUR_KANCA.push(() => { unSek = "kampus"; });
ROZETLER.push({ id: "onur", ad: "Yüksek onur", acik: "Üniversiteyi 3,50 üstü ortalamayla bitir" }, { id: "kampus", ad: "Kampüsün yıldızı", acik: "Geniş bir çevreyle kulüp başkanı seçil" });

/* ================= Olaylar ================= */
const unO = (s, ...kal) => !!(s.okul && s.okul.tur === "uni" && s.okul.un && !s.hapis && (!kal.length || kal.includes(s.okul.un.kal)));
const unArk = () => { const O = unOda(S.okul.un); return O.length ? sec(O) : sec(S.okul.un.ki); };
for (const [id, k] of [["staj", () => false], ["ev-arkadasi", (s, e) => e(s) && !uniOgr()]]) { const q = OLAYLAR.find((x) => x.id === id); if (q) { const e = q.k; q.k = (s) => k(s, e); } }
OLAYLAR.push(
  { id: "un-kapi", w: 3, k: (s) => unO(s, "yurt"), b: "Yurt kapısı kapandı", m: "Saat 23.10. Kapı kilitli, telefonun şarjı yüzde dört.", s: [
    { a: "Güvenliğe yalvar", f: () => sans(0.6) ? "Güvenlik seni içeri aldı ama önce on dakika kendi öğrencilik yıllarını anlattı." : (st("mutluluk", -3), "Tutanak tutuldu. Adın listede üçüncü kez geçiyor.") },
    { a: "Pencereden gir", f: () => { const p = unArk(); if (sans(0.55)) { p.yak = kis(p.yak + 6); return `${p.ad} çarşaf sarkıttı. Film gibiydi, sadece daha yavaştı.`; } st("saglik", -4); return "Birinci katın penceresi birinci kat değilmiş. Bileğin iki hafta şişti."; } },
    { a: "Sabaha kadar çorbacıda otur", f: () => (st("saglik", -1), st("mutluluk", 2), para(-fx(180)), "Üç kâse mercimek ve bir taksici sohbetiyle sabahı ettin.") }] },
  { id: "un-bulasik", w: 4, k: (s) => unO(s, "ev") && s.okul.un.duz < 45, b: "Lavabo doldu", m: () => { S._unP = unArk().i; return "Mutfakta temiz tek kap çaydanlığın kapağı. Herkes birbirine bakıyor."; }, s: [
    { a: "Ev toplantısı yap", f: () => { const u = S.okul.un; u.duz = kis(u.duz + 20); unOda(u).forEach((p) => { p.yak = kis(p.yak + rnd(-4, 5)); }); return "Toplantı iki saat sürdü. Bulaşık yirmi dakikada bitti."; } },
    { a: "Kâğıt tabağa geç", f: () => (para(-fx(400)), "Çevre kulübü bunu öğrenmesin. Lavabo hâlâ dolu.") },
    { a: "Hepsini sen yıka", f: () => { const u = S.okul.un; u.duz = kis(u.duz + 30); st("mutluluk", -2); unOda(u).forEach((p) => { p.yak = kis(p.yak + 4); }); return "Suyun altında bir saat düşündün. Hayat, köpük, tencere dibi."; } }] },
  { id: "un-aysonu", w: 4, k: (s) => unO(s) && s.para < fx(6000), b: "Ayın yirmi altısı", m: "Hesapta 43 lira var. Kredi ayın altısında yatıyor. Arada on gün, dolapta bir limon.", s: [
    { a: "On gün makarna", f: () => (st("saglik", -2), "Sade, salçalı, yoğurtlu ve bir gece sadece su. On çeşit makarna yaptın.") },
    { a: "Arkadaşından borç iste", f: () => { const p = unArk(); if (p.yak >= 40) { para(fx(800)); p.yak = kis(p.yak - 3); return `${p.ad} sekiz yüz lira uzattı: "Ay başında verirsin." Verdin de, ama iki ay başı sonra.`; } return `${p.ad} cüzdanını açıp gösterdi. İçinde bir market fişi vardı.`; } },
    { a: "Anneni ara", f: () => { const p = canli("anne")[0] || canli("baba")[0]; if (!p) return "Telefonu eline aldın, sonra kime soracağını düşündün."; yakin(p, 3); para(fx(1500)); return `Sen daha "nasılsın" derken ${p.ad} "Ne kadar lazım?" diye sordu.`; } }] },
  { id: "un-koli", w: 3, k: (s) => unO(s, "yurt", "ozel", "ev") && canli("anne").length > 0, f: () => { const p = canli("anne")[0]; yakin(p, 4); st("mutluluk", 5); st("saglik", 1); unOda(S.okul.un).forEach((x) => { x.yak = kis(x.yak + 5); }); return `${p.ad} kargoyla koli gönderdi: tarhana, zeytin, üç çift yün çorap, araya sıkıştırılmış biraz da para. Börek akşama kalmadı.`; } },
  { id: "un-kopya", w: 2.5, k: (s) => unO(s), b: "Yan sıradan fısıltı", m: () => { const p = sec(S.okul.un.ki.filter((x) => x.yer === "s")) || unArk(); S._unP = p.i; return `Sınavın ortasında ${p.ad} fısıldıyor: "Üçüncü soru ne?" Gözetmen iki sıra önde.`; }, s: [
    { a: "Kâğıdını biraz kaydır", f: () => { const u = S.okul.un, p = u.ki.find((x) => x.i === S._unP) || u.ki[0]; if (sans(0.25)) { S.okul.notu = kis(S.okul.notu - 12); st("mutluluk", -6); return { m: "Gözetmen ikinizin de kâğıdını aldı. Dersten sıfır, dekanlıktan bir mektup geldi.", t: "kotu" }; } p.yak = kis(p.yak + 12); return `${p.ad} dersi geçti. Sana bir hafta kahve ısmarladı.`; } },
    { a: "Duymazdan gel", f: () => { const u = S.okul.un, p = u.ki.find((x) => x.i === S._unP) || u.ki[0]; p.yak = kis(p.yak - 6); return `${p.ad} çıkışta sana bakmadan yürüdü.`; } }] },
  { id: "un-grup", w: 3, k: (s) => unO(s), b: "Grup ödevi", m: "Dört kişilik ödev. Teslim yarın, belgede yalnız kapak sayfası var. Onu da sen yapmıştın.", s: [
    { a: "Sabaha kadar tek başına bitir", f: () => { S.okul.notu = kis(S.okul.notu + 5); st("saglik", -2); st("mutluluk", -2); return "Sabah altıda bitirdin. Kapakta dört isim, gözlerinin altında bir çift torba vardı."; } },
    { a: "Grubu kütüphaneye topla", f: () => { const u = S.okul.un; if (u.sos + rnd(-25, 25) >= 45) { S.okul.notu = kis(S.okul.notu + 3); u.ki.slice(0, 3).forEach((p) => { p.yak = kis(p.yak + 5); }); return "Hepsi geldi. Gece bire kadar yazdınız, ortaya güzel bir iş çıktı."; } return "Bir kişi geldi, o da şarj aleti istemeye."; } },
    { a: "Hocaya kimin çalışmadığını söyle", f: () => { const u = S.okul.un; S.okul.notu = kis(S.okul.notu + 4); u.sos = kis(u.sos - 8); u.hoca.il = kis(u.hoca.il + 3); return "Hoca notları ayrı ayrı verdi. Bölüm grubunda bir gün kimse yazmadı."; } }] },
  { id: "un-asistan", w: 4, k: (s) => unO(s) && s.okul.notu >= 74 && s.okul.sinif >= 2 && !s.okul.un.asis, b: "Hocadan teklif", m: () => { const h = S.okul.un.hoca; return `${h.ad} Hoca dersten sonra seni bekletti: "Araştırmada bana yardım eder misin? Az para, çok iş."`; }, s: [
    { a: "Kabul et", f: () => { const u = S.okul.un; u.asis = 1; u.hoca.il = kis(u.hoca.il + 22); para(fx(18000)); st("zeka", 2); return { m: "Bir yıl boyunca veri girdin, makale okudun. Makalenin son sayfasında, küçük harflerle senin de adın var.", t: "iyi" }; } },
    { a: "Vaktim yok", f: () => "Hoca başını salladı. Ertesi hafta teklifi ön sıradaki kıza götürdü." }] },
  { id: "un-zam", w: 2.5, k: (s) => unO(s, "ev"), b: "Ev sahibi aradı", m: "\"Evladım, piyasayı biliyorsun\" diye başladı. Kiraya yüzde yirmi beş zam istiyor.", s: [
    { a: "Pazarlık et", f: () => { const u = S.okul.un; if (sans(0.55)) { u.zam = (u.zam || 0) + 0.08; return "Çayını içe içe yüzde sekize indirdin. Evin boyasını da siz yapacaksınız."; } u.zam = (u.zam || 0) + 0.25; return "Ev sahibi kapıya bir kâğıt bıraktı. Rakam değişmemiş."; } },
    { a: "Kabul et", f: () => { const u = S.okul.un; u.zam = (u.zam || 0) + 0.25; return "Zammı üçe böldünüz. Akşam menüsü bir hafta makarnaydı."; } },
    { a: "Başka yere taşın", f: () => { const m = unTasin("yurt"); return `Eşyaları bir kamyonete sığdırdın. ${m}`; } }] },
  { id: "un-kedi", w: 1.5, k: (s) => unO(s, "ev") && canli("pet").length < 2, b: "Kapıda bir kedi", m: "Üç gündür apartman kapısında bir yavru kedi var. Ev arkadaşların onu içeri almış bile.", s: [
    { a: "Kalsın", f: () => { hayvanEkle("kedi", HAYVAN_TUR.kedi.irk[0][0], "Vize", 0, { yak: 70 }); st("mutluluk", 6); unOda(S.okul.un).forEach((p) => { p.yak = kis(p.yak + 6); }); return "Adını Vize koydunuz. İki kardeşi olursa Final ve Bütünleme olacak."; } },
    { a: "Yuva bulalım", f: () => { S.karma = (S.karma || 0) + 2; return "Kampüs grubuna yazdınız. Akşama on iki talip çıktı, en iyisini seçtiniz."; } }] },
  { id: "un-suphe", w: 2, k: (s) => unO(s) && s.okul.sinif === 2 && !s.okul.un.suphe, b: "Bu bölüm bana göre mi?", m: () => { S.okul.un.suphe = 1; return `Gece üç, tavana bakıyorsun. "Ben gerçekten ${bolumAd(S.okul.bolum).toLocaleLowerCase("tr")} mı istiyorum?"`; }, s: [
    { a: "Danışman hocanla konuş", f: () => { const h = S.okul.un.hoca; h.il = kis(h.il + 8); st("mutluluk", 3); return `${h.ad} Hoca güldü: "Bunu ikinci sınıfta sormayan öğrenciden korkarım." Rahatladın.`; } },
    { a: "Seçmeli derslerle başka alanlara bak", f: () => (st("zeka", 2), S.okul.notu = kis(S.okul.notu - 2), "Sinema dersi aldın. Bölümünü bırakmadın ama artık filmlere başka bakıyorsun.") },
    { a: "Uyu, sabah geçer", f: () => sans(0.6) ? "Sabah gerçekten geçti. Kahvaltıda simit de vardı." : (st("mutluluk", -4), "Sabah geçmedi. Ama en azından öğlen oldu.") }] },
  { id: "un-petek", w: 1.5, k: (s) => unO(s, "yurt", "ev"), f: () => { st("saglik", -1); const p = unArk(); p.yak = kis(p.yak + 4); return `Kaloriferler bir hafta yanmadı. ${p.ad} ile montla uyuyup tek ısıtıcıyı sırayla kullandınız.`; } },
  { id: "un-yoklama", w: 2, k: (s) => unO(s), b: "Yoklama kâğıdı", m: () => { const p = unArk(); S._unP = p.i; return `${p.ad} yataktan mesaj atmış: "Benim yerime de imza at, kurban olayım."`; }, s: [
    { a: "İmzasını at", f: () => { const u = S.okul.un, p = u.ki.find((x) => x.i === S._unP) || u.ki[0]; if (sans(0.2)) { u.hoca.il = kis(u.hoca.il - 10); return "Hoca sınıfı saydı. Kırk imza, yirmi altı kişi. O gün herkes için uzun bir gün oldu."; } p.yak = kis(p.yak + 7); return "İmzası seninkinden güzel oldu."; } },
    { a: "Gelsin kendi atsın", f: () => { const u = S.okul.un, p = u.ki.find((x) => x.i === S._unP) || u.ki[0]; p.yak = kis(p.yak - 3); return `${p.ad} pijamanın üstüne mont giyip yetişti. Terliklerini kimse sormadı.`; } }] },
);
for (const o of OLAYLAR) if (/^un-/.test(o.id) && o.s) for (const x of o.s) { const f = x.f; x.f = () => (uniOgr() && unHaz() ? f() : "Bu artık başka bir öğrencinin derdi."); }
