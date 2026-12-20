"use strict";
/* Mesleğe özgü olaylar (ikinci paket) ve sonucu sonraki yıllarda gelen kararlar. */

const yarimIs = (s, ...id) => !!(s.is && s.is.yarim && id.includes(s.is.id));
function terfiEt() { const m = S.is && meslekBul(S.is.id); if (m && S.is.sv < m.un.length - 1) { terfi(m); return true; } return false; }
function kovul(neden) { if (!S.is) return; kayit(`${neden} ${S.is.kurum} ile yollarınız ayrıldı.`, "kotu"); st("mutluluk", -10); isBirak(); }

/* sonucu sonra gelen kararlar: kayıtta yalnızca anahtar tutulur */
function ertele(tip, yilSonra, veri) { S.bekleyen = S.bekleyen || []; S.bekleyen.push({ tip, yas: S.yas + yilSonra, veri: veri || null }); }
const BEKLEYEN = {
  "malpraktis": () => { if (sans(0.6 + S.st.zeka / 500)) { st("mutluluk", 8); kayit("Hakkındaki tıbbi hata davası bilirkişi raporuyla düştü. Aylardır ilk kez rahat uyudun.", "iyi"); } else { const n = fx(rnd(4, 12) * 1e5); para(-n); st("mutluluk", -8); kayit(`Tıbbi hata davasını kaybettin; ${tl(n)} tazminat ödedin. Mesleki sigortan bir kısmını karşıladı.`, "kotu"); } },
  "sike": () => { if (sans(0.45)) { hapse(rnd(2, 4), "Şike ve teşvik primi"); kayit("Şike soruşturması patladı; telefon kayıtların ortaya çıktı.", "kotu"); if (S.is && S.is.id === "futbolcu") isBirak(); } else kayit("Şike soruşturmasında adın geçmedi. Ama o maçı hiç unutmadın.", "olay"); },
  "sahte-fatura": () => { if (sans(0.4)) { const n = fx(rnd(2, 6) * 1e5); para(-n); kayit(`Vergi müfettişleri sahte faturaları buldu. Sen de yargılandın; ${tl(n)} adli para cezası ödedin.`, "kotu"); if (S.is && S.is.id === "muhasebe") isBirak(); } else kayit("Şirketin vergi incelemesi sorunsuz geçti. Şimdilik.", "olay"); },
  "ceviri": () => { if (sans(0.5)) { const n = fx(rnd(2, 8) * 1e5); para(n); takipciEkle(3000); st("mutluluk", 10); kayit(`Kitabın on iki dile çevrildi; yurt dışı telifinden ${tl(n)} geldi.`, "iyi"); } else kayit("Çeviri baskısı az sattı ama raflarda adını görmek güzeldi.", "olay"); },
  "uzaktan": () => { if (S.is && S.is.id === "yazilimci" && S.is.uzaktan) { S.is.maas = Math.round(S.is.maas * 1.15); kayit("Yurt dışındaki şirket performansını beğendi; maaşına döviz bazında zam geldi.", "iyi"); } },
  "klinik": () => { if (sans(0.7)) { const n = fx(rnd(4, 10) * 1e5); para(n); kayit(`Muayenehanen oturdu; bu yıl ${tl(n)} kâr ettin.`, "iyi"); } else { st("mutluluk", -5); kayit("Muayenehanenin kirası ağır geldi; hasta sayısı bir türlü artmadı.", "kotu"); } },
};
function meslekYili() {
  if (!S.bekleyen || !S.bekleyen.length) return;
  const kalan = [];
  for (const b of S.bekleyen) { if (S.yas >= b.yas && BEKLEYEN[b.tip]) { try { BEKLEYEN[b.tip](b.veri); } catch (e) { /* yoksay */ } } else kalan.push(b); }
  S.bekleyen = kalan;
}

OLAYLAR.push(
  /* ---------- hizmet ---------- */
  { id: "m-garson-tepsi", w: 2, k: (s) => meslek(s, "garson"), f: () => { const n = fx(1500); para(-n); st("mutluluk", -2); return `Kalabalık bir akşamda tepsi elinden kaydı; kırılan bardakların ${tl(n)} parası maaşından kesildi.`; } },
  { id: "m-garson-unlu", w: 1.2, k: (s) => meslek(s, "garson", "otel"), b: "Ünlü müşteri", m: "Tanınmış bir oyuncu masana oturdu. Yanındakiler fotoğraf istemen için seni dürtüyor.", s: [
    { a: "Profesyonel kal", f: () => { const n = fx(5000); para(n); perf(3); return `İşini yaptın, fotoğraf istemedin. Çıkarken ${tl(n)} bahşiş bıraktı ve \"Teşekkürler\" dedi.`; } },
    { a: "Fotoğraf iste", f: () => { takipciEkle(400); perf(-3); return "Fotoğrafı çektin, paylaşımın beğeni yağmuruna tuttu; müdürün ise hiç memnun değildi."; } },
  ] },
  { id: "m-kurye-puan", w: 2, k: (s) => meslek(s, "kurye") || yarimIs(s, "y-kurye"), f: () => sans(0.5) ? (st("mutluluk", 3), "Bir müşteri uygulamada \"yağmurda bile güler yüzlü\" yazıp sana beş yıldız verdi.") : (st("mutluluk", -3), "Restoranın geç hazırladığı sipariş yüzünden bir yıldız aldın; prim puanın düştü.") },
  { id: "m-kurye-kopek", w: 1, k: (s) => meslek(s, "kurye") || yarimIs(s, "y-kurye"), f: () => { if (sans(0.3)) { st("saglik", -4); return "Bir site bahçesinde sahipsiz köpekler motorunu kovaladı; düşüp dizini sıyırdın."; } return "Her gün paket götürdüğün sitenin köpeği artık seni kuyruk sallayarak karşılıyor."; } },
  { id: "m-kasiyer-yasli", w: 1.6, k: (s) => meslek(s, "kasiyer") || yarimIs(s, "y-market"), b: "Eksik kalan para", m: "Yaşlı bir teyzenin parası ekmek, süt ve ilaçlarına yetmedi. Hangisini bırakacağını düşünüyor.", s: [
    { a: () => `Farkı (${tl(fx(250))}) sen öde`, f: () => { para(-fx(250)); S.karma += 4; st("mutluluk", 5); return "Farkı cebinden ödedin. Teyze ellerini tutup uzun uzun dua etti."; } },
    { a: "Yapacak bir şey yok", f: () => "Teyze ilacı bıraktı. Gün boyu aklından çıkmadı." },
  ] },
  { id: "m-kasa-acik", w: 1.2, k: (s) => meslek(s, "kasiyer"), f: () => { const n = fx(rnd(3, 9) * 100); para(-n); return `Gün sonunda kasa ${tl(n)} açık verdi; farkı sen kapattın.`; } },
  { id: "m-kuafor-gelin", w: 2, k: (s) => meslek(s, "kuafor"), b: "Gelin saçı", m: "Bir gelin, düğününden üç saat önce sosyal medyada gördüğü çok zor bir modeli istiyor.", s: [
    { a: "Dene", f: () => { if (sans(0.55 + hobiV("resim") / 400)) { const n = fx(6000); para(n); perf(6); takipciEkle(300); return { m: `Saç fotoğraftakinden bile güzel oldu; gelinin annesi ${tl(n)} bahşiş verdi, salonun sayfası paylaşımla doldu.`, t: "iyi" }; } perf(-5); st("mutluluk", -4); return { m: "Topuz son anda dağıldı; gelin gözyaşları içinde salondan çıktı.", t: "kotu" }; } },
    { a: "Daha sade bir model öner", f: () => { perf(2); return "Ona yüzüne daha çok yakışacak sade bir topuz önerdin; ikna oldu ve memnun kaldı."; } },
  ] },
  { id: "m-kuafor-boya", w: 1.2, k: (s) => meslek(s, "kuafor"), f: () => { if (sans(0.3)) { perf(-6); return "Kumral olması gereken saç turuncuya döndü; müşteriye ücretsiz düzeltme yaptın."; } perf(3); return "Düzenli müşterilerin sayısı artınca salon sahibi sana kendi koltuğunu verdi."; } },
  { id: "m-kuafor-salon", w: 1, k: (s) => meslek(s, "kuafor") && s.is.sv >= 1 && !s.bayrak.salon, b: "Kendi salonun", m: () => `Mahallede devren kiralık bir dükkân çıktı. Kendi salonunu açmak ${tl(fx(400000))} tutuyor.`, s: [
    { a: "Aç", f: () => { if (S.para < fx(400000)) return "Bunun için yeterli paran yok."; para(-fx(400000)); S.bayrak.salon = 1; S.is.kurum = "Kendi salonun"; S.is.maas = Math.round(S.is.maas * 1.6); st("mutluluk", 8); return { m: "Camına adını yazdırdığın salonun açıldı; ilk gün sürekli müşterilerin çiçek gönderdi.", t: "iyi" }; } },
    { a: "Şimdilik değil", f: () => "Patronunun yanında çalışmaya devam ettin." },
  ] },
  { id: "m-kuafor-sohbet", w: 1.5, k: (s) => meslek(s, "kuafor"), f: () => { st("mutluluk", 2); return sec(["Koltuğa oturan her müşteri sana dertlerini anlattı; mahallenin bütün haberleri artık sende.", "Bayram öncesi salon gece yarısına kadar doldu; ayakta duramayacak hâle geldin.", "Yıllardır gelen bir müşterin kızının düğün saçını da sana emanet etti."]); } },
  { id: "m-guvenlik-yangin", w: 1.2, k: (s) => meslek(s, "guvenlik"), f: () => { perf(8); S.karma += 2; return { m: "Binada çıkan küçük bir yangında alarmı ilk sen fark ettin; herkesi sakin şekilde tahliye ettin. Yönetim sana teşekkür belgesi verdi.", t: "iyi" }; } },
  { id: "m-guvenlik-kavga", w: 1.5, k: (s) => meslek(s, "guvenlik"), f: () => { if (sans(0.3)) { st("saglik", -rnd(4, 9)); return { m: "Girişte çıkan bir kavgayı ayırırken yumruk yedin; kaşına dikiş atıldı.", t: "kotu" }; } perf(3); return "Girişte başlayan bir tartışmayı büyümeden yatıştırdın."; } },
  { id: "m-taksi-sarhos", w: 1.5, k: (s) => meslek(s, "taksi"), f: () => sans(0.4) ? (para(-fx(1500)), st("mutluluk", -3), `Gece aldığın sarhoş bir yolcu arabayı kirletti; temizlik ${tl(fx(1500))} tuttu.`) : (st("mutluluk", 2), "Gece son yolcun yaşlı bir müzisyendi; yol boyunca gençlik hikâyelerini anlattı.") },
  { id: "m-taksi-uygulama", w: 1.2, k: (s) => meslek(s, "taksi"), f: () => { st("mutluluk", -2); return sec(["Yeni çağrı uygulamaları yüzünden durakta bekleme süren ikiye katlandı.", "Akaryakıta yine zam geldi; günlük kazancının üçte biri depoya gidiyor.", "Trafik sıkışınca bir yolcu yarı yolda inip yürümeyi tercih etti."]); } },
  { id: "m-taksi-dogum", w: 1, k: (s) => meslek(s, "taksi"), f: () => { S.karma += 4; st("mutluluk", 8); return "Sancısı başlayan bir yolcuyu gece yarısı hastaneye yetiştirdin. Aile bebeğin göbek adını senin adınla koydu."; } },
  { id: "m-taksi-turist", w: 1.5, k: (s) => meslek(s, "taksi"), b: "Turist yolcu", m: "Havalimanından binen bir turist şehri hiç bilmiyor ve taksimetreye bakmıyor.", s: [
    { a: "Kısa yoldan götür", f: () => { S.karma += 2; return "Turisti en kısa yoldan oteline bıraktın; bahşiş olarak yabancı para verdi."; } },
    { a: "Şehri bir tur dolaştır", f: () => { para(fx(1800)); S.karma -= 4; if (sans(0.25)) { para(-fx(9000)); return { m: "Turist şikâyet etti; kameralar güzergâhı gösterdi, ağır ceza yedin.", t: "kotu" }; } return "Yolu uzattın, taksimetre şişti. Turist hiçbir şey anlamadı."; } },
  ] },
  { id: "m-guvenlik-hirsiz", w: 2, k: (s) => meslek(s, "guvenlik"), b: "Mağaza hırsızı", m: "Kameralardan bir gencin montunun içine kulaklık sakladığını gördün. Çok genç, korkmuş görünüyor.", s: [
    { a: "Polisi çağır", f: () => { perf(4); return "Tutanak tutuldu, genç ailesine teslim edildi. Müdür seni tebrik etti."; } },
    { a: "Ürünü bıraktırıp uyar", f: () => { S.karma += 2; if (sans(0.2)) { perf(-6); return "Müdür olayı kameradan görünce kuralları çiğnediğin için sana tutanak tuttu."; } return "Genç ağlayarak kulaklığı geri koydu. Bir daha gelmedi."; } },
  ] },
  { id: "m-guvenlik-gece", w: 1.5, k: (s) => meslek(s, "guvenlik"), f: () => { st("saglik", -1); return sec(["Gece vardiyasında boş bir AVM'nin koridorlarında saatlerce yürüdün.", "Kulübede sabahladın; termostaki çay bile dondu.", "Gece yarısı çalan alarm bir kedi çıktı."]); } },
  { id: "m-cagri-hedef", w: 2, k: (s) => meslek(s, "cagri"), f: () => { if (sans(0.45)) { const n = fx(4000); para(n); return `Ayın satış hedefini tutturdun; ${tl(n)} prim aldın.`; } st("mutluluk", -3); return "Hedefin altında kaldın; takım liderin mola süreni kısalttı."; } },
  { id: "m-cagri-yasli", w: 1.2, k: (s) => meslek(s, "cagri"), f: () => { st("mutluluk", 3); S.karma += 1; return "Fatura sormak için arayan yalnız yaşayan bir dede, aslında biriyle konuşmak istiyordu. Kuralları biraz esnetip onu dinledin."; } },
  { id: "m-otel-sezon", w: 2, k: (s) => meslek(s, "otel"), f: () => { const n = fx(rnd(8, 20) * 1000); para(n); st("saglik", -1); return `Yaz sezonu boyunca izin yapmadan çalıştın; sezon sonu primi ve bahşişler ${tl(n)} tuttu.`; } },
  { id: "m-otel-sikayet", w: 1.5, k: (s) => meslek(s, "otel"), b: "Zorlu misafir", m: "Bir misafir, odasındaki manzaranın fotoğraftakinden kötü olduğunu söyleyip lobide bağırıyor.", s: [
    { a: "Odasını yükselt", f: () => { perf(4); return "Boş bir süiti ona verdin; ayrılırken internete beş yıldızlı yorum yazdı ve adını andı."; } },
    { a: "Kurallara göre davran", f: () => { perf(-1); return "Rezervasyon koşullarını kibarca anlattın. Misafir homurdanarak odasına çıktı."; } },
  ] },
  { id: "m-asci-yanik", w: 1.2, k: (s) => meslek(s, "asci"), f: () => { st("saglik", -3); return "Yoğun serviste kızgın yağ eline sıçradı; bir hafta sargıyla çalıştın."; } },
  { id: "m-asci-menu", w: 1.5, k: (s) => meslek(s, "asci"), f: () => { perf(6); st("mutluluk", 5); return "Anneannenden öğrendiğin bir yemek menüye girdi; en çok sipariş edilen tabak oldu."; } },
  { id: "m-yarim-kafe", w: 1.5, k: (s) => yarimIs(s, "y-kafe"), f: () => { st("mutluluk", 2); return sec(["Kahve köpüğüne ilk kez düzgün bir kalp çizdin.", "Sınav haftasında kafeye gelen öğrencilere bedava çay ısmarladın; patron görmedi.", "Sabah açılışı için 06.30'da kafedeydin."]); } },
  { id: "m-yarim-ders", w: 1.5, k: (s) => yarimIs(s, "y-ders"), f: () => { st("mutluluk", 4); return sec(["Ders verdiğin öğrenci matematikten ilk kez 90 aldı; ailesi sana tatlı gönderdi.", "Özel ders verdiğin çocuk LGS'de istediği liseyi kazandı."]); } },

  /* ---------- sanayi ---------- */
  { id: "m-yevmiye", w: 1.5, k: (s) => meslek(s, "insaat"), b: "Ödenmeyen yevmiye", m: "Taşeron iki aydır yevmiyeleri ödemiyor. İşçiler iş bırakmayı konuşuyor.", s: [
    { a: "İş bırakmaya katıl", f: () => { if (sans(0.65)) { const n = fx(30000); para(n); return { m: `Şantiye durunca firma birikmiş ${tl(n)} yevmiyeyi bir haftada ödedi.`, t: "iyi" }; } kovul("İş bıraktığın için kara listeye alındın."); return { m: "Taşeron eylemcileri işten çıkardı.", t: "kotu" }; } },
    { a: "Sesini çıkarma", f: () => { const n = fx(15000); para(n); return `Aylar sonra paranın ancak yarısını, ${tl(n)}, alabildin.`; } },
  ] },
  { id: "m-fabrika-oneri", w: 1.5, k: (s) => meslek(s, "fabrika"), f: () => { if (sans(0.5 + S.st.zeka / 400)) { const n = fx(12000); para(n); perf(8); return { m: `Hattaki fireyi azaltan önerin \"ayın önerisi\" seçildi; ${tl(n)} ödül aldın.`, t: "iyi" }; } return "Öneri kutusuna attığın fikirden bir daha haber çıkmadı."; } },
  { id: "m-fabrika-vardiya", w: 1.5, k: (s) => meslek(s, "fabrika"), f: () => { st("saglik", -2); st("mutluluk", -1); return sec(["Bir ay gece vardiyası yaptın; gündüz uyuyamadın.", "Hat üç gün arızalandı; sonra kaybı telafi etmek için cumartesileri de çalıştınız.", "Fabrikanın önündeki servis duraklarında yine bir saat bekledin."]); } },

  /* ---------- güvenlik ve kamu ---------- */
  { id: "m-polis-kayip", w: 1.5, k: (s) => meslek(s, "polis"), f: () => { perf(5); st("mutluluk", 8); S.karma += 3; return "Pazar yerinde kaybolan beş yaşındaki bir çocuğu iki saat içinde ailesine kavuşturdun. Annesi sana sarılıp ağladı."; } },
  { id: "m-polis-cevirme", w: 1.5, k: (s) => meslek(s, "polis"), b: "Yol kontrolü", m: "Durdurduğun alkollü bir sürücü ehliyetinin arasına para sıkıştırıp sana uzatıyor.", s: [
    { a: "Tutanak tut", f: () => { perf(4); S.karma += 3; return "Parayı tutanağa geçirdin; sürücüye rüşvet teklifinden de işlem yapıldı."; } },
    { a: "Parayı al", f: () => { para(fx(5000)); S.karma -= 8; if (sans(0.3)) { hapse(rnd(1, 3), "Rüşvet"); isBirak(); return { m: "Yaka kamerası her şeyi kaydetmişti; meslekten ihraç edildin ve tutuklandın.", t: "kotu" }; } return "Sürücüyü yolladın. O gece yaka kameranın kayıtlarını düşünmekten uyuyamadın."; } },
  ] },
  { id: "m-memur-vatandas", w: 1.5, k: (s) => meslek(s, "memur", "zabit"), f: () => { S.karma += 2; st("mutluluk", 2); return "Mesai bitmek üzereyken gelen yaşlı bir amcanın evrakını tamamlamak için yarım saat fazla kaldın."; } },
  { id: "m-memur-torpil", w: 1.5, k: (s) => meslek(s, "memur", "zabit"), b: "Torpil ricası", m: "Uzak bir akraban, dosyasını sıranın önüne almanı istiyor: \"Sen oradasın, bir el at.\"", s: [
    { a: "Kurallar herkese aynı", f: () => { S.karma += 2; return "Akrabana kibarca hayır dedin; bayramda biraz soğuk davrandı."; } },
    { a: "Dosyayı öne al", f: () => { S.karma -= 3; if (sans(0.2)) { perf(-15); return { m: "Sıradaki biri şikâyet etti; hakkında disiplin soruşturması açıldı.", t: "kotu" }; } return "Dosyayı öne aldın. Akrabalar arasında adın \"işini bilir\" diye anıldı."; } },
  ] },
  { id: "m-ogretmen-gezi", w: 1.5, k: (s) => meslek(s, "ogretmen"), f: () => { st("mutluluk", 4); st("saglik", -1); return "Kırk öğrenciyle müze gezisine gittin. Akşam herkes eksiksiz eve döndü; sen ise sesini kaybettin."; } },
  { id: "m-ogretmen-ozelders", w: 1.2, k: (s) => meslek(s, "ogretmen"), b: "Özel ders teklifi", m: "Varlıklı bir aile, kendi sınıfındaki çocuklarına gizlice ücretli özel ders vermeni istiyor.", s: [
    { a: "Kabul etme", f: () => { S.karma += 2; return "Kendi öğrencine ücretli ders vermenin doğru olmadığını söyledin; aileyi bir etüt merkezine yönlendirdin."; } },
    { a: "Kabul et", f: () => { para(fx(40000)); S.karma -= 3; if (sans(0.2)) { perf(-15); return { m: "Diğer veliler durumu öğrenip şikâyet etti; soruşturma geçirdin.", t: "kotu" }; } return "Hafta sonları ders verdin; ek gelir iyi geldi ama içinde bir huzursuzluk var."; } },
  ] },
  { id: "m-hakim-dosya", w: 1.5, k: (s) => meslek(s, "hakim", "zabit"), f: () => { st("mutluluk", -2); return sec(["Bu yıl önüne 1.200 dosya geldi; akşamları gerekçeli karar yazdın.", "Bir miras davasında kardeşler duruşma salonunda birbirine girdi.", "Yıllardır süren bir arazi davası nihayet karara bağlandı."]); } },

  /* ---------- sağlık ---------- */
  { id: "m-doktor-teshis", w: 1.5, k: (s) => meslek(s, "doktor"), f: () => { perf(8); st("mutluluk", 7); return "Üç hastanenin teşhis koyamadığı nadir bir hastalığı sen buldun; vakan tıp dergisinde yayımlandı."; } },
  { id: "m-doktor-dava", w: 1, k: (s) => meslek(s, "doktor", "dishekimi", "anestezi") && !(s.bekleyen || []).some((b) => b.tip === "malpraktis"), f: () => { st("mutluluk", -8); ertele("malpraktis", rnd(1, 2)); return { m: "Ameliyat sonrası komplikasyon yaşayan bir hastanın ailesi hakkında tıbbi hata davası açtı.", t: "kotu" }; } },
  { id: "m-doktor-ozel", w: 1.2, k: (s) => meslek(s, "doktor", "anestezi", "dishekimi") && s.is.kurum && !/özel|muayene/i.test(s.is.kurum), b: "Özel hastane teklifi", m: "Büyük bir özel hastane, maaşını neredeyse ikiye katlayan bir teklif yaptı. Karşılığında hasta sayısı hedefi var.", s: [
    { a: "Kabul et", f: () => { S.is.maas = Math.round(S.is.maas * 1.8); S.is.kurum = "Özel hastane"; st("mutluluk", 2); return { m: "Özel hastaneye geçtin. Maaşın arttı, nöbetlerin azaldı; ama hasta başına ayırdığın süre de kısaldı.", t: "iyi" }; } },
    { a: "Kamuda kal", f: () => { S.karma += 1; return "Teklifi geri çevirdin. Kalabalık polikliniğinde hastalarına bakmaya devam ediyorsun."; } },
  ] },
  { id: "m-hemsire-vardiya", w: 2, k: (s) => meslek(s, "hemsire"), f: () => { st("saglik", -2); perf(3); return sec(["Personel eksikliği yüzünden bir haftada üç gece nöbetine kaldın.", "Yoğun bakımda kırk saat ayakta kaldın; çıkışta otobüste uyuyakaldın.", "Taburcu olan bir hasta, kâğıda senin için teşekkür notu yazıp gitti."]); } },
  { id: "m-hemsire-yenidogan", w: 1, k: (s) => meslek(s, "hemsire", "doktor"), f: () => { st("mutluluk", 6); return "Haftalardır küvözde yatan erken doğmuş bir bebek nihayet anne kucağına verildi. Bütün servis alkışladı."; } },
  { id: "m-anestezi-ameliyat", w: 2, k: (s) => meslek(s, "anestezi"), f: () => { perf(4); st("saglik", -1); return sec(["On iki saat süren bir organ nakli ameliyatında baştan sona masanın başındaydın.", "Ameliyatta hastanın tansiyonu aniden düştü; soğukkanlı müdahalen hayatını kurtardı."]); } },
  { id: "m-dis-cocuk", w: 2, k: (s) => meslek(s, "dishekimi"), f: () => { st("mutluluk", 3); return "Dişçi korkusuyla ağlayan bir çocuğu masal anlatarak ikna ettin; giderken sana resim çizdi."; } },
  { id: "m-dis-klinik", w: 1, k: (s) => meslek(s, "dishekimi") && !(s.bayrak.klinik), b: "Kendi muayenehanen", m: () => `Kendi muayenehaneni açmak için ${tl(fx(1500000))} gerekiyor. Cihazlar, kira, sekreter…`, s: [
    { a: "Aç", f: () => { if (S.para < fx(1500000)) return "Bunun için yeterli paran yok."; para(-fx(1500000)); S.bayrak.klinik = 1; S.is.kurum = "Kendi muayenehanen"; S.is.maas = Math.round(S.is.maas * 1.3); ertele("klinik", 1); return "Kapıya adının yazılı olduğu tabelayı astın."; } },
    { a: "Hastanede kal", f: () => "Riski şimdilik almamaya karar verdin." },
  ] },
  { id: "m-eczaci-nobet", w: 1.5, k: (s) => meslek(s, "eczaci"), f: () => { st("saglik", -1); return sec(["Nöbetçi eczane gecesinde sabaha kadar ateşli çocuklarına ilaç almaya gelen anne babalara yetiştin.", "İlaç yokluğunda hastalar için başka şehirlerdeki meslektaşlarını tek tek aradın."]); } },

  /* ---------- hukuk, finans ---------- */
  { id: "m-avukat-probono", w: 1.2, k: (s) => meslek(s, "avukat"), b: "Ücretsiz dava", m: "Ev sahibi tarafından haksız yere evden çıkarılmak istenen yaşlı bir kadın, avukat tutacak parası olmadığını söylüyor.", s: [
    { a: "Davayı ücretsiz al", f: () => { S.karma += 5; st("mutluluk", 6); return { m: "Davayı kazandın; kadın evinde kaldı. Baro dergisi seninle röportaj yaptı.", t: "iyi" }; } },
    { a: "Adli yardım bürosuna yönlendir", f: () => "Kadını baronun adli yardım bürosuna yönlendirdin." },
  ] },
  { id: "m-muhasebe-fatura", w: 1.2, k: (s) => meslek(s, "muhasebe"), b: "Sahte fatura", m: "Patronun, vergiden düşmek için gerçekte olmayan alımlara fatura kesmeni istiyor.", s: [
    { a: "Reddet", f: () => { S.karma += 3; if (sans(0.35)) { kovul("Patronun sana artık güvenmediğini söyledi."); return { m: "Reddettiğin için işten çıkarıldın.", t: "kotu" }; } perf(-4); return "Kesin bir dille reddettin. Patron bir daha bu konuyu açmadı."; } },
    { a: "Faturaları kes", f: () => { para(fx(20000)); S.karma -= 5; ertele("sahte-fatura", rnd(1, 3)); return "Faturaları kestin; patron sana prim verdi."; } },
  ] },
  { id: "m-banka-satis", w: 1.5, k: (s) => meslek(s, "bankaci"), b: "Satış hedefi", m: "Müdürün bu ay herkese yatırım ürünü satma hedefi koydu. Emekli bir müşteri birikimini getirdi.", s: [
    { a: "Risksiz mevduat öner", f: () => { S.karma += 2; perf(-3); return "Müşteriye riskleri anlattın, vadeli mevduat önerdin. Hedefin biraz geride kaldı."; } },
    { a: "Riskli fonu sat", f: () => { perf(6); para(fx(8000)); S.karma -= 4; return "Fonu sattın, prim aldın. Altı ay sonra fon yüzde yirmi değer kaybetti; müşteri şubeye bir daha gelmedi."; } },
  ] },

  /* ---------- teknoloji, mühendislik ---------- */
  { id: "m-yazilim-uzaktan", w: 1.2, k: (s) => meslek(s, "yazilimci") && !s.is.uzaktan, b: "Yurt dışından uzaktan iş", m: "Berlin'deki bir şirket, Türkiye'den uzaktan çalışman için dövizle maaş teklif ediyor.", s: [
    { a: "Kabul et", f: () => { S.is.uzaktan = 1; S.is.kurum = "Yurt dışı şirket (uzaktan)"; S.is.maas = Math.round(S.is.maas * 1.9); ertele("uzaktan", 2); return { m: "Artık sabah toplantılarına İngilizce giriyorsun; maaşın neredeyse iki katına çıktı.", t: "iyi" }; } },
    { a: "Ekibimden ayrılmam", f: () => { perf(3); return "Teklifi geri çevirdin; yöneticin bunu öğrenince sana küçük bir zam yaptı."; } },
  ] },
  { id: "m-yazilim-acik", w: 1.2, k: (s) => meslek(s, "yazilimci"), b: "Güvenlik açığı", m: "Büyük bir e-ticaret sitesinde kullanıcı bilgilerini açığa çıkaran bir güvenlik açığı buldun.", s: [
    { a: "Şirkete bildir", f: () => { const n = fx(rnd(5, 15) * 10000); para(n); S.karma += 3; return { m: `Şirket açığı kapattı ve hata ödül programından ${tl(n)} gönderdi.`, t: "iyi" }; } },
    { a: "Boş ver, başıma iş açmasın", f: () => "Kimseye söylemedin. Birkaç ay sonra o sitenin veri sızıntısı haberlere düştü." },
  ] },
  { id: "m-muhendis-imza", w: 1.5, k: (s) => meslek(s, "muhendis", "mimar"), b: "Riskli imza", m: "Müteahhit, deprem yönetmeliğine uymayan bir kat ilavesi için projeye imza atmanı istiyor; karşılığında iyi para var.", s: [
    { a: "İmzalamam", f: () => { S.karma += 4; perf(-3); return "İmzayı reddettin. Müteahhit başka bir mühendis bulacağını söyleyip çıktı."; } },
    { a: "İmzala", f: () => { para(fx(250000)); S.karma -= 10; if (sans(0.25)) { hapse(rnd(2, 5), "Yapı denetimi ihlali"); isBirak(); return { m: "Bina denetimde mühürlendi; imzandan dolayı yargılandın.", t: "kotu" }; } return "İmzayı attın. Her deprem haberinde o binayı düşünüyorsun."; } },
  ] },
  { id: "m-muhendis-patent", w: 1, k: (s) => meslek(s, "muhendis", "yazilimci"), f: () => { if (sans(0.4 + S.st.zeka / 400)) { const n = fx(150000); para(n); perf(8); return { m: `Geliştirdiğin sistem için patent alındı; şirket sana ${tl(n)} buluş ödülü verdi.`, t: "iyi" }; } return "Patent başvurun, benzer bir buluş olduğu gerekçesiyle reddedildi."; } },

  /* ---------- akademi, medya ---------- */
  { id: "m-akad-konferans", w: 1.5, k: (s) => meslek(s, "akademisyen"), f: () => { const u = sec(RESMI_ULKELER); ulkeEkle(u); perf(4); return `${ek(u, "de")} düzenlenen uluslararası bir konferansta bildiri sundun; salonda sorular bitmek bilmedi.`; } },
  { id: "m-akad-proje", w: 1.5, k: (s) => meslek(s, "akademisyen"), f: () => { if (sans(0.4)) { perf(10); para(fx(80000)); return { m: "Ulusal araştırma fonuna yazdığın üç yıllık proje kabul edildi; laboratuvarına iki bursiyer aldın.", t: "iyi" }; } return "Proje başvurun bu dönem desteklenmedi; hakem yorumlarını okuyup yeniden yazmaya başladın."; } },
  { id: "m-akad-intihal", w: 1.2, k: (s) => meslek(s, "akademisyen", "ogretmen"), b: "Kopya ödev", m: "Bir öğrencinin bitirme ödevinin büyük kısmının internetten kopyalandığını fark ettin. Mezuniyetine bir ay var.", s: [
    { a: "Ödevi reddet", f: () => { S.karma += 1; return "Ödevi reddettin; öğrenci bir dönem uzattı. Yıllar sonra sana teşekkür e-postası yazdı."; } },
    { a: "Baştan yazması için süre ver", f: () => { S.karma += 2; return "Öğrenciye iki hafta süre verdin; ödevini sıfırdan yazıp getirdi."; } },
  ] },
  { id: "m-gazeteci-roportaj", w: 1.5, k: (s) => meslek(s, "gazeteci"), f: () => { perf(6); takipciEkle(1500); return sec(["Yıllardır kimseye konuşmayan efsane bir sanatçıyla röportaj yaptın; haberin en çok okunan oldu.", "Deprem bölgesinden yaptığın canlı yayınlar ülke gündemine oturdu."]); } },
  { id: "m-gazeteci-sansur", w: 1.2, k: (s) => meslek(s, "gazeteci"), b: "Haberin kaldırılması", m: "Genel yayın yönetmeni, büyük bir reklamvereni eleştiren haberini yayından kaldırmanı istiyor.", s: [
    { a: "Haberin arkasında dur", f: () => { S.karma += 3; if (sans(0.4)) { kovul("Yönetimle ters düştün."); return { m: "Haberi kaldırmadığın için işten çıkarıldın; meslektaşların seni destekleyen bir açıklama yaptı.", t: "kotu" }; } return "Haber yayında kaldı. Yönetmen bir süre seninle konuşmadı."; } },
    { a: "Kaldır", f: () => { S.karma -= 2; st("mutluluk", -4); return "Haberi kaldırdın. Kaynağın seni bir daha aramadı."; } },
  ] },
  { id: "m-psikolog-kriz", w: 1.2, k: (s) => meslek(s, "psikolog"), f: () => { S.karma += 3; st("mutluluk", -2); return "Gece yarısı kriz yaşayan bir danışanın aradı; saatlerce konuşup acil servise ulaşmasını sağladın. Sabah iyi olduğunu öğrendin."; } },
  { id: "m-imam-onarim", w: 1.2, k: (s) => meslek(s, "imam"), f: () => { st("mutluluk", 4); return "Cemaatin desteğiyle caminin akan çatısını onardınız; Ramazan'dan önce iş bitti."; } },
  { id: "m-imam-cenaze", w: 1, k: (s) => meslek(s, "imam"), f: () => { st("mutluluk", -2); return "Genç yaşta kaza geçiren birinin cenaze namazını kıldırdın; ailesini teselli etmek zor oldu."; } },

  /* ---------- spor, sanat ---------- */
  { id: "m-futbol-sike", w: 0.8, k: (s) => meslek(s, "futbolcu") && !(s.bekleyen || []).some((b) => b.tip === "sike"), b: "Şüpheli teklif", m: "Ligin son haftası. Biri, maçta \"fazla zorlamaman\" için yüklü bir para teklif ediyor.", s: [
    { a: "Kulübe bildir", f: () => { S.karma += 4; takipciEkle(5000); return { m: "Teklifi kulübe ve federasyona bildirdin; dürüstlüğün manşet oldu.", t: "iyi" }; } },
    { a: "Kabul et", f: () => { para(fx(1500000)); S.karma -= 10; ertele("sike", rnd(1, 3)); return "Para hesabına geçti. Maçı kaybettiniz."; } },
  ] },
  { id: "m-futbol-taraftar", w: 1.5, k: (s) => meslek(s, "futbolcu", "antrenor"), f: () => { st("mutluluk", -4); return sec(["Üst üste üç yenilgiden sonra taraftarlar antrenman tesisinin önünde protesto yaptı.", "Sosyal medyada hakkında ağır yorumlar yağdı; telefonu bir hafta kapattın."]); } },
  { id: "m-antrenor-kriz", w: 1.2, k: (s) => meslek(s, "antrenor"), f: () => { if (sans(0.35)) { kovul("Kötü gidiş sonrası yönetim seninle yollarını ayırdı."); return { m: "Takım küme düşme hattına gerileyince görevden alındın.", t: "kotu" }; } perf(5); return "Kötü başlayan sezonu toparladın; takım ligde kaldı."; } },
  { id: "m-oyuncu-odul", w: 1, k: (s) => meslek(s, "oyuncu") && s.is.sv >= 1, f: () => { if (sans(0.35)) { st("mutluluk", 12); takipciEkle(S.takipci * 0.1 + 5000); terfiEt(); return { m: "Bir film festivalinde \"En iyi oyuncu\" ödülünü aldın! Konuşmanda ilk öğretmenini andın.", t: "iyi" }; } return "Bir ödüle aday gösterildin ama kazanamadın. Kırmızı halıdaki fotoğrafların yine de her yerdeydi."; } },
  { id: "m-oyuncu-reklam", w: 1.5, k: (s) => meslek(s, "oyuncu", "futbolcu", "muzisyen") && s.is.sv >= 1, f: () => { const n = fx(rnd(3, 12) * 1e5); para(n); return `Bir reklam filminin yüzü oldun; ${tl(n)} kazandın. Reklam her maç arasında dönüyor.`; } },
  { id: "m-muzik-dugun", w: 1.5, k: (s) => meslek(s, "muzisyen"), f: () => { const n = fx(rnd(15, 40) * 1000); para(n); return `Hafta sonu üç düğünde çaldın; ${tl(n)} kazandın, sabaha karşı eve döndün.`; } },
  { id: "m-muzik-telif", w: 1, k: (s) => meslek(s, "muzisyen"), b: "Çalınan beste", m: "Ünlü bir şarkıcının yeni hiti, senin yıllar önce yaptığın bir besteye çok benziyor.", s: [
    { a: "Dava aç", f: () => { if (sans(0.5)) { const n = fx(rnd(5, 20) * 1e5); para(n); return { m: `Bilirkişi benzerliği doğruladı; ${tl(n)} telif tazminatı kazandın.`, t: "iyi" }; } para(-fx(60000)); return { m: "Dava reddedildi; avukatlık masrafları sana kaldı.", t: "kotu" }; } },
    { a: "Sosyal medyada anlat", f: () => { takipciEkle(8000); return "Paylaşımın viral oldu; insanlar senin orijinal kaydını dinlemeye başladı."; } },
  ] },
  { id: "m-ressam-sahte", w: 1, k: (s) => meslek(s, "ressam"), b: "Kopya teklifi", m: "Bir galerici, ünlü bir ressamın üslubunda tablolar yapıp imzasız vermeni istiyor. \"Gerisini ben hallederim.\"", s: [
    { a: "Reddet", f: () => { S.karma += 3; return "Kendi tablolarını yapmaya devam edeceğini söyledin."; } },
    { a: "Kabul et", f: () => { para(fx(300000)); S.karma -= 8; if (sans(0.3)) { hapse(rnd(1, 3), "Sahte eser"); return { m: "Tablolar bir müzayedede sahte çıktı; soruşturma sana uzandı.", t: "kotu" }; } return "Tabloları teslim ettin. Birini yıllar sonra bir müzayede kataloğunda gördün."; } },
  ] },
  { id: "m-ressam-muze", w: 1, k: (s) => meslek(s, "ressam") && s.is.sv >= 2, f: () => { st("mutluluk", 10); terfiEt(); return { m: "Bir çağdaş sanat müzesi tablonu kalıcı koleksiyonuna aldı.", t: "iyi" }; } },
  { id: "m-yazar-ceviri", w: 1, k: (s) => meslek(s, "yazar") && !(s.bekleyen || []).some((b) => b.tip === "ceviri"), f: () => { ertele("ceviri", rnd(1, 2)); st("mutluluk", 6); return "Uluslararası bir yayınevi romanının çeviri haklarını satın aldı."; } },
  { id: "m-yazar-tikanma", w: 1.2, k: (s) => meslek(s, "yazar"), f: () => { st("mutluluk", -5); return "Aylardır tek satır yazamadın. Yayınevi teslim tarihini soruyor."; } },
  { id: "m-icerik-marka", w: 2, k: (s) => meslek(s, "icerik"), b: "Marka iş birliği", m: "Bir kozmetik markası, test etmediğin bir ürünü \"hayatımı değiştirdi\" diye tanıtman için teklif yaptı.", s: [
    { a: "Önce deneyeyim", f: () => { const n = fx(Math.max(20000, S.takipci * 2)); para(n); takipciEkle(S.takipci * 0.03); return `Ürünü bir ay kullandın, dürüst bir inceleme yaptın. ${tl(n)} kazandın; takipçilerin sana daha çok güvenmeye başladı.`; } },
    { a: "Hemen paylaş", f: () => { const n = fx(Math.max(40000, S.takipci * 4)); para(n); if (sans(0.35)) { takipciEkle(-S.takipci * 0.15); return { m: "Ürünün yan etkileri ortaya çıkınca yorumlar seni topa tuttu; binlerce takipçi kaybettin.", t: "kotu" }; } return `Paylaşımı yaptın, ${tl(n)} hesabına geçti.`; } },
  ] },
  { id: "m-icerik-tukenme", w: 1.5, k: (s) => meslek(s, "icerik"), f: () => { st("mutluluk", -4); st("saglik", -1); return sec(["Algoritma değişince izlenmelerin yarıya düştü; her gün üç video çekmeye başladın.", "Kameraya gülümserken içinde tükenmiş hissettin; bir hafta ara verdin."]); } },
  { id: "m-icerik-hayran", w: 1.2, k: (s) => meslek(s, "icerik") && s.takipci >= 5e4, f: () => { st("mutluluk", 5); return "Bir AVM'de seni tanıyan gençler fotoğraf için sıraya girdi."; } },
);

/* meslek olayları sıradan olaylardan biraz daha sık çıksın */
for (const o of OLAYLAR) if (/^m-/.test(o.id) && !o.artti) { o.w *= 2.2; o.artti = 1; }
