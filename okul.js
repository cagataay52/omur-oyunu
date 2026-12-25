/* Ömür — okul hayatı: sınıf arkadaşları, öğretmenler, kulüpler, disiplin, gezi, balo ve yıllık.
   Durum S.okul.oh = { ark[], ogr[], kulup, kulupYil, pop, dis, baskan, gezi }; mezuniyet yıllıkları S.yillik[]. */

const okulOgr = () => !!(S.okul && ["ilk", "orta", "lise"].includes(S.okul.tur));
const SINIF_TIP = ["Sınıf birincisi", "Sınıf komiği", "Popüler", "Sessiz", "Sporcu", "Asi", "Sanatçı ruhlu", "Dedikoducu", "Kitap kurdu", "Teknoloji meraklısı"];
const BRANSLAR = { ilk: ["Sınıf öğretmeni"], orta: ["Matematik", "Türkçe", "Fen bilimleri", "İngilizce", "Beden eğitimi", "Sosyal bilgiler"], lise: ["Matematik", "Edebiyat", "Fizik", "Kimya", "Biyoloji", "Tarih", "İngilizce", "Coğrafya", "Felsefe"] };
const KULUPLER = [
  { id: "satranc", ad: "Satranç kulübü", acik: "Zekân artar", tur: ["ilk", "orta", "lise"], f: () => { if (sans(0.6)) st("zeka", 1); } },
  { id: "futbol", ad: "Okul takımı", acik: "Sağlık ve popülerlik", tur: ["ilk", "orta", "lise"], f: (oh) => { st("saglik", rnd(1, 2)); oh.pop = kis(oh.pop + 3); } },
  { id: "tiyatro", ad: "Tiyatro kulübü", acik: "Sahne tecrübesi", tur: ["ilk", "orta", "lise"], f: (oh) => { st("mutluluk", 2); oh.pop = kis(oh.pop + 2); if (typeof snt === "function" && typeof beceriEk === "function") beceriEk(snt().o, 2); } },
  { id: "koro", ad: "Okul korosu", acik: "Müzik seviyen artar", tur: ["ilk", "orta", "lise"], f: () => { S.hobi.muzik = Math.min(100, (S.hobi.muzik || 0) + rnd(3, 6)); st("mutluluk", 1); } },
  { id: "izci", ad: "İzcilik", acik: "Doğa, kamp, ateş başı", tur: ["ilk", "orta", "lise"], f: () => { st("saglik", 1); st("mutluluk", 2); } },
  { id: "munazara", ad: "Münazara kulübü", acik: "Konuşma becerisi, popülerlik", tur: ["orta", "lise"], f: (oh) => { if (sans(0.4)) st("zeka", 1); oh.pop = kis(oh.pop + 2); } },
  { id: "robotik", ad: "Robotik kulübü", acik: "Zekâ; yarışmalar", tur: ["orta", "lise"], f: () => st("zeka", rnd(0, 2)) },
  { id: "gazete", ad: "Okul gazetesi", acik: "Yazı yeteneği", tur: ["orta", "lise"], f: () => { S.hobi.yazi = Math.min(100, (S.hobi.yazi || 0) + rnd(3, 6)); if (sans(0.4)) st("zeka", 1); } },
  { id: "cevre", ad: "Çevre gönüllüleri", acik: "İyilik ve huzur", tur: ["orta", "lise"], f: () => { S.karma = (S.karma || 0) + 1; st("mutluluk", 1); } },
];
const kulupBul = (id) => KULUPLER.find((k) => k.id === id);
const GEZILER = {
  ilk: ["hayvanat bahçesine", "bir çikolata fabrikasına", "şehrin müzesine", "planetaryuma", "itfaiye istasyonuna"],
  orta: ["Anıtkabir'e", "Çanakkale şehitliğine", "bir bilim merkezine", "Efes antik kentine", "bir orman kampına"],
  lise: ["Kapadokya'ya", "Karadeniz yaylalarına", "Pamukkale'ye", "Mardin'e", "Safranbolu'ya"],
};

function sinifArkUret(n) {
  const L = [];
  for (let i = 0; i < n; i++) {
    const cins = sec(["E", "K"]);
    let ad = adSec(cins); for (let j = 0; j < 5 && (ad === S.ad || L.some((x) => x.ad === ad)); j++) ad = adSec(cins);
    L.push({ i: i + 1, cins, ad, soyad: sec(SOYADLAR), gor: gorunusUret(cins), gorunus: ikiOrt(10, 100), zeka: ikiOrt(10, 100), tip: sec(SINIF_TIP), yak: rnd(25, 55) });
  }
  return L;
}
function okulHazir() {
  if (!okulOgr()) return null;
  const o = S.okul;
  if (!o.oh) {
    const br = BRANSLAR[o.tur].slice().sort(() => Math.random() - 0.5).slice(0, o.tur === "ilk" ? 1 : 3);
    o.oh = { ark: sinifArkUret(o.tur === "ilk" ? 5 : 6), ogr: br.map((b) => { const c = sec(["E", "K"]); return { ad: adSec(c), soyad: sec(SOYADLAR), cins: c, brans: b, il: rnd(40, 60) }; }), kulup: null, kulupYil: 0, pop: rnd(30, 55), dis: 0, baskan: false, gezi: false, sid: 1 };
  }
  return o.oh;
}
const ogrHitap = (t) => `${t.ad} ${t.cins === "K" ? "Hanım" : "Bey"}`;
const disAd = (d) => (d >= 7 ? "Okul değiştirme" : d >= 4 ? "Uzaklaştırma aldın" : d >= 2 ? "Kınama cezası" : d >= 1 ? "Sözlü uyarı" : "Temiz");
const popAd = (p) => (p >= 80 ? "Okulun yıldızı" : p >= 60 ? "Sevilen biri" : p >= 40 ? "Sıradan" : p >= 20 ? "Pek fark edilmiyorsun" : "Dışlanmış");

function disiplinEk(n, sebep) {
  const oh = okulHazir();
  if (!oh) return "";
  const once = oh.dis;
  oh.dis += n;
  const d = oh.dis;
  let m = "";
  if (once < 7 && d >= 7) {
    const eski = S.okul.ad;
    S.okul.ad = okulAdi(S.okul.tur === "ilk" ? "İlkokulu" : S.okul.tur === "orta" ? "Ortaokulu" : "Anadolu Lisesi");
    S.okul.notu = kis((S.okul.notu || 50) - 6);
    S.okul.oh = null; okulHazir().pop = 25;
    for (const p of [...canli("anne"), ...canli("baba")]) p.yakinlik = kis(p.yakinlik - 12);
    st("mutluluk", -10);
    m = `Disiplin kurulu okul değiştirme cezası verdi. ${ek(eski, "den")} ${S.okul.ad} okuluna nakledildin. Yeni okulda kimse seni tanımıyor; belki bu iyi bir şey.`;
    kayit(m, "kotu");
    return m;
  }
  if (once < 4 && d >= 4) { S.okul.notu = kis((S.okul.notu || 50) - 8); st("mutluluk", -6); for (const p of [...canli("anne"), ...canli("baba")]) p.yakinlik = kis(p.yakinlik - 8); m = `${sebep} yüzünden okuldan beş gün uzaklaştırma aldın. Evde geçen o beş gün hiç bitmedi.`; }
  else if (once < 2 && d >= 2) { for (const p of [...canli("anne"), ...canli("baba")]) p.yakinlik = kis(p.yakinlik - 4); st("mutluluk", -3); m = `${sebep} yüzünden kınama cezası aldın. Velin okula çağrıldı; eve dönüş yolu sessiz geçti.`; }
  else if (once < 1 && d >= 1) m = `Müdür yardımcısı ${sebep.toLocaleLowerCase("tr")} yüzünden seni uyardı: "Bir daha olursa tutanak tutarım."`;
  if (m) kayit(m, "kotu");
  return m;
}

/* ---------- sayfalar ---------- */
function okulHayatiSayfasi() {
  const oh = okulHazir();
  if (!oh) return { b: "Okul hayatı", h: `<p class="not">Okul hayatı ilkokuldan liseye kadar sürer.</p>${yillikBolum()}` };
  const o = S.okul, k = "oh-";
  const kl = oh.kulup && kulupBul(oh.kulup);
  let h = `<div class="mk"><span class="etiket">${esc(o.ad)} · ${o.sinif}. sınıf</span><b>${popAd(oh.pop)}</b>
    <div class="mk-iki"><div><span>Popülerlik</span><b>${Math.round(oh.pop)}</b></div><div><span>Disiplin</span><b class="${oh.dis >= 2 ? "eks" : ""}">${disAd(oh.dis)}</b></div>
    <div><span>Kulüp</span><b>${kl ? esc(kl.ad) : "Yok"}</b></div><div><span>Görev</span><b>${oh.baskan ? "Sınıf başkanı" : "Öğrenci"}</b></div></div>
    <span class="etiket">Popülerlik</span>${bar(oh.pop, "yak")}</div>`;
  h += bolum("Sınıf arkadaşların", oh.ark.map((c) => satir({ sol: `<span class="mini">${avatar(c.gor, S.yas, c.cins, { bg: "#e4ded2" })}</span>`, a: `${c.ad} ${c.soyad}${c.pid ? " ★" : ""}`, d: `${c.tip}${c.pid ? " · arkadaşın" : ""}${c.sev ? " · sevgilin" : ""}`, ek: bar(c.yak, "yak"), f: () => sayfaAc(() => sinifArkSayfasi(c)) })).join(""));
  h += bolum("Öğretmenlerin", oh.ogr.map((t, j) => satir({ a: ogrHitap(t), d: `${t.brans} · ${t.il >= 75 ? "seni çok seviyor" : t.il >= 55 ? "seni seviyor" : t.il >= 35 ? "nötr" : "senden hoşlanmıyor"}`, ek: bar(t.il, "yak"), f: () => ogretmenSor(t, j) })).join(""));
  const kulupler = KULUPLER.filter((x) => x.tur.includes(o.tur));
  h += bolum("Kulüpler", kulupler.map((x) => satir({ a: x.ad, d: x.acik, r: oh.kulup === x.id ? "Üyesin" : "", kapali: oh.kulup === x.id ? true : null, f: () => yap(() => { const eski = oh.kulup && kulupBul(oh.kulup); oh.kulup = x.id; oh.kulupYil = 0; return `${eski ? `${eski.ad} kulübünden ayrıldın. ` : ""}${x.ad} kulübüne yazıldın. İlk toplantıda herkes kendini tanıttı.`; }) })).join("") + (oh.kulup ? satir({ a: "Kulüpten ayrıl", cls: "tehlike", f: () => yap(() => { const x = kulupBul(oh.kulup); oh.kulup = null; return `${x.ad} kulübünden ayrıldın.`; }) }) : ""));
  const L = [];
  if (o.sinif >= 2) L.push(satir({ a: "Sınıf başkanlığına aday ol", d: oh.eskiBaskan ? "Geçen yılki başkanlığın sana avantaj" : "Popülerliğe bağlı bir seçim", kapali: oh.baskan ? "Zaten sınıf başkanısın" : S.bu[k + "aday"] ? "Bu yıl aday oldun" : null, f: () => yap(() => {
    S.bu[k + "aday"] = 1;
    const rakip = sec(oh.ark);
    const oy = oh.pop + rnd(-20, 25) + (oh.eskiBaskan ? 6 : 0) + (oh.ark.filter((c) => c.yak >= 60).length * 4);
    if (oy >= 55) { oh.baskan = true; oh.pop = kis(oh.pop + 6); st("mutluluk", 6); return { m: `Seçimi kazandın! ${rakip.ad} sana tebrik notu yazdı. İlk icraatın: kantin sırasına düzen getirmek.`, t: "iyi" }; }
    oh.pop = kis(oh.pop - 2); st("mutluluk", -3); return `Seçimi ${rakip.ad} kazandı. Senin afişin koridorda bir hafta asılı kaldı.`;
  }) }));
  L.push(satir({ a: "Teneffüste kantinde takıl", d: "Popülerlik artar", kapali: S.bu[k + "kantin"] ? "Bu yıl yeterince takıldın" : null, f: () => yap(() => { S.bu[k + "kantin"] = 1; oh.pop = kis(oh.pop + rnd(1, 3)); for (const c of oh.ark) c.yak = kis(c.yak + rnd(0, 3)); st("mutluluk", 2); return sec(["Kantinde tost sırasında herkesle sohbet ettin.", "Teneffüste top oynadınız; zil çalınca kimse sınıfa girmek istemedi.", "Kantinde yeni çıkan cipsi herkese tattırdın; bir anda popüler oldun."]); }) }));
  L.push(satir({ a: "Derste şaka yap", d: "Sınıf güler; öğretmen gülmeyebilir", kapali: S.bu[k + "saka"] ? "Bu yıl yeterince güldürdün" : null, f: () => yap(() => {
    S.bu[k + "saka"] = 1;
    oh.pop = kis(oh.pop + rnd(1, 5));
    const t = sec(oh.ogr);
    if (sans(0.4)) { t.il = kis(t.il - 10); const d = sans(0.5) ? disiplinEk(1, "Derste şaka yapmak") : ""; return d || `${ogrHitap(t)} seni kapı önüne çıkardı. Sınıf hâlâ gülüyordu.`; }
    return `Esprin bütün sınıfı kırdı geçirdi; ${ogrHitap(t)} bile gülümsedi.`;
  }) }));
  h += bolum("Okulda", L.join(""));
  h += yillikBolum();
  return { b: "Okul hayatı", h };
}

function ogretmenSor(t, j) {
  const k = "oh-o" + j;
  sor({ b: ogrHitap(t), m: `${t.brans} öğretmenin. ${t.il >= 70 ? "Seni çok sevdiğini herkes biliyor." : t.il < 35 ? "Seninle arası pek iyi değil." : "Seni diğer öğrencilerden ayırmıyor."}`, s: [
    { a: "Dersten sonra soru sor", f: () => { if (S.bu[k + "s"]) return "Bu yıl yeterince soru sordun."; S.bu[k + "s"] = 1; t.il = kis(t.il + rnd(4, 9)); S.okul.notu = kis(S.okul.notu + 2); st("zeka", 1); return `${ogrHitap(t)} konuyu bir daha anlattı ve "Böyle sorular sormaya devam et" dedi.`; } },
    { a: "Yaranmaya çalış", f: () => { if (S.bu[k + "y"]) return "Bu yıl yeterince yaranmaya çalıştın."; S.bu[k + "y"] = 1; t.il = kis(t.il + rnd(2, 7)); const oh = okulHazir(); oh.pop = kis(oh.pop - 4); return `${ogrHitap(t)} memnun oldu. Arka sıralardan "Öğretmenin gözdesi" diye fısıldaşıyorlar.`; } },
    { a: "Notuna itiraz et", f: () => { if (S.bu[k + "i"]) return "Bu yıl zaten itiraz ettin."; S.bu[k + "i"] = 1; if (sans(0.3 + t.il / 200)) { S.okul.notu = kis(S.okul.notu + 5); return { m: `${ogrHitap(t)} kâğıdına bir daha baktı: "Haklısın, bu soruyu yanlış okumuşum."`, t: "iyi" }; } t.il = kis(t.il - 6); return `${ogrHitap(t)} itirazını reddetti ve kâğıdını kırmızı kalemle bir daha işaretledi.`; } },
    { a: "Derste tartışmaya gir", f: () => { if (S.bu[k + "t"]) return "Bu yıl yeterince tartıştınız."; S.bu[k + "t"] = 1; const oh = okulHazir(); oh.pop = kis(oh.pop + 4); t.il = kis(t.il - rnd(8, 16)); if (sans(0.35)) return disiplinEk(1, "Öğretmene karşı gelmek") || `${ogrHitap(t)} seni müdüre gönderdi.`; return `${ogrHitap(t)} ile ders boyunca tartıştınız. Sınıf seni kahraman ilan etti; ${t.ad} pek öyle düşünmüyor.`; } },
    { a: "Vazgeç" },
  ] });
}

function sinifArkSayfasi(c) {
  const oh = okulHazir();
  if (!oh || !oh.ark.includes(c)) return okulHayatiSayfasi();
  const k = "oh-a" + c.i + "-";
  const bir = (key) => { if (S.bu[k + key]) return false; S.bu[k + key] = 1; return true; };
  let h = `<div class="mk"><div class="oh-kafa"><span class="oh-av">${avatar(c.gor, S.yas, c.cins, { bg: "#e4ded2" })}</span><div><span class="etiket">Sınıf arkadaşın</span><b>${esc(c.ad)} ${esc(c.soyad)}</b><small>${esc(c.tip)}</small></div></div>
    <span class="etiket">Yakınlık</span>${bar(c.yak, "yak")}</div>`;
  const L = [
    satir({ a: "Teneffüste sohbet et", kapali: S.bu[k + "s"] ? "Bu yıl konuştunuz" : null, f: () => yap(() => { bir("s"); c.yak = kis(c.yak + rnd(6, 12)); st("mutluluk", 1); return sec([`${c.ad} ile en sevdiğiniz çizgi filmi konuştunuz.`, `${c.ad} sana ailesinin yaz tatili planlarını anlattı.`, `${c.ad} ile öğretmenlerin taklidini yaptınız.`, `${c.ad} ile hangi lisenin daha iyi olduğunu tartıştınız.`]); }) }),
    satir({ a: "Birlikte ders çalışın", d: "Notun ve yakınlığın artar", kapali: S.bu[k + "d"] ? "Bu yıl çalıştınız" : null, f: () => yap(() => { bir("d"); c.yak = kis(c.yak + rnd(3, 8)); S.okul.notu = kis(S.okul.notu + (c.zeka >= 60 ? 3 : 1)); return c.zeka >= 60 ? `${c.ad} sana kesirleri öyle bir anlattı ki ilk kez anladın.` : `${c.ad} ile çalışmaya oturdunuz; çoğunlukla sohbet ettiniz.`; }) }),
  ];
  if (!c.pid) L.push(satir({ a: "Arkadaşlık teklif et", d: "Yakınlık 60 ve üstü olmalı", kapali: c.yak < 60 ? "Henüz o kadar yakın değilsiniz" : null, f: () => yap(() => { const p = kisiEkle({ tip: "arkadas", ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, gorunus: c.gorunus, zeka: c.zeka, yas: S.yas, yakinlik: c.yak }); c.pid = p.id; st("mutluluk", 5); return { m: `${c.ad} ile artık en iyi arkadaşsınız. Okul çıkışlarını birlikte yürüyorsunuz.`, t: "iyi" }; }) }));
  if (S.yas >= 13 && !c.sev && c.cins === S.tercih && !canli("sevgili").length && !canli("es").length) L.push(satir({ a: "Hoşlandığını söyle", d: "Riskli; bütün okul duyabilir", kapali: S.bu[k + "a"] ? "Bu yıl söyledin" : null, f: () => yap(() => {
    bir("a");
    const p = 0.15 + c.yak / 200 + (S.st.gorunus - c.gorunus) / 200 + oh.pop / 400;
    if (sans(kis(p * 100, 5, 85) / 100)) { const s = kisiEkle({ tip: "sevgili", ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, gorunus: c.gorunus, zeka: c.zeka, yas: S.yas, yakinlik: kis(c.yak + 10) }); c.sev = s.id; st("mutluluk", 10); return { m: `${c.ad} kızardı ve "Ben de" dedi. Teneffüslerde el ele geziyorsunuz.`, t: "iyi" }; }
    c.yak = kis(c.yak - 10); oh.pop = kis(oh.pop - 5); st("mutluluk", -7); return `${c.ad} "Biz arkadaşız ya" dedi. Ertesi gün bütün sınıf biliyordu.`;
  }) }));
  L.push(satir({ a: "Dalga geç", d: "Popülerlik kazanabilirsin, düşman da", cls: "tehlike", kapali: S.bu[k + "z"] ? "Bu yıl yeterince üzdün" : null, f: () => yap(() => {
    bir("z"); c.yak = kis(c.yak - rnd(20, 35)); S.karma = (S.karma || 0) - 2;
    oh.pop = kis(oh.pop + (c.tip === "Popüler" ? -6 : rnd(-2, 5)));
    if (sans(0.35)) { const d = disiplinEk(1, "Akran zorbalığı"); if (d) return d; }
    if (c.yak < 10 && !c.dus && sans(0.4)) { const p = typeof yeniDusman === "function" ? yeniDusman("okulda onunla dalga geçtin", { ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, yas: S.yas }) : null; if (!p) return `${c.ad} sana küstü.`; c.dus = p.id; return `${c.ad} artık senden nefret ediyor. Bunu unutmayacak.`; }
    return `${c.ad} ile bütün sınıfın önünde dalga geçtin. Bazıları güldü; ${c.ad} gülmedi.`;
  }) }));
  L.push(satir({ a: "Kavga et", cls: "tehlike", kapali: S.bu[k + "k"] ? "Bu yıl kavga ettiniz" : null, f: () => yap(() => {
    bir("k"); c.yak = kis(c.yak - 25); st("saglik", -rnd(1, 5));
    const kazandi = sans(0.5 + (S.st.saglik - 60) / 200);
    oh.pop = kis(oh.pop + (kazandi ? 4 : -3));
    const d = disiplinEk(sans(0.5) ? 2 : 1, "Okulda kavga etmek");
    return `${kazandi ? `Bahçede ${c.ad} ile kavga ettin; ${c.ad} yerde kaldı.` : `${c.ad} ile kavga ettin ve burnun kanadı.`}${d ? " " + d : ""}`;
  }) }));
  h += bolum("Neler yapabilirsin", L.join(""));
  return { b: c.ad, h };
}

/* ---------- yıllık ---------- */
function yillikUnvan(o) {
  const oh = o.oh || {};
  const L = [];
  if (oh.baskan || oh.eskiBaskan) L.push("Sınıf başkanı");
  if ((o.notu || 0) >= 88) L.push("En çalışkan");
  if ((oh.pop || 0) >= 85) L.push("Okulun en popüleri");
  if ((oh.dis || 0) >= 4) L.push("Disiplin kurulunun müdavimi");
  if (oh.kulup && (oh.kulupYil || 0) >= 2) L.push(`${kulupBul(oh.kulup).ad.replace(/ kulübü$/, "")} yıldızı`);
  if (S.st.gorunus >= 85) L.push("En yakışıklı / en güzel");
  if (!L.length) L.push(sec(["Sessiz ama derin", "En güzel gülen", "Kantin müdavimi", "Herkesin dostu", "Geleceğin bilinmezi"]));
  return L.slice(0, 2).join(" · ");
}
function yillikNotu(c) {
  if (c.sev) return sec(["Seni hiç unutmayacağım. Bilmiyorum başka ne yazılır.", "Teneffüsleri sensiz düşünemiyorum."]);
  if (c.dus) return sec(["Yazacak bir şey bulamadım.", "Başarılar. Sanırım."]);
  if (c.yak >= 70) return sec(["Kanka sen bambaşkasın, sakın değişme!", "Sınıfın en iyisi sendin. Yıllar sonra görüşmezsek küserim.", "Bütün kopya kâğıtlarımızın bekçisine…", "Gülmekten öldüğümüz o fizik dersini unutma!"]);
  if (c.yak >= 45) return sec(["Seni tanıdığıma sevindim, hayatta başarılar.", "Güzel bir yıldı, iyi ki aynı sınıftaydık.", "Üniversitede görüşürüz belki!"]);
  return sec(["Başarılar.", "İyi tatiller.", "Hayatında mutluluklar.", "Seni pek tanıyamadım ama iyi biri gibisin."]);
}
function yillikYap(o, tur) {
  const oh = o.oh;
  if (!oh) return;
  S.yillik = S.yillik || [];
  const y = { okul: o.ad, tur, yil: (S.dogum || 2026) + S.yas, unvan: yillikUnvan(o), not: Math.round(o.notu || 0), kulup: oh.kulup ? kulupBul(oh.kulup).ad : null,
    ark: oh.ark.map((c) => ({ ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, not: yillikNotu(c) })) };
  S.yillik.push(y);
  kayit(`${tur === "lise" ? "Lise" : "Ortaokul"} yıllığın basıldı. Altında senin için "${y.unvan}" yazıyor.`, "iyi");
}
function yillikBolum() {
  if (!S.yillik || !S.yillik.length) return "";
  return bolum("Yıllıkların", S.yillik.map((y) => satir({ a: `${y.tur === "lise" ? "Lise" : "Ortaokul"} yıllığı · ${y.yil}`, d: `${y.okul} · ${y.unvan}`, f: () => sayfaAc(() => yillikSayfasi(y)) })).join(""));
}
function yillikSayfasi(y) {
  const sen = avatar(S.gor, y.tur === "lise" ? 17 : 13, S.cins, { bg: "#e4ded2" });
  let h = `<div class="yillik"><div class="yl-bas"><span class="etiket">${esc(y.okul)} · ${y.yil} mezunları</span>
    <div class="yl-sen"><span class="oh-av">${sen}</span><div><b>${esc(S.ad)} ${esc(S.soyad)}</b><small>${esc(y.unvan)}</small>${y.kulup ? `<small>${esc(y.kulup)}</small>` : ""}<small>Mezuniyet notu ${y.not}</small></div></div></div>
    <div class="yl-izgara">${y.ark.map((c) => `<div class="yl-k"><span class="oh-av">${avatar(c.gor, y.tur === "lise" ? 17 : 13, c.cins, { bg: "#e4ded2" })}</span><b>${esc(c.ad)}</b><i>"${esc(c.not)}"</i></div>`).join("")}</div></div>`;
  return { b: "Yıllık", h };
}

/* ---------- yıl akışı ---------- */
const _egitimOkul = egitimYili;
egitimYili = function () {
  const o = S.okul, tur = o && o.tur, eg = S.egitim;
  _egitimOkul();
  if (o && o.oh && S.okul !== o && ((tur === "lise" && S.egitim === 3 && eg < 3) || (tur === "orta" && S.egitim === 2 && eg < 2))) yillikYap(o, tur);
};

YIL_KANCA.push(() => {
  const oh = okulHazir();
  if (!oh || S.hapis) return;
  const o = S.okul;
  // kulüp etkisi
  if (oh.kulup) { const x = kulupBul(oh.kulup); if (x && x.tur.includes(o.tur)) { x.f(oh); oh.kulupYil++; } else oh.kulup = null; }
  // öğretmen ilişkisi notu etkiler
  const ort = oh.ogr.reduce((t, x) => t + x.il, 0) / oh.ogr.length;
  if (o.notu != null) o.notu = kis(Math.round(o.notu + (ort - 50) / 12));
  for (const t of oh.ogr) t.il = kis(t.il + ((o.notu || 50) >= 75 ? 2 : (o.notu || 50) < 35 ? -2 : 0) + rnd(-2, 2));
  // arkadaşlıklar biraz söner
  for (const c of oh.ark) c.yak = kis(c.yak - (c.pid || c.sev ? 1 : rnd(1, 4)));
  // popülerlik ortalamaya döner
  oh.pop = kis(oh.pop + (50 - oh.pop) * 0.15 + (S.st.gorunus - 50) / 25);
  // devamsızlık disiplin getirir
  if ((S.bu.as || 0) >= 2 && sans(0.45)) disiplinEk(1, "Devamsızlık");
  // disiplin zamanla silinir
  if (oh.dis > 0 && oh.dis < 7 && !S.bu["oh-dis"]) oh.dis = Math.max(0, oh.dis - 1);
  if (S.okul.oh && S.okul.oh.baskan) { S.okul.oh.baskan = false; S.okul.oh.eskiBaskan = true; }
});

/* ---------- kariyer sayfasına bağlantı ---------- */
const _kariyerOkul = kariyerSayfasi;
kariyerSayfasi = function () {
  const r = _kariyerOkul();
  if (okulOgr() && !S.hapis) {
    const oh = okulHazir();
    const row = bolum("Okul hayatı", satir({ a: "Sınıfın, öğretmenlerin ve kulübün", d: `${popAd(oh.pop)} · ${oh.kulup ? kulupBul(oh.kulup).ad : "Kulübe yazılmadın"}${oh.dis >= 1 ? " · " + disAd(oh.dis) : ""}`, f: () => sayfaAc(okulHayatiSayfasi) }));
    const i = r.h.indexOf("<h3>Okul</h3>");
    r.h = i >= 0 ? r.h.slice(0, i) + row + r.h.slice(i) : row + r.h;
  } else if (S.yillik && S.yillik.length && !S.okul) r.h += yillikBolum();
  return r;
};
ROZETLER.push({ id: "okul-kupa", ad: "Okulun gururu", acik: "Bir okul kulübüyle yarışma kazan" }, { id: "balo", ad: "Balonun yıldızı", acik: "Mezuniyet balosunda kral ya da kraliçe seçil" });

/* ---------- olaylar ---------- */
const ohA = () => okulHazir();
const ohArk = () => { const oh = ohA(); return oh.ark.slice().sort((a, b) => b.yak - a.yak)[0]; };
OLAYLAR.push(
  { id: "ok-gezi", w: 3, k: (s) => okulOgr() && !s.hapis && ohA() && !ohA().gezi && ((s.okul.tur === "ilk" && s.okul.sinif >= 3) || (s.okul.tur === "orta" && s.okul.sinif >= 7) || (s.okul.tur === "lise" && s.okul.sinif >= 10)), b: "Okul gezisi", m: () => { const oh = ohA(); oh._gz = sec(GEZILER[S.okul.tur]); return `Okul ${oh._gz} bir gezi düzenliyor. Velinden imzalı izin kâğıdı istiyorlar.`; }, s: [
    { a: "Geziye katıl", f: () => {
      const oh = ohA(); oh.gezi = true; const c = sec(oh.ark); c.yak = kis(c.yak + 15); st("mutluluk", 7);
      const r = Math.random();
      if (r < 0.12) { st("mutluluk", -4); return { m: `Gezide gruptan koptun ve yarım saat kayboldun. Öğretmenin seni bulduğunda hem ağladı hem kızdı. ${c.ad} yanından hiç ayrılmadı.`, t: "kotu" }; }
      if (r < 0.3) { oh.pop = kis(oh.pop + 6); return `Dönüş yolunda otobüste mikrofonu sen aldın; bütün sınıf seninle şarkı söyledi. ${c.ad} o günü yıllığa yazacağını söyledi.`; }
      return sec([`Gezide ${c.ad} ile yan yana oturdunuz; sandviçlerinizi paylaştınız. O günden beri daha yakınsınız.`, `Gezi boyunca fotoğraf çektin. Rehberin anlattıklarını unuttun ama ${c.ad} ile güldüklerinizi hiç unutmayacaksın.`, `Gezide hediyelik eşya dükkânında harçlığının hepsini bir anahtarlığa verdin. Değerdi.`]);
    } },
    { a: "Katılma", f: () => { const oh = ohA(); oh.gezi = true; oh.pop = kis(oh.pop - 2); st("mutluluk", -2); return "Geziye gitmedin. Ertesi gün herkes otobüste olanları anlatıyordu; sen sadece dinledin."; } },
  ] },
  { id: "ok-balo", w: 20, k: (s) => okulOgr() && s.okul.tur === "lise" && s.okul.sinif >= 12 && s.yas >= 17 && !s.bayrak.balo && !s.hapis, b: "Mezuniyet balosu", m: () => { S.bayrak.balo = 1; return "Mezuniyet balosu yaklaşıyor. Herkes kıyafetini, kiminle gideceğini konuşuyor."; }, s: [
    { a: "Sevdiğin biriyle git", f: () => baloGit("es") },
    { a: "Arkadaşlarınla git", f: () => baloGit("ark") },
    { a: "Şık bir kıyafetle tek git", f: () => baloGit("tek") },
    { a: "Baloya gitme", f: () => { st("mutluluk", -3); return "Baloya gitmedin. Gece fotoğraflarını sosyal medyada görünce biraz içerledin."; } },
  ] },
  { id: "ok-ogretmenler-gunu", w: 1.5, k: (s) => okulOgr() && !s.hapis && ohA() && !s.bu["oh-og"], b: "Öğretmenler Günü", m: () => { S.bu["oh-og"] = 1; const t = ohA().ogr.slice().sort((a, b) => b.il - a.il)[0]; ohA()._t = t; return `24 Kasım Öğretmenler Günü. ${ogrHitap(t)} için ne yapacaksın?`; }, s: [
    { a: "Çiçek götür", f: () => { const t = ohA()._t; t.il = kis(t.il + 10); return `${ogrHitap(t)} çiçeği masasına koydu ve gün boyu ona baktı.`; } },
    { a: "Kart yaz", f: () => { const t = ohA()._t; t.il = kis(t.il + 14); st("mutluluk", 2); return `Karta "Bana okumayı sevdiren sizsiniz" yazdın. ${ogrHitap(t)} kartı yıllarca saklayacak.`; } },
    { a: "Bir şey yapma", f: () => "Herkes hediye getirirken sen sırana oturdun. Kimse bir şey demedi." },
  ] },
  { id: "ok-yeni-ogrenci", w: 1.2, k: (s) => okulOgr() && !s.hapis && ohA() && ohA().ark.length < 9, b: "Yeni öğrenci", m: () => { const oh = ohA(); const c = sinifArkUret(1)[0]; c.i = ++oh.sid + 100; c.yak = 20; oh._yeni = c; return `Sınıfa ${c.ad} adında yeni bir öğrenci geldi. Başka bir şehirden taşınmışlar; teneffüste tek başına duruyor.`; }, s: [
    { a: "Yanına git", f: () => { const oh = ohA(), c = oh._yeni; c.yak = 65; oh.ark.push(c); S.karma = (S.karma || 0) + 2; st("mutluluk", 3); return `${c.ad} ile tanıştın. İlk gününü ona okulu gezdirerek geçirdin.`; } },
    { a: "Umursama", f: () => { const oh = ohA(), c = oh._yeni; oh.ark.push(c); return `${c.ad} birkaç hafta yalnız takıldı; sonra arka sıradakilerle arkadaş oldu.`; } },
    { a: "Dalga geç", f: () => { const oh = ohA(), c = oh._yeni; c.yak = 5; oh.ark.push(c); S.karma = (S.karma || 0) - 3; oh.pop = kis(oh.pop + rnd(-3, 3)); return disiplinEk(1, "Yeni öğrenciye zorbalık") || `${ek(c.ad, "in")} şivesiyle dalga geçtin. Sınıfın yarısı güldü; diğer yarısı sana tuhaf baktı.`; } },
  ] },
  { id: "ok-haksiz-not", w: 1.2, k: (s) => okulOgr() && !s.hapis && ohA() && ohA().ogr.some((t) => t.il < 45), b: "Haksız not", m: () => { const t = ohA().ogr.slice().sort((a, b) => a.il - b.il)[0]; ohA()._t = t; return `${ogrHitap(t)} sınav kâğıdında doğru cevabına yanlış verdi. Arkadaşının aynı cevabı doğru sayılmış.`; }, s: [
    { a: "Kibarca itiraz et", f: () => { const t = ohA()._t; if (sans(0.6)) { S.okul.notu = kis(S.okul.notu + 4); t.il = kis(t.il + 6); return { m: `${ogrHitap(t)} hatasını kabul etti: "Dikkatin için teşekkürler."`, t: "iyi" }; } return `${ogrHitap(t)} "Benim kâğıdım, benim kararım" dedi.`; } },
    { a: "Velini okula getir", f: () => { const t = ohA()._t; S.okul.notu = kis(S.okul.notu + 4); t.il = kis(t.il - 15); return `Annenle baban müdürün odasına girdi; notun düzeltildi. ${ogrHitap(t)} artık sana hiç gülümsemiyor.`; } },
    { a: "Boş ver", f: () => { st("mutluluk", -2); return "İçin yandı ama sesini çıkarmadın."; } },
  ] },
  { id: "ok-kulup-yarisma", w: 2, k: (s) => okulOgr() && !s.hapis && ohA() && ohA().kulup && ohA().kulupYil >= 1 && !s.bu["oh-yr"], b: "Okullar arası yarışma", m: () => { S.bu["oh-yr"] = 1; const x = kulupBul(ohA().kulup); return `${x.ad} il genelindeki okullar arası yarışmaya katılıyor. Takımda sen de varsın.`; }, s: [
    { a: "Hazırlan ve yarış", f: () => {
      const oh = ohA(), x = kulupBul(oh.kulup);
      const g = oh.kulupYil * 8 + (["satranc", "robotik", "munazara", "gazete"].includes(x.id) ? S.st.zeka : x.id === "futbol" || x.id === "izci" ? S.st.saglik : x.id === "koro" ? (S.hobi.muzik || 30) : S.st.mutluluk) * 0.6 + rnd(-20, 25);
      if (g >= 70) { rozetVer("okul-kupa"); oh.pop = kis(oh.pop + 10); st("mutluluk", 10); S.okul.kupa = (S.okul.kupa || 0) + 1; return { m: `${x.ad} il birincisi oldu! Kupayı okulun vitrinine sen koydun; adın tören sırasında okundu.`, t: "iyi" }; }
      if (g >= 50) { oh.pop = kis(oh.pop + 4); st("mutluluk", 4); return `${x.ad} ilde üçüncü oldu. Madalyan bronz ama gururun altın.`; }
      st("mutluluk", -3); return `${x.ad} ilk turda elendi. Dönüş yolunda takım arkadaşların "Seneye" dedi.`;
    } },
    { a: "Yedek kal", f: () => "Yarışmayı tribünden izledin. Takım sensiz de idare etti." },
  ] },
  { id: "ok-kavga-izle", w: 1.2, k: (s) => okulOgr() && !s.hapis && s.yas >= 9 && ohA(), b: "Teneffüste kavga", m: () => { const oh = ohA(); oh._k = sec(oh.ark); return `Bahçede ${oh._k.ad} ile başka sınıftan biri kavgaya tutuştu. Etraflarında halka oluştu.`; }, s: [
    { a: "Araya gir", f: () => { const oh = ohA(), c = oh._k; c.yak = kis(c.yak + 12); if (sans(0.35)) { st("saglik", -3); return disiplinEk(1, "Kavgaya karışmak") || `Araya girerken bir yumruk da sen yedin. ${c.ad} sana minnettar.`; } return `İkisini ayırdın. ${c.ad} sonra "Sağ ol, kafam atmıştı" dedi.`; } },
    { a: "Öğretmene haber ver", f: () => { const oh = ohA(); oh.pop = kis(oh.pop - 3); oh.ogr[0].il = kis(oh.ogr[0].il + 5); return "Nöbetçi öğretmeni çağırdın. Kavga bitti ama bazıları sana \"ispiyoncu\" diyor."; } },
    { a: "İzle", f: () => "Halkanın içinden izledin. Zil çalınca herkes dağıldı." },
  ] },
  { id: "ok-disiplin-kurulu", w: 6, k: (s) => okulOgr() && !s.hapis && ohA() && ohA().dis >= 3 && ohA().dis < 7 && !s.bu["oh-dk"], b: "Disiplin kurulu", m: () => { S.bu["oh-dk"] = 1; S.bu["oh-dis"] = 1; return "Hakkında disiplin soruşturması açıldı. Kurul senden yazılı savunma istiyor."; }, s: [
    { a: "Özür dileyen bir savunma yaz", f: () => { const oh = ohA(); if (sans(0.6)) { oh.dis = Math.max(0, oh.dis - 1.5); return { m: "Savunman kurulu yumuşattı; dosyan uyarıyla kapandı.", t: "iyi" }; } return disiplinEk(1, "Disiplin soruşturması") || "Kurul savunmanı yetersiz buldu."; } },
    { a: "Haklı olduğunu savun", f: () => { if (sans(0.25)) { ohA().pop = kis(ohA().pop + 5); return "Savunman kurulu ikna etti. Koridorda alkışlandın."; } return disiplinEk(2, "Disiplin soruşturması") || "Kurul savunmanı kibirli buldu."; } },
    { a: "Velini getir", f: () => { const oh = ohA(); oh.dis = Math.max(0, oh.dis - 1); for (const p of [...canli("anne"), ...canli("baba")]) p.yakinlik = kis(p.yakinlik - 5); return "Annen kurulun önünde senin adına söz verdi. Ceza hafifletildi; ama eve dönünce asıl kurul toplandı."; } },
  ] },
  { id: "ok-ask-mektubu", w: 1.2, k: (s) => okulOgr() && !s.hapis && s.yas >= 12 && ohA() && ohA().ark.some((c) => c.cins === s.tercih && !c.sev) && !canli("sevgili").length && !canli("es").length, b: "Sıradaki not", m: () => { const oh = ohA(); const c = sec(oh.ark.filter((x) => x.cins === S.tercih && !x.sev)); oh._k = c; return `Sıranın gözünde katlanmış bir kâğıt buldun: "Seninle teneffüste konuşabilir miyiz? — ${c.ad}"`; }, s: [
    { a: "Teneffüste buluş", f: () => { const oh = ohA(), c = oh._k; if (sans(0.6)) { const p = kisiEkle({ tip: "sevgili", ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, gorunus: c.gorunus, zeka: c.zeka, yas: S.yas, yakinlik: 65 }); c.sev = p.id; c.yak = kis(c.yak + 20); st("mutluluk", 9); return { m: `${c.ad} senden hoşlandığını söyledi. Artık sevgilisiniz; bütün okul sizi konuşuyor.`, t: "iyi" }; } c.yak = kis(c.yak + 8); return `${c.ad} aslında matematik ödevini soracakmış. Yine de güzel sohbet ettiniz.`; } },
    { a: "Görmezden gel", f: () => { const c = ohA()._k; c.yak = kis(c.yak - 10); return `Notu çantana koydun ve bir daha bakmadın. ${c.ad} birkaç gün sana bakamadı.`; } },
  ] },
  { id: "ok-tayin", w: 1, k: (s) => okulOgr() && !s.hapis && ohA() && ohA().ogr.some((t) => t.il >= 75), f: () => {
    const oh = ohA(); const t = oh.ogr.slice().sort((a, b) => b.il - a.il)[0];
    st("mutluluk", -4);
    const c = sec(["E", "K"]); Object.assign(t, { ad: adSec(c), soyad: sec(SOYADLAR), cins: c, il: 45 });
    return `En sevdiğin öğretmenin başka bir şehre tayin oldu. Son derste sınıfça hediye aldınız; o da ağladı. Yerine ${ogrHitap(t)} geldi.`;
  } },
);

function baloGit(kim) {
  const oh = ohA();
  let m = "";
  const kral = (oh.pop + S.st.gorunus) / 2 + rnd(-15, 15) + (kim === "tek" ? 4 : 0);
  if (kim === "es") {
    const sv = canli("sevgili")[0];
    if (sv) m = `${sv.ad} ile baloya gittiniz; ilk dansınız bütün salonun önündeydi.`;
    else {
      const c = oh.ark.filter((x) => x.cins === S.tercih).sort((a, b) => b.yak - a.yak)[0];
      if (c && sans(0.35 + c.yak / 200)) { m = `${c.ad} baloya seninle gitmeyi kabul etti. O gece salonda sadece ikiniz vardınız sanki.`; if (sans(0.5)) { const p = kisiEkle({ tip: "sevgili", ad: c.ad, soyad: c.soyad, cins: c.cins, gor: c.gor, gorunus: c.gorunus, zeka: c.zeka, yas: S.yas, yakinlik: 65 }); c.sev = p.id; m += " Balonun sonunda sevgili olmaya karar verdiniz."; } }
      else { st("mutluluk", -4); m = `${c ? c.ad : "Hoşlandığın kişi"} başkasıyla gidiyormuş. Sonunda arkadaşlarınla gittin.`; }
    }
  } else if (kim === "ark") { for (const c of oh.ark) c.yak = kis(c.yak + 5); m = "Arkadaşlarınla baloya gittin; sabaha kadar dans ettiniz, bütün fotoğraflarda gözleriniz kapalı."; }
  else { if (S.yas >= 17) para(-fx(8000)); m = "Şık kıyafetinle salona girdiğinde herkes döndü baktı."; }
  st("mutluluk", 8);
  if (kral >= 68) { rozetVer("balo"); oh.pop = kis(oh.pop + 10); m += ` Gecenin sonunda balo ${S.cins === "K" ? "kraliçesi" : "kralı"} seçildin! Tacını hâlâ saklıyorsun.`; return { m, t: "iyi" }; }
  return m;
}
