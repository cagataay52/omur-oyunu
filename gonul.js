"use strict";
/* Gönül işleri: arkadaşlıktan aşka geçiş, açılma, arkadaştan öte ilişki, baş başa geceler.
   Kişide p.gonul = { kim: karşı tarafın ilgisi 0-100, his: sen hoşlanıyor musun, fwb: arkadaştan öte, red: son ret yaşı, bas: birliktelik yaşı }.
   Gece geçirme eylemleri yalnızca iki taraf da 18 yaşını doldurduysa açılır; sahneler ayrıntısız anlatılır. */

const gnEs = () => canli("es")[0] || canli("sevgili")[0] || null;
const gnYetiskin = (p) => S.yas >= 18 && p.yas >= 18;
/* duygusal yakınlık: yetişkinler yalnızca yetişkinlerle, gençler yalnızca yaşıtlarıyla */
function gnUygun(p) {
  if (!p || p.tip !== "arkadas" || !p.canli || p.evli || S.hapis) return false;
  if (gnYetiskin(p)) return true;
  return S.yas >= 15 && S.yas < 18 && p.yas >= 15 && p.yas < 18;
}
function gnHazir(p) {
  if (!p.gonul) {
    const yon = p.cins !== S.cins ? 0 : S.tercih === p.cins || S.tercih === "H" ? -6 : -28;
    p.gonul = { kim: kis(Math.round(24 + S.st.gorunus * 0.22 + rnd(-18, 24) + yon)), his: 0, fwb: 0, red: null };
  }
  return p.gonul;
}
function gnIpucu(p) {
  const k = gnHazir(p).kim;
  return k >= 75 ? "Sana bakarken gözleri parlıyor" : k >= 58 ? "Yanında biraz fazla gülüyor" : k >= 40 ? "Ne düşündüğünü anlamak zor" : k >= 22 ? "Seni bir dost gibi görüyor" : "Aklından bile geçmiyor gibi";
}
function gnSevgiliOl(p) {
  const g = gnHazir(p), A = typeof askD === "function" ? askD() : {};
  if (A.yasak && A.yasak.pid === p.id) A.yasak = null;
  p.tip = "sevgili"; p.eskiArk = true;
  if (p.kanka) { p.eskiKanka = true; p.kanka = false; }
  g.his = 0; g.fwb = 0; g.bas = S.yas; g.kim = kis(g.kim + 20);
  yakin(p, 15); st("mutluluk", 10);
}
function gnPuan(p, ek0) { const g = gnHazir(p); return kis(g.kim * 0.75 + p.yakinlik * 0.3 - 12 + (ek0 || 0), 3, 95) / 100; }

/* ---------- açılma ---------- */
const ACILMA = [
  { a: "Yüz yüze, sade bir şekilde söyle", b: 4, m: (p) => `Uzun bir yürüyüşün sonunda durdun ve ${ek(p.ad, "e")} hissettiklerini söyledin.` },
  { a: "Mektup yaz", b: 2, m: (p) => `Üç kez yırtıp dördüncüde bitirdiğin mektubu ${ek(p.ad, "in")} çantasına bıraktın.` },
  { a: "Tanıştığınız yere götür", b: 7, n: 3000, m: (p) => `${ek(p.ad, "i")} ilk tanıştığınız yere götürdün ve her şeyi orada anlattın.` },
  { a: "Mesajla söyle", b: -6, m: (p) => `${ek(p.ad, "e")} gece yarısı uzun bir mesaj attın. "Yazıyor…" yazısı on dakika boyunca yanıp söndü.` },
  { a: "Şakaya vurarak ağzını ara", b: -4, saka: 1, m: (p) => `"Biz seninle sevgili olsak ne komik olurdu" dedin ve ${ek(p.ad, "in")} yüzüne baktın.` },
];
function gnAcil(p) {
  sor({ b: "Duygularını aç", m: `${p.ad} ile arkadaşlığınız bu konuşmadan sonra bir daha aynı olmayabilir. Nasıl söyleyeceksin?`, s: [...ACILMA.map((x) => ({ a: x.a, d: x.n ? tl(fx(x.n)) : null, kapali: x.n && S.para < fx(x.n), f: () => {
    S.bu["gnac" + p.id] = 1;
    if (x.n) para(-fx(x.n));
    const g = gnHazir(p);
    if (sans(gnPuan(p, x.b))) {
      const kanka = p.kanka;
      gnSevgiliOl(p);
      return { m: `${x.m(p)} ${p.ad} ${sec(["\"Ne kadar geç kaldın, biliyor musun?\" dedi", "gülümsedi: \"Ben de bunu söylemeni bekliyordum\"", "hiçbir şey demedi, sadece elini tuttu"])}. ${kanka ? "En yakın arkadaşın artık sevgilin." : "Artık sevgilisiniz."}`, t: "iyi" };
    }
    g.red = S.yas; g.kim = kis(g.kim - 6);
    if (x.saka) { yakin(p, -3); st("mutluluk", -3); return `${x.m(p)} ${p.ad} kahkaha attı: "Yok artık, kardeşim gibisin!" Sen de güldün; içinden gülmek gelmese de.`; }
    yakin(p, -rnd(8, 18)); st("mutluluk", -9);
    if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6);
    if (p.kanka && p.yakinlik < 50) p.kanka = false;
    return { m: `${x.m(p)} ${p.ad} ${sec(["\"Seni kaybetmek istemiyorum ama ben öyle hissetmiyorum\" dedi", "uzun uzun sustu, sonra \"Sen benim için çok değerlisin, ama dost olarak\" dedi", "gözlerini kaçırdı: \"Keşke bunu söylemeseydin\""])}. Bir süre konuşmak ikinize de zor gelecek.`, t: "kotu" };
  } })), { a: "Vazgeç" }] });
}

/* ---------- baş başa gece ---------- */
const GN_SAHNE = [
  "Kapıyı kapattınız, telefonları kapattınız; sabaha kadar dünya sizi aramadı.",
  "Yağmur camlara vururken ışıkları söndürdünüz. Gerisi ikinizin arasında.",
  "Film yarıda kaldı. Sonunu ikiniz de hâlâ bilmiyorsunuz.",
  "Sabah kahvesini tek bir battaniyenin altında içtiniz.",
];
function gnGebelik(p, korun) {
  if (S.cins === p.cins || S._gnBebek) return;
  const anne = cocukSahibi(p);
  if (anne && sans(korun ? 0.02 : anne.yas > 38 ? 0.09 : 0.2)) S._gnBebek = { pid: p.id };
}
function gnGece(p, korun) {
  if (!gnYetiskin(p)) return "";
  gnGebelik(p, korun);
  if (!korun && p.tip === "arkadas" && sans(0.07)) { st("saglik", -5); return " Birkaç hafta sonra doktora gitmen gerekti: basit bir enfeksiyon, bir kutu antibiyotik ve uzun bir nasihat."; }
  return "";
}
function gnGeceSor(p, sonra) {
  if (!gnYetiskin(p)) return;
  sor({ b: "Baş başa bir gece", m: `${p.ad} ile geceyi birlikte geçireceksiniz.`, s: [
    { a: "Korunun", d: "En güvenlisi", f: () => sonra(true) },
    { a: "Korunmayın", d: "Bebek ihtimali var", f: () => sonra(false) },
    { a: "Vazgeç" },
  ] });
}
function gnCiftGece(p) {
  gnGeceSor(p, (korun) => {
    const n = (S.bu["gngc" + p.id] = (S.bu["gngc" + p.id] || 0) + 1);
    const ek1 = gnGece(p, korun), f = n === 1 ? 1 : n === 2 ? 0.5 : 0.25;
    yakin(p, Math.round(8 * f)); st("mutluluk", Math.round(6 * f) || 1);
    if (S.ruh) S.ruh.stres = kis(S.ruh.stres - Math.round(6 * f));
    return sec(GN_SAHNE) + ek1;
  });
}
function gnArkGece(p) {
  const g = gnHazir(p), k = "gngc" + p.id;
  if (!g.fwb && !sans(kis(g.kim * 0.7 + p.yakinlik * 0.35 - 14, 3, 92) / 100)) {
    S.bu[k] = 9; yakin(p, -7); st("mutluluk", -4);
    return void yap(() => `Gece uzayınca ${ek(p.ad, "e")} yaklaştın. ${p.ad} nazikçe geri çekildi: "Bunu yapmayalım, aramız bozulmasın." Israr etmedin; onu evine bıraktın.`);
  }
  gnGeceSor(p, (korun) => {
    S.bu[k] = (S.bu[k] || 0) + 1;
    const ek1 = gnGece(p, korun), es = gnEs();
    st("mutluluk", 6); g.kim = kis(g.kim + rnd(2, 9));
    if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 4);
    if (es) {
      S.karma = (S.karma || 0) - 5;
      const A = askD();
      if (!A.yasak) A.yasak = { ad: p.ad, soyad: p.soyad, cins: p.cins, yas: p.yas, gor: p.gor, kim: es.id, yil: 0, pid: p.id };
      g.fwb = 1;
      return `${sec(GN_SAHNE)}${ek1} Eve dönerken ${ek(es.ad, "e")} ne diyeceğini düşündün. Bu artık bir yasak ilişki.`;
    }
    if (g.fwb) { yakin(p, 3); return sec(GN_SAHNE) + ek1; }
    gnNeyiz(p, true);
    return `${sec(GN_SAHNE)}${ek1} Sabah ikiniz de aynı şeyi düşünüyordunuz: şimdi ne olacak?`;
  });
}
/* "Biz neyiz?" konuşması */
function gnNeyizSecenek(p) {
  const g = gnHazir(p);
  return [
    { a: "Adını koymayalım, böyle iyi", d: "Arkadaştan öte kalın", f: () => { if (g.kim >= 80 && sans(0.4)) { g.fwb = 0; yakin(p, -10); st("mutluluk", -3); return `${p.ad} başını salladı: "Ben yarım bir şey istemiyorum." Bir süre görüşmemeye karar verdiniz.`; } g.fwb = 1; yakin(p, 4); return `${p.ad} ile anlaştınız: kıskançlık yok, hesap sormak yok, yalan yok.`; } },
    { a: "Sevgili olalım", f: () => { if (sans(gnPuan(p, 10))) { gnSevgiliOl(p); return { m: `${p.ad} "Sonunda" dedi ve sarıldı. Artık sevgilisiniz.`, t: "iyi" }; } g.red = S.yas; g.fwb = 0; yakin(p, -10); st("mutluluk", -7); return `${p.ad} "Ben buna hazır değilim" dedi. Geri dönülmez bir çizgiyi geçmişsiniz gibi hissettin.`; } },
    { a: "Bir defalıktı, arkadaş kalalım", f: () => { g.fwb = 0; if (g.kim >= 60) { yakin(p, -12); return `${p.ad} "Tabii, haklısın" dedi ama sesi kırılmıştı.`; } yakin(p, 2); return `İkiniz de güldünüz. ${p.ad}: "Bunu torunlara anlatmayız." Arkadaşlığınız yerli yerinde.`; } },
  ];
}
function gnNeyiz(p) { sor({ b: "Biz neyiz?", m: `${p.ad} kahvesini karıştırırken sordu: "Peki, biz şimdi neyiz?"`, s: gnNeyizSecenek(p) }); }

/* ---------- kişi sayfası ---------- */
const _kisiSayfasiGonul = kisiSayfasi;
kisiSayfasi = function (p) {
  const r = _kisiSayfasiGonul(p);
  if (!p || !p.canli || !S.kisiler.includes(p)) return r;
  const E = [], es = gnEs();
  let not = "";
  if (gnUygun(p)) {
    const g = gnHazir(p), k = p.id;
    const mesgul = es ? `Önce ${es.ad} ile ilişkini bitirmelisin` : null;
    if (!g.his && !g.fwb) E.push(satir({ a: "Ondan hoşlandığını kendine itiraf et", d: p.kanka ? "En yakın arkadaşın, ama…" : "Belki de sadece arkadaş değildir", f: () => yap(() => { g.his = 1; st("mutluluk", 2); return `Bunu ilk kez kendine açıkça söyledin: ${ek(p.ad, "den")} hoşlanıyorsun. ${p.kanka ? "Yıllardır yanı başındaydı." : "Artık her mesajında kalbin hızlanıyor."}`; }) }));
    else {
      E.push(satir({ a: "Flört et", d: gnIpucu(p), kapali: (S.bu["gnfl" + k] || 0) >= 2 ? "Bu yıl yeterince ima ettin" : null, f: () => yap(() => {
        S.bu["gnfl" + k] = (S.bu["gnfl" + k] || 0) + 1;
        if (sans(0.45 + S.st.gorunus / 300 + g.kim / 400)) { g.kim = kis(g.kim + rnd(6, 13)); yakin(p, 3); st("mutluluk", 3); return `${p.ad} ${sec(["iltifatına kızardı", "seninle şakalaşırken elini koluna koydu", "gece ikiye kadar mesajlaşmayı bırakmadı", "\"Bugün bir başkasın\" dedi"])}.`; }
        g.kim = kis(g.kim - 4); return `İma ettiğin şeyi ${p.ad} ${sec(["anlamazdan geldi", "şakaya vurdu", "duymadı bile; telefonuna bakıyordu"])}.`;
      }) }));
      E.push(satir({ a: "Duygularını aç", d: "Arkadaşlığınız değişebilir", kapali: mesgul || (g.red != null && S.yas - g.red < 2 ? "Son konuşmanın üzerinden biraz zaman geçmeli" : S.bu["gnac" + k] ? "Bu yıl konuştunuz" : null), f: () => gnAcil(p) }));
    }
    if (gnYetiskin(p)) E.push(satir({ a: g.fwb ? "Geceyi birlikte geçirin" : "Geceyi birlikte geçirmeyi teklif et", d: es ? `${ek(es.ad, "i")} aldatmış olursun` : g.fwb ? "Aranızda adı konmamış bir şey var" : "Arkadaşlığın ötesine geçmek", cls: es ? "tehlike" : "", kapali: (S.bu["gngc" + k] || 0) >= (g.fwb ? 3 : 1) ? "Bu yılı böyle bırakın" : es && askD().yasak && askD().yasak.pid !== p.id ? "Zaten bir yasak ilişkin var" : null, f: () => gnArkGece(p) }));
    if (g.fwb && !es) E.push(satir({ a: "Adını koyun", d: "Biz neyiz?", kapali: S.bu["gnad" + k] ? "Bu yıl konuştunuz" : null, f: () => { S.bu["gnad" + k] = 1; gnNeyiz(p); } }));
    if (g.fwb) E.push(satir({ a: "Aranızdaki şeyi bitirin", d: "Yeniden yalnızca arkadaş olun", cls: "tehlike", f: () => yap(() => { g.fwb = 0; g.his = 0; const A = askD(); if (A.yasak && A.yasak.pid === p.id) A.yasak = null; yakin(p, g.kim >= 65 ? -12 : -2); return `${p.ad} ile bir kahve içip bunu burada bırakmaya karar verdiniz.`; }) }));
    else if (g.his) E.push(satir({ a: "Duygularını içine göm", d: "Arkadaş kalmak daha güvenli", cls: "tehlike", f: () => yap(() => { g.his = 0; st("mutluluk", -2); return `${ek(p.ad, "e")} hiçbir şey belli etmemeye karar verdin. Bazı şarkıları bir süre dinlemeyeceksin.`; }) }));
  }
  if ((p.tip === "es" || p.tip === "sevgili") && gnYetiskin(p) && !S.hapis) {
    E.push(satir({ a: "Baş başa bir gece geçirin", d: "Işıklar söner, telefonlar kapanır", kapali: (S.bu["gngc" + p.id] || 0) >= 3 ? "Bu yıl ikiniz de yorgunsunuz" : p.yakinlik < 20 ? "Aranız buz gibi" : null, f: () => gnCiftGece(p) }));
    if (p.eskiArk) not = `${p.eskiKanka ? "En yakın arkadaştınız" : "Arkadaştınız"}, sonra âşık oldunuz.`;
  }
  if (p.tip === "eski" && p.eskiArk && S.yas >= 15) E.push(satir({ a: "Yeniden arkadaş olun", d: "Eskiden dosttunuz", kapali: S.bu["gnar" + p.id] ? "Bu yıl denedin" : null, f: () => yap(() => { S.bu["gnar" + p.id] = 1; if (sans(0.25 + p.yakinlik / 140)) { p.tip = "arkadas"; p.eskiEs = false; const g = gnHazir(p); g.his = 0; g.fwb = 0; yakin(p, 12); st("mutluluk", 5); return { m: `${p.ad} ile oturup her şeyi konuştunuz. "Seni sevgili olarak değil ama dost olarak özledim" dedi.`, t: "iyi" }; } return `${p.ad} "Henüz değil" dedi. Belki seneye.`; }) }));
  if (E.length) r.h += bolum("Gönül işleri", E.join(""));
  if (not) r.h += `<p class="not">${esc(not)}</p>`;
  return r;
};
const _iliskiAdGonul = iliskiAd;
iliskiAd = function (p) { if (p && p.tip === "arkadas" && p.gonul && p.gonul.fwb) return p.kanka ? "Kankandan öte" : "Arkadaştan öte"; return _iliskiAdGonul(p); };
ROZETLER.push({ id: "dosttan", ad: "Dostum, sevgilim", acik: "Bir arkadaşınla evlen" });

/* ---------- yıl akışı ---------- */
YIL_KANCA.push(() => {
  if (S.hapis || S.olu) return;
  const es = gnEs(), A = typeof askD === "function" ? askD() : {};
  if (canli("es").some((p) => p.eskiArk) && !S._gnRozet) { S._gnRozet = 1; rozetVer("dosttan"); }
  // yasak ilişki bittiyse arkadaşla gizli görüşme de biter
  for (const p of canli("arkadas")) {
    const g = p.gonul;
    if (!g) { if (gnUygun(p) && p.yakinlik >= 60) gnHazir(p); continue; }
    if (p.evli && (g.fwb || (g.his && p.evli !== S.yas))) { if (g.fwb) kayit(`${p.ad} evlenince aranızdaki adı konmamış şey de sessizce bitti.`, "kotu"); g.fwb = 0; g.his = 0; continue; }
    if (g.fwb && es && !(A.yasak && A.yasak.pid === p.id)) { g.fwb = 0; kayit(`${ek(es.ad, "den")} sonra ${p.ad} ile yeniden yalnızca arkadaşsınız.`); continue; }
    if (p.yakinlik >= 70 && g.kim < 85) g.kim = kis(g.kim + rnd(0, 3)); else if (p.yakinlik < 40) g.kim = kis(g.kim - 3);
    if (g.fwb && !es) {
      if (g.kim < 60 && sans(0.14)) { g.fwb = 0; kayit(`${p.ad} biriyle ciddi bir ilişkiye başladı. Artık yalnızca arkadaşsınız.`); st("mutluluk", g.his ? -7 : -2); }
      else if (sans(0.3)) S._gnAd = p.id;
    }
  }
  if (es) return;
  const L = canli("arkadas").filter(gnUygun);
  const ist = L.filter((p) => p.yakinlik >= 65 && gnHazir(p).kim >= 60 && !p.gonul.fwb && (p.gonul.itiraf == null || S.yas - p.gonul.itiraf >= 5));
  if (ist.length && sans(0.13)) S._gnItiraf = sec(ist).id;
  const fark = L.filter((p) => (p.kanka || p.yakinlik >= 78) && !gnHazir(p).his && !p.gonul.fwb && (S.tercih === "H" || S.tercih === p.cins) && (p.gonul.fark == null || S.yas - p.gonul.fark >= 5));
  if (fark.length && !S._gnItiraf && sans(0.1)) S._gnFark = sec(fark).id;
});

/* ---------- olaylar ---------- */
const gnK = (k) => { const p = S[k] && kisi(S[k]); return p && p.canli ? p : null; };
OLAYLAR.push(
  { id: "gn-itiraf", w: 26, k: () => { const p = gnK("_gnItiraf"); return !!p && gnUygun(p) && !gnEs(); }, b: "Beklenmedik bir itiraf", m: () => { const p = gnK("_gnItiraf"); S._gnP = p.id; S._gnItiraf = 0; gnHazir(p).itiraf = S.yas; return `${p.ad} bir süredir tuhaf davranıyordu. Bu akşam sonunda söyledi: "${sec(["Ben seni arkadaş gibi sevmiyorum artık", "Bunu söylersem her şeyi bozacağımı biliyorum ama sana âşık oldum", "Başkalarıyla görüştüğünü duyunca canım yanıyor. Neden, sence?"])}."`; }, s: [
    { a: "Ben de aynı şeyi hissediyorum", f: () => { const p = kisi(S._gnP), kanka = p.kanka; gnSevgiliOl(p); return { m: `${kanka ? "En yakın arkadaşın" : p.ad} artık sevgilin. İkiniz de "Neden bu kadar bekledik?" diye güldünüz.`, t: "iyi" }; } },
    { a: "Seni kırmak istemem ama arkadaş kalalım", f: () => { const p = kisi(S._gnP), g = gnHazir(p); g.kim = kis(g.kim - 25); yakin(p, -10); if (sans(0.5)) return `${p.ad} "Anlıyorum" dedi. Birkaç ay aranıza mesafe girdi, sonra yavaş yavaş eski hâlinize döndünüz.`; yakin(p, -10); return `${p.ad} gözyaşlarını sakladı ve erken kalktı. O günden sonra daha az arıyor.`; } },
    { a: "Düşünmek için zaman iste", f: () => { const p = kisi(S._gnP); gnHazir(p).his = 1; yakin(p, 2); return `${p.ad} "Acele etme, buradayım" dedi. Bütün gece tavana baktın.`; } },
  ] },
  { id: "gn-fark", w: 20, k: () => { const p = gnK("_gnFark"); return !!p && gnUygun(p) && !gnEs(); }, b: "Bir şey değişti", m: () => { const p = gnK("_gnFark"); S._gnP = p.id; S._gnFark = 0; gnHazir(p).fark = S.yas; return `${p.ad} ile her zamanki gibi gülüyordunuz. Birden ona başka bir gözle baktığını fark ettin. ${p.kanka ? "O senin en yakın arkadaşın." : "O senin arkadaşın."}`; }, s: [
    { a: "Bu duyguyu kabul et", f: () => { const p = kisi(S._gnP); gnHazir(p).his = 1; st("mutluluk", 3); return `Galiba ${ek(p.ad, "den")} hoşlanıyorsun. Ne yapacağına sonra karar vereceksin.`; } },
    { a: "Hemen şimdi söyle", f: () => { gnAcil(kisi(S._gnP)); return null; } },
    { a: "Saçmalama, o senin arkadaşın", f: () => { const p = kisi(S._gnP); yakin(p, 2); return "Başını sallayıp düşünceyi kovdun ve bir çay daha söyledin."; } },
  ] },
  { id: "gn-gece-uzadi", w: 1.8, k: (s) => s.yas >= 18 && !gnEs() && canli("arkadas").some((p) => gnUygun(p) && gnYetiskin(p) && p.yakinlik >= 55 && p.gonul && p.gonul.kim >= 50 && !p.gonul.fwb), b: "Gece uzadı", m: () => { const p = sec(canli("arkadas").filter((x) => gnUygun(x) && gnYetiskin(x) && x.yakinlik >= 55 && x.gonul && x.gonul.kim >= 50 && !x.gonul.fwb)); S._gnP = p.id; return `Herkes dağıldı, ${p.ad} ile baş başa kaldınız. Son otobüs kaçalı çok oldu. ${p.ad} "Bende kalabilirsin" dedi; sesi her zamankinden farklıydı.`; }, s: [
    { a: "Kal", d: "Bu gece arkadaşlığın ötesine geçebilir", f: () => { const p = kisi(S._gnP), g = gnHazir(p); gnGeceSor(p, (korun) => { S.bu["gngc" + p.id] = 1; const e = gnGece(p, korun); st("mutluluk", 6); g.kim = kis(g.kim + 6); gnNeyiz(p); return sec(GN_SAHNE) + e; }); return null; } },
    { a: "Kanepede uyu", f: () => { const p = kisi(S._gnP); yakin(p, 5); return `Kanepede uyudun. Sabah ${p.ad} menemen yapmıştı; ikiniz de dünkü sessizlikten söz etmediniz.`; } },
    { a: "Taksi çağır", f: () => { para(-fx(600)); return "Taksiyle eve döndün. Yol boyunca camdan dışarı baktın."; } },
  ] },
  { id: "gn-kiskanc", w: 2.5, k: () => !gnEs() && canli("arkadas").some((p) => gnUygun(p) && p.gonul && p.gonul.his && !p.gonul.fwb), b: "Biriyle tanışmış", m: () => { const p = sec(canli("arkadas").filter((x) => gnUygun(x) && x.gonul && x.gonul.his && !x.gonul.fwb)); S._gnP = p.id; return `${p.ad} heyecanla anlatıyor: "Biriyle tanıştım, hafta sonu buluşacağız. Sence ne giyeyim?" Boğazına bir şey düğümlendi.`; }, s: [
    { a: "\"Gitme\" de ve her şeyi anlat", f: () => { const p = kisi(S._gnP); if (sans(gnPuan(p, 5))) { gnSevgiliOl(p); return { m: `${p.ad} uzun uzun baktı. "Bunu duymak için o buluşmayı uydurdum" dedi. Artık sevgilisiniz.`, t: "iyi" }; } const g = gnHazir(p); g.red = S.yas; yakin(p, -12); st("mutluluk", -8); return `${p.ad} şaşkınlıkla baktı: "Bunu bana şimdi mi söylüyorsun?" Buluşmaya yine de gitti.`; } },
    { a: "Gülümse ve yardım et", f: () => { const p = kisi(S._gnP); yakin(p, 5); st("mutluluk", -5); return `Ona en yakışan ceketi seçtin. ${p.ad} "İyi ki varsın" dedi. Eve yürüyerek döndün.`; } },
    { a: "Buluşacağı kişiyi kötüle", f: () => { const p = kisi(S._gnP); S.karma = (S.karma || 0) - 2; if (sans(0.5)) { yakin(p, -9); return `${p.ad} kaşlarını çattı: "Onu tanımıyorsun bile." Kıskandığını anladı galiba.`; } return `${p.ad} buluşmayı iptal etti. İçin rahatladı ama biraz da utandın.`; } },
  ] },
  { id: "gn-dugun", w: 60, k: (s) => canli("arkadas").some((p) => p.evli === s.yas && p.gonul && p.gonul.his), b: "Sevdiğin evleniyor", m: () => { const p = canli("arkadas").find((x) => x.evli === S.yas && x.gonul && x.gonul.his); S._gnP = p.id; p.gonul.his = 0; return `${p.ad} evleniyor. Davetiyenin üstünde adın var, el yazısıyla: "Sensiz olmaz." Ona hiç söyleyemedin.`; }, s: [
    { a: "Düğünden önce her şeyi söyle", f: () => { const p = kisi(S._gnP); const g = gnHazir(p); if (!gnEs() && g.kim >= 60 && sans(0.3)) { p.evli = 0; gnSevgiliOl(p); return { m: `${p.ad} düğünden iki gün önce kapında belirdi, elinde bir valizle. Çok konuşuldu, çok kızan oldu; ama artık birliktesiniz.`, t: "iyi" }; } yakin(p, -25); st("mutluluk", -10); return `${p.ad} ağladı: "Neden şimdi?" Düğüne gitmedin. Uzun süre görüşmediniz.`; } },
    { a: "Git, en önde alkışla", f: () => { const p = kisi(S._gnP); yakin(p, 8); st("mutluluk", -7); S.karma = (S.karma || 0) + 2; return `İlk danstan sonra dışarı çıkıp hava aldın. ${ek(p.ad, "in")} mutluluğu gerçekti; bununla yetindin.`; } },
    { a: "Bir bahane bulup gitme", f: () => { const p = kisi(S._gnP); yakin(p, -12); st("mutluluk", -5); return "O gün telefonunu kapattın ve şehirden uzağa sürdün."; } },
  ] },
  { id: "gn-biz-neyiz", w: 22, k: () => { const p = gnK("_gnAd"); return !!p && gnUygun(p) && p.gonul && p.gonul.fwb && !gnEs(); }, b: "Biz neyiz?", m: () => { const p = gnK("_gnAd"); S._gnP = p.id; S._gnAd = 0; return `${p.ad} bu kez gülmüyor: "Aylardır böyleyiz. Ben senin neyinim?"`; }, s: [0, 1, 2].map((i) => ({ a: ["Adını koymayalım, böyle iyi", "Sevgili olalım", "Arkadaş kalalım"][i], f: () => gnNeyizSecenek(kisi(S._gnP))[i].f() })) },
  { id: "gn-bebek", w: 90, k: () => !!(S._gnBebek && kisi(S._gnBebek.pid)), b: "Bir bebek geliyor", m: () => { const p = kisi(S._gnBebek.pid); S._gnP = p.id; S._gnBebek = null; const cift = ["es", "sevgili"].includes(p.tip); return S.cins === "K" ? `Test iki çizgi gösterdi. Hamilesin. ${p.canli ? (cift ? `${p.ad} haberi duyunca önce sustu, sonra ağladı.` : `Bebeğin babası ${p.ad}.`) : `${p.ad} bunu hiç öğrenemeyecek.`}` : `${p.ad} ${cift ? "elinde testle geldi" : "seni aradı, sesi titriyordu"}: "Hamileyim."`; }, s: [
    { a: "Bebeği sevgiyle karşıla", d: "Birlikte büyütün", f: () => { const p = kisi(S._gnP), cift = ["es", "sevgili"].includes(p.tip), c = bebekDogdu(p); c.ebev = p.id; if (p.canli) yakin(p, 8); return { m: `${c.cins === "E" ? "Bir oğlun" : "Bir kızın"} oldu! Adını ${c.ad} koydunuz.${cift || !p.canli ? "" : ` ${p.ad} ile sevgili değilsiniz ama iyi birer anne baba olmaya söz verdiniz.`}`, t: "iyi" }; } },
    { a: "Bebekle birlikte bir aile kurmayı öner", f: () => { const p = kisi(S._gnP), c = bebekDogdu(p); c.ebev = p.id; if (!p.canli || ["es", "sevgili"].includes(p.tip) || gnEs() || p.evli) { if (p.canli) yakin(p, 10); return { m: `${c.ad} doğdu. Evin artık daha gürültülü ve daha sıcak.`, t: "iyi" }; } if (sans(gnPuan(p, 25))) { gnSevgiliOl(p); return { m: `${c.ad} doğdu. ${p.ad} teklifini kabul etti: artık yalnızca arkadaş değil, bir ailesiniz.`, t: "iyi" }; } yakin(p, 3); return { m: `${c.ad} doğdu. ${p.ad} "Çocuk için birlikte olmayalım, onu birlikte sevelim" dedi.`, t: "iyi" }; } },
    { a: "Sorumluluktan kaç", f: () => { const p = kisi(S._gnP); S.karma = (S.karma || 0) - 10; st("mutluluk", -8); if (S.cins === "K") { const c = bebekDogdu(p); canliIptal(); c.ebev = p.id; yakin(c, -25); return `${c.ad} doğdu. Hazır değildin; ilk aylarda ona çoğunlukla ailen baktı.`; } const n = fx(rnd(80, 200) * 1000); para(-n); if (p.canli) { if (p.tip === "es") bosan(p, true); else if (p.tip === "sevgili") ayril(p); dusmanYap(p, "onu bebeğiyle yalnız bıraktın"); } return { m: `Telefonlarına çıkmadın. Mahkeme babalığı tespit etti ve ${tl(n)} nafaka ödedin. ${p.ad} seni affetmeyecek.`, t: "kotu" }; } },
  ] },
  { id: "gn-dost-es", w: 1.5, k: () => canli("es").some((p) => p.eskiArk && p.yakinlik >= 50), b: "Eski fotoğraflar", m: () => { const p = canli("es").find((x) => x.eskiArk); S._gnP = p.id; return `Çekmeceden arkadaş olduğunuz yıllardan bir fotoğraf çıktı. ${p.ad} güldü: "Şu hâlimize bak. O gün bana evleneceğimizi söyleseler…"`; }, s: [
    { a: "\"Ben o gün biliyordum\" de", f: () => { const p = kisi(S._gnP); yakin(p, 9); st("mutluluk", 5); return `${p.ad} yalan söylediğini biliyordu ama yine de sarıldı.`; } },
    { a: "Fotoğrafı çerçeveletin", f: () => { const p = kisi(S._gnP); para(-fx(800)); yakin(p, 6); st("mutluluk", 3); return "Fotoğraf artık salonda. Gelen herkese hikâyesini anlatıyorsunuz."; } },
  ] },
);
