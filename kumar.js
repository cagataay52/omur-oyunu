/* ÖMÜR — şans oyunları ve kumar bağımlılığı: piyango, sayısal loto, iddaa kuponu, at yarışı,
   Kıbrıs'ta kumarhane (rulet, slot), arka sokakta poker. Her bahis bağımlılığı biraz artırır. */

function kumarKur(s) {
  s.kumar = s.kumar || { bag: 0, kazanc: 0, kayip: 0, el: 0, yil: 0, engel: false, tedavi: 0, buYil: 0 };
  return s.kumar;
}
const kmr = () => kumarKur(S);
const kumarDurum = (b) => (b >= 70 ? "Bağımlısın" : b >= 45 ? "Kontrolü kaybediyorsun" : b >= 20 ? "Arada bir oynuyorsun" : b > 0 ? "Eğlencesine" : "Hiç oynamadın");
function kumarOzet() { const k = kmr(); return k.el ? `${kumarDurum(k.bag)} · net ${k.kazanc - k.kayip >= 0 ? "+" : "−"}${kisaTL(Math.abs(k.kazanc - k.kayip))}` : "Piyango, loto, iddaa, at yarışı"; }

/* Her bahsin ortak sonucu: para, istatistik, bağımlılık */
function bahis(miktar, kazanc) {
  const k = kmr();
  k.el++; k.buYil++; k.yil = S.yas;
  para(-miktar);
  if (kazanc > 0) { para(kazanc); k.kazanc += Math.max(0, kazanc - miktar); if (kazanc < miktar) k.kayip += miktar - kazanc; }
  else k.kayip += miktar;
  const oran = miktar / Math.max(fx(5000), Math.abs(S.para) + miktar);
  let d = 0.8 + Math.log10(1 + miktar / fx(500)) * 1.1 + oran * 10;
  if (kazanc > miktar * 4) d += 3; // büyük kazanç tuzağı
  if (kazanc <= 0 && k.bag >= 30) d += 1; // kaybını kovalamak
  if (kisilikVar("savurgan")) d *= 1.25;
  if (kisilikVar("tutumlu")) d *= 0.7;
  k.bag = kis(Math.round(k.bag + d));
  if (k.bag >= 45 && S.ruh) S.ruh.stres = kis(S.ruh.stres + 2);
}
const kumarKapali = () => S.yas < 18 ? "18 yaşından küçüklere yasak" : S.hapis ? "Cezaevindesin" : kmr().engel ? "Kendini şans oyunlarından engelledin" : null;
function tutarSec(b, m, oyna) {
  const L = [[fx(500), "Küçük"], [fx(5000), "Orta"], [fx(50000), "Büyük"]];
  if (S.para > fx(100000)) L.push([Math.round(S.para * 0.5), "Birikiminin yarısı"]);
  sor({ b, m, s: [...L.map(([n, ad]) => ({ a: `${ad} · ${tl(n)}`, kapali: S.para < n, f: () => oyna(n) })), { a: "Vazgeç" }] });
}
const TAKIMLAR = ["Boğaziçi SK", "Anadolu Yıldızları", "Karadeniz Fırtınası", "Ege Sporu", "Başkent FK", "Toroslar", "Marmara Gençlik", "Kapadokya SK", "Fırat Kartalları", "Kordon FK", "Uludağ SK", "Çukurova Gücü"];
const ATLAR = ["Rüzgârın Oğlu", "Kara Şimşek", "Bozkır Yıldızı", "Gümüş Nal", "Deli Tay", "Akdeniz İncisi", "Sultan", "Fırtına Kızı", "Yağız", "Altın Toz"];

function kumarSayfasi() {
  const k = kmr();
  const kp = kumarKapali();
  let h = `<div class="mk"><span class="etiket">Şans oyunları</span><b class="${k.bag >= 70 ? "kotu" : k.bag >= 45 ? "orta" : "iyi"}">${kumarDurum(k.bag)}</b>
    <div class="mk-iki"><div><span>Bağımlılık riski</span>${bar(k.bag, "stres")}</div><div><span>Bugüne kadar net</span><b class="${k.kazanc - k.kayip >= 0 ? "art" : "eks"}">${k.kazanc - k.kayip >= 0 ? "+" : "−"}${kisaTL(Math.abs(k.kazanc - k.kayip))}</b></div></div>
    <small>${k.el ? `${k.el} kez oynadın; toplam ${kisaTL(k.kayip)} kaybettin, ${kisaTL(k.kazanc)} kazandın.` : "Kasa her zaman kazanır; ama arada bir şans da güler."}${k.tedavi ? " · Tedavi görüyorsun." : ""}</small></div>`;
  const L = [];
  L.push(satir({ a: "Milli Piyango bileti al", d: `${tl(fx(200))} · büyük ikramiye 30 binde bir`, kapali: kp, f: () => yap(() => { const once = S.para; const r = piyango(); const d = S.para - once; if (d < 0) kmr().kayip -= d; else kmr().kazanc += d; kmr().el++; kmr().buYil++; kmr().bag = kis(kmr().bag + 0.6); return r; }) }));
  L.push(satir({ a: "Sayısal loto oyna", d: `${tl(fx(100))} · 60 sayıdan 6'sını tuttur`, kapali: kp, f: () => yap(() => loto()) }));
  L.push(satir({ a: "İddaa kuponu yap", d: "Maçı ve sonucu sen seç", kapali: kp, f: () => iddaa() }));
  L.push(satir({ a: "At yarışında ganyan oyna", d: "Bir at seç, birinci gelsin", kapali: kp, f: () => atYarisi() }));
  h += bolum("Oyna", L.join(""));
  const K = [];
  const kibris = S.bu.kibris;
  if (!kibris) K.push(satir({ a: "Kıbrıs'ta bir kumarhaneye git", d: `${tl(fx(25000))} · uçak ve otel`, kapali: kp || (S.para < fx(25000) ? "Paran yetmiyor" : null), f: () => yap(() => { para(-fx(25000)); S.bu.kibris = 1; st("mutluluk", 3); return "Girne'de denize bakan bir otele yerleştin. Lobide rulet masalarının sesi geliyor."; }) }));
  else {
    K.push(satir({ a: "Rulet", d: "Kırmızı, siyah ya da tek sayı", f: () => rulet() }));
    K.push(satir({ a: "Slot makinesi", d: `${tl(fx(1000))} · kolu çek`, kapali: S.para < fx(1000) ? "Paran yetmiyor" : null, f: () => yap(() => slot()) }));
  }
  if (S.yas >= 18) K.push(satir({ a: "Arka sokakta poker masası", d: "Yasa dışı · zekâ işe yarar · baskın olabilir", cls: "tehlike", kapali: kp, f: () => tutarSec("Poker masası", "Dumanlı bir bodrum katı, beş kişi ve bir deste kart. Masaya ne kadar koyacaksın?", (n) => poker(n)) }));
  if (K.length) h += bolum("Kumarhane ve masa oyunları", K.join(""));
  const Y = [];
  if (k.bag >= 25 || k.engel) Y.push(satir({ a: k.engel ? "Engeli kaldır" : "Kendini şans oyunlarından engelle", d: k.engel ? "Yeniden oynayabilirsin" : "Bahis sitelerine ve bayilere erişimin kapanır", cls: k.engel ? "tehlike" : "", f: () => yap(() => { k.engel = !k.engel; if (k.engel) { S.karma += 1; return "Kimliğinle başvurup kendini bütün şans oyunlarından engelledin. Telefonundaki uygulamaları da sildin."; } k.bag = kis(k.bag + 5); return "Engeli kaldırdın. Parmakların uygulama mağazasına gitti bile."; }) }));
  if (k.bag >= 40) Y.push(satir({ a: "Bağımlılık tedavisine başla", d: `Destek grubu ve terapi · yılda ${tl(fx(30000))}`, kapali: k.tedavi ? "Tedavi görüyorsun" : null, f: () => yap(() => { k.tedavi = 3; k.bag = kis(k.bag - 12); return "Bir bağımlılık merkezine başvurdun. İlk toplantıda \"Merhaba, ben " + S.ad + "\" derken sesin titredi."; }) }));
  if (Y.length) h += bolum("Yardım", Y.join(""));
  h += '<p class="not">Şans oyunlarında uzun vadede kazanan her zaman kasadır. Oyun bir eğlencedir; gerçek hayatta bağımlılık için ücretsiz destek hatları vardır.</p>';
  return { b: "Şans oyunları", h };
}

function loto() {
  const n = fx(100);
  const cek = () => { const s = new Set(); while (s.size < 6) s.add(rnd(1, 60)); return [...s].sort((a, b) => a - b); };
  const ben = cek(), cikan = cek();
  const tut = ben.filter((x) => cikan.includes(x)).length;
  // gerçek olasılıklara yakın: 6'lı ~ 1/50 milyon; oyunu ilginç tutmak için hafif kayırılır
  let odul = 0;
  if (tut === 6 || (tut === 5 && sans(0.0002))) odul = fx(rnd(40, 200) * 1e6);
  else if (tut === 5) odul = fx(rnd(80, 250) * 1000);
  else if (tut === 4) odul = fx(rnd(10, 20) * 1000);
  else if (tut === 3) odul = fx(1000);
  else if (tut === 2) odul = fx(100);
  bahis(n, odul);
  const m = `Kolonun: ${ben.join(" · ")}. Çekilen: ${cikan.join(" · ")}. ${tut} sayı tuttu.`;
  if (odul >= fx(1e6)) { rozetVer("piyango"); st("mutluluk", 30); return { b: "Sayısal loto", m: `${m} ALTI BİLDİN! ${tl(odul)} ikramiye kazandın!`, t: "iyi" }; }
  if (odul > n) { st("mutluluk", 5); return { b: "Sayısal loto", m: `${m} ${tl(odul)} ikramiye kazandın.`, t: "iyi" }; }
  return { b: "Sayısal loto", m: `${m} ${odul ? `${tl(odul)} amorti çıktı.` : "Bu hafta olmadı."}` };
}
function iddaa() {
  const ms = [];
  const tk = [...TAKIMLAR].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 3; i++) {
    const g = Math.random() * 0.55 + 0.25, pD = 0.23 + Math.random() * 0.07;
    const o = [(1 - pD) * g, pD, (1 - pD) * (1 - g)];
    ms.push({ ev: tk[i * 2], dep: tk[i * 2 + 1], p: o, oran: o.map((x) => Math.max(1.05, Math.round((1 / (x * 1.12)) * 100) / 100)) });
  }
  const O = (x) => NF1.format(x);
  sor({ b: "İddaa", m: "Bu haftanın bültenindeki maçlardan birini seç.", s: [...ms.map((m) => ({ a: `${m.ev} – ${m.dep}`, d: `1: ${O(m.oran[0])} · X: ${O(m.oran[1])} · 2: ${O(m.oran[2])}`, f: () => {
    sor({ b: `${m.ev} – ${m.dep}`, m: "Hangi sonuca oynuyorsun?", s: [...["Ev sahibi kazanır", "Berabere", "Deplasman kazanır"].map((ad, j) => ({ a: `${ad} · ${O(m.oran[j])}`, f: () => {
      tutarSec("Kupon", `${ad} · oran ${O(m.oran[j])}. Kupona ne kadar yatıracaksın?`, (n) => {
        let r = Math.random(), sonuc = r < m.p[0] ? 0 : r < m.p[0] + m.p[1] ? 1 : 2;
        if (kisilikVar("sansli") && sonuc !== j && sans(0.06)) sonuc = j;
        const g1 = sonuc === 1 ? rnd(0, 2) : rnd(1, 4), g2 = sonuc === 1 ? g1 : sonuc === 0 ? rnd(0, g1 - 1) : rnd(g1 + 1, g1 + 3);
        const skor = sonuc === 2 ? `${Math.min(g1, g2)}-${Math.max(g1, g2)}` : `${g1}-${g2}`;
        const tut = sonuc === j;
        const kaz = tut ? Math.round(n * m.oran[j]) : 0;
        bahis(n, kaz);
        if (tut) { st("mutluluk", 5); return { b: "Kupon tuttu!", m: `Maç ${skor} bitti. ${sec(["Son dakika golüyle", "Rahat bir oyunla", "Penaltıdan gelen golle"])} kupon tuttu: ${tl(kaz)} kazandın.`, t: "iyi" }; }
        st("mutluluk", -2);
        return { b: "Kupon yattı", m: `Maç ${skor} bitti. ${sec(["Doksanıncı dakikada gelen golle", "Banko dediğin maçta", "Kırmızı kartla on kişi kalınca"])} kupon yattı; ${tl(n)} gitti.` };
      });
    } })), { a: "Vazgeç" }] });
  } })), { a: "Vazgeç" }] });
}
function atYarisi() {
  const atlar = [...ATLAR].sort(() => Math.random() - 0.5).slice(0, 6).map((ad) => ({ ad, g: Math.random() ** 1.5 + 0.15 }));
  const top = atlar.reduce((a, x) => a + x.g, 0);
  atlar.forEach((x) => { x.p = x.g / top; x.oran = Math.max(1.2, Math.round((1 / (x.p * 1.2)) * 10) / 10); });
  sor({ b: "Veliefendi", m: "Altıncı koşuda altı at yarışacak. Hangisine ganyan oynuyorsun?", s: [...atlar.map((x, i) => ({ a: `${i + 1}. ${x.ad}`, d: `Oran ${NF1.format(x.oran)}`, f: () => {
    tutarSec(x.ad, `${x.ad} birinci gelirse ${NF1.format(x.oran)} katını alırsın. Ne kadar oynuyorsun?`, (n) => {
      let r = Math.random(), kazanan = atlar[atlar.length - 1];
      for (const a of atlar) { if (r < a.p) { kazanan = a; break; } r -= a.p; }
      const tut = kazanan === x;
      const kaz = tut ? Math.round(n * x.oran) : 0;
      bahis(n, kaz);
      if (tut) { st("mutluluk", 6); return { b: "Ganyan!", m: `${x.ad} son düzlükte öne geçip birinci geldi! Tribünde ayağa fırladın: ${tl(kaz)} kazandın.`, t: "iyi" }; }
      return { b: "Koşu bitti", m: `Koşuyu ${kazanan.ad} kazandı; ${x.ad} ${sec(["dördüncü", "sonuncu", "ikinci, burun farkıyla", "üçüncü"])} geldi. ${tl(n)} gitti.` };
    });
  } })), { a: "Vazgeç" }] });
}
function rulet() {
  const sayi = rnd(1, 36);
  sor({ b: "Rulet", m: "Krupiye topu çevirmeye hazırlanıyor. Nereye oynuyorsun?", s: [
    { a: "Kırmızı", d: "2 katı", f: () => tutarSec("Kırmızı", "Ne kadar koyuyorsun?", (n) => ruletCevir(n, (x) => x > 0 && x % 2 === 1, 2, "kırmızı")) },
    { a: "Siyah", d: "2 katı", f: () => tutarSec("Siyah", "Ne kadar koyuyorsun?", (n) => ruletCevir(n, (x) => x > 0 && x % 2 === 0, 2, "siyah")) },
    { a: "İlk 12", d: "3 katı", f: () => tutarSec("İlk 12", "Ne kadar koyuyorsun?", (n) => ruletCevir(n, (x) => x >= 1 && x <= 12, 3, "ilk on iki")) },
    { a: `Tek sayı: ${sayi}`, d: "36 katı", f: () => tutarSec(`${sayi}`, "Ne kadar koyuyorsun?", (n) => ruletCevir(n, (x) => x === sayi, 36, `${sayi}`)) },
    { a: "Vazgeç" },
  ] });
}
function ruletCevir(n, kosul, kat, ad) {
  const x = rnd(0, 36);
  const renk = x === 0 ? "yeşil" : x % 2 ? "kırmızı" : "siyah";
  const tut = kosul(x);
  bahis(n, tut ? n * kat : 0);
  if (tut) { st("mutluluk", kat > 3 ? 15 : 4); return { b: "Kazandın!", m: `Top ${x} ${renk} üzerinde durdu! ${ad[0].toLocaleUpperCase("tr") + ad.slice(1)} kazandı: ${tl(n * kat)}.`, t: "iyi" }; }
  return { b: "Rulet", m: `Top ${x} ${renk} üzerinde durdu. ${tl(n)} kasaya gitti.${x === 0 ? " Sıfır geldi; kasa her zaman kazanır." : ""}` };
}
function slot() {
  const n = fx(1000);
  const S3 = ["🍒", "🍋", "🔔", "⭐", "7"];
  const r = Math.random();
  let a, kaz = 0;
  if (r < 0.002) { a = ["7", "7", "7"]; kaz = n * 200; }
  else if (r < 0.022) { const s = sec(["🍒", "🍋", "🔔", "⭐"]); a = [s, s, s]; kaz = n * 10; }
  else if (r < 0.222) { const s = sec(S3); a = [s, s, sec(S3.filter((x) => x !== s))]; kaz = n * 1.5; }
  else { a = [sec(S3), sec(S3), sec(S3)]; if (a[0] === a[1] || a[1] === a[2]) a[2] = sec(S3.filter((x) => x !== a[1] && x !== a[0])); }
  bahis(n, kaz);
  const m = `[ ${a.join(" | ")} ]`;
  if (kaz >= n * 100) { st("mutluluk", 20); return { b: "JACKPOT!", m: `${m} Işıklar yandı, zil çaldı: ${tl(kaz)}!`, t: "iyi" }; }
  if (kaz > n) return { b: "Slot", m: `${m} ${tl(kaz)} kazandın.`, t: "iyi" };
  return { b: "Slot", m: `${m} ${kaz ? `${tl(kaz)} geri geldi.` : "Hiçbir şey."}` };
}
function poker(n) {
  S.karma -= 1;
  if (sans(0.12)) { para(-n); kmr().kayip += n; if (sans(0.5)) { S.sabika++; sucKur(S).iz = kis(S.suc.iz + 15); return { b: "Baskın!", m: `Polis bodrum katı bastı. Masadaki ${tl(n)} el konuldu ve hakkında kumar oynatma tutanağı tutuldu.`, t: "kotu" }; } return { b: "Baskın!", m: `Polis sireni duyunca herkes arka kapıdan kaçtı. Masadaki ${tl(n)} orada kaldı.`, t: "kotu" }; }
  const p = 0.36 + (S.st.zeka - 50) / 250 + (kisilikVar("sansli") ? 0.05 : 0);
  if (sans(p)) { const k = Math.round(n * rnd(18, 35) / 10); bahis(n, k); st("mutluluk", 6); return { b: "Poker", m: `Son elde ${sec(["kentle", "fulle", "üç kızla", "floşla"])} masayı topladın: ${tl(k)}.`, t: "iyi" }; }
  bahis(n, 0); st("mutluluk", -3);
  return { b: "Poker", m: `${sec(["Blöfün görüldü.", "Rakibin elinde dört as vardı.", "Son kart her şeyi değiştirdi."])} ${tl(n)} masada kaldı.` };
}

/* ---------- Yıllık akış: bağımlılık ---------- */
YIL_KANCA.push(() => {
  const k = kmr();
  if (k.tedavi) { k.tedavi--; k.bag = kis(k.bag - rnd(10, 18)); if (!k.tedavi) kayit(k.bag < 30 ? "Bağımlılık tedavini tamamladın. Artık bayilerin önünden geçerken başını çevirmiyorsun." : "Tedavi programın bitti ama dürtü hâlâ orada.", k.bag < 30 ? "iyi" : "olay"); }
  if (!k.buYil) k.bag = kis(Math.round(k.bag * (k.engel ? 0.6 : 0.78)));
  else if (k.bag < 40) k.bag = kis(Math.round(k.bag - 3));
  k.buYil = 0;
  if (k.bag >= 55 && !S.hapis && !k.engel && S.yas >= 18) {
    // kontrol kaybı: yıl içinde gizlice oynanan bahisler
    const tutar = Math.max(fx(10000), Math.round(Math.max(0, S.para) * rnd(10, 35) / 100 + fx(rnd(5, 30) * 1000) * (k.bag / 50)));
    para(-tutar); k.kayip += tutar; k.bag = kis(k.bag + 2);
    kayit(`Bu yıl kimseye söylemeden bahis sitelerinde ${tl(tutar)} kaybettin.`, "kotu");
    st("mutluluk", -4);
    const es = canli("es")[0];
    if (es && sans(0.35)) { yakin(es, -rnd(8, 15)); kayit(`${es.ad} banka hesabındaki açığı fark etti. O gece evde kimse uyumadı.`, "kotu"); }
  }
});
GIDER_KANCA.push(() => (kmr().tedavi ? 30000 : 0));
const _stresKaynaklariKumar = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresKaynaklariKumar();
  if (S.kumar && S.kumar.bag >= 45) L.push(["Kumar", 6 + Math.round((S.kumar.bag - 45) / 6)]);
  return L;
};

OLAYLAR.push(
  { id: "km-tefeci", w: 2.5, k: (s) => s.kumar && s.kumar.bag >= 55 && s.para < 0 && !s.hapis, b: "Tefeci", m: () => `Borçların birikti. Kahvede tanıştığın biri "${tl(fx(200000))} veririm, ay sonu biraz fazlasıyla ödersin" diyor.`, s: [
    { a: "Parayı al, kaybını çıkar", cls: "tehlike", f: () => { const n = fx(200000); para(n); kmr().bag = kis(kmr().bag + 8); if (sans(0.4)) { const k = Math.round(n * rnd(8, 18) / 10); bahis(n, k); return { m: `Hepsini tek maça bastın ve tuttu! ${tl(k)} geri geldi; tefeciye borcunu ödedin.`, t: "iyi" }; } bahis(n, 0); para(-Math.round(n * 0.6)); st("saglik", -8); st("mutluluk", -10); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 20); return { m: "Parayı yine kaybettin. Tefecinin adamları kapına dayandı; borcu faiziyle ödemek için arabanı, eşyalarını sattın.", t: "kotu" }; } },
    { a: "Hayır, yeter artık", f: () => { kmr().bag = kis(kmr().bag - 8); S.karma += 2; return "Eve döndün ve ilk kez birine her şeyi anlattın."; } },
  ] },
  { id: "km-aile", w: 2, k: (s) => s.kumar && s.kumar.bag >= 50 && (canli("es").length || canli("anne").length), b: "Aile toplantısı", m: () => { const p = canli("es")[0] || canli("anne")[0]; S._km = p.id; return `${p.ad} seni oturttu: "Kumar yüzünden her şeyimizi kaybediyoruz. Ya tedaviye başlarsın ya da..."`; }, s: [
    { a: "Tedaviye başlayacağım", f: () => { const p = kisi(S._km); yakin(p, 10); kmr().tedavi = 3; kmr().bag = kis(kmr().bag - 10); return { m: `${p.ad} elini tuttu. Ertesi hafta bir destek grubuna gittin.`, t: "iyi" }; } },
    { a: "Benim bir sorunum yok", cls: "tehlike", f: () => { const p = kisi(S._km); yakin(p, -20); if (p.tip === "es" && p.yakinlik < 30 && sans(0.5)) { bosan(p, true); return null; } return { m: `${p.ad} kapıyı çarpıp çıktı. Günlerce konuşmadınız.`, t: "kotu" }; } },
  ] },
  { id: "km-buyuk-kazanc", w: 1, k: (s) => s.kumar && s.kumar.bag >= 25 && s.kumar.bag < 60, f: () => { const n = fx(rnd(20, 90) * 1000); para(n); kmr().kazanc += n; kmr().bag = kis(kmr().bag + 6); return { m: `Hafta sonu yaptığın sistem kupon tuttu: ${tl(n)}. "Ben bu işi çözdüm" diye düşünmeden edemiyorsun.`, t: "iyi" }; } },
  { id: "km-arkadas", w: 1.5, k: (s) => s.yas >= 18 && canli("arkadas").length && (!s.kumar || s.kumar.bag < 20), b: "Maç keyfi", m: () => { const p = sec(canli("arkadas")); S._km = p.id; return `${p.ad}: "Akşam derbi var, ortak bir kupon yapalım mı? Herkes ${tl(fx(1000))} koyuyor."`; }, s: [
    { a: "Varım", f: () => { const p = kisi(S._km); yakin(p, 4); const tut = sans(0.25); bahis(fx(1000), tut ? fx(rnd(4, 10) * 1000) : 0); return tut ? { m: `Kupon tuttu! ${p.ad} ile sokakta zıpladınız.`, t: "iyi" } : "Kupon ilk yarıda yattı ama maç yine de keyifliydi."; } },
    { a: "Ben sadece izlerim", f: () => { const p = kisi(S._km); yakin(p, 2); return `${p.ad} ile çekirdek çitleyip maçı izlediniz.`; } },
  ] },
);
