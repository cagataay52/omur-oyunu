/* ÖMÜR — yaşam eklentileri: sosyal medya ve şöhret, siyaset kariyeri, lüks alışveriş, dünya turu, tavla.
   ozellik.js'ten sonra yüklenir; oyunu da en sonda bu dosya başlatır. */

function yasamKur(s) {
  s.takipci = s.takipci || 0;
  s.ulkeler = s.ulkeler || [];
  if (s.siyaset === undefined) s.siyaset = null;
  eklerKur(s);
  return s;
}
const binlik = (n) => (n >= 1e6 ? NF1.format(n / 1e6) + " milyon" : n >= 1e3 ? NF1.format(n / 1e3) + " bin" : NF.format(n));

/* ================= Sosyal medya ve şöhret ================= */
const SOHRET = [[1e6, "Ünlü"], [1e5, "Fenomen"], [1e4, "Tanınan yüz"], [1e3, "Mikro fenomen"], [0, "Sıradan kullanıcı"]];
const sohretAd = () => SOHRET.find(([e]) => S.takipci >= e)[1];
function takipciEkle(n) {
  const once = S.takipci;
  S.takipci = Math.max(0, Math.round(S.takipci + n));
  for (const [e, ad] of SOHRET) if (e > 0 && once < e && S.takipci >= e) { kayit(`${binlik(e)} takipçiye ulaştın! Artık bir "${ad.toLocaleLowerCase("tr")}"sın.`, "iyi"); tost(`${binlik(e)} takipçi`); if (e === 1e6) rozetVer("unlu"); break; }
}
function paylasim(tur) {
  const f = azal("sm-" + tur);
  if (!f) return "Bu yıl bu tür paylaşımdan herkes bıktı; biraz ara ver.";
  const carpan = (1 + Math.log10(1 + S.takipci) / 1.5) * f;
  if (tur === "foto") {
    const n = ((40 + S.st.gorunus * 4) * carpan * rnd(6, 14)) / 10 + (S.takipci * rnd(4, 10) * f) / 100;
    takipciEkle(n); st("mutluluk", 2);
    return sec([`Sahilde gün batımı fotoğrafı paylaştın; ${binlik(Math.round(n))} yeni takipçi geldi.`, `Kahve fincanı ve kitap fotoğrafın beğeni topladı: +${binlik(Math.round(n))} takipçi.`, `Filtreli bir özçekim paylaştın; +${binlik(Math.round(n))} takipçi.`]);
  }
  if (tur === "video") {
    const hobi = Math.max(0, ...Object.values(S.hobi || {}));
    const n = ((60 + hobi * 6 + S.st.zeka * 2) * carpan * rnd(4, 20)) / 10 + (S.takipci * rnd(5, 15) * f) / 100;
    if (sans(0.08)) { const v = n * rnd(8, 25) + (S.takipci * rnd(50, 150)) / 100; takipciEkle(v); st("mutluluk", 10); return { m: `Videon viral oldu! Herkes onu paylaşıyor: +${binlik(Math.round(v))} takipçi.`, t: "iyi" }; }
    takipciEkle(n); st("mutluluk", 2);
    return `${sec(["Bir tarif videosu", "Komik bir skeç", "Günlük vlog", "Bir şarkı coverı", "Şehir turu videosu"])} çektin; +${binlik(Math.round(n))} takipçi.`;
  }
  if (tur === "tartisma") {
    if (sans(0.4)) { const n = (200 + S.takipci * 0.15) * f; takipciEkle(n); st("mutluluk", 3); return `Gündemdeki bir tartışmaya sert bir yorum yazdın; alkış aldın: +${binlik(Math.round(n))} takipçi.`; }
    const k = S.takipci * rnd(5, 20) / 100;
    takipciEkle(-k); st("mutluluk", -8);
    return { m: `Linç yedin! Yorumun ekran görüntüsüyle her yere yayıldı; ${binlik(Math.round(k))} takipçi kaybettin.`, t: "kotu" };
  }
  if (tur === "reklam") {
    const n = Math.round(S.takipci * (3 * S.fiyat) * f);
    para(n); takipciEkle(-S.takipci * 0.02);
    return `Bir kahve markasının reklamını yaptın; ${tl(n)} kazandın. Bazı takipçiler "Sen de mi?" diye yazdı.`;
  }
}
function sosyalSayfasi() {
  let h = `<div class="ozet iki"><div><span class="etiket">Takipçi</span><b>${binlik(S.takipci)}</b></div><div><span class="etiket">Şöhret</span><b>${sohretAd()}</b></div>
    <span class="tam">${S.takipci >= 1e4 ? `Sponsorluklardan yılda yaklaşık ${tl(Math.round(S.takipci * (8 * S.fiyat)))} gelir` : "10 bin takipçiden sonra sponsorluk gelirleri başlar"}</span></div>`;
  h += bolum("Paylaş", [
    satir({ a: "Fotoğraf paylaş", d: "Görünüşün ne kadar iyiyse o kadar beğeni", f: () => yap(() => paylasim("foto")) }),
    satir({ a: "Video çek", d: "Hobilerinde ustaysan daha çok izlenir", f: () => yap(() => paylasim("video")) }),
    satir({ a: "Gündemdeki tartışmaya katıl", d: "Büyük kazanç ya da linç", cls: "tehlike", f: () => yap(() => paylasim("tartisma")) }),
    S.takipci >= 5000 ? satir({ a: "Reklam paylaşımı yap", d: "Para kazanırsın, biraz takipçi kaybedersin", f: () => yap(() => paylasim("reklam")) }) : "",
    S.takipci > 0 ? satir({ a: "Hesabını dondur", d: "Takipçilerin silinir, kafan rahatlar", cls: "tehlike", f: () => sor({ b: "Hesabı dondur", m: `${binlik(S.takipci)} takipçinden vazgeçmek istediğine emin misin?`, s: [{ a: "Evet, dondur", f: () => { S.takipci = 0; st("mutluluk", 6); return "Hesabını dondurdun. Telefonu elinden bırakınca dünya güzelleşti."; } }, { a: "Vazgeç" }] }) }) : "",
  ].join(""));
  return { b: "Sosyal medya", h };
}

/* ================= Siyaset ================= */
const PARTILER = ["Yarın Partisi", "Toprak Partisi", "Birlik Hareketi", "Yeşil Gelecek Partisi", "Halkın Sesi Partisi"];
const MAKAM = [
  { ad: "Parti üyesi", maas: 0 },
  { ad: "Muhtar", maas: 32000, secim: "yerel", yas: 25, masraf: 15000, zor: 0 },
  { ad: "Belediye meclis üyesi", maas: 45000, secim: "yerel", yas: 25, masraf: 80000, zor: 0.05 },
  { ad: "Belediye başkanı", maas: 140000, secim: "yerel", yas: 28, masraf: 600000, zor: 0.15 },
  { ad: "Milletvekili", maas: 190000, secim: "genel", yas: 18, masraf: 1500000, zor: 0.2 },
  { ad: "Bakan", maas: 260000 },
  { ad: "Parti genel başkanı", maas: 260000 },
];
const yerelSecimYili = (y) => y % 5 === 4;
const genelSecimYili = (y) => y % 5 === 2;
const sonrakiSecim = (fn) => { let y = S.dogum + S.yas; while (!fn(y)) y++; return y; };
function siyasetGir(parti) {
  S.siyaset = { parti, m: 0, pop: kis(10 + Math.round(Math.log10(1 + S.takipci) * 6) + Math.round(S.karma / 2)), aday: null, yil: S.dogum + S.yas };
  st("mutluluk", 3);
  return `${parti}'ne üye oldun. İl başkanı elini sıkıp "Gençlere ihtiyacımız var" dedi.`;
}
function popEkle(d) { if (S.siyaset) S.siyaset.pop = kis(Math.round(S.siyaset.pop + d)); }
function siyasetSayfasi() {
  const sy = S.siyaset, yil = S.dogum + S.yas;
  if (!sy) {
    if (S.yas < 18) return { b: "Siyaset", h: '<p class="not">Partiye üye olmak için 18 yaşını beklemelisin.</p>' };
    return { b: "Siyaset", h: '<p class="not">Bir partiye üye ol; mahalle muhtarlığından belediye başkanlığına, başbakanlıktan cumhurbaşkanlığına uzanan yolda seçim kazan. Popülerliğin, karman ve sabıka kaydın sonucu belirler.</p>' + bolum("Hangi partiye katılacaksın?", PARTILER.map((p) => satir({ a: p, d: "Parti kurgudur", kapali: S.hapis ? "Cezaevindesin" : null, f: () => yap(() => siyasetGir(p)) })).join("")) };
  }
  const mk = MAKAM[sy.m];
  let h = `<div class="ozet"><b>${esc(makamAd(sy.m))}</b><span>${esc(sy.parti)}${mk.maas ? ` · Aylık ödenek ${tl(fx(mk.maas))}` : ""}</span><span class="etiket">Popülerlik</span>${bar(sy.pop)}
    <span>Yerel seçim: ${sonrakiSecim(yerelSecimYili)} · Genel seçim: ${sonrakiSecim(genelSecimYili)} · Cumhurbaşkanlığı seçimi: ${sonrakiSecim(cbSecimYili)}${sy.aday != null ? ` · Bu yıl ${MAKAM[sy.aday].ad.toLocaleLowerCase("tr")} adayısın` : ""}</span></div>`;
  const kamp = [
    satir({ a: "Mahalleyi gez, esnafı ziyaret et", d: "Ücretsiz; popülerlik artar", f: () => yap(() => { const f = azal("ziyaret"); if (!f) return "Bu yıl mahallede çay içmediğin kahvehane kalmadı."; popEkle(rnd(3, 6) * f); st("saglik", 1); return sec(["Pazarda tezgâh tezgâh dolaştın; elinde bir poşet maydanozla döndün.", "Kahvehanede okey masalarını tek tek gezdin.", "Esnafla çay içip dertlerini dinledin."]); }) }),
    satir({ a: "Miting düzenle", d: tl(fx(60000 * (1 + sy.m))), kapali: S.para < fx(60000 * (1 + sy.m)) ? "Paran yetmiyor" : null, f: () => yap(() => { const n = fx(60000 * (1 + sy.m)); if (S.para < n) return "Miting için paran yok."; para(-n); const f = azal("miting"); popEkle(rnd(5, 11) * (f || 0.3)); st("mutluluk", 3); return sans(0.15) ? "Miting meydanı yarı boş kaldı ama sahnede çok coştun." : "Meydan doldu taştı; konuşman haberlere çıktı."; }) }),
    satir({ a: "Sosyal medyada kampanya yap", d: S.takipci ? `${binlik(S.takipci)} takipçine ulaş` : "Önce takipçi kazanmalısın", kapali: S.takipci < 500 ? "En az 500 takipçin olmalı" : null, f: () => yap(() => { const f = azal("smkamp"); if (!f) return "Bu yıl takipçilerin kampanya paylaşımlarından bıktı."; popEkle(Math.log10(1 + S.takipci) * 2.2 * f); return "Kampanya videon takipçilerin arasında hızla yayıldı."; }) }),
  ];
  h += bolum("Kampanya", kamp.join(""));
  // adaylık
  const ad = [];
  const yerel = yerelSecimYili(yil), genel = genelSecimYili(yil);
  for (let i = 1; i <= 4; i++) {
    const m = MAKAM[i];
    if (i < sy.m || (i <= sy.m && sy.m >= 1)) continue;
    if (i > Math.max(sy.m, 0) + 2) continue;
    const secimVar = m.secim === "yerel" ? yerel : genel;
    const neden = S.gurbet ? "Yurt dışındayken aday olamazsın" : sy.aday != null ? "Bu yıl zaten adaysın" : !secimVar ? `Seçim ${sonrakiSecim(m.secim === "yerel" ? yerelSecimYili : genelSecimYili)} yılında` : S.yas < m.yas ? `En az ${m.yas} yaşında olmalısın` : S.para < fx(m.masraf) ? "Kampanya masrafına paran yetmiyor" : S.hapis ? "Cezaevindesin" : null;
    ad.push(satir({ a: `${m.ad} adayı ol`, d: `Kampanya masrafı ${tl(fx(m.masraf))} · ödenek aylık ${tl(fx(m.maas))}`, kapali: neden, f: () => yap(() => { if (neden) return neden; para(-fx(m.masraf)); sy.aday = i; return `${m.ad} adaylığını açıkladın. Seçim sonuçları yıl sonunda belli olacak.`; }) }));
  }
  if (sy.m === 4 || sy.m === 5) ad.push(satir({ a: "Genel başkanlığa aday ol", d: "Parti kongresinde yarış; popülerlik 70 üstü gerekir", kapali: sy.pop < 70 ? "Popülerliğin yetmiyor" : S.bu.kongre ? "Bu yıl kongreye girdin" : null, f: () => yap(() => { S.bu.kongre = 1; if (sans(0.15 + (sy.pop - 70) / 100)) { sy.m = 6; S.bayrak.makam = 6; rozetVer("genelbaskan"); st("mutluluk", 15); return { m: `Kongrede delegelerin çoğunluğunu aldın! Artık ${sy.parti} genel başkanısın.`, t: "iyi" }; } popEkle(-6); return "Kongrede kaybettin; parti içinde sana küsenler çoğaldı."; }) }));
  h += bolum("Adaylık", ad.join(""));
  h += devletBolumu();
  h += bolum("Parti", satir({ a: sy.m ? "Görevi bırak ve partiden istifa et" : "Partiden istifa et", cls: "tehlike", f: () => sor({ b: "İstifa", m: "Siyaseti bırakmak istediğine emin misin?", s: [{ a: "İstifa et", f: () => { const p = sy.parti; S.siyaset = null; st("mutluluk", 2); return `${p}'nden istifa ettin. Akşamları artık haber izlemiyorsun.`; } }, { a: "Vazgeç" }] }) }));
  return { b: "Siyaset", h };
}
function siyasetYili() {
  const sy = S.siyaset;
  if (!sy) return;
  if (S.hapis) { if (sy.m) kayit(`Cezaevine girdiğin için ${MAKAM[sy.m].ad.toLocaleLowerCase("tr")} görevinden düşürüldün.`, "kotu"); S.siyaset = null; return; }
  const yil = S.dogum + S.yas - 1; // biten yıl: seçimler o yıl yapıldı
  sy.pop = kis(sy.pop + rnd(-4, 2) + (sy.m >= 1 ? 1 : 0));
  if (sy.m >= 1) { const n = MAKAM[sy.m].maas * 12 * S.fiyat; para(n); kayit(`${MAKAM[sy.m].ad} olarak ${tl(n)} ödenek aldın.`, "para"); }
  // görev süresi biten: aynı makama otomatik yeniden aday
  const mk = MAKAM[sy.m];
  if (sy.aday == null && mk.secim && (mk.secim === "yerel" ? yerelSecimYili(yil) : genelSecimYili(yil))) sy.aday = sy.m;
  if (sy.aday != null) {
    const m = MAKAM[sy.aday], gorevde = sy.aday === sy.m;
    const p = kis(0.12 + sy.pop / 110 + S.karma / 300 - S.sabika * 0.15 - m.zor + (gorevde ? 0.12 : 0) + (S.st.gorunus - 50) / 600, 0.03, 0.92);
    const oy = Math.round(kis(p * 100 + rnd(-12, 12), 3, 81));
    if (sans(p)) {
      sy.m = sy.aday; popEkle(5); st("mutluluk", 14);
      S.bayrak.makam = Math.max(S.bayrak.makam || 0, sy.m);
      kayit(`Seçim gecesi: oyların %${yuzdeEk(Math.max(oy, 34), "ini")} alarak ${(sy.m === 3 ? makamAd(3) : m.ad).toLocaleLowerCase("tr")} seçildin!`, "iyi");
      if (sy.m === 3) rozetVer("koltuk");
      dlgEkle({ b: "Seçimi kazandın!", m: `${sy.m === 3 ? makamAd(3) : m.ad} seçildin. Kutlama otobüsü sokak sokak dolaşıyor.` });
      ses("rozet");
    } else {
      kayit(`Seçim gecesi: oyların %${yuzdeEk(Math.min(oy, 33), "ini")} aldın ve kaybettin.${gorevde ? ` ${m.ad} görevin sona erdi.` : ""}`, "kotu");
      if (gorevde) sy.m = 0;
      st("mutluluk", -10); popEkle(-4);
    }
    sy.aday = null;
  }
  devletYili(yil);
  if (!S.siyaset) return;
  // bakanlık ataması
  if (sy.m === 4 && sans(0.06 + sy.pop / 500)) {
    sor({ b: "Bakanlık teklifi", m: "Telefon çaldı: kabinede bir bakanlık için adın geçiyor. Kabul ediyor musun?", s: [
      { a: "Kabul et", f: () => { if (!S.siyaset) return null; S.siyaset.m = 5; S.bayrak.makam = Math.max(S.bayrak.makam || 0, 5); rozetVer("kabine"); st("mutluluk", 12); popEkle(6); return { m: `${sec(["Ulaştırma", "Kültür ve Turizm", "Gençlik ve Spor", "Çevre", "Tarım", "Sanayi"])} bakanı oldun! Makam aracın kapıda.`, t: "iyi" }; } },
      { a: "Meclis yeter", f: () => "Teklifi kibarca geri çevirdin; meclisteki işine devam ettin." },
    ] });
  }
}

/* ================= Lüks alışveriş ================= */
const LUKSLER = [
  { id: "canta", ad: "Tasarım çanta", fiyat: 150000, mut: 4, gor: 1, bakim: 0, deg: -0.1 },
  { id: "saat", ad: "İsviçre saati", fiyat: 350000, mut: 5, gor: 2, bakim: 0, deg: 0.02 },
  { id: "yuzuk", ad: "Pırlanta yüzük", fiyat: 700000, mut: 6, gor: 3, bakim: 0, deg: 0.01 },
  { id: "tablo", ad: "Ünlü bir ressamın tablosu", fiyat: 3000000, mut: 6, gor: 0, bakim: 0, deg: 0.05, oynak: 1 },
  { id: "tekne", ad: "Sürat teknesi", fiyat: 5000000, mut: 10, gor: 0, bakim: 250000, deg: -0.08 },
  { id: "yat", ad: "Yat", fiyat: 45000000, mut: 16, gor: 0, bakim: 2500000, deg: -0.06 },
  { id: "jet", ad: "Özel jet", fiyat: 450000000, mut: 22, gor: 0, bakim: 30000000, deg: -0.07 },
];
function luksSayfasi() {
  return { b: "Lüks alışveriş", h: '<p class="not">Lüks eşyalar mutluluk getirir; tekne, yat ve jetin yıllık bakım masrafı vardır. İstersen Varlıklar sayfasından satabilirsin.</p>' + bolum("Vitrin", LUKSLER.map((l) => {
    const n = fx(l.fiyat);
    return satir({ a: l.ad, d: l.bakim ? `Yıllık bakım ${tl(fx(l.bakim))}` : l.oynak ? "Değeri yükselebilir ya da düşebilir" : "Bir kez ödersin", r: tl(n), kapali: S.para < n ? `${tl(n - S.para)} eksiğin var` : null, f: () => yap(() => {
      if (S.para < n) return "Paran yetmiyor.";
      para(-n);
      S.varlik.push({ tip: "luks", tur: l.id, ad: l.ad, deger: n / S.fiyat, yil: S.dogum + S.yas });
      st("mutluluk", l.mut); st("gorunus", l.gor);
      if (l.id === "yat") rozetVer("kaptan");
      if (l.id === "jet") rozetVer("jet");
      return { m: { canta: "Tasarım çantayı koluna takıp çıktın; herkes çantaya baktı, sana değil.", saat: "Bileğindeki İsviçre saati her toplantıda konuşuldu.", yuzuk: "Pırlanta yüzük güneşte göz kamaştırıyor.", tablo: "Tablo salonunun baş köşesine asıldı. Misafirler önünde susuyor.", tekne: "Sürat teknesiyle koyları dolaşmaya başladın.", yat: "Yatının adını koydun ve marinaya demirledin. Kaptan şapkası da aldın.", jet: "Özel jetinle ilk uçuşunu yaptın. Havalimanında sıra beklemek tarih oldu." }[l.id], t: "iyi" };
    }) });
  }).join("")) };
}
function luksYili() {
  for (const v of S.varlik.filter((x) => x.tip === "luks")) {
    const l = LUKSLER.find((x) => x.id === v.tur) || { deg: -0.1, bakim: 0, mut: 0 };
    v.deger *= 1 + l.deg + (l.oynak ? rnd(-15, 20) / 100 : 0);
    if (l.bakim) { const n = l.bakim * S.fiyat; para(-n); kayit(`${v.ad} için ${tl(n)} bakım ve bağlama masrafı ödedin.`, "para"); }
    if (l.mut >= 10) st("mutluluk", 1);
  }
}

/* ================= Dünya turu ================= */
const ULKELER = [
  { id: "gurcistan", ad: "Gürcistan", n: 45000, m: 6, not: ["Tiflis'te hinkali yedin, şarap mahzenleri gezdin.", "Batum sahilinde Karadeniz'in öbür yakasından baktın."] },
  { id: "yunanistan", ad: "Yunanistan", n: 90000, m: 8, not: ["Santorini'de beyaz evlerin arasında gün batımını izledin.", "Atina'da Akropolis'e tırmandın; ayakların su topladı."] },
  { id: "italya", ad: "İtalya", n: 160000, m: 10, not: ["Roma'da Trevi Çeşmesi'ne bozuk para attın.", "Venedik'te gondola bindin; fiyatı duyunca biraz üzüldün."] },
  { id: "fransa", ad: "Fransa", n: 170000, m: 10, not: ["Paris'te Eyfel Kulesi'nin önünde kruvasan yedin.", "Louvre'da Mona Lisa'yı kalabalığın arasından zar zor gördün."] },
  { id: "ispanya", ad: "İspanya", n: 160000, m: 10, not: ["Barselona'da Gaudí'nin binalarına hayran kaldın.", "Sevilla'da flamenko izledin, ritim tuttun."] },
  { id: "misir", ad: "Mısır", n: 110000, m: 9, not: ["Piramitlerin önünde deveye bindin.", "Nil'de feluka turuna çıktın."] },
  { id: "tayland", ad: "Tayland", n: 230000, m: 12, not: ["Bangkok'ta sokak lezzetlerinin hepsini denedin.", "Phuket'te turkuaz bir koyda yüzdün."] },
  { id: "japonya", ad: "Japonya", n: 320000, m: 14, not: ["Kyoto'da kiraz çiçekleri altında çay içtin.", "Tokyo'da hızlı trene bindin; dakika şaşmadı."] },
  { id: "abd", ad: "Amerika Birleşik Devletleri", n: 300000, m: 12, not: ["New York'ta Özgürlük Heykeli'ni gördün.", "Büyük Kanyon'un kenarında rüzgârı dinledin."] },
  { id: "brezilya", ad: "Brezilya", n: 330000, m: 13, not: ["Rio karnavalında sabaha kadar samba yaptın.", "Copacabana'da plaj futbolu oynadın."] },
  { id: "izlanda", ad: "İzlanda", n: 280000, m: 13, not: ["Kuzey ışıklarını gördün; gökyüzü yeşil yeşil dalgalandı.", "Gayzerin fışkırmasını bekledin ve ıslandın."] },
  { id: "guneyafrika", ad: "Güney Afrika", n: 340000, m: 13, not: ["Safaride bir aslan ailesini gördün.", "Masa Dağı'na teleferikle çıktın."] },
  { id: "avustralya", ad: "Avustralya", n: 420000, m: 14, not: ["Sidney Opera Binası'nın önünde fotoğraf çektin.", "Bir kanguruyla göz göze geldin."] },
  { id: "maldivler", ad: "Maldivler", n: 480000, m: 16, not: ["Su üstü villada balıklarla uyandın.", "Bembeyaz kumda hiçbir şey yapmadan bir hafta geçirdin."] },
];
function seyahatSayfasi() {
  const pas = S.bayrak.pasaport;
  let h = `<div class="ozet iki"><div><span class="etiket">Gezilen ülke</span><b>${S.ulkeler.length} / ${ULKELER.length}</b></div><div><span class="etiket">Pasaport</span><b>${pas ? "Var" : "Yok"}</b></div>
    ${S.ulkeler.length ? `<span class="tam">${S.ulkeler.map((u) => esc((ULKELER.find((x) => x.id === u) || { ad: u }).ad)).join(", ")}</span>` : ""}</div>`;
  if (!pas) h += bolum("Önce pasaport", satir({ a: "Pasaport çıkar", d: tl(fx(9000)), kapali: S.para < fx(9000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(9000)); S.bayrak.pasaport = 1; return "Pasaportunu aldın. Fotoğrafında biraz şaşkın çıkmışsın."; }) }));
  h += bolum("Dünyayı gez", ULKELER.map((u) => {
    const n = fx(u.n), gitti = S.ulkeler.includes(u.id);
    return satir({ a: u.ad, d: gitti ? "Daha önce gittin" : "Yeni ülke", r: tl(n), kapali: !pas ? "Pasaportun yok" : S.para < n ? "Paran yetmiyor" : null, f: () => yap(() => {
      if (!S.bayrak.pasaport || S.para < n) return "Bu yolculuk şimdilik olmaz.";
      para(-n);
      const f = azal("tatil");
      st("mutluluk", Math.round(u.m * (f || 0.25))); st("saglik", 1);
      S.bayrak.yurtdisi = (S.bayrak.yurtdisi || 0) + 1;
      if (!gitti) S.ulkeler.push(u.id);
      if (S.ulkeler.length >= 10) rozetVer("gezgin");
      const es = canli("es")[0]; if (es) yakin(es, 8);
      let m = sec(u.not);
      const r = Math.random();
      if (r < 0.08) { para(-fx(20000)); m += " Dönüşte bavulun kayboldu; üç gün sonra bulundu."; }
      else if (r < 0.14 && !canli("sevgili").length && !canli("es").length && S.yas >= 18) { const p = kisiEkle({ tip: "sevgili", cins: S.tercih, yas: S.yas + rnd(-4, 4), yakinlik: 55 }); m += ` Yolculukta ${p.ad} ile tanıştın; dönüşte de görüşmeye devam ettiniz.`; }
      else if (r < 0.22) { takipciEkle(80 + S.takipci * 0.03); m += " Gezi fotoğrafların çok beğenildi."; }
      return { m, t: "iyi" };
    }) });
  }).join(""));
  return { b: "Dünya turu", h };
}

/* ================= Tavla ================= */
const ZAR_NOKTA = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const zarHTML = (n) => `<span class="zar">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<i${ZAR_NOKTA[n].includes(i) ? ' class="n"' : ""}></i>`).join("")}</span>`;
function tavlaBasla() {
  const adaylar = [...canli("baba"), ...canli("anne"), ...canli("kardes").filter((k) => k.yas >= 8), ...canli("arkadas"), ...canli("es")];
  const rakip = adaylar.length ? sec(adaylar) : null;
  const ad = rakip ? rakip.ad : "Kahvehanedeki amca";
  const bahisler = S.yas >= 18 ? [0, fx(1000), fx(20000)] : [0];
  sor({ b: "Tavla", m: `${ad} tahtayı açtı: "Üç olan kazanır. Var mısın?"`, s: bahisler.map((b) => ({ a: b ? `${tl(b)} bahisle oyna` : "Keyfine oyna", kapali: b > S.para, direkt: true, f: () => { if (b > S.para) return; tavlaTur({ rakip, ad, ben: 0, o: 0, bahis: b }); } })).concat([{ a: "Vazgeç", direkt: true, f: () => {} }]) });
}
function tavlaTur(t) {
  const at = () => [rnd(1, 6), rnd(1, 6)];
  const puan = (z) => (z[0] === z[1] ? z[0] * 4 : z[0] + z[1]);
  let a = at(), b = at();
  // zekâ ve satranç ustalığı biraz şans tanır: kötü atışta bir kez daha at
  if (puan(a) < 6 && sans(S.st.zeka / 400 + (S.hobi.satranc || 0) / 400 + (kisilikVar("sansli") ? 0.3 : 0))) a = at();
  const pa = puan(a), pb = puan(b);
  let sonuc;
  if (pa > pb) { t.ben++; sonuc = a[0] === a[1] ? "Çift attın! Eli aldın." : "Eli sen aldın."; }
  else if (pb > pa) { t.o++; sonuc = b[0] === b[1] ? `${t.ad} çift attı, eli aldı.` : `Eli ${t.ad} aldı.`; }
  else sonuc = "Berabere; el tekrar oynanacak.";
  const bitti = t.ben >= 3 || t.o >= 3;
  const h = `<div class="tavla"><div><small>Sen</small>${zarHTML(a[0])}${zarHTML(a[1])}</div><b>${t.ben} – ${t.o}</b><div><small>${esc(t.ad)}</small>${zarHTML(b[0])}${zarHTML(b[1])}</div></div>`;
  ses(pa > pb ? "tik" : "kotu");
  dlgEkle({ b: bitti ? (t.ben >= 3 ? "Kazandın!" : "Kaybettin") : "Tavla", m: sonuc, h, s: [bitti
    ? { a: "Bitir", ana: true, direkt: true, f: () => yap(() => tavlaBitti(t)) }
    : { a: "Zar at", ana: true, direkt: true, f: () => tavlaTur(t) }] });
}
function tavlaBitti(t) {
  const kazandi = t.ben >= 3;
  if (t.rakip) yakin(t.rakip, 4);
  if (kazandi) {
    st("mutluluk", 5); if (t.bahis) para(t.bahis);
    S.bayrak.tavla = (S.bayrak.tavla || 0) + 1;
    if (S.bayrak.tavla >= 10) rozetVer("tavla");
    return { m: `Tavlada ${ek(t.ad, "i")} ${t.ben}-${t.o} yendin!${t.bahis ? ` ${tl(t.bahis)} kazandın.` : ""} "Mars oldun" diye takıldın.`, t: "iyi" };
  }
  st("mutluluk", -2); if (t.bahis) para(-t.bahis);
  return `Tavlada ${t.ad} seni ${t.o}-${t.ben} yendi.${t.bahis ? ` ${tl(t.bahis)} kaybettin.` : ""} "Zarlar tutmadı" dedin.`;
}

/* ================= Yıllık akış ================= */
function yasamYili() {
  if (S.takipci) {
    // takipçiler azar azar erir; ünlülerin sponsorluk geliri olur
    S.takipci = Math.round(S.takipci * (1 - rnd(2, 8) / 100));
    const n = typeof sponsorGeliri === "function" ? sponsorGeliri() : S.takipci >= 1e4 && !S.hapis ? Math.round(S.takipci * (8 * S.fiyat)) : 0;
    if (n > 0) { para(n); kayit(`Sponsorluk ve reklam anlaşmalarından ${tl(n)} kazandın${typeof sm === "function" && sm().menajer ? " (menajerinin payı düşüldü)" : ""}.`, "para"); }
  }
  siyasetYili();
  luksYili();
  eklerYili();
  if (typeof gercekYili === "function") gercekYili();
  if (typeof meslekYili === "function") meslekYili();
  if (typeof telefonYili === "function") telefonYili();
  if (typeof bedenYili === "function") bedenYili();
  if (typeof ruhYili === "function") ruhYili();
  YIL_KANCA.forEach((fn) => fn());
}

/* ================= Olaylar ================= */
OLAYLAR.push(
  { id: "sponsor", w: 2, k: (s) => s.takipci >= 20000, b: "Sponsorluk teklifi", m: () => `Bir enerji içeceği markası ${binlik(S.takipci)} takipçine reklam yapmak istiyor.`, s: [
    { a: "Kabul et", f: () => { const n = Math.round(S.takipci * (12 * S.fiyat)); para(n); takipciEkle(-S.takipci * 0.03); return `Anlaşmayı imzaladın: ${tl(n)}. Videoda içeceği içip "Ohh" demen yedi çekim sürdü.`; } },
    { a: "Markama uymaz", f: () => { takipciEkle(S.takipci * 0.02); return "Teklifi reddettin; takipçilerin dürüstlüğünü takdir etti."; } },
  ] },
  { id: "eski-paylasim", w: 1.5, k: (s) => s.takipci >= 5000, b: "Eski paylaşımın ortaya çıktı", m: () => "Yıllar önce yazdığın talihsiz bir yorum yeniden gündem oldu.", s: [
    { a: "Özür dile", f: () => { takipciEkle(-S.takipci * 0.04); popEkle(-2); return "Samimi bir özür videosu çektin; fırtına bir haftada dindi."; } },
    { a: "Görmezden gel", f: () => sans(0.5) ? "Gündem değişti, kimse hatırlamadı." : (takipciEkle(-S.takipci * 0.15), popEkle(-8), st("mutluluk", -6), { m: "Sessiz kalman tepkiyi büyüttü; takipçilerin hızla azaldı.", t: "kotu" }) },
  ] },
  { id: "hayran", w: 2, k: (s) => s.takipci >= 100000, f: () => { st("mutluluk", 4); return sec(["Markette bir hayranın seni tanıdı ve fotoğraf istedi.", "Havalimanında bir grup genç seninle özçekim yapmak için sıraya girdi.", "Bir restoranda hesabın 'sevenlerinden' ödenmiş geldi."]); } },
  { id: "siyaset-davet", w: 1.5, k: (s) => !s.siyaset && s.yas >= 25 && s.yas <= 60 && !s.hapis && (s.takipci >= 10000 || s.karma >= 12 || (s.is && s.is.sv >= 2)), b: "Siyasete davet", m: () => `${(S.bu.davet = sec(PARTILER))} il başkanı seni ziyarete geldi: "Sizin gibi tanınan birine ihtiyacımız var."`, s: [
    { a: "Partiye katıl", f: () => { const r = siyasetGir(S.bu.davet || sec(PARTILER)); popEkle(15); return r + " Davetle geldiğin için örgüt seni sıcak karşıladı."; } },
    { a: "Siyaset bana göre değil", f: () => "Teşekkür edip kibarca reddettin." },
  ] },
  { id: "acilis", w: 2.5, k: (s) => s.siyaset && s.siyaset.m >= 1, f: () => { popEkle(3); return sec(["Bir parkın açılış kurdelesini kestin.", "Yeni yapılan çeşmenin açılışında konuştun; mikrofon iki kez sustu.", "Bir okulun temel atma törenine katıldın."]); } },
  { id: "ihale", w: 1.5, k: (s) => s.siyaset && s.siyaset.m >= 3, b: "Şaibeli ihale", m: () => "Bir müteahhit, ihaleyi alırsa sana 'teşekkür' edeceğini ima ediyor.", s: [
    { a: "Kabul et", f: () => { const n = fx(rnd(2, 8) * 1e6); para(n); S.karma -= 6; if (sans(0.3)) { const r = `Rüşvet soruşturması açıldı; ${tl(n)} el konuldu.`; para(-n); hapse(rnd(3, 6), "rüşvet"); return { m: r + " Tutuklandın.", t: "kotu" }; } return `Hesabına ${tl(n)} geçti. Geceleri uykun kaçıyor.`; } },
    { a: "Savcılığa bildir", f: () => { popEkle(10); S.karma += 4; st("mutluluk", 4); return { m: "Müteahhidi ihbar ettin; haberlerde 'dürüst başkan' diye anıldın.", t: "iyi" }; } },
  ] },
  { id: "siyasi-skandal", w: 1.2, k: (s) => s.siyaset && s.siyaset.m >= 2, b: "Skandal", m: () => `Muhalif bir gazete senin ${sec(["makam aracını tatilde kullandığını", "akrabanı işe aldığını", "lüks bir düğüne katıldığını"])} yazdı.`, s: [
    { a: "Haberi yalanla", f: () => sans(0.5) ? (popEkle(-3), "Açıklaman ikna edici bulundu.") : (popEkle(-12), st("mutluluk", -5), { m: "Yeni belgeler çıktı; yalanlaman ters tepti.", t: "kotu" }) },
    { a: "Özür dile", f: () => { popEkle(-5); S.karma += 1; return "Kamuoyundan özür diledin; tartışma yatıştı."; } },
  ] },
  { id: "yat-partisi", w: 1.5, k: (s) => s.varlik.some((v) => v.tur === "yat" || v.tur === "tekne"), b: "Denizde parti", m: () => "Arkadaşların bu yaz teknende bir parti vermeni istiyor.", s: [
    { a: "Partiyi ver", f: () => { para(-fx(120000)); st("mutluluk", 7); const p = arkadasEkle(); takipciEkle(150 + S.takipci * 0.02); return `Koyda demirleyip sabaha kadar eğlendiniz. ${p.ad} ile tanıştın.`; } },
    { a: "Sessiz bir tur yeter", f: () => (st("mutluluk", 3), "Eşinle dostunla sakin bir koy turu yaptın.") },
  ] },
  { id: "kahve-tavla", w: 1.5, k: (s) => s.yas >= 35, f: () => { st("mutluluk", 2); return sec(["Kahvehanede tavla oynarken 'şeş beş' diye bağırdın, bütün masa güldü.", "Komşuyla balkonda tavla oynadınız; çaylar soğudu.", "Tavlada üst üste üç kez mars oldun. Zarları değiştirmeyi düşünüyorsun."]); } },
  { id: "gezi-ozlem", w: 1, k: (s) => s.yas >= 25 && s.bayrak.pasaport && s.ulkeler.length === 0, f: () => "Pasaportun çekmecede duruyor; bir gün mutlaka bir yere gideceksin." },
);

