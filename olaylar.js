/* ÖMÜR — yıllık rastgele olaylar.
   k: koşul · w: ağırlık · b: başlık · m: metin · s: seçenekler [{ a: düğme, f: sonuç (kayda düşen metni döndürür) }]
   s yoksa olay kendiliğinden olur: f metni döndürür ve günlüğe düşer.
   Yardımcılar oyun.js'tedir: st, para, fx, tl, kayit, aile, canli, yakin, hastalikEkle, hapse, adSec, rnd, sec, sans. */

const OLAYLAR = [
  /* ---------- Bebeklik ve çocukluk ---------- */
  { id: "ilk-adim", w: 3, k: (s) => s.yas === 1, f: () => { st("mutluluk", 4); return "İlk adımlarını attın. Annenle baban videoya çekip bütün aileye gönderdi."; } },
  { id: "ilk-soz", w: 3, k: (s) => s.yas === 2, f: () => { st("zeka", 2); return sec(["İlk kelimen \"mama\" oldu.", "İlk kelimen \"baba\" oldu.", "İlk kelimen \"hayır\" oldu. Ailen bunun bir işaret olduğundan korkuyor.", "İlk kelimen \"çay\" oldu."]); } },
  { id: "suçiçeği", w: 2, k: (s) => s.yas >= 2 && s.yas <= 7 && !s.bayrak.sucicegi, f: () => { S.bayrak.sucicegi = 1; st("saglik", -4); st("mutluluk", -3); return "Suçiçeği çıkardın. Bir hafta kaşınmamak için eldivenle uyudun."; } },
  { id: "parkta", w: 2, k: (s) => s.yas >= 3 && s.yas <= 6, s: [
    { a: "Kaydıraktan baş aşağı kay", f: () => sans(0.3) ? (st("saglik", -5), "Başını çarptın, alnında bir yumurta çıktı.") : (st("mutluluk", 5), "Parktaki bütün çocuklar seni alkışladı.") },
    { a: "Kum havuzunda kale yap", f: () => (st("mutluluk", 3), st("zeka", 1), "Kocaman bir kale yaptın. Bir kedi gelip üstüne yattı.") },
  ], b: "Parkta bir gün", m: () => "Annen seni parka getirdi. Ne yapacaksın?" },
  { id: "bayram-harcligi", w: 3, k: (s) => s.yas >= 4 && s.yas <= 15, f: () => { const n = fx(rnd(3, 25) * 100); para(n); st("mutluluk", 3); return `Bayramda el öptün, ${tl(n)} harçlık topladın.`; } },
  { id: "dis-perisi", w: 1, k: (s) => s.yas >= 5 && s.yas <= 7, f: () => { const n = fx(100); para(n); return `İlk sütdişin düştü. Yastığının altından ${tl(n)} çıktı.`; } },
  { id: "kedi-yavrusu", w: 2, k: (s) => s.yas >= 6 && s.yas <= 13 && !canli("pet").length, b: "Kapının önünde bir kedi yavrusu", m: () => "Apartman kapısının önünde titreyen bir kedi yavrusu buldun.", s: [
    { a: "Eve götür", f: () => { if (sans(0.6)) { kisiEkle({ tip: "pet", tur: "kedi", ad: sec(["Pamuk", "Tekir", "Duman", "Boncuk", "Mırmır", "Zeytin"]), yas: 0, yakinlik: 70 }); st("mutluluk", 8); return "Ailen önce söylendi ama sonra kediyi sevdi. Artık evin bir kedisi var."; } st("mutluluk", -4); return "Annen kediyi kabul etmedi; komşu teyzeye verdiniz."; } },
    { a: "Süt ver ve bırak", f: () => (st("mutluluk", 2), "Yavruya bir kap süt bıraktın. Ertesi gün yine kapıdaydı.") },
  ] },
  { id: "zorba", w: 3, k: (s) => s.yas >= 7 && s.yas <= 15 && s.okul, b: "Okulda zorbalık", m: () => `Sınıftan ${adSec(sec(["E", "K"]))} her teneffüste seninle uğraşıyor.`, s: [
    { a: "Öğretmene söyle", f: () => sans(0.7) ? (st("mutluluk", 3), "Öğretmen velisini çağırdı. Seninle bir daha uğraşmadı.") : (st("mutluluk", -5), "Öğretmen \"Siz anlaşın\" dedi. İşe yaramadı.") },
    { a: "Karşılık ver", f: () => sans(0.5) ? (st("mutluluk", 6), "Kendini savundun. Bütün sınıf sana saygı duymaya başladı.") : (st("saglik", -6), st("mutluluk", -4), "Kavga ettiniz, ikiniz de müdürlüğe gittiniz. Dudağın patladı.") },
    { a: "Görmezden gel", f: () => (st("mutluluk", -3), "Görmezden geldin. Bir süre sonra sıkılıp başkasına sardı.") },
  ] },
  { id: "kopya", w: 2, k: (s) => s.yas >= 10 && s.yas <= 17 && s.okul, b: "Sınavda kopya", m: () => "Yan sıradaki arkadaşın matematik sınavında kopya vermeni istiyor.", s: [
    { a: "Kopya ver", f: () => sans(0.25) ? (S.okul.notu = kis(S.okul.notu - 10), st("mutluluk", -5), "Öğretmen yakaladı. İkinizin de kâğıdı yırtıldı.") : (arkadasEkle(), "Kopya verdin, yakalanmadın. Arkadaşın sana minnettar.") },
    { a: "Reddet", f: () => (st("zeka", 1), "Reddettin. Teneffüste sana küstü ama geçer.") },
  ] },
  { id: "mahalle-maci", w: 2, k: (s) => s.yas >= 8 && s.yas <= 16, b: "Mahalle maçı", m: () => "Sokaktaki çocuklar maç yapıyor, bir kişi eksikler.", s: [
    { a: "Kaleye geç", f: () => (st("saglik", 2), st("mutluluk", 3), sans(0.3) ? "Bir penaltı kurtardın, mahallenin kahramanı oldun." : "Yedi gol yedin ama eğlendin.") },
    { a: "Forvet oyna", f: () => { st("saglik", 3); if (sans(0.15)) { S.bayrak.yetenek = 1; return "Üç gol attın. Oradan geçen bir altyapı hocası adını sordu."; } return "Bir gol attın, top da komşunun camına gitti."; } },
    { a: "Evde kal", f: () => (st("zeka", 1), "Evde kalıp çizgi film izledin.") },
  ] },
  { id: "yaz-kampi", w: 1, k: (s) => s.yas >= 9 && s.yas <= 14, f: () => { st("mutluluk", 5); st("saglik", 2); arkadasEkle(); return "Yazın belediyenin spor kampına gittin, yeni bir arkadaş edindin."; } },
  { id: "deprem-tatbikat", w: 1, k: (s) => s.yas >= 7 && s.yas <= 17, f: () => { st("zeka", 1); return "Okulda deprem tatbikatı yapıldı. Çök, kapan, tutun'u öğrendin."; } },
  { id: "kardes-dogumu", w: 2, k: (s) => s.yas >= 1 && s.yas <= 10 && canli("anne").length && canli("baba").length && aile("anne")[0].yas < 42 && canli("kardes").length < 3, f: () => { const k = kisiEkle({ tip: "kardes", yas: 0, yakinlik: 60 }); st("mutluluk", 2); return `Bir kardeşin oldu: ${k.ad}. Artık ilgi paylaşılıyor.`; } },

  /* ---------- Ergenlik ---------- */
  { id: "ilk-ask", w: 2, k: (s) => s.yas >= 13 && s.yas <= 16 && !s.bayrak.ilkask, b: "İlk aşk", m: () => { S.bayrak.ilkask = adSec(sec(["E", "K"])); return `Sınıftan ${S.bayrak.ilkask} ile göz göze geldiniz. Kalbin pır pır ediyor.`; }, s: [
    { a: "Mektup yaz", f: () => sans(0.45) ? (st("mutluluk", 9), `${S.bayrak.ilkask} mektubuna cevap verdi. Teneffüslerde birlikte simit yiyorsunuz.`) : (st("mutluluk", -7), "Mektubunu bütün sınıf okudu. Bir hafta kimsenin yüzüne bakamadın.") },
    { a: "Kimseye söyleme", f: () => (st("mutluluk", -1), "Sırrını kimseye söylemedin. Yıllar sonra bile aklına geldiğinde gülümseyeceksin.") },
  ] },
  { id: "sigara", w: 2, k: (s) => s.yas >= 14 && s.yas <= 20 && !s.bayrak.sigara, b: "Sigara teklifi", m: () => "Arkadaşların okulun arkasında sigara içiyor, sana da uzattılar.", s: [
    { a: "Bir tane yak", f: () => { if (sans(0.5)) { S.bayrak.sigara = 1; st("saglik", -4); return "Öksürdün ama bıraktırmadılar. Artık sigara içiyorsun."; } st("saglik", -1); return "Bir nefes çektin, midenin bulandığını hissettin. Bir daha denemedin."; } },
    { a: "Hayır de", f: () => (st("saglik", 1), "Reddettin. \"Sen bilirsin\" dediler.") },
  ] },
  { id: "konser", w: 1, k: (s) => s.yas >= 15 && s.yas <= 30, b: "Açık hava konseri", m: () => "Sevdiğin grup şehre konser vermeye geliyor.", s: [
    { a: `Bilet al`, f: () => { const n = fx(1500); para(-n); st("mutluluk", 7); return `${tl(n)} verip konsere gittin. Sesin kısılana kadar şarkı söyledin.`; } },
    { a: "Gitme", f: () => (st("mutluluk", -2), "Evde kalıp konserin videolarını izledin.") },
  ] },
  { id: "ehliyetsiz", w: 1, k: (s) => s.yas >= 15 && s.yas <= 17, b: "Babanın arabası", m: () => "Evde kimse yok, arabanın anahtarı masada duruyor.", s: [
    { a: "Bir tur at", f: () => sans(0.25) ? (st("saglik", -8), para(-fx(20000)), "Park ederken direğe çarptın. Ailen tamir parasını harçlığından kesti.") : (st("mutluluk", 6), "Mahallede bir tur attın. Kimse fark etmedi.") },
    { a: "Dokunma", f: () => "Anahtarı yerinde bıraktın." },
  ] },

  /* ---------- Gençlik ve yetişkinlik ---------- */
  { id: "para-bul", w: 2, k: (s) => s.yas >= 8, b: "Yerde bir cüzdan", m: () => `Kaldırımda içinde ${tl(fx(3000))} olan bir cüzdan buldun. Kimlik de içinde.`, s: [
    { a: "Sahibine ulaştır", f: () => { st("mutluluk", 4); if (sans(0.4)) { const n = fx(1000); para(n); return `Sahibi sana teşekkür etti ve ${tl(n)} hediye verdi.`; } return "Sahibine ulaştırdın. Bir teşekkür mesajı gönderdi."; } },
    { a: "Parayı al", f: () => { para(fx(3000)); S.karma -= 2; return sans(0.15) ? (st("mutluluk", -6), "Parayı aldın ama vicdanın rahat etmedi.") : "Parayı aldın, cüzdanı posta kutusuna attın."; } },
  ] },
  { id: "dugun", w: 2, k: (s) => s.yas >= 6, b: "Akraba düğünü", m: () => "Kuzeninin düğünü var. Davul zurna çalıyor.", s: [
    { a: "Halaya kalk", f: () => (st("mutluluk", 5), st("saglik", 1), sans(0.3) ? "Halayın başını çektin, mendil sende kaldı." : "Halay çektin, ayakların şişti.") },
    { a: "Masada otur", f: () => (st("mutluluk", 1), "Masada oturup pilav yedin.") },
  ] },
  { id: "komsu", w: 2, k: (s) => s.yas >= 12, b: "Komşu kapıda", m: () => "Alt kattaki yaşlı komşun pazar çantalarını taşıyamıyor.", s: [
    { a: "Yardım et", f: () => { st("mutluluk", 3); S.karma += 2; return sans(0.3) ? "Yardım ettin. Ertesi gün kapına bir tepsi börek geldi." : "Çantaları yukarı taşıdın, dua aldın."; } },
    { a: "Görmezden gel", f: () => (S.karma -= 1, "Kulaklığını takıp geçtin.") },
  ] },
  { id: "kripto", w: 2, k: (s) => s.yas >= 18 && s.para > fx(20000), b: "Kripto para fırsatı", m: () => "Bir arkadaşın yeni çıkan bir kripto paranın \"kesin uçacağını\" söylüyor.", s: [
    { a: "Birikiminin yarısını yatır", f: () => { const n = Math.round(S.para / 2); para(-n); const r = Math.random(); if (r < 0.15) { para(n * 6); st("mutluluk", 12); return `Coin gerçekten uçtu! ${tl(n)} yatırdın, ${tl(n * 6)} çektin.`; } if (r < 0.45) { para(Math.round(n * 1.3)); st("mutluluk", 3); return "Biraz kazandın, zamanında çıktın."; } st("mutluluk", -12); return `Coin sıfırlandı. ${tl(n)} buhar oldu.`; } },
    { a: "Biraz yatır", f: () => { const n = fx(5000); para(-n); if (sans(0.3)) { para(n * 3); return `${tl(n * 3)} kazandın, bir akşam yemeği ısmarladın.`; } return `${tl(n)} kaybettin ama ders aldın.`; } },
    { a: "Uzak dur", f: () => "Uzak durdun. Arkadaşın bir daha bu konuyu açmadı." },
  ] },
  { id: "trafik", w: 1.4, k: (s) => s.yas >= 16, f: () => { const ag = sans(0.2); st("saglik", ag ? -rnd(15, 30) : -rnd(3, 8)); st("mutluluk", -4); if (ag && typeof hsYat === "function") hsYat({ ad: "Trafik kazası", top: 8, iyi: 25, agri: 75 }); return ag ? "Ağır bir trafik kazası geçirdin ve hastaneye kaldırıldın." : "Hafif bir trafik kazası atlattın, boynun bir süre ağrıdı."; } },
  { id: "deprem", w: 0.5, k: (s) => s.yas >= 3, f: () => { if (sans(0.15)) { st("saglik", -rnd(10, 25)); st("mutluluk", -10); return "Şiddetli bir deprem oldu. Enkaz altından kurtarıldın; hayatta kalmak bir mucizeydi."; } st("mutluluk", -5); return "Bir deprem oldu. Gece sokakta, battaniyelere sarılı bekledin."; } },
  { id: "patron-mesai", w: 3, k: (s) => s.is && !s.is.yarim, b: "Fazla mesai", m: () => "Patronun hafta sonu ofise gelmeni istiyor. Ücreti \"sonra konuşulacak\".", s: [
    { a: "Git", f: () => (S.is.perf = kis(S.is.perf + 8), st("mutluluk", -4), "Hafta sonunu ofiste geçirdin. Patronun bunu not etti.") },
    { a: "Kibarca reddet", f: () => sans(0.3) ? (S.is.perf = kis(S.is.perf - 8), "Patronun yüzünü astı.") : (st("mutluluk", 2), "Ailenle vakit geçirdin. Patronun anlayış gösterdi.") },
  ] },
  { id: "is-arkadasi", w: 2, k: (s) => s.is, f: () => { arkadasEkle(); return "İş yerinde yeni bir arkadaş edindin; öğle yemeklerini birlikte yiyorsunuz."; } },
  { id: "isten-ikramiye", w: 1.5, k: (s) => s.is && s.is.perf > 70, f: () => { const n = Math.round(S.is.maas * fx(1) * rnd(1, 3)); para(n); st("mutluluk", 5); return `Yıl sonu performans ikramiyesi aldın: ${tl(n)}.`; } },
  { id: "kumar-teklif", w: 1, k: (s) => s.yas >= 18, b: "Okey masası", m: () => "Kahvede okey oynuyorlar. Masada para dönüyor.", s: [
    { a: "Otur, oyna", f: () => { const n = fx(rnd(5, 40) * 100); if (sans(0.45)) { para(n); return `Üst üste iki el bitirdin, ${tl(n)} kazandın.`; } para(-n); return `Bu akşam şans senden yana değildi: ${tl(n)} kaybettin.`; } },
    { a: "Sadece çay iç", f: () => (st("mutluluk", 1), "Kenarda oturup çay içtin, el kibiriyle laf attın.") },
  ] },
  { id: "akraba-borc", w: 1.5, k: (s) => s.yas >= 22 && s.para > fx(50000), b: "Akraba borç istiyor", m: () => `Uzaktan bir kuzenin ${tl(fx(30000))} borç istiyor. "Ay sonu öderim" diyor.`, s: [
    { a: "Ver", f: () => { para(-fx(30000)); if (sans(0.5)) { para(fx(30000)); st("mutluluk", 2); return "Kuzenin borcunu tam zamanında ödedi."; } st("mutluluk", -5); return "Aylar geçti, kuzenin telefonlarını açmıyor."; } },
    { a: "Bahane bul", f: () => (st("mutluluk", -1), "\"Şu an sıkışığım\" dedin. Bayramda biraz soğuk davrandı.") },
  ] },
  { id: "hediye-piyango", w: 0.6, k: (s) => s.yas >= 18, f: () => { const n = fx(rnd(2, 8) * 1000); para(n); return `Bir markette çekilişe katıldın ve ${tl(n)} değerinde alışveriş çeki kazandın.`; } },
  { id: "spor-sakat", w: 1, k: (s) => s.yas >= 14 && s.yas <= 50 && (s.bu.spor || (s.beden && s.beden.spor)), f: () => { st("saglik", -6); return "Spor yaparken bileğini burktun. Bir ay alçıda kaldı."; } },
  { id: "gurbet", w: 1, k: (s) => s.yas >= 20 && s.yas <= 40, b: "Yurt dışı teklifi", m: () => "Almanya'daki bir akraban, yanında iş olduğunu ve gelirsen kalacak yer verebileceğini söylüyor.", s: [
    { a: "Git, birkaç yıl çalış", f: () => { const n = fx(rnd(400, 900) * 1000); para(n); st("mutluluk", -6); if (S.is) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); } return `İki yıl gurbette çalışıp ${tl(n)} biriktirdin ve memlekete döndün. Sılayı çok özledin.`; } },
    { a: "Memleketimde kalırım", f: () => (st("mutluluk", 2), "Teşekkür edip kalmaya karar verdin.") },
  ] },
  { id: "iftar", w: 1.5, k: (s) => s.yas >= 6, f: () => { st("mutluluk", 3); return sec(["Ramazan'da komşular iftara çağırdı; pide kuyruğunda yarım saat bekledin.", "Kurban Bayramı'nda bütün aile büyükannenin evinde toplandı.", "Yılbaşında ailecek tombala oynadınız; çinko sende çıktı."]); } },
  { id: "ayrilik-teklif", w: 1.5, k: (s) => canli("sevgili").length && canli("sevgili")[0].yakinlik < 35, b: "Kriz", m: () => `${canli("sevgili")[0].ad} artık eskisi gibi olmadığınızı söylüyor.`, s: [
    { a: "Bir şans daha iste", f: () => { const p = canli("sevgili")[0]; if (sans(0.5)) { yakin(p, 25); return `${p.ad} bir şans daha vermeyi kabul etti.`; } ayril(p); st("mutluluk", -10); return `${p.ad} kararlıydı. Ayrıldınız.`; } },
    { a: "Ayrılalım", f: () => { const p = canli("sevgili")[0]; ayril(p); st("mutluluk", -5); return `${p.ad} ile yollarınızı ayırdınız.`; } },
  ] },
  { id: "aldatma", w: 0.8, k: (s) => canli("es").length && canli("es")[0].yakinlik < 45, b: "Şüphe", m: () => `${canli("es")[0].ad} geceleri telefonunu ters çevirip bırakıyor.`, s: [
    { a: "Yüzleş", f: () => { const p = canli("es")[0]; if (sans(0.4)) { yakin(p, -25); st("mutluluk", -15); return `${p.ad} seni aldattığını itiraf etti. Eviniz buz gibi.`; } yakin(p, -8); return `${p.ad} kırıldı: \"Bana güvenmiyor musun?\"`; } },
    { a: "Daha çok ilgi göster", f: () => { const p = canli("es")[0]; yakin(p, 15); return `${p.ad} ile hafta sonu bir kaçamak yaptınız. Aranız düzeldi.`; } },
  ] },
  { id: "cocuk-basari", w: 1.5, k: (s) => canli("cocuk").some((c) => c.yas >= 7 && c.yas <= 18), f: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 7 && c.yas <= 18)); yakin(c, 5); st("mutluluk", 5); return `${c.ad} ${sec(["karnesini takdirle getirdi", "okulun satranç turnuvasını kazandı", "okul korosunda solo söyledi", "bilim fuarında birinci oldu"])}. Gururlandın.`; } },
  { id: "cocuk-para", w: 1.5, k: (s) => canli("cocuk").some((c) => c.yas >= 18 && c.yas <= 30), b: "Çocuğun para istiyor", m: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 18 && c.yas <= 30)); S._c = c.id; return `${c.ad} ${sec(["araba almak", "düğün masrafları", "yüksek lisans", "iş kurmak"])} için ${tl(fx(150000))} istiyor.`; }, s: [
    { a: "Ver", f: () => { const c = kisi(S._c); para(-fx(150000)); yakin(c, 15); return `${c.ad} çok sevindi, sana sarıldı.`; } },
    { a: "Kendi ayakların üstünde dur", f: () => { const c = kisi(S._c); yakin(c, -10); return `${c.ad} biraz bozuldu ama anladı.`; } },
  ] },
  { id: "torun", w: 1, k: (s) => canli("cocuk").some((c) => c.evli && c.yas >= 25 && c.yas <= 40 && (c.torunlar || []).length < 3), f: () => { const c = sec(canli("cocuk").filter((c) => c.evli && c.yas >= 25 && c.yas <= 40 && (c.torunlar || []).length < 3)); const t = torunDogdu(c); return { m: `${c.ad} bir bebek sahibi oldu; adını ${t.ad} koydular. Artık ${S.torun > 1 ? S.torun + " torunun" : "bir torunun"} var.`, t: "iyi" }; } },
  { id: "emekli-kahve", w: 2, k: (s) => s.yas >= 62, f: () => { st("mutluluk", 2); return sec(["Parkta yaşıtlarınla tavla oynadın; mars yapmadan eve dönmedin.", "Torunlara örgü ördün, kazakların kolları uzun geldi.", "Cami avlusunda arkadaşlarla gençlik hatıralarını anlattınız.", "Muhtarla mahallenin sorunlarını konuştun; çözüm bulunmadı."]); } },
  { id: "yasli-dusme", w: 1.5, k: (s) => s.yas >= 70, f: () => { st("saglik", -rnd(5, 12)); return "Banyoda kayıp düştün. Kalçan ağrıyor, artık bastonla yürüyorsun."; } },
  { id: "doktor-kontrol", w: 1, k: (s) => s.yas >= 50, b: "Kontrol zamanı", m: () => "Aile hekimin genel bir check-up yaptırmanı öneriyor.", s: [
    { a: "Yaptır", f: () => { const h = S.hastalik.find((h) => !h.bilinen); if (h) { h.bilinen = 1; return `Tahliller bir şey gösterdi: ${hastalikAd(h.id)}. Erken yakalandı.`; } st("saglik", 2); return "Her şey yolunda çıktı. Doktor \"tuzu azaltın\" dedi."; } },
    { a: "Gerek yok", f: () => "Kendini iyi hissettiğini söyleyip gitmedin." },
  ] },
  { id: "miras-uzak", w: 0.3, k: (s) => s.yas >= 25, f: () => { const n = fx(rnd(100, 1500) * 1000); para(n); return `Hiç tanımadığın uzak bir akraban vefat etti ve sana ${tl(n)} miras bıraktı.`; } },
  { id: "hirsiz", w: 1, k: (s) => s.yas >= 18 && s.para > fx(10000), f: () => { const n = Math.min(S.para, fx(rnd(2, 20) * 1000)); para(-n); st("mutluluk", -5); return `Evine hırsız girdi; ${tl(n)} değerinde eşya ve nakit gitti.`; } },
  { id: "gonullu", w: 1, k: (s) => s.yas >= 16, b: "Gönüllülük", m: () => "Bir dernek, fidan dikme etkinliği için gönüllü arıyor.", s: [
    { a: "Katıl", f: () => (st("mutluluk", 4), st("saglik", 1), S.karma += 3, "Hafta sonu 40 fidan diktin. Ellerin toprak oldu, için ferahladı.") },
    { a: "Bu sefer değil", f: () => "Katılmadın." },
  ] },
];

/* ================= Ek olaylar ================= */
const arabaVar = () => S.varlik.some((v) => v.tip === "araba");
const kiraci = () => !S.evde && !S.varlik.some((v) => v.tip === "ev") && !(S.okul && S.okul.tur === "uni");
const ogrenci = (s) => s.okul && ["ilk", "orta", "lise"].includes(s.okul.tur);

OLAYLAR.push(
  /* ---------- Çocukluk ---------- */
  { id: "kayboldun", w: 1.5, k: (s) => s.yas >= 3 && s.yas <= 6, f: () => { st("mutluluk", -3); return "Pazarda annenin elini bıraktın ve kayboldun. Anonsla seni buldular; dondurma alınca ağlaman geçti."; } },
  { id: "musamere", w: 2, k: (s) => s.yas >= 5 && s.yas <= 10, b: "23 Nisan gösterisi", m: () => "Okuldaki 23 Nisan gösterisinde sana şiir okuma görevi verildi.", s: [
    { a: "Sahneye çık", f: () => sans(0.35 + S.st.zeka / 300) ? (st("mutluluk", 6), "Şiiri tek hata yapmadan okudun. Annen ön sırada ağladı.") : (st("mutluluk", -4), "İkinci kıtada her şeyi unuttun; öğretmenin fısıldayarak kurtardı.") },
    { a: "Hasta numarası yap", f: () => (st("mutluluk", -1), "Sabah \"karnım ağrıyor\" dedin. Kimse inanmadı ama gitmedin.") },
  ] },
  { id: "sunnet", w: 3, k: (s) => s.cins === "E" && s.yas >= 6 && s.yas <= 9 && !s.bayrak.sunnet, f: () => { S.bayrak.sunnet = 1; const n = fx(rnd(5, 30) * 1000); para(n); st("mutluluk", 2); return `Sünnet düğünün yapıldı. Prens kıyafetiyle at arabasına bindin, takılarla ${tl(n)} topladın.`; } },
  { id: "bisiklet", w: 2, k: (s) => s.yas >= 6 && s.yas <= 11 && !s.bayrak.bisiklet, b: "Bisiklet", m: () => "Doğum gününde bir bisiklet aldın. Yardımcı tekerlekleri çıkaralım mı?", s: [
    { a: "Çıkar, sür", f: () => { S.bayrak.bisiklet = 1; if (sans(0.4)) { st("saglik", -3); return "Üç kez düştün, dizlerin yara bere içinde kaldı. Dördüncüde öğrendin."; } st("mutluluk", 6); return "İlk denemede pedalı çevirdin; bütün sokağı turladın."; } },
    { a: "Biraz daha bekle", f: () => "Yardımcı tekerlekler bir yaz daha takılı kaldı." },
  ] },
  { id: "karne", w: 3, k: (s) => ogrenci(s) && s.okul.notu != null, f: () => {
    const n = S.okul.notu;
    if (n >= 85) { st("mutluluk", 5); const h = fx(1500); para(h); return `Karneni takdirle aldın. Ailen ödül olarak ${tl(h)} verdi.`; }
    if (n >= 70) { st("mutluluk", 2); return "Karnende teşekkür belgesi vardı."; }
    if (n < 40) { st("mutluluk", -5); return "Karnende zayıflar vardı. Akşam yemeği çok sessiz geçti."; }
    return "Karnen idare eder geldi. \"Daha iyisini yapabilirsin\" dediler.";
  } },
  { id: "kar-tatili", w: 1.2, k: (s) => ogrenci(s), f: () => { st("mutluluk", 4); return "Kar yağışı yüzünden okullar üç gün tatil edildi. Kardan adam yaptın, kızakla kaydın."; } },
  { id: "dede-koyu", w: 1.5, k: (s) => s.yas >= 6 && s.yas <= 13, f: () => { st("saglik", 2); st("mutluluk", 4); return sec(["Yaz tatilini dedenlerin köyünde geçirdin; inek sağmayı öğrendin.", "Yazı babaannenin yanında geçirdin; her sabah tereyağlı bazlama yedin.", "Köyde ağaca tırmanıp dut yedin; üstün başın mor oldu."]); } },
  { id: "kardes-kavga", w: 2, k: (s) => s.yas >= 5 && s.yas <= 17 && canli("kardes").length, b: "Kardeş kavgası", m: () => { const k = sec(canli("kardes")); S._k = k.id; return `${k.ad} senin odana girip eşyalarını karıştırmış.`; }, s: [
    { a: "Bağır", f: () => { const k = kisi(S._k); yakin(k, -8); return `${k.ad} ile bağırıştınız; annen ikinizi de cezalandırdı.`; } },
    { a: "Konuşarak çöz", f: () => { const k = kisi(S._k); yakin(k, 6); return `${k.ad} ile konuştunuz. Ortak bir oyun icat ettiniz.`; } },
    { a: "Annene şikâyet et", f: () => { const k = kisi(S._k); yakin(k, -3); return `Annen ${ek(k.ad, "e")} kızdı. ${k.ad} sana bir hafta \"ispiyoncu\" dedi.`; } },
  ] },
  { id: "oyun-bagimlilik", w: 1.5, k: (s) => s.yas >= 10 && s.yas <= 17, b: "Bilgisayar oyunu", m: () => "Yeni çıkan çevrim içi oyuna gece yarılarına kadar oynuyorsun.", s: [
    { a: "Devam et", f: () => { st("mutluluk", 4); if (S.okul && S.okul.notu != null) S.okul.notu = kis(S.okul.notu - 7); return sans(0.2) ? (st("zeka", 1), "Oyunda sunucunun en iyileri arasına girdin. Notların ise düştü.") : "Gece üçte uyudun, sabah derste uyuklarken yakalandın."; } },
    { a: "Süre sınırı koy", f: () => (st("zeka", 1), "Günde bir saatle sınırladın. Annen gözlerine inanamadı.") },
  ] },
  { id: "yuzme", w: 1, k: (s) => s.yas >= 7 && s.yas <= 13 && !s.bayrak.yuzme, f: () => { S.bayrak.yuzme = 1; st("saglik", 3); return "Belediyenin yüzme kursunda yüzmeyi öğrendin. Artık denizde açılabiliyorsun."; } },

  /* ---------- Ergenlik ---------- */
  { id: "telefon", w: 2, k: (s) => s.yas >= 11 && s.yas <= 14 && !s.bayrak.telefon, b: "Akıllı telefon", m: () => "Sınıfta telefonu olmayan tek kişi sensin.", s: [
    { a: "Ailene yalvar", f: () => { if (sans(S.sinif === "dar" ? 0.3 : 0.7)) { S.bayrak.telefon = 1; st("mutluluk", 7); return "Ailen ikna oldu, ilk telefonuna kavuştun."; } st("mutluluk", -4); return "\"Lise'ye geçince\" dediler."; } },
    { a: "Harçlığını biriktir", f: () => { const n = fx(9000); if (S.para >= n) { para(-n); S.bayrak.telefon = 1; st("mutluluk", 6); return `Harçlıklarınla ${tl(n)} verip ikinci el bir telefon aldın.`; } return "Biriktirmeye başladın ama hedefe daha çok var."; } },
  ] },
  { id: "sivilce", w: 1.5, k: (s) => s.yas >= 13 && s.yas <= 17, f: () => { st("gorunus", -3); st("mutluluk", -2); return "Fotoğraf gününden bir gün önce alnında kocaman bir sivilce çıktı."; } },
  { id: "olimpiyat", w: 1.5, k: (s) => s.yas >= 12 && s.yas <= 17 && s.st.zeka >= 70 && ogrenci(s), b: "Bilim olimpiyatı", m: () => "Öğretmenin seni matematik olimpiyatına hazırlanmaya çağırıyor.", s: [
    { a: "Hazırlan", f: () => { st("zeka", 3); S.hazirlik += 2; if (sans((S.st.zeka - 60) / 60)) { st("mutluluk", 10); return { m: "Ulusal olimpiyatta madalya kazandın! Adın okul panosuna yazıldı.", t: "iyi" }; } return "Finale kalamadın ama çok şey öğrendin."; } },
    { a: "İlgilenmiyorum", f: () => "Kibarca reddettin." },
  ] },
  { id: "dogum-partisi", w: 1.5, k: (s) => s.yas >= 13 && s.yas <= 19, b: "Parti daveti", m: () => "Sınıfın popüler öğrencisi seni doğum günü partisine çağırdı. Ailen geç saate izin vermiyor.", s: [
    { a: "Gizlice git", f: () => sans(0.35) ? (st("mutluluk", -6), "Eve geç geldin ve yakalandın. Bir ay ev hapsi.") : (st("mutluluk", 7), arkadasEkle(), "Gizlice gittin, sabaha kadar eğlendin, yeni bir arkadaş edindin.") },
    { a: "İzin iste", f: () => sans(0.5) ? (st("mutluluk", 5), "Babanın seni 11'de alması şartıyla izin çıktı.") : (st("mutluluk", -2), "İzin çıkmadı.") },
    { a: "Gitme", f: () => "Evde kalıp dizi izledin." },
  ] },
  { id: "viral", w: 1.2, k: (s) => s.yas >= 14 && s.yas <= 35, b: "Viral video", m: () => "Çektiğin komik bir video bir gecede yüz binlerce kez izlendi.", s: [
    { a: "Fırsatı değerlendir, devamını çek", f: () => { if (sans(0.35)) { S.bayrak.unlu = (S.bayrak.unlu || 0) + 1; const n = fx(rnd(20, 120) * 1000); para(n); st("mutluluk", 8); return { m: `Takipçin hızla arttı; reklam anlaşmalarından ${tl(n)} kazandın.`, t: "iyi" }; } st("mutluluk", -2); return "İkinci video kimsenin ilgisini çekmedi. Ün beş dakika sürdü."; } },
    { a: "Videoyu kaldır", f: () => "Videoyu kaldırdın. Ama ekran görüntüleri hâlâ dolaşıyor." },
  ] },
  { id: "siber", w: 1, k: (s) => s.yas >= 12 && s.yas <= 18, b: "Sosyal medyada zorbalık", m: () => "Biri senin hakkında sahte bir hesap açıp alay eden paylaşımlar yapıyor.", s: [
    { a: "Ailene ve okula bildir", f: () => (st("mutluluk", 2), "Okul idaresi hesabın sahibini buldu ve disiplin cezası verdi.") },
    { a: "Hesabını kapat", f: () => (st("mutluluk", -3), "Bir süre sosyal medyadan uzak durdun; kendini biraz yalnız hissettin.") },
  ] },
  { id: "yaz-isi", w: 2, k: (s) => s.yas >= 15 && s.yas <= 18, b: "Yaz işi", m: () => "Mahalledeki dükkân sahibi yaz boyunca yanında çalışmanı istiyor.", s: [
    { a: "Çalış", f: () => { const n = fx(rnd(15, 30) * 1000); para(n); st("mutluluk", -1); return `Yaz boyunca ${sec(["fırında", "manavda", "bir oto tamircisinde", "sahil büfesinde"])} çalışıp ${tl(n)} biriktirdin.`; } },
    { a: "Tatilin tadını çıkar", f: () => (st("mutluluk", 4), "Yazı denizde ve sokakta geçirdin.") },
  ] },
  { id: "dovme", w: 1, k: (s) => s.yas >= 18 && s.yas <= 35 && !s.bayrak.dovme, b: "Dövme", m: () => "Arkadaşın, birlikte dövme yaptırmayı teklif ediyor.", s: [
    { a: "Yaptır", f: () => { S.bayrak.dovme = 1; para(-fx(4000)); if (sans(0.2)) { st("gorunus", -3); return "Dövmeci yazıyı yanlış yazdı. Kolunda artık \"Özgürlüt\" yazıyor."; } st("gorunus", 2); st("mutluluk", 3); return "Bileğine küçük bir dövme yaptırdın; çok yakıştı."; } },
    { a: "Ben almayayım", f: () => "Arkadaşın tek başına yaptırdı." },
  ] },

  /* ---------- Üniversite ve gençlik ---------- */
  { id: "erasmus", w: 2, k: (s) => s.okul && s.okul.tur === "uni" && !s.bayrak.erasmus, b: "Erasmus", m: () => "Bir dönem Avrupa'da okumak için Erasmus'a başvurabilirsin.", s: [
    { a: "Başvur", f: () => { S.bayrak.erasmus = 1; if (sans(0.3 + S.st.zeka / 200)) { para(-fx(60000)); S.bayrak.dil = 1; st("mutluluk", 12); arkadasEkle(); return { m: `Bir dönem ${sec(["Varşova", "Lizbon", "Prag", "Münih", "Valencia", "Bologna"])}'da okudun. Dilin gelişti, dünyan genişledi.`, t: "iyi" }; } return "Dil sınavını geçemedin; başvurun kabul edilmedi."; } },
    { a: "Gerek yok", f: () => "Başvurmadın." },
  ] },
  { id: "staj", w: 2, k: (s) => s.okul && s.okul.tur === "uni" && s.okul.kalan <= 2, b: "Staj", m: () => "Yaz için büyük bir şirkette ücretsiz staj imkânı çıktı.", s: [
    { a: "Kabul et", f: () => { st("zeka", 2); S.uniP = (S.uniP || 0) + 0.5; st("mutluluk", -2); return "Staj boyunca fotokopi çektin ama birkaç önemli insanla da tanıştın."; } },
    { a: "Tatile git", f: () => (st("mutluluk", 5), "Yazı memlekette geçirdin.") },
  ] },
  { id: "ev-arkadasi", w: 2, k: (s) => s.yas >= 18 && s.yas <= 32 && !s.evde && !canli("es").length, b: "Ev arkadaşı", m: () => "Ev arkadaşın bulaşıkları üç gündür yıkamıyor; lavabo dağ gibi.", s: [
    { a: "Konuş", f: () => sans(0.6) ? (st("mutluluk", 2), "Konuştunuz, bir bulaşık takvimi yaptınız.") : (st("mutluluk", -3), "\"Sen de geçen hafta yıkamadın\" dedi. Kavga büyüdü.") },
    { a: "Kendin yıka", f: () => (st("mutluluk", -2), "Yine sen yıkadın. İçinden söylendin.") },
    { a: "Bulaşıkları yatağına koy", f: () => (arkadasEkle(), st("mutluluk", 3), "Ev arkadaşın önce kızdı, sonra güldü. Artık en yakın arkadaşınsınız.") },
  ] },
  { id: "kpss-kurs", w: 1.5, k: (s) => s.yas >= 21 && s.yas <= 35 && s.egitim >= 4 && !s.is, b: "KPSS hazırlığı", m: () => "Bir arkadaşın KPSS kursuna birlikte yazılmayı öneriyor.", s: [
    { a: "Yazıl", f: () => { para(-fx(25000)); S.bu.kpssDers = 1; st("zeka", 2); return "KPSS kursuna yazıldın. Bu yıl memurluk başvurularında şansın daha yüksek."; } },
    { a: "Kendi başıma çalışırım", f: () => (st("zeka", 1), "Evde soru bankası çözmeye başladın.") },
  ] },
  { id: "kiz-isteme", w: 3, k: (s) => s.yas >= 21 && canli("sevgili").some((p) => p.yas >= 20 && p.yakinlik >= 55 && !p.istendi), b: "İsteme", m: () => { const p = canli("sevgili")[0]; S._k = p.id; return S.cins === "E" ? `Ailenle birlikte ${ek(p.ad, "in")} ailesine istemeye gidiyorsunuz. Kahven gelecek.` : `${p.ad} ve ailesi seni istemeye geliyor. Kahveyi sen pişireceksin.`; }, s: [
    { a: "Kahveyi geleneğe uygun yap", f: () => { const p = kisi(S._k); p.istendi = 1; yakin(p, 12); st("mutluluk", 6); return S.cins === "E" ? "Kahvene bir kaşık tuz koymuşlar. Yüzünü buruşturmadan içtin; herkes alkışladı." : `${ek(p.ad, "in")} kahvesine tuz koydun. Yüzünü buruşturmadan içti; herkes güldü.`; } },
    { a: "Biraz daha bekleyelim", f: () => { const p = kisi(S._k); yakin(p, -6); return `${p.ad} biraz bozuldu: \"Ne zaman hazır olacaksın?\"`; } },
  ] },

  /* ---------- Yetişkinlik: ev ve şehir ---------- */
  { id: "kira-artisi", w: 2.5, k: (s) => s.yas >= 19 && kiraci(), b: "Ev sahibi", m: () => "Ev sahibin kirayı iki katına çıkarmak istediğini söyledi.", s: [
    { a: "Kabul et", f: () => { const n = fx(GIDER.kira * 6); para(-n); return `Pazarlık edemedin; bu yıl kiraya fazladan ${tl(n)} gitti.`; } },
    { a: "Yasal sınırı hatırlat", f: () => sans(0.55) ? (st("mutluluk", 2), "Yasal artış oranını gösterdin; ev sahibi geri adım attı.") : (st("mutluluk", -6), para(-fx(15000)), "Ev sahibi tahliye davası açtı. Nakliyeciye para verip başka eve taşındın.") },
    { a: "Taşın", f: () => { para(-fx(20000)); st("mutluluk", -3); return "Daha küçük ama daha ucuz bir eve taşındın."; } },
  ] },
  { id: "komsu-gurultu", w: 2, k: (s) => s.yas >= 18 && !s.evde, b: "Üst kat komşusu", m: () => "Üst kat komşusu her gece yarısı mobilya sürüklüyor.", s: [
    { a: "Kapısını çal", f: () => sans(0.6) ? (st("mutluluk", 3), "Kibarca konuştunuz. Ertesi gün sana bir tabak sarma getirdi.") : (st("mutluluk", -4), "\"Benim evim, istediğimi yaparım\" dedi. Apartman toplantısı kızıştı.") },
    { a: "Süpürge sapıyla tavana vur", f: () => (st("mutluluk", 1), "Tavana üç kez vurdun. Gürültü kesildi, apartman grubunda hakkında konuşuldu.") },
  ] },
  { id: "su-baskini", w: 1, k: (s) => s.varlik.some((v) => v.tip === "ev"), f: () => { const n = fx(rnd(20, 80) * 1000); para(-n); st("mutluluk", -4); return `Tesisat patladı, ev su bastı. Tamirat ${tl(n)} tuttu.`; } },
  { id: "trafik-cezasi", w: 2, k: (s) => s.ehliyet && arabaVar(), b: "Radar", m: () => "Otoyolda hız limitini aştın ve trafik polisi seni çevirdi.", s: [
    { a: "Cezayı kabul et", f: () => { const n = fx(4000); para(-n); return `${tl(n)} hız cezası yedin.`; } },
    { a: "Ağlayıp sızla", f: () => sans(0.2) ? (st("mutluluk", 3), "Polis acıdı, uyarıyla bıraktı.") : (para(-fx(4000)), "Polis hiç etkilenmedi. Ceza yine kesildi.") },
  ] },
  { id: "araba-ariza", w: 2, k: (s) => arabaVar(), f: () => { const n = fx(rnd(8, 45) * 1000); para(-n); return `Arabanın ${sec(["şanzımanı", "triger kayışı", "aküsü", "klimanın kompresörü"])} bozuldu; sanayide ${tl(n)} bıraktın.`; } },
  { id: "dolandirici", w: 2, k: (s) => s.yas >= 25 && s.para > fx(30000), b: "Telefon", m: () => "Biri aradı: \"Ben savcıyım, hesabınız terör soruşturmasında. Paranızı güvenli hesaba aktarın.\"", s: [
    { a: "Telefonu kapat", f: () => (st("zeka", 1), "Telefonu kapatıp numarayı engelledin. Annene de anlattın.") },
    { a: "Söylediklerini yap", f: () => { const n = Math.round(S.para * 0.6); para(-n); st("mutluluk", -15); return { m: `Dolandırıldın! ${tl(n)} bir daha geri gelmedi.`, t: "kotu" }; } },
  ] },
  { id: "kurban", w: 1.5, k: (s) => s.yas >= 25 && s.para > fx(40000), b: "Kurban Bayramı", m: () => "Kurban Bayramı geliyor.", s: [
    { a: "Hisse al", f: () => { para(-fx(18000)); st("mutluluk", 3); S.karma += 2; return "Büyükbaş bir kurbana hisse ortağı oldun, etini komşulara dağıttın."; } },
    { a: "Bağış yap", f: () => { para(-fx(12000)); st("mutluluk", 3); S.karma += 2; return "Bir yardım kuruluşu aracılığıyla vekâletle bağış yaptın."; } },
    { a: "Tatile çık", f: () => { para(-fx(15000)); st("mutluluk", 5); return "Dokuz günlük tatilde güneye gittin; dönüşte trafikte on iki saat kaldın."; } },
  ] },
  { id: "derbi", w: 1.5, k: (s) => s.yas >= 12, b: "Derbi bileti", m: () => "Bir arkadaşın, bu hafta sonu oynanacak derbi için fazladan bir bileti olduğunu söylüyor.", s: [
    { a: "Git", f: () => { para(-fx(3000)); st("mutluluk", sans(0.5) ? 8 : -3); return sec(["Takımın son dakikada kazandı; tribünde sesin kısıldı.", "Takımın kaybetti. Dönüş yolu çok uzun geldi.", "Maç berabere bitti; yine de atmosfere doyamadın."]); } },
    { a: "Evde izle", f: () => (st("mutluluk", 1), "Maçı evde çekirdek eşliğinde izledin.") },
  ] },
  { id: "fal", w: 1.2, k: (s) => s.yas >= 16, f: () => { st("mutluluk", 1); return sec(["Arkadaşın kahve falına baktı: \"Yolun açık, bir kısmet görünüyor.\"", "Falında bir kuş çıktı; \"Haber var\" dediler.", "Falında üç vakte kadar bir para görünüyormuş. Bekliyorsun."]); } },
  { id: "secim", w: 1.2, k: (s) => s.yas >= 18 && (s.dogum + s.yas) % 5 === 3, b: "Seçim günü", m: () => "Bugün seçim var.", s: [
    { a: "Sandığa git", f: () => (st("mutluluk", 2), "Oyunu kullandın; parmağına mürekkep sürdüler.") },
    { a: "Pikniğe git", f: () => (st("mutluluk", 1), "Seçim tatilini piknikte geçirdin. Akşam sonuçları televizyondan izledin.") },
  ] },
  { id: "yarisma", w: 1, k: (s) => s.yas >= 18 && s.yas <= 65 && s.st.zeka >= 55, b: "Bilgi yarışması", m: () => "Televizyondaki bilgi yarışmasına yarışmacı olarak çağrıldın.", s: [
    { a: "Katıl", f: () => { const r = Math.random() + (S.st.zeka - 55) / 100; if (r > 0.95) { const n = fx(1000000); para(n); st("mutluluk", 15); return { m: `Büyük ödül sorusunu bildin! ${tl(n)} kazandın.`, t: "iyi" }; } if (r > 0.5) { const n = fx(rnd(20, 150) * 1000); para(n); st("mutluluk", 6); return `Yedinci soruda çekildin ve ${tl(n)} ile döndün.`; } st("mutluluk", -3); return "Üçüncü soruda elendin. \"Hangi kuş göç etmez\" sorusu hâlâ aklında."; } },
    { a: "Çekinirim", f: () => "Katılmadın." },
  ] },

  /* ---------- İş hayatı ---------- */
  { id: "rakip-teklif", w: 1.5, k: (s) => s.is && !s.is.yarim && s.is.perf >= 60 && (meslekBul(s.is.id).kurum || []).length > 1, b: "İş teklifi", m: () => "Rakip bir kurum, sana daha yüksek maaşla iş teklif ediyor.", s: [
    { a: "Kabul et", f: () => { const m = meslekBul(S.is.id); const yeni = sec(m.kurum.filter((k) => k !== S.is.kurum)); S.is.kurum = yeni; S.is.maas *= 1.25; S.is.perf = 50; st("mutluluk", 5); return { m: `${yeni} bünyesine geçtin; maaşın %25 arttı.`, t: "iyi" }; } },
    { a: "Patronuna söyle, zam iste", f: () => sans(0.5) ? (S.is.maas *= 1.12, "Patronun seni kaybetmemek için zam yaptı.") : (S.is.perf = kis(S.is.perf - 10), "Patronun \"Gidiyorsan git\" dedi. Kaldın ama aranız soğudu.") },
    { a: "Reddet", f: () => (S.is.perf = kis(S.is.perf + 3), "Sadakatini gösterdin.") },
  ] },
  { id: "kuculme", w: 1.2, k: (s) => s.is && !s.is.yarim && !["memur", "ogretmen", "polis", "hakim", "imam", "zabit", "astsubay", "subay"].includes(s.is.id), f: () => { if (S.is.perf >= 55 || sans(0.5)) { st("mutluluk", -2); return "Şirket küçülmeye gitti; birçok arkadaşın işten çıkarıldı. Sen kıl payı kurtuldun."; } const u = S.is.unvan; const n = Math.round(S.is.maas * S.fiyat * 3); para(n); isBirak(); st("mutluluk", -10); return `Şirket küçüldü ve ${u} kadron kapatıldı. ${tl(n)} tazminat aldın.`; } },
  { id: "rusvet", w: 1.5, k: (s) => s.is && ["memur", "polis", "zabit", "hakim"].includes(s.is.id), b: "Zarf", m: () => `Biri masana bir zarf bıraktı: içinde ${tl(fx(200000))} var. Karşılığında dosyasını hızlandırmanı istiyor.`, s: [
    { a: "Zarfı al", f: () => { if (sans(0.3)) { hapse(rnd(2, 5), "rüşvet"); return { m: "Rüşvet operasyonunda yakalandın. Görevinden uzaklaştırılıp tutuklandın.", t: "kotu" }; } para(fx(200000)); S.karma -= 5; return "Zarfı aldın. Kimse bir şey fark etmedi. Şimdilik."; } },
    { a: "Reddet ve tutanak tut", f: () => { S.is.perf = kis(S.is.perf + 8); S.karma += 3; return "Zarfı geri çevirip tutanak tuttun. Amirin seni tebrik etti."; } },
  ] },
  { id: "mobbing", w: 1.2, k: (s) => s.is && !s.is.yarim, b: "Müdürün", m: () => "Yeni müdürün herkesin önünde seni küçük düşürüyor.", s: [
    { a: "İnsan kaynaklarına şikâyet et", f: () => sans(0.5) ? (st("mutluluk", 4), "Şikâyetin dikkate alındı; müdür başka birime gönderildi.") : (S.is.perf = kis(S.is.perf - 10), st("mutluluk", -5), "Şikâyetin dosyada kaldı; müdür daha da yüklendi.") },
    { a: "Sabret", f: () => (st("mutluluk", -6), st("saglik", -2), "Dişini sıktın. Geceleri uyuyamıyorsun.") },
  ] },
  { id: "is-gezisi", w: 1, k: (s) => s.is && !s.is.yarim && s.is.sv >= 1, f: () => { st("mutluluk", 3); return `İş için ${sec(["Frankfurt", "Dubai", "Bakü", "Londra", "Tiflis"])} yolculuğuna çıktın. Toplantılar sıkıcıydı ama otel güzeldi.`; } },

  /* ---------- Aile ve dostlar ---------- */
  { id: "kayinvalide", w: 2, k: (s) => canli("es").length, b: "Kayınvalide", m: () => "Eşinin annesi bir haftalığına size kalmaya geliyor. Haber vermeden.", s: [
    { a: "Güler yüzle karşıla", f: () => { yakin(canli("es")[0], 8); st("mutluluk", -2); return "Bir hafta boyunca her yemeğin tuzunu konuştunuz ama güler yüzünü bozmadın."; } },
    { a: "Bahaneyle kaç", f: () => { yakin(canli("es")[0], -10); st("mutluluk", 2); return "Bir hafta iş seyahati uydurdun. Eşin bunu unutmayacak."; } },
  ] },
  { id: "kefil", w: 1.5, k: (s) => s.yas >= 25 && canli("arkadas").length, b: "Kefillik", m: () => { const p = sec(canli("arkadas")); S._k = p.id; return `${p.ad} bankadan kredi çekecek, kefil olmanı istiyor.`; }, s: [
    { a: "Kefil ol", f: () => { const p = kisi(S._k); yakin(p, 10); if (sans(0.35)) { const n = fx(250000); para(-n); st("mutluluk", -10); return { m: `${p.ad} krediyi ödeyemedi; banka ${tl(n)} için sana geldi.`, t: "kotu" }; } return `${p.ad} kredisini düzenli ödedi. Dostluğunuz pekişti.`; } },
    { a: "Kibarca reddet", f: () => { const p = kisi(S._k); yakin(p, -12); return `${p.ad} kırıldı: \"Dar günde belli olur dost.\"`; } },
  ] },
  { id: "sagdic", w: 1.5, k: (s) => s.yas >= 20 && s.yas <= 45 && canli("arkadas").length, f: () => { const p = sec(canli("arkadas")); yakin(p, 8); st("mutluluk", 4); return `${p.ad} evlendi; düğünde ${S.cins === "E" ? "sağdıç" : "nedime"} sendin.`; } },
  { id: "dogum-gunu", w: 1.5, k: (s) => s.yas >= 8 && (canli("arkadas").length || canli("es").length), f: () => { st("mutluluk", 5); return `Doğum gününde ${canli("es").length ? canli("es")[0].ad : sec(canli("arkadas")).ad} sana sürpriz parti yaptı. Pastanın üstünde ${S.yas} mum vardı; ikisi düştü.`; } },
  { id: "eski-mesaj", w: 1.5, k: (s) => aile("eski").some((p) => p.canli), b: "Gece mesajı", m: () => { const p = sec(aile("eski").filter((p) => p.canli)); S._k = p.id; return `Gece yarısı ${p.ad} yazdı: \"Uyudun mu?\"`; }, s: [
    { a: "Cevap ver", f: () => { const p = kisi(S._k); yakin(p, 10); const es = canli("es")[0] || canli("sevgili")[0]; if (es && sans(0.3)) { yakin(es, -20); return `${es.ad} mesajları gördü. Evde büyük kavga çıktı.`; } return `${p.ad} ile sabaha kadar eski günleri konuştunuz.`; } },
    { a: "Engelle", f: () => (st("mutluluk", 1), "Mesajı görmezden gelip numarayı engelledin.") },
  ] },
  { id: "ebeveyn-bakim", w: 2.5, k: (s) => [...canli("anne"), ...canli("baba")].some((p) => p.yas >= 72), b: "Bakım", m: () => { const p = sec([...canli("anne"), ...canli("baba")].filter((p) => p.yas >= 72)); S._k = p.id; return `${iliskiAd(p)} ${p.ad} artık tek başına yaşayamıyor.`; }, s: [
    { a: "Yanına al", f: () => { const p = kisi(S._k); yakin(p, 20); st("mutluluk", -4); st("saglik", -2); return `${ek(p.ad, "i")} evine aldın. Yorucu ama ona her gün çay demliyorsun.`; } },
    { a: "Bakıcı tut", f: () => { const p = kisi(S._k); const n = fx(300000); para(-n); yakin(p, 6); return `${p.ad} için yıllık ${tl(n)} karşılığında bir bakıcı tuttun.`; } },
    { a: "Huzurevine yerleştir", f: () => { const p = kisi(S._k); yakin(p, -15); return `${ek(p.ad, "i")} huzurevine yerleştirdin. Her ziyarette \"Ne zaman eve gidiyoruz?\" diye soruyor.`; } },
  ] },
  { id: "cocuk-dugun", w: 2, k: (s) => canli("cocuk").some((c) => c.yas >= 24 && c.yas <= 35 && !c.evli), b: "Çocuğun evleniyor", m: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 24 && c.yas <= 35 && !c.evli)); S._k = c.id; S._ke = sec(c.cins === "E" ? ADLAR_K : ADLAR_E); return `${c.ad}, ${S._ke} ile evlenmeye karar verdi! Düğün masraflarına katkı istiyor.`; }, s: [
    { a: `Masrafların hepsini üstlen`, f: () => { const c = cocukEvlen(kisi(S._k), S._ke); para(-fx(600000)); yakin(c, 20); st("mutluluk", 10); return `${ek(c.ad, "in")} düğününde gözyaşlarını tutamadın.`; } },
    { a: "Biraz katkı yap", f: () => { const c = cocukEvlen(kisi(S._k), S._ke); para(-fx(150000)); yakin(c, 8); st("mutluluk", 7); return `${c.ad} evlendi; düğünde halayı sen başlattın.`; } },
    { a: "Kendileri halletsin", f: () => { const c = cocukEvlen(kisi(S._k), S._ke); yakin(c, -8); st("mutluluk", 4); return `${c.ad} sade bir nikâhla evlendi.`; } },
  ] },
  { id: "cocuk-asker", w: 1.5, k: (s) => canli("cocuk").some((c) => c.cins === "E" && c.yas === 21), f: () => { const c = canli("cocuk").find((c) => c.cins === "E" && c.yas === 21); yakin(c, 5); st("mutluluk", 3); return `${ek(c.ad, "i")} askere uğurladınız; konvoyla, davulla. Altı ay sonra tezkeresini aldı.`; } },
  { id: "okul-bulusma", w: 1, k: (s) => s.yas >= 30 && s.yas <= 60 && s.yas % 10 === 0, b: "Mezunlar buluşması", m: () => "Lise sınıfın mezuniyetin yıl dönümü için buluşuyor.", s: [
    { a: "Katıl", f: () => { st("mutluluk", 5); const p = arkadasEkle(); return `Eski sıra arkadaşın ${p.ad} ile yeniden görüşmeye başladınız. Sınıfın yarısının saçı yoktu.`; } },
    { a: "Gitme", f: () => "Gitmedin; fotoğraflara sosyal medyadan baktın." },
  ] },

  /* ---------- Orta yaş ve yaşlılık ---------- */
  { id: "orta-yas", w: 2, k: (s) => s.yas >= 42 && s.yas <= 55 && !s.bayrak.ortaYas, b: "Orta yaş krizi", m: () => { S.bayrak.ortaYas = 1; return "Aynaya baktın ve gençliğinin nereye gittiğini merak ettin."; }, s: [
    { a: "Motosiklet al", f: () => { const q = OTO_ID.mt07, n = fx(q.f), r = otoSetler("mt07")[0].r, y = S.dogum + S.yas; if (S.para < n) return `Gözüne kestirdiğin ${otoAd(q)} ${tl(n)} imiş; paran yetmedi, kask almakla yetindin.`; para(-n); S.varlik.push({ tip: "araba", tur: "motor", mod: "mt07", mt: 0, set: 0, ad: otoAd(q), renk: r[1], deger: n / S.fiyat, yil: y, my: y }); st("mutluluk", 8); return `${r[0]} bir ${otoAd(q)} aldın. Eşin dostun gülüyor, sen çok mutlusun.`; } },
    { a: "Gitar kursuna yazıl", f: () => { para(-fx(15000)); st("mutluluk", 6); st("zeka", 1); return "Gitar kursuna yazıldın; altı ayda üç akor öğrendin."; } },
    { a: "Maratona hazırlan", f: () => { st("saglik", 8); st("mutluluk", 4); return "Bir yıl antrenman yapıp İstanbul Maratonu'nu koştun. Bitiş çizgisinde ağladın."; } },
  ] },
  { id: "dis-agrisi", w: 1.5, k: (s) => s.yas >= 20, f: () => { const n = fx(rnd(3, 15) * 1000); para(-n); st("saglik", -2); return `Dişin ağrıdı; kanal tedavisi ${tl(n)} tuttu.`; } },
  { id: "umre", w: 1.2, k: (s) => s.yas >= 45 && s.para > fx(300000) && !s.bayrak.umre, b: "Umre", m: () => "Bir arkadaşın birlikte umreye gitmeyi teklif ediyor.", s: [
    { a: "Git", f: () => { S.bayrak.umre = 1; para(-fx(120000)); st("mutluluk", 8); return "Umreye gittin; dönüşte bütün akrabalara zemzem ve hurma dağıttın."; } },
    { a: "Bu yıl olmaz", f: () => "Başka bir yıla erteledin." },
  ] },
  { id: "hobi-bahce", w: 1.5, k: (s) => s.yas >= 50, b: "Hobi bahçesi", m: () => "Şehrin dışında küçük bir hobi bahçesi kiralayabilirsin.", s: [
    { a: "Kirala", f: () => { para(-fx(20000)); st("mutluluk", 6); st("saglik", 3); return sec(["Domatesin bu yıl çok güzel oldu; bütün apartmana dağıttın.", "Biber, patlıcan, fasulye ektin; yarısını kargalar yedi.", "Bahçeye bir çardak kurdun, hafta sonları orada çay içiyorsun."]); } },
    { a: "Balkonda saksı yeter", f: () => (st("mutluluk", 2), "Balkona fesleğen ve sardunya diktin.") },
  ] },
  { id: "unutkanlik", w: 1.5, k: (s) => s.yas >= 68, f: () => { st("zeka", -rnd(1, 3)); return sec(["Gözlüğünü ararken kafandaymış.", "Ocakta çaydanlığı unuttun; komşu kapını çaldı.", "Torununun adını iki kere yanlış söyledin."]); } },
  { id: "vasiyet", w: 1.5, k: (s) => s.yas >= 70 && !s.bayrak.vasiyet, b: "Vasiyet", m: () => "Notere gidip vasiyetini yazmayı düşünüyorsun.", s: [
    { a: "Yaz", f: () => { S.bayrak.vasiyet = 1; st("mutluluk", 3); return "Vasiyetini yazdın. İçin rahatladı."; } },
    { a: "Daha erken", f: () => "\"Daha çok vaktim var\" dedin." },
  ] },
  { id: "torun-bakim", w: 2, k: (s) => s.yas >= 55 && (s.torun || 0) > 0, f: () => { st("mutluluk", 5); st("saglik", -1); return sec(["Bütün hafta torunlara baktın; akşam dizlerin tutmadı ama yüzün gülüyordu.", "Torununa bisiklet sürmeyi öğrettin.", "Torununla parkta güvercinleri besledin."]); } },
  { id: "emekli-ikramiye", w: 2, k: (s) => s.emekli, f: () => { const n = fx(4000); para(n); return `Bayramda emekli ikramiyesi yattı: ${tl(n)}. Torunlara harçlık oldu.`; } },
);

/* ---------- Yetenek, hobi ve para olayları ---------- */
const hobiV = (id) => (S.hobi && S.hobi[id]) || 0;
OLAYLAR.push(
  { id: "yetenek-kesif", w: 5, k: (s) => s.yetenek && !s.yetenek.bilinen && s.yas >= 6 && s.yas <= 14, f: () => {
    const y = S.yetenek; y.bilinen = true; S.hobi[y.id] = Math.max(hobiV(y.id), 8 + y.guc * 4); st("mutluluk", 5);
    if (y.id === "futbol") S.bayrak.yetenek = 1;
    return { muzik: "Müzik öğretmenin, flütü bir kez dinleyip çaldığını görünce ailene \"Bu çocuğun kulağı var\" dedi.", resim: "Resim dersinde yaptığın çizim okulun panosuna asıldı. Öğretmenin \"Bu çocukta yetenek var!\" dedi.", yazi: "Kompozisyonun sınıfta yüksek sesle okundu; edebiyat öğretmenin seni yazmaya teşvik etti.", yemek: "Annene yardım ederken yaptığın börek, misafirlerden \"Bunu kim yaptı?\" sorusunu getirdi.", satranc: "Dedenle oynadığın satrançta onu üç kez üst üste yendin. Dedenin gözleri doldu.", futbol: "Beden eğitimi öğretmenin, okul maçında seni izledikten sonra bir kulübün altyapısına önerdi." }[y.id];
  } },
  { id: "dugun-calma", w: 2, k: (s) => hobiV("muzik") >= 40 && s.yas >= 15, b: "Düğünde çalar mısın?", m: () => `Komşunun kızı evleniyor; düğünde ${S.bayrak.alet || "enstrüman"} çalmanı istiyorlar.`, s: [
    { a: "Kabul et", f: () => { const n = fx(rnd(3, 6) * 1000 * (1 + hobiV("muzik") / 50)); para(n); st("mutluluk", 5); S.hobi.muzik = Math.min(100, hobiV("muzik") + 3); return sans(0.8) ? `Düğünü coşturdun; halay hiç bitmedi. ${tl(n)} bahşiş topladın.` : `Ortasında bir telin koptu ama doğaçlamayla kurtardın. ${tl(n)} kazandın.`; } },
    { a: "Utanırım", f: () => "Kibarca reddettin; düğünde masada oturup alkışladın." },
  ] },
  { id: "yetenek-yarisma", w: 1.2, k: (s) => hobiV("muzik") >= 60 && s.yas >= 16 && s.yas <= 35 && !s.bayrak.tvYarisma, b: "Ses yarışması", m: () => "Televizyondaki bir ses yarışmasının seçmeleri senin şehrine geliyor.", s: [
    { a: "Seçmelere katıl", f: () => { S.bayrak.tvYarisma = 1; const p = 0.15 + (hobiV("muzik") - 60) / 80 + (S.st.gorunus - 50) / 300; if (sans(p)) { S.bayrak.unlu = 1; st("mutluluk", 15); para(fx(250000)); return { m: "Jüriyi ayağa kaldırdın ve finale kadar gittin! Artık sokakta tanınıyorsun.", t: "iyi" }; } st("mutluluk", -4); return "Jüri \"Sesin güzel ama bir şey eksik\" dedi. İlk turda elendin."; } },
    { a: "Bana göre değil", f: () => "Yarışmayı evden izledin; \"Ben daha iyi söylerdim\" dedin." },
  ] },
  { id: "sergi", w: 1.5, k: (s) => hobiV("resim") >= 50 && s.yas >= 18, b: "Kişisel sergi", m: () => `Bir galeri, tablolarından bir sergi açmayı teklif ediyor. Masraflar ${tl(fx(20000))}.`, s: [
    { a: "Sergiyi aç", f: () => { para(-fx(20000)); const adet = Math.max(0, Math.round(rnd(0, 6) * hobiV("resim") / 70)); const n = adet * fx(rnd(8, 30) * 1000 * (hobiV("resim") / 50)); para(n); st("mutluluk", adet ? 9 : -3); return adet ? { m: `Sergin ilgi gördü; ${adet} tablon satıldı, ${tl(n)} kazandın.`, t: "iyi" } : "Sergiye gelenler beğendi ama kimse tablo almadı."; } },
    { a: "Henüz hazır değilim", f: () => "Tablolarını atölyede biriktirmeye devam ettin." },
  ] },
  { id: "roman", w: 1.5, k: (s) => hobiV("yazi") >= 55 && !s.bayrak.roman && s.yas >= 18, b: "Romanın bitti", m: () => "Yıllardır üzerinde çalıştığın roman sonunda bitti. Ne yapacaksın?", s: [
    { a: "Yayınevlerine gönder", f: () => { if (sans(0.25 + (hobiV("yazi") - 55) / 60)) { S.bayrak.roman = 1; const n = fx(rnd(40, 150) * 1000); para(n); st("mutluluk", 14); return { m: `Bir yayınevi romanını kabul etti! ${tl(n)} avans aldın; kitabın vitrinlerde.`, t: "iyi" }; } st("mutluluk", -5); return "Yedi yayınevinden ret mektubu geldi. Dosyayı çekmeceye kaldırdın."; } },
    { a: "Kendi parayla bastır", f: () => { para(-fx(45000)); S.bayrak.roman = 1; st("mutluluk", 6); return sans(0.15) ? { m: "Kendi bastırdığın roman sosyal medyada keşfedildi ve ikinci baskıya girdi!", t: "iyi" } : "Romanını kendi paranla 500 adet bastırdın. Çoğunu akrabalara imzaladın."; } },
  ] },
  { id: "yemek-yarisma", w: 1.2, k: (s) => hobiV("yemek") >= 50 && s.yas >= 18 && s.yas <= 50 && !s.bayrak.yemekTv, b: "Yemek yarışması", m: () => "Televizyondaki yemek yarışmasına başvurman için arkadaşların ısrar ediyor.", s: [
    { a: "Başvur", f: () => { S.bayrak.yemekTv = 1; if (sans(0.2 + (hobiV("yemek") - 50) / 70)) { const n = fx(500000); para(n); st("mutluluk", 14); return { m: `Final yemeğinde jüriyi ağlattın ve yarışmayı kazandın! Büyük ödül ${tl(n)}.`, t: "iyi" }; } st("mutluluk", 2); return "İlk haftalarda elendin ama şefin mutfak taktikleri ufkunu açtı."; } },
    { a: "Evde pişirmek yeter", f: () => "Yarışma yerine pazar kahvaltılarına odaklandın." },
  ] },
  { id: "satranc-turnuva", w: 1.5, k: (s) => hobiV("satranc") >= 35 && s.yas >= 8, b: "Satranç turnuvası", m: () => "Şehrinde açık bir satranç turnuvası düzenleniyor.", s: [
    { a: "Katıl", f: () => { const p = 0.1 + (hobiV("satranc") - 35) / 90 + (S.st.zeka - 50) / 250; st("zeka", 1); if (sans(p)) { rozetVer("satranc"); const n = fx(15000); para(n); st("mutluluk", 10); S.hobi.satranc = Math.min(100, hobiV("satranc") + 5); return { m: `Turnuvayı kazandın! Kupa ve ${tl(n)} ödül eve geldi.`, t: "iyi" }; } return sec(["Beşinci turda bir çocuğa mat oldun.", "Turnuvayı ilk ona girerek bitirdin.", "Son turda vezirini hediye ettin; üçüncü oldun."]); } },
    { a: "Bu sefer değil", f: () => "Turnuvaya katılmadın; maçları internetten izledin." },
  ] },
  { id: "hobi-terk", w: 1.5, k: (s) => s.yas >= 25 && Object.values(s.hobi || {}).some((v) => v >= 20) && (s.is || canli("cocuk").length), f: () => { const [k] = Object.entries(S.hobi).sort((a, b) => b[1] - a[1])[0]; S.hobi[k] = Math.max(0, S.hobi[k] - 5); return `İş güç derken ${YETENEKLER.find((y) => y.id === k).ad} için hiç vakit kalmadı; biraz paslandın.`; } },
  { id: "banka-arama", w: 1.5, k: (s) => s.yas >= 20 && s.mevduat === 0 && s.para > fx(100000), b: "Bankadan telefon", m: () => `Müşteri temsilcin aradı: "${tl(S.para)} nakdiniz vadesiz hesapta boşta duruyor, vadeliye almak ister misiniz?"`, s: [
    { a: "Yarısını vadeliye al", f: () => { const n = Math.round(S.para / 2); para(-n); S.mevduat += n; return `${tl(n)} vadeli hesaba geçti.`; } },
    { a: "Kalsın", f: () => "\"Ben düşüneyim\" deyip kapattın." },
  ] },
  { id: "borsa-tuyo", w: 1.2, k: (s) => s.yas >= 22 && s.para > fx(50000), b: "Hisse tüyosu", m: () => "Bir arkadaşın kulağına eğildi: \"Şu hisse yarın uçacak, kimseye söyleme.\"", s: [
    { a: () => `${tl(fx(40000))} yatır`, f: () => { const n = fx(40000); para(-n); if (sans(0.35)) { const k = Math.round(n * rnd(15, 40) / 10); para(k); return { m: `Tüyo doğru çıktı! ${tl(k)} geri aldın.`, t: "iyi" }; } const k = Math.round(n * rnd(2, 6) / 10); para(k); st("mutluluk", -4); return `Hisse ertesi gün tavan değil, taban oldu. Elinde ${tl(k)} kaldı.`; } },
    { a: "Bulaşma", f: () => "Tüyoyu dinleyip geçtin. Ertesi gün hisse düştü; içinden şükrettin." },
  ] },
  { id: "ev-sahibi-sevinc", w: 1, k: (s) => s.krediler && s.krediler.some((k) => k.tur === "konut" && k.n <= 2), f: () => { st("mutluluk", 3); return "Konut kredinin bitmesine az kaldı; banka ekstresine artık gülümseyerek bakıyorsun."; } },
);
