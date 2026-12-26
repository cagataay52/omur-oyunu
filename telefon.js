"use strict";
/* Telefon: yakınlarından, patronundan ve bankadan gelen mesajlar.
   Cevabın yakınlığı ve göstergeleri etkiler; cevapsız kalan mesajlar kırgınlık yaratır. */

const hitap = () => (S.cins === "K" ? "kızım" : "oğlum");
const ebHitap = () => (S.cins === "K" ? "Anne" : "Baba");
const esHitap = () => sec(["canım", "aşkım", "hayatım"]);
const kimdenAd = (p) => (p ? p.ad : "");

/* kısa yazım: cevap, yakınlık, karşılık, ek etki */
const mc = (a, e, r, f) => ({ a, f: (p) => { if (e && p) yakin(p, e); if (f) f(p); return typeof r === "function" ? r(p) : r; } });
const mt = (n) => () => st("mutluluk", n);
/* şablon: { id, kim, w, k(p), v: [{ k(p)?, m, s: [cevaplar] }] } ya da { …, m, s }. Her sözün cevapları kendisine aittir. {h} hitap. */
const MESAJ_SABLON = [
  /* ---------- anne baba ---------- */
  { id: "yemek", kim: ["anne", "baba"], w: 3, k: () => S.yas >= 18 && !S.evde, v: [
    { m: "Akşam yemeğe gelir misin? Dolma yaptım", s: [mc("Gelirim, sabırsızlanıyorum", 6, "Bekliyorum {h}. Yoğurdunu da ayırdım", mt(2)), mc("Bu akşam olmaz, işim var", -3, "Peki, sen bilirsin. Bir kap doldurdum yine de"), mc("Bir tabak saklasan, yarın alsam?", 3, "Saklarım ama dolma yarına zor kalır, haberin olsun")] },
    { k: () => canli("kardes").length > 0, m: () => `Pazar kahvaltıya bekliyoruz, ${sec(canli("kardes")).ad} de gelecek`, s: [mc("Oradayım, simitler benden", 6, "İşte bu. Saat onda, geç kalma {h}", mt(2)), mc("Bu pazar dinlenmem lazım", -3, "Dinlen {h}. Burada da dinlenebilirdin ama"), mc("Börek var mı?", 4, "Sen gelirsen var. Gelmezsen o da yok")] },
    { m: "Fırında tavuk var, senin sevdiğin gibi. Patatesini bol koydum", s: [mc("Yarım saate oradayım", 6, "Koşma, soğumaz. Dikkatli gel {h}", mt(2)), mc("Bugün dışarıda yedim", -2, "Dışarıda ne yedin kim bilir… Neyse"), mc("Tarifini versene bana", 4, "Göz kararı {h}. Gelir, bakar, öğrenirsin")] },
  ] },
  { id: "nerede", kim: ["anne", "baba"], w: 3, k: () => S.yas >= 13 && S.yas <= 17, v: [
    { m: "Neredesin? Arıyorum, açmıyorsun", s: [mc("Sessizdeymiş, şimdi gördüm. İyiyim", 2, "Yüreğime indiriyordun {h}. Aç bir daha şunun sesini"), mc("Arkadaşlardayım, birazdan geliyorum", 1, "Tamam ama birazdan dediğin yarım saat olsun, iki saat değil"), mc("Rahat bırakın beni!", -8, "Eve gelince konuşacağız seninle")] },
    { m: "Saat dokuz oldu, hâlâ dışarıdasın. Hemen eve!", s: [mc("Yoldayım, on dakika", 2, "Kapıda bekliyorum. On dakika dedin bak"), mc("Yarım saat daha, lütfen", -2, "Yarım saat. Bir dakika geçerse hafta sonu yok"), mc("Herkes dışarıda ama!", -5, "Ben herkesin değil, senin annenle babandan biriyim")] },
    { k: () => S.okul, m: "Okuldan çıktın mı? Haber vermedin", s: [mc("Çıktım, eve geliyorum", 2, "Aferin {h}. Gelirken ekmek al"), mc("Kütüphanedeyim, geç kalacağım", 2, "Kütüphane mi? İyi bakalım. Çıkarken yaz"), mc("Her adımımı mı yazayım?", -5, "Evet. Her adımını")] },
  ] },
  { id: "ders", kim: ["anne", "baba"], w: 2, k: () => S.okul && S.yas >= 10 && S.yas <= 18, v: [
    { m: "Ödevini yaptın mı? Öğretmenin aradı", s: [mc("Yaptım, defterim çantada", 2, "Aferin benim akıllıma. Akşam bir bakarım yine de"), mc("Yarısını yaptım, akşam biter", 0, "Yarısı yarısıdır {h}. Akşam birlikte bitiririz"), mc("Sonra yaparım", -2, "Hep sonra, hep sonra…", () => { if (S.okul) S.okul.notu = kis((S.okul.notu || 50) - 2); })] },
    { m: "Bu hafta deneme sınavı var, telefonu bırak biraz", s: [mc("Haklısın, bırakıyorum", 3, "Hah şöyle. Meyve soyup getiriyorum", () => { if (S.okul) S.okul.notu = kis((S.okul.notu || 50) + 1); }), mc("Zaten çalışıyorum telefondan", 0, "Telefondan çalışıldığını ilk kez duyuyorum ama peki"), mc("Bunu bana telefondan yazıyorsun", 1, "…Doğru. Ama ben denemeye girmiyorum")] },
    { m: "Karne ne zaman veriliyor?", s: [mc("Haftaya cuma. İyi geliyor", 2, "Bekliyoruz {h}. Notlar değil önemli olan, ama iyiyse daha iyi"), mc("Bir iki ders kötü, kızma", 2, "Kızmam. Söylemen daha önemli. Hangileri, bakalım birlikte"), mc("Bilmem, kaybolmuş galiba", -3, "Karne kaybolmaz {h}. Çocuk mu kandırıyorsun?")] },
  ] },
  { id: "ilac", kim: ["anne", "baba"], w: 3, k: (p) => p.yas >= 63 && S.yas >= 25, v: [
    { m: "Tansiyon ilacım bitmiş {h}, eczaneye uğrayabilir misin?", s: [mc("Akşama getiriyorum", 9, "Sağ ol {h}. Çay da koyarım, oturursun biraz", () => { para(-fx(600)); S.karma += 1; }), mc("Eczaneyi arayıp eve göndereyim", 4, "Olur, o da olur. Seni de görürdüm ama", () => para(-fx(600))), mc("Bu hafta çok yoğunum", -6, "Tamam, komşudan rica ederim")] },
    { m: "Dizlerim yine ağrıyor. Hastaneden randevu alabilir misin? Ben o sistemden anlamıyorum", s: [mc("Aldım, salı sabah. Ben de geliyorum", 9, "Sen de mi geliyorsun? O zaman ağrım yarıya indi", () => { S.karma += 1; }), mc("Aldım, saatini yazıyorum", 4, "Tamam, kâğıda yazdım. Gözlüğüm neredeydi…"), mc("Sonra bakarım", -6, "Bekledim zaten, biraz daha beklerim")] },
    { m: "Kombi çalışmıyor, ev buz gibi", s: [mc("Ustayı gönderiyorum hemen", 8, "Geldi usta. İki dakikada yaptı. İyi ki varsın {h}", () => para(-fx(900))), mc("Bize gel, birkaç gün kal", 9, "Çantamı hazırlıyorum. Terliğimi unutmayayım", () => { S.karma += 1; }), mc("Kapatıp açtın mı?", -1, "Üç kere. Battaniyeye sarıldım şimdi")] },
  ] },
  { id: "evlen", kim: ["anne", "baba"], w: 2, k: () => S.yas >= 27 && S.yas <= 42 && !canli("es").length, v: [
    { m: "Komşunun oğlu da evlendi. Sen ne zaman bir yuva kuracaksın?", s: [mc("Zamanı gelince", 0, "Zaman geliyor geçiyor {h}. Neyse, sen mutlu ol da"), mc("Ben böyle mutluyum", 2, "Mutluysan tamam. Vallahi tamam. Komşuya öyle derim"), mc("Yine mi bu konu!", -4, "Tamam, sustum", mt(-1))] },
    { m: "Teyzen sordu, \"Hâlâ yalnız mı?\" diye. Ne diyeyim?", s: [mc("\"Kaktüsü var\" de", 3, "Dedim. \"O ne iş yapıyor?\" diye sordu", mt(1)), mc("Kendi işine baksın de", -1, "Diyemem {h}, bayramda yüzüne bakacağız"), mc("Biri var ama daha erken", 4, "NE? Adı ne? Kimlerden? Tamam, sormuyorum. Adı ne?")] },
    { m: "Sana tanıştırmak istediğim biri var, çok terbiyeli", s: [mc("Tamam, bir kahve içerim", 5, "Cumartesi beş. Ütülü bir şey giy", mt(1)), mc("Fotoğrafı var mı?", 1, "Var ama gözü kapalı çıkmış. Kalbi güzel, kalbi"), mc("Lütfen yapma bunu", -4, "Peki. Ben kötü bir şey istemedim ki")] },
  ] },
  { id: "bayram", kim: ["anne", "baba"], w: 2, k: () => S.yas >= 18 && !S.evde, m: "Bayramda geliyorsun değil mi? Herkes toplanacak", s: [mc("Tabii ki, el öpmeye geleceğim", 6, "Odanı hazırladım bile. Seni çok özledik {h}", mt(3)), mc("İkinci gün gelsem olur mu?", 1, "Olur, tatlıdan sana ayırırım"), mc("Bu bayram tatile gidiyoruz", -5, "Peki… Bir telefon açarsın bari")] },
  { id: "aile-para", kim: ["anne", "baba"], w: 2, k: () => S.yas >= 25 && S.para > fx(80000) && S.sinif !== "varlikli", m: "Bu ay faturalar biraz zorladı {h}… Söylemeye utanıyorum ama", s: [mc(() => `${tl(fx(10000))} gönderdim`, 10, "Ne diyeceğimi bilemedim {h}. Allah razı olsun", () => { para(-fx(10000)); S.karma += 2; }), mc("Utanacak ne var? Faturaları bana at", 8, "Atıyorum… Ama elektrik biraz fazla, sobayı açık unutmuşum", () => { para(-fx(5000)); S.karma += 1; }), mc("Şu an benim de durumum yok", -3, "Tamam, sen dert etme. Hallederiz")] },
  { id: "aile-gurbet", kim: ["anne", "baba"], w: 3, k: () => !!S.gurbet, v: [
    { m: "Orada sıcak yemek yiyor musun? Gözümüzde tütüyorsun", s: [mc("Görüntülü arayalım mı?", 7, "Ara hemen! Dur, saçımı düzelteyim", mt(3)), mc("Yiyorum, kendim pişiriyorum artık", 4, "Sen mi pişiriyorsun? Fotoğrafını çek at, inanmam"), mc("İyiyim, merak etmeyin", 1, "Biz yine de merak ediyoruz")] },
    { m: "Oralar soğuktur şimdi. Sana kazak ördüm, nasıl gönderirim?", k: (p) => p.tip === "anne", s: [mc("Adresi atıyorum, sabırsızlanıyorum", 7, "Yarın kargoda. Kolu biraz uzun oldu, katlarsın", mt(3)), mc("Gelince senden alırım", 5, "Ne zaman geliyorsun? Yani… Sadece soruyorum"), mc("Burada da kazak var anne", -4, "Var tabii. Ama ben örmedim onu")] },
  ] },

  /* ---------- eş ve sevgili ---------- */
  { id: "gec", kim: ["es", "sevgili"], w: 3, k: () => S.is && !S.is.yarim && S.yas >= 18, v: [
    { m: "Saat on bir oldu, hâlâ yok musun?", s: [mc("Yoldayım, yirmi dakika", 2, "Tamam, dikkatli gel. Uyumadım"), mc("Mesai uzadı, bekleme", -4, "Bu hafta üçüncü. Peki, iyi geceler"), mc("Affettirmem için ne lazım?", 4, "Tatlı. Fıstıklı. Pazarlık yok")] },
    { k: (p) => p.tip === "es", m: "Yemek soğudu, nerede kaldın?", s: [mc("Trafik, on dakikaya kapıdayım", 2, "Isıtıyorum o zaman. Ekmek al gelirken"), mc("Sen ye, ben geç geleceğim", -4, "Yalnız yemek yemek istemiyordum ama… Peki"), mc("Haber vermedim, kusura bakma", 3, "Neyse ki güzel özür diliyorsun. Bekliyorum")] },
    { m: "Bu hafta her gün geç çıktın işten", s: [mc("Haklısın, yarın erken çıkıyorum", 5, "Yazdım bunu. Yarın akşam senindir"), mc("Mecburum, biliyorsun", -3, "Biliyorum. Bilmek özlememi engellemiyor"), mc("Cumartesi tüm gün seninleyim", 6, "Telefonlar kapalı mı? O zaman anlaştık", mt(1))] },
  ] },
  { id: "market", kim: ["es"], w: 2, k: () => true, v: [
    { m: "Eve gelirken ekmek ve süt alır mısın?", s: [mc("Alırım, başka bir şey lazım mı?", 3, "Bir de çikolata. O zorunlu ihtiyaç"), mc("Aldım bile", 4, "Sen gerçek misin? Koş gel"), mc("Sen alsan olmaz mı?", -4, "Olur tabii. Her şeyi ben yapınca hep oluyor zaten")] },
    { m: "Çamaşır makinesi yine su akıtıyor, usta çağırdın mı?", s: [mc("Çağırdım, yarın sabah geliyor", 4, "Oh. Havluları yere serdim, mutfak gölet gibi", () => para(-fx(800))), mc("Bu akşam kendim bakacağım", 1, "Geçen sefer de öyle demiştin, komşu aradı. Yine de… Bak"), mc("Unuttum, tamamen aklımdan çıktı", -3, "Biliyordum. Üçüncü hatırlatışım bu")] },
    { m: "Akşam ne pişireyim? Aklıma hiçbir şey gelmiyor", s: [mc("Bu akşam ben pişiriyorum", 6, "Ciddi misin? Ayaklarımı uzatıyorum o zaman", mt(1)), mc("Menemen, bir de cacık", 2, "Kolay adam gibi kolay cevap. Yapıyorum"), mc("Fark etmez", -1, "O zaman fark etmez pişiriyorum. Afiyet olsun")] },
  ] },
  { id: "yildonumu", kim: ["es"], w: 2, k: () => true, m: "Bugün ne günü biliyor musun?", s: [mc("Yıldönümümüz! Akşama sürpriz var", 10, "Hatırladın! Ağlamıyorum, gözüme bir şey kaçtı", () => { para(-fx(4000)); st("mutluluk", 4); }), mc("Seninle geçen en güzel yılın günü", 7, "Hatırlamadın ama güzel kıvırdın. Bugünlük geçerli"), mc("Hatırlatsana…", -10, "Evlilik yıldönümümüz. Unuttun yine", mt(-2))] },
  { id: "kiskan", kim: ["sevgili", "es"], w: 2, k: () => S.yas >= 16, v: [
    { m: "Dünkü fotoğrafta yanındaki kimdi?", s: [mc("Eski bir arkadaşım, tanıştırayım sizi", 3, "Olur, tanışalım. Biraz kıskandım, saklamayayım"), mc("Kuzenim ya, güldürme beni", 2, "Kuzenin mi… Tamam, bu konuşma hiç olmadı"), mc("Hesap mı soruyorsun?", -9, "Sadece sordum. Unut", mt(-2))] },
    { m: "Telefonun neden hep sessizde?", s: [mc("Toplantıda unutuyorum, açtım şimdi", 2, "Peki. Seni arayıp ulaşamayınca aklıma bin şey geliyor"), mc("Gizlediğim bir şey yok, al bak", 3, "Yok, bakmam. Böyle demen yetti"), mc("Sürekli takip mi ediyorsun?", -8, "Takip değil, merak. Aradaki farkı bilirsin sanıyordum", mt(-1))] },
    { m: "Bu akşam kiminle buluşuyorsun?", s: [mc("Çocukluk arkadaşlarımla, sen de gel", 4, "Yok, siz hasret giderin. Ama çağırman hoşuma gitti"), mc("İş yemeği, erken dönerim", 1, "Tamam. Dönünce anlat, kim ne giymiş"), mc("Sana hesap vermek zorunda mıyım?", -9, "Değilsin. Ben de sormak zorunda değilmişim", mt(-2))] },
  ] },
  { id: "ozledim", kim: ["sevgili"], w: 3, k: () => true, v: [
    { m: "Bugün hiç yazmadın. Seni özledim", s: [mc("Ben de seni, hem de çok", 6, "O zaman yarın görüşelim. Lütfen değil, kesin", mt(3)), mc("Gün çok yoğundu, affet", 2, "Affettim. Ama iki kelime yazmak on saniye"), mc("Hı hı", -5, "Ne kadar romantiksin…")] },
    { m: "Hafta sonu bir yere mi kaçsak? Sadece ikimiz", s: [mc("Çantamı hazırlıyorum", 7, "Ben de! Neresi olduğu bile önemli değil", mt(3)), mc("Bütçeye bir bakalım", 0, "Tamam hesapçı. Termosla sandviç de olur bana"), mc("Bu hafta sonu dolu", -3, "Senin hafta sonların hep dolu. Neyse")] },
    { m: "Az önce radyoda şarkımız çaldı", s: [mc("Hangisi, o yağmurlu gündeki mi?", 6, "Hatırlıyorsun! Sesini açtım, komşular da dinledi", mt(2)), mc("Söyledin mi eşlik edip?", 4, "Bağıra bağıra. Dolmuştaydım"), mc("Bizim şarkımız mı vardı?", -4, "Vardı. Artık benim şarkımmış demek ki")] },
  ] },

  /* ---------- çocuklar ---------- */
  { id: "cocuk-para", kim: ["cocuk"], w: 3, k: (p) => p.yas >= 14 && p.yas <= 25, v: [
    { m: "{h}, biraz para atabilir misin? Arkadaşlarla çıkacağız", s: [mc(() => `${tl(fx(1500))} gönderdim`, 4, () => `Sen dünyanın en iyi ${S.cins === "K" ? "annesisin" : "babasısın"}!`, () => para(-fx(1500))), mc("Harçlığın ne oldu?", -1, "Harçlık… Bir zamanlar vardı, evet"), mc("Bulaşığı yıkarsan konuşuruz", 2, "Şu an yıkıyorum! Köpüğün sesini duyuyor musun?")] },
    { m: "{h}, kitap almam lazım, kartım boş", s: [mc(() => `${tl(fx(1000))} attım, fişini isterim`, 4, "Fiş mi? Tamam {h}. Gerçekten kitap bu arada", () => para(-fx(1000))), mc("Hangi kitap, adını yaz", 2, "Organik kimya. Keşke uydursaydım ama gerçek"), mc("Kütüphaneden alsan?", 0, "Sırada altmış kişi var. Ama bir bakayım")] },
    { m: "{h}, kızma ama telefonumun ekranı kırıldı…", s: [mc("Sen iyisin ya, önemli olan o", 7, "Ben de çok korkmuştum söylemeye. Seni seviyorum {h}"), mc(() => `Tamirine ${tl(fx(1500))} gönderdim`, 4, "Kılıf da alacağım bu sefer, söz", () => para(-fx(1500))), mc("Yine mi? Kendi paranla yaptır", -3, "Tamam… Örümcek ağından bakarım bir süre")] },
  ] },
  { id: "cocuk-not", kim: ["cocuk"], w: 3, k: (p) => p.yas >= 10 && p.yas <= 17, v: [
    { m: "Matematikten 45 aldım… Kızmazsın değil mi?", s: [mc("Kızmam, hafta sonu birlikte çalışırız", 6, "Söz mü? Bir dahakine yetmiş alacağım {h}", (p) => { p.zeka = kis((p.zeka || 50) + 2); }), mc("Nerede takıldın, onu söyle", 4, "Kesirlerde. Kesirleri kim icat ettiyse…", (p) => { p.zeka = kis((p.zeka || 50) + 1); }), mc("Bu ne rezalet!", -8, "Tamam, anladım. Bir daha söylemem")] },
    { m: "Öğretmen seni okula çağırıyor. Ben bir şey yapmadım", s: [mc("Yarın gelirim, önce sen anlat", 5, "Defterin arkasına onun resmini çizdim. Benzemiş ama!"), mc("\"Yapmadım\" diyen hep yapmıştır", 0, "Bu sefer yarısını yaptım sadece"), mc("Yine ne karıştırdın?", -5, "Bak, hemen beni suçluyorsun")] },
    { m: "Sözlüye kaldırıldım, rezil oldum. Herkes güldü", s: [mc("Bana da olmuştu, tahtada donmuştum", 7, "Sen mi? Bunu bilmek iyi geldi {h}"), mc("Yarın kimse hatırlamaz", 3, "Umarım. Biri videoya çekmediyse"), mc("Çalışsaydın olmazdı", -5, "Çalışmıştım. Neyse")] },
  ] },
  { id: "cocuk-gece", kim: ["cocuk"], w: 2, k: (p) => p.yas >= 15 && p.yas <= 18, m: "Bu gece arkadaşımda kalabilir miyim? Herkes kalıyor", s: [mc("Tamam ama adresi at", 4, () => { if (sans(0.1)) { st("mutluluk", -4); return "Atıyorum… Bir şey diyeceğim: orada bir de parti var. Özür dilerim"; } return "Attım! Pijamamı da aldım. Teşekkürler {h}"; }), mc("Annesiyle bir konuşayım önce", 2, "Of {h}, bebek değilim. Tamam, numarasını yazıyorum"), mc("Hayır, eve gel", -4, "Bir kere de evet de ya!")] },
  { id: "cocuk-is", kim: ["cocuk"], w: 2, k: (p) => p.yas >= 22 && p.yas <= 40 && p.isId, v: [
    { m: "Terfi aldım! İlk sana yazmak istedim", s: [mc("Seninle gurur duyuyorum", 7, "Bu cümleyi ekran görüntüsü aldım {h}", mt(3)), mc("Kutluyoruz, yemek benden", 6, "Tamam ama o balıkçıya gidiyoruz", mt(2)), mc("Maaşa ne kadar yansıdı?", -1, "Hemen paraya geçtin… Fena değil, merak etme")] },
    { m: "Müdürümle aram bozuk, istifa etmeyi düşünüyorum", s: [mc("Ne yaparsan yap arkandayım", 7, "Bunu duymak istiyordum galiba. Teşekkür ederim {h}"), mc("Yenisini bulmadan bırakma", 3, "Mantıklı. Bu akşam özgeçmişimi tazeliyorum"), mc("Biz neler çektik, sabret", -3, "Biliyorum {h}. Ama ben sadece dinlemeni istemiştim")] },
    { m: "Yeni ev bakıyoruz, bir fikrin var mı?", s: [mc("Bana yakın olsun da", 4, "Emlakçıya ilk şartımız o oldu zaten {h}"), mc("Musluğu aç, basıncına bak", 4, "Baktım! Emlakçı şaşırdı, \"tecrübeli misiniz?\" dedi"), mc("Kira mı satılık mı?", 2, "Satılık hayal, kira gerçek. Şimdilik kira")] },
  ] },
  { id: "cocuk-torun", kim: ["cocuk"], w: 3, k: (p) => (p.torunSay || 0) > 0, v: [
    { m: "Torununun ilk adımlarının videosunu attım!", s: [mc("Yirmi kere izledim, ağladım", 6, "Biz de! Sonra düştü, güldü, yine kalktı", mt(5)), mc("Sen de öyle yürümüştün, yampiri", 5, "Demek genetik. Hafta sonu getiriyoruz sana", mt(4)), mc("Video açılmıyor", 1, "Bir daha atıyorum {h}. Üstündeki üçgene bas")] },
    { m: "Bugün torunun sana resim çizdi, fotoğrafını gönderiyorum", s: [mc("Buzdolabına asacağım, aslını getir", 6, "\"Aslını ben vereceğim\" diyor. Pazar oradayız", mt(5)), mc("Ortadaki büyük kafa ben miyim?", 5, "Sensin! Sağdaki kedi. Ya da ben, emin değiliz", mt(4))] },
    { m: () => `Torunun seni sordu, "${S.cins === "K" ? "Anneannem" : "Dedem"} ne zaman gelecek?" diyor`.replace("Anneannem", "Ninem"), s: [mc("Yarın oradayım", 7, "Kapıda bekleyecek, haberin olsun", mt(5)), mc("Söyle ona, cebimde şeker var", 5, "Söyledim, ayakkabısını giydi", mt(4)), mc("Bu ara biraz yorgunum", -1, "Biz geliriz o zaman. Sen yerinden kalkma")] },
  ] },
  { id: "cocuk-ziyaret", kim: ["cocuk"], w: 3, k: (p) => S.yas >= 65 && p.yas >= 25, v: [
    { m: "Hafta sonu sana uğrayalım mı?", s: [mc("Gelin, çok özledim", 6, "Börek de bizden. Sen hiçbir şey yapma {h}", mt(6)), mc("Gelin ama kalabalık yapmayın", 1, "Üç kişiyiz. Üçü de sessiz. Yalan, ikisi sessiz"), mc("Yorgunum, sonra", -4, "Peki {h}. Sesin kötü geldi, akşam arıyorum", mt(-2))] },
    { m: "İlaçlarını içiyor musun? Doğru söyle", s: [mc("İçiyorum, kutuya bile yazdım", 4, "Aferin sana. Bak rolleri değiştik", mt(2)), mc("Bir ikisini unuttum galiba", 3, "Akşam geliyorum, haftalık kutuya diziyoruz birlikte"), mc("Ben çocuk muyum?", -2, "Değilsin. Ama sen de bana hep sorardın")] },
    { m: "Seni yanımıza almayı düşünüyoruz, ne dersin?", s: [mc("Bunu düşünmeniz bile yeter", 6, "Düşünmek değil {h}, odanı boyadık", mt(5)), mc("Evimi bırakamam", 1, "Biliyorduk. O zaman her çarşamba biz geliriz", mt(2)), mc("Beni bakıma mı muhtaç sandınız?", -5, "Öyle demedik {h}. Sadece yakınımızda ol istedik")] },
  ] },

  /* ---------- kardeş ve arkadaş ---------- */
  { id: "kardes-dert", kim: ["kardes"], w: 2, k: (p) => p.yas >= 14 && S.yas >= 14, v: [
    { k: () => canli("anne").length > 0, m: "Annemle yine tartıştık, biraz konuşabilir miyiz?", s: [mc("Anlat, ne oldu?", 7, "Saçma bir şeyden çıktı, tabaklardan. Anlatınca bana da komik geldi"), mc("İkiniz de aynı inatsınız", 3, "Bunu söyleyen üçüncü inatçı"), mc("Beni karıştırmayın", -4, "Tamam. Ben de kimi arayacağımı bilemedim")] },
    { k: (p) => p.yas >= 20, m: "İşten çıkarıldım. Kimseye söyleme", s: [mc("Aramızda. Bir şeye ihtiyacın var mı?", 8, "Şimdilik yok. Biri bilsin istedim, o da sensin"), mc("Bizim oraya bir sorayım", 6, "Yapar mısın? Özgeçmişimi atıyorum hemen"), mc("Yine mi?", -6, "\"Yine\" olmasını ben de istemedim")] },
    { m: "Doğum günün kutlu olsun! Bu yıl hediyeni ben seçtim", s: [mc("Teşekkür ederim! Ne aldın?", 5, "Söylemem. İpucu: ütü istemiyor", mt(3)), mc("Geçen yılki gibi çorap mı?", 3, "Çorap değil! …Eldiven", mt(2)), mc("Hatırladığına şaşırdım", -1, "Her yıl hatırlıyorum da her yıl yazmıyorum")] },
  ] },
  { id: "ark-cik", kim: ["arkadas"], w: 3, k: () => S.yas >= 15, v: [
    { m: "Bu akşam maç var, bizde izliyoruz. Gelsene", s: [mc("Geliyorum, çekirdek benden", 6, "Efsanesin. Terlik getir, yer soğuk", mt(3)), mc("Bu sefer olmaz", -2, "Skoru yazarım, uzaktan üzülürsün"), mc("Hangi maç?", 1, "Hangi maç mı? Sen gel, gerisini anlatırız")] },
    { m: "Cumartesi sinemaya gidelim mi? Yeni gelen film güzelmiş", s: [mc("Gidelim, biletleri ben alıyorum", 7, "O zaman mısır benden. Büyük boy", () => { para(-fx(400)); st("mutluluk", 3); }), mc("Ne filmi?", 2, "Biri kayboluyor, herkes arıyor. Bizim gibi"), mc("Bu hafta sonu doluyum", -2, "Tamam, ben kime sorsam? Şaka, beklerim seni")] },
    { m: "Sahilde balık ekmek yiyelim mi? Canım fena çekti", s: [mc("On dakikaya çıkıyorum", 6, "Soğan bol mu olsun az mı? Neyse, bol söyledim", () => { para(-fx(250)); st("mutluluk", 3); }), mc("Ben balık sevmem ama gelirim", 5, "Sana turşu suyu alırım o zaman", mt(2)), mc("Çok uzak ya", -2, "Denize uzak diyen ilk insansın")] },
    { m: "Haftaya doğum günüm. Geliyorsun değil mi?", s: [mc("Kaçırır mıyım? Pasta üfleme desteği benden", 7, "Mum çok bu yıl, desteğe ihtiyacım var", mt(3)), mc("Gelirim ama geç kalabilirim", 2, "Pasta dokuzda kesiliyor. Sonrası kırıntı"), mc("Gelemeyebilirim", -4, "Olsun… Bir dilim ayırırım yine de")] },
  ] },
  { id: "ark-borc", kim: ["arkadas"], w: 2, k: () => S.yas >= 20 && S.para > fx(20000), m: "Bir şey isteyeceğim ama çekiniyorum. Ay sonuna kadar biraz borç verebilir misin?", s: [mc(() => `${tl(fx(8000))} gönderdim`, 6, "Sana borçlandım, unutmayacağım", (p) => { para(-fx(8000)); S.tel.alacak.push({ id: p.id, n: fx(8000), yas: S.yas + 1 }); }), mc("Hepsini veremem ama yarısı olur", 4, "Yarısı bile kurtarır. Çok sağ ol", (p) => { para(-fx(4000)); S.tel.alacak.push({ id: p.id, n: fx(4000), yas: S.yas + 1 }); }), mc("Kusura bakma, olmaz", -5, "Anladım. Sormasam aklımda kalacaktı")] },
  { id: "ark-bulusma", kim: ["arkadas"], w: 1, k: () => S.yas >= 35, v: [
    { m: "Liseden sınıf grubunu kurduk! Yirminci yıl buluşması yapıyoruz", s: [mc("Varım! Kimler geliyor?", 5, "Herkes. Matematikçi bile geliyormuş, hazırlıklı ol", mt(5)), mc("Saçım dökülmeden önce yapsaydınız", 4, "Merak etme, yarımız şapkayla geliyor", mt(3)), mc("Gelemem", 0, "Fotoğrafları atarız. Senin yerine de bir sandalye koyarız")] },
    { m: "Eski mahalleden herkesi topluyoruz, sen de gel", s: [mc("Topu ben getiriyorum", 6, "Beş dakika oynar, bir hafta yatarız. Gel!", mt(4)), mc("Bakkal amca duruyor mu?", 4, "Duruyor. \"Veresiye defteri de duruyor\" diyor", mt(3)), mc("O kadar yolu gelemem", -1, "Yol uzun da biz mi yakınız? Neyse, selamını söylerim")] },
  ] },

  /* ---------- iş ---------- */
  { id: "patron-cmt", kim: ["patron"], w: 3, k: () => S.is && !S.is.yarim && !["futbolcu", "oyuncu", "muzisyen", "ressam", "yazar", "icerik"].includes(S.is.id), v: [
    { m: "Cumartesi gelebilir misin? Acil bir iş çıktı", s: [mc("Gelirim, saat kaçta?", 0, "Dokuzda. Bunu unutmayacağım", () => { if (S.is) S.is.perf = kis(S.is.perf + 5); st("mutluluk", -3); st("saglik", -1); }), mc("Öğlene kadar yardım edebilirim", 0, "Öğlene kadar da yeter. Teşekkürler", () => { if (S.is) S.is.perf = kis(S.is.perf + 2); st("mutluluk", -1); }), mc("Ailemle planım var", 0, "Anlaşıldı, başkasına sorayım", () => { if (S.is) S.is.perf = kis(S.is.perf - 4); st("mutluluk", 1); })] },
    { m: "Yarın sabahki toplantıdan önce rapor hazır olur mu?", s: [mc("Bu gece bitiriyorum", 0, "Güzel. Sabah ilk iş bakarım", () => { if (S.is) S.is.perf = kis(S.is.perf + 5); st("mutluluk", -2); st("saglik", -1); }), mc("Özetini yetiştiririm, tamamı öğlene", 0, "Özet yeterli olur, gerisini konuşuruz", () => { if (S.is) S.is.perf = kis(S.is.perf + 2); }), mc("Bu sürede mümkün değil", 0, "Bunu daha önce söylemeni beklerdim", () => { if (S.is) S.is.perf = kis(S.is.perf - 4); })] },
    { m: "Pazartesi müşteriye sunumu sen yapıyorsun. Hazır mısın?", s: [mc("Hazırım, provasını da yaptım", 0, "Harika. Rahat ol, işini biliyorsun", () => { if (S.is) S.is.perf = kis(S.is.perf + 5); st("mutluluk", -1); }), mc("Birlikte üstünden geçsek iyi olur", 0, "Olur, pazartesi sekizde odamda", () => { if (S.is) S.is.perf = kis(S.is.perf + 3); }), mc("Bunu ilk kez duyuyorum", 0, "Cuma günkü e-postaya bakarsan görürsün", () => { if (S.is) S.is.perf = kis(S.is.perf - 3); })] },
  ] },
  { id: "patron-tebrik", kim: ["patron"], w: 1.5, k: () => S.is && !S.is.yarim && S.is.perf >= 70, m: "Bu çeyrekteki işin yönetimin dikkatini çekti. Tebrikler", s: [mc("Teşekkür ederim, ekip işiydi", 0, "Bunu ekibe de söyledim. Böyle devam", mt(4)), mc("Maaşa yansır mı bu?", 0, "Yıl sonunda konuşalım. Unutmam", () => { st("mutluluk", 2); if (S.is) S.is.perf = kis(S.is.perf - 1); })] },

  /* ---------- bildirimler (cevapsız) ---------- */
  { id: "maas", kim: ["banka"], w: 3, bilgi: true, k: () => S.is && S.is.maas > 0 && !S.hapis, m: () => `Hesabınıza ${tl(Math.round(S.is.maas * S.fiyat))} maaş ödemesi yapılmıştır.` },
  { id: "kira", kim: ["banka"], w: 2, bilgi: true, k: () => !S.evde && !evSahibi() && S.yas >= 18 && !S.gurbet, m: () => `Kira ödemeniz ${tl(Math.round(kiraTutar() * S.fiyat))} olarak hesabınızdan çekilmiştir.` },
  { id: "gd-fatura", kim: ["banka"], w: 3, bilgi: true, k: () => S.yas >= 18 && !S.hapis && gdOto().length > 0, m: () => { const [a, , n] = sec(gdOto()); return `Otomatik ödeme: ${a.toLocaleLowerCase("tr")} için hesabınızdan ${tl(fx(Math.round(n)))} çekildi.`; } },
  { id: "gd-araba", kim: ["banka"], w: 2, bilgi: true, k: () => S.yas >= 18 && !S.hapis && arabalar().length > 0, m: () => { const L = gdAraba(arabalar()[0]); return sec([`Zorunlu trafik sigortanız yenilendi. Prim ${tl(fx(L[0][1]))} kartınızdan çekildi.`, `Motorlu taşıtlar vergisi ${sec(["ocak", "temmuz"])} taksidiniz ${tl(fx(Math.round(L[1][1] / 2)))} ödendi.`]); } },
  { id: "kart", kim: ["banka"], w: 3, bilgi: true, k: () => S.para < 0, m: () => `Kredi kartı son ödeme tarihiniz yaklaşıyor. Dönem borcunuz ${tl(-S.para)}.` },
  { id: "dolandirici", kim: ["bilinmeyen"], w: 0.35, k: () => S.yas >= 18 && S.para > fx(5000), m: () => sec(["Tebrikler! Çekilişte 50.000 TL kazandınız. Hediyenizi almak için bağlantıya tıklayın: bit.ly/hd-kz", "Kargonuz adres eksikliği nedeniyle teslim edilemedi. Bilgilerinizi güncelleyin: kargo-takip.top", "Hesabınızda şüpheli işlem tespit edildi. Hemen doğrulayın: guvenli-giris.xyz"]), s: [
    { a: "Bağlantıya tıkla", f: () => { const n = Math.min(Math.max(S.para, 0), fx(rnd(5, 30) * 1000)); para(-n); kayit(`Telefonuna gelen sahte bir bağlantıya tıkladın; hesabından ${tl(n)} çekildi.`, "kotu"); st("mutluluk", -6); return null; } },
    { a: "Sil ve engelle", f: () => null },
  ] },
];

function telefonVar() { return S && S.yas >= 12 && !S.hapis && !S.olu; }
function telKisi(kim) {
  if (kim === "patron" || kim === "banka" || kim === "bilinmeyen") return null;
  return sec(S.kisiler.filter((p) => p.canli && p.tip === kim && p.tip !== "pet"));
}
const telKoy = (p, s) => (p && s ? shKoy(shKisi(p), s) : s);
/* aynı kişiyle en çok 60, toplam 600 kayıt; bekleyen mesaj silinmez */
function telBudama() {
  const M = S.tel.m, son = M[M.length - 1]; if (son) { const k = sohbetAnahtar(son), A = M.filter((m) => sohbetAnahtar(m) === k); if (A.length > 60) { const sil = new Set(A.filter((m) => m.bitti && m !== son).slice(0, A.length - 60)); S.tel.m = M.filter((m) => !sil.has(m)); } }
  if (S.tel.m.length > 600) { const sil = new Set(S.tel.m.filter((m) => m.bitti && m !== son).slice(0, S.tel.m.length - 600)); S.tel.m = S.tel.m.filter((m) => !sil.has(m)); }
}
/* yakınlarından biri kendiliğinden yazar: ya geçen yıl konuştuğunuzu sorar ya da yeni bir konu açar */
function konuMesaji() {
  const A = S.kisiler.filter((p) => p.canli && p.yas >= 10 && ["anne", "baba", "kardes", "es", "sevgili", "cocuk", "arkadas", "eski"].includes(p.tip) && (p.tip !== "eski" || (p.yakinlik >= 35 && sans(0.3))) && !S.tel.m.some((m) => m.kim === p.id && m.y === S.yas)); if (!A.length) return null;
  const x = agirlikli(A.map((p) => ({ p, w: 0.3 + p.yakinlik / 100 }))), p = x.p, K = shKisi(p); let m, q, cip; const h = sans(0.6) && shHatirla(K);
  if (h) { m = h; q = "sonuc"; cip = SH_SORU.sonuc.cip.slice(0, 3); K.H.yeni = 0; } else { const k = shKonuAc(K, true); if (!k) return null; m = k.t; q = k.q; cip = k.x[4].map(([a]) => telKoy(p, typeof a === "function" ? a() : a)); }
  const o = { id: ++S.tel.nid, sab: "sh", q, kim: p.id, y: S.yas, m, sec: cip, ok: false, c: null, d: null, bitti: false }; S.tel.m.push(o); telBudama(); return o;
}
function mesajGonder(sab, p) {
  const t = S.tel; let x = sab, v = null;
  if (sab.v) { const gor = t.v = t.v || {}, L = sab.v.map((_, i) => i).filter((i) => !sab.v[i].k || safe(() => sab.v[i].k(p))); if (!L.length) return null; const Y = L.filter((i) => !(gor[sab.id] || []).includes(i)); v = sec(Y.length ? Y : L); gor[sab.id] = Y.length ? [...(gor[sab.id] || []), v] : [v]; x = sab.v[v]; }
  const m = { id: ++t.nid, sab: sab.id, kim: p ? p.id : sab.kim[0], y: S.yas, m: telKoy(p, typeof x.m === "function" ? x.m(p) : x.m), ok: false, c: null, d: null, bitti: !!sab.bilgi };
  if (v != null) m.v = v; if (x.s) m.sec = x.s.map((c) => telKoy(p, typeof c.a === "function" ? c.a() : c.a));
  t.m.push(m); telBudama();
  return m;
}
function telefonYili() {
  if (!S.tel) return;
  const t = S.tel;
  // borçlar geri gelir (ya da gelmez)
  t.alacak = (t.alacak || []).filter((a) => {
    if (S.yas < a.yas) return true;
    const p = kisi(a.id);
    if (p && p.canli && sans(0.7)) { para(a.n); yakin(p, 3); kayit(`${p.ad} borcunu ödedi: ${tl(a.n)}.`, "para"); }
    else if (p) { yakin(p, -10); kayit(`${p.ad} verdiğin borcu hiç ödemedi.`, "kotu"); }
    return false;
  });
  // cevapsız kalanlar
  const kirgin = new Set();
  for (const m of t.m) {
    if (m.bitti || m.c != null || m.y >= S.yas) continue;
    m.bitti = true;
    const p = typeof m.kim === "number" ? kisi(m.kim) : null;
    if (p && p.canli && ["anne", "baba", "es", "sevgili", "cocuk", "kardes"].includes(p.tip)) { yakin(p, -4); kirgin.add(p); }
    if (m.kim === "patron" && S.is) S.is.perf = kis(S.is.perf - 2);
  }
  if (kirgin.size) kayit(`Telefondaki mesajlarına cevap vermediğin için ${[...kirgin].map((p) => p.ad).join(", ")} biraz kırıldı.`, "kotu");
  if (!telefonVar()) return;
  // yeni mesajlar
  const n = S.yas < 15 ? rnd(1, 2) : rnd(2, 4);
  const kullan = new Set();
  for (let i = 0; i < n; i++) {
    const aday = [];
    for (const sab of MESAJ_SABLON) {
      if (kullan.has(sab.id)) continue;
      for (const kim of sab.kim) {
        const p = telKisi(kim);
        if (kim !== "patron" && kim !== "banka" && kim !== "bilinmeyen" && !p) continue;
        if (safe(() => sab.k(p))) aday.push({ sab, p, w: sab.w });
      }
    }
    if (!aday.length) break;
    const x = agirlikli(aday);
    kullan.add(x.sab.id);
    mesajGonder(x.sab, x.p);
  }
  for (let i = 0; i < (S.yas < 15 ? 1 : 2); i++) if (sans(0.75)) safe(() => konuMesaji());
}
const okunmamis = () => (S && S.tel ? S.tel.m.filter((m) => !m.ok).length : 0);
const bekleyenCevap = () => (S && S.tel ? S.tel.m.filter((m) => !m.bitti && m.c == null && m.sec).length : 0);

/* ---------- görünüm ---------- */
const TEL_AD = { patron: "İş yeri", banka: "Banka", bilinmeyen: "Bilinmeyen numara" };
function sohbetAnahtar(m) { return typeof m.kim === "number" ? "p" + m.kim : m.kim; }
function sohbetBaslik(k) {
  if (k[0] === "p") { const p = kisi(+k.slice(1)); return p ? { ad: `${p.ad} ${p.soyad}`, alt: p.canli ? iliskiAd(p) : `${iliskiAd(p)} · vefat etti`, av: `<span class="mini">${kisiAvatar(p)}</span>`, p } : { ad: "Silinmiş kişi", alt: "", av: "" }; }
  const ik = { patron: ["canta", "mavi"], banka: ["para", "altin"], bilinmeyen: ["uyari", "nar"] }[k] || ["bilgi", "gri"];
  return { ad: k === "patron" && S.is ? S.is.kurum : TEL_AD[k] || k, alt: k === "patron" ? "Yöneticin" : k === "banka" ? "Bildirim" : "Kayıtlı değil", av: simgeKutu(ik[0], ik[1], "st-i") };
}
function telefonSayfasi() {
  const gruplar = new Map();
  for (const m of S.tel.m) { const k = sohbetAnahtar(m); if (!gruplar.has(k)) gruplar.set(k, []); gruplar.get(k).push(m); }
  const sira = [...gruplar.entries()].sort((a, b) => b[1][b[1].length - 1].id - a[1][a[1].length - 1].id);
  if (!sira.length) return { b: "Mesajlar", h: `<p class="not">Henüz mesaj yok. Yıllar geçtikçe yakınların sana yazacak.</p>` };
  const h = `<div class="liste sohbetler">${sira.map(([k, ms]) => {
    const b = sohbetBaslik(k), son = ms[ms.length - 1], yeni = ms.filter((m) => !m.ok).length, bekl = ms.some((m) => !m.bitti && m.c == null && m.sec);
    return satir({ sol: b.av, ik: false, a: b.ad, d: (b.p ? iliskiAd(b.p) + ": " : "") + son.m, r: yeni ? String(yeni) : `${son.y} yaş`, cls: `sohbet${yeni ? " yeni" : ""}${bekl ? " bekliyor" : ""}`, f: () => sayfaAc(() => sohbetSayfasi(k)) });
  }).join("")}</div>`;
  return { b: "Mesajlar", h: `<p class="not">Cevapsız bıraktığın mesajlar seneye kırgınlık olarak döner.</p>` + h };
}
function sohbetSayfasi(k) {
  const ms = S.tel.m.filter((m) => sohbetAnahtar(m) === k);
  ms.forEach((m) => (m.ok = true));
  const b = sohbetBaslik(k);
  let h = `<div class="sohbet-bas">${b.av}<div><b>${esc(b.ad)}</b><small>${esc(b.alt)}</small></div></div><div class="balonlar">`;
  let sonY = null;
  for (const m of ms) {
    if (m.y !== sonY) { h += `<div class="tarih-ayr"><span>${m.y} yaş · ${S.dogum + m.y}</span></div>`; sonY = m.y; }
    h += `<div class="balon gelen">${esc(m.m)}</div>`;
    if (m.c != null && m.sec) h += `<div class="balon giden">${esc(m.yaz || m.sec[m.c])}</div>`;
    if (m.d) h += `<div class="balon gelen">${esc(m.d)}</div>`;
    if (m.c == null && m.sec && m.bitti) h += `<div class="balon-not">Cevap vermedin</div>`;
  }
  h += "</div>";
  const acik = ms.filter((m) => !m.bitti && m.c == null && m.sec);
  if (acik.length && !S.olu) {
    const m = acik[0];
    h += `<div class="cevaplar">${m.sec.map((a, i) => `<button class="cevap" data-a="${act(() => cevapla(m, i))}">${esc(a)}</button>`).join("")}</div>`;
  }
  kaydet();
  ciz();
  return { b: "Sohbet", h, bagla: (el) => { const g = el.querySelector(".gov"); if (g) g.scrollTop = g.scrollHeight; } };
}
/* serbest yazılanı bekleyen mesajın cevaplarından birine eşle; olmazsa -1, hakaretse -2 */
function cevapEsle(m, metin) {
  const T = shSade(metin).replace(/[?!.]/g, ""), S0 = m.sec.map((a) => shSade(a).replace(/[?!.]/g, "")), t = S0.indexOf(T); if (t >= 0) return t;
  if (m.kim === "bilinmeyen") return /tikla|tamam|olur|evet/.test(T) ? 0 : /sil|engel|dolandir|sahte|hayir|istemi|sikayet|polis|yalan/.test(T) ? 1 : -1;
  const kk = (s) => s.split(" ").filter((w) => w.length > 4).map((w) => w.slice(0, 5)), A = kk(T), P = S0.map((s, i) => { const B = kk(s), o = A.filter((w) => B.includes(w)).length; return { i, o, p: o / Math.max(1, Math.min(A.length, B.length)) }; }).sort((a, b) => b.p - a.p || b.o - a.o); if (P[0].o && P[0].p >= 0.5 && (P[0].o > 1 || A.length < 4) && (!P[1] || P[1].p < P[0].p || P[1].o < P[0].o)) return P[0].i;
  const O = (s) => {
    const M = shOku(s), t = M.t; if (M.v("hakaret")) return -2; if (/onemli degil|dert etme|canin sag|sag(lik)? olsun|sorun (degil|yok)|uzulme|takma/.test(t)) return 1;
    if (/olmaz|gelem(em|iyor)|dolu\b|doluyum|yogun|bekleme|sonra\b|yine mi|verem(em|iyor)|uzak|sana ne|karisma|rahat birak|hesap (mi|ver)|musait degil|yetisemem|mumkun degil|istemiyorum|isim var/.test(t)) return -1;
    if (/geliyorum|gelirim|oradayim|halled|tabii|varim|gonder(iyorum|dim)|al(iri|diy?i?)m|bitiriyorum|yapt?im|hazirim|yoldayim|gidelim|anlastik|kesinlikle|memnuniyetle/.test(t) && !M.hayir) return 1;
    return M.v("hayir") || M.hayir ? -1 : M.v("evet") || M.v("onay") || M.v("tamam") ? 1 : 0;
  }, n = O(metin); if (!n) return -1; if (n === -2) return -2; const U = m.sec.map((a, i) => ({ i, o: O(a) })).filter((x) => Math.sign(x.o) === n); return U.length ? U[n > 0 ? 0 : U.length - 1].i : n > 0 ? 0 : m.sec.length - 1;
}
/* soruyu geçiştirdin: karşıdaki cevap verir ama sorusu açık kalır */
const CEVAP_BEKLE = ["Sorduğuma cevap vermedin ama :)", "Konuyu değiştirme, cevabını bekliyorum", "Peki az önce yazdığıma ne diyorsun?", "Bu arada sorum duruyor"];
function cevapGecistir(m, metin) {
  const p = typeof m.kim === "number" ? kisi(m.kim) : null; let d;
  if (p) { const K = shKisi(p); K.konusuz = 1; K.H.q = null; if (!m.dur) K.ek = shSecim(K, CEVAP_BEKLE); m.dur = (m.dur || 0) + 1; const a = shCevap(K, metin); if (K.ek) shIsle(K, K.ek); K.H.q = null; shEtki(p, a); d = a.b.join("\n"); }
  else { m.dur = (m.dur || 0) + 1; d = m.kim === "patron" ? sec(["Ayrıntıları yüz yüze konuşuruz. Cevabın ne?", "Kısa keseyim, bana net bir cevap lazım", "Uzun uzun yazışacak vaktim yok. Evet mi, hayır mı?"]) : sec(["Sayın müşterimiz, işleminiz için bağlantıya tıklamanız yeterlidir", "Süreniz dolmak üzere, lütfen bağlantıyı açın"]); }
  S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: m.kim, y: S.yas, m: "", ben: metin, ok: true, c: null, d, bitti: true }); telBudama(); kaydet(); ciz(); return d;
}
function cevapla(m, i, metin) {
  if (m.bitti || m.c != null) return;
  const p = typeof m.kim === "number" ? kisi(m.kim) : null, sab = MESAJ_SABLON.find((x) => x.id === m.sab), L = !sab ? null : sab.v ? (sab.v[m.v] || {}).s : sab.s;
  if (metin && m.sab !== "sh") { i = cevapEsle(m, metin); if (i === -1 && (m.dur || 0) < 4) return cevapGecistir(m, metin); if (i === -1) i = m.sec.length - 1; } const yaz = metin || m.sec[i];
  const once = anlik(), yakOnce = p ? p.yakinlik : null;
  let d = null; m.c = i < 0 ? 0 : i; if (metin) m.yaz = metin; if (p) S.bu["tly" + p.id] = (S.bu["tly" + p.id] || 0) + 1;
  try {
    if (p && (m.sab === "sh" || !L || i < 0)) { const K = shKisi(p); if (m.q) K.H.q = m.q; const a = shCevap(K, yaz); shEtki(p, a); d = a.b.join("\n"); }
    else if (L && L[i]) { d = L[i].f(p); if (d && p) { d = telKoy(p, d); const K = shKisi(p); K.H.q = null; K.H.n++; } }
    else if (!p) d = m.kim === "patron" ? "Tamam, not aldım" : null;
  } catch (e) { d = null; }
  m.bitti = true; const ar = S.tel.m.filter((x) => sohbetAnahtar(x) === sohbetAnahtar(m)); if (ar.length && ar[ar.length - 1] !== m && ar.includes(m)) { m.gec = 1; S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: m.kim, y: S.yas, m: "", ben: yaz, ok: true, c: null, d: d || null, bitti: true }); } else m.d = d || null;
  const fark = [];
  if (p && p.yakinlik !== yakOnce) fark.push(`Yakınlık ${p.yakinlik > yakOnce ? "+" : "−"}${Math.abs(Math.round(p.yakinlik - yakOnce))}`);
  for (const k2 of Object.keys(STATAD)) { const df = S.st[k2] - once[k2]; if (df) fark.push(`${STATAD[k2]} ${df > 0 ? "+" : "−"}${Math.abs(df)}`); }
  if (S.para !== once.para) fark.push(`${S.para > once.para ? "+" : "−"}${tl(Math.abs(S.para - once.para))}`);
  if (fark.length) tost(fark.join(" · "), "sade");
  olumKontrol(); rozetKontrol(); hedefKontrol();
  kaydet(); ciz(); sayfaYenile(); return d || "";
}
function telRozet() {
  const b = $("telBtn");
  if (!b) return;
  const n = S && !S.olu ? okunmamis() : 0;
  b.hidden = !S || S.yas < 12;
  const r = b.querySelector(".sayi");
  r.textContent = n > 9 ? "9+" : n;
  r.hidden = !n;
}
