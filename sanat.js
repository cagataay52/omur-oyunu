"use strict";
/* ÖMÜR — sanat ve sahne: müzik (şarkı yaz, single ve albüm çıkar, grup kur, plak şirketi, konser ve turne, telif, ödül)
   ve oyunculuk (kurs, tiyatro, seçmeler; reklam, dizi, film, tiyatro projeleri; reyting, yeni sezon, final, gişe, ödül).
   Meslek olarak müzisyen ya da oyuncu olmak şart değil; ama tam zamanlı başka işin varken dizi çekimine katılamazsın.
   Durum S.sanat = { m: { sarki[], eser[], grup, hayran, sirket, konser }, o: { beceri, proje[], hayran }, odul[] }. */

const snt = () => S.sanat || (S.sanat = { m: { sarki: [], eser: [], grup: null, hayran: 0, sirket: null, konser: 0 }, o: { beceri: 8, proje: [], hayran: 0 }, odul: [] });
const sanatUn = () => (S.takipci || 0) + snt().m.hayran + snt().o.hayran;
const AD1 = ["Gece", "Rüzgâr", "Eski", "Mavi", "Son", "İlk", "Yalnız", "Uzak", "Deli", "Sessiz", "Kırık", "Kara", "Gizli", "Eylül", "Yasak", "Sarı"];
const AD2 = ["Şehir", "Yollar", "Sokak", "Mektup", "Bahar", "Sahil", "Kalp", "Pencere", "Yıllar", "Liman", "Konak", "Sevda", "Kasaba", "Yemin", "Ateş", "Hesap"];
const eserAdi = () => `${sec(AD1)} ${sec(AD2)}`;
const binlikK = (n) => (n >= 1e6 ? NF1.format(n / 1e6) + " milyon" : n >= 1e3 ? NF.format(Math.round(n / 1e3)) + " bin" : NF.format(Math.round(n)));
const hayranEk = (h, d) => Math.round(d * Math.max(0.03, 1 - h / 2e7));
const beceriEk = (o, d) => { o.beceri = kis(o.beceri + d * Math.max(0.05, 1 - o.beceri / 105)); };
const tamIs = () => S.is && !S.is.yarim && !["muzisyen", "oyuncu"].includes(S.is.id);

/* ---------- ana sayfa ---------- */
function sanatSayfasi() {
  const s = snt(), m = s.m, o = s.o;
  const aktifP = o.proje.filter((p) => !p.bitti);
  let h = `<div class="mk"><span class="etiket">Sanat ve sahne</span><b>${sanatUnvan()}</b><div class="mk-iki">
    <div><span>Müzik hayranı</span><b>${binlikK(m.hayran)}</b></div><div><span>Oyunculuk becerin</span><b>${Math.round(o.beceri)}</b></div>
    <div><span>Yayınlanan eser</span><b>${m.eser.length}</b></div><div><span>Proje</span><b>${o.proje.length}${aktifP.length ? ` · ${aktifP.length} sürüyor` : ""}</b></div></div>
    ${s.odul.length ? `<small>Ödüller: ${s.odul.slice(-3).map((x) => esc(x.ad) + " (" + x.yas + ")").join(", ")}</small>` : ""}</div>`;
  h += bolum("Alanlar", satir({ a: "Müzik", d: m.grup ? `${m.grup.ad} grubu · ${m.sarki.length} yayınlanmamış şarkı` : `${m.sarki.length} yayınlanmamış şarkı${m.sirket ? " · " + m.sirket.ad : ""}`, kapali: S.yas < 12 ? "12 yaşından sonra" : null, f: () => sayfaAc(muzikSayfasi) }) +
    satir({ a: "Oyunculuk", d: aktifP.length ? aktifP.map((p) => `${p.ad} (${p.tur})`).join(", ") : "Kurs, tiyatro, seçmeler", kapali: S.yas < 6 ? "6 yaşından sonra" : null, f: () => sayfaAc(oyunculukSayfasi) }));
  return { b: "Sanat ve sahne", h };
}
function sanatUnvan() {
  const u = sanatUn(), s = snt();
  if (u >= 3e6) return "Bir yıldızsın";
  if (u >= 3e5) return "Tanınan bir sanatçısın";
  if (s.m.eser.length || s.o.proje.length) return "Yolun başındasın";
  return "Henüz sahneye çıkmadın";
}

/* ---------- müzik ---------- */
function muzikSayfasi() {
  const s = snt(), m = s.m, k = "sn-";
  const muz = (S.hobi || {}).muzik || 0;
  const en = m.sarki.length ? Math.max(...m.sarki) : 0;
  let h = `<div class="mk"><span class="etiket">Müzik</span><b>${m.grup ? esc(m.grup.ad) : "Solo"}</b><div class="mk-iki">
    <div><span>Hayran</span><b>${binlikK(m.hayran)}</b></div><div><span>Müzik seviyen</span><b>${HOBI_SEVIYE(muz)}</b></div>
    <div><span>Bekleyen şarkı</span><b>${m.sarki.length}${en ? ` · en iyisi ${Math.round(en)}` : ""}</b></div><div><span>Plak şirketi</span><b>${m.sirket ? esc(m.sirket.ad) : "Yok"}</b></div></div>
    ${m.grup ? `<span class="etiket">Grup uyumu · ${Math.round(m.grup.uyum)}</span>${bar(m.grup.uyum, "perf")}` : ""}</div>`;
  const L = [
    satir({ a: "Şarkı yaz", d: "Kalite müzik seviyene, zekâna ve ilhamına bağlı", f: () => yap(() => {
      const f = azal("sarki"); if (!f) return "Bu yıl ilham perileri seni terk etti.";
      const q = kis(muz * 0.55 + S.st.zeka * 0.2 + rnd(0, 32) + (S.yetenek && S.yetenek.id === "muzik" ? 10 : 0) + (S.ruh && S.ruh.yas ? 8 : 0));
      m.sarki.push(q); if (S.hobi) S.hobi.muzik = Math.min(100, muz + 1);
      return q >= 80 ? { m: `Gece yarısı bir melodi geldi aklına ve sabaha kadar yazdın. Bu şarkı başka (${Math.round(q)}).`, t: "iyi" } : `Yeni bir şarkı yazdın (kalite ${Math.round(q)}). ${sec(["Nakaratı biraz zayıf ama idare eder.", "Söz yazarken eski bir aşkı düşündün.", "Gitarı akort ederken bulduğun bir riff'ten çıktı."])}`;
    }) }),
    satir({ a: "Single çıkar", d: m.sarki.length ? `En iyi şarkın · stüdyo ve klip ${tl(fx(20000))}` : "Önce şarkı yaz", kapali: !m.sarki.length ? true : S.bu[k + "single"] ? "Bu yıl çıkardın" : !m.sirket && S.para < fx(20000) ? "Paran yetmiyor" : null, f: () => yap(() => yayinla("single")) }),
    satir({ a: "Albüm çıkar", d: m.sarki.length >= 6 ? `En iyi 8 şarkı · ${m.sirket ? "şirket öder" : tl(fx(150000))}` : `En az 6 şarkı gerekir (${m.sarki.length})`, kapali: m.sarki.length < 6 ? true : S.bu[k + "album"] ? "Bu yıl çıkardın" : !m.sirket && S.para < fx(150000) ? "Paran yetmiyor" : null, f: () => yap(() => yayinla("album")) }),
    satir({ a: "Konser ver", d: m.eser.length ? "Mekânı seç" : "Önce bir şarkı yayınla", kapali: !m.eser.length ? true : S.bu[k + "konser"] >= 2 ? "Bu yıl yeterince sahneye çıktın" : null, f: () => sayfaAc(konserSayfasi) }),
    m.grup ? satir({ a: "Grubunla prova yap", d: "Uyum artar", kapali: S.bu[k + "prova"] ? "Bu yıl yeterince prova ettiniz" : null, f: () => yap(() => { S.bu[k + "prova"] = 1; m.grup.uyum = kis(m.grup.uyum + rnd(5, 12)); grupUyeleri().forEach((p) => yakin(p, 3)); return sec(["Bodrum katındaki stüdyoda sabaha kadar çaldınız.", "Davulcu yine geç kaldı ama prova efsaneydi.", "Yeni şarkının düzenlemesi üzerinde anlaştınız."]); }) })
      : satir({ a: "Grup kur", d: "Üç arkadaşla; uyum ve kavgalar", kapali: S.yas < 14 ? "14 yaşından sonra" : null, f: () => yap(() => grupKur()) }),
    m.grup ? satir({ a: "Gruptan ayrıl, solo devam et", cls: "tehlike", f: () => yap(() => { const g = m.grup; m.grup = null; grupUyeleri(g).forEach((p) => yakin(p, -15)); m.hayran = Math.round(m.hayran * 0.6); return `${g.ad} grubundan ayrıldın. Hayranların ikiye bölündü.`; }) }) : "",
  ];
  h += bolum("Stüdyo ve sahne", L.join(""));
  if (m.eser.length) h += bolum("Diskografi", m.eser.slice().reverse().slice(0, 10).map((e) => `<div class="satir duz"><span class="st-m"><b>${esc(e.ad)} · ${e.tur === "album" ? "Albüm" : "Single"} (${e.yas} yaş)</b><small>${binlikK(e.din)} dinlenme${e.hit ? " · hit" : ""}</small></span></div>`).join(""));
  return { b: "Müzik", h };
}
function yayinla(tur) {
  const s = snt(), m = s.m, k = "sn-";
  S.bu[k + tur] = 1;
  const sirali = m.sarki.slice().sort((a, b) => b - a);
  const secilen = tur === "album" ? sirali.slice(0, 8) : sirali.slice(0, 1);
  secilen.forEach((q) => m.sarki.splice(m.sarki.indexOf(q), 1));
  const q = secilen.reduce((a, b) => a + b, 0) / secilen.length + (tur === "album" ? 3 : 0);
  if (!m.sirket) para(-(tur === "album" ? fx(150000) : fx(20000)));
  const un = sanatUn() + (m.grup ? 3000 : 0);
  let din = Math.pow(q / 100, 3) * (tur === "album" ? 1.2e6 : 6e5) * (1 + Math.log10(1 + un / 5000) * 1.5) * rnd(25, 170) / 100 * (m.sirket ? 1.5 : 1);
  if (sans(0.02 + Math.max(0, q - 75) / 150)) din *= rnd(4, 12);
  din = Math.round(din);
  const hit = din >= 1.5e6;
  const yillik = Math.round(din * 0.06 * (m.sirket ? 1 - m.sirket.pay : 1) / Math.max(1, S.fiyat)) / 1;
  const e = { tur, ad: tur === "album" ? eserAdi() : sec(AD1) + " " + sec(AD2), yas: S.yas, q: Math.round(q), din, hit, yillik };
  m.eser.push(e);
  m.hayran += hayranEk(m.hayran, din / (hit ? 25 : 60));
  if (typeof takipciEkle === "function") takipciEkle(Math.round(din / 120));
  st("mutluluk", hit ? 12 : 3);
  if (hit && m.eser.filter((x) => x.hit).length === 1) kayit(`İlk hitin "${e.ad}" oldu.`, "iyi");
  return hit ? { m: `"${e.ad}" patladı! ${binlikK(din)} kez dinlendi; her kafede, her taksi radyosunda çalıyor.`, t: "iyi" }
    : din >= 2e5 ? `"${e.ad}" ${binlikK(din)} kez dinlendi. Fena değil; bazı listelere girdi.` : `"${e.ad}" yayında: ${binlikK(din)} dinlenme. Çoğu annenden ve arkadaşlarından.`;
}
const MEKANLAR = [
  { ad: "Bar sahnesi", kap: 150, bilet: 300, masraf: 8000 }, { ad: "Konser kulübü", kap: 900, bilet: 600, masraf: 60000 },
  { ad: "Kapalı salon", kap: 4000, bilet: 900, masraf: 600000 }, { ad: "Açık hava tiyatrosu", kap: 12000, bilet: 1200, masraf: 2500000 },
  { ad: "Stadyum", kap: 45000, bilet: 1500, masraf: 12000000 },
];
function konserSayfasi() {
  const un = sanatUn() + snt().m.hayran * 2;
  return { b: "Konser ver", h: `<p class="not">Doluluk hayran sayına ve son eserlerine bağlı. Masraf sahne, ses ve ekip içindir.</p>` + bolum("Mekân", MEKANLAR.map((v) => satir({ a: v.ad, d: `${binlik(v.kap)} kişi · bilet ${tl(fx(v.bilet))} · masraf ${kisaTL(fx(v.masraf))}`, r: un >= v.kap * 12 ? "Dolar" : un >= v.kap * 4 ? "Riskli" : "Boş kalır", kapali: S.para < fx(v.masraf) * 0.3 ? "Ön ödemeye paran yetmiyor" : null, f: () => yap(() => konserVer(v)) })).join("")) };
}
function konserVer(v) {
  const m = snt().m;
  S.bu["sn-konser"] = (S.bu["sn-konser"] || 0) + 1;
  const un = sanatUn() + m.hayran * 2;
  const son = m.eser.slice(-2).some((e) => e.yas >= S.yas - 1 && e.hit) ? 1.4 : 1;
  const dol = Math.min(1, (un * son) / (v.kap * 12) * rnd(70, 125) / 100);
  const kisi = Math.round(v.kap * dol);
  const n = Math.round(kisi * fx(v.bilet) - fx(v.masraf));
  para(n); m.konser++; sayfaGeri();
  m.hayran += hayranEk(m.hayran, kisi * 0.15);
  st("mutluluk", dol > 0.8 ? 8 : dol < 0.3 ? -5 : 2);
  if (dol > 0.95 && v.kap >= 12000) kayit(`${v.ad} konserinde ${binlik(kisi)} kişi şarkılarını bir ağızdan söyledi.`, "iyi");
  if (sans(0.06)) return { m: `${v.ad} konserinde ses sistemi çöktü; şarkıları akustik söyledin. Seyirci bunu hiç unutmayacak. ${n >= 0 ? "Kâr" : "Zarar"}: ${tl(Math.abs(n))}.`, t: "iyi" };
  return dol >= 0.9 ? { m: `${v.ad} tıklım tıklımdı: ${binlik(kisi)} kişi! ${n >= 0 ? `${tl(n)} kâr ettin.` : `Yine de masraflar yüzünden ${tl(-n)} zarar.`}`, t: "iyi" }
    : dol >= 0.4 ? `${v.ad} yarı yarıya doldu (${binlik(kisi)} kişi). ${n >= 0 ? `${tl(n)} kâr.` : `${tl(-n)} zarar.`}` : { m: `${v.ad} bomboştu: ${binlik(kisi)} kişi. ${tl(Math.abs(n))} ${n >= 0 ? "kâr" : "zarar"}. Ön sıradakiler yine de alkışladı.`, t: n < 0 ? "kotu" : "olay" };
}
function grupKur() {
  const m = snt().m;
  const ad = `${sec(["Gece", "Kuzey", "Sokak", "Mavi", "Kara", "Eski", "Yeni", "Son"])} ${sec(["Kuşları", "Lambaları", "Treni", "Yolcular", "Duvar", "Liman", "Radyo", "Kedi"])}`;
  const uye = [];
  const mevcut = canli("arkadas").filter((p) => p.yakinlik >= 45 && Math.abs(p.yas - S.yas) <= 6).slice(0, 2);
  mevcut.forEach((p) => uye.push(p.id));
  while (uye.length < 3) { const p = arkadasEkle(); p.cevre = "grup"; uye.push(p.id); }
  m.grup = { ad, uye, uyum: rnd(55, 75), yas: S.yas };
  st("mutluluk", 5);
  return { m: `${ad} doğdu! ${uye.map((id) => kisi(id).ad).join(", ")} ile ilk provanızı bir garajda yaptınız.`, t: "iyi" };
}
const grupUyeleri = (g) => ((g || snt().m.grup || {}).uye || []).map(kisi).filter((p) => p && p.canli);

/* ---------- oyunculuk ---------- */
const PROJE_TUR = {
  reklam: { ad: "Reklam filmi", zor: 15, ucret: [8000, 40000], sure: 0 },
  tiyatro: { ad: "Tiyatro oyunu", zor: 30, ucret: [20000, 120000], sure: 1 },
  dizi: { ad: "Dizi", zor: 40, ucret: [25000, 160000], sure: 1, bolum: 34 },
  film: { ad: "Sinema filmi", zor: 50, ucret: [80000, 2500000], sure: 0 },
};
function oyunculukSayfasi() {
  const o = snt().o, k = "sn-";
  const aktif = o.proje.filter((p) => !p.bitti);
  let h = `<div class="mk"><span class="etiket">Oyunculuk</span><b>${aktif.length ? aktif.map((p) => esc(p.ad)).join(", ") : "Rol bekliyorsun"}</b><div class="mk-iki">
    <div><span>Beceri</span><b>${Math.round(o.beceri)}</b></div><div><span>Görünüş</span><b>${S.st.gorunus}</b></div>
    <div><span>Hayran</span><b>${binlikK(o.hayran)}</b></div><div><span>Proje</span><b>${o.proje.length}</b></div></div>
    <span class="etiket">Oyunculuk becerin</span>${bar(o.beceri, "perf")}</div>`;
  const L = [
    satir({ a: "Oyunculuk kursuna git", d: tl(fx(25000)), kapali: S.bu[k + "kurs"] ? "Bu yıl gittin" : o.beceri >= 70 ? "Kursun öğretecek bir şeyi kalmadı" : S.para < fx(25000) && S.yas >= 18 ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "kurs"] = 1; if (S.yas >= 18) para(-fx(25000)); beceriEk(o, rnd(3, 6)); return sec(["Doğaçlama derslerinde ağlamayı öğrendin; sonra durmayı da.", "Diksiyon hocan \"r\"lerine taktı; artık kusursuz.", "Kamera önü çalışmasında ilk kez kendini izledin. Zor ama öğretici."]); }) }),
    satir({ a: "Amatör tiyatroda oyna", d: "Para yok, tecrübe var", kapali: S.bu[k + "amator"] ? "Bu yıl oynadın" : o.beceri >= 80 ? "Amatör sahne sana dar geliyor" : null, f: () => yap(() => { S.bu[k + "amator"] = 1; beceriEk(o, rnd(1, 4)); st("mutluluk", 4); return `Belediye tiyatrosunun amatör grubuyla "${eserAdi()}" oyununu sahnelediniz. Salonda kırk kişi vardı; hepsi ayakta alkışladı.`; }) }),
  ];
  Object.entries(PROJE_TUR).forEach(([id, t]) => {
    const yasNot = id === "dizi" && tamIs() ? "Tam zamanlı işin varken çekimlere katılamazsın" : id !== "reklam" && S.yas < 10 ? "Bu yaşta çocuk rolleri az" : null;
    L.push(satir({ a: `${t.ad} seçmelerine git`, d: `Zorluk ${t.zor}`, kapali: S.bu[k + "s" + id] ? "Bu yıl girdin" : (S.bu[k + "sec"] || 0) >= 2 ? "Bu yıl iki seçmeye girdin" : aktif.some((p) => p.tur === id && id === "dizi") ? "Zaten bir dizide oynuyorsun" : yasNot, f: () => yap(() => secmeGit(id)) }));
  });
  h += bolum("Kariyer", L.join(""));
  if (o.proje.length) h += bolum("Filmografi", o.proje.slice().reverse().slice(0, 12).map((p) => `<div class="satir duz"><span class="st-m"><b>${esc(p.ad)} · ${PROJE_TUR[p.tur].ad} (${p.yas} yaş)</b><small>${esc(p.rol)}${p.sezon ? ` · ${p.sezon} sezon` : ""}${p.izl ? ` · ${binlikK(p.izl)} izleyici` : ""}${p.reyting ? ` · reyting ${p.reyting}` : ""}${p.bitti ? "" : " · sürüyor"}</small></span></div>`).join(""));
  return { b: "Oyunculuk", h };
}
function secmeGit(id) {
  const o = snt().o, t = PROJE_TUR[id];
  if ((S.bu["sn-sec"] || 0) >= 2) return "Bu yıl yeterince seçmeye girdin.";
  S.bu["sn-s" + id] = 1; S.bu["sn-sec"] = (S.bu["sn-sec"] || 0) + 1;
  const p = o.beceri * 0.45 + S.st.gorunus * 0.25 + Math.min(20, Math.log10(1 + sanatUn()) * 3.3) + rnd(-15, 15) + (S.is && S.is.id === "oyuncu" ? 10 : 0);
  if (p < t.zor) { st("mutluluk", -2); return sec(["Seçmelerde metni unuttun. \"Biz sizi ararız\" dediler.", "Yönetmen ikinci cümlede durdurdu: \"Teşekkürler.\"", "Rol için fazla genç bulundun. Ya da fazla yaşlı. Kimse tam söylemedi."]); }
  const un = sanatUn(), unGerek = id === "film" ? 2e5 : id === "dizi" ? 5e4 : 0;
  const bas = p >= t.zor + 45 && (un >= unGerek || sans(0.1)) && (S.yas < 60 || sans(0.3)), yan = p >= t.zor + 20;
  const rol = bas ? "Başrol" : yan ? "Yan rol" : id === "reklam" ? "Reklam yüzü" : "Küçük rol";
  const u = fx(rnd(t.ucret[0], t.ucret[1])) * (bas ? 3 : yan ? 1.5 : 1) * (1 + sanatUn() / 2e6);
  const pr = { tur: id, ad: id === "reklam" ? sec(["Gazoz", "Deterjan", "Banka", "Telefon", "Çikolata", "Market"]) + " reklamı" : eserAdi(), rol, yas: S.yas, kalite: kis(o.beceri * 0.5 + rnd(10, 55)), ucret: Math.round(u), bitti: !t.sure };
  o.proje.push(pr);
  beceriEk(o, bas ? 3 : 1.5);
  if (!t.sure) {
    para(pr.ucret);
    if (id === "film") return filmSonuc(pr);
    o.hayran += 500;
    return `${pr.ad} için çekildin; ${tl(pr.ucret)} kazandın. Reklam ayda yüz kez dönüyor.`;
  }
  if (id === "dizi") { pr.sezon = 0; pr.reyting = 0; }
  st("mutluluk", bas ? 10 : 5);
  return { m: `"${pr.ad}" ${id === "dizi" ? "dizisinde" : "oyununda"} ${rol.toLocaleLowerCase("tr")} senin! ${id === "dizi" ? `Bölüm başı ${tl(pr.ucret)}.` : `Sezon ücretin ${tl(pr.ucret)}.`}`, t: "iyi" };
}
function filmSonuc(pr) {
  const o = snt().o;
  let izl = Math.round(Math.pow(pr.kalite / 100, 2) * 1.5e6 * (pr.rol === "Başrol" ? 1.4 : 1) * (1 + sanatUn() / 3e6) * rnd(30, 180) / 100);
  if (sans(0.04)) izl *= rnd(3, 6);
  pr.izl = izl;
  o.hayran += hayranEk(o.hayran, izl / (pr.rol === "Başrol" ? 20 : 60));
  if (typeof takipciEkle === "function") takipciEkle(Math.round(izl / 80));
  if (pr.kalite >= 78 && sans(0.4)) odulVer("Altın Perde", pr.rol === "Başrol" ? "en iyi oyuncu" : "en iyi yardımcı oyuncu", pr.ad);
  return izl >= 2e6 ? { m: `"${pr.ad}" gişe rekoru kırdı: ${binlikK(izl)} izleyici! Ücretin ${tl(pr.ucret)}.`, t: "iyi" } : izl >= 3e5 ? `"${pr.ad}" vizyona girdi: ${binlikK(izl)} izleyici. Ücretin ${tl(pr.ucret)}.` : `"${pr.ad}" sinemalarda iki hafta kaldı; ${binlikK(izl)} izleyici. Ücretin ${tl(pr.ucret)}.`;
}
function odulVer(odul, dal, eser) {
  const s = snt();
  if (s.odul.some((x) => x.yas >= S.yas - 2) && sans(0.6)) return;
  s.odul.push({ ad: `${odul} · ${dal}`, yas: S.yas, eser });
  rozetVer("odul"); st("mutluluk", 12);
  if (typeof takipciEkle === "function") takipciEkle(50000);
  kayit(`${odul} ödül töreninde "${eser}" ile ${dal} ödülünü aldın! Konuşmanda ${sec(["anneni", "ilk öğretmenini", "seni hiç bırakmayan arkadaşlarını", "çocukluğunun mahallesini"])} andın.`, "iyi");
}

/* ---------- yıllık akış ---------- */
YIL_KANCA.push(() => {
  const s = S.sanat; if (!s || S.olu) return;
  const m = s.m, o = s.o;
  // dizi sezonları ve tiyatro
  o.proje.filter((p) => !p.bitti).forEach((p) => {
    if (S.hapis) { p.bitti = 1; kayit(`Cezaevine girince "${p.ad}" projesinden çıkarıldın.`, "kotu"); return; }
    if (p.tur === "tiyatro") { p.bitti = 1; para(p.ucret); o.hayran += 300; beceriEk(o, 2); kayit(`"${p.ad}" oyunu bir sezon boyunca kapalı gişe oynadı. ${tl(p.ucret)} kazandın.`, "iyi"); return; }
    if (p.tur === "dizi") {
      p.sezon++;
      p.reyting = Math.round(kis(p.kalite * 0.6 + o.beceri * 0.2 + rnd(-15, 20) - (p.sezon - 1) * 4));
      const n = p.ucret * PROJE_TUR.dizi.bolum; para(n);
      o.hayran += hayranEk(o.hayran, p.reyting * p.reyting * (p.rol === "Başrol" ? 90 : 30));
      if (typeof takipciEkle === "function") takipciEkle(Math.round(p.reyting * (p.rol === "Başrol" ? 900 : 250)));
      beceriEk(o, 1);
      if (p.reyting >= 55 && p.sezon < 6) kayit(`"${p.ad}" ${p.sezon}. sezonunu reyting ${p.reyting} ile kapattı; yeni sezon onaylandı. Bu sezon ${tl(n)} kazandın.`, "iyi");
      else { p.bitti = 1; kayit(p.reyting >= 55 ? `"${p.ad}" ${p.sezon} sezonun ardından görkemli bir finalle veda etti. Son sezon ${tl(n)} kazandın.` : `"${p.ad}" düşük reytingler yüzünden ${p.sezon}. sezonda final yaptı. ${tl(n)} kazandın.`, p.reyting >= 55 ? "iyi" : "olay"); }
      if (p.reyting >= 72 && sans(0.35)) odulVer("Altın Perde", "dizide en iyi oyuncu", p.ad);
    }
  });
  // telif gelirleri
  let telif = 0;
  m.eser.forEach((e) => { if (e.yas < S.yas && e.yillik > 0) { telif += e.yillik * S.fiyat; e.yillik = Math.round(e.yillik * (e.hit ? 0.7 : 0.45)); } });
  telif = Math.round(telif);
  if (telif >= 1000) { para(telif); kayit(`Şarkılarının dijital platform ve radyo telifleri: ${tl(telif)}.`, "para"); }
  // hayran erimesi
  m.hayran = Math.round(m.hayran * (m.eser.some((e) => e.yas >= S.yas - 2) ? 0.93 : 0.82));
  o.hayran = Math.round(o.hayran * (o.proje.some((p) => !p.bitti || p.yas >= S.yas - 2) ? 0.94 : 0.85));
  // grup
  if (m.grup) {
    m.grup.uyum = kis(m.grup.uyum + rnd(-9, 4));
    if (!grupUyeleri().length) { m.grup = null; }
    else if (m.grup.uyum < 20) { kayit(`${m.grup.ad} dağıldı. Son provada kimse konuşmadı.`, "kotu"); grupUyeleri().forEach((p) => yakin(p, -10)); m.grup = null; }
  }
  // plak şirketi sözleşmesi biter
  if (m.sirket && --m.sirket.kalan <= 0) { kayit(`${m.sirket.ad} ile sözleşmen sona erdi.`, "olay"); m.sirket = null; }
  // yılın şarkısı ödülü
  const hit = m.eser.find((e) => e.yas === S.yas - 1 && e.hit) || m.eser.find((e) => e.yas === S.yas && e.hit);
  if (hit && sans(0.3)) odulVer("Altın Nota", hit.tur === "album" ? "yılın albümü" : "yılın şarkısı", hit.ad);
});
const _stresSanat = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresSanat(), s = S.sanat;
  if (s && s.o.proje.some((p) => !p.bitti && p.tur === "dizi")) L.push(["Dizi çekimleri", 7]);
  if (s && s.m.grup && s.m.grup.uyum < 40) L.push(["Grup içi gerginlik", 4]);
  if (s && (s.m.eser.length || s.o.proje.length)) L.push(["Sanatla uğraşmak", -2]);
  return L;
};
ROZETLER.push({ id: "odul", ad: "Ödüllü sanatçı", acik: "Altın Nota ya da Altın Perde ödülü kazan" });
const _etkinlikSanat = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikSanat();
  if (S.hapis || S.yas < 6) return r;
  r.h += bolum("Sanat ve sahne", satir({ a: "Sanat ve sahne", d: S.sanat ? sanatUnvan() : "Müzik ve oyunculuk", f: () => sayfaAc(sanatSayfasi) }));
  return r;
};

/* ---------- olaylar ---------- */
OLAYLAR.push(
  { id: "sn-plak", w: 3, k: () => S.sanat && !S.sanat.m.sirket && S.sanat.m.eser.some((e) => e.din >= 2e5 && e.yas >= S.yas - 1) && !S.hapis, b: "Plak şirketi teklifi", m: () => { S._snAvans = fx(rnd(15, 150) * 10000); return `Bir plak şirketi seninle üç yıllık sözleşme imzalamak istiyor: ${tl(S._snAvans)} avans; stüdyo, klip ve tanıtım onlardan. Karşılığında telif gelirinin %40'ı.`; }, s: [
    { a: "İmzala", f: () => { const m = snt().m; m.sirket = { ad: sec(["Gece Kuşu Müzik", "Mavi Plak", "Kuzey Kayıt", "Anadolu Ses"]), kalan: 3, pay: 0.4 }; para(S._snAvans || fx(200000)); st("mutluluk", 8); return { m: `${m.sirket.ad} ile imzaladın. Avans hesabına yattı; artık bir menajerin ve bir takvimin var.`, t: "iyi" }; } },
    { a: "Bağımsız kal", f: () => { st("mutluluk", 1); return "Teklifi reddettin. Şarkıların senin, kararlar senin."; } },
  ] },
  { id: "sn-grup-kavga", w: 2, k: () => S.sanat && S.sanat.m.grup && S.sanat.m.grup.uyum < 50 && grupUyeleri().length, b: "Grupta kriz", m: () => { const p = sec(grupUyeleri()); S._snp = p.id; return `${p.ad} yeni albümde kendi şarkılarının olmadığını söylüyor: "Bu grup tek kişilik bir şov oldu."`; }, s: [
    { a: "Onun şarkısını albüme al", f: () => { const g = snt().m.grup; g.uyum = kis(g.uyum + 15); yakin(kisi(S._snp), 8); snt().m.sarki.push(rnd(40, 75)); return "Onun bestesini dinledin; aslında hiç fena değildi. Grup derin bir nefes aldı."; } },
    { a: "\"Grubu ben taşıyorum\"", f: () => { const g = snt().m.grup; g.uyum = kis(g.uyum - 20); yakin(kisi(S._snp), -15); return `Kapı çarparak çıktı. ${g.ad} pamuk ipliğine bağlı.`; } },
  ] },
  { id: "sn-solo", w: 1.5, k: () => S.sanat && S.sanat.m.grup && S.sanat.m.eser.some((e) => e.hit), b: "Solo kariyer teklifi", m: "Büyük bir şirket sadece seninle çalışmak istiyor: \"Grup seni aşağı çekiyor.\"", s: [
    { a: "Solo kariyere geç", f: () => { const m = snt().m, g = m.grup; m.grup = null; grupUyeleri(g).forEach((p) => yakin(p, -20)); m.hayran = Math.round(m.hayran * 0.8); para(fx(300000)); return `${g.ad} grubunu bıraktın. Eski grup arkadaşların bir röportajda seni "hain" diye andı.`; } },
    { a: "Grubuma sadık kalırım", f: () => { const g = snt().m.grup; g.uyum = kis(g.uyum + 20); grupUyeleri().forEach((p) => yakin(p, 8)); return "Teklifi grubunla birlikte masaya koydun; hep beraber reddettiniz. O gece hiç olmadığı kadar iyi çaldınız."; } },
  ] },
  { id: "sn-cover", w: 1.2, k: () => S.sanat && S.sanat.m.eser.some((e) => e.q >= 70), f: () => { const e = sec(S.sanat.m.eser.filter((x) => x.q >= 70)); const n = fx(rnd(20, 200) * 1000); para(n); S.sanat.m.hayran += 3000; return `Ünlü bir şarkıcı "${e.ad}" şarkını yeniden yorumladı. Telif olarak ${tl(n)} kazandın; şarkın yeni bir kuşakla tanıştı.`; } },
  { id: "sn-paparazzi", w: 1.5, k: () => S.sanat && sanatUn() >= 3e5 && S.yas >= 18, f: () => { st("mutluluk", -2); const es = canli("es")[0] || canli("sevgili")[0]; return es ? `Paparazziler ${es.ad} ile akşam yemeğinizi gizlice çekti. Ertesi gün magazin programları "Aşk mı bitiyor?" diye sordu.` : `Bir magazin muhabiri pazarda domates seçerken mikrofonu uzattı: "Yeni projeniz var mı?"`; } },
  { id: "sn-set-ask", w: 1.2, k: (s) => S.sanat && S.sanat.o.proje.some((p) => !p.bitti && p.tur === "dizi") && s.yas >= 18 && !canli("es").length && !canli("sevgili").length, b: "Set aşkı", m: "Dizide partnerinle kamera kapandığında da bakışmaya başladınız.", s: [
    { a: "Bir kahveye davet et", f: () => { const p = kisiEkle({ tip: "sevgili", cins: S.tercih, yas: S.yas + rnd(-4, 4), yakinlik: 65, meslek: "oyuncu", gorunus: rnd(70, 98) }); st("mutluluk", 8); if (typeof takipciEkle === "function") takipciEkle(20000); return { m: `${p.ad} ile birliktesiniz. Magazin sizi "yılın çifti" ilan etti.`, t: "iyi" }; } },
    { a: "İşi ve özel hayatı ayır", f: () => "Profesyonelliği bozmadın. Sahneleriniz yine de çok inandırıcıydı." },
  ] },
  { id: "sn-reyting", w: 1.5, k: () => S.sanat && S.sanat.o.proje.some((p) => !p.bitti && p.tur === "dizi" && p.sezon >= 1 && p.reyting < 60), b: "Reyting krizi", m: "Senaristler reytingleri kurtarmak için karakterine şok bir hikâye istiyor: hafıza kaybı mı, kayıp ikiz mi?", s: [
    { a: "Hafıza kaybı", f: () => { const p = S.sanat.o.proje.find((x) => !x.bitti && x.tur === "dizi"); p.kalite = kis(p.kalite + rnd(-5, 12)); return "Karakterin bir sabah kimseyi tanımadan uyandı. Sosyal medya ikiye bölündü."; } },
    { a: "Kayıp ikiz", f: () => { const p = S.sanat.o.proje.find((x) => !x.bitti && x.tur === "dizi"); p.kalite = kis(p.kalite + rnd(-8, 16)); snt().o.beceri = kis(snt().o.beceri + 3); return "Artık iki karakteri birden oynuyorsun. Yorucu ama becerin arttı."; } },
    { a: "Karakterime sadık kalın", f: () => { const p = S.sanat.o.proje.find((x) => !x.bitti && x.tur === "dizi"); p.kalite = kis(p.kalite + rnd(-4, 6)); S.karma += 1; return "Yapımcıya karşı durdun. Eleştirmenler seni övdü; kanal pek mutlu değil."; } },
  ] },
  { id: "sn-cocuk-reklam", w: 1.5, k: (s) => s.yas >= 4 && s.yas <= 11 && !S.hapis && (!S.sanat || !S.sanat.o.proje.length) && s.st.gorunus >= 60, b: "Çocuk oyuncu aranıyor", m: "Bir ajans parkta seni görmüş: bir bisküvi reklamı için çocuk oyuncu arıyorlar.", s: [
    { a: "Çekime git", f: () => { const o = snt().o; const n = fx(rnd(10, 30) * 1000); o.proje.push({ tur: "reklam", ad: "Bisküvi reklamı", rol: "Reklam yüzü", yas: S.yas, kalite: 60, ucret: n, bitti: 1 }); o.beceri = kis(o.beceri + 5); para(n); st("mutluluk", 5); return `Reklamda bisküviyi ısırıp kameraya göz kırptın. ${tl(n)} ailenin hesabına yattı; okulda artık "reklamdaki çocuk" sensin.`; } },
    { a: "Ailen istemedi", f: () => "Ailen \"Önce okul\" dedi. Reklamı başka bir çocuk çekti." },
  ] },
  { id: "sn-kilo", w: 1, k: (s) => S.sanat && S.sanat.o.proje.some((p) => !p.bitti && p.rol === "Başrol") && S.beden, b: "Rol için kilo", m: "Yönetmen yeni sezonda karakterinin zor bir dönemden geçtiğini, bu yüzden on kilo vermen gerektiğini söylüyor.", s: [
    { a: "Kabul et", f: () => { S.beden.kilo = Math.max(40, S.beden.kilo - 10); st("saglik", -4); snt().o.beceri = kis(snt().o.beceri + 4); return "Üç ay boyunca haşlanmış tavuk ve salata. Aynada kendini tanımıyorsun ama sahneler muhteşem."; } },
    { a: "Sağlığım önce gelir", f: () => { st("saglik", 1); return "Reddettin. Yönetmen karakteri kostümle zayıf göstermenin bir yolunu buldu."; } },
  ] },
);
