/* Ömür — flört ve evlilik: tanışma uygulaması, evlenme teklifi, kız isteme, nişan, düğün planlama,
   yasak ilişki, kıskançlık ve evlilik terapisi.
   Durum S.ask = { uyg: { premium, prof, es[] }, plan: {...}, yasak: {...}, terapi: pid, dugun: {...} }. */

const askD = () => S.ask || (S.ask = { uyg: null, plan: null, yasak: null, terapi: null, dugun: null });
const UYG_AD = "Kalp Kalbe";
const ILGILER = ["kamp", "kahve", "kitap", "yoga", "futbol", "dizi", "seyahat", "yemek yapmak", "fotoğraf", "konser", "kedi", "köpek", "dağcılık", "tavla", "bisiklet", "resim", "dans", "oyun"];
const BIYO = [
  "Hayatta iki şeyden emin değilim: ananas pizzaya yakışır mı ve sen sağa kaydırır mısın.",
  "Annem çok seveceğini söylüyor. Annem herkes için böyle söylüyor.",
  "Pazar kahvaltısı benim dinim.",
  "Boyum 1.80 (ayakkabıyla).",
  "Ciddi bir ilişki arıyorum. Ya da en azından ciddi bir kahve.",
  "Kedim onaylamazsa olmaz.",
  "Hafta içi plaza, hafta sonu dağ.",
  "Seyahat etmeyi, gülmeyi ve kısa biyografileri severim.",
  "Burada ne yaptığımı ben de bilmiyorum.",
  "Önce mesaj, sonra çay, sonra bakarız.",
];

function uygAday() {
  const a = aday();
  if (a.yas < 18) a.yas = 18;
  a.ilgi = ILGILER.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  a.bio = sec(BIYO);
  a.km = rnd(1, 35);
  a.catfish = sans(0.08);
  a.dolan = !a.catfish && sans(0.05);
  a.kimya = rnd(20, 70);
  a.yak = 0;
  a.bul = 0;
  a.uid = Math.random().toString(36).slice(2, 8);
  return a;
}
let uygKart = null;
const uygHak = () => (askD().uyg && askD().uyg.premium ? 60 : 20);

function uygProfilSatir() {
  const A = askD(), u = A.uyg;
  return [
    satir({ a: "Profesyonel fotoğraf çektir", d: tl(fx(2500)), kapali: S.bu["ak-foto"] ? "Bu yıl çektirdin" : S.para < fx(2500) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu["ak-foto"] = 1; para(-fx(2500)); u.prof = kis(u.prof + rnd(8, 15)); return "Fotoğrafçı seni gün batımında, hafif yandan çekti. Profilin bambaşka oldu."; }) }),
    satir({ a: "Biyografini yeniden yaz", kapali: S.bu["ak-bio"] ? "Bu yıl yazdın" : null, f: () => sor({ b: "Biyografi", m: "Profiline ne yazacaksın?", s: [
      { a: "Esprili bir şey", f: () => { S.bu["ak-bio"] = 1; const d = rnd(-3, 12); u.prof = kis(u.prof + d); return d > 3 ? "Esprin tuttu; mesaj kutun doldu." : "Esprini kimse anlamadı. Belki de sorun espride değildir."; } },
      { a: "Romantik bir şey", f: () => { S.bu["ak-bio"] = 1; u.prof = kis(u.prof + rnd(0, 8)); return "\"Gün batımlarını paylaşacak birini arıyorum\" yazdın. Klasik ama işe yarıyor."; } },
      { a: "Dürüst ve kısa", f: () => { S.bu["ak-bio"] = 1; u.prof = kis(u.prof + rnd(2, 6)); return "Kendini üç cümleyle anlattın. Kimse yalan söylediğini düşünmedi."; } },
    ] }) }),
    u.premium
      ? satir({ a: "Premium üyeliği iptal et", f: () => yap(() => { u.premium = false; return "Premium üyeliğini iptal ettin."; }) })
      : satir({ a: "Premium'a geç", d: `Ayda ${tl(fx(350))} · üç kat kaydırma, daha görünür profil`, f: () => yap(() => { u.premium = true; return `${UYG_AD} Premium'a geçtin. Profilin artık daha çok kişiye gösteriliyor.`; }) }),
    satir({ a: "Uygulamayı sil", cls: "tehlike", f: () => yap(() => { A.uyg = null; uygKart = null; return `${UYG_AD}'yi telefonundan sildin. İçin biraz rahatladı.`; }) }),
  ].join("");
}
function uygSayfasi() {
  const A = askD(), u = A.uyg;
  if (S.yas < 18) return { b: UYG_AD, h: `<p class="not">${UYG_AD} 18 yaşından büyükler içindir.</p>` };
  if (!u) return { b: UYG_AD, h: `<div class="mk"><span class="etiket">Tanışma uygulaması</span><b>${UYG_AD}</b><small>Profilini oluştur, sağa kaydır, eşleş ve buluş. Fotoğraflar her zaman gerçeği göstermez.</small></div>` + bolum("Başla", satir({ a: `${UYG_AD}'yi indir`, d: "Ücretsiz · premium isteğe bağlı", f: () => { A.uyg = { premium: false, prof: kis(S.st.gorunus * 0.5 + rnd(10, 30)), es: [] }; uygKart = null; sayfaCiz(); } })) };
  if (!uygKart || uygKart.sahip !== S.id + "-" + S.yas) { uygKart = uygAday(); uygKart.sahip = S.id + "-" + S.yas; }
  const a = uygKart, kalan = uygHak() - (S.bu.kaydir || 0);
  const supHak = (u.premium ? 3 : 1) - (S.bu.super || 0);
  let h = `<div class="ka-kart"><span class="ka-av">${avatar(a.gor, a.yas, a.cins, { mutluluk: 70 })}</span>
    <div class="ka-bilgi"><b>${esc(a.ad)}, ${a.yas}</b><span>${esc(a.meslek)} · ${a.km} km uzakta</span><p>"${esc(a.bio)}"</p><div class="cips">${a.ilgi.map((x) => `<span class="cip">${esc(x)}</span>`).join("")}</div></div></div>
    <div class="tuslar yan ka-tus">
      <button class="btn" data-a="${act(() => uygKaydir(false))}" ${kalan <= 0 ? 'aria-disabled="true"' : ""}>Geç</button>
      <button class="btn" data-a="${act(() => uygKaydir("super"))}" ${kalan <= 0 || supHak <= 0 ? 'aria-disabled="true"' : ""}>Süper beğeni</button>
      <button class="btn ana" data-a="${act(() => uygKaydir(true))}" ${kalan <= 0 ? 'aria-disabled="true"' : ""}>Beğen</button>
    </div><p class="not">${kalan > 0 ? `Bu yıl ${kalan} kaydırma hakkın kaldı.` : "Bu yılki kaydırma hakkın bitti."} Profil gücün ${Math.round(u.prof)}.</p>`;
  if (u.es.length) h += bolum(`Eşleşmeler (${u.es.length})`, u.es.map((c) => satir({ sol: `<span class="mini">${avatar(c.gor, c.yas, c.cins)}</span>`, a: `${c.ad}, ${c.yas}`, d: c.bul ? `${c.bul} kez buluştunuz` : c.yak ? "Mesajlaşıyorsunuz" : "Yeni eşleşme · ilk mesajı at", ek: bar(c.yak, "yak"), f: () => sayfaAc(() => eslesmeSayfasi(c)) })).join(""));
  h += bolum("Profilin", uygProfilSatir());
  return { b: UYG_AD, h };
}

function uygKaydir(begen) {
  const u = askD().uyg, a = uygKart;
  if (!u || !a) return;
  if ((S.bu.kaydir || 0) >= uygHak()) { tost("Bu yılki kaydırma hakkın bitti"); return; }
  S.bu.kaydir = (S.bu.kaydir || 0) + 1;
  uygKart = null;
  if (begen) {
    if (begen === "super") S.bu.super = (S.bu.super || 0) + 1;
    const p = 0.18 + (u.prof - a.gorunus) / 180 + (u.premium ? 0.08 : 0) + (begen === "super" ? 0.2 : 0) + (a.catfish || a.dolan ? 0.25 : 0);
    if (sans(kis(p * 100, 4, 85) / 100)) {
      if (u.es.length >= 8) u.es.shift();
      u.es.push(a);
      tost(`${a.ad} ile eşleştin!`);
    }
  }
  sayfaCiz();
}

function eslesmeSayfasi(c) {
  const u = askD().uyg;
  if (!u || !u.es.includes(c)) return uygSayfasi();
  const k = "ak-e" + c.uid;
  let h = `<div class="ka-kart kucuk"><span class="ka-av">${avatar(c.gor, c.yas, c.cins, { mutluluk: 70 })}</span><div class="ka-bilgi"><b>${esc(c.ad)}, ${c.yas}</b><span>${esc(c.meslek)}</span><p>"${esc(c.bio)}"</p><span class="etiket">Aranızdaki çekim</span>${bar(c.yak, "yak")}</div></div>`;
  const L = [
    satir({ a: "Mesajlaş", d: c.soh && c.soh.length ? c.soh[c.soh.length - 1].m.split("\n").pop() : "Bir merhaba de", kapali: kkHak(c) <= 0 ? "Bu yıl yeterince yazıştınız" : null, f: () => { if (telModu()) sayfaAc(() => kkSohbet(c)); else if (telefonVar()) { cepAc("kalp"); sayfaAc(() => kkSohbet(c)); } else tost("Telefonun yanında değil", "sade"); } }),
    satir({ a: "Buluşmaya çık", d: "Mekânı seç", kapali: c.yak < 20 ? "Önce biraz yazışın" : S.bu[k + "b"] ? "Bu yıl buluştunuz" : null, f: () => buluşmaSor(c) }),
    satir({ a: "Eşleşmeyi kaldır", cls: "tehlike", f: () => yap(() => { u.es = u.es.filter((x) => x !== c); sayfaGeri(); return `${c.ad} ile eşleşmeni kaldırdın.`; }) }),
  ];
  h += bolum("Ne yapmak istersin?", L.join(""));
  return { b: c.ad, h };
}

const MEKANLAR_ASK = [
  { a: "Kahve içmeye", n: 400, b: 0, m: "bir kahvecide" },
  { a: "Akşam yemeğine", n: 2500, b: 8, m: "şık bir restoranda" },
  { a: "Sinemaya", n: 900, b: 2, m: "sinemada" },
  { a: "Sahilde yürüyüşe", n: 0, b: 4, m: "sahilde yürürken" },
  { a: "Bir kokteyl barına", n: 1800, b: 5, m: "loş bir barda" },
];
function buluşmaSor(c) {
  sor({ b: `${c.ad} ile buluşma`, m: "Nereye gidiyorsunuz?", s: MEKANLAR_ASK.map((x) => ({ a: x.a, d: x.n ? tl(fx(x.n)) : "Ücretsiz", kapali: S.para < fx(x.n), f: () => buluşma(c, x) })) });
}
function buluşma(c, x) {
  const u = askD().uyg;
  S.bu["ak-e" + c.uid + "b"] = 1;
  para(-fx(x.n));
  c.bul++;
  if (c.catfish) { u.es = u.es.filter((y) => y !== c); st("mutluluk", -4); return { m: `Masaya oturan kişi fotoğraflardaki ${c.ad} değildi; en az on yaş büyük ve bambaşka biriydi. "Fotoğraflar biraz eski" dedi. Kahveni bitirmeden kalktın.`, t: "kotu" }; }
  if (c.dolan) { S._akDolan = c.uid; return `${c.ad} ${x.m} çok tatlıydı; ama akşamın sonunda söz "çok kazandıran bir yatırım fırsatına" geldi.`; }
  const kim = c.kimya + x.b + c.yak * 0.3 + (S.st.gorunus - 50) / 5 + (S.st.mutluluk - 50) / 8 + c.bul * 5 + (typeof stilEt === "function" ? stilEt("bulus") * 2.5 : 0) + (c.cnB || 0) + rnd(-15, 15);
  if (kim >= 72) {
    const p = kisiEkle({ tip: "sevgili", cins: c.cins, ad: c.ad, soyad: c.soyad, yas: c.yas, gor: c.gor, gorunus: c.gorunus, zeka: c.zeka, meslek: c.meslek, yakinlik: rnd(55, 72) });
    if (c.maasId) p.maas = meslekBul(c.maasId).maas;
    p.uyg = 1;
    u.es = u.es.filter((y) => y !== c);
    st("mutluluk", 9);
    sayfaKapat();
    return { m: `${c.ad} ile ${x.m} saatlerin nasıl geçtiğini anlamadınız. Ayrılırken "Bunu tekrar yapalım; hatta her gün" dedi. Artık sevgilisiniz! ${UYG_AD}'yi silmeye karar verdiniz.`, t: "iyi" };
  }
  if (kim >= 45) { c.kimya = kis(c.kimya + 6); c.yak = kis(c.yak + 8); st("mutluluk", 3); return `${c.ad} ile ${x.m} güzel vakit geçirdiniz. Henüz kıvılcım yok ama ikinci bir buluşmaya ikiniz de varsınız.`; }
  u.es = u.es.filter((y) => y !== c);
  st("mutluluk", -2);
  if (c.cnS != null) return c.cnS < 0 ? `${c.ad} ile ${x.m} tatsız bir akşam oldu. Söylediklerin yüzünden erkenden kalkıp gitti.` : c.cnS >= 14 ? `${c.ad} ile ${x.m} çok güldünüz, laf lafı açtı. Ama ayrılırken "Bizden iyi arkadaş olur" dedi. Bazen kıvılcım çıkmıyor işte.` : sec([`${c.ad} ile ${x.m} konuştunuz ama bir türlü ısınamadınız. Kibarca vedalaştınız.`, `${c.ad} ile ${x.m} laf hep yarım kaldı. İkiniz de bunun bir ikincisi olmayacağını anladınız.`]);
  return sec([`${c.ad} ${x.m} sürekli telefonuna baktı. Hesabı ödeyip vedalaştınız.`, `${c.ad} ile ${x.m} konuşacak bir şey bulamadınız. Sessizlik çok uzun sürdü.`, `${c.ad} eski sevgilisini anlatmaktan sana hiç soru soramadı.`]);
}

/* ---------- evlenme teklifi, kız isteme, nişan ---------- */
const TEKLIF_TUR = [
  { a: "Romantik bir akşam yemeğinde", n: 25000, b: 0.08, m: "Restoranda tatlı gelince yüzüğü çıkardın." },
  { a: "Sahilde, gün batımında", n: 15000, b: 0.05, m: "Gün batarken diz çöktün." },
  { a: "Kalabalığın önünde sürpriz", n: 30000, b: 0, risk: 1, m: "Arkadaşlarınla bir flash mob ayarladın; müzik bitince diz çöktün." },
  { a: "Evde, sade bir şekilde", n: 12000, b: 0, m: "Akşam çayı içerken yüzüğü masaya koydun." },
];
evlenmeTeklifi = function (p) {
  if (p.nisan) return `${p.ad} ile zaten nişanlısınız.`;
  if (S.bu.teklif) return `${p.ad} bu yıl düşünmek için zaman istedi.`;
  sor({ b: "Evlenme teklifi", m: `${ek(p.ad, "e")} nasıl teklif edeceksin? Yüzük de bu fiyata dahil.`, s: TEKLIF_TUR.map((t) => ({ a: t.a, d: tl(fx(t.n)), kapali: S.para < fx(t.n), f: () => {
    S.bu.teklif = 1;
    para(-fx(t.n));
    const sans0 = 0.1 + p.yakinlik / 120 + t.b + (t.risk ? (p.yakinlik >= 70 ? 0.12 : -0.15) : 0);
    if (!sans(kis(sans0 * 100, 3, 95) / 100)) {
      yakin(p, -10); st("mutluluk", t.risk ? -14 : -8); canliSahne("teklif", { p, tur: TEKLIF_TUR.indexOf(t), evet: 0 });
      return t.risk ? `${t.m} ${p.ad} herkesin önünde "Konuşmamız lazım" dedi. Video bir hafta internette dolaştı.` : `${t.m} ${p.ad} "Henüz hazır değilim" dedi. Yüzük cebinde kaldı.`;
    }
    p.nisan = { asama: 0, yil: S.yas }; canliSahne("teklif", { p, tur: TEKLIF_TUR.indexOf(t), evet: 1 });
    yakin(p, 12); st("mutluluk", 10);
    return { m: `${t.m} ${p.ad} gözyaşları içinde "Evet!" dedi. ${p.cins === "K" ? "Sıra kız istemeye geldi." : "Şimdi aileler tanışmalı."}`, t: "iyi" };
  } })) });
  return null;
};

function kizIste(p) {
  const N = p.nisan;
  const biz = canli("anne").length || canli("baba").length ? "Ailenle birlikte" : "Yakın bir dostunla birlikte";
  sor({ b: p.cins === "K" ? "Kız isteme" : "Seni istemeye geliyorlar", m: p.cins === "K" ? `${biz} çiçek ve çikolatayla ${p.ad} ailesinin kapısını çalacaksınız. Nasıl gideceksin?` : `${p.ad} ve ailesi seni istemeye geliyor. Kahveyi sen yapacaksın.`, s: p.cins === "K" ? [
    { a: "Geleneklere uygun, takım elbiseyle", f: () => kizIsteSonuc(p, 0.12) },
    { a: "Rahat ve samimi", f: () => kizIsteSonuc(p, 0) },
    { a: "Pahalı hediyelerle", d: tl(fx(20000)), kapali: S.para < fx(20000), f: () => { para(-fx(20000)); return kizIsteSonuc(p, 0.08); } },
  ] : [
    { a: "Damadın kahvesine tuz koy", f: () => { const r = sans(0.65); N.asama = 1; yakin(p, r ? 8 : -4); st("mutluluk", 6); canliSahne("isteme", { p, tuz: 1, oldu: 1 }); return r ? `${p.ad} tuzlu kahveyi yüzünü bile buruşturmadan içti. Babası "Allah'ın emri, peygamberin kavliyle" diye başladı; söz kesildi.` : `${p.ad} kahveyi püskürttü; salon kahkahaya boğuldu. Yine de söz kesildi.`; } },
    { a: "Kahveyi güzelce yap", f: () => { N.asama = 1; yakin(p, 5); st("mutluluk", 6); canliSahne("isteme", { p, tuz: 0, oldu: 1 }); return "Köpüklü kahveleri ikram ettin. Büyükler konuştu, yüzükler kırmızı kurdeleyle takıldı. Artık sözlüsünüz."; } },
  ] });
  return null;
}
function kizIsteSonuc(p, b) {
  const N = p.nisan;
  S.bu["ak-iste"] = 1;
  const puan = 0.45 + b + (S.is && !S.is.yarim ? 0.18 : -0.1) + (S.egitim >= 5 ? 0.08 : 0) + (S.para > fx(300000) ? 0.06 : 0) + (S.sabika ? -0.2 : 0) + p.yakinlik / 400;
  const kahve = sans(0.5) ? " Kahven tuzluydu; bir dikişte içip gülümsedin." : "";
  if (sans(kis(puan * 100, 10, 95) / 100)) {
    N.asama = 1; yakin(p, 6); st("mutluluk", 7); canliSahne("isteme", { p, tuz: kahve ? 1 : 0, oldu: 1, rahat: !b });
    return { m: `${ek(p.ad, "in")} babası uzun uzun baktı, sonra "Allah'ın emri, peygamberin kavliyle…" dedi.${kahve} Söz yüzükleri takıldı; artık sözlüsünüz.`, t: "iyi" };
  }
  st("mutluluk", -6); canliSahne("isteme", { p, tuz: kahve ? 1 : 0, oldu: 0, issiz: !S.is, rahat: !b });
  return `${ek(p.ad, "in")} babası "${S.is ? "Biraz daha düşünelim" : "Önce bir iş güç sahibi ol, sonra gel"}" dedi.${kahve} Seneye yeniden denersiniz.`;
}
function nisanYap(p) {
  sor({ b: "Nişan töreni", m: "Nişanı nasıl yapacaksınız?", s: [
    { a: "Evde küçük bir nişan", d: tl(fx(30000)), kapali: S.para < fx(30000), f: () => { para(-fx(30000)); p.nisan.asama = 2; yakin(p, 5); st("mutluluk", 5); const t = fx(rnd(10, 40) * 1000); para(t); return `Yakın akrabalarla evde nişan yaptınız; kurdeleyi ${sec(["dayın", "amcan", "eniştesi", "büyükbaban"])} kesti. ${tl(t)} değerinde takı takıldı.`; } },
    { a: "Salonda büyük nişan", d: tl(fx(150000)), kapali: S.para < fx(150000), f: () => { para(-fx(150000)); p.nisan.asama = 2; yakin(p, 8); st("mutluluk", 8); const t = fx(rnd(50, 160) * 1000); para(t); return `İki yüz kişilik bir nişan oldu; orkestra gece yarısına kadar çaldı. ${tl(t)} değerinde takı takıldı.`; } },
    { a: "Nişanı atlayın, düğüne geçin", f: () => { p.nisan.asama = 2; return "Nişan masrafını düğüne saklamaya karar verdiniz."; } },
  ] });
  return null;
}

/* ---------- düğün planlama ---------- */
const DUGUN = {
  mekan: [
    { id: "nikah", a: "Nikâh dairesi ve kokteyl", n: 15000, kisi: 300, kap: 80, m: 2 },
    { id: "salon", a: "Düğün salonu", n: 220000, kisi: 1500, kap: 500, m: 5 },
    { id: "kir", a: "Kır bahçesi", n: 450000, kisi: 2500, kap: 300, m: 7, risk: "yagmur" },
    { id: "otel", a: "Lüks otel balo salonu", n: 1400000, kisi: 5000, kap: 700, m: 9 },
    { id: "koy", a: "Memlekette köy düğünü", n: 120000, kisi: 500, kap: 1000, m: 6 },
  ],
  davetli: [{ id: 50, a: "50 kişi" }, { id: 150, a: "150 kişi" }, { id: 300, a: "300 kişi" }, { id: 600, a: "600 kişi" }],
  muzik: [{ id: "yok", a: "Müzik yok", n: 0, m: -2 }, { id: "dj", a: "DJ", n: 40000, m: 2 }, { id: "orkestra", a: "Canlı orkestra", n: 120000, m: 4 }, { id: "davul", a: "Davul zurna", n: 30000, m: 3 }],
  foto: [{ id: "yok", a: "Arkadaşlar çeksin", n: 0, m: -1 }, { id: "pro", a: "Profesyonel fotoğrafçı", n: 60000, m: 2 }, { id: "klip", a: "Fotoğraf, drone ve düğün klibi", n: 150000, m: 3 }],
  kiyafet: [{ id: "kira", a: "Kiralık", n: 20000, m: 0 }, { id: "hazir", a: "Hazır gelinlik ve damatlık", n: 60000, m: 1 }, { id: "tasarim", a: "Tasarımcıya diktirmek", n: 250000, m: 3 }],
  balayi: [{ id: "yok", a: "Balayı yok", n: 0, m: 0 }, { id: "yurtici", a: "Yurt içinde bir hafta", n: 80000, m: 4 }, { id: "yurtdisi", a: "Yurt dışında on gün", n: 320000, m: 7 }],
};
const DUGUN_BOL = [["mekan", "Mekân"], ["davetli", "Davetli sayısı"], ["muzik", "Müzik"], ["foto", "Fotoğraf"], ["kiyafet", "Gelinlik ve damatlık"], ["balayi", "Balayı"]];
function planHazir() { const A = askD(); if (!A.plan) A.plan = { mekan: "salon", davetli: 300, muzik: "dj", foto: "pro", kiyafet: "hazir", balayi: "yurtici", destek: false }; return A.plan; }
const dSec = (k, id) => DUGUN[k].find((x) => x.id === id);
function dugunMaliyet(pl) {
  const me = dSec("mekan", pl.mekan), dv = Math.min(pl.davetli, me.kap);
  const kalem = { mekan: me.n, yemek: dv * me.kisi, muzik: pl.mekan === "nikah" ? 0 : dSec("muzik", pl.muzik).n, foto: dSec("foto", pl.foto).n, kiyafet: dSec("kiyafet", pl.kiyafet).n, balayi: dSec("balayi", pl.balayi).n };
  const top = Object.values(kalem).reduce((a, b) => a + b, 0);
  const sinifX = { yoksul: 0.6, orta: 1, varlikli: 1.8 }[S.sinif] || 1;
  return { kalem, top, dv, taki: [Math.round(dv * 600 * sinifX), Math.round(dv * 1800 * sinifX)] };
}
function dugunPlanSayfasi(p) {
  if (!S.kisiler.includes(p) || !p.nisan) return iliskiSayfasi();
  const pl = planHazir(), m = dugunMaliyet(pl), f = S.fiyat;
  let h = `<div class="mk"><span class="etiket">${esc(p.ad)} ile düğün planı</span><b>${tl(m.top * f)}</b>
    <div class="mk-iki"><div><span>Tahmini takı</span><b class="art">${kisaTL(m.taki[0] * f)} – ${kisaTL(m.taki[1] * f)}</b></div><div><span>Birikimin</span><b class="${S.para < m.top * f ? "eks" : ""}">${tl(S.para)}</b></div>
    <div><span>Yemek (${m.dv} kişi)</span><b>${kisaTL(m.kalem.yemek * f)}</b></div><div><span>Mekân</span><b>${kisaTL(m.kalem.mekan * f)}</b></div></div>
    <small>Takılar düğünden sonra gelir; masrafın tamamını önceden ödemen gerekir.${dSec("mekan", pl.mekan).kap < pl.davetli ? ` Bu mekân en fazla ${dSec("mekan", pl.mekan).kap} kişi alıyor.` : ""}</small></div>`;
  for (const [k, ad] of DUGUN_BOL) {
    if (k === "muzik" && pl.mekan === "nikah") continue;
    h += bolum(ad, DUGUN[k].map((x) => satir({ a: x.a, d: x.n != null ? (x.n ? tl(fx(x.n)) : "Ücretsiz") : x.id ? "" : "", r: pl[k] === x.id ? "Seçildi" : "", kapali: pl[k] === x.id ? true : null, ik: false, f: () => { pl[k] = x.id; sayfaCiz(); } })).join(""));
  }
  const ebeveyn = [...canli("anne"), ...canli("baba")];
  const L = [];
  if (ebeveyn.length && !pl.destek) L.push(satir({ a: "Ailenden düğün desteği iste", f: () => yap(() => { pl.destek = true; const ds = (AILE_SINIF.find((x) => x.id === S.sinif) || { destek: 1 }).destek; if (sans(0.35 + ebeveyn[0].yakinlik / 200)) { const n = fx(rnd(40, 200) * 1000 * ds); para(n); return { m: `${ebeveyn[0].ad} "Biz bugünler için biriktirdik" dedi ve ${tl(n)} verdi.`, t: "iyi" }; } return `${ebeveyn[0].ad} "Bizim de durumumuz belli" dedi. Yine de dualarını eksik etmedi.`; }) }));
  L.push(satir({ a: "Düğünü yap", d: tl(m.top * f), cls: "ana", kapali: S.para < m.top * f ? "Paran yetmiyor: daha sade bir plan seç ya da kredi çek" : null, f: () => yap(() => dugunYap(p)) }));
  h += bolum("Hazır mısınız?", L.join(""));
  return { b: "Düğün planı", h };
}
function dugunYap(p) {
  const A = askD(), pl = planHazir(), m = dugunMaliyet(pl), f = S.fiyat;
  if (S.para < m.top * f) return "Paran yetmiyor.";
  para(-m.top * f);
  const me = dSec("mekan", pl.mekan);
  let mut = me.m + (pl.mekan === "nikah" ? 0 : dSec("muzik", pl.muzik).m) + dSec("foto", pl.foto).m + dSec("kiyafet", pl.kiyafet).m;
  const olay = [];
  if (me.risk === "yagmur" && sans(0.25)) { mut -= 4; olay.push("Tam nikâh sırasında sağanak bastırdı; herkes çadırın altına sığıştı. Yıllarca gülerek anlatacaksınız."); }
  const r = Math.random();
  if (r < 0.1) olay.push("Sağdıç yüzükleri evde unuttu; nikâh memuru yirmi dakika bekledi.");
  else if (r < 0.2) olay.push(`${pl.mekan === "koy" ? "Köyün bütün çocukları" : "Kuzenin"} pastaya senden önce saldırdı.`);
  else if (r < 0.3) olay.push("Gelin arabası yolda bozuldu; düğüne bir minibüsle geldiniz.");
  else if (r < 0.42) olay.push(`${sec(["Dayın", "Amcan", "Kayınpederin", "Büyükannen"])} halayı öyle bir çekti ki herkes ayaktaydı.`);
  if (pl.foto === "yok" && sans(0.4)) olay.push("Arkadaşlarının çektiği fotoğrafların yarısı bulanık çıktı.");
  const taki = Math.round(rnd(m.taki[0], m.taki[1]) * f);
  para(taki);
  p.tip = "es"; p.evYil = S.dogum + S.yas; delete p.nisan;
  p.yakinlik = kis(p.yakinlik + 15);
  if (!p.maas && p.yas >= 22) { const uy = MESLEKLER.filter((x) => x.eg <= 3 && !x.carpan); const mm = sec(uy); p.maas = mm.maas * (0.8 + Math.random() * 0.6); if (!p.meslek || p.meslek === "öğrenci") p.meslek = mm.ad.toLocaleLowerCase("tr"); }
  const bl = dSec("balayi", pl.balayi);
  mut += bl.m;
  if (bl.id !== "yok") { yakin(p, bl.id === "yurtdisi" ? 10 : 6); olay.push(bl.id === "yurtdisi" ? `Balayına ${sec(["Roma'ya", "Bali'ye", "Prag'a", "Maldivler'e", "Paris'e"])} gittiniz.` : `Balayında ${sec(["Kaş'ta", "Bozcaada'da", "Kapadokya'da", "Uzungöl'de"])} bir hafta geçirdiniz.`); if (bl.id === "yurtdisi") S.bayrak.yurtdisi = (S.bayrak.yurtdisi || 0) + 1; }
  st("mutluluk", kis(mut, 2, 16));
  S.evde = false;
  A.dugun = { yas: S.yas, mekan: me.a, davetli: m.dv, pid: p.id };
  A.plan = null;
  const metin = `${p.ad} ile evlendiniz! ${me.a} için ${m.dv} kişi toplandı. ${olay.join(" ")} Takılan altın ve paralarla ${tl(taki)} toplandı.`;
  kayit(metin, "iyi"); canliSahne("dugun", { p, mekan: pl.mekan, olay: olay.filter((x) => !/^Balay/.test(x)) });
  return { m: metin, t: "iyi" };
}

/* ---------- kişi sayfasına eklemeler ---------- */
const _kisiSayfasiAsk = kisiSayfasi;
kisiSayfasi = function (p) {
  const r = _kisiSayfasiAsk(p);
  if (!p || !p.canli || !S.kisiler.includes(p)) return r;
  const A = askD(), L = [], L2 = [];
  if (p.tip === "sevgili" && p.nisan) {
    const N = p.nisan;
    if (N.asama === 0) L.push(satir({ a: p.cins === "K" ? "Kız iste" : "Ailesi seni istemeye gelsin", d: "Aileler tanışır, söz kesilir", kapali: S.bu["ak-iste"] ? "Bu yıl denediniz" : null, f: () => kizIste(p) }));
    if (N.asama === 1) L.push(satir({ a: "Nişan yapın", d: "Yüzükler takılır, kurdele kesilir", f: () => nisanYap(p) }));
    if (N.asama >= 1) L.push(satir({ a: "Düğünü planla", d: N.asama >= 2 ? "Mekân, davetli, müzik, balayı" : "Nişanı atlayıp da plan yapabilirsiniz", f: () => sayfaAc(() => dugunPlanSayfasi(p)) }));
    L.push(satir({ a: "Nişanı boz", cls: "tehlike", f: () => sor({ b: "Nişanı bozmak", m: `${p.ad} ile nişanı bozmak istediğine emin misin? Yüzükler geri verilecek.`, s: [{ a: "Boz", f: () => { delete p.nisan; ayril(p); A.plan = null; st("mutluluk", -8); return `${p.ad} ile nişanı bozdunuz. Takılar bohçalanıp geri gönderildi.`; } }, { a: "Vazgeç" }] }) }));
  }
  if (p.tip === "es") {
    if (A.terapi === p.id) L.push(satir({ a: "Evlilik terapisini bırakın", d: "Seanslar biter", f: () => yap(() => { A.terapi = null; return "Terapistinize teşekkür edip seanslara son verdiniz."; }) }));
    else L.push(satir({ a: "Evlilik terapisine gidin", d: `Haftada bir · ayda ${tl(fx(4000))}`, kapali: S.bu["ak-ter"] ? "Bu yıl teklif ettin" : null, f: () => yap(() => {
      S.bu["ak-ter"] = 1;
      if (p.yakinlik < 25 && sans(0.5)) { yakin(p, -3); return `${p.ad} "Bir yabancıya dertlerimizi mi anlatacağız?" dedi ve gelmeyi reddetti.`; }
      A.terapi = p.id; yakin(p, 5);
      return `İlk seansta terapist ikinize de aynı soruyu sordu: "Birbirinize en son ne zaman teşekkür ettiniz?" İkiniz de hatırlayamadınız. Bir başlangıç.`;
    }) }));
  }
  if ((p.tip === "es" || p.tip === "sevgili") && S.yas >= 18) {
    if (A.yasak && A.yasak.kim === p.id) L2.push(satir({ a: `${A.yasak.ad} ile yasak ilişkiyi bitir`, cls: "tehlike", f: () => yap(() => { const y = A.yasak; A.yasak = null; st("mutluluk", -3); return `${y.ad} ile son kez buluştun ve bitirdin. ${p.ad} hiçbir şey bilmiyor; şimdilik.`; }) }));
    else if (!A.yasak) L2.push(satir({ a: `${ek(p.ad, "i")} aldat`, d: "Gizli bir ilişki; yakalanma riski var", cls: "tehlike", kapali: S.bu["ak-ald"] ? "Bu yıl bunu düşündün" : null, f: () => { S.bu["ak-ald"] = 1; const a = aday(); if (a.yas < 18) a.yas = 18 + rnd(0, 6); sor({ b: "Yasak ilişki", m: `${a.ad} ${a.yas} yaşında, ${a.meslek}. Uzun süredir sana ilgi gösteriyor.`, s: [
      { a: "Görüşmeye başla", f: () => { A.yasak = { ad: a.ad, soyad: a.soyad, cins: a.cins, yas: a.yas, gor: a.gor, kim: p.id, yil: 0 }; st("mutluluk", 4); S.karma = (S.karma || 0) - 5; return `${a.ad} ile gizlice görüşmeye başladın. Telefonunu artık ters çevirip bırakıyorsun.`; } },
      { a: "Vazgeç", f: () => { yakin(p, 3); return `Son anda vazgeçtin. Eve dönüp ${ek(p.ad, "e")} sarıldın.`; } },
    ] }); } }));
  }
  const bas = "<h3>Ne yapmak istersin?</h3><div class=\"liste\">", i = r.h.indexOf(bas);
  if (i >= 0 && (L.length || L2.length)) { const j = r.h.indexOf("</div>", i + bas.length); r.h = r.h.slice(0, i + bas.length) + L.join("") + r.h.slice(i + bas.length, j) + L2.join("") + r.h.slice(j); }
  const sil = (metin) => { r.h = r.h.replace(new RegExp(`<button class="satir[^"]*" data-a="[^"]*"[^>]*>(?:(?!<\\/button>)[\\s\\S])*?<b>${metin}<\\/b>(?:(?!<\\/button>)[\\s\\S])*?<\\/button>`), ""); };
  if (p.nisan) { sil("Evlenme teklif et"); sil("Ayrıl"); }
  return r;
};
const _iliskiAdAsk = iliskiAd;
iliskiAd = function (p) { if (p && p.tip === "sevgili" && p.nisan) return p.nisan.asama >= 2 ? "Nişanlın" : "Sözlün"; return _iliskiAdAsk(p); };

/* ---------- etkinlik: uygulama ---------- */
const _etkinlikAsk = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikAsk();
  if (S.yas >= 18 && !S.hapis) {
    const u = askD().uyg;
    const row = satir({ a: UYG_AD, d: u ? `${u.es.length} eşleşme${u.premium ? " · Premium" : ""}` : "Tanışma uygulaması", f: () => (telefonVar() ? cepAc("kalp") : sayfaAc(uygSayfasi)) });
    const i = r.h.indexOf("Sevgili ara");
    if (i >= 0) { const j = r.h.indexOf("</button>", i) + 9; r.h = r.h.slice(0, j) + row + r.h.slice(j); }
    else r.h += bolum("Aşk", row);
  }
  return r;
};

/* ---------- yıl akışı ---------- */
giderKanca(() => { const A = S.ask; if (!A) return 0; return (A.uyg && A.uyg.premium ? 350 * 12 : 0) + (A.terapi ? 4000 * 12 : 0); }, "saglik", "Çift terapisi ve üyelik");
YIL_KANCA.push(() => {
  const A = S.ask;
  if (!A) return;
  // uygulama: sevgili ya da eş varsa unutulur
  if (A.uyg) { for (const c of A.uyg.es) c.yak = kis(c.yak - 6); A.uyg.es = A.uyg.es.filter((c) => c.yak > 0 || !c.bul); }
  // terapi
  if (A.terapi) {
    const p = kisi(A.terapi);
    if (!p || !p.canli || p.tip !== "es") A.terapi = null;
    else if (S.para < 0) { A.terapi = null; kayit("Paranız yetmeyince evlilik terapisine ara verdiniz.", "kotu"); }
    else {
      yakin(p, rnd(4, 11)); st("mutluluk", 1);
      A.terYil = (A.terYil || 0) + 1;
      if (p.yakinlik >= 75 && A.terYil >= 2 && sans(0.4)) { A.terapi = null; kayit(`Terapistiniz "Artık bana ihtiyacınız yok" dedi. ${p.ad} ile hiç olmadığınız kadar iyisiniz.`, "iyi"); }
    }
  }
  // yasak ilişki
  if (A.yasak) {
    const p = kisi(A.yasak.kim);
    if (!p || !p.canli || !["es", "sevgili"].includes(p.tip)) { A.yasak = null; return; }
    A.yasak.yil++;
    st("mutluluk", 1);
    if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 4);
    if (sans(0.18 + A.yasak.yil * 0.08)) S._akYakalandi = 1;
    else if (A.yasak.yil >= 2 && sans(0.3)) S._akYaO = 1;
  }
  // uzun nişanlılık
  for (const p of canli("sevgili")) if (p.nisan && S.yas - p.nisan.yil >= 3) { yakin(p, -4); if (sans(0.35)) S._akNisanBaski = p.id; }
});

/* ---------- olaylar ---------- */
/* yasak ilişki bir arkadaşlaysa yeni kişi açılmaz, arkadaş sevgili olur */
function yasakSevgili(y, yk) {
  const p = y.pid && kisi(y.pid);
  if (p && p.canli && p.tip === "arkadas") { gnSevgiliOl(p); return p; }
  return kisiEkle({ tip: "sevgili", ad: y.ad, soyad: y.soyad, cins: y.cins, yas: y.yas, gor: y.gor, yakinlik: yk });
}
const askEs = () => canli("es")[0] || canli("sevgili")[0];
OLAYLAR.push(
  { id: "ak-yakalandi", w: 40, k: () => !!S._akYakalandi && S.ask && S.ask.yasak, b: "Yakalandın", m: () => { S._akYakalandi = 0; const y = S.ask.yasak, p = kisi(y.kim); return `${p.ad} telefonunda ${ek(y.ad, "in")} mesajlarını buldu. Salonun ortasında telefonu sana uzatıp bekliyor.`; }, s: [
    { a: "Her şeyi itiraf et, af dile", f: () => { const A = S.ask, p = kisi(A.yasak.kim); A.yasak = null; yakin(p, -35); st("mutluluk", -10); if (p.yakinlik < 25 || sans(0.35)) { if (p.tip === "es") { p.kusur = 1; bosan(p, true); } else { ayril(p); kayit(`${p.ad} seni terk etti.`, "kotu"); } return { m: `${p.ad} dinledi, ağladı ve gitti. ${p.tip === "eski" ? "Her şey bitti." : ""}`, t: "kotu" }; } return `${p.ad} bir hafta annesinde kaldı. Döndüğünde "Bir şans daha" dedi; ama güven kolay geri gelmeyecek.`; } },
    { a: "İnkâr et", f: () => { const A = S.ask, p = kisi(A.yasak.kim); yakin(p, -20); if (sans(0.6)) { A.yasak = null; if (p.tip === "es") { p.kusur = 1; bosan(p, true); } else { ayril(p); kayit(`${p.ad} seni terk etti.`, "kotu"); } st("mutluluk", -12); return { m: `İnkâr ettin ama ekran görüntüleri ortadaydı. ${p.ad} kapıyı çarpıp gitti.`, t: "kotu" }; } return `"Sadece iş arkadaşım" dedin. ${p.ad} inanmak istedi; ama artık telefonuna her gün bakıyor.`; } },
    { a: "İkisi arasında birini seçeceğini söyle", f: () => { const A = S.ask, p = kisi(A.yasak.kim), y = A.yasak; A.yasak = null; if (p.tip === "es") { p.kusur = 1; bosan(p, true); } else ayril(p); const n = yasakSevgili(y, 60); st("mutluluk", -6); return `${ek(p.ad, "den")} ayrıldın ve ${n.ad} ile yeni bir sayfa açtın. Herkes bir şey söyledi; sen kulaklarını kapattın.`; } },
  ] },
  { id: "ak-ya-o-ya-ben", w: 30, k: () => !!S._akYaO && S.ask && S.ask.yasak, b: "Ya o ya ben", m: () => { S._akYaO = 0; const y = S.ask.yasak, p = kisi(y.kim); return `${y.ad} artık gizli kalmak istemiyor: "${ek(p.ad, "den")} ayrıl, yoksa ben giderim."`; }, s: [
    { a: `Ayrıl ve onunla birlikte ol`, f: () => { const A = S.ask, p = kisi(A.yasak.kim), y = A.yasak; A.yasak = null; if (p.tip === "es") { p.kusur = 1; bosan(p); } else ayril(p); yasakSevgili(y, 65); st("mutluluk", -2); return `${ek(p.ad, "e")} her şeyi anlattın ve evden çıktın. ${y.ad} kapıda seni bekliyordu.`; } },
    { a: "Onu bırak", f: () => { const A = S.ask, y = A.yasak; A.yasak = null; st("mutluluk", -5); return `${y.ad} ile son kez konuştun. Ağladı, sonra numaranı sildi.`; } },
  ] },
  { id: "ak-nisan-baski", w: 20, k: () => !!S._akNisanBaski && kisi(S._akNisanBaski) && kisi(S._akNisanBaski).nisan, b: "Ne zaman evleniyoruz?", m: () => { const p = kisi(S._akNisanBaski); S._akNisanBaski = 0; S._akNB = p.id; return `${p.ad} sofrada çatalını bıraktı: "Üç yıldır nişanlıyız. Ailem her bayram soruyor. Ne zaman evleniyoruz?"`; }, s: [
    { a: "Bu yıl, söz veriyorum", f: () => { const p = kisi(S._akNB); yakin(p, 8); return `${p.ad} sana sarıldı. Şimdi bir düğün planı yapman gerekiyor.`; } },
    { a: "Biraz daha para biriktirelim", f: () => { const p = kisi(S._akNB); yakin(p, -8); if (p.yakinlik < 30 && sans(0.4)) { delete p.nisan; ayril(p); st("mutluluk", -10); return { m: `${p.ad} yüzüğü çıkarıp masaya koydu: "Ben bekleyemem." Nişan bozuldu.`, t: "kotu" }; } return `${p.ad} sessizce başını salladı.`; } },
  ] },
  { id: "ak-dolandirici", w: 25, k: () => !!S._akDolan && S.ask && S.ask.uyg && S.ask.uyg.es.some((c) => c.uid === S._akDolan), b: "Yatırım fırsatı", m: () => { const c = S.ask.uyg.es.find((x) => x.uid === S._akDolan); S._akDC = c.uid; S._akDolan = 0; return `${UYG_AD}'den tanıştığın ${c.ad} bir kripto platformunda paranı "üç ayda ikiye katlayabileceğini" söylüyor. Ekran görüntüleri gönderiyor.`; }, s: [
    { a: "Biraz para yatır", f: () => { const u = S.ask.uyg, c = u.es.find((x) => x.uid === S._akDC); const n = Math.max(0, Math.min(S.para, fx(rnd(20, 150) * 1000))); para(-n); u.es = u.es.filter((x) => x !== c); st("mutluluk", -10); return { m: `${tl(n)} yatırdın. Ertesi gün platform kapandı, ${c ? c.ad + " adlı profil" : "eşleşmen"} silindi. Bu bir dolandırıcılıktı.`, t: "kotu" }; } },
    { a: "Engelle ve şikâyet et", f: () => { const u = S.ask.uyg; u.es = u.es.filter((x) => x.uid !== S._akDC); return "Profili şikâyet edip engelledin. Uygulama bir saat sonra hesabı kapattı."; } },
  ] },
  { id: "ak-kiskanc", w: 1.5, k: (s) => !!askEs() && s.yas >= 16, b: "Kıskançlık", m: () => { const p = askEs(); S._akK = p.id; return `${p.ad} telefonuna gelen bir mesajı gördü: "${sec(["İş arkadaşın", "Eski sınıf arkadaşın", "Spor salonundaki biri"])} sana kalpli emoji atmış." Yüzü düştü.`; }, s: [
    { a: "Telefonunu göster", f: () => { const p = kisi(S._akK); yakin(p, 4); return `Telefonunu uzattın. ${p.ad} mesajları okudu, sonra utandı: "Özür dilerim, saçmaladım."`; } },
    { a: "Kıskançlığa kız", f: () => { const p = kisi(S._akK); yakin(p, -10); st("mutluluk", -3); return `"Bana güvenmiyor musun?" diye bağırdın. Gece ayrı odalarda yattınız.`; } },
    { a: "Güldürüp geçiştir", f: () => { const p = kisi(S._akK); if (sans(0.6)) { yakin(p, 2); return `${ek(p.ad, "i")} gıdıkladın; kavga çıkmadan bitti.`; } yakin(p, -5); return `${p.ad} gülmedi. "Ciddi bir şey soruyorum" dedi.`; } },
  ] },
  { id: "ak-eski-mesaj", w: 1, k: (s) => !!askEs() && s.kisiler.some((p) => p.tip === "eski" && p.canli), b: "Gece yarısı mesajı", m: () => { const e = sec(S.kisiler.filter((p) => p.tip === "eski" && p.canli)); S._akE = e.id; return `Gece yarısı eski sevgilin ${e.ad} yazdı: "Uyuyor musun? Seni çok düşündüm bugün."`; }, s: [
    { a: "Cevap ver", f: () => { const e = kisi(S._akE), p = askEs(); yakin(e, 10); if (sans(0.35)) { yakin(p, -18); return `${p.ad} sabah mesajları gördü. Kahvaltı sessiz geçti.`; } return `${e.ad} ile saatlerce yazıştınız. Sonra hepsini sildin.`; } },
    { a: "Sil ve engelle", f: () => { const e = kisi(S._akE); yakin(e, -15); return "Mesajı sildin ve numarayı engelledin."; } },
    { a: "Eşine/sevgiline göster", f: () => { const p = askEs(); yakin(p, 6); return `${p.ad} mesajı okudu, sonra sana sarıldı: "İyi ki bana gösterdin."`; } },
  ] },
  { id: "ak-yildonumu", w: 1.5, k: (s) => canli("es").length && S.ask && S.ask.dugun && kisi(S.ask.dugun.pid) && kisi(S.ask.dugun.pid).tip === "es" && (s.yas - S.ask.dugun.yas) % 5 === 0 && s.yas > S.ask.dugun.yas, b: "Evlilik yıl dönümü", m: () => { const n = S.yas - S.ask.dugun.yas; return `Bugün ${n}. evlilik yıl dönümünüz. ${kisi(S.ask.dugun.pid).ad} sabah sana bir şey söyleyecekmiş gibi baktı.`; }, s: [
    { a: "Sürpriz yemek", d: "Yakınlık artar", f: () => { const p = kisi(S.ask.dugun.pid); para(-fx(3000)); yakin(p, 12); st("mutluluk", 5); return `Düğün gecenizin şarkısını çaldırdın. ${p.ad} ağladı, sonra güldü.`; } },
    { a: "Düğün fotoğraflarına bakın", f: () => { const p = kisi(S.ask.dugun.pid); yakin(p, 7); return `${S.ask.dugun.mekan} fotoğraflarına bakıp ${S.ask.dugun.davetli} davetlinin yarısını hatırlayamadınız.`; } },
    { a: "Unut", f: () => { const p = kisi(S.ask.dugun.pid); yakin(p, -12); st("mutluluk", -3); return `Akşam eve elin boş geldin. ${p.ad} masadaki pastayı sessizce kaldırdı.`; } },
  ] },
  { id: "ak-kaynana", w: 1.2, k: (s) => canli("es").length && s.yas < 60, b: "Kayınvalide ziyareti", m: () => `${ek(canli("es")[0].ad, "in")} annesi bir haftalığına size kalmaya geliyor. Daha kapıdan girerken perdeleri beğenmedi.`, s: [
    { a: "Güler yüzle ağırla", f: () => { yakin(canli("es")[0], 8); st("mutluluk", -2); return "Bir hafta boyunca her yemeğine \"Elinize sağlık\" dedin. Giderken seni öptü; perdeleri yine beğenmedi."; } },
    { a: "Sınırları baştan çiz", f: () => { const p = canli("es")[0]; if (sans(0.5)) { yakin(p, 3); return `Kibarca ama net konuştun. ${p.ad} gizlice sana teşekkür etti.`; } yakin(p, -10); return `Kayınvalide üçüncü gün valizini topladı. ${p.ad} sana bir hafta küs kaldı.`; } },
    { a: "O hafta işe gömül", f: () => { yakin(canli("es")[0], -5); return "Bir hafta boyunca gece yarısına kadar mesaide kaldın. Kimse kandırılmadı."; } },
  ] },
  { id: "ak-gorucu", w: 1.2, k: (s) => s.yas >= 26 && s.yas <= 40 && !canli("sevgili").length && !canli("es").length && (canli("anne").length || canli("baba").length), b: "Görücü usulü", m: () => { const ebe = canli("anne")[0] || canli("baba")[0]; return `${ebe.ad}: "Komşumuzun bir ${S.tercih === "E" ? "yeğeni" : "yeğeni"} var, çok efendi. Bir kahve içseniz ne kaybedersin?"`; }, s: [
    { a: "Tanışmayı kabul et", f: () => { const ebe = canli("anne")[0] || canli("baba")[0]; yakin(ebe, 6); const a = aday(); if (sans(0.4 + (S.st.gorunus - a.gorunus) / 250)) { const p = kisiEkle({ tip: "sevgili", cins: a.cins, ad: a.ad, soyad: a.soyad, yas: a.yas, gor: a.gor, gorunus: a.gorunus, zeka: a.zeka, meslek: a.meslek, yakinlik: 55 }); if (a.maasId) p.maas = meslekBul(a.maasId).maas; st("mutluluk", 6); return { m: `${a.ad} ile ailelerin gözetiminde bir kahve içtiniz; sonra ikiniz yürüyüşe çıktınız. Görüşmeye karar verdiniz.`, t: "iyi" }; } return `${a.ad} ile kahve içtiniz. Kibar biriydi ama aranızda bir şey olmadı.`; } },
    { a: "Kibarca reddet", f: () => { const ebe = canli("anne")[0] || canli("baba")[0]; yakin(ebe, -4); return `${ebe.ad} "Sen bilirsin, ama ben torun görmek istiyorum" dedi.`; } },
  ] },
  { id: "ak-uyg-komik", w: 1, k: () => !!(S.ask && S.ask.uyg && !canli("sevgili").length && !canli("es").length), f: () => sec([
    `${UYG_AD}'de eski öğretmeninle eşleştin. İkiniz de hemen eşleşmeyi kaldırdınız.`,
    `${UYG_AD}'de profilinde kuzenini gördün. Aile grubunda kimse bundan bahsetmeyecek.`,
    `${UYG_AD}'de biri sana yalnızca "Selam" yazdı. Üç gündür ne cevap vereceğini düşünüyorsun.`,
    `${UYG_AD} sana "Bu hafta çok popülersin!" bildirimi gönderdi. Popüler olduğun kimse yok.`,
  ]) },
);
