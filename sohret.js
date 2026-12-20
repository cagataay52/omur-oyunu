/* ÖMÜR — şöhret ve sosyal medya: içerik türü, etkileşim, canlı yayın, iş birlikleri, menajer, mavi tik,
   kendi markan, televizyon; linç, hayranlar, magazin ve hesabın çalınması. Takipçi sayısı S.takipci'de. */

const ICERIK = [
  { id: "guzellik", ad: "Moda ve güzellik", g: () => S.st.gorunus, ornek: ["bir makyaj videosu", "bir kombin önerisi", "bir cilt bakımı rutini"] },
  { id: "komedi", ad: "Komedi ve skeç", g: () => (S.st.zeka + S.st.mutluluk) / 2, ornek: ["bir skeç", "bir taklit videosu", "bir 'herkes böyledir' videosu"] },
  { id: "oyun", ad: "Oyun yayıncılığı", g: () => S.st.zeka * 0.8 + 15, ornek: ["bir oyun yayını", "bir rekor denemesi", "yeni bir oyunun incelemesi"] },
  { id: "yemek", ad: "Yemek tarifleri", g: () => 20 + (S.hobi.yemek || 0) * 0.8, ornek: ["bir karnıyarık tarifi", "beş dakikalık kahvaltı tarifleri", "bir sokak lezzetleri turu"] },
  { id: "spor", ad: "Spor ve sağlıklı yaşam", g: () => S.st.saglik * 0.7 + (S.beden && S.beden.spor ? 25 : 0), ornek: ["bir evde antrenman videosu", "bir koşu vlogu", "bir 30 günlük değişim videosu"] },
  { id: "seyahat", ad: "Gezi vlogları", g: () => 25 + Math.min(60, (S.ulkeler || []).length * 8), ornek: ["bir şehir turu", "bir kamp vlogu", "bir 'ucuza nasıl gezilir' videosu"] },
  { id: "egitim", ad: "Eğitim ve bilim", g: () => S.st.zeka * 0.9 + S.egitim * 3, ornek: ["bir 'üç dakikada kara delikler' videosu", "bir sınav taktikleri videosu", "bir tarih anlatısı"] },
  { id: "muzik", ad: "Müzik", g: () => 15 + (S.hobi.muzik || 0) * 0.85, ornek: ["bir cover", "kendi bestesi olan bir şarkı", "bir akustik performans"] },
];
function smKur(s) {
  s.sm = s.sm || { nis: null, etk: 50, paylas: 0, menajer: false, tik: false, marka: null, skandal: 0, kazanc: 0, sahte: 0 };
  return s.sm;
}
const sm = () => smKur(S);
const icerikBul = () => ICERIK.find((x) => x.id === sm().nis);
const icerikGuc = () => { const i = icerikBul(); return i ? kis(i.g()) : 35; };

/* Takipçi büyümesi doygunluğa ulaşır: ülkede herkes seni takip edemez. */
const TAKIPCI_TAVAN = 2.5e7;
const _takipciEkleEski = takipciEkle;
takipciEkle = function (n) {
  if (n > 0) n *= Math.max(0, 1 - S.takipci / TAKIPCI_TAVAN) ** 1.6;
  return _takipciEkleEski(n);
};
function sponsorGeliri() {
  const s = sm();
  if (S.takipci < 1e4 || S.hapis) return 0;
  return Math.round(S.takipci * 8 * S.fiyat * (0.5 + s.etk / 100) * (s.menajer ? 1.35 * 0.8 : 1) * (s.tik ? 1.1 : 1));
}

sosyalSayfasi = function () {
  const s = sm();
  const i = icerikBul();
  const sp = sponsorGeliri();
  let h = `<div class="mk"><span class="etiket">${esc(sohretAd())}${s.tik ? " · ✓ onaylı hesap" : ""}</span><b>${binlik(S.takipci)} takipçi</b>
    <div class="mk-iki"><div><span>Etkileşim</span>${bar(s.etk, "yak")}</div><div><span>İçerik gücün</span>${bar(icerikGuc(), "")}</div></div>
    <small>${i ? `Kanalın: ${esc(i.ad)}` : "Henüz bir içerik türün yok; bir tür seçersen takipçilerin seni neyle tanıyacağını bilir."}${sp ? ` · sponsorluklardan yılda yaklaşık ${tl(sp)}` : " · 10 bin takipçiden sonra sponsorluk gelirleri başlar"}${s.skandal >= 30 ? " · son tartışmalar yüzünden markalar çekingen" : ""}</small></div>`;
  h += bolum("Kanalın", satir({ a: i ? "İçerik türünü değiştir" : "İçerik türünü seç", d: i ? `${i.ad} · değiştirirsen bazı takipçiler gider` : "Moda, komedi, oyun, yemek, spor, gezi, bilim, müzik", f: () => sor({ b: "İçerik türü", m: "Kanalında ne paylaşacaksın?", s: [...ICERIK.filter((x) => x.id !== s.nis).map((x) => ({ a: x.ad, d: `Senin için güç: ${Math.round(kis(x.g()))}/100`, f: () => { const eski = s.nis; s.nis = x.id; if (eski) { takipciEkle(-S.takipci * 0.12); s.etk = kis(s.etk - 10); return `Kanalını ${x.ad.toLocaleLowerCase("tr")} içeriklerine çevirdin. Eski takipçilerinin bir kısmı "Eski sen nerede?" yazıp gitti.`; } return `Kanalını ${x.ad.toLocaleLowerCase("tr")} üzerine kurdun.`; } })), { a: "Vazgeç" }] }) }));
  const P = [];
  P.push(satir({ a: "İçerik üret", d: i ? `${i.ad} · ana işin bu` : "Önce bir tür seçersen daha iyi sonuç alırsın", f: () => yap(() => icerikUret()) }));
  P.push(satir({ a: "Fotoğraf paylaş", d: "Görünüşün ne kadar iyiyse o kadar beğeni", f: () => yap(() => { s.paylas++; return paylasim("foto"); }) }));
  if (S.takipci >= 1000) P.push(satir({ a: "Canlı yayın aç", d: "Takipçilerin bağış gönderebilir", kapali: S.bu.canli ? "Bu yıl yaptın" : null, f: () => yap(() => canliYayin()) }));
  if (S.takipci >= 2000) P.push(satir({ a: "Soru-cevap yap", d: "Etkileşimi artırır", f: () => yap(() => { const f = azal("sm-sc"); if (!f) return "Takipçilerin aynı soruları sormaktan sıkıldı."; s.paylas++; s.etk = kis(s.etk + 4 * f); takipciEkle(S.takipci * 0.005 * f); return `"${sec(["En sevdiğin yemek?", "Sevgilin var mı?", "Ne iş yapıyorsun?", "Bize bir tavsiye ver", "Kaç yaşındasın?"])}" sorusuna verdiğin cevap en çok beğenilen oldu.`; }) }));
  if (S.takipci >= 1e4) P.push(satir({ a: "Başka bir fenomenle ortak video", d: "Onun takipçilerine de ulaşırsın", kapali: S.bu.ortak ? "Bu yıl yaptın" : null, f: () => yap(() => ortakVideo()) }));
  P.push(satir({ a: "Gündemdeki tartışmaya katıl", d: "Büyük kazanç ya da linç", cls: "tehlike", f: () => yap(() => { s.paylas++; const r = paylasim("tartisma"); if (r && r.t === "kotu") s.skandal = kis(s.skandal + 15); return r; }) }));
  if (S.takipci >= 5000) P.push(satir({ a: "Reklam paylaşımı yap", d: "Para kazanırsın, biraz takipçi kaybedersin", f: () => yap(() => { s.etk = kis(s.etk - 4); return paylasim("reklam"); }) }));
  if (S.takipci < 5e4 && S.yas >= 14) P.push(satir({ a: "Sahte takipçi satın al", d: `${tl(fx(5000))} · 10 bin takipçi · ortaya çıkabilir`, cls: "tehlike", kapali: S.para < fx(5000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(5000)); takipciEkle(1e4); s.sahte += 1e4; s.etk = kis(s.etk - 12); return "Bir siteden 10 bin takipçi aldın. Sayılar yükseldi ama beğeniler aynı kaldı."; }) }));
  h += bolum("Paylaş", P.join(""));
  const K = [];
  if (S.takipci >= 5e4) K.push(satir({ a: s.menajer ? "Menajerinle yollarını ayır" : "Menajer tut", d: s.menajer ? "Gelirinin %20'sini alıyor; anlaşmaları o getiriyor" : "Daha iyi anlaşmalar getirir · gelirinin %20'si", f: () => yap(() => { s.menajer = !s.menajer; return s.menajer ? `Menajer ${sec(["Derya Hanım", "Kaan Bey", "Selin", "Murat Abi"])} ile anlaştın. İlk iş telefonuna yirmi marka numarası kaydetti.` : "Menajerinle yollarınızı ayırdınız."; }) }));
  if (S.takipci >= 1e5 && !s.tik) K.push(satir({ a: "Onaylı hesap başvurusu", d: "Mavi tik · markalar daha çok güvenir", kapali: S.bu.tik ? "Başvurun değerlendiriliyor" : null, f: () => yap(() => { S.bu.tik = 1; if (sans(0.45 + s.etk / 200 - (s.sahte ? 0.3 : 0))) { s.tik = true; st("mutluluk", 6); return { m: "Hesabın onaylandı! Adının yanında artık küçük bir tik var.", t: "iyi" }; } return "Başvurun reddedildi. \"Kamuoyunda yeterince tanınmıyor\" yazıyordu."; }) }));
  if (S.takipci >= 5e5 && !s.marka) K.push(satir({ a: "Kendi markanı çıkar", d: `${tl(fx(2000000))} yatırım · ${i ? `${i.ad.toLocaleLowerCase("tr")} ürünleri` : "ürün serisi"}`, kapali: S.para < fx(2000000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(2000000)); s.marka = { ad: `${S.ad} ${sec(["Collection", "Lab", "& Co.", "Atölye", "Studio"])}`, yil: S.yas, guc: rnd(30, 70) + s.etk / 4 }; st("mutluluk", 8); return { m: `${s.marka.ad} adıyla kendi ürün serini çıkardın. İlk parti iki saatte tükendi.`, t: "iyi" }; }) }));
  if (S.takipci >= 1e6) K.push(satir({ a: "Televizyon programına çık", d: "Ünün katlanır · her şey canlı yayında", kapali: S.bu.tv ? "Bu yıl çıktın" : null, f: () => yap(() => { S.bu.tv = 1; const n = fx(rnd(3, 9) * 1e5); para(n); if (sans(0.75)) { takipciEkle(S.takipci * 0.12); s.etk = kis(s.etk + 6); return { m: `Akşam kuşağındaki programda o kadar doğal davrandın ki adın ertesi gün gündemin ilk sırasındaydı. ${tl(n)} ücret aldın.`, t: "iyi" }; } s.skandal = kis(s.skandal + 20); takipciEkle(-S.takipci * 0.05); return { m: `Programda sunucuyla tartıştın; kesit milyonlarca kez izlendi ama yorumlar acımasızdı. ${tl(n)} ücret aldın.`, t: "kotu" }; }) }));
  if (S.takipci >= 3e5 && S.yas >= 20) K.push(satir({ a: "Kitap yaz", d: "Hayran kitlen satın alır", kapali: S.bu.kitap ? "Bu yıl yazdın" : (s.kitap || 0) >= 3 ? "Üç kitabın var" : null, f: () => yap(() => { S.bu.kitap = 1; s.kitap = (s.kitap || 0) + 1; const n = Math.round(S.takipci * rnd(5, 20) / 100 * fx(25)); para(n); st("mutluluk", 5); return `${sec(["Hayatımın Filtresiz Hâli", "Sıfırdan Bir Milyona", "Ekranın Arkası", "Herkes Beni Tanıyor, Ben Kimim?"])} adlı kitabın raflarda. İlk baskıdan ${tl(n)} telif kazandın.`; }) }));
  if (S.takipci > 0) K.push(satir({ a: "Hesabını dondur", d: "Takipçilerin silinir, kafan rahatlar", cls: "tehlike", f: () => sor({ b: "Hesabı dondur", m: `${binlik(S.takipci)} takipçinden vazgeçmek istediğine emin misin?`, s: [{ a: "Evet, dondur", f: () => { S.takipci = 0; s.menajer = false; s.tik = false; s.sahte = 0; st("mutluluk", 6); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 10); return "Hesabını dondurdun. Telefonu elinden bırakınca dünya güzelleşti."; } }, { a: "Vazgeç" }] }) }));
  if (K.length) h += bolum("Kariyer", K.join(""));
  return { b: "Sosyal medya", h };
};

function icerikUret() {
  const s = sm();
  const f = azal("sm-icerik");
  if (!f) return "Bu yıl o kadar çok içerik ürettin ki fikirlerin tükendi. Biraz dinlen.";
  s.paylas++;
  const i = icerikBul();
  const g = icerikGuc();
  const carpan = (1 + Math.log10(1 + S.takipci) / 1.4) * f * (i ? 1 : 0.6) * (0.6 + s.etk / 100);
  const ornek = i ? sec(i.ornek) : sec(["bir günlük vlog", "rastgele bir video"]);
  if (sans(0.02 + g / 1400)) {
    const v = Math.round((300 + g * 20) * rnd(10, 40) + S.takipci * rnd(10, 35) / 100);
    takipciEkle(v); s.etk = kis(s.etk + 4); st("mutluluk", 10);
    return { m: `Paylaştığın ${ornek} viral oldu! Milyonlarca kez izlendi: +${binlik(v)} takipçi.`, t: "iyi" };
  }
  const n = Math.round(((40 + g * 5) * carpan * rnd(5, 15)) / 10 + (S.takipci * (g / 100) * rnd(1, 5) * f) / 100);
  takipciEkle(n);
  s.etk = kis(s.etk + (g >= 60 ? 1 : g < 35 ? -2 : 0));
  st("mutluluk", 2);
  if (g < 30 && sans(0.3)) return `${ornek[0].toLocaleUpperCase("tr") + ornek.slice(1)} paylaştın; yorumlarda "Bu ne ya?" diyenler çoğunluktaydı. Yine de +${binlik(n)} takipçi.`;
  return `${ornek[0].toLocaleUpperCase("tr") + ornek.slice(1)} paylaştın; +${binlik(n)} takipçi.`;
}
function canliYayin() {
  const s = sm();
  S.bu.canli = 1; s.paylas++;
  const izleyen = Math.round(S.takipci * rnd(2, 8) / 100 * (0.5 + s.etk / 100));
  const bagis = Math.round(izleyen * rnd(2, 12) * S.fiyat);
  para(bagis); s.etk = kis(s.etk + 2); takipciEkle(izleyen * 0.05);
  if (sans(0.12)) { s.skandal = kis(s.skandal + 10); st("mutluluk", -4); return { m: `Canlı yayında ${sec(["arkadaki kirli bulaşıklar", "annenin odaya pijamayla girmesi", "ağzından kaçan bir küfür"])} ekran görüntüsü olarak her yere yayıldı. Yine de ${binlik(izleyen)} kişi izledi, ${tl(bagis)} bağış geldi.`, t: "kotu" }; }
  return `Üç saat canlı yayın yaptın; ${binlik(izleyen)} kişi izledi ve ${tl(bagis)} bağış geldi.`;
}
function ortakVideo() {
  const s = sm();
  S.bu.ortak = 1; s.paylas++;
  const buyuk = sans(0.5);
  const p = kisiEkle({ tip: "arkadas", yas: S.yas + rnd(-5, 5), yakinlik: rnd(40, 60), meslek: "İçerik üreticisi" });
  p.unlu = true;
  const n = Math.round(S.takipci * (buyuk ? rnd(4, 14) : rnd(1, 5)) / 100 + 500);
  takipciEkle(n); s.etk = kis(s.etk + 4);
  return `${buyuk ? "Senden çok daha ünlü" : "Senin kadar tanınan"} ${p.ad} ${p.soyad} ile ortak bir ${sec(["meydan okuma videosu", "yemek yarışması", "röportaj", "şaka videosu"])} çektiniz; +${binlik(n)} takipçi. Kamera kapanınca da muhabbet sürdü.`;
}

/* ---------- Yıllık akış ---------- */
YIL_KANCA.push(() => {
  const s = sm();
  if (S.takipci) {
    if (!s.paylas) { S.takipci = Math.round(S.takipci * (1 - rnd(3, 8) / 100)); s.etk = kis(s.etk - 8); }
    else { const hedef = 22 + icerikGuc() * 0.5 + Math.min(s.paylas, 6) * 2 + (icerikBul() ? 4 : 0) - s.skandal / 4; s.etk = kis(Math.round(s.etk + (hedef - s.etk) * 0.4)); }
    if (s.sahte && sans(0.15)) { takipciEkle(-s.sahte); s.sahte = 0; s.etk = kis(s.etk - 10); kayit("Platform sahte hesapları temizledi; takipçi sayın bir gecede düştü ve herkes fark etti.", "kotu"); }
  }
  s.paylas = 0;
  s.skandal = Math.round(s.skandal * 0.55);
  if (s.marka) {
    const n = Math.round(S.takipci * s.marka.guc / 100 * rnd(4, 10) * S.fiyat * (1 - s.skandal / 150));
    s.marka.guc = kis(s.marka.guc + rnd(-6, 4));
    if (n > 0) { para(n); kayit(`${s.marka.ad} ürünlerinden bu yıl ${tl(n)} kâr ettin.`, "para"); }
    if (s.marka.guc < 15) { kayit(`${s.marka.ad} satışları bitme noktasına geldi; markayı kapattın.`, "kotu"); s.marka = null; }
  }
  if (S.takipci >= 1e5 && S.ruh) S.ruh.stres = kis(S.ruh.stres + Math.round(s.skandal / 12));
});
const _stresKaynaklariEski = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresKaynaklariEski();
  if (S.yas >= 12 && S.takipci >= 1e5) L.push(["Herkesin gözü önünde yaşamak", 4 + Math.round(sm().skandal / 10)]);
  return L;
};

OLAYLAR.push(
  { id: "sm-marka", w: 2.5, k: (s) => s.takipci >= 3e4 && !s.hapis, b: "Marka teklifleri", m: () => `${sm().menajer ? "Menajerin masana üç teklif koydu." : "Gelen kutunda üç iş birliği teklifi var."} Hangisini kabul edeceksin?`, s: [
    { a: "Bilinen bir giyim markası", d: "Güvenli, orta ücret", f: () => { const n = Math.round(S.takipci * 6 * S.fiyat * (sm().menajer ? 1.4 : 1)); para(n); sm().kazanc += n; return `Bir sezonluk kampanyanın yüzü oldun: ${tl(n)}.`; } },
    { a: "Yasa dışı bir bahis sitesi", d: "Çok para · çok risk", f: () => { const n = Math.round(S.takipci * 25 * S.fiyat); para(n); S.karma -= 4; if (sans(0.4)) { sm().skandal = kis(sm().skandal + 40); takipciEkle(-S.takipci * 0.2); para(-Math.round(n * 0.6)); S.sabika++; return { m: "Yasa dışı bahis reklamı yüzünden hakkında soruşturma açıldı. Para cezası ödedin, adın haberlere düştü, takipçilerin hızla azaldı.", t: "kotu" }; } return `Hikâyelerine bahis linkleri koydun: ${tl(n)}. Yorumlarda "Ayıp" yazanlar var.`; } },
    { a: "Bir sivil toplum kampanyası", d: "Az ücret · gönlün rahat", f: () => { const n = Math.round(S.takipci * 1.5 * S.fiyat); para(n); S.karma += 4; sm().etk = kis(sm().etk + 6); takipciEkle(S.takipci * 0.03); return `${sec(["Fidan dikme", "Kız çocuklarının eğitimi", "Sokak hayvanları", "Deprem bölgesine kütüphane"])} kampanyasının yüzü oldun. Paylaşımın binlerce kez paylaşıldı.`; } },
  ] },
  { id: "sm-linc", w: 1.5, k: (s) => s.takipci >= 2e4, b: "Linç", m: () => `${sec(["Bağlamından koparılmış bir videon", "Bir garsonla tartıştığın gizlice çekilmiş görüntüler", "Yıllar önce yaptığın kötü bir şaka", "Bir ürün hakkında verdiğin yanlış bilgi"])} gündemin ilk sırasında. Bildirimlerin durmuyor.`, s: [
    { a: "Samimi bir özür videosu çek", f: () => { const s = sm(); s.skandal = kis(s.skandal + 10); takipciEkle(-S.takipci * 0.04); return "Kameranın karşısında uzun uzun konuştun. Bazıları affetti, bazıları \"Şov\" dedi; fırtına bir haftada dindi."; } },
    { a: "Bir süre ortadan kaybol", f: () => { const s = sm(); s.skandal = kis(s.skandal + 15); s.etk = kis(s.etk - 12); takipciEkle(-S.takipci * 0.07); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 5); return "Telefonunu kapatıp bir ay ortalıkta görünmedin. Döndüğünde gündem çoktan değişmişti."; } },
    { a: "Karşı saldırıya geç", cls: "tehlike", f: () => { const s = sm(); if (sans(0.3)) { takipciEkle(S.takipci * 0.08); s.etk = kis(s.etk + 10); return { m: "Yaptığın açıklama videosu \"Haklı\" yorumlarıyla doldu; kazanan sen çıktın.", t: "iyi" }; } s.skandal = kis(s.skandal + 40); takipciEkle(-S.takipci * 0.2); st("mutluluk", -10); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 15); return { m: "Ateşe benzin döktün; markalar seninle çalışmayı askıya aldı ve takipçilerin hızla azaldı.", t: "kotu" }; } },
  ] },
  { id: "sm-takipci-avcisi", w: 1, k: (s) => s.takipci >= 2e5, b: "Israrcı bir hayran", m: "Biri aylardır her paylaşımına yorum yapıyor, sana mesaj atıyor. Dün evinin önünde bekliyordu.", s: [
    { a: "Polise bildir", f: () => { if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 4); return "Polis o kişi hakkında uzaklaştırma kararı çıkardı. İlk kez rahat uyudun."; } },
    { a: "Görmezden gel", f: () => { if (sans(0.4)) { st("mutluluk", -8); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 15); return { m: "Bir gece kapına bir mektup bırakmış: \"Biz birbirimiz için yaratıldık.\" Bir süre arkadaşında kaldın.", t: "kotu" }; } return "Bir süre sonra başka birine takıldı; sen de nefes aldın."; } },
  ] },
  { id: "sm-nefret", w: 1.5, k: (s) => s.takipci >= 5e4, b: "Nefret yorumları", m: () => `Son paylaşımının altında ${sec(["dış görünüşünle", "sesinle", "aileninle", "aksanınla"])} ilgili yüzlerce çirkin yorum var.`, s: [
    { a: "Yorumları kapat", f: () => { sm().etk = kis(sm().etk - 5); return "Yorumları kapattın; etkileşimin düştü ama içine su serpildi."; } },
    { a: "Hepsini okuyup cevap ver", cls: "tehlike", f: () => { st("mutluluk", -6); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 10); sm().etk = kis(sm().etk + 6); return "Gece üçe kadar tek tek cevap yazdın. Sabah aynaya bakarken o cümleler aklındaydı."; } },
    { a: "Bir psikologla konuş", f: () => { para(-fx(3500)); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 8); return "Psikoloğun \"Onlar seni tanımıyor\" dedi. Bu cümleyi telefonunun kilit ekranına yazdın."; } },
  ] },
  { id: "sm-hack", w: 0.8, k: (s) => s.takipci >= 1e4, b: "Hesabın çalındı", m: "Bir sabah uyandığında hesabına giremedin. Biri profil fotoğrafını değiştirmiş ve takipçilerine kripto dolandırıcılığı linkleri gönderiyor.", s: [
    { a: "Bir uzmana para verip geri al", f: () => { para(-fx(rnd(15, 40) * 1000)); takipciEkle(-S.takipci * 0.03); return "Hesabını üç günde geri aldın. Takipçilerinden özür diledin ve iki aşamalı doğrulamayı açtın."; } },
    { a: "Yeni bir hesap aç", f: () => { const k = Math.round(S.takipci * 0.65); takipciEkle(-k); sm().etk = kis(sm().etk - 10); return { m: `Sıfırdan yeni bir hesap açtın; eski takipçilerinin ancak bir kısmı seni buldu. ${binlik(k)} takipçi kaybettin.`, t: "kotu" }; } },
  ] },
  { id: "sm-magazin", w: 1.5, k: (s) => s.takipci >= 3e5, f: () => { const es = canli("es")[0] || canli("sevgili")[0]; if (es) { yakin(es, -rnd(4, 10)); return `Magazin siteleri seni bir arkadaşınla yemekteyken görüntüleyip "Yeni aşk mı?" diye manşet attı. ${es.ad} haberi telefonda görünce bir süre konuşmadı.`; } takipciEkle(S.takipci * 0.02); return "Magazin programlarında adın ünlü bir şarkıcıyla birlikte anıldı. Sen de haberi televizyondan öğrendin."; } },
  { id: "sm-hayran-mektubu", w: 1.5, k: (s) => s.takipci >= 5e4 && sm().etk >= 55, f: () => { st("mutluluk", 6); return sec(["Bir lise öğrencisi \"Videoların sayesinde üniversiteyi kazandım\" yazdı. Mesajı ekran görüntüsü alıp sakladın.", "Hastanede yatan bir çocuk videolarını izleyerek iyileştiğini yazdı; onu ziyarete gittin.", "Bir hayranın senin için el yapımı bir kitap hazırlamış; içinde en sevdiği paylaşımların var."]); } },
  { id: "sm-kesif", w: 1, k: (s) => s.takipci >= 1e5 && s.yas <= 45 && !(s.is && ["oyuncu", "muzisyen"].includes(s.is.id)), b: "Keşfedildin", m: () => `Bir yapımcı videolarını izleyip seni aradı: "Yeni ${sec(["dizimizde", "filmimizde"])} sana uygun bir rol var."`, s: [
    { a: "Seçmelere git", f: () => { if (sans(0.35 + S.st.gorunus / 300)) { const n = fx(rnd(4, 15) * 1e5); para(n); takipciEkle(S.takipci * 0.25 + 2e4); st("mutluluk", 10); return { m: `Rolü aldın! Dizide yan karakteri oynadın; ${tl(n)} kazandın ve adın bir anda her yerde.`, t: "iyi" }; } return "Seçmelerde heyecandan repliklerini unuttun. Yapımcı \"Belki ileride\" dedi."; } },
    { a: "Ben oyuncu değilim" },
  ] },
);
