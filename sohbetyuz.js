"use strict";
/* Yüz yüze konuşmalar: evin içinde, mahallede, kişi sayfasında ve buluşmada.
   Telefondaki sohbetle aynı motoru kullanır (sohbet.js); ne dersen ona göre cevap gelir, aynı konu bir daha açılmaz. */

/* ================= yüz yüze söylenenler ================= */
const SH_TEKRAR_YUZ = ["Az önce de söyledin, duydum", "Aynı yere döndük, farkında mısın?", "Tamam tamam, anladım", "Sen bugün biraz dalgınsın", "Plak takıldı galiba. Hadi başka bir şey anlat"];
const SH_BITIR_YUZ = {
  "*": ["Lafa daldık, saat kaç olmuş. Sonra devam ederiz", "Benim ufak bir işim var, yine konuşuruz", "Güzel konuştuk. Kaldığımız yeri unutma", "Hadi seni de tuttum, sonra devam ederiz"],
  aile: ["Ocağa bir bakayım {h}, sonra yine otururuz", "Hadi {h}, sen işine bak. Güzel konuştuk"], es: ["Çayı tazeleyeyim, sonra kaldığımız yerden devam ederiz", "Sabaha kadar konuşuruz böyle. Hadi biraz dinlen"],
  kucuk: ["Tamam, ben şimdi oynamaya gidiyorum!", "Çok konuştuk, bacağım uyuştu", "Sonra yine konuşalım mı? Söz ver"], genc: ["Tamam {h}, ben odama geçiyorum", "Bu kadar ciddi konuşma bana bir hafta yeter", "Kulaklığımı takıyorum, sonra konuşuruz"], eski: ["Konuşmak iyi geldi. Kendine iyi bak"],
};
{
  const Y = {
    selam: ["Selam! Gel otur, ne var ne yok?#nasil", "Merhaba! Keyfin yerinde mi?#nasil", "Oo, buyur. Nasılsın bugün?#nasil", "Selam! Tam da canım sohbet çekmişti. Anlat, nasılsın?#nasil"],
    s_nasil: ["İyiyim, çok şükür. Sen nasılsın?#nasil", "Bugün keyfim yerinde. Sende ne var ne yok?#nasil", "Biraz yorgunum ama iyiyim. Sen?#nasil", "Sen sorunca daha iyi oldum. Sen nasılsın?#nasil"],
    s_neyap: ["Gördüğün gibi, oyalanıyorum. Sen ne yapıyorsun?#neyap", "Hiç, düşünüyordum öyle. Sen?#neyap", "Biraz nefes alıyorum. Senin günün nasıl gidiyor?#gun"],
    s_nerede: ["Karşındayım ya, daha nerede olayım", "Buradayım işte. Sen iyi misin?"],
    tesekkur: ["Lafı mı olur", "Ne demek, her zaman", "Rica ederim. Sen olsan sen de yapardın"], veda: ["Tamam, görüşürüz", "Hadi kolay gelsin sana", "Olur, kendine dikkat et"], gece: ["İyi geceler, güzel uyu", "Hadi dinlen, yorulmuşsundur"], gunaydin: ["Günaydın! Kahveni içtin mi?", "Günaydın, erkencisin bugün"],
    ozledim: ["Ben de seni. İyi ki geldin", "Buradayım işte. Ben de özlemişim", "Ne iyi ettin de söyledin. Ben de"], seviyorum: ["Ben de seni. Durduk yere duygulandırdın", "Ben de seni seviyorum. Yüzüm kızardı şimdi", "Gel buraya. Ben de"],
    gulme: ["Gülünce gözlerin kısılıyor senin", "Güldürdüysem ne mutlu", "Bak nasıl da güldün, iyi geldi", "Dur, ben de güleceğim şimdi"], iltifat: ["Utandırdın beni", "Sen de az değilsin", "Bunu bir daha söyle, tam duyamadım"], gurur: ["Bunu senden duymak başka", "Dur, gözüme bir şey kaçtı"], s_begendin: ["Çok beğendim, yalan yok", "Yakışmış, gözüm takıldı"],
    h_uzgun: ["Yüzünden belli. Ne oldu, anlatmak ister misin?#dert", "Gel otur şöyle. Ne sıktı canını?#dert"], h_mutlu: ["Yüzün gülüyor zaten! Neye sevindin?#kutla", "Ne güzel, bana da bulaştı"], s_sesin: ["Bir şeyim yok, dalmışım sadece"], s_ozledin: ["Özlemez miyim. Her gün görsem yine özlerim", "Çok. Belli etmemeye çalışıyordum"],
    ozur: ["Tamam, geçti gitti. Gel, barışalım", "Söylemen yetti. Kırgın değilim"], saskin: ["Ben de öyle baktım kaldım", "Yüzünü görmelisin şu an"],
  };
  for (const [k, L] of Object.entries(Y)) if (SH_SOZ[k]) SH_SOZ[k].yuz = L;
}
/* aranız soğukken açılan konular (telefonda da çıkar) */
SH_KONU.push(
  ["sg-mesafe", "aile ask ark kardes genc", (p) => p.yakinlik < 28, "Son zamanlarda pek konuşmuyoruz, farkındasın değil mi?", [["Haklısın, özür dilerim", "Özür yeter mi bilmem ama… Teşekkür ederim", 6], ["Ben de bunu konuşmak istiyordum", "İyi. O zaman dinliyorum", 4], ["Sen de hiç sormadın ki", "Bak işte, yine aynı yere geldik", -2]]],
  ["sg-kirgin", "aile ask ark kardes", (p) => p.yakinlik < 28, "Sana bir süredir kırgınım. Söylemesem daha kötü olacaktı", [["Ne yaptım, anlat bana", "En çok, yanımda olmadığın gün kırıldım. Şimdi sordun ya, biraz hafifledi", 6], ["Farkındayım, telafi etmek istiyorum", "Büyük laflar istemem. Ara sıra hâlimi sorsan yeter", 5], ["Abartıyorsun bence", "Abartmıyorum. Ama tamam, kapatalım bu konuyu", -4]]],
  ["sg-eski", "ark kardes ask", (p) => p.yakinlik < 28, "Eskiden her şeyimizi birbirimize anlatırdık. Ne oldu bize?", [["Hayat araya girdi. Yeniden başlayalım", "Olur. Yavaş yavaş ama, acele etmeden", 6], ["Hâlâ anlatabilirsin", "Bir gün anlatırım belki. Bunu duymak iyi geldi", 4], ["Büyüdük herhalde", "Büyümek uzaklaşmak demek mi illa", 0]]],
  ["sg-cay", "aile ark kardes", (p) => p.yakinlik < 28, "Çay koydum. İki bardak. Oturursan oturursun", [["Oturuyorum, şekerim bir", "Hatırlıyorum bir olduğunu", 6], ["Barış çayı mı bu?", "Adını koyma, iç işte", 5], ["Şimdi olmaz", "Peki. Soğur o zaman", -2]]],
  ["sg-kucuk", "kucuk", (p) => p.yakinlik < 28, "Sen bana küs müsün?", [["Hayır canım, hiç küs değilim", "O zaman niye oynamıyorsun benimle?", 5], ["Biraz yorgundum, özür dilerim", "Tamam. Yorgunluğun geçince söyle", 6], ["Büyüklerin işi var", "Hep işiniz var", -3]]],
);
/* ================= mahalle: yeni konular ================= */
{
  const E = {
    "Dedikoducu teyze": [
      ["Dün akşam sizin kapının önünde bir kurye bekledi, tam on dakika!", [["Pizza geç gelmişti, o yüzden.", "Hah! Ben de kargodur dedim, yanılmışım. Not alayım.", 3], ["Süre mi tutuyorsun teyze?", "Dizi reklama girmişti, elim boştu.", 2], ["Bir dahaki sefere sana da söyleriz.", "Sucuklu olsun. Kimseye söylemem.", 5]]],
      ["Alt sokaktaki düğüne çağırmadılar beni. Ben de camdan izledim!", [["Ayıp etmişler, seni unutmak olur mu?", "Olmaz! Pastanın kaç katlı olduğunu bile saydım.", 4], ["Halayı kaçırmışsın yani.", "Kaçırmadım, balkonda tek başıma çektim.", 4], ["Belki tanımıyorlardır seni.", "Beni tanımayan mı var bu mahallede?", -1]]],
      ["Yaşlandım, kulağım ağır duyuyor diyorlar. Yan daireyi hâlâ duyuyorum ama!", [["Seçici duyuyorsun sen.", "Ayol ne güzel söyledin, kızıma da böyle diyeceğim.", 4], ["Doktora bir görün istersen.", "Gittim, \"maşallah\" dedi. Bir daha gitmedim.", 2], ["Yan dairede ne oluyormuş?", "Kedi almışlar, adını da insan adı koymuşlar. Tövbe tövbe!", 4]]]],
    "Emekli öğretmen": [
      ["Hâlâ sabah yedide uyanıyorum. Zil çalacak sanıyorum.", [["Alışkanlık işte hocam.", "Kırk yıllık zil, kulaktan kolay çıkmıyor.", 2], ["Özlüyor musunuz okulu?", "Gürültüsünü bile özlüyorum. Bunu kimseye söylemem.", 5], ["Ben o saatte yeni yatıyorum.", "Belli, gözlerinin altı ders programı gibi.", 1]]],
      ["Torunum bana telefon kullanmayı öğretiyor. Bir öğretmen için zor iş, öğrenci olmak.", [["Kaç alırdınız kendinize?", "Yüz üzerinden kırk. Ama gayretim tam.", 4], ["Takılırsanız bana gelin hocam.", "Gelirim. Ekran bir döndü, üç gündür yan duruyor.", 5], ["Torun sabırlı mı bari?", "Benden sabırsız! Kulağını çekemiyorum da.", 3]]],
      ["Tuttuğum defterleri buldum. İlk yılımdan. Yazım ne güzelmiş.", [["Ne yazıyordu içinde?", "\"Bugün bir çocuk okumayı söktü, ben ağladım.\" Bu kadar.", 5], ["Kitap olur onlardan.", "Olur mu dersin? İlk okuru sen olursun o zaman.", 5], ["Şimdi kimse deftere yazmıyor.", "Yazmıyor. Hatırlamıyor da zaten.", 1]]]],
    "Genç çift": [
      ["Mobilya kurduk dün gece. Üç vida arttı. Sence sorun olur mu?", [["Üstüne oturmayın yeter.", "Oturduk bile. Ses geldi ama ayaktayız.", 3], ["Bizde de artmıştı, hâlâ sağlam.", "Oh! Eşime söyleyeceğim, bana kızgındı.", 4], ["Kılavuza baktınız mı?", "Kılavuz mu vardı?", 2]]],
      ["Kedi mi alsak köpek mi, bir türlü anlaşamadık.", [["İkisi de olmaz mı?", "Biz de onu diyecektik ama birinden duymak istedik!", 4], ["Kedi, ev küçükse.", "Bir oy kedi. Skor iki bir oldu.", 3], ["Önce bir çiçeğe bakın.", "Üçüncü çiçeğimiz bu. İlk ikisini konuşmayalım.", 3]]],
      ["Dün ilk kavgamızı ettik. Çorapların katlanma şekli yüzünden.", [["Kim haklı çıktı?", "Hiçbirimiz. Artık çorapları katlamıyoruz.", 4], ["Güzel kavgaymış, ucuz atlatmışsınız.", "Daha kötüsü de mi var?", 3], ["Bu daha başlangıç.", "Bunu herkes gülerek söylüyor, korkuyorum.", 0]]]],
    "Öğrenci evi": [
      ["Üç gündür makarna yiyoruz. Bugün sosunu değiştirdik, bayram gibi.", [["Akşam bize gelin, çorba var.", "Çorba mı? Üçümüz de geliyoruz, kaşıklarımız hazır!", 5], ["Ben de öyle geçirdim o yılları.", "Demek ki hayatta kalınıyor. Umut verdin.", 3], ["Biraz sebze yiyin.", "Ketçap domates sayılıyor mu?", 1]]],
      ["Çamaşır makinesi bozuldu, küvette yıkıyoruz. Köpük tavana değdi.", [["Bizim makineyi kullanın bugün.", "Ciddi misin? Üç torba var ama… İki diyelim.", 5], ["Ne kadar deterjan koydunuz?", "Kutunun üstünde yazıyordu ama kutu ıslaktı.", 3], ["Tavanı da yıkamış oldunuz.", "Ev sahibine böyle anlatacağım!", 3]]],
      ["Bütlere kaldım. Annem \"olsun\" dedi, sesi hiç olsun der gibi değildi.", [["Çalışırsan yaz da geçer, büt de.", "Bunu duvara yazıyorum.", 3], ["Ben de kalmıştım, bak hayattayım.", "Vallahi mi? Kaç dersten?", 4], ["Anneni sen ara bir.", "Haklısın. Şimdi arıyorum, ağlamazsam iyidir.", 4]]]],
    "Huysuz amca": [
      ["Gazeteyi yine yırtık bırakmışlar. Bulmacanın yarısı yok!", [["Bende bugünkü var, buyur.", "Bulmacasını çözmedin değil mi? Aferin.", 5], ["Yarısını çöz, yarısını hayal et.", "Benimle dalga mı geçiyorsun? Fena fikir değil ama.", 2], ["Telefondan çözülüyor artık.", "Kalemin sesini de çıkarıyor mu o telefon?", 0]]],
      ["Doktor yürüyüş yap dedi. Yürüyorum, ama kimseye de selam vermek zorunda değilim!", [["Bana verdin ama.", "Öksürdüm, o selam değildi.", 3], ["Birlikte yürüyelim istersen.", "Hızlı yürürüm ben, yetişemezsin. Yarın sekizde.", 5], ["Doktoru dinliyorsun yani.", "Dinlemiyorum, tesadüf.", 2]]],
      ["Apartmana yeni zil takmışlar. Kuş sesi çıkarıyor. Kuş muyuz biz?", [["Eskisi daha kötüydü.", "Eskisi en azından zil gibi çalıyordu.", 0], ["Sizin kata farklı ses koyalım.", "Karga olsun. Gelen anlasın.", 5], ["Sabahları güzel oluyor bence.", "Sabah altıda kapına dayanayım da gör güzelliği.", 1]]]],
    "Kalabalık aile": [
      ["Dördünün de ayakkabı numarası aynı gün değişti. Matematik bu, eksiye gidiyoruz.", [["Bizde küçülenler var, getireyim.", "Allah gönlüne göre versin. Kutusuyla mı?", 5], ["Sırayla giysinler.", "Denedik! Üçü tek ayakla geldi okuldan.", 3], ["Taksit yapıyorlar artık.", "Taksitin de taksiti var bizde.", 1]]],
      ["Evde sessizlik oldu mu korkuyorum. Sessizlik iyi haber değil bizde.", [["Şimdi sessiz mi?", "Değil. Çok şükür kırılıyor bir şeyler.", 4], ["Bir gün hepsi uslanır.", "O gün de ağlarım herhalde, yazık bana.", 4], ["Kulaklık tak sen de.", "Taktım, kulaklığı yedi en küçüğü.", 2]]],
      ["Bugün en büyüğü bana \"yorulmuşsun, sen otur\" dedi. Çayı da getirdi.", [["Emeğin karşılığı bu işte.", "Çay şekersizdi ama hayatımın en tatlısıydı.", 5], ["Bir şey isteyecektir.", "İstedi! Akşam maça gidecekmiş. Olsun, gitsin.", 3], ["Diğer üçü ne yaptı?", "Diğer üçü çayı döktü.", 3]]]],
    "Mahallenin bakkalı": [
      ["Bir çocuk geldi, elli kuruşla üç şey istedi. Verdim tabii.", [["Zarar etmişsin.", "Yirmi yıl sonra gelir öder, hep öyle olur.", 3], ["Ben de öyle alırdım senden.", "Bilmem mi! Hâlâ bir sakız borcun var.", 5], ["Üçü neymiş?", "Leblebi tozu, sakız, bir de benim kalemim.", 4]]],
      ["Terazinin ayarı bozuldu. Şimdi herkes kazançlı çıkıyor, ben hariç.", [["Dur, ben bir kilo daha alayım.", "Ha ha! Sen de fırsatçısın.", 3], ["Ustası var tanıdığım, söylerim.", "Söyle, çayı benden.", 4], ["Belki hep bozuktu.", "Aman yüksek sesle söyleme!", 2]]],
      ["Gece kapatınca bir ses geliyor dükkândan. Fare mi, hayalet mi bilmem.", [["Kedi alın dükkâna.", "Aldım. Üç gündür uyuyor, sucuk da eksildi.", 4], ["Hayalet veresiye mi istiyor?", "İsterse yazarız, bizde ayrım yok.", 5], ["Dolabın motorudur.", "Sen de hiç eğlenceli değilsin.", 0]]]],
    "Gece çalışan hemşire": [
      ["Gündüz uyumaya çalışıyorum ama üst kat tam o saatte matkap çalıştırıyor.", [["Konuşayım mı ben onlarla?", "Konuşursan sana ömür boyu tansiyon ölçerim.", 5], ["Kulak tıkacı dene.", "Denedim, alarmı da duymadım, nöbete geç kaldım.", 2], ["Matkap hiç bitmez zaten.", "Bir daire, kaç delik ister? Merak ettim artık.", 3]]],
      ["Yaşlı bir hasta her gece bana aynı fıkrayı anlatıyor. Her gece gülüyorum.", [["Çok güzel bir şey bu.", "O gülüyor diye gülüyorum. Sonra gerçekten komik geliyor.", 5], ["Fıkra neymiş?", "Bir gün anlatırım, sonu hep değişiyor.", 3], ["Sıkılmıyor musun?", "Bir gece anlatmadı, asıl o gece zordu.", 4]]],
      ["Otuz saattir ayaktayım. Az önce kapıya kartımı değil, ekmeği okuttum.", [["Git uyu hemen, bekletme.", "Gidiyorum. Ekmek yine de açmadı kapıyı.", 3], ["Bir kahve ısmarlayayım.", "Kahve değil yastık ısmarla. Şaka, sağ ol.", 5], ["Ben de markette televizyon kumandası verdim bir kere.", "Oh, yalnız değilmişim!", 4]]]],
    "Kedici abla": [
      ["Üç yavru buldum kömürlükte. Gözleri daha yeni açılmış.", [["Süt alayım mı?", "İnek sütü olmaz, yavru maması lazım. Ama kalbin yeter.", 4], ["Birini ben sahiplenebilirim.", "Gerçekten mi? Tekir olan sana benziyor zaten!", 5], ["Anneleri nerede?", "Akşam geldi, bana tısladı, sonra yanıma oturdu.", 4]]],
      ["Biri mama kabını çöpe atmış yine. İnsan niye yapar bunu?", [["Yenisini ben alırım.", "Çelik olsun, onu atamazlar. Çok sağ ol.", 5], ["Kapıya bir not asalım.", "Yazdım. Altına \"kediler de okuyor\" diye ekledim.", 4], ["Belki pislendi diye.", "Kap yıkanır, çöpe atılmaz.", -1]]],
      ["Sarman veterinerde uslu durmuş. Doktor \"bu kedi mi?\" dedi.", [["Senin yanında aslan kesiliyor.", "Aynen! Dışarıda melek, evde sultan.", 4], ["Aşıları tamam mı?", "Tamam. Bir tek benimki eksik, unutmuşum.", 3], ["Veteriner ne kadar tuttu?", "Sorma. O ay ben makarna, o ciğer yedi.", 3]]]],
    "Yeni taşınan": [
      ["Çöp hangi gün çıkıyor burada? Üç torbayla balkonda yaşıyorum.", [["Akşam sekizden sonra, köşeye.", "Kurtardın beni! Balkonu geri aldım.", 4], ["Bilmiyorum, ben de hep şaşırırım.", "O zaman birlikte öğreneceğiz.", 2], ["Dedikoducu teyzeye sor, o bilir.", "Sordum. Üç kişinin hayatını öğrendim, çöpü öğrenemedim.", 5]]],
      ["Yukarıdaki ev çok sessiz. Eski evimde duvardan radyo gelirdi, alışamadım.", [["Sıkılırsan kapımı çal.", "Çalarım, sonra pişman olma.", 5], ["Bekle, matkap başlar yakında.", "Aman! Tamam, sessizlik güzelmiş.", 4], ["Sessizlik iyidir.", "İyidir de insan kendi sesini duyuyor.", 1]]],
      ["Eski mahallemden getirdiğim fidanı nereye diksem dersin?", [["Parkın köşesi boş, birlikte dikelim.", "Olur! Adını da mahallenin adı koyarız.", 5], ["Önce saksıda dursun, alışsın.", "Benim gibi yani. Haklısın.", 4], ["Belediyeye sormak lazım.", "Doğru, bir fidan için üç dilekçe.", 1]]]],
    esnaf: [
      ["Bir müşteri geldi, yarım saat baktı, \"güzelmiş\" deyip çıktı.", [["Dönüp gelir o, içine sinmiştir.", "Üç yıldır dönecek diye bekliyorum birini.", 3], ["Güzelmiş demesi de bir şey.", "Kasaya güzelmiş girmiyor ki!", 2], ["Ben de öyle yapıyorum bazen.", "Sen yap, sen başkasın.", 3]]],
      ["Oğlan dükkânı devralmak istemiyor. \"Uzaktan çalışacağım\" diyor.", [["Kendi yolunu çizsin bırak.", "Çizsin de, arada bir uğrasın bari.", 4], ["Zanaat değerli, bir gün anlar.", "Ben de babama öyle demiştim. Bak neredeyim.", 4], ["Dükkânı uzaktan açsın o zaman.", "Ha ha! Kepenk internetle kalkmıyor.", 3]]],
      ["Elektrik faturasını görünce ışıkları kapattım, mum ışığında sattım. Romantik oldu.", [["Müşteri artmıştır.", "İki sevgili geldi, bir şey almadı.", 3], ["Bizimki de fena geldi bu ay.", "Demek ki yalnız değilim, dertleşiriz.", 3], ["Güneş paneli tak.", "Takalım da güneş parayla gelmiyor mu yakında?", 2]]]],
    cocuk: [
      ["Bizim öğretmen bugün gülmekten sandalyeden düştü!", [["Ne yaptınız ona?", "Biz yapmadık! Tahtaya kendi resmini çizmiş, benzememiş.", 4], ["Umarım bir yeri acımamıştır.", "Acımadı, bir daha düştü hatta.", 3], ["Sen de derste gülüyor musun?", "Ben hep gülüyorum, sorun o.", 3]]],
      ["Ağaca çıktım, inemiyordum. Sonra düştüm, inmiş oldum.", [["Dizin kanıyor mu?", "Kanıyordu, üstüne yaprak koydum. Doktor gibi.", 4], ["Bir daha çıkarken bana seslen.", "Tamam! Sen altta dur, yumuşak görünüyorsun.", 5], ["Ağaca çıkılmaz.", "Kediler çıkıyor ama.", 0]]],
      ["Benim dedem eskiden denizciymiş. Bence korsanmış ama söylemiyor.", [["Bir gözü kapalı mı bakıyor?", "Evet! Uyurken ikisi de kapalı!", 5], ["Hazine haritası var mı?", "Çekmecede eski bir kâğıt var… Bakkal listesi olabilir.", 4], ["Denizcilik de güzel iş.", "Ama korsanlık daha güzel.", 2]]]],
    musteri: [
      ["Kırk yıldır aynı masada otururum. Masa benden önce emekli oldu, bacağını değiştirdiler.", [["Sana da bir ayar lazım mı?", "Benim bacak da gıcırdıyor, bir baksınlar.", 4], ["Kırk yılda neler gördün kim bilir.", "Bir gün otur, anlatayım. Çaylar senden.", 5], ["Hiç başka yere geçmedin mi?", "Bir gün geçtim, yanlış kapıdan çıktım.", 3]]],
      ["Bugün maçı radyodan dinleyeceğiz. Televizyondakinden daha heyecanlı oluyor.", [["Gerçekten mi, neden?", "Top kaleye hep yakın sanıyorsun!", 4], ["Ben özetini izlerim.", "Özetle hayat mı yaşanır?", 0], ["Bana da yer ayırın.", "Sobanın yanı senin. Rakip takımı tutma yeter.", 5]]],
      ["Doktor çayı günde üçe indir dedi. Bardağı büyüttüm.", [["Doktor bunu duymasın.", "Doktor da burada içiyor, arkanda.", 5], ["Sağlığın için dinle bence.", "Dinliyorum. Dinlerken de içiyorum.", 2], ["Şekeri bırak bari.", "Şekeri bıraktım, ikinci bardağı bırakamadım.", 3]]]],
  };
  for (const [k, L] of Object.entries(E)) if (MH3_SOHBET[k]) MH3_SOHBET[k].push(...L);
}
/* herkesin açabileceği mahalle konuları: kişinin kendi konuları bitince sıra bunlara gelir */
const MH3_GENEL = [
  ["Sular yarın kesilecekmiş, duydun mu? Kovaları doldurdum ben.", [["Duymadım, iyi ki söyledin.", "Çaydanlığı da doldur, asıl o lazım.", 4], ["Her seferinde kesilmiyor ki.", "Doldurmazsam kesilir, tecrübeyle sabit.", 2], ["Bizde depo var, gelin alın.", "Eksik olma. Altın değerinde komşusun.", 5]]],
  ["Hava bir garip bugün. Sabah mont, öğlen tişört, akşam yine mont.", [["Ben hepsini üst üste giydim.", "Soğan gibi! En akıllıca o.", 4], ["Yağmur gelecek galiba.", "Dizim de öyle diyor, dizim hiç yanılmaz.", 3], ["Bana hep aynı geliyor.", "Gençlik işte. Kemiklerin daha konuşmuyor.", 1]]],
  ["Parktaki banklardan birini boyamışlar. Yazı da asmamışlar, arkama bak.", [["Çizgi çizgi olmuş, yakışmış.", "Moda bu demek ki. Peki, öyle diyelim.", 4], ["Kolonyayla çıkar o.", "Denerim. Olmazsa hep yüzüm dönük gezeceğim.", 3], ["İyi ki sen oturmuşsun önce.", "Ne demek iyi ki! Ha ha, haklısın.", 3]]],
  ["Sokağa hız kesici koymuşlar, iki saatte üç kişi küfretti.", [["İyi olmuş, çocuklar oynuyor burada.", "Aynen, ben de öyle dedim.", 4], ["Ben de zıpladım üstünden.", "Kahvem döküldü benim, gömlek gitti.", 3], ["Dilekçe verelim, kaldırsınlar.", "Dilekçeyle gelmişti zaten!", 0]]],
  ["Akşamları şu köşede biri saz çalıyor. Kim olduğunu bilen yok.", [["Dinledim, çok güzel çalıyor.", "Dün pencereyi açıp uyudum. En iyi uykum oldu.", 4], ["Belki bizim apartmandan biridir.", "Yoksa sen misin? Gözünü kaçırdın bak!", 4], ["Biraz geç saatte çalıyor.", "Haklısın ama kıyamıyorum söylemeye.", 1]]],
  ["Mahalleye yeni bir ağaç dikmişler. Adını bilen çıkmadı.", [["Ihlamurdur o.", "Üç yıl sonra çay yaparız öyleyse.", 4], ["Adını biz koyalım.", "\"Şükrü\" olsun. Eski muhtarın adı.", 5], ["Tutmaz o burada.", "Sen de amma karamsarsın, sulayalım bari.", -1]]],
  ["Asansör yine bozuk. Beşinci kata çıkarken hayatımı düşündüm.", [["Üçüncü katta mola ver.", "Verdim. Komşu çay ikram etti, bir saat kaldım.", 5], ["Spor olur bak.", "Spor olsa eşofman giyerdim.", 2], ["Yönetime söyledin mi?", "Söyledim. O da merdivende kalmış.", 3]]],
  ["Bir çocuk bana \"kaç yaşındasın\" dedi. Söyledim. \"Hâlâ mı\" dedi.", [["Çocuk işte, içinden geleni söylüyor.", "Söylüyor ama aynaya baktırdı bana.", 3], ["Yaşını hiç göstermiyorsun.", "İki saattir duyduğum en güzel söz!", 5], ["Bana da sormuştu.", "Sana ne dedi? Yok yok, söyleme.", 3]]],
  ["Komşu teyze herkese reçel dağıtmış. Bana incir düştü.", [["Bana da gül reçeli geldi.", "Değişelim mi? Şaka, şaka. Aslında değil.", 4], ["Boş kavanozu dolu geri verilir, unutma.", "Bilmem mi! Kurabiye yaptım, biraz yandı.", 4], ["Şekeri fazla kaçırmamak lazım.", "Doktor gibi konuşma, ağzımın tadı kaçtı.", 0]]],
  ["Dün elektrik gidince bütün sokak balkona çıktı. Yıldız gördük yıllar sonra.", [["En güzel akşamdı.", "Keşke haftada bir gitse. Buzdolabı duymasın.", 5], ["Ben uyudum, hiç fark etmedim.", "Kaçırdın! Karşı balkon türkü söyledi.", 2], ["Telefonların ışığı bozdu biraz.", "Doğru, bir de şarjlar bitince asıl güzel oldu.", 3]]],
];
/* konuşacak yeni konu kalmayınca söz sana geçer */
const YY_SENDE = ["Buyur, bugün sen anlat, ben dinleyeyim.", "Bende haber bitti. Sende ne var?", "Oo, kimleri görüyorum. Nasılsın bakalım?", "Tam da birini arıyordum lafa. Ne yapıyorsun?", "Hoş geldin. Yüzün gülüyor bugün, hayırdır?"], YY_SENDE_C = ["Selam! Ne yapıyorsun?", "Sana bir şey soracağım!", "Oynayacak mıyız, konuşacak mıyız?"];
const YY_SENDE_A = ["Gel yanıma otur, bugün sen anlat", "Gözlerin uykulu bakıyor. İyi misin?", "Bana bir şey mi söyleyeceksin?", "Bugün ne oynadın bakalım?"];
const YY_SEN = ["İyiyim, sen nasılsın?", "Bugün çok yoruldum", "Eski bir anını anlat", "Hava ne güzel bugün", "Biraz canım sıkkın", "Bana bir fıkra anlat", "İşler nasıl gidiyor?", "Geçerken uğradım"];
const YY_GULE = ["Güle güle, yine beklerim.", "Hadi selametle.", "Görüşürüz, eksik olma.", "Sana da kolay gelsin.", "Yolun açık olsun.", "Uğra yine, laflarız."], YY_ACYUZ = ["Gel otur şöyle. Ne var ne yok sende?#nasil", "Yüzünü özlemişim. Günün nasıl geçti?#gun", "Tam zamanında geldin. Bugün seni ne güldürdü, onu söyle#guldurdu", "Bir şey mi oldu, dalgın gibisin?#neoldu2", "Şu an bir dilek tutsan ne olurdu?#hayal", "Otursana, ayakta kalma. Nasılsın gerçekten?#nasil", "Bugün hiç konuşmadık seninle. Anlat bakalım#gun", "Çay var, ben varım, bir sen eksiktin. Ne var ne yok?#nasil"];
/* sen küçükken: evdekilerle ve arkadaşlarınla */
const SH_COCUK = {
  aile: [
    ["Bugün okulda en çok ne hoşuna gitti?", [["Teneffüs!", "Tahmin etmiştim. İkinci en çok ne peki?", 4], ["Resim yaptım, seni çizdim", "Beni mi? Hemen buzdolabına asıyoruz", 6], ["Hiçbir şey", "Olur öyle günler. Gel, birlikte güzel bir şey yapalım", 3]]],
    ["Odandaki oyuncaklar kendi kendine mi toplanacak?", [["Belki toplanır, bekleyelim", "Bekledim, olmadı. Hadi beraber yapalım", 4], ["Şimdi topluyorum", "Aferin sana! Ben de kurabiye çıkarayım", 6], ["Onlar orada yaşıyor", "O zaman kirayı sen topla bakalım", 4]]],
    ["Büyüyünce ne olacaksın, karar verdin mi?", [["Doktor olacağım", "Dizime de bakarsın artık. Ücretsiz değil mi?", 5], ["Astronot ya da kedi", "İkisi birden olursa ilk uzay kedisi sensin", 5], ["Senin gibi olacağım", "Gel buraya. Gözüme bir şey kaçtı sanırım", 7]]],
    ["Son kurabiyeyi kim yedi acaba? Ağzının kenarı söylüyor ama", [["Ben değil, ayıcık yedi", "Ayıcığa söyle, yemekten sonra yesin", 5], ["Ben yedim, özür dilerim", "Doğru söylediğin için bir tane daha var", 7], ["Baktım, orada yoktu", "Sen bakınca mı yok oldu, bakmadan önce mi?", 3]]],
    ["Bu gece sana hangi hikâyeyi anlatayım?", [["Uçan halılı olanı", "Bu sefer halı bizim salondan kalkıyor, hazır ol", 5], ["Senin küçüklüğünü anlat", "Bir gün ağaca çıktım, inemedim… Uyumadan dinle ama", 7], ["Ben sana anlatayım", "Peki. Ama ben uyursam kızma", 5]]],
    ["Bu gömleğin düğmesi nereye gitti?", [["Kaçtı", "Yakalarsan söyle, geri dikelim", 4], ["Ağaca çıkarken koptu", "Dizine bakayım hemen. Düğme bulunur", 4], ["Cebimde, sakladım", "Akıllısın sen. Getir, birlikte dikelim", 6]]],
    ["Dişin sallanıyor mu hâlâ?", [["Evet, bak!", "Aa, bu gece düşer o. Yastığın altını hazırla", 5], ["Korkuyorum düşmesinden", "Ben tutarım elini. Hiç acımaz, söz", 6], ["Düştü, yuttum galiba", "Olsun, karnın da gülsün biraz", 5]]],
    ["Yarın tatil. Nereye gidelim istersin?", [["Parka!", "Salıncakta önce ben, anlaşalım", 5], ["Evde kalıp çadır kuralım", "Battaniyeleri getir, ben sandalyeleri dizerim", 6], ["Uzaya", "Otobüs oraya gitmiyor ama tepeye gidiyor. Olur mu?", 5]]],
    ["Bugün kiminle oynadın?", [["Yeni bir arkadaş buldum", "Ne güzel! Adını sordun mu, yoksa yine unuttun mu?", 5], ["Tek başıma oynadım", "Tek başına oynamak da güzeldir. İstersen şimdi beraber oynayalım", 5], ["Herkesle!", "Belli, sesin kısılmış", 4]]],
    ["Ispanağını yine tabağın kenarına saklamışsın", [["O orada dinleniyor", "Dinlendi yeterince. İki kaşık, sonra meyve", 4], ["Yedim, bu yeni geldi", "Kendi kendine gelen ıspanak! Haberlere çıkarız", 5], ["Sevmiyorum onu", "Ben de küçükken sevmezdim. Bir kaşık, bana güven", 3]]],
  ],
  ark: [
    ["Ben hiç uyumadan yüz sene durabilirim", [["Ben iki yüz!", "O zaman ben bin! Kazandım", 4], ["Dün derste uyudun ama", "O uyku değildi, gözlerim kapalı düşünüyordum", 5], ["Hadi deneyelim", "Tamam. Başladık… Çok sıkıcıymış", 4]]],
    ["Sır tutabilir misin? Ama gerçekten", [["Tutarım, söz", "Bahçenin arkasına hazine gömdüm. Üç bilye, bir de kaşık", 6], ["Kime söyleyeyim ki", "Doğru. O zaman söylüyorum: ben karanlıktan korkuyorum", 6], ["Sen de benimkini tut", "Anlaştık! Önce sen söyle", 5]]],
    ["Bilyelerimi seninkilerle değişelim mi?", [["Maviyi verirsen olur", "Mavi en iyisi… Tamam, ama bir kere", 5], ["Hepsi senin olsun", "Gerçekten mi? En iyi arkadaşım sensin!", 7], ["Hayır, benimkiler daha güzel", "O zaman ben de hiç göstermem", -1]]],
    ["Annem seninle çamura girmemi yasakladı", [["O zaman kuma girelim", "Kum serbest! Çok akıllısın", 6], ["Beni suçlama ama", "Suçlamadım. \"Birlikte\" dedim sadece", 3], ["Çizme giyeriz", "Çizmenin içine de giriyor, denedim", 4]]],
    ["Uçan bir şey yapalım mı? Karton buldum", [["Ben kanatları çizerim", "Ben de pilotum! Önce ben bineceğim", 5], ["Kedi binsin önce", "Kedi kaçtı bile. Haberi varmış", 5], ["Uçmaz ki o", "Uçmazsa araba yaparız", 2]]],
    ["Büyüyünce komşu olalım, balkondan balkona konuşuruz", [["Arada ip çekeriz", "Sepetle çikolata yollarız!", 6], ["Aynı evde otursak ya", "Olur, ama üst ranza benim", 6], ["Belki başka yere giderim", "O zaman ben de oraya taşınırım", 5]]],
    ["Kaça kadar sayabiliyorsun? Ben sonsuza kadar", [["Say da görelim", "Bir, iki… Sonsuz. Bitti", 5], ["Sonsuz artı bir", "Hayır, o yasak!", 4], ["Yüze kadar", "Yüzden sonrası aynı, tekrar ediyor", 4]]],
  ],
};
const yyKar = (L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/* ================= sohbet oturumu ================= */
const YY_HAK = 8, yyHak = () => (typeof clAcik === "function" && clAcik() ? 16 : YY_HAK), YY_TELCIP = /neredesin|yazıyor|mesaj|geliyorum|akşam ne yiyelim|fotoğraf|özledin/i;
const yySoz = (a) => a.b.filter(Boolean);
const yyYuz = (e, id) => (["hakaret", "sogudu", "cinsel"].includes(id) ? "kizgin" : e < 0 ? "ciddi" : e >= 4 ? "gul" : "sicak");
/* tanıdık biriyle: { soz: açılış sözleri, de(metin) → {b, yuz}, cip() → öneriler, son: bitti } */
function yyKisi(p, yer) {
  if (S.yas < 12) { const O = yyKomsu({ e: p, p, id: "p" + p.id }, ["kardes", "arkadas"].includes(p.tip) ? "ark" : "aile"), de = O.de; O.p = p; O.de = (m) => { const e0 = O.etki; O.etki = 0; const r = de(m); if (O.etki) shEtki(p, { e: r.e, id: "" }); O.etki = 0; void e0; return r; }; return O; }
  const K = shKisi(p), H = K.H; K.yuz = 1; K.yer = yer || "ev"; if (!K.g.includes("yuz")) K.g = ["yuz", ...K.g]; K.konu = p.tip === "cocuk" ? (p.yas < 13 ? "kucuk" : "genc") : SH_GRUP[p.tip] ? SH_GRUP[p.tip].slice(-1)[0] : "ark";
  const O = { p, K, n: 0, son: 0, ad: p.ad, L: null }; H.q = null; let ilk = null; if (H.yeni && H.n && p.yakinlik >= 28) { ilk = shHatirla(K); if (ilk) { H.q = "sonuc"; H.yeni = 0; } }
  if (!ilk) { const k = shBasla(K); if (k) ilk = k.t; else { const s = shSecim(K, YY_ACYUZ), i = s.indexOf("#"); shIsle(K, s); ilk = s.slice(0, i); H.q = s.slice(i + 1); } } O.soz = ilk.split("|");
  O.cip = () => { const L = shCipler(K).filter((c) => !YY_TELCIP.test(c)); return H.q || L.length > 2 ? L : L.concat(["Bana bir anını anlat", "Bugün nasılsın?", "Canım sıkkın biraz"].filter((x) => !L.includes(x))).slice(0, 4); };
  O.de = (m) => {
    m = String(m).slice(0, 160); shCipIsle(K, m); const a = shCevap(K, m); O.n++; if (!S.bu["yy" + p.id] && a.e > 0) { S.bu["yy" + p.id] = 1; st("mutluluk", 1); } shEtki(p, a); let b = yySoz(a); if (!b.length) b = ["Hmm. Anlat biraz daha"];
    if (["veda", "gece", "hakaret", "sogudu", "cinsel"].includes(a.id)) O.son = 1; else if (O.n >= yyHak() && !["dert", "dert2", "neoldu"].includes(H.q)) { O.son = 1; b[b.length - 1] = shKirp(b[b.length - 1]) || b[b.length - 1]; b.push(shKapanis(K)); } kaydet(); return { a, b, yuz: yyYuz(a.e, a.id), e: a.e };
  }; return O;
}
/* mahalleden biriyle: hazır konular ve serbest yazı. t: konu listesinin adı */
const YY_IS = { "Emekli öğretmen": "emekli", "Huysuz amca": "emekli", "Öğrenci evi": "öğrenci", "Gece çalışan hemşire": "hemşire", "Mahallenin bakkalı": "bakkal" };
function yyKomsu(r, t) {
  const o = r.kom || r.e || r, P = SH_COCUK[t] || (t === "gecen" ? [] : MH3_SOHBET[t] || MH3_SOHBET.esnaf).concat(t === "cocuk" ? [] : MH3_GENEL), g = (o.kg = o.kg || {}), O = { r, n: 0, son: 0, e: 0, L: null }, cocuk = t === "cocuk" || t === "ark", evde = t === "aile"; let K = null, x = null, gor = 0, sen = 0, cs = null;
  /* önce kendi konuları, sonra mahallenin ortak konuları; aynı konu en az altı yıl geri gelmez */
  const ac = () => { const Y = P.filter((q) => g[shIz(q[0])] == null || S.yas - g[shIz(q[0])] >= (SH_COCUK[t] ? 1 : 6)), Z = Y.filter((q) => !MH3_GENEL.includes(q)), L = Z.length && (Z.length > 2 || sans(0.6)) ? Z : Y; gor++; cs = null; if (!L.length) { x = null; gor = 9; sen = 1; return shSecim(motor(), evde ? YY_SENDE_A : cocuk ? YY_SENDE_C : YY_SENDE); } x = sec(L); g[shIz(x[0])] = S.yas; return x[0]; };
  const motor = () => { if (K) return K; const ad = o.ad || (r.p.cins === "E" ? "bey" : "hanım"); K = { id: `${S.id}-m${r.kom ? r.kom.i : r.id}`, tip: "komsu", ad, yas: r.p.yas, H: shHafiza(o), g: ["yuz", "komsu"], konu: "komsu", meslek: YY_IS[t] || (t === "esnaf" ? "esnaf" : r.p.meslek || ""), konusuz: 1, yuz: 1, h: () => "", genc: S.yas < 18 || r.p.yas < 18 }; K.kim = shKimlik(K.id, o); K.H.q = null; return K; };
  const hos = () => sec(t === "ark" || evde ? ["Ben oynamaya gidiyorum!", "Görüşürüz!"] : cocuk ? ["Hadi oyuna dön!", "Görüşürüz!"] : ["Hadi kolay gelsin!", "Bana müsaade, görüşürüz."]); O.soz = [ac()]; O.cip = () => (x ? (cs = cs || yyKar(x[1].map((q) => q[0]))) : gor < Math.min(3, P.length) ? [sec(evde ? ["Ee, sen ne yaptın bugün?", "Bana bir şey sor!"] : cocuk ? ["Başka ne yaptın bugün?", "Ee, anlat bakalım!"] : ["Ee, başka ne var ne yok?", "Mahallede yeni ne var?", "Anlat, dinliyorum."]), hos()] : sen ? yyKar(cocuk || evde ? ["Hadi oynayalım!", "Bugün çok eğlendim", "En sevdiğin renk ne?", "Bana bir fıkra anlat"] : YY_SEN).slice(0, 3).concat(hos()) : [hos()]);
  O.motor = motor;
  O.de = (m) => {
    O.n++; const s = shSade(m), q = x && x[1].find((c) => shSade(c[0]) === s); if (q) { x = null; O.e = q[2]; O.etki = 1; return { b: [q[1]], yuz: q[2] >= 3 ? "gul" : q[2] < 0 ? "kizgin" : "sicak", e: q[2] }; }
    if (/^(ee|baska|mahallede yeni|bana bir sey sor|anlat,? dinliyorum)/.test(s)) return { b: [ac()], yuz: "sicak", e: 0 };
    const M = shOku(m); if (M.v("veda") || /musaade|kolay gelsin|oyuna don|gorusuruz|oynamaya gidiyorum/.test(s)) { O.son = 1; return { b: [sec(evde ? ["Tamam, terleme çok!", "Hadi bakalım, akşam yemeğe gecikme.", "Tamam canım, ben buradayım.", "Koşarken önüne bak!", "Hadi git, eğlenmene bak."] : cocuk ? ["Görüşürüüüz!", "Tamam, hoşça kal!", "Yarın yine gel!", "Bay bay!"] : YY_GULE)], yuz: "gul", e: 0 }; }
    const a = shCevap(motor(), m), b = yySoz(a).slice(0, 2); O.e = Math.max(-4, Math.min(4, a.e)); O.etki = 1; if (["hakaret", "sogudu", "cinsel"].includes(a.id)) { O.son = 1; O.e = -8; } if (O.n >= yyHak()) O.son = 1; return { a, b: b.length ? b : ["Öyle tabii."], yuz: yyYuz(a.e, a.id), e: O.e };
  }; return O;
}
/* ================= alttaki kart: öneriler ve yazı kutusu ================= */
const yy = { O: null };
const yyDug = (O) => (O.L ? O.L.map((c, i) => `<button type="button" data-y="${i}">${esc(c)}</button>`).join("") : `<span class="yy-n" aria-label="Konuşuyor"><i></i><i></i><i></i></span>`);
const yyHtml = (O, ip) => `<div class="yy"><div class="yy-c">${yyDug(O)}</div><form class="yy-f"><input type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Söyleyeceğini yaz" placeholder="${esc(ip || "Kendin yaz")}"><button type="submit" aria-label="Söyle">${oik("gonder", 1)}</button></form></div>`;
/* yalnızca öneriler yenilenir; yazı kutusu ve klavye yerinde kalır */
function yyTaze(O) { const L = document.querySelectorAll(".yy .yy-c"); L.forEach((e) => { e.innerHTML = yyDug(O); }); const l = document.querySelector(".yy-l"); if (l) l.scrollTop = l.scrollHeight; }
const yyVer = (m) => { const O = yy.O; if (O && O.ok && m) { const f = O.ok; O.ok = null; f(m); return true; } return false; };
function yyKes() { const O = yy.O; yy.O = null; if (O) { O.kesik = 1; if (O.ok) { const f = O.ok; O.ok = null; f(null); } } }
document.addEventListener("submit", (e) => { const F = e.target.closest && e.target.closest(".yy-f"); if (!F) return; e.preventDefault(); const I = F.querySelector("input"), m = I.value.trim(); if (m && yyVer(m)) I.value = ""; });
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".yy [data-y]"), O = yy.O; if (b && O && O.L) { if (O.sayfa) ses("tik"); yyVer(O.L[+b.dataset.y]); } });
const yySure = (m) => Math.max(1.5, 0.9 + m.length * 0.046);
/* konuşmayı yürütür. T: { var(), soyle(kim, söz, süre), bekle(sn), yuz(ifade) } */
async function yyYurut(O, T) {
  yyKes(); yy.O = O; O.gec = []; const soyle = (kim, m, t) => { O.gec.push({ ben: kim === "ben" ? 1 : 0, m }); T.soyle(kim, m, t); }; const var_ = () => !O.kesik && T.var(), o = async (L) => { for (let i = 0; i < L.length; i++) { if (!var_()) return false; const s = yySure(L[i]), sn = i === L.length - 1; soyle("o", L[i], sn ? 45 : s + 0.4); await T.bekle(sn ? Math.min(1.2, s * 0.4) : s); } return var_(); };
  if (!(await o(O.soz))) return;
  while (!O.son) {
    O.L = O.oneri && O.oneri.length ? O.oneri : O.cip(); O.oneri = null; yyTaze(O); const v = await new Promise((ok) => (O.ok = ok)); if (v == null || !var_()) return; O.L = null; yyTaze(O); soyle("ben", v, yySure(v) + 0.5); const cp = clAcik() ? clYuz(O, v, O.de(v)) : null; await T.bekle(Math.min(2.6, yySure(v) * 0.8)); if (!var_()) return;
    const r = cp ? await cp : O.de(v); if (!var_()) return; T.yuz(r.yuz); if (!(await o(r.b))) return;
  }
  await T.bekle(1.7); if (yy.O === O) yy.O = null;
}
/* ================= evde ================= */
function ev3Konus(k) {
  return ev3Iki(k, async (b, k) => {
    const m = ev3, sr = m.sira, p = k.p, O = yyKisi(p); m.soh = O; m.sec = { kisi: k }; { const e = ev3Q(".e3-m"); if (e) e.hidden = true; } ev3Ciz(); const uy = k.uyku; b3MYuz(k, p.yakinlik < 28 ? "ciddi" : "sicak");
    try { await yyYurut(O, { var: () => m.sira === sr && m.soh === O, bekle: ev3Bekle, yuz: (y) => b3MYuz(k, y), soyle: (kim, s, t) => { const q = kim === "ben" ? b : k, z = q === b ? k : b; m.balon = m.balon.filter((x) => x.k !== z || kim !== "ben"); if (!z.uyku) b3MPoz(z, "ayakta"); if (!(q === k && uy)) b3MPoz(q, "konus", q === k ? { iki: 1 } : {}); ev3Balon(q, s, t); } }); }
    finally { if (m.sira === sr && m.soh === O) { m.soh = null; m.balon = m.balon.filter((x) => x.k !== k && x.k !== b); b3MPoz(b, "ayakta"); if (!uy) b3MPoz(k, "ayakta"); b3MYuz(k, "sicak"); m.sec = null; ev3Ciz(); ciz(); } }
  });
}
/* ================= mahallede ================= */
async function mh3Konus(r, O) {
  const m = mh3, sr = m.sira, k = r.k, b = m.ben; if (!k) return void mh3Birak(); m.isler = []; if (m.kilitK) m.kilitK.uz = Math.min(m.kilitK.uz, 46); { const e = mh3Q(".e3-m"); if (e) e.hidden = true; } mh3Sec({ ...m.sec, soz: null, d: "Sohbet ediyorsunuz", L: [], yy: O }); b3MYuz(k, mh3Kizgin(r) ? "ciddi" : "sicak");
  const dur = (q) => { if (!q.ust) b3MPoz(q, q.otu ? "otur" : "ayakta", q.otu ? { h: 4.3 } : {}); }; let az = 9, cok = -9;
  await yyYurut(O, { var: () => m.sira === sr && r.k === k && m.sec && m.sec.yy === O, bekle: mh3Bekle, yuz: (y) => { b3MYuz(k, y); b3MYuz(b, y === "gul" ? "gul" : "normal"); }, soyle: (kim, s, t) => { const q = kim === "ben" ? b : k, z = q === b ? k : b; if (kim === "ben") m.balon = m.balon.filter((x) => x.k !== k); else if (O.etki) { az = Math.min(az, O.e); cok = Math.max(cok, O.e); } dur(z); if (q.ust) b3MPoz(q, "otur", q.pa); else b3MPoz(q, q.otu ? "konusOtur" : "konus", q.otu ? { h: 4.3 } : { iki: q === k ? 1 : 0 }); mh3Balon(q, s, t); } });
  /* kazanç yazısı konuşma bitince çıkar: konuşurken kimsenin sözünü örtmesin */ if (O.etki && az < 9) { mh3SohbetEtki(r, az <= -4 ? az : cok); kaydet(); }
  if (m.sira !== sr || r.k !== k) return; m.balon = m.balon.filter((x) => x.k !== k); dur(k); dur(b); kaydet(); if (m.sec && m.sec.yy === O) mh3KisiKart(r);
}
const mh3Sohbet = (r) => mh3Konus(r, yyKomsu(r, r.kom ? r.kom.tip : r.cocuk || r.cocuk2 ? "cocuk" : r.tavla ? "musteri" : /^g\d/.test(r.id) ? "gecen" : "esnaf")), mh3EslikSoz = (r) => mh3Konus(r, yyKisi(r.es, "dis"));
/* ================= kişi sayfasından: karşılıklı oturup konuşma ================= */
const YY_YER = [["Evde", "ev"], ["Çay bahçesinde", "cay"], ["Sahilde", "sahil"], ["Parkta", "park"]];
/* sahne: iki kişinin büyük portresi, altında konuşma */
function yySayfa(X) {
  const O = X.O, G = X.G; O.sayfa = 1;
  return { b: X.b, cls: "yy-s", h: `<div class="yy-sahne ${X.yer}"><i class="g"></i><span class="o ${X.yuz || ""}">${X.av}</span><div class="yy-ad"><b>${esc(X.ad)}</b><small>${esc(X.alt)}</small></div></div><div class="yy-l" aria-live="polite">${G.map((g) => `<p class="${g.ben ? "ben" : g.anlat ? "anlat" : "o"}">${esc(g.m)}</p>`).join("")}</div>${X.bitti ? `<div class="yy-bit"><button type="button" data-a="${act(() => { if (X.kapat) X.kapat(); else sayfaGeri(); })}">${esc(X.bittiYazi || "Tamam")}</button></div>` : yyHtml(O)}`, bagla: (el) => { const l = el.querySelector(".yy-l"); l.scrollTop = l.scrollHeight; } };
}
function yySayfaYurut(X) {
  const O = X.O, G = X.G, acik = () => !O.kesik && !$("sheet").hidden && yigin[yigin.length - 1] === X.fn, bas = sakinHareket() || window.yyHizli ? 0 : 1, ekle = (g) => { G.push(g); const e = document.querySelector(".yy-l"); if (e) { const p = document.createElement("p"); p.className = g.ben ? "ben" : g.anlat ? "anlat" : "o"; p.textContent = g.m; e.append(p); e.scrollTop = e.scrollHeight; } };
  X.fn = () => yySayfa(X); O.fn = X.fn; O.sayfa = 1; sayfaAc(X.fn);
  return yyYurut(O, { var: acik, bekle: (s) => new Promise((r) => setTimeout(r, bas ? Math.min(1100, s * 420) : 0)), yuz: (y) => { X.yuz = y; const e = document.querySelector(".yy-sahne .o"); if (e) e.className = "o " + y; }, soyle: (kim, m) => ekle({ ben: kim === "ben" ? 1 : 0, m }) }).then(() => { if (O.kesik || $("sheet").hidden || yigin[yigin.length - 1] !== X.fn) return; if (X.son) X.son(); X.bitti = 1; sayfaYenile(); });
}
/* sayfa yarıda kapatılırsa konuşma da biter; buluşmaysa sonucu yine yazılır */
const yySayfaBit = () => { const O = yy.O; if (O && O.sayfa && O.fn && ($("sheet").hidden || yigin[yigin.length - 1] !== O.fn)) { yyKes(); if (O.birak) O.birak(); } };
const _sayfaKapatYy = sayfaKapat; sayfaKapat = function () { if (yy.tut) return; _sayfaKapatYy(); yySayfaBit(); };
const _sayfaGeriYy = sayfaGeri; sayfaGeri = function () { _sayfaGeriYy(); yySayfaBit(); };
function yuzSohbet(p) {
  const ev = S.evde && ["anne", "baba", "kardes"].includes(p.tip) || ["es", "cocuk"].includes(p.tip), yer = ev ? YY_YER[0] : sec(YY_YER.slice(1)), O = yyKisi(p, ev ? "ev" : "dis"); return yySayfaYurut({ O, G: [], b: `${p.ad} ile sohbet`, ad: p.ad, alt: `${iliskiAd(p)}, ${yer[0].toLocaleLowerCase("tr")}`, av: kisiAvatar(p), yer: yer[1] });
}
/* ================= buluşma ================= */
/* konuşmanın akışı: bir karşılaşma sözü, üç konu. Aynı sözler başka buluşmada tekrar çıkmaz. */
function bulusmaKur(c) {
  const A = askD(), kul = (A.bk = A.bk || []), al = (L, n) => { const Y = yyKar(L.filter((x) => !kul.includes(shIz(typeof x[0] === "string" && x.length === 2 ? x[0] : x[0] + "k")))), E = L.filter((x) => !Y.includes(x)), R = Y.concat(E).slice(0, n); for (const x of R) { const z = shIz(x.length === 2 ? x[0] : x[0] + "k"), i = kul.indexOf(z); if (i >= 0) kul.splice(i, 1); kul.push(z); } if (kul.length > 60) kul.splice(0, kul.length - 60); return R; };
  const g = al(SH_BULUSMA.giris, 1)[0], KN = al(SH_BULUSMA.konu.filter((x) => !x[1] || x[1](c)), 3), K = shAday(c); K.yuz = 1; K.konusuz = 1; K.g = ["kk", "yuz"];
  const D = { c, K, i: -1, puan: 0, kotu: 0, A: [{ soz: g[0], L: yyKar(g[1]) }, ...KN.map((x) => ({ soz: typeof x[2] === "function" ? x[2](c) : x[2], L: yyKar(x[3]) }))], tarz: ["samimi", "esprili", "cesur"].indexOf(kkTarz(c)) + 1 };
  /* v: seçilen cevabın sırası ya da yazdığın söz → { ben, b, yuz } */
  D.de = (v) => {
    const x = D.A[D.i], s = typeof v === "number" ? x.L[v] : x.L.find((a) => shSade(a[0]) === shSade(v)); if (s) { const uy = s[2] === D.tarz; D.puan += uy ? 6 : 2; return { hazir: 1, ben: s[0], b: [s[1]], yuz: uy ? "gul" : s[3] || "sicak", uy }; }
    K.H.q = "genel"; K.H.cip = null; K.H.alan = null; const a = shCevap(K, String(v).slice(0, 160)); let b = yySoz(a).slice(0, 2).map((m, i, L) => { const k = i === L.length - 1 ? shKirp(m) : m; return k && k.length > 13 ? k : m; }); if (["hakaret", "sogudu", "cinsel"].includes(a.id)) { D.kotu = 1; D.puan = -20; b = [a.id === "cinsel" ? "Bu konuşma hoşuma gitmedi. Ben kalkıyorum" : "Benimle böyle konuşamazsın. Hesabı sen ödersin"]; }
    const uy = a.tarz === D.tarz; if (!D.kotu) D.puan += a.e < 0 ? -4 : uy ? 6 : a.tarz ? 3 : shSade(v).length > 6 ? 2 : 0; return { a, ben: String(v), b: b.length ? b : ["Bunu düşüneceğim"], yuz: D.kotu ? "kizgin" : a.e < 0 ? "ciddi" : uy || a.e >= 4 ? "gul" : "sicak", uy };
  };
  D.sonraki = () => { D.i++; return !D.kotu && D.i < D.A.length ? D.A[D.i] : null; };
  D.bonus = () => D.kotu ? -300 : Math.max(-22, Math.min(16, D.puan - 9)); return D;
}
/* üç boyutlu sahne kapalıysa buluşma sayfada oynar */
function bulusmaSayfasi(c, x, hesap, bit) {
  const D = bulusmaKur(c), O = { n: 0, son: 0, L: null }, yer = ["cay", "aksam", "aksam", "sahil", "aksam"][Math.max(0, MEKANLAR_ASK.indexOf(x))]; let y = D.sonraki(); O.soz = [y.soz]; O.cip = () => y.L.map((a) => a[0]); let v = null;
  O.de = (m) => { const r = D.de(m); y = D.sonraki(); if (y) return { ...r, b: [...r.b, y.soz], ek: 1 }; O.son = 1; yy.tut = 1; try { v = hesap(D.bonus(), D); } finally { yy.tut = 0; } return { ...r, b: D.kotu ? r.b : [...r.b, bulusmaVeda(v, D)], ek: D.kotu ? 0 : 1 }; }; O.K = D.K; O.yerAd = x.a;
  const X = { O, G: [{ anlat: 1, m: `${c.ad} seni bekliyordu.` }], b: `${c.ad} ile buluşma`, ad: c.ad, alt: x.a, av: avatar(c.gor, c.yas, c.cins), yer, bittiYazi: "Devam", kapat: () => { sayfaKapat(); bit(); } }; O.birak = () => { if (!v) v = hesap(D.bonus(), D); bit(); };
  yySayfaYurut(X); return X;
}
/* ayrılırken söylenen, akşamın nasıl geçtiğine uyar */
function bulusmaVeda(son, D) {
  if (son === "dolan") return "Bu arada… Bir tanıdığım var, parayı bir ayda ikiye katlıyor. Sen de girsene"; if (son === "sevgili") return sec(["Bunu tekrar yapalım. Hatta her gün", "Yarın da görüşelim. Öbür gün de. Sonrasını konuşuruz", "Seni bırakmak istemiyorum, farkındasın değil mi?"]);
  if (son === "orta") return sec(SH_BULUSMA.son_orta.concat(SH_BULUSMA.son_iyi)); return D.puan >= 14 ? sec(["Çok hoş birisin, gerçekten. Ama içimde o kıvılcım olmadı, dürüst olayım", "Seninle gülmek çok güzel. Biz sanki iyi arkadaş oluruz, ne dersin?"]) : sec(SH_BULUSMA.son_kotu);
}
