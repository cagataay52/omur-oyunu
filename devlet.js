"use strict";
/* Devletin zirvesi (başbakanlık, cumhurbaşkanlığı, makam görevleri) ve yurt dışı merkezi. */

MAKAM.push({ ad: "Başbakan", maas: 320000 }, { ad: "Cumhurbaşkanı", maas: 380000 });
const cbSecimYili = (y) => y % 5 === 0;
const makamAd = (m) => (m === 3 && S.sehir && !S.gurbet ? `${S.sehir} Belediye Başkanı` : MAKAM[m].ad);
const RESMI_ULKELER = ["Almanya", "Fransa", "Japonya", "Amerika Birleşik Devletleri", "Azerbaycan", "Birleşik Krallık", "Brezilya", "Güney Kore", "Mısır", "Kanada"];

function ulkeEkle(ad) {
  const u = ULKELER.find((x) => x.ad === ad);
  const id = u ? u.id : ad;
  S.bayrak.yurtdisi = (S.bayrak.yurtdisi || 0) + 1;
  if (!S.ulkeler.includes(id)) { S.ulkeler.push(id); if (S.ulkeler.length >= 10) rozetVer("gezgin"); return true; }
  return false;
}
function rusvetAl(n, m) {
  para(n); S.karma -= 6; S.bayrak.rusvet = (S.bayrak.rusvet || 0) + 1; popEkle(-1);
  return { m, t: "kotu" };
}
/* makama göre görev eylemleri: [başlık, açıklama, işlev, tehlike?] */
function gorevEylemleri(m) {
  const g = (anahtar, en, enCok, metinler, ek) => () => yap(() => {
    const f = azal("gorev-" + anahtar);
    if (!f) return "Bu yıl bunu yeterince yaptın; halk biraz da sonuç bekliyor.";
    popEkle(rnd(en, enCok) * f);
    if (ek) ek();
    return sec(metinler);
  });
  const resmiZiyaret = (baslik, unvan) => () => yap(() => {
    if (S.bu.resmi) return "Bu yıl dış gezi programın doldu.";
    S.bu.resmi = 1;
    const u = sec(RESMI_ULKELER), yeni = ulkeEkle(u);
    popEkle(rnd(2, 6)); st("mutluluk", 4);
    return { m: `${unvan} olarak ${ek(u, "e")} resmî ziyaret yaptın. ${sec(["Kırmızı halıda askerî törenle karşılandın.", "Ortak basın toplantısında sorulara yanıt verdin.", "İki ülke arasında yeni anlaşmalar imzalandı."])}${yeni ? " Bu ülkeye ilk kez gittin." : ""}`, t: "iyi" };
  });
  const L = [];
  if (m === 3) L.push(
    ["Park ve millet bahçesi aç", "Popülerlik ve mutluluk", g("park", 4, 8, ["Yeni parkın açılışında çocuklarla birlikte kurdele kestin.", "Eski çöplük alanı yemyeşil bir millet bahçesine dönüştü."], () => st("mutluluk", 3))],
    ["Raylı sistem projesi başlat", "Büyük iş, büyük risk", () => yap(() => { if (S.bu.metro) return "Bu yıl zaten bir hattın temelini attın."; S.bu.metro = 1; if (sans(0.7)) { popEkle(rnd(7, 12)); return { m: "Yeni metro hattının temelini attın; şehir bu haberi konuşuyor.", t: "iyi" }; } popEkle(-5); return { m: "İhale tartışmaları gölge düşürdü; muhalefet meclis önünde eylem yaptı.", t: "kotu" }; })],
    ["Belediye konseri düzenle", "Şehir eğlensin", g("konser", 3, 6, ["Meydanda ücretsiz konser verdirdin; binlerce kişi geldi.", "Yaz akşamı açık hava konserinde sahneye çıkıp selam verdin."], () => { st("mutluluk", 4); gcSahneEk(`${S.sehir} meydanı`, 2); })],
    ["Kar ve asfalt mesaisi", "Sokak sokak hizmet", g("asfalt", 2, 5, ["Gece yarısı tuz kamyonlarıyla birlikte sahadaydın.", "Mahallenin yıllardır beklenen yolu asfaltlandı."])],
    ["Şüpheli bir ihaleye onay ver", "Cebin dolar; ortaya çıkarsa biter", () => yap(() => rusvetAl(fx(1500000), "Bir müteahhit firmanın ihalesine göz yumdun; zarf kapalı geldi, kimse görmedi. Şimdilik.")), true],
  );
  if (m === 4) L.push(
    ["Mecliste konuşma yap", "Kürsüden seslen", g("kursu", 2, 6, ["Genel kurulda yaptığın konuşma ana haberlere çıktı.", "Kürsüdeki sert çıkışın sosyal medyada gündem oldu."])],
    ["Kanun teklifi ver", "Kabul edilirse ses getirir", () => yap(() => { if (S.bu.kanun) return "Bu yıl zaten bir teklif verdin."; S.bu.kanun = 1; if (sans(0.3 + S.siyaset.pop / 300)) { popEkle(8); st("mutluluk", 6); return { m: "Kanun teklifin mecliste kabul edildi! Adın yasanın arkasında anılacak.", t: "iyi" }; } popEkle(1); return "Kanun teklifin komisyonda bekliyor."; })],
    ["Seçim bölgeni ziyaret et", "Seçmenini unutma", g("bolge", 3, 5, ["Seçim bölgendeki köyleri tek tek dolaştın.", "Hemşehri derneğinin iftarına katıldın."])],
  );
  if (m === 5) L.push(
    ["Büyük bir açılış yap", "Kurdele, kamera, alkış", g("acilis", 5, 9, ["Yeni bir havalimanının açılışını yaptın.", "Bakanlığının yeni projesini canlı yayında tanıttın."])],
    ["Yurt dışına resmî ziyaret", "Diplomasi ve yeni bir ülke", resmiZiyaret("ziyaret", "Bakan")],
    ["Şüpheli bir ihaleye onay ver", "Büyük para, büyük risk", () => yap(() => rusvetAl(fx(5000000), "Bakanlığının büyük bir ihalesi bir yakının şirketine gitti. Hesabına beklenmedik bir havale düştü.")), true],
  );
  if (m === 6) L.push(
    ["Grup toplantısında konuş", "Partiyi ve milleti selamla", g("grup", 3, 7, ["Grup toplantısındaki konuşman canlı yayınlandı.", "Salonda alkışlar dakikalarca sürdü."])],
    ["Başka bir partiyle ittifak kur", "Seçimde güç birliği", () => yap(() => { if (S.siyaset.ittifak) return "Zaten bir ittifakın var."; S.siyaset.ittifak = sec(PARTILER.filter((p) => p !== S.siyaset.parti)); popEkle(7); return { m: `${S.siyaset.ittifak} ile seçim ittifakı kurdun. Ortak afişler hazırlanıyor.`, t: "iyi" }; })],
  );
  if (m === 7) L.push(
    ["Ekonomi paketi açıkla", "Piyasalar ne diyecek?", () => yap(() => { if (S.bu.paket) return "Bu yıl zaten bir paket açıkladın."; S.bu.paket = 1; if (sans(0.6)) { popEkle(rnd(6, 10)); return { m: "Ekonomi paketin piyasalarda olumlu karşılandı; borsa rekor kırdı.", t: "iyi" }; } popEkle(-rnd(4, 8)); return { m: "Paketin beklentileri karşılamadı; döviz kuru bir gecede fırladı.", t: "kotu" }; })],
    ["Kabine değişikliği yap", "Yeni yüzler, yeni umut", g("kabine", 3, 6, ["Üç bakanı değiştirdin; yeni kabine Köşk'te fotoğraf çektirdi.", "Gece yarısı açıklanan kabine değişikliği gündemi sarstı."])],
    ["Yurt dışına resmî ziyaret", "Zirveler, anlaşmalar", resmiZiyaret("ziyaret", "Başbakan")],
    ["Şüpheli bir ihaleye onay ver", "Çok büyük para; ortaya çıkarsa hapis", () => yap(() => rusvetAl(fx(20000000), "Dev bir altyapı ihalesi yandaş bir şirkete gitti. Yurt dışındaki bir hesaba sessizce para aktı.")), true],
  );
  if (m === 8) L.push(
    ["Ulusa sesleniş", "Canlı yayında millete hitap et", g("seslenis", 4, 8, ["Akşam haberlerinden önce ulusa sesleniş konuşması yaptın.", "Bayram mesajın bütün kanallarda yayınlandı."])],
    ["Uluslararası zirveye katıl", "Dünya liderleriyle bir masada", resmiZiyaret("zirve", "Cumhurbaşkanı")],
    ["Yabancı bir lideri ağırla", "Resmî tören ve devlet yemeği", g("agirla", 3, 6, ["Saray'da resmî törenle bir devlet başkanını ağırladın.", "Devlet yemeğinde iki ülkenin dostluğuna kadeh yerine ayran kaldırdın."])],
    ["Devlet nişanı ver", "Bir sanatçıyı ya da bilim insanını onurlandır", g("nisan", 1, 3, ["Yaşlı bir halk ozanına devlet nişanını taktın; salon ayağa kalktı.", "Genç bir bilim insanını devlet üstün hizmet madalyasıyla onurlandırdın."], () => { S.karma += 2; st("mutluluk", 3); })],
  );
  return L;
}
function devletBolumu() {
  const sy = S.siyaset, yil = S.dogum + S.yas;
  let h = "";
  const gor = gorevEylemleri(sy.m);
  if (gor.length) h += bolum(`Görevin: ${makamAd(sy.m)}`, gor.map(([a, d, f, t]) => satir({ a, d, f, cls: t ? "tehlike" : "" })).join(""));
  const z = [];
  if (sy.m < 6) z.push(satir({ a: "Başbakan ol", d: "Önce partinin genel başkanı ol, sonra genel seçimi kazan", kapali: sy.m >= 4 ? "Önce genel başkan olmalısın" : "Önce milletvekili ve genel başkan olmalısın", ok: false }));
  else if (sy.m === 6) z.push(satir({ a: "Genel seçimi kazan, başbakan ol", d: `Partin ${sonrakiSecim(genelSecimYili)} genel seçiminde birinci çıkarsa başbakan olursun. Popülerliğin şansını belirler.`, ok: false, cls: "duz" }));
  else if (sy.m === 7) z.push(satir({ a: "Başbakanlık", d: `Hükûmet ${sonrakiSecim(genelSecimYili)} genel seçiminde yeniden halkın önüne çıkacak.`, ok: false, cls: "duz" }));
  if (sy.m === 8) z.push(satir({ a: "Cumhurbaşkanlığı", d: `${sy.cbDonem || 1}. dönemin · Sonraki seçim ${sonrakiSecim(cbSecimYili)}${(sy.cbDonem || 1) >= 2 ? " · Son dönemin" : ""}`, ok: false, cls: "duz" }));
  else {
    const masraf = fx(10000000);
    const neden = S.gurbet ? "Yurt dışındayken aday olamazsın" : S.hapis ? "Cezaevindesin" : (sy.cbDonem || 0) >= 2 ? "İki dönem görev yaptın" : sy.cbAday ? "Bu yıl adaysın" : S.yas < 40 ? "En az 40 yaşında olmalısın" : S.egitim < 5 ? "Üniversite diploması gerekir" : sy.m < 4 && sy.pop < 85 ? "Milletvekili ya da daha üst bir makamda olmalısın" : !cbSecimYili(yil) ? `Seçim ${sonrakiSecim(cbSecimYili)} yılında` : S.para < masraf ? "Kampanya masrafına paran yetmiyor" : null;
    z.push(satir({ a: "Cumhurbaşkanı adayı ol", d: `Kampanya ${tl(masraf)} · 40 yaş ve üniversite şartı · beş yıllık görev`, kapali: neden, f: () => yap(() => { if (neden) return neden; para(-masraf); sy.cbAday = 1; popEkle(3); return { m: "Cumhurbaşkanlığı adaylığını açıkladın. Afişlerin bütün şehirlerde; sonuç yıl sonunda.", t: "iyi" }; }) }));
  }
  h += bolum("Devletin zirvesi", z.join(""));
  return h;
}

/* yıl sonu: genel seçim (başbakanlık), cumhurbaşkanlığı seçimi, soruşturmalar */
function devletYili(yil) {
  const sy = S.siyaset;
  if (!sy) return;
  // rüşvet soruşturması
  if (S.bayrak.rusvet && sans(0.1 * S.bayrak.rusvet)) {
    const eski = makamAd(sy.m);
    S.bayrak.rusvet = 0; S.siyaset = null; S.karma -= 5;
    if (sans(0.55)) { hapse(rnd(3, 7), "Rüşvet ve ihaleye fesat karıştırma"); kayit(`Yolsuzluk soruşturması patladı: ${eski.toLocaleLowerCase("tr")} görevinden alındın ve tutuklandın.`, "kotu"); dlgEkle({ b: "Yolsuzluk operasyonu", m: "Sabah altıda kapın çalındı. Şüpheli ihaleler ortaya çıktı; siyasi kariyerin bitti." }); }
    else { kayit(`Yolsuzluk soruşturmasında beraat ettin ama ${eski.toLocaleLowerCase("tr")} görevinden istifa etmek zorunda kaldın.`, "kotu"); st("mutluluk", -15); }
    return;
  }
  // genel seçim: genel başkan ise başbakanlık yarışı
  if (genelSecimYili(yil) && (sy.m === 6 || sy.m === 7)) {
    const p = kis(0.1 + sy.pop / 130 + (sy.m === 7 ? 0.08 : 0) + (sy.ittifak ? 0.08 : 0) - S.sabika * 0.15, 0.04, 0.85);
    const oy = Math.round(kis(p * 70 + rnd(-6, 6), 8, 58));
    if (sans(p)) {
      const yeni = sy.m === 6;
      sy.m = 7; S.bayrak.makam = Math.max(S.bayrak.makam || 0, 7); rozetVer("basbakan"); popEkle(4); st("mutluluk", yeni ? 18 : 8);
      kayit(`Genel seçim: partin oyların %${yuzdeEk(oy, "ini")} alarak birinci oldu. ${yeni ? "Başbakan oldun!" : "Başbakanlık görevin devam ediyor."}`, "iyi");
      if (yeni) { dlgEkle({ b: "Başbakan oldun!", m: `${sy.parti} seçimden birinci parti çıktı. Mazbatanı aldın; artık hükûmeti sen kuracaksın.` }); ses("rozet"); }
    } else {
      kayit(`Genel seçim: partin oyların %${yuzdeEk(Math.min(oy, 30), "ini")} aldı.${sy.m === 7 ? " İktidarı kaybettin; ana muhalefet liderisin." : " Muhalefette kaldın."}`, "kotu");
      if (sy.m === 7) { sy.m = 6; st("mutluluk", -12); }
      popEkle(-5);
    }
  }
  // cumhurbaşkanlığı
  if (cbSecimYili(yil)) {
    let aday = sy.cbAday, gorevde = false;
    if (sy.m === 8) {
      if ((sy.cbDonem || 1) >= 2) {
        kayit("İki dönemlik cumhurbaşkanlığın sona erdi. Köşkten ayrılırken personel kapıda alkışladı.", "sistem");
        sy.m = 0; sy.eskiCB = 1; st("mutluluk", -4);
        return;
      }
      aday = 1; gorevde = true;
    }
    if (aday) {
      const p = kis(0.04 + sy.pop / 150 + (sy.m >= 7 ? 0.1 : sy.m >= 5 ? 0.05 : 0) + (gorevde ? 0.1 : 0) + S.karma / 400 - S.sabika * 0.2, 0.03, 0.8);
      const oy = Math.round(kis(40 + p * 25 + rnd(-5, 5), 20, 64));
      if (sans(p)) {
        sy.m = 8; sy.cbDonem = gorevde ? (sy.cbDonem || 1) + 1 : 1;
        S.bayrak.makam = Math.max(S.bayrak.makam || 0, 8); rozetVer("cumhurbaskani"); st("mutluluk", gorevde ? 8 : 25); popEkle(6);
        kayit(`Cumhurbaşkanlığı seçimi: oyların %${yuzdeEk(Math.max(oy, 51), "ini")} alarak ${gorevde ? "yeniden " : ""}cumhurbaşkanı seçildin!`, "iyi");
        if (!gorevde) { dlgEkle({ b: "Cumhurbaşkanı oldun!", m: "Seçim gecesi balkondan kalabalığı selamladın. Yemin töreninden sonra köşke yerleştin." }); ses("rozet"); }
      } else {
        kayit(`Cumhurbaşkanlığı seçimi: oyların %${yuzdeEk(Math.min(oy, 48), "ini")} aldın ve kaybettin.${gorevde ? " Görevin sona erdi." : ""}`, "kotu");
        if (gorevde) { sy.m = 0; sy.eskiCB = 1; }
        st("mutluluk", -12); popEkle(-6);
      }
    }
    sy.cbAday = null;
  }
}

/* ================= Yurt dışı merkezi ================= */
const ERASMUS = ["Almanya", "İspanya", "İtalya", "Polonya", "Portekiz", "Hollanda", "Fransa", "Çekya"];
function dilOgren(sans_) { if (!S.bayrak.dil && sans(sans_)) { S.bayrak.dil = 1; return " Dönüşte yabancı dilin akıcı hâle gelmişti."; } return ""; }
function yurtdisiSayfasi() {
  const pas = S.bayrak.pasaport, ogr = S.okul && S.okul.tur === "uni";
  let h = `<div class="ozet iki"><div><span class="etiket">Pasaport</span><b>${pas ? "Var" : "Yok"}</b></div><div><span class="etiket">Gezilen ülke</span><b>${S.ulkeler.length}</b></div>
    <div><span class="etiket">Yaşadığın yer</span><b>${esc(S.gurbet ? S.gurbet.ulke : "Türkiye")}</b></div><div><span class="etiket">Yabancı dil</span><b>${S.bayrak.dil ? "Var" : "Yok"}</b></div></div>`;
  if (!pas) h += bolum("Önce pasaport", satir({ a: "Pasaport çıkar", d: tl(fx(9000)), kapali: S.yas < 18 ? "18 yaşını doldurmalısın" : S.para < fx(9000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(9000)); S.bayrak.pasaport = 1; return "Pasaportunu aldın. Fotoğrafında biraz şaşkın çıkmışsın."; }) }));
  h += bolum("Gez", [
    satir({ a: "Dünya turu", d: `${ULKELER.length} ülke arasından seç`, f: () => sayfaAc(seyahatSayfasi) }),
    satir({ a: "Hafta sonu kaçamağı", d: `Vizesiz bir komşu ülkeye · ${tl(fx(25000))}`, kapali: !pas ? "Pasaportun yok" : S.para < fx(25000) ? "Paran yetmiyor" : null, f: () => yap(() => {
      para(-fx(25000)); const f = azal("kacamak"); st("mutluluk", Math.round(rnd(3, 6) * (f || 0.3)));
      const u = sec([["Gürcistan", "Batum'da sahil boyunca bisiklete bindin."], ["Azerbaycan", "Bakü'de Alev Kuleleri'ni seyrettin."], ["Bosna-Hersek", "Mostar Köprüsü'nden atlayanları izledin."], ["Kuzey Makedonya", "Üsküp'te Taş Köprü'de simit yedin."], ["Sırbistan", "Belgrad'da Kalemegdan'da gün batımını izledin."]]);
      const yeni = ulkeEkle(u[0]);
      return { m: `${u[1]}${yeni ? ` ${u[0]} gezdiğin ülkeler listesine eklendi.` : ""}`, t: "iyi" };
    }) }),
  ].join(""));
  const oku = [];
  if (S.yas >= 18 && S.yas <= 30) {
    oku.push(satir({ a: "Erasmus ile bir dönem yurt dışında oku", d: `Üniversite öğrencilerine · hibe dışı masraf ${tl(fx(120000))}`, kapali: !ogr ? "Üniversite öğrencisi olmalısın" : S.bayrak.erasmus ? "Erasmus hakkını kullandın" : !pas ? "Pasaportun yok" : S.para < fx(120000) ? "Paran yetmiyor" : null, f: () => yap(() => {
      para(-fx(120000)); S.bayrak.erasmus = 1; rozetVer("erasmus");
      const u = sec(ERASMUS); ulkeEkle(u);
      st("mutluluk", 12); st("zeka", 3);
      let m = `Bir dönemi ${ek(u, "de")} Erasmus öğrencisi olarak geçirdin. Yurt odası küçüktü ama arkadaşların dünyanın her yerindendi.`;
      m += dilOgren(0.65);
      if (sans(0.25) && !canli("sevgili").length && !canli("es").length) { const p = kisiEkle({ tip: "sevgili", cins: S.tercih, yas: S.yas + rnd(-2, 2), yakinlik: 60 }); m += ` ${p.ad} ile orada tanıştınız; uzak mesafe ilişkisine karar verdiniz.`; }
      return { m, t: "iyi" };
    }) }));
    oku.push(satir({ a: "Work and Travel ile yazı Amerika'da geçir", d: `Öğrenciler için yaz işi · başvuru ${tl(fx(70000))}`, kapali: !(S.okul && ["uni", "yl"].includes(S.okul.tur)) ? "Üniversite öğrencisi olmalısın" : S.bu.wat ? "Bu yaz gittin" : !pas ? "Pasaportun yok" : S.para < fx(70000) ? "Paran yetmiyor" : null, f: () => yap(() => {
      S.bu.wat = 1; para(-fx(70000));
      const kazanc = fx(rnd(140000, 220000)); para(kazanc); ulkeEkle("Amerika Birleşik Devletleri");
      st("mutluluk", 8); st("saglik", -1);
      const is = sec(["bir sahil kasabasında dondurmacıda", "bir eğlence parkında hız treni görevlisi olarak", "bir otelde kat görevlisi olarak", "bir ulusal parkta hediyelik eşya dükkânında"]);
      return { m: `Yazı ${is} çalışarak geçirdin; ${tl(kazanc)} kazandın.${dilOgren(0.4)}`, t: "iyi" };
    }) }));
  }
  if (oku.length) h += bolum("Okul ve yaz", oku.join(""));
  const yasam = [];
  yasam.push(satir({ a: S.gurbet ? "Başka bir ülkeye taşın" : "Yurt dışına göç et", d: "Berlin'den New York'a, maaşlar ve yaşam pahalılığı", f: () => sayfaAc(gocSayfasi) }));
  if (S.gurbet) {
    yasam.push(satir({ a: "Memleketi ziyaret et", d: `Bayramda Türkiye'ye git · ${tl(fx(50000))}`, kapali: S.para < fx(50000) ? "Paran yetmiyor" : S.bu.memleket ? "Bu yıl gittin" : null, f: () => yap(() => { S.bu.memleket = 1; para(-fx(50000)); st("mutluluk", 9); canli("anne").concat(canli("baba")).forEach((p) => yakin(p, 8)); return { m: `${S.eskiSehir || "Memleket"} havalimanında annenle baban seni bekliyordu. Bavulun dönüşte kurutulmuş patlıcan ve salçayla doldu.`, t: "iyi" }; }) }));
    yasam.push(satir({ a: "Türkiye'ye kesin dönüş yap", d: "Bir şehir seç", f: () => sayfaAc(sehirSayfasi) }));
  }
  h += bolum("Yurt dışında yaşa", yasam.join(""));
  return { b: "Yurt dışı", h };
}

/* ================= Olaylar ================= */
OLAYLAR.push(
  { id: "deprem-yonetim", w: 2, k: (s) => s.siyaset && s.siyaset.m >= 3, b: "Deprem", m: () => `Gece yarısı ${S.siyaset.m === 3 ? "şehrinde" : "ülkenin doğusunda"} büyük bir deprem oldu. Kameralar sana dönük.`, s: [
    { a: "Hemen sahaya in", f: () => { popEkle(rnd(5, 10)); st("saglik", -2); return { m: "Sabaha kadar enkaz başında arama kurtarma ekipleriyle birlikteydin. Halk bunu unutmayacak.", t: "iyi" }; } },
    { a: "Ofisten koordine et", f: () => { popEkle(sans(0.5) ? 2 : -6); return "Kriz masasını ofisten yönettin; bazıları sahada olmadığın için eleştirdi."; } },
  ] },
  { id: "ekonomi-krizi", w: 1.5, k: (s) => s.siyaset && s.siyaset.m >= 7, b: "Ekonomik kriz", m: () => "Döviz kuru bir haftada yüzde yirmi arttı. Danışmanların iki yol öneriyor.", s: [
    { a: "Sıkı para politikası", f: () => { popEkle(-4); S.siyaset.krizIyi = 1; return "Faizleri yükselttin; kısa vadede halk zorlandı ama kur dengelendi."; } },
    { a: "Halka destek paketi", f: () => { popEkle(sans(0.5) ? 6 : -8); return "Destek paketi açıkladın; ilk ay alkış aldın, sonrası belirsiz."; } },
  ] },
  { id: "skandal-ses", w: 1, k: (s) => s.siyaset && s.siyaset.m >= 4, b: "Ses kaydı", m: () => "Muhalefet, sana ait olduğu iddia edilen bir ses kaydı yayımladı.", s: [
    { a: "Montaj olduğunu açıkla", f: () => { if (sans(0.6)) { popEkle(2); return "Uzmanlar kaydın montaj olduğunu doğruladı; gündem tersine döndü."; } popEkle(-9); return { m: "Kaydın gerçek olduğu anlaşıldı. Güven kaybı büyük.", t: "kotu" }; } },
    { a: "Özür dile", f: () => { popEkle(-3); S.karma += 2; return "Kamuoyundan özür diledin; samimiyetin bazılarını yumuşattı."; } },
  ] },
  { id: "cb-ziyaretci", w: 1.5, k: (s) => s.siyaset && s.siyaset.m === 8, f: () => { st("mutluluk", 3); return sec(["Köşkün bahçesinde okul gezisine gelen çocuklarla fotoğraf çektirdin.", "Bayram tebrikinde makam odanda yüzlerce kişinin elini sıktın.", "Devlet yemeğinde yan masadaki kral bütün gece futbol konuştu."]); } },
  { id: "erasmus-ozlem", w: 1, k: (s) => s.bayrak.erasmus && s.yas <= 28 && !s.gurbet, f: () => "Erasmus'tan arkadaşın kartpostal gönderdi: \"Ne zaman tekrar geliyorsun?\"" },
);
