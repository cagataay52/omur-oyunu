"use strict";
/* Gerçekçilik: olaylar kişinin statüsüne (makam, servet, şöhret) ve mesleğine uyar. */

let statuOnbellek = null;
function statu(s) {
  const anahtar = [s.yas, s.para, s.siyaset ? s.siyaset.m : -1, s.takipci, s.bayrak.makam, s.is && s.is.id, s.is && s.is.sv].join("|");
  if (statuOnbellek && statuOnbellek.s === s && statuOnbellek.a === anahtar) return statuOnbellek.d;
  const d = statuHesap(s);
  statuOnbellek = { s, a: anahtar, d };
  return d;
}
function statuHesap(s) {
  const m = s.siyaset ? s.siyaset.m : 0;
  const servet = (typeof netServet === "function" ? netServet() : s.para) / (s.fiyat || 1);
  const devlet = m >= 5 || (s.bayrak.makam || 0) >= 7; // bakan, başbakan, cumhurbaşkanı ya da eskileri
  const zengin = servet >= 3e7;
  const unlu = s.takipci >= 1e6 || (s.is && ["futbolcu", "oyuncu"].includes(s.is.id) && s.is.sv >= 2);
  return { m, devlet, zengin, unlu, seckin: devlet || zengin || unlu || m >= 4 };
}
/* sıradan hayata özgü olaylar: kimde görünmez */
const OLAY_ENGEL = {
  seckin: ["para-bul", "sansli-para", "hediye-piyango", "kumar-teklif", "akraba-borc", "yarisma", "gurbet", "ev-arkadasi", "komsu-gurultu", "yaz-isi", "kpss-kurs", "kira-artisi", "kahve-tavla", "viral", "dolandirici", "banka-arama", "dis-perisi"],
  devlet: ["komsu", "derbi", "dovme", "trafik-cezasi", "araba-ariza", "trafik", "hirsiz", "konser", "fal", "secim", "kripto", "borsa-tuyo", "gonullu", "is-arkadasi", "patron-mesai", "mobbing", "kuculme", "rakip-teklif", "is-gezisi", "isten-ikramiye", "kefil", "sponsor", "rusvet", "ehliyetsiz", "emekli-kahve"],
  zengin: ["emekli-ikramiye"],
};
function olayUygunsuz(o, s) {
  const d = statu(s);
  if (d.seckin && OLAY_ENGEL.seckin.includes(o.id)) return true;
  if (d.devlet && OLAY_ENGEL.devlet.includes(o.id)) return true;
  if (d.zengin && OLAY_ENGEL.zengin.includes(o.id)) return true;
  return false;
}

const meslek = (s, ...id) => !!(s.is && !s.is.yarim && id.includes(s.is.id) && !(s.siyaset && s.siyaset.m >= 5));
const perf = (d) => { if (S.is) S.is.perf = kis(S.is.perf + d); };
const unvan = () => (S.is ? S.is.unvan.toLocaleLowerCase("tr") : "");

OLAYLAR.push(
  /* ---------- sağlık çalışanları ---------- */
  { id: "m-nobet", w: 3, k: (s) => meslek(s, "doktor", "hemsire", "anestezi"), f: () => { st("saglik", -2); perf(4); return sec(["36 saatlik nöbetin sonunda sabaha karşı trafik kazasından gelen üç hastayı stabil ettin.", "Acil serviste gece boyunca tek bir sandalyeye oturamadın.", "Nöbet devrinde kahveni içemeden yeni bir vaka geldi."]); } },
  { id: "m-ucak-doktor", w: 1.2, k: (s) => meslek(s, "doktor", "hemsire") && s.ulkeler.length > 0, b: "Aramızda doktor var mı?", m: "Uçak kalktıktan yarım saat sonra anons yapıldı: arka sıralarda bir yolcu fenalaşmış.", s: [
    { a: "Ayağa kalk", f: () => { st("mutluluk", 8); S.karma += 4; perf(3); return { m: "Yolcuya ilk müdahaleyi yaptın; uçak indiğinde kaptan seni anonsla teşekkür ederek uğurladı.", t: "iyi" }; } },
    { a: "Başkası kalksın", f: () => { S.karma -= 3; return "Başını cama çevirdin; içinde bir burukluk kaldı."; } },
  ] },
  { id: "m-hasta-yakini", w: 2, k: (s) => meslek(s, "doktor", "hemsire", "dishekimi", "anestezi"), b: "Öfkeli hasta yakını", m: "Saatlerdir bekleyen bir hasta yakını sana bağırmaya başladı; koridordaki herkes size bakıyor.", s: [
    { a: "Sakinleştirmeye çalış", f: () => { st("mutluluk", -2); S.karma += 2; return "Sesini yükseltmeden durumu anlattın; adam sonunda özür diledi."; } },
    { a: "Güvenliği çağır", f: () => { st("mutluluk", -3); return "Güvenlik adamı dışarı çıkardı. Gün boyu ellerin titredi."; } },
  ] },
  { id: "m-eczane", w: 2, k: (s) => meslek(s, "eczaci"), b: "Reçetesiz antibiyotik", m: "Tanıdık bir müşteri reçetesiz antibiyotik istiyor: \"Hep bunu kullanıyorum, ver gitsin.\"", s: [
    { a: "Vermem", f: () => { S.karma += 2; return "Kuralı anlattın, aile hekimine yönlendirdin. Müşteri söylenerek çıktı."; } },
    { a: "Ver gitsin", f: () => { para(fx(400)); S.karma -= 2; if (sans(0.15)) { para(-fx(60000)); return { m: "Denetimde yakalandın; eczaneye ağır bir para cezası kesildi.", t: "kotu" }; } return "Kutuyu poşete koydun. İçin rahat değil."; } },
  ] },
  /* ---------- eğitim ---------- */
  { id: "m-ogretmen-mektup", w: 1.5, k: (s) => meslek(s, "ogretmen", "akademisyen", "antrenor") && s.calismaYil >= 8, f: () => { st("mutluluk", 7); return sec(["Yıllar önceki bir öğrencin doktor olmuş; sana teşekkür mektubu yazdı.", "Eski bir öğrencin düğününe davet edip seni baş köşeye oturttu."]); } },
  { id: "m-ogretmenler-gunu", w: 1.5, k: (s) => meslek(s, "ogretmen"), f: () => { st("mutluluk", 4); return "24 Kasım'da masan çiçeklerle doldu; bir öğrenci kendi çizdiği resmi getirdi."; } },
  { id: "m-veli", w: 2, k: (s) => meslek(s, "ogretmen"), b: "Not itirazı", m: "Bir veli, çocuğunun notunu yükseltmen için okul müdürüyle birlikte kapına dayandı.", s: [
    { a: "Notun arkasında dur", f: () => { S.karma += 2; perf(-2); return "Sınav kâğıdını gösterip notu değiştirmedin. Müdür biraz bozuldu ama sana hak verdi."; } },
    { a: "Bir puan ver gitsin", f: () => { S.karma -= 2; perf(1); return "Notu bir puan yükselttin; veli teşekkür edip gitti."; } },
  ] },
  { id: "m-makale", w: 2, k: (s) => meslek(s, "akademisyen"), f: () => { if (sans(0.5)) { perf(6); st("mutluluk", 5); return "Makalen saygın bir uluslararası dergide kabul edildi."; } st("mutluluk", -3); return "Hakem raporu geldi: \"Büyük revizyon.\" Üç ay daha uğraşacaksın."; } },
  /* ---------- güvenlik ve hukuk ---------- */
  { id: "m-devriye", w: 2.5, k: (s) => meslek(s, "polis"), b: "Silahlı soygun ihbarı", m: "Devriyedeyken telsizden yakındaki bir kuyumcuda silahlı soygun olduğu bildirildi.", s: [
    { a: "Hemen müdahale et", f: () => { if (sans(0.75)) { perf(10); st("mutluluk", 6); return { m: "Şüpheliyi kaçamadan yakaladın; emniyet müdürü seni takdir etti.", t: "iyi" }; } st("saglik", -rnd(10, 25)); return { m: "Arbedede yaralandın; birkaç hafta raporlu kaldın.", t: "kotu" }; } },
    { a: "Destek ekibi bekle", f: () => { perf(1); return "Ekipler gelince birlikte girdiniz; şüpheli arka kapıdan kaçmıştı."; } },
  ] },
  { id: "m-hakim-baski", w: 1.5, k: (s) => meslek(s, "hakim"), b: "Hassas dava", m: "Önündeki davada kamuoyu baskısı büyük; bir tanıdık da \"Dikkatli ol\" diye aradı.", s: [
    { a: "Vicdanına göre karar ver", f: () => { S.karma += 4; st("mutluluk", 3); if (sans(0.2)) { perf(-6); return "Kararın tartışıldı; tayinin uzak bir ilçeye çıkabilir diye fısıldanıyor."; } return { m: "Gerekçeli kararın hukuk çevrelerinde örnek gösterildi.", t: "iyi" }; } },
    { a: "Rüzgâra göre karar ver", f: () => { S.karma -= 5; perf(3); return "Beklenen kararı verdin. O gece uykun kaçtı."; } },
  ] },
  { id: "m-avukat-dava", w: 2, k: (s) => meslek(s, "avukat"), b: "Ses getiren dava", m: "Kamuoyunun nefret ettiği bir sanığın ailesi, yüksek bir ücretle savunmayı üstlenmeni istiyor.", s: [
    { a: "Kabul et: herkesin savunma hakkı var", f: () => { para(fx(400000)); takipciEkle(500); st("mutluluk", -2); return "Davayı aldın; adın günlerce manşetlerde geçti, bazıları sana kızgın."; } },
    { a: "Reddet", f: () => "Teklifi geri çevirdin; büroya daha sessiz davalar gelmeye devam etti." },
  ] },
  { id: "m-avukat-kazanc", w: 2, k: (s) => meslek(s, "avukat"), f: () => { const n = fx(rnd(80, 300) * 1000); para(n); perf(4); return `Yıllardır süren bir tazminat davasını kazandın; ${tl(n)} vekâlet ücreti aldın.`; } },
  { id: "m-zabit", w: 1.5, k: (s) => meslek(s, "zabit", "memur"), f: () => { st("mutluluk", -1); return sec(["UYAP yine çöktü; duruşmalar iki saat gecikti.", "Masanda tavana kadar dosya birikti; ek mesaiye kaldın.", "Yeni gelen yönetmelikle bütün formlar değişti."]); } },
  /* ---------- teknoloji ve mühendislik ---------- */
  { id: "m-sunucu", w: 2.5, k: (s) => meslek(s, "yazilimci"), f: () => { st("saglik", -1); perf(3); return sec(["Gece üçte canlı sistem çöktü; sabaha kadar hata ayıkladın.", "Cuma akşamı yaptığın güncelleme bütün hafta sonunu yedi.", "Yazdığın özellik ilk günde yüz bin kullanıcıya ulaştı."]); } },
  { id: "m-girisim", w: 1.2, k: (s) => meslek(s, "yazilimci", "muhendis") && s.yas <= 45 && !s.girisim, b: "Girişim teklifi", m: "Eski bir arkadaşın kurduğu girişime kurucu ortak olmanı istiyor: maaşın yarıya düşecek ama şirketin yüzde onu senin olacak.", s: [
    { a: "Riske gir", f: () => { S.girisim = { yil: S.yas + rnd(2, 4) }; isBirak(); st("mutluluk", 4); return "İşinden ayrılıp girişime katıldın. Küçük bir ofiste geceleri kod yazıyorsunuz."; } },
    { a: "Güvenli işimde kalayım", f: () => "Teklifi geri çevirdin; maaş her ay yatmaya devam ediyor." },
  ] },
  { id: "m-santiye", w: 2, k: (s) => meslek(s, "muhendis", "mimar", "insaat"), f: () => { if (sans(0.2)) { st("saglik", -rnd(5, 12)); return "Şantiyede iskele çöktü; hafif yaralandın, işçiler de korktu."; } perf(3); return meslek(S, "insaat") ? sec(["Beton dökümü için sabahın beşinde şantiyedeydin.", "Kırk derece sıcakta on iki saat iskelede çalıştın.", "Bitirdiğiniz binaya ilk aile taşınırken uzaktan izledin."]) : sec(["Projen zamanında teslim edildi; anahtar teslim töreninde kurdele kesildi.", "Beton dökümü için sabahın beşinde şantiyedeydin.", "Ruhsat için belediyede üç kat arasında mekik dokudun."]); } },
  { id: "m-mimari-yarisma", w: 1.2, k: (s) => meslek(s, "mimar"), b: "Proje yarışması", m: "Yeni bir kültür merkezi için ulusal mimari proje yarışması açıldı.", s: [
    { a: "Katıl", f: () => { if (sans(0.15 + S.st.zeka / 400)) { para(fx(600000)); perf(10); st("mutluluk", 10); return { m: "Projen birinci seçildi! Maketin şimdi belediye binasının girişinde.", t: "iyi" }; } st("mutluluk", -2); return "Mansiyon bile alamadın; ama portfolyon güçlendi."; } },
    { a: "Bu sefer pas", f: () => "Yarışmaya girmedin; elindeki işlere odaklandın." },
  ] },
  /* ---------- finans ---------- */
  { id: "m-banka-supheli", w: 1.5, k: (s) => meslek(s, "bankaci", "muhasebe"), b: "Şüpheli işlem", m: "Bir müşterinin hesabından sürekli küçük parçalar hâlinde yurt dışına para çıkıyor.", s: [
    { a: "Uyum birimine bildir", f: () => { perf(5); S.karma += 2; return "Bildirimin bir kara para soruşturmasını başlattı; müdürün seni tebrik etti."; } },
    { a: "Görmezden gel", f: () => { if (sans(0.25)) { perf(-25); st("mutluluk", -8); return { m: "Denetimde işlem ortaya çıktı; disiplin soruşturması açıldı.", t: "kotu" }; } return "Kimse bir şey sormadı. Şimdilik."; } },
  ] },
  { id: "m-ay-sonu", w: 2, k: (s) => meslek(s, "muhasebe", "bankaci"), f: () => { st("mutluluk", -2); return sec(["Beyanname haftasında ofisten gece yarısı çıktın.", "Ay sonu kapanışında iki kuruşluk fark için bütün kayıtları baştan taradın."]); } },
  /* ---------- hizmet işleri ---------- */
  { id: "m-bahsis", w: 2.5, k: (s) => meslek(s, "garson", "kuafor", "otel", "taksi"), f: () => { const n = fx(rnd(2, 8) * 1000); para(n); st("mutluluk", 2); return sec([`Bir masa hesabın üstüne ${tl(n)} bahşiş bıraktı.`, `Düğün hazırlığındaki bir müşteri memnun kalıp ${tl(n)} bahşiş verdi.`, `Bayram haftasında bahşişler ${tl(n)} tuttu.`]); } },
  { id: "m-kaba-musteri", w: 2, k: (s) => meslek(s, "garson", "kasiyer", "cagri", "otel", "kurye"), b: "Kaba müşteri", m: "Bir müşteri, senin suçun olmayan bir gecikme için herkesin önünde sana bağırıyor.", s: [
    { a: "Sabırla özür dile", f: () => { st("mutluluk", -3); perf(2); return "Dişini sıktın, özür diledin. Mola odasında beş dakika nefes aldın."; } },
    { a: "Sen de sesini yükselt", f: () => { st("mutluluk", 1); perf(-8); return sans(0.3) ? { m: "Müşteri şikâyet etti; müdürün seni uyardı.", t: "kotu" } : "Sonunda müşteri sustu. Arkadaşların seni alkışladı."; } },
  ] },
  { id: "m-taksi-canta", w: 1.5, k: (s) => meslek(s, "taksi"), b: "Unutulan çanta", m: "Son yolcun arka koltukta bir çanta unutmuş. İçinde bir dizüstü bilgisayar ve tomar tomar döviz var.", s: [
    { a: "Sahibine ulaştır", f: () => { const n = fx(10000); para(n); S.karma += 4; st("mutluluk", 5); return { m: `Çantayı karakola teslim ettin; sahibi seni bulup ${tl(n)} teşekkür parası verdi. Yerel haberlere çıktın.`, t: "iyi" }; } },
    { a: "Kimse bilmez", f: () => { para(fx(60000)); S.karma -= 8; if (sans(0.35)) { hapse(1, "Buluntu mala el koyma"); return { m: "Kameralardan plakan tespit edildi; gözaltına alındın.", t: "kotu" }; } return "Çantayı sakladın. Her çalan telefonda yüreğin hopluyor."; } },
  ] },
  { id: "m-kurye-yagmur", w: 2, k: (s) => meslek(s, "kurye"), f: () => { st("saglik", -1); if (sans(0.12)) { st("saglik", -rnd(6, 14)); return "Islak yolda motorun kaydı; kolun alçıya alındı."; } return sec(["Sağanak yağmurda kırk paket dağıttın; montun hâlâ kurumadı.", "Yemek siparişini dokuzuncu kata merdivenle çıkardın; asansör bozuktu."]); } },
  { id: "m-sahte-para", w: 1.2, k: (s) => meslek(s, "kasiyer"), f: () => { const n = fx(1000); para(-n); return `Kasadan sahte bir banknot çıktı; ${tl(n)} maaşından kesildi.`; } },
  { id: "m-is-kazasi", w: 1.5, k: (s) => meslek(s, "insaat", "fabrika"), f: () => { if (sans(0.35)) { st("saglik", -rnd(5, 15)); return { m: "Vardiyada bir iş kazası geçirdin; birkaç hafta raporlu kaldın.", t: "kotu" }; } return sec(["İş güvenliği eğitiminde baretsiz çekilmiş eski fotoğrafına güldünüz.", "Fazla mesaiyle bu ay maaşın biraz kabardı."]); } },
  { id: "m-grev", w: 1.2, k: (s) => meslek(s, "fabrika", "insaat"), b: "Grev kararı", m: "Sendika, toplu sözleşme görüşmeleri tıkanınca grev kararı aldı.", s: [
    { a: "Greve katıl", f: () => { para(-fx(20000)); if (sans(0.6)) { S.is.maas = Math.round(S.is.maas * 1.12); return { m: "Üç hafta süren grev sonunda yüzde on iki zam alındı.", t: "iyi" }; } return "Grev sonuçsuz kaldı; o haftaların maaşı da kesildi."; } },
    { a: "Çalışmaya devam et", f: () => { perf(4); st("mutluluk", -3); return "Kapıdaki arkadaşlarının bakışlarına rağmen içeri girdin."; } },
  ] },
  { id: "m-asci-elestirmen", w: 1.2, k: (s) => meslek(s, "asci"), b: "Yemek eleştirmeni", m: "Ünlü bir yemek eleştirmeninin restorana geldiği fısıldanıyor. Menüde ne yapacaksın?", s: [
    { a: "İmza yemeğini yap", f: () => { if (sans(0.55 + hobiV("yemek") / 300)) { perf(10); st("mutluluk", 8); return { m: "Eleştirmen yazısında tabağını \"yılın lezzeti\" diye övdü; masalar haftalarca dolu.", t: "iyi" }; } perf(-4); return "Yazı ılık çıktı: \"Fena değil ama unutulur.\""; } },
    { a: "Klasiklerden şaşma", f: () => { perf(2); return "Sağlam bir menü çıkardın; yazı kısa ve olumluydu."; } },
  ] },
  /* ---------- medya, sanat, spor ---------- */
  { id: "m-gazeteci-belge", w: 1.5, k: (s) => meslek(s, "gazeteci"), b: "Sızdırılan belge", m: "Bir kaynak sana büyük bir kamu ihalesine ait yolsuzluk belgeleri getirdi.", s: [
    { a: "Haberi yayımla", f: () => { perf(12); takipciEkle(2000 + S.takipci * 0.1); if (sans(0.35)) { para(-fx(150000)); return { m: "Haberin gündemi sarstı; ama hakkında tazminat davası açıldı.", t: "kotu" }; } return { m: "Haberin gündemi sarstı; bir bakan yardımcısı görevden alındı.", t: "iyi" }; } },
    { a: "Belgeleri doğrulamadan yayımlama", f: () => { perf(-2); return "Belgeleri doğrulayamadın; haberi beklemeye aldın."; } },
  ] },
  { id: "m-futbol-transfer", w: 1.5, k: (s) => meslek(s, "futbolcu") && s.yas <= 32, b: "Transfer teklifi", m: "Rakip büyük bir kulüp, menajerin aracılığıyla sana iki katı maaş teklif ediyor.", s: [
    { a: "İmzala", f: () => { S.is.maas = Math.round(S.is.maas * 1.8); S.is.kurum = sec((meslekBul("futbolcu").kurum || ["Yeni kulüp"]).filter((k) => k !== S.is.kurum)) || S.is.kurum; takipciEkle(S.takipci * 0.2 + 5000); return { m: `${S.is.kurum} ile sözleşme imzaladın; eski taraftarların formanı yaktı.`, t: "iyi" }; } },
    { a: "Kulübüme sadığım", f: () => { takipciEkle(S.takipci * 0.05 + 1000); st("mutluluk", 4); return "Teklifi reddettin; tribünler adını haftalarca tezahürat yaptı."; } },
  ] },
  { id: "m-futbol-sakat", w: 1.5, k: (s) => meslek(s, "futbolcu", "antrenor"), f: () => { if (meslek(S, "futbolcu") && sans(0.4)) { st("saglik", -rnd(8, 16)); perf(-10); return { m: "Ön çapraz bağın koptu; sezonu kapattın.", t: "kotu" }; } perf(6); return meslek(S, "futbolcu") ? sec(["Derbinin son dakikasında attığın golle stat yıkıldı.", "Takımın ligi ilk dörtte bitirdi; prim yağdı."]) : sec(["Çalıştırdığın takım ligi ilk dörtte bitirdi; yönetim sözleşmeni uzattı.", "Altyapından yetiştirdiğin bir oyuncu milli takıma çağrıldı."]); } },
  { id: "m-dizi", w: 1.5, k: (s) => meslek(s, "oyuncu"), b: "Dizi teklifi", m: "Prime time'da yayınlanacak yeni bir dizide başrol teklif edildi; çekimler haftada altı gün.", s: [
    { a: "Kabul et", f: () => { para(fx(900000)); takipciEkle(S.takipci * 0.3 + 20000); st("saglik", -3); return { m: "Dizi reytinglerde zirveye oturdu; adın her yerde.", t: "iyi" }; } },
    { a: "Tiyatroda kalayım", f: () => { st("mutluluk", 4); return "Sahneden vazgeçmedin; oyunun kapalı gişe oynuyor."; } },
  ] },
  { id: "m-turne", w: 1.5, k: (s) => meslek(s, "muzisyen", "yazar", "ressam"), f: () => { const n = fx(rnd(50, 200) * 1000); para(n); st("mutluluk", 4); return { muzisyen: `Anadolu turnesinden ${tl(n)} kazançla döndün; İzmir konserinde salon tıklım tıklımdı.`, yazar: `İmza gününde kuyruk kapıya kadar uzandı; yeni baskıdan ${tl(n)} telif aldın.`, ressam: `Sergindeki tablolardan biri ${tl(n)} karşılığında bir koleksiyonere satıldı.` }[S.is.id]; } },
  { id: "m-imam", w: 1.5, k: (s) => meslek(s, "imam"), f: () => { st("mutluluk", 2); return sec(["Bayram namazında cami avluya taştı.", "Mahallenin yaşlılarından birinin cenaze namazını kıldırdın; aile sana teşekkür etti.", "Cami derneğiyle birlikte ihtiyaç sahiplerine erzak dağıttın."]); } },
  { id: "m-psikolog", w: 1.5, k: (s) => meslek(s, "psikolog"), f: () => { st("mutluluk", sans(0.5) ? 3 : -3); return sec(["Aylardır görüştüğün bir danışanın ilk kez gülerek seansa geldi.", "Ağır bir seanstan sonra kendi süpervizörüne gitmen gerekti."]); } },
  { id: "m-memur-tayin", w: 1.2, k: (s) => meslek(s, "memur", "ogretmen", "polis", "hakim", "imam") && !s.gurbet, b: "Tayin", m: () => `${(S.bu.tayin = sec(SEHIRLER.filter((c) => c.ad !== S.sehir))).ad} için tayin listesinde adın çıktı.`, s: [
    { a: "Git", f: () => { const c = S.bu.tayin || sec(SEHIRLER); S.sehir = c.ad; S.evde = false; perf(4); st("mutluluk", -2); return `Eşyalarını toplayıp ${ek(c.ad, "e")} taşındın. Yeni bir şehir, yeni bir başlangıç.`; } },
    { a: "Mazeret dilekçesi ver", f: () => { if (sans(0.6)) return "Mazeretin kabul edildi; yerinde kaldın."; perf(-6); return "Mazeretin reddedildi; sicil notun düştü."; } },
  ] },

  /* ---------- statüye özgü ---------- */
  { id: "s-koruma", w: 1.5, k: (s) => statu(s).devlet && s.siyaset && s.siyaset.m >= 5, f: () => { st("mutluluk", -1); return sec(["Korumaların olmadan pazara bile çıkamıyorsun; bir simit almak bile protokol işi.", "Makam aracının arka koltuğunda dosya okurken şehir camın arkasından akıp gitti.", "Gündemin dakikası dakikasına planlanmış; ailene ancak pazar akşamı vakit kalıyor."]); } },
  { id: "s-yasa", w: 2, k: (s) => s.siyaset && s.siyaset.m === 8, b: "Tartışmalı yasa", m: "Meclisten tartışmalı bir yasa geçti; onaylamak ya da meclise geri göndermek senin elinde.", s: [
    { a: "Onayla", f: () => { popEkle(sans(0.5) ? 3 : -5); return "Yasayı onaylayıp Resmî Gazete'de yayımlattın."; } },
    { a: "Meclise geri gönder", f: () => { popEkle(sans(0.5) ? 5 : -3); S.karma += 1; return "Yasayı bir kez daha görüşülmek üzere meclise iade ettin."; } },
  ] },
  { id: "s-zirve-krizi", w: 1.5, k: (s) => s.siyaset && s.siyaset.m >= 7, b: "Diplomatik kriz", m: "Komşu bir ülkenin dışişleri bakanı, sınırdaki bir olay için ülkeni suçlayan sert bir açıklama yaptı.", s: [
    { a: "Sert yanıt ver", f: () => { popEkle(rnd(-2, 6)); return "Basın toplantısında sert konuştun; içeride alkış aldın, piyasalar biraz gerildi."; } },
    { a: "Diplomasiyle çöz", f: () => { popEkle(rnd(0, 3)); S.karma += 1; return "Telefon diplomasisiyle krizi bir haftada yatıştırdın."; } },
  ] },
  { id: "s-suikast", w: 0.25, k: (s) => s.siyaset && s.siyaset.m >= 7, f: () => { st("mutluluk", -6); return "İstihbarat, sana yönelik bir saldırı planını son anda boşa çıkardı. Güvenlik önlemleri iki katına çıktı."; } },
  { id: "s-eski-cb", w: 1.5, k: (s) => (s.bayrak.makam || 0) >= 7 && !(s.siyaset && s.siyaset.m >= 5), b: "Hatırat teklifi", m: "Büyük bir yayınevi, devlet yönetimindeki yıllarını anlatan bir anı kitabı yazmanı istiyor.", s: [
    { a: "Yaz", f: () => { if (S.bayrak.hatirat) return "Anıların zaten raflarda."; S.bayrak.hatirat = 1; const n = fx(3000000); para(n); return { m: `Hatıratın çok satanlar listesine girdi; ${tl(n)} telif aldın.`, t: "iyi" }; } },
    { a: "Sır küpü olarak kal", f: () => "Teklifi kibarca geri çevirdin; bazı sırlar seninle gidecek." },
  ] },
  { id: "s-vergi", w: 1.5, k: (s) => statu(s).zengin, b: "Vergi denetimi", m: "Maliye, son beş yılın gelirlerini incelemek için denetim başlattı.", s: [
    { a: "Mali müşavirle belgeleri hazırla", f: () => { const n = fx(150000); para(-n); return `Müşavir ücreti ${tl(n)} tuttu ama denetim temiz çıktı.`; } },
    { a: "Bir tanıdık bulalım", f: () => { if (sans(0.5)) { S.karma -= 4; return "Denetim sessizce kapandı. Tanıdığa borçlandın."; } const n = Math.round(Math.max(S.para, 0) * 0.15 + fx(500000)); para(-n); return { m: `Ayarlama girişimi ortaya çıktı; ${tl(n)} ceza ödedin.`, t: "kotu" }; } },
  ] },
  { id: "s-bagis", w: 1.5, k: (s) => statu(s).zengin, b: "Vakıf ziyareti", m: "Bir eğitim vakfı, köy okulları için büyük bir bağış yapmanı rica ediyor.", s: [
    { a: () => `${tl(fx(1000000))} bağışla`, f: () => { para(-fx(1000000)); S.karma += 8; st("mutluluk", 6); return { m: "Bağışınla yapılan okulun açılışında öğrenciler sana şiir okudu.", t: "iyi" }; } },
    { a: "Şimdilik değil", f: () => "Vakıf yetkililerine başka bir zaman konuşmayı önerdin." },
  ] },
  { id: "s-miras-kavga", w: 1, k: (s) => statu(s).zengin && s.yas >= 60 && canli("cocuk").length >= 2, f: () => { st("mutluluk", -5); return "Çocukların ileride mirası nasıl paylaşacakları konusunda şimdiden tartışmaya başladı."; } },
  { id: "s-paparazzi", w: 1.5, k: (s) => statu(s).unlu, f: () => { st("mutluluk", -2); takipciEkle(S.takipci * 0.01); return sec(["Paparaziler seni markette pijamayla görüntüledi; fotoğraf magazin sitelerinin manşetinde.", "Bir restoranda yemek yerken masana imza isteyenler sıraya girdi.", "Hakkında çıkan asılsız bir aşk dedikodusunu yalanlamak zorunda kaldın."]); } },
);

/* yıl sonu: gecikmeli sonuçlar */
function gercekYili() {
  const g = S.girisim;
  if (g && S.yas >= g.yil) {
    S.girisim = { bitti: 1 };
    const r = Math.random();
    if (r < 0.15) { const n = fx(rnd(15, 60) * 1e6); para(n); st("mutluluk", 20); kayit(`Kurucu ortağı olduğun girişim büyük bir teknoloji şirketine satıldı! Payına ${tl(n)} düştü.`, "iyi"); dlgEkle({ b: "Şirket satıldı!", m: `Yıllarca geceleri çalıştığın girişim satıldı. Hesabına ${tl(n)} yattı.` }); }
    else if (r < 0.45) { const n = fx(rnd(1, 4) * 1e6); para(n); st("mutluluk", 6); kayit(`Girişimin küçük ama kârlı bir şirket oldu; hisseni ${tl(n)} karşılığında devrettin.`, "iyi"); }
    else { st("mutluluk", -10); kayit("Girişimin yatırım bulamayıp kapandı. Yeniden iş aramaya başladın.", "kotu"); }
  }
}
