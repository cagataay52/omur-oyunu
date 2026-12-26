"use strict";
/* Ruh sağlığı: stres, tükenmişlik, kaygı bozukluğu, yas; terapi, ilaç, izin ve destek.
   Stres işten, borçtan, kayıplardan, uykusuzluktan beslenir; ilişkiler, spor ve terapiyle azalır. */

const STRESLI_ISLER = { doktor: 16, hemsire: 11, polis: 13, hakim: 12, avukat: 11, pilot: 10, yazilimci: 8, muhendis: 7, ogretmen: 7, gazeteci: 10, bankaci: 9, muhasebe: 7, asker: 11, cagri: 9, taksi: 6, garson: 5 };
function ruhUret() { return { stres: 25, terapi: false, ilac: false, kaygi: false, tukenmis: 0, yas: null, yuksek: 0 }; }
const ruh = () => S.ruh || (S.ruh = ruhUret());

/* Stres kaynakları ve rahatlatanlar: [açıklama, katkı] */
function stresKaynaklari() {
  const L = [], y = S.yas;
  if (y < 12) return L;
  if (S.hapis) L.push(["Cezaevi", 22]);
  if (S.is && !S.is.yarim) {
    const m = STRESLI_ISLER[S.is.id] || 4;
    L.push([`${S.is.unvan} işi`, m + (S.is.sv || 0) * 3]);
    if (S.is.perf < 40) L.push(["İşte kötü giden performans", 7]);
  }
  if (S.siyaset && S.siyaset.m >= 1) L.push(["Siyasi görev", 6 + S.siyaset.m * 3]);
  const isl = S.varlik.filter((v) => v.tip === "isletme");
  if (isl.length) L.push([isl.length > 1 ? `${isl.length} işletme yönetmek` : "İşletme yönetmek", 4 * isl.length + (isl.some((v) => (v.kar || 0) < 0) ? 8 : 0)]);
  if (S.okul && ["uni", "lise", "orta", "hazirlik"].includes(S.okul.tur) && (S.okul.notu || 60) < 50) L.push(["Okulda kötü notlar", 6]);
  if (S.okul && (S.okul.tur === "hazirlik" || (S.okul.tur === "lise" && y >= 17))) L.push(["Sınav kaygısı", 7]);
  if (S.para < 0) L.push(["Borçlar", S.para < -fx(1e6) ? 18 : 11]);
  if (y >= 23 && !S.is && !S.okul && !S.emekli && !isl.length && S.para < fx(300000)) L.push(["İşsizlik", 10]);
  if (canli("cocuk").some((c) => c.yas <= 1)) L.push(["Uykusuz bebek geceleri", 6]);
  if (S.beden && S.beden.uyku < 45) L.push(["Uykusuzluk", 7]);
  if (S.hastalik.some((h) => h.bilinen && ["kanser", "kalp", "diyabet"].includes(h.id))) L.push(["Ağır hastalık", 10]);
  if (S.ruh && S.ruh.yas) L.push([`${S.ruh.yas.ad} için yas`, 9]);
  const es = canli("es")[0];
  if (es && es.yakinlik < 30) L.push(["Evdeki huzursuzluk", 8]);
  /* rahatlatanlar */
  if (es && es.yakinlik >= 70) L.push(["Eşinin desteği", -5]);
  if (canli("arkadas").some((p) => p.yakinlik >= 70)) L.push(["Yakın arkadaşlar", -4]);
  if (S.beden && S.beden.spor) L.push(["Düzenli spor", -6]);
  if (S.ruh && S.ruh.terapi) L.push(["Terapi", -10]);
  if (Object.keys(S.hobi || {}).length) L.push(["Hobiler", -3]);
  if (canli("pet").length) L.push(["Evcil hayvan", -3]);
  if (S.emekli && !S.is) L.push(["Emeklilik", -6]);
  if (kisilikVar("tembel")) L.push(["Rahat mizaç", -4]);
  if (kisilikVar("hirsli")) L.push(["Hırslı mizaç", 4]);
  return L;
}
const stresDurum = (s) => (s < 25 ? "Sakin" : s < 45 ? "Normal" : s < 62 ? "Gergin" : s < 80 ? "Çok stresli" : "Tükenmek üzere");

function ruhYili() {
  const r = ruh();
  if (S.yas < 12) { r.stres = 15; return; }
  const top = stresKaynaklari().reduce((a, [, n]) => a + n, 0);
  const hedef = kis(25 + top * 1.5);
  r.stres = kis(Math.round(r.stres * 0.45 + hedef * 0.55 + rnd(-5, 5) - (S.bu.izin ? 15 : 0) - (S.bu.kacamak ? 8 : 0) - Math.min(3, S.bu["z-med"] || 0) * 3));
  /* yüksek stresin bedeli */
  if (r.stres >= 70) {
    st("saglik", -2); st("mutluluk", -3);
    if (S.is && !S.is.yarim) S.is.perf = kis(S.is.perf - 4);
    if (S.yas >= 35 && sans(0.04)) hastalikEkle("tansiyon");
  }
  if (r.stres >= 63) r.yuksek = (r.yuksek || 0) + 1;
  else r.yuksek = Math.max(0, (r.yuksek || 0) - 1);
  if (r.stres < 30) st("mutluluk", 2);
  /* tükenmişlik */
  if (!r.tukenmis && r.yuksek >= 2 && S.is && !S.is.yarim && sans(0.4)) { r.tukenmis = 1; kayit("Tükenmişlik sendromu: sabahları işe gitmeyi düşünmek bile midini bulandırıyor.", "kotu"); }
  else if (r.tukenmis) {
    if (!S.is || S.is.yarim || r.stres < 45) { if (sans(0.55)) { r.tukenmis = 0; kayit("Tükenmişliğin geride kaldı; işini yeniden sevmeye başladın.", "iyi"); } }
    else { r.tukenmis++; st("mutluluk", -4); if (S.is) S.is.perf = kis(S.is.perf - 8); }
  }
  /* kaygı bozukluğu */
  if (!r.kaygi && r.stres >= 62 && sans(0.07)) { r.kaygi = true; r.kaygiBilinen = sans(0.4); if (r.kaygiBilinen) kayit("Psikiyatrist kaygı bozukluğu teşhisi koydu.", "kotu"); else kayit("Son zamanlarda göğsün sıkışıyor, kalbin sebepsiz çarpıyor.", "kotu"); }
  else if (r.kaygi) { st("mutluluk", -3); if (sans((r.terapi ? 0.3 : 0.06) + (r.ilac ? 0.25 : 0))) { r.kaygi = false; kayit("Kaygı bozukluğunu yendin; kalabalık yerler artık seni korkutmuyor.", "iyi"); } }
  /* depresyon */
  if (S.st.mutluluk < 22 && r.stres >= 55 && sans(0.12)) hastalikEkle("depresyon");
  const dep = S.hastalik.find((h) => h.id === "depresyon");
  if (dep && (r.terapi || r.ilac) && sans((r.terapi ? 0.25 : 0) + (r.ilac ? 0.2 : 0))) { S.hastalik = S.hastalik.filter((h) => h !== dep); kayit("Tedavi işe yaradı; depresyonun geride kaldı.", "iyi"); }
  /* yas */
  if (r.yas) {
    r.yas.kalan -= r.terapi ? 2 : 1;
    st("mutluluk", -(r.yas.agir ? 5 : 3));
    if (r.yas.kalan <= 0) { kayit(`${ek(r.yas.ad, "in")} yokluğuna alışmayı öğrendin. Artık onu gülümseyerek anıyorsun.`, "iyi"); r.yas = null; }
    else if (sans(0.5)) kayit(sec([`Hâlâ ${ek(r.yas.ad, "in")} yokluğuna alışamadın.`, `${ek(r.yas.ad, "in")} telefon numarasını rehberden silemiyorsun.`, `Rüyanda ${ek(r.yas.ad, "i")} gördün; uyanınca uzun süre ağladın.`]), "olay");
  }
  /* terapi ve ilaç */
  if (r.terapi) { st("mutluluk", 2); if (S.para < 0) { r.terapi = false; kayit("Paran kalmayınca terapiye ara verdin.", "kotu"); } }
  if (r.ilac) { if (S.beden && S.beden.kilo) S.beden.kilo = Math.round((S.beden.kilo + rnd(0, 15) / 10) * 10) / 10; if (!r.kaygi && !S.hastalik.some((h) => h.id === "depresyon") && sans(0.5)) { r.ilac = false; kayit("Doktorun ilaçlarını yavaş yavaş azaltıp bıraktırdı.", "iyi"); } }
}
function ruhGider() { const r = S.ruh; return r ? (r.terapi ? 3500 * 24 : 0) + (r.ilac ? 900 * 12 : 0) : 0; }

/* Yakın birinin ölümü yas başlatır. */
const _kisiOldu = kisiOldu;
kisiOldu = function (p, sebep) {
  const r = _kisiOldu.apply(this, arguments);
  if (p && ["anne", "baba", "es", "cocuk", "kardes", "sevgili"].includes(p.tip) && p.yakinlik >= 35 && S && !S.olu) {
    const agir = ["es", "cocuk"].includes(p.tip);
    const yeni = { ad: p.ad, kalan: agir ? rnd(3, 5) : rnd(1, 3), agir };
    if (!ruh().yas || yeni.kalan > ruh().yas.kalan) ruh().yas = yeni;
    ruh().stres = kis(ruh().stres + (agir ? 25 : 12));
  }
  return r;
};
const _bosan = bosan;
bosan = function () { const r = _bosan.apply(this, arguments); ruh().stres = kis(ruh().stres + 15); return r; };

/* ---- sayfa ---- */
function ruhSayfasi() {
  const r = ruh();
  const dep = S.hastalik.find((h) => h.id === "depresyon" && h.bilinen);
  const durumlar = [r.tukenmis && "Tükenmişlik", r.kaygi && r.kaygiBilinen && "Kaygı bozukluğu", dep && "Depresyon", r.yas && `Yas · ${r.yas.ad}`].filter(Boolean);
  let h = `<div class="ruh-kart"><span class="etiket">Stres düzeyi</span><b class="${r.stres >= 62 ? "kotu" : r.stres >= 45 ? "orta" : "iyi"}">${stresDurum(r.stres)}</b>${bar(r.stres, "stres")}<div class="cips">${durumlar.length ? durumlar.map((d) => `<span class="cip eks">${esc(d)}</span>`).join("") : '<span class="cip art">Bilinen bir rahatsızlığın yok</span>'}${r.terapi ? '<span class="cip">Terapiye gidiyorsun</span>' : ""}${r.ilac ? '<span class="cip">İlaç kullanıyorsun</span>' : ""}</div></div>`;
  const kay = stresKaynaklari().sort((a, b) => b[1] - a[1]);
  if (kay.length) h += bolum("Seni etkileyenler", `<div class="ruh-kaynak">${kay.map(([a, n]) => `<div><span>${esc(a)}</span><b class="${n > 0 ? "eks" : "art"}">${n > 0 ? "▲ stres" : "▼ rahatlatıyor"}</b></div>`).join("")}</div>`);
  const L = [];
  const pskF = fx(3500);
  L.push(satir({ a: "Psikoloğa git", d: `Tek seans · ${tl(pskF)}`, kapali: S.para < pskF ? "Paran yetmiyor" : null, f: () => yap(() => { para(-pskF); const f = azal("psk"); r.stres = kis(r.stres - Math.round(10 * (f || 0.3))); st("mutluluk", Math.round(rnd(3, 7) * (f || 0.3))); if (r.kaygi) r.kaygiBilinen = true; const d = S.hastalik.find((h) => h.id === "depresyon"); if (d) d.bilinen = true; return sec(["Psikoloğunla içini döktün. Kendini hafiflemiş hissediyorsun.", "Seans boyunca ilk kez kimseye anlatmadığın şeyleri anlattın.", "Psikoloğun sana nefes egzersizleri öğretti."]); }) }));
  L.push(r.terapi
    ? satir({ a: "Terapiyi bırak", d: "Haftalık seanslar biter", f: () => yap(() => { r.terapi = false; return "Terapistine teşekkür edip seanslara son verdin."; }) })
    : satir({ a: "Düzenli terapiye başla", d: `İki haftada bir · yılda ${tl(fx(3500 * 24))}`, kapali: S.para < fx(3500 * 6) ? "Paran yetmiyor" : null, f: () => yap(() => { r.terapi = true; r.stres = kis(r.stres - 8); if (r.kaygi) r.kaygiBilinen = true; return "Kendine iyi bir terapist buldun; her iki haftada bir görüşeceksiniz."; }) }));
  if ((r.kaygi && r.kaygiBilinen) || dep || r.stres >= 70) L.push(r.ilac
    ? satir({ a: "İlacı bırak", d: "Doktora danışmadan bırakmak risklidir", f: () => yap(() => { r.ilac = false; if (sans(0.4)) { r.stres = kis(r.stres + 15); st("mutluluk", -6); return { m: "İlacı birden bırakınca kendini çok kötü hissettin.", t: "kotu" }; } return "İlacı bıraktın."; }) })
    : satir({ a: "Psikiyatriste git", d: `${tl(fx(2500))} · ilaç tedavisi · kilo aldırabilir`, kapali: S.para < fx(2500) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(2500)); r.ilac = true; r.stres = kis(r.stres - 6); return "Psikiyatrist sana bir ilaç başladı; etkisini göstermesi birkaç hafta sürecek."; }) }));
  if (S.is && !S.is.yarim) L.push(satir({ a: "Yıllık iznini kullan", d: "Stres azalır · iş biraz aksar", kapali: S.bu.izin ? "Bu yıl izindesin" : null, f: () => yap(() => { S.bu.izin = 1; r.stres = kis(r.stres - 15); S.is.perf = kis(S.is.perf - 3); st("mutluluk", 4); return sec(["İki hafta telefonunu kapatıp memlekete gittin.", "İznini evde, hiçbir şey yapmadan geçirdin; harikaydı.", "İzinde bir köy evinde sabahları kuş sesleriyle uyandın."]); }) }));
  if (r.tukenmis && S.is && !S.is.yarim) L.push(satir({ a: "Uzun süreli rapor al", d: "Üç ay işten uzak dur", kapali: S.bu.rapor ? "Bu yıl rapor aldın" : null, f: () => yap(() => { S.bu.rapor = 1; r.stres = kis(r.stres - 30); S.is.perf = kis(S.is.perf - 12); if (sans(0.6)) { r.tukenmis = 0; return { m: "Üç ay boyunca kendine baktın. İşe döndüğünde masana bakınca midin bulanmadı.", t: "iyi" }; } return "Rapor bitti ama işe dönmek hâlâ çok zor geliyor."; }) }));
  const kF = fx(15000);
  if (S.yas >= 16) L.push(satir({ a: "Hafta sonu kaçamağı", d: `${tl(kF)} · deniz, dağ ya da bir köy evi`, kapali: S.bu.kacamak ? "Bu yıl gittin" : S.para < kF ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu.kacamak = 1; para(-kF); r.stres = kis(r.stres - 8); st("mutluluk", 4); const es = canli("es")[0] || canli("sevgili")[0]; if (es) yakin(es, 5); return `${sec(["Abant'ta", "Bozcaada'da", "Uludağ'da", "Şile'de", "Kaz Dağları'nda", "Ayvalık'ta"])} iki gün geçirdin${es ? `; ${es.ad} da yanındaydı` : ""}.`; }) }));
  const dert = [...canli("es"), ...canli("sevgili"), ...canli("arkadas"), ...canli("kardes"), ...canli("anne"), ...canli("baba")].sort((a, b) => b.yakinlik - a.yakinlik)[0];
  if (dert && S.yas >= 10) L.push(satir({ a: "Birine içini dök", d: `${dert.ad} · ${iliskiAd(dert).toLocaleLowerCase("tr")}`, kapali: S.bu.dert ? "Bu yıl dertleştin" : null, f: () => yap(() => { S.bu.dert = 1; r.stres = kis(r.stres - 6); yakin(dert, 4); return `${dert.ad} ile saatlerce konuştun. \"Her şey geçer\" dedi; biraz olsun inandın.`; }) }));
  if (S.yas >= 13) L.push(satir({ a: "Telefonsuz bir hafta", d: "Ekran detoksu", kapali: S.bu.detoks ? "Bu yıl yaptın" : null, f: () => yap(() => { S.bu.detoks = 1; r.stres = kis(r.stres - 5); if (S.takipci) S.takipci = Math.round(S.takipci * 0.97); return "Telefonunu çekmeceye kilitledin. İlk iki gün elin cebine gitti, sonra kitap okudun."; }) }));
  h += bolum("Kendine iyi bak", L.join(""));
  h += `<p class="not">Stres her yıl yeniden hesaplanır: iş, borç, kayıp ve uykusuzluk artırır; yakın ilişkiler, spor, terapi ve meditasyon azaltır. Uzun süre çok stresli kalırsan tükenmişlik ve kaygı bozukluğu baş gösterebilir.</p>`;
  return { b: "Ruh sağlığı", h };
}
function ruhOzet() { const r = ruh(); const d = [r.tukenmis && "tükenmişlik", r.kaygi && r.kaygiBilinen && "kaygı", r.yas && "yas"].filter(Boolean); return `${stresDurum(r.stres)}${d.length ? " · " + d.join(", ") : ""}`; }

/* ---- olaylar ---- */
const rr = (s) => s.ruh || { stres: 20 };
OLAYLAR.push(
  { id: "r-panik", w: 2.5, k: (s) => rr(s).kaygi, b: "Panik atak", m: () => sec(["Metroda birden nefesin daraldı; kalbin göğsünden fırlayacak gibi.", "Toplantının ortasında elin ayağın uyuştu; öleceğini sandın.", "Markette kasa kuyruğunda başın döndü, ter içinde kaldın."]), s: [
    { a: "Acile git", f: () => { para(-fx(3000)); ruh().kaygiBilinen = true; return "Acildeki doktor kalbinin sağlam olduğunu, bunun bir panik atak olduğunu söyledi ve seni psikiyatriye yönlendirdi."; } },
    { a: "Derin nefes al, geçmesini bekle", f: () => { st("mutluluk", -3); return "On dakika sonra geçti ama bir sonrakinin ne zaman geleceğini düşünmeden duramıyorsun."; } },
  ] },
  { id: "r-tukenmis", w: 2.5, k: (s) => rr(s).tukenmis && s.is && !s.is.yarim, b: "Pazartesi sabahı", m: "Alarm çaldı. Yataktan kalkamıyorsun; işe gitmeyi düşünmek bile gözlerini dolduruyor.", s: [
    { a: "Hastalık izni al", f: () => { ruh().stres = kis(ruh().stres - 6); if (S.is) S.is.perf = kis(S.is.perf - 3); return "Bir gün evde kaldın, perdeleri açmadın."; } },
    { a: "Zorla git", f: () => { ruh().stres = kis(ruh().stres + 5); st("saglik", -2); return "İşe gittin ama gün boyu ekrana boş boş baktın."; } },
    { a: "İstifa et", f: () => { const u = S.is.unvan; isBirak(); S.isz = null; ruh().stres = kis(ruh().stres - 25); ruh().tukenmis = 0; st("mutluluk", 5); return { m: `${u} işinden istifa ettin. Korkutucu ama omzundan bir yük kalktı.`, t: "iyi" }; } },
  ] },
  { id: "r-arkadas-fark", w: 2, k: (s) => rr(s).stres >= 60 && canli("arkadas").some((p) => p.yakinlik >= 50), b: "Bir arkadaş fark etti", m: () => { const p = sec(canli("arkadas").filter((p) => p.yakinlik >= 50)); S._ra = p.id; return `${p.ad}: \"Son zamanlarda hiç iyi görünmüyorsun. Bir kahve içelim mi?\"`; }, s: [
    { a: "Evet, konuşalım", f: () => { const p = kisi(S._ra); yakin(p, 8); ruh().stres = kis(ruh().stres - 8); st("mutluluk", 4); return `${p.ad} ile saatlerce konuştunuz. Yalnız olmadığını hissettin.`; } },
    { a: "İyiyim, sadece yorgunum", f: () => { const p = kisi(S._ra); yakin(p, -3); return `${ek(p.ad, "e")} bir şey yok dedin. Pek inanmadı.`; } },
  ] },
  { id: "r-uykusuz", w: 1.5, k: (s) => rr(s).stres >= 65, f: () => { if (S.beden) S.beden.uyku = kis(S.beden.uyku - 10); st("saglik", -1); return sec(["Gece üçte tavanı izliyorsun; aklında bitmeyen bir yapılacaklar listesi.", "Haftalardır dişlerini sıkarak uyuyorsun; dişçi plak verdi.", "Sabaha karşı kalp çarpıntısıyla uyandın."]); } },
  { id: "r-terapi-atilim", w: 1.5, k: (s) => rr(s).terapi, f: () => { st("mutluluk", 5); ruh().stres = kis(ruh().stres - 5); return { m: sec(["Terapide çocukluğundan kalan bir kırgınlığı ilk kez yüksek sesle söyledin.", "Terapistin \"Kendine bu kadar yüklenmek zorunda değilsin\" dedi; yolda ağladın.", "Terapide öğrendiğin bir yöntemle kaygını yatıştırmayı başardın."]), t: "iyi" }; } },
  { id: "r-anma", w: 1.5, k: (s) => S.kisiler.some((p) => !p.canli && ["anne", "baba", "es", "cocuk"].includes(p.tip) && p.yakinlik >= 40), f: () => { const p = sec(S.kisiler.filter((p) => !p.canli && ["anne", "baba", "es", "cocuk"].includes(p.tip) && p.yakinlik >= 40)); st("mutluluk", -2); return `${ek(p.ad, "in")} ölüm yıldönümünde mezarına gidip çiçek bıraktın; eski fotoğraflarına baktın.`; } },
  { id: "r-sinav-kaygisi", w: 1.5, k: (s) => s.okul && (s.okul.tur === "hazirlik" || (s.okul.tur === "lise" && s.yas >= 17)), b: "Sınav kaygısı", m: "Deneme sınavında soruları okurken gözlerin karardı; bildiğin şeyleri bile hatırlayamadın.", s: [
    { a: "Rehber öğretmene git", f: () => { ruh().stres = kis(ruh().stres - 8); return "Rehber öğretmenin sana sınav anında nefes almayı öğretti."; } },
    { a: "Daha çok çalış", f: () => { ruh().stres = kis(ruh().stres + 6); S.hazirlik = (S.hazirlik || 0) + 1; return "Gece yarılarına kadar soru çözdün."; } },
  ] },
);
