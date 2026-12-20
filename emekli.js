"use strict";
/* ÖMÜR — emeklilik hayatı: ikramiye, emekli sayfası (torunlar, dernek, bahçe, anılar, danışmanlık, gönüllülük, turlar),
   kasabaya yerleşme, huzurevi, bakıcı, yalnızlık, refah payı ve bayram ikramiyesi, emeklilere özgü olaylar.
   Durum S.emekli = { maas, unvan, bas, dernek, koy, huzur, bakici, anilar, yalniz, promo, aylik } içinde tutulur. */

const KASABALAR = [
  { ad: "Ayvalık", il: "Balıkesir", d: "Zeytinlikler ve taş evler" },
  { ad: "Datça", il: "Muğla", d: "Badem ağaçları, rüzgâr ve deniz" },
  { ad: "Akyaka", il: "Muğla", d: "Sakin bir koy, buz gibi bir dere" },
  { ad: "Bozcaada", il: "Çanakkale", d: "Bağlar, rüzgâr gülleri ve bir kale" },
  { ad: "Şirince", il: "İzmir", d: "Dağ başında bir köy" },
  { ad: "Kaş", il: "Antalya", d: "Begonvilli sokaklar" },
];
const emk = () => S.emekli;
const emekliYil = () => (S.emekli && S.emekli.bas != null ? S.yas - S.emekli.bas : 0);
const torunluCocuk = () => canli("cocuk").filter((c) => c.torunlar && c.torunlar.length);
function yalnizMi() {
  const es = canli("es").length || canli("sevgili").length;
  const cocuk = canli("cocuk").some((c) => c.yakinlik >= 55 && !c.yurtdisi);
  const dost = canli("arkadas").filter((p) => p.yakinlik >= 55).length;
  return !es && !cocuk && dost < 2 && !(S.emekli && (S.emekli.huzur || S.emekli.dernek));
}

/* ---------- emekliliğin başlangıcı: ikramiye / kıdem ---------- */
function emekliBasla(i) {
  const e = S.emekli;
  e.bas = S.yas;
  if (!i) return;
  const m = meslekBul(i.id), kamu = m && m.kpss;
  const n = Math.round(i.maas * S.fiyat * Math.min(S.calismaYil, 30) * (kamu ? 1 : 0.85));
  if (n > 0) { para(n); kayit(`${kamu ? "Emekli ikramiyen" : "Kıdem tazminatın"} hesabına yattı: ${tl(n)}.`, "para"); }
}
const _isBirakEmk = isBirak;
isBirak = function () {
  if (S.emekli && S.emekli.bas == null && S.is) emekliBasla(S.is);
  return _isBirakEmk();
};

/* işsizken ya da işini daha önce bırakmışken emekliliğe başvurmak */
function emekliBasvuru() {
  if (S.emekli || S.is || S.okul || S.yas < 50) return "";
  const cy = S.calismaYil, hak = (S.yas >= 60 && cy >= 20) || (S.yas >= 65 && cy >= 12);
  const son = S.gecmis.filter((g) => !YARIM_ISLER.some((y) => y.ad === g.ad)).slice(-1)[0];
  let r;
  if (hak) r = satir({ a: "Emekliliğe başvur", d: `${cy} yıl prim gününle`, f: () => yap(() => {
    S.emekli = { maas: GIDER.emekli * (1 + Math.min(cy, 40) / 30) * (S.gurbet ? S.gurbet.gelirX : 1), unvan: son ? son.ad : null, bas: S.yas };
    st("mutluluk", 8);
    return { m: `SGK'dan yazı geldi: emekliliğin onaylandı. Aylık ${tl(S.emekli.maas * S.fiyat)} maaş bağlandı.`, t: "iyi" };
  }) });
  else if (S.yas >= 65 && netServet() < fx(1500000)) r = satir({ a: "65 yaş aylığına başvur", d: "Yeterli primin yok; devletten küçük bir aylık", f: () => yap(() => {
    S.emekli = { maas: GIDER.emekli * 0.32, unvan: null, bas: S.yas, aylik: 1 };
    return `Yaşlılık aylığın bağlandı: ayda ${tl(S.emekli.maas * S.fiyat)}. Az ama hiç yoktan iyi.`;
  }) });
  else {
    const eksik = Math.max(0, (S.yas >= 65 ? 12 : 20) - cy);
    r = satir({ a: "Emeklilik", d: eksik ? `Emekli olmak için ${eksik} yıl daha prim gerekiyor` : `${S.yas >= 60 ? 65 : 60} yaşını bekliyorsun`, kapali: true });
  }
  return bolum("Emeklilik", r);
}
function emekliSatir() {
  return satir({ a: "Emekli hayatın", d: emekliOzet(), f: () => sayfaAc(emekliSayfasi) });
}
function emekliOzet() {
  const e = emk(); if (!e) return "";
  const p = [];
  if (e.huzur) p.push("Huzurevinde"); else if (e.koy) p.push(e.koy);
  if (e.dernek) p.push("dernek üyesi");
  if (torunSayisi()) p.push(`${torunSayisi()} torun`);
  if (e.anilar && e.anilar < 100) p.push(`anılar %${Math.round(e.anilar)}`);
  return p.join(" · ") || `${emekliYil()} yıldır emeklisin`;
}

/* ---------- emekli sayfası ---------- */
function emekliSayfasi() {
  const e = emk();
  if (!e) return { b: "Emeklilik", h: `<p class="not">Henüz emekli değilsin.</p>` };
  const k = "em-", y = S.yas, sag = S.st.saglik;
  const tr = torunSayisi(), tc = torunluCocuk();
  let h = `<div class="mk"><span class="etiket">${e.aylik ? "Yaşlılık aylığı" : "Emeklisin"} · ${emekliYil() ? emekliYil() + " yıldır" : "bu yıl başladı"}</span>
    <b>${e.unvan ? "Emekli " + esc(e.unvan.toLocaleLowerCase("tr")) : e.aylik ? "65 yaş aylığı" : "Emekli"}</b>
    <div class="mk-iki"><div><span>Aylık maaş</span><b>${tl(e.maas * S.fiyat)}</b></div><div><span>Torun</span><b>${tr || "Yok"}</b></div>
    <div><span>Yaşadığın yer</span><b>${e.huzur ? "Huzurevi" : esc(e.koy || S.sehir)}</b></div><div><span>Ruh hâlin</span><b class="${yalnizMi() ? "eks" : "art"}">${yalnizMi() ? "Yalnız" : "Çevren var"}</b></div></div>
    ${e.anilar ? `<span class="etiket">Anıların · %${Math.min(100, Math.round(e.anilar))}</span>${bar(Math.min(100, e.anilar), "not")}` : ""}</div>`;

  const gun = [
    satir({ a: "Torunlarla vakit geçir", d: tr ? `${tr} torunun var` : "Henüz torunun yok", kapali: !tr ? true : S.bu[k + "torun"] ? "Bu yıl doyasıya sevdin" : null, f: () => yap(() => {
      S.bu[k + "torun"] = 1; const c = sec(tc), t = sec(c.torunlar); yakin(c, 4); st("mutluluk", rnd(5, 8));
      const yasT = S.dogum + S.yas - t.dogum;
      return yasT < 4 ? `${t.ad} kucağında uyuyakaldı; kolun uyuştu ama kıpırdamadın.` : yasT < 12 ? sec([`${t.ad} ile parka gittiniz; salıncakta "daha yükseğe!" diye bağırdı.`, `${ek(t.ad, "e")} eskiden oynadığın oyunları öğrettin; misket hâlâ işe yarıyor.`, `${t.ad} sana tabletteki oyunu gösterdi; hiçbir şey anlamadın ama çok güldünüz.`]) : sec([`${t.ad} ile uzun bir sohbet ettiniz; büyüdüğünü o an fark ettin.`, `${t.ad} üniversite sınavına hazırlanıyor; ona kendi gençliğini anlattın.`, `${t.ad} telefonunu nasıl kullanacağını sabırla gösterdi.`]);
    }) }),
    tr ? satir({ a: "Torunlara harçlık dağıt", d: tl(fx(1500) * tr), kapali: S.bu[k + "harc"] ? "Bu yıl dağıttın" : S.para < fx(1500) * tr ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "harc"] = 1; para(-fx(1500) * tr); tc.forEach((c) => yakin(c, 2)); S.karma += 1; st("mutluluk", 3); return "Torunların cebine birer zarf sıkıştırdın. \"Annene söyleme\" dedin; hepsi söyledi."; }) }) : "",
    e.dernek ? satir({ a: "Dernekte okey oyna", d: "Çay, okey ve memleket meseleleri", kapali: S.bu[k + "okey"] ? "Bu yıl yeterince taş çektin" : null, f: () => yap(() => {
      S.bu[k + "okey"] = 1; st("mutluluk", rnd(3, 6));
      if (sans(0.3)) { const p = arkadasEkle(); p.cevre = "dernek"; return `Masaya yeni biri oturdu: ${p.ad}. Üç el sonra kanka oldunuz.`; }
      return sans(0.5) ? "Okeyi açtın, masada efsane oldun. Çaylar senden." : "Bütün gün tek taş bekledin; gelmedi. \"Bu taşlar hileli\" dedin.";
    }) }) : satir({ a: "Emekliler derneğine üye ol", d: `Yıllık aidat ${tl(fx(1200))}`, f: () => yap(() => { e.dernek = 1; st("mutluluk", 3); const p = arkadasEkle(); p.cevre = "dernek"; return `Mahalledeki emekliler derneğine yazıldın. İlk gün ${p.ad} sana yer açtı.`; }) }),
    satir({ a: "Bahçeyle uğraş", d: evSahibi() || e.koy ? "Domates, biber, bir de incir ağacı" : "Bahçeli bir evin yok", kapali: !(evSahibi() || e.koy) ? true : S.bu[k + "bahce"] ? "Bu yıl bahçe tamam" : null, f: () => yap(() => {
      S.bu[k + "bahce"] = 1; e.bahce = (e.bahce || 0) + 1; st("saglik", 2); st("mutluluk", 4);
      if (e.bahce >= 3 && sans(0.4)) { const n = fx(rnd(4, 12) * 1000); para(n); return `Bu yıl öyle çok domates oldu ki pazarda tezgâh açtın: ${tl(n)}.`; }
      return sec(["Fidelerini dikip her sabah suladın.", "Komşularına reçel kaynattın.", "Kargalarla bütün yaz savaştın; korkuluk işe yaramadı."]);
    }) }),
    satir({ a: "Sabah yürüyüşü ve park aletleri", d: "Sağlık için", f: () => yap(() => { const f = azal("emyuru"); if (!f) return "Bu yıl dizlerin \"yeter\" dedi."; st("saglik", Math.round(rnd(2, 4) * f)); st("mutluluk", Math.round(2 * f)); return sec(["Parktaki spor aletlerinde emekli arkadaşlarla yarıştın.", "Sabah ezanıyla kalkıp sahil boyu yürüdün.", "Yürüyüş grubuna katıldın; en arkada sen vardın ama vardın."]); }) }),
    e.anilar >= 100 && !S.bayrak.anilar ? satir({ a: "Anılarını kitap olarak bastır", d: tl(fx(40000)), kapali: S.para < fx(40000) ? "Paran yetmiyor" : null, f: () => yap(() => anilariYayimla()) })
      : satir({ a: "Anılarını yaz", d: S.bayrak.anilar ? "Kitabın basıldı" : e.anilar ? `%${Math.round(e.anilar)} tamam` : "Bir ömür, bir defter", kapali: S.bayrak.anilar ? true : S.bu[k + "ani"] ? "Bu yıl yeterince yazdın" : null, f: () => yap(() => {
        S.bu[k + "ani"] = 1; const yazi = (S.hobi || {}).yazi || 0;
        e.anilar = Math.min(100, (e.anilar || 0) + rnd(18, 30) * (0.8 + S.st.zeka / 200 + yazi / 200));
        st("mutluluk", 2);
        return e.anilar >= 100 ? { m: "Son cümleyi yazdın ve defteri kapattın. Bir ömür sığdı mı bilmiyorsun ama sığdırdın.", t: "iyi" } : sec(["Çocukluğunun mahallesini anlattın; kokusu hâlâ burnunda.", "İlk işinin ilk gününü yazdın.", "Eşinle tanıştığın günü yazarken gözlerin doldu.", "Yazmadığın şeyleri de düşündün; onlar sende kalsın."]);
      }) }),
    e.unvan && y < 76 && sag >= 40 ? satir({ a: "Eski mesleğinde danışmanlık yap", d: `Bir ${e.unvan.toLocaleLowerCase("tr")} olarak tecrüben para eder`, kapali: S.bu[k + "danis"] ? "Bu yıl yeterince çalıştın" : null, f: () => yap(() => {
      S.bu[k + "danis"] = 1; const n = Math.round(e.maas * S.fiyat * rnd(2, 6)); para(n); st("mutluluk", 2); st("saglik", -1);
      return `Eski kurumun bir projede seni çağırdı. Gençlere yol gösterdin, ${tl(n)} kazandın. "Hâlâ bir işe yarıyorum" dedin.`;
    }) }) : "",
    satir({ a: "Gönüllü ol", d: "Okuma-yazma kursu, hastane, aşevi", kapali: S.bu[k + "gonul"] ? "Bu yıl gönüllüydün" : sag < 25 ? "Sağlığın elvermiyor" : null, f: () => yap(() => { S.bu[k + "gonul"] = 1; S.karma += 3; st("mutluluk", 4); return sec(["Halk eğitimde yetişkinlere okuma-yazma öğrettin. Bir teyze ilk mektubunu sana yazdı.", "Hastanede refakatçisi olmayan yaşlılara kitap okudun.", "Mahallenin aşevinde kazan başında durdun."]); }) }),
    satir({ a: "Emekli turuna katıl", d: `${tl(fx(25000))} · otobüsle bir hafta`, kapali: S.bu[k + "tur"] ? "Bu yıl gittin" : S.para < fx(25000) ? "Paran yetmiyor" : sag < 30 ? "Sağlığın elvermiyor" : null, f: () => yap(() => {
      S.bu[k + "tur"] = 1; para(-fx(25000)); st("mutluluk", rnd(6, 9));
      const yer = sec(["Kapadokya'ya", "Karadeniz yaylalarına", "Mardin ve Hasankeyf'e", "Ege'nin antik kentlerine", "Van Gölü çevresine"]);
      let m = `Bir otobüs dolusu emekliyle ${yer} gittiniz. Rehberden çok sen konuştun.`;
      if (sans(0.3)) { const p = arkadasEkle(); m += ` Yan koltuktaki ${p.ad} ile adres alıp verdiniz.`; }
      return m;
    }) }),
    !e.dijital ? satir({ a: "Yaşlılar için telefon kursu", d: "Halk eğitim · ücretsiz", f: () => yap(() => { e.dijital = 1; st("zeka", 2); st("mutluluk", 2); return "Görüntülü aramayı öğrendin. Artık torunları ekranda görüyorsun; yalnız hep çenenin altından."; }) }) : "",
  ];

  const duzen = [
    !e.koy && !e.huzur ? satir({ a: "Bir sahil kasabasına yerleş", d: "Sakin hayat, düşük gider; çocuklarından uzak", f: () => sayfaAc(kasabaSayfasi) }) : "",
    e.koy ? satir({ a: "Şehre geri dön", d: `${e.koy} hayatını bırak`, f: () => yap(() => { const eski = e.koy; e.koy = null; st("mutluluk", -2); return `${ek(eski, "den")} ayrıldın. Bavulunda zeytinyağı, aklında deniz.`; }) }) : "",
    y >= 70 && !e.huzur ? satir({ a: "Huzurevine yerleş", d: "Bakım, arkadaşlık ve düzen", f: () => huzurevi() }) : "",
    e.huzur ? satir({ a: "Huzurevinden ayrıl", d: "Kendi evine dön", f: () => yap(() => { e.huzur = 0; st("mutluluk", 2); return "Huzurevindeki arkadaşlarınla vedalaşıp evine döndün. İlk gece ses olmadığı için uyuyamadın."; }) }) : "",
    (y >= 75 || sag < 35) && !e.huzur ? satir({ a: e.bakici ? "Bakıcıyı gönder" : "Evde bakıcı tut", d: e.bakici ? "Yılda " + tl(fx(25000) * 12) + " tasarruf" : `Ayda ${tl(fx(25000))}`, kapali: !e.bakici && S.para + e.maas * S.fiyat * 12 < fx(25000) * 12 ? "Bir yıllık ücretine paran yetmiyor" : null, f: () => yap(() => {
      if (e.bakici) { e.bakici = 0; return "Bakıcıyla vedalaştın. \"Ben hâlâ kendime bakarım\" dedin."; }
      e.bakici = 1; st("saglik", 2); return "Evine bir bakıcı geldi. İlaçlarını saatinde alıyor, yemeklerini sıcak yiyorsun."; }) }) : "",
  ].filter(Boolean);
  h += bolum("Günlerin", gun.join(""));
  if (duzen.length) h += bolum("Yaşam düzenin", duzen.join(""));
  return { b: "Emekli hayatı", h };
}

function kasabaSayfasi() {
  return { b: "Kasabaya yerleş", h: bolum("Nereye?", KASABALAR.map((x) => satir({ a: x.ad, d: `${x.il} · ${x.d}`, f: () => yap(() => {
    para(-fx(60000)); S.emekli.koy = x.ad; S.sehir = x.il; S.evde = false; if (S.gurbet && typeof gurbetBitir === "function") gurbetBitir();
    st("mutluluk", 6); canli("cocuk").forEach((c) => yakin(c, -3));
    sayfaGeri();
    return { m: `Eşyalarını toplayıp ${ek(x.ad, "e")} yerleştin. Sabahları martı sesiyle uyanıyorsun.`, t: "iyi" };
  }) })).join("")) };
}
function huzurevi() {
  return sor({ b: "Huzurevi", m: "Hangi huzurevine yerleşmek istersin? Devletinkinde maaşının bir kısmı kesilir; özel olanlar pahalı ama bahçeli.", s: [
    { a: "Devlet huzurevi", d: "Maaşının %40'ı", f: () => { S.emekli.huzur = 1; st("mutluluk", -2); canli("cocuk").forEach((c) => yakin(c, c.yakinlik >= 60 ? -4 : 0)); const p = arkadasEkle(); p.cevre = "huzur"; return `Devlet huzurevine yerleştin. Oda arkadaşın ${p.ad} ilk gece bütün hayatını anlattı.`; } },
    { a: "Özel huzurevi", d: `Ayda ${tl(fx(50000))}`, kapali: S.para + S.emekli.maas * S.fiyat * 12 < fx(50000) * 12 ? "Paran yetmiyor" : null, f: () => { S.emekli.huzur = 2; st("mutluluk", 2); const p = arkadasEkle(); p.cevre = "huzur"; return `Bahçeli, özel bir huzurevine yerleştin. Akşamları ${p.ad} ile tavla oynuyorsunuz.`; } },
    { a: "Vazgeç" },
  ] });
}
function anilariYayimla() {
  para(-fx(40000)); S.bayrak.anilar = 1;
  const un = S.takipci > 1e5 || (S.siyaset && S.siyaset.m >= 3) || (S.bayrak.makam || 0) >= 3;
  const satis = Math.round((un ? rnd(8000, 60000) : rnd(150, 1500)) * (0.7 + S.st.zeka / 150));
  const n = Math.round(satis * fx(120) * 0.25);
  para(n); st("mutluluk", 10); S.karma += 1;
  canli("cocuk").forEach((c) => yakin(c, 4));
  return { m: `Anıların "${sec(["Bir Ömür", "Geçti Gitti", "Bir Zamanlar", "Kalanlar", "Eski Sokak"])}" adıyla basıldı. ${binlik(satis)} adet satıldı${un ? "; gazetelerde röportaj verdin" : "; çoğunu tanıdıklar aldı ama olsun"}. Telif: ${tl(n)}.`, t: "iyi" };
}

/* ---------- kariyer sayfasına bağlantı ---------- */
const _kariyerSayfasiEmk = kariyerSayfasi;
kariyerSayfasi = function () {
  const r = _kariyerSayfasiEmk();
  if (S.emekli && !S.hapis) r.h = r.h.replace(/(<div class="ozet"><b>Emeklisin<\/b>[\s\S]*?<\/div>)/, `$1${bolum("Emeklilik", emekliSatir())}`);
  else if (!S.hapis) r.h += emekliBasvuru();
  return r;
};

/* ---------- yıllık akış ---------- */
YIL_KANCA.push(() => {
  const e = S.emekli;
  if (!e || S.olu) return;
  if (e.bas == null) e.bas = S.yas;
  const kriz = S.ulke && S.ulke.durum === "kriz";
  if (kriz && !e.aylik) { e.maas *= 0.97; if (sans(0.5)) kayit("Kriz yüzünden emekli maaşı fiyatların gerisinde kaldı; pazarda poşetler hafifledi.", "kotu"); }
  else if (sans(0.3)) { const z = rnd(2, 6); e.maas *= 1 + z / 100; kayit(`Emekli maaşlarına %${z} refah payı geldi. Kahvede herkes hesap yapıyor.`, "para"); }
  if (e.koy) { st("mutluluk", 1); if (sans(0.5)) st("saglik", 1); canli("cocuk").forEach((c) => { if (sans(0.4)) yakin(c, -1); }); }
  if (e.huzur) { st("saglik", 1); if (sans(0.2)) { const p = arkadasEkle(); p.cevre = "huzur"; } }
  if (e.bakici) st("saglik", 1);
  if (S.para < 0 && e.bakici) { e.bakici = 0; kayit("Bakıcının parasını ödeyemez oldun; vedalaştınız.", "kotu"); }
  if (S.para < 0 && e.huzur === 2) { e.huzur = 1; kayit("Özel huzurevinin ücreti ağır geldi; devlet huzurevine geçtin.", "kotu"); }
  if (e.dernek && sans(0.15)) { const p = arkadasEkle(); p.cevre = "dernek"; }
  if (yalnizMi()) { e.yalniz = (e.yalniz || 0) + 1; if (e.yalniz >= 2) st("mutluluk", -3); if (e.yalniz === 3) kayit("Günlerdir kimseyle konuşmadın. Televizyon sesi evin tek sesi.", "kotu"); }
  else e.yalniz = 0;
  if (emekliYil() === 20 && !e.aylik) rozetVer("emekli20");
});
GIDER_KANCA.push(() => {
  const e = S.emekli; if (!e || S.hapis) return 0;
  let g = 0;
  if (e.dernek) g += 1200;
  if (e.bakici && !e.huzur) g += 25000 * 12;
  if (e.huzur) {
    const yasam = GIDER.yasam * 12 * (canli("es").length ? 1.6 : 1);
    const kira = !evSahibi() && !S.evde ? GIDER.kira * sehirBul(S.sehir).k * 12 : 0;
    const ucret = e.huzur === 2 ? 50000 * 12 : e.maas * 12 * 0.4;
    g += ucret - yasam * 0.75 - kira;
  } else if (e.koy) g -= GIDER.yasam * 12 * 0.2;
  return g;
});
const _stresEmk = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresEmk();
  const e = S.emekli;
  if (e) {
    if ((e.yalniz || 0) >= 2) L.push(["Yalnızlık", 8]);
    if (e.dernek) L.push(["Dernek arkadaşları", -3]);
    if (e.koy) L.push(["Sakin kasaba hayatı", -4]);
    if (e.huzur) L.push(["Huzurevinin düzeni", -2]);
  }
  return L;
};
if (typeof ONEMLI !== "undefined") ONEMLI.push([/yerleştin\. Sabahları martı|huzurevine yerleştin|Anıların ".*" adıyla basıldı|emekliliğin onaylandı/, 5]);
ROZETLER.push({ id: "emekli20", ad: "Altın yıllar", acik: "Yirmi yıl emekli maaşı al" }, { id: "yazar", ad: "Anı yazarı", acik: "Anılarını kitap olarak bastır" });
HEDEFLER.push({ id: "emeklilik", ad: "Huzurlu bir emeklilik geçir", k: () => S.emekli && emekliYil() >= 10 && S.st.mutluluk >= 60 });
if (typeof HEDEF_ILERLEME !== "undefined") HEDEF_ILERLEME.emeklilik = () => (S.emekli ? (emekliYil() / 10) * 100 : S.yas >= 40 ? (S.calismaYil / 20) * 50 : 0);
const _anilariYayimla = anilariYayimla;
anilariYayimla = function () { const r = _anilariYayimla(); rozetVer("yazar"); return r; };

/* ---------- olaylar ---------- */
const _emAday = () => S.emekli && !S.hapis;
OLAYLAR.push(
  { id: "em-torun-ziyaret", w: 3, k: (s) => _emAday() && torunSayisi() > 0, f: () => {
    const c = sec(torunluCocuk()), t = sec(c.torunlar); yakin(c, 2); st("mutluluk", 4);
    const yasT = S.dogum + S.yas - t.dogum;
    return yasT < 7 ? `${c.ad} bayramda ${ek(t.ad, "i")} getirdi. Elini öptü, harçlığını aldı, koltuğun altına saklandı.` : yasT < 16 ? `${t.ad} karnesini göstermeye geldi. İki zayıf, bir de "Anneme söyleme" ricası.` : `${t.ad} sevgilisini tanıştırmaya getirdi. "Bizim zamanımızda..." diye başlayan cümleni kimse dinlemedi.`;
  } },
  { id: "em-eski-is", w: 1.5, k: (s) => _emAday() && S.emekli.unvan && emekliYil() >= 1 && emekliYil() <= 12, b: "Eski iş arkadaşları", m: () => `Eski ${S.emekli.unvan.toLocaleLowerCase("tr")} arkadaşların emekliler yemeği düzenliyor. "Sen de gel, herkes seni soruyor" dediler.`, s: [
    { a: "Git", f: () => { st("mutluluk", 5); if (sans(0.3) && S.st.saglik >= 40) { const n = Math.round(S.emekli.maas * S.fiyat * 3); para(n); return `Yemekte eski müdürün sana küçük bir danışmanlık işi önerdi. ${tl(n)} kazandın.`; } return "Eski günleri andınız; kim kimin yerine geçti, kim hâlâ aynı kravatı takıyor, hepsini konuştunuz."; } },
    { a: "Gitme", f: () => { st("mutluluk", -1); return "Gitmedin. Sonra fotoğraflara bakıp \"keşke\" dedin."; } },
  ] },
  { id: "em-dolandirici", w: 2, k: (s) => s.yas >= 60 && !S.hapis && S.para > fx(20000), b: "Telefondaki \"savcı\"", m: "Bir adam kendini savcı olarak tanıttı: \"Hesabınız bir terör örgütü tarafından kullanılıyor. Paranızı korumak için bu hesaba aktarmanız gerekiyor. Kimseye söylemeyin.\"", s: [
    { a: "Kapat ve 155'i ara", f: () => { st("mutluluk", 2); S.karma += 1; return "Polis, savcıların telefonla para istemediğini söyledi. Aynı numara mahallede üç kişiyi daha aramış; onları da uyardın."; } },
    { a: "Çocuğunu ara, sor", f: () => { const c = canli("cocuk")[0]; if (c) yakin(c, 3); return c ? `${c.ad} "Sakın bir şey yapma!" dedi ve hemen geldi. Dolandırıcının numarasını engellediniz.` : "Komşun hemen \"Bu dolandırıcı\" dedi. Telefonu kapattın."; } },
    { a: "Söyleneni yap", f: () => { if (sans(S.st.zeka / 250)) return "Bankaya gittin; gişe görevlisi durumu anlayıp işlemi durdurdu. Ucuz atlattın."; const n = Math.min(Math.round(S.para * 0.6), fx(600000)); para(-n); st("mutluluk", -14); return { m: `Parayı aktardın. Ertesi gün aradığın numara kullanılmıyordu. ${tl(n)} gitti; utancından kimseye söyleyemedin.`, t: "kotu" }; } },
  ] },
  { id: "em-promosyon", w: 1.6, k: (s) => _emAday() && !S.emekli.aylik && (S.emekli.promo == null || S.yas - S.emekli.promo >= 3), b: "Emekli promosyonu", m: "Başka bir banka, emekli maaşını kendilerine taşırsan promosyon vereceğini söylüyor. Eski bankan da \"kalırsan biz de veririz\" diyor.", s: [
    { a: "Maaşı taşı", f: () => { S.emekli.promo = S.yas; const n = fx(rnd(14, 26) * 1000); para(n); return `Maaşını taşıdın; ${tl(n)} promosyon hesabına yattı. Yeni kartın şifresini üç kez yanlış girdin.`; } },
    { a: "Eski bankayla pazarlık et", f: () => { S.emekli.promo = S.yas; const n = fx(rnd(8, 18) * 1000); para(n); return `Şube müdürü çay ısmarladı ve ${tl(n)} promosyon verdi. Hiçbir yere gitmedin.`; } },
  ] },
  { id: "em-kredi", w: 1.1, k: (s) => _emAday() && !S.emekli.aylik && canli("cocuk").some((c) => c.yas >= 25), b: "Emekli maaşına kredi", m: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 25)); S._emc = c.id; return `${c.ad} zor durumda. "Emekli maaşına kredi çeksen, taksitlerini ben öderim" diyor.`; }, s: [
    { a: "Çek ve ver", f: () => { const c = kisi(S._emc), n = fx(200000); yakin(c, 8); if (sans(0.6)) return `${c.ad} sözünü tuttu; taksitleri her ay ödedi. Aranız eskisinden de iyi.`; para(-n); yakin(c, -10); return { m: `${c.ad} birkaç taksitten sonra ödemeyi bıraktı. Kalan ${tl(n)} borç senin maaşından kesiliyor.`, t: "kotu" }; } },
    { a: "Reddet", f: () => { const c = kisi(S._emc); yakin(c, -7); return `"Kendi emekli maaşıma kredi çekemem" dedin. ${c.ad} kapıyı biraz sert kapattı.`; } },
  ] },
  { id: "em-yalniz", w: 2.5, k: (s) => _emAday() && (S.emekli.yalniz || 0) >= 2, b: "Ev çok sessiz", m: "Günlerdir tek kelime etmedin. Akşam haberlerinin sesi evin tek sesi oldu.", s: [
    { a: "Emekliler derneğine yazıl", f: () => { S.emekli.dernek = 1; S.emekli.yalniz = 0; st("mutluluk", 5); const p = arkadasEkle(); p.cevre = "dernek"; return `Derneğe yazıldın. ${p.ad} ilk gün yanına oturdu: "Okey bilir misin?"`; } },
    { a: "Bir kedi sahiplen", f: () => { if (typeof hayvanEkle !== "function") { st("mutluluk", 3); return "Pencerene gelen sokak kedisine her gün mama koymaya başladın."; } const p = hayvanEkle("kedi", HAYVAN_TUR.kedi.irk[0][0], null, rnd(2, 6)); S.bayrak.barinak = (S.bayrak.barinak || 0) + 1; S.emekli.yalniz = 0; st("mutluluk", 6); return `Barınaktan ${p.ad} adında yaşlı bir kedi aldın. İkiniz de yalnızdınız; artık değilsiniz.`; } },
    { a: "Çocuklarını ara", f: () => { const c = canli("cocuk"); if (!c.length) { st("mutluluk", -2); return "Rehberde arayacak kimseyi bulamadın. Telefonu bırakıp pencereden sokağı izledin."; } c.forEach((x) => yakin(x, 4)); st("mutluluk", 3); return `${sec(c).ad} ile saatlerce konuştun. "Hafta sonu geliyoruz" dedi.`; } },
  ] },
  { id: "em-torun-bak", w: 1.5, k: (s) => _emAday() && S.st.saglik >= 35 && torunluCocuk().some((c) => c.torunlar.some((t) => S.dogum + S.yas - t.dogum <= 3)), b: "Torununa bakar mısın?", m: () => { const c = sec(torunluCocuk().filter((c) => c.torunlar.some((t) => S.dogum + S.yas - t.dogum <= 3))); S._emc = c.id; return `${c.ad} işe dönüyor. "Bebeğe sen bakar mısın? Kreş çok pahalı, bakıcıya da güvenemiyoruz" diyor.`; }, s: [
    { a: "Bakarım", f: () => { const c = kisi(S._emc); yakin(c, 10); st("mutluluk", 5); st("saglik", -2); S.karma += 1; return `Her sabah ${c.ad} torununu bıraktı, akşam aldı. Yoruldun ama bir yıl boyunca her gülüşünü ilk sen gördün.`; } },
    { a: "Bakıcı tutun, ben gelir giderim", f: () => { const c = kisi(S._emc); yakin(c, -4); return `"Ben artık dinlenmek istiyorum" dedin. ${c.ad} anladı ama biraz kırıldı.`; } },
  ] },
  { id: "em-kahve-tartisma", w: 1.2, k: (s) => _emAday() && S.emekli.dernek && canli("arkadas").length > 0, f: () => {
    const p = sec(canli("arkadas"));
    if (sans(0.5)) { yakin(p, -6); return `Dernekte ${p.ad} ile futbol yüzünden tartıştınız. Bir hafta selam vermediniz; sonra okey masasında barıştınız.`; }
    yakin(p, 4); return `${p.ad} ile her sabah aynı bankta buluşup gazeteyi birlikte okuyorsunuz. Bulmacayı hep o bitiriyor.`;
  } },
  { id: "em-yeni-ask", w: 0.8, k: (s) => _emAday() && s.yas >= 62 && s.yas <= 85 && !canli("es").length && !canli("sevgili").length && (S.emekli.dernek || S.emekli.huzur), b: "Geç gelen bahar", m: "Dernekte biriyle çay sohbetleri uzadıkça uzuyor. Bir gün \"Yarın sahilde yürüyelim mi?\" diye sordu.", s: [
    { a: "Yürüyelim", f: () => { const p = kisiEkle({ tip: "sevgili", cins: S.tercih, yas: S.yas + rnd(-4, 4), yakinlik: 65 }); st("mutluluk", 9); return { m: `${p.ad} ile sahilde yürüdünüz. Çocukların "Bu yaşta mı?" dedi; sen "Tam da bu yaşta" dedin.`, t: "iyi" }; } },
    { a: "Bu yaştan sonra olmaz", f: () => { st("mutluluk", -1); return "Kibarca geri çevirdin. Akşam aynada uzun uzun baktın kendine."; } },
  ] },
  { id: "em-album", w: 1.2, k: (s) => _emAday() && s.yas >= 65, f: () => {
    st("mutluluk", 3);
    const ilk = S.gecmis[0];
    return `Dolabın üstünde eski bir fotoğraf albümü buldun. ${ilk ? `${ilk.ad} olduğun ilk yıldan bir fotoğraf; ne kadar gençmişsin.` : "Siyah beyaz bir düğün fotoğrafı; herkes çok ciddi."} Saatlerce sayfaları çevirdin.`;
  } },
);
