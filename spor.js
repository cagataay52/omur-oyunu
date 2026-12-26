"use strict";
/* ÖMÜR — sporcu kariyeri: futbol, basketbol, voleybol. Altyapı seçmeleri (8-18 yaş), amatörden Avrupa'ya beş lig,
   yetenek ve potansiyel, form, sezon istatistikleri, şampiyonluk, küme düşme, transfer teklifleri, sözleşme,
   sakatlık ve ameliyat, milli takım ve turnuvalar, menajer, şike ve doping, jübile; sonra antrenörlük, yorumculuk, spor okulu.
   Durum S.spor = { brans, mevki, kulup, lig, yet, pot, form, soz, maas, sezon[], kupa, milli, sakat, men, bitti, enLig }. */

const BRANS = {
  futbol: { ad: "Futbol", sporcu: "futbolcu", mevki: ["Kaleci", "Defans", "Orta saha", "Forvet"], maas: [4000, 20000, 60000, 280000, 900000],
    kulup: [["Mahalle Gençlik", "Sanayi Spor", "Köprübaşı SK"], ["Toros Spor", "Kapadokya FK", "Marmara Demirspor"], ["Karadeniz Gücü", "Ege Yıldızı", "Başkent SK"], ["Boğaziçi FK", "Anadolu Kartalları", "Liman Spor"], ["Rheinstadt 04", "AC Montebello", "Real Cantara", "Olympia Thessa"]] },
  basketbol: { ad: "Basketbol", sporcu: "basketbolcu", mevki: ["Oyun kurucu", "Şutör guard", "Forvet", "Pivot"], maas: [3000, 15000, 40000, 160000, 600000], boy: true,
    kulup: [["Semt Basket", "Okul Gençlik", "Belediye BK"], ["Liman Basket", "Kuzey Potası", "Sahil BK"], ["Ege Potası", "Başkent Basket", "Yıldızlar BK"], ["Boğaziçi Basket", "Anadolu Yıldızları", "Toros Basket"], ["Basket Rheinstadt", "Montebello Basket", "Cantara BC"]] },
  voleybol: { ad: "Voleybol", sporcu: "voleybolcu", mevki: ["Pasör", "Smaçör", "Orta oyuncu", "Libero"], maas: [3000, 12000, 30000, 110000, 350000], boy: true,
    kulup: [["Semt Voleybol", "Okul Filesi", "Belediye VK"], ["Sahil Voleybol", "Kuzey Filesi", "Liman VK"], ["Ege Filesi", "Başkent Voleybol", "Kartal VK"], ["Boğaziçi Voleybol", "Anadolu Filesi", "Toros VK"], ["Volley Montebello", "Rheinstadt Volley", "Cantara VC"]] },
};
const LIGLER = ["Amatör lig", "2. Lig", "1. Lig", "Süper Lig", "Avrupa"];
const LIG_GEREK = [0, 45, 58, 70, 84];
const spr = () => S.spor;
const sporAktif = () => S.spor && !S.spor.bitti && !S.spor.elendi;
const sporPro = () => sporAktif() && S.spor.lig >= 1;
const bransBul = (s) => BRANS[s.brans];
(() => { const m = meslekBul("futbolcu"); if (m) m.gizli = true; })();

function sporMaas(s) {
  const g = LIG_GEREK[s.lig], b = bransBul(s).maas[s.lig];
  return Math.round(b * kis(0.6 + (s.yet - g) / 40, 0.5, 2.2) / 100) * 100;
}
function sporKulup(s, lig) { const L = bransBul(s).kulup[lig].filter((k) => k !== s.kulup); return sec(L.length ? L : bransBul(s).kulup[lig]); }

/* ---------- seçmeler ---------- */
function secmeSayfasi() {
  const y = S.yas;
  return { b: "Spor kulübü seçmeleri", h: `<p class="not">Altyapı seçmeleri 8-18 yaş arası her yıl yapılır. Yeteneğin, sağlığın, futbol hobindeki seviyen ve boyun (basketbol, voleybol) şansını belirler.</p>` +
    bolum("Hangi branş?", Object.entries(BRANS).map(([id, b]) => satir({ a: b.ad, d: b.boy && S.beden ? `Boyun ${S.beden.boy} cm` : id === "futbol" && S.hobi.futbol ? `Futbol seviyen: ${HOBI_SEVIYE(S.hobi.futbol).toLocaleLowerCase("tr")}` : "Seçmelere katıl", kapali: S.bu.secme ? "Bu yıl seçmelere girdin" : y < 8 || y > 18 ? "8-18 yaş arası" : null, f: () => yap(() => secmeyeGir(id)) })).join("")) };
}
function secmeyeGir(id) {
  S.bu.secme = 1;
  const b = BRANS[id], boy = S.beden ? S.beden.boy - (S.cins === "K" ? 10 : 0) - (S.yas < 16 ? (16 - S.yas) * 5 : 0) : 165;
  const dogal = S.yetenek && S.yetenek.id === "futbol" && id === "futbol" ? S.yetenek.guc * 9 : 0;
  const yet = Math.round(kis(18 + dogal + (id === "futbol" ? (S.hobi.futbol || 0) * 0.35 : (S.hobi.futbol || 0) * 0.1) + (S.st.saglik - 60) / 4 + (b.boy ? (boy - 168) * 0.5 : 0) + (S.bayrak.yetenek && id === "futbol" ? 10 : 0) + rnd(0, 18) - Math.max(0, S.yas - 13) * 1.5));
  if (yet < 32) { st("mutluluk", -3); return `${b.ad} seçmelerinde antrenör listeye bakıp başını salladı: "Seneye bir daha gel." Elendin.`; }
  const pot = Math.round(kis(yet + rnd(12, 45) + dogal / 2, 40, 97));
  S.spor = { brans: id, mevki: sec(b.mevki), kulup: sporKulup({ brans: id }, 0), lig: 0, yet, pot, form: 60, soz: 0, maas: 0, sezon: [], kupa: 0, milli: 0, sakat: null, men: 0, bitti: null, enLig: 0, bas: S.yas, ant: 0 };
  st("mutluluk", 8);
  return { m: `${b.ad} seçmelerini geçtin! ${S.spor.kulup} altyapısında ${S.spor.mevki.toLocaleLowerCase("tr")} olarak forma giyeceksin.`, t: "iyi" };
}

/* ---------- spor sayfası ---------- */
function sporSayfasi() {
  const s = spr();
  if (!s || s.elendi) return secmeSayfasi();
  const b = bransBul(s), k = "sp-";
  const son = s.sezon.slice(-1)[0];
  if (s.bitti) return jubileSonrasi();
  let h = `<div class="mk"><span class="etiket">${b.ad} · ${esc(s.mevki)}${s.lig ? "" : " · altyapı / amatör"}</span><b>${esc(s.kulup)}</b>
    <div class="mk-iki"><div><span>Lig</span><b>${LIGLER[s.lig]}</b></div><div><span>${s.lig ? "Aylık maaş" : "Potansiyel"}</span><b>${s.lig ? tl(s.maas * S.fiyat) : s.pot >= 80 ? "Çok yüksek" : s.pot >= 65 ? "Yüksek" : "Orta"}</b></div>
    <div><span>Sözleşme</span><b>${s.lig ? s.soz + " yıl" : "—"}</b></div><div><span>Durum</span><b class="${s.sakat ? "eks" : s.men ? "eks" : "art"}">${s.men ? `${s.men} yıl men` : s.sakat ? esc(s.sakat.ad) : "Formda"}</b></div></div>
    <span class="etiket">Yetenek · ${Math.round(s.yet)}</span>${bar(s.yet, "perf")}<span class="etiket">Form · ${Math.round(s.form)}</span>${bar(s.form, "not")}</div>`;
  const L = [
    satir({ a: "Antrenmana yüklen", d: "Yetenek artar; sakatlık riski de", kapali: s.sakat && s.sakat.agir ? "Sakatsın" : null, f: () => yap(() => { const f = azal("spant"); if (!f) return "Hoca seni zorla eve gönderdi: \"Dinlen biraz!\""; s.ant += f; s.form = kis(s.form + 5 * f); st("saglik", -1); s.yuk = (s.yuk || 0) + f; return sec(["Herkes gittikten sonra sahada yarım saat daha kaldın.", "Ağırlık salonunda kendini paraladın.", "Hocanın özel antrenman programını harfiyen uyguladın."]); }) }),
    satir({ a: "Maç videosu izle", d: "Taktik ve oyun zekâsı", kapali: S.bu[k + "vid"] ? "Bu yıl izledin" : null, f: () => yap(() => { S.bu[k + "vid"] = 1; s.ant += 0.4 + S.st.zeka / 250; st("zeka", 1); return "Rakiplerin maçlarını kare kare izledin. Bir sonraki maçta onların ne yapacağını biliyordun."; }) }),
    satir({ a: "Dinlen ve fizyoterapiye git", d: "Sakatlık riski azalır, form toparlanır", kapali: S.bu[k + "din"] ? "Bu yıl gittin" : null, f: () => yap(() => { S.bu[k + "din"] = 1; s.yuk = Math.max(0, (s.yuk || 0) - 1); s.form = kis(s.form + 3); st("saglik", 3); if (s.sakat && !s.sakat.agir) { s.sakat = null; return "Fizyoterapist bacağını eski hâline getirdi. Sakatlığın geçti."; } return "Masaj, buz banyosu ve uzun uykular. Bedenin teşekkür etti."; }) }),
  ];
  if (s.sakat && s.sakat.agir && !s.sakat.ameliyat) L.push(satir({ a: "Yurt dışında ameliyat ol", d: `${tl(fx(350000))} · iyileşme daha hızlı`, kapali: S.para < fx(350000) && s.lig < 3 ? "Paran yetmiyor" : null, f: () => yap(() => { const kulup = s.lig >= 3; if (!kulup) para(-fx(350000)); s.sakat.ameliyat = 1; st("mutluluk", 2); return kulup ? "Kulübün seni Almanya'daki ünlü bir cerraha gönderdi; masrafları kulüp ödedi." : "Ameliyatı yurt dışında oldun. Doktor \"Altı ayda sahadasın\" dedi."; }) }));
  if (s.lig >= 1) {
    L.push(satir({ a: s.menajer ? "Menajerinle konuş" : "Menajerle anlaş", d: s.menajer ? "Transfer ve sözleşme görüşmeleri" : "Maaşının %10'u · daha iyi teklifler", f: () => yap(() => {
      if (!s.menajer) { s.menajer = sec(["Kemal Usta", "Selin Kara", "Murat Tezcan", "Defne Aral"]); return `${s.menajer} artık menajerin. İlk sözü: "Seni yukarı taşıyacağım ama dediklerimi yapacaksın."`; }
      if (S.bu[k + "men"]) return `${s.menajer} telefonu açmadı; sanırım bir transfer pazarlığındaydı.`;
      S.bu[k + "men"] = 1;
      if (s.yet >= LIG_GEREK[Math.min(4, s.lig + 1)] - 4 && s.lig < 4) { S._spTeklif = { lig: s.lig + 1, kulup: sporKulup(s, s.lig + 1) }; return `${s.menajer}: "${S._spTeklif.kulup} seninle ilgileniyor. Sezon sonunu bekle."`; }
      s.maas = Math.round(s.maas * 1.1); return `${s.menajer} kulüple masaya oturdu; maaşına %10 zam koparttı.`;
    }) }));
    L.push(satir({ a: "Basına demeç ver", d: "Taraftar sever ya da kızar", kapali: S.bu[k + "bas"] ? "Bu yıl yeterince konuştun" : null, f: () => yap(() => { S.bu[k + "bas"] = 1; if (typeof takipciEkle === "function") takipciEkle(Math.round(500 * Math.pow(3, s.lig))); if (sans(0.7)) { s.form = kis(s.form + 2); return sec(["\"Bu forma için ölürüm\" dedin. Tribünler adını bağırdı.", "Maç sonu röportajında sakin ve olgun konuştun; köşe yazarları övdü."]); } st("mutluluk", -3); return "Hakem için söylediğin sözler manşet oldu. Federasyon seni disipline sevk etti."; }) }));
  }
  if (S.yas >= 30 || (s.sakat && s.sakat.agir) || s.lig === 0 && S.yas >= 21) L.push(satir({ a: s.lig ? "Jübile yap, sporu bırak" : "Sporu bırak", d: "Kariyerini burada noktala", cls: "tehlike", f: () => sor({ b: "Veda", m: `${b.ad} kariyerini bitirmek istediğine emin misin?`, s: [{ a: "Evet, bırakıyorum", f: () => jubile() }, { a: "Bir sezon daha" }] }) }));
  h += bolum("Antrenman ve kariyer", L.join(""));
  if (s.sezon.length) h += bolum("Sezonlar", s.sezon.slice(-6).reverse().map((z) => `<div class="satir duz"><span class="st-m"><b>${z.yas} yaş · ${esc(z.kulup)} · ${LIGLER[z.lig]}</b><small>${esc(z.not)}</small></span></div>`).join(""));
  const ozet = [s.kupa && `${s.kupa} şampiyonluk`, s.milli && `${s.milli} milli maç`, s.toplam && `${istatAd(s)}: ${s.toplam}`].filter(Boolean).join(" · ");
  if (ozet) h += `<p class="not">Kariyer: ${ozet}</p>`;
  return { b: "Spor kariyerin", h };
}
const istatAd = (s) => (s.brans === "futbol" ? (s.mevki === "Kaleci" ? "gol yemediği maç" : "gol") : s.brans === "basketbol" ? "sayı" : "sayı");

/* ---------- sezon: her yıl ---------- */
YIL_KANCA.push(() => {
  const s = spr();
  if (S._spTeklif && !sporAktif()) S._spTeklif = null;
  if (!s || s.bitti || s.elendi || S.olu) return;
  if (S.hapis) { s.form = kis(s.form - 30); if (s.lig) { s.lig = Math.max(0, s.lig - 2); s.soz = 0; s.maas = s.lig ? sporMaas(s) : 0; kayit("Cezaevine girince kulübün sözleşmeni feshetti.", "kotu"); } if (S.yas >= 26) jubile(true); return; }
  if (S.is && !S.is.yarim && s.lig >= 1) { kayit(`${S.is.unvan} olarak çalışmaya başlayınca profesyonel ${bransBul(s).ad.toLocaleLowerCase("tr")} kariyerin sona erdi.`, "olay"); jubile(true); return; }
  const y = S.yas;
  // gelişim
  let g = y <= 22 ? rnd(0, 4) + s.ant * 1.2 : y <= 29 ? rnd(-1, 2) + s.ant * 0.6 : -rnd(1, 4) - (y - 30) * 0.6 + s.ant * 0.4;
  if (g > 0) g = Math.min(g, Math.max(0, s.pot - s.yet));
  if (s.sakat && s.sakat.agir) g -= s.sakat.ameliyat ? rnd(0, 2) : rnd(2, 6);
  if (S.beden && S.beden.alkol >= 25) g -= 2;
  if (S.bayrak.sigara) g -= 1;
  s.yet = kis(s.yet + g);
  // form
  s.form = kis(s.form * 0.5 + 25 + S.st.mutluluk * 0.2 + S.st.saglik * 0.15 + rnd(-10, 10) + s.ant * 6);
  // men
  if (s.men > 0) { s.men--; s.sezon.push({ yas: y, kulup: s.kulup, lig: s.lig, not: "Men cezası yüzünden sahalardan uzaktın." }); s.ant = 0; s.yuk = 0; return; }
  // sakatlık
  const agirSakat = s.sakat && s.sakat.agir;
  if (!agirSakat && sans(0.06 + (s.yuk || 0) * 0.035 + (y >= 30 ? 0.05 : 0) - (S.bu["sp-din"] ? 0.03 : 0))) {
    const agir = sans(0.3);
    s.sakat = { ad: agir ? sec(["Çapraz bağ kopması", "Aşil tendonu yırtığı", "Menisküs yırtığı"]) : sec(["Arka adale zorlanması", "Ayak bileği burkulması", "Kasık ağrısı"]), agir };
    kayit(agir ? `${s.sakat.ad}! Doktor sezonun kapandığını söyledi.` : `${s.sakat.ad} yüzünden birkaç hafta sahalardan uzak kaldın.`, agir ? "kotu" : "olay");
  }
  // sezon performansı
  const perf = kis(s.yet * 0.65 + s.form * 0.35 + rnd(-8, 8) - (s.sakat ? (s.sakat.agir ? 45 : 12) : 0));
  const b = bransBul(s);
  let ist = 0, not;
  if (s.brans === "futbol") { const c = { Kaleci: 0, Defans: 0.12, "Orta saha": 0.4, Forvet: 1 }[s.mevki]; ist = s.mevki === "Kaleci" ? Math.round(perf / 100 * 16 * rnd(6, 12) / 10) : Math.round(perf / 100 * 26 * c * rnd(6, 12) / 10); not = s.mevki === "Kaleci" ? `${ist} maçta kalesini gole kapadı` : `${ist} gol attı`; }
  else if (s.brans === "basketbol") { const o = Math.round((perf / 100) * 22 * rnd(7, 12)) / 10; ist = Math.round(o * 30); not = `maç başı ${NF1.format(o)} sayı ortalaması tuttu`; }
  else { ist = Math.round(perf * rnd(30, 50) / 10); not = `sezonu ${ist} sayıyla bitirdi`; }
  if (s.sakat && s.sakat.agir) not = "sakatlık yüzünden sezonun çoğunu kaçırdı";
  s.toplam = (s.toplam || 0) + (s.sakat && s.sakat.agir ? 0 : ist);
  // takım sonucu
  let sonuc = "";
  if (sans(Math.min(0.22, 0.03 + Math.max(0, perf - LIG_GEREK[s.lig] - 12) / 140))) {
    s.kupa++; sonuc = s.lig >= 3 ? "Takımın şampiyon oldu!" : s.lig >= 1 ? "Takımın şampiyon olup bir üst lige çıktı!" : "Takımın bölgesinde şampiyon oldu.";
    if (s.lig >= 3) { rozetVer("sampiyon"); st("mutluluk", 10); if (s.lig) para(Math.round(s.maas * S.fiyat * 3)); }
    else if (s.lig >= 1) { s.lig++; s.maas = Math.max(s.maas, sporMaas(s)); }
  } else if (s.lig >= 1 && s.lig <= 3 && sans(0.08 + (perf < 45 ? 0.1 : 0))) { sonuc = "Takımın küme düştü."; s.lig--; s.maas = Math.round(s.maas * 0.7); st("mutluluk", -5); }
  s.enLig = Math.max(s.enLig, s.lig);
  s.sezon.push({ yas: y, kulup: s.kulup, lig: s.lig, perf, not: `${not[0].toLocaleUpperCase("tr") + not.slice(1)}. ${sonuc}`.trim() });
  if (s.sezon.length > 30) s.sezon.shift();
  kayit(`${b.ad} sezonu: ${s.kulup} formasıyla ${not}. ${sonuc}`.trim(), perf >= 70 ? "iyi" : "olay");
  if (s.lig >= 3 && perf >= 70 && typeof takipciEkle === "function") takipciEkle(Math.round(2000 * Math.pow(4, s.lig - 2) * (perf / 70)));
  // milli takım
  if (s.lig >= 3 && perf >= 80 && s.yet >= 78 && y >= 19 && y <= 34) {
    const ilk = !s.milli; const m = rnd(2, 7); s.milli += m;
    if (ilk) { kayit(`Milli takıma çağrıldın! İstiklal Marşı'nı okurken gözlerin doldu.`, "iyi"); rozetVer("milli"); st("mutluluk", 10); }
    if ((S.dogum + y) % 4 === 2) kayit(sec([`Milli takımla büyük turnuvada çeyrek finale kadar yürüdünüz. Bütün ülke sokaklardaydı.`, "Milli takımla turnuvada grupta kaldınız; uçakta kimse konuşmadı.", "Turnuvada attığın son dakika golü yıllarca tekrar tekrar gösterildi."]), "iyi");
  }
  // altyapıdan profesyonelliğe
  if (s.lig === 0 && y >= 17 && y <= 21 && s.yet >= LIG_GEREK[1] && !S._spTeklif) S._spTeklif = { lig: s.yet >= LIG_GEREK[2] + 4 ? 2 : 1, kulup: null, ilk: true };
  if (s.lig === 0 && y >= 22 && s.yet < LIG_GEREK[1] && !s.uyari) { s.uyari = 1; kayit("Profesyonel kulüplerden kimse seni aramıyor. Amatör ligde oynamaya devam ediyorsun.", "olay"); }
  // transfer ilgisi
  if (s.lig >= 1 && s.lig < 4 && perf >= 72 && s.yet >= LIG_GEREK[s.lig + 1] - 2 && !S._spTeklif && sans(0.55 + (s.menajer ? 0.2 : 0))) S._spTeklif = { lig: s.lig + 1, kulup: sporKulup(s, s.lig + 1) };
  // sözleşme
  if (s.lig >= 1) {
    s.soz--;
    if (s.soz <= 0) {
      if (s.yet >= LIG_GEREK[s.lig] - 3) { s.soz = rnd(2, 4); const yeni = sporMaas(s); s.maas = Math.max(Math.round(s.maas * 0.8), yeni); kayit(`${s.kulup} sözleşmeni ${s.soz} yıl uzattı. Yeni aylık maaşın ${tl(s.maas * S.fiyat)}.`, "para"); }
      else { const eski = s.kulup; s.lig = Math.max(0, s.lig - 1); s.kulup = sporKulup(s, s.lig); s.soz = rnd(1, 3); s.maas = s.lig ? sporMaas(s) : 0; kayit(`${eski} sözleşmeni uzatmadı. ${s.lig ? `${s.kulup} ile ${LIGLER[s.lig]}'de anlaştın.` : "Amatör lige döndün."}`, "kotu"); }
    }
  }
  if (s.sakat && !s.sakat.agir) s.sakat = null; else if (s.sakat && s.sakat.agir) { s.sakat.yil = (s.sakat.yil || 0) + 1; if (s.sakat.yil >= (s.sakat.ameliyat ? 1 : 2) || sans(0.5)) { kayit("Uzun bir aradan sonra sakatlığını atlatıp sahalara döndün.", "iyi"); s.sakat = null; } }
  s.ant = 0; s.yuk = 0;
  if (y >= 40 && s.lig >= 1) jubile(true);
});
gelirKanca(() => {
  const s = spr(); if (!s) return null;
  if (sporPro() && !s.men) { const n = s.maas * 12 * S.fiyat; const kom = s.menajer ? 0.1 : 0; return { n: Math.round(n * (1 - kom)), not: `${s.kulup} maaşın: ${tl(n)}${kom ? ` (menajer payı düşüldü)` : ""}.` }; }
  if (s.bitti && s.yorum) return { n: fx(30000) * 12 * Math.max(1, s.enLig - 1), not: "Televizyondaki maç yorumlarından gelir." };
  if (s.bitti && s.okul) return { n: fx(18000) * 12, not: "Spor okulundan gelir." };
  return null;
}, "Spor sözleşmesi");
const _stresSpor = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresSpor();
  if (sporPro()) L.push(["Profesyonel spor baskısı", 4 + S.spor.lig * 2]);
  else if (sporAktif()) L.push(["Antrenman temposu", 2]);
  if (S.spor && S.spor.sakat && S.spor.sakat.agir) L.push(["Sakatlık", 6]);
  return L;
};

/* ---------- jübile ve sonrası ---------- */
function jubile(sessiz) {
  const s = spr(); if (!s || s.bitti) return "";
  s.bitti = S.yas;
  const b = bransBul(s);
  const m = s.enLig >= 3 ? `Jübile maçında tribünler doldu; ${s.kulup} taraftarı adını son kez haykırdı.` : s.enLig >= 1 ? `${s.kulup} formasıyla son maçına çıktın. Soyunma odasında forman çerçevelendi.` : "Kramponlarını dolaba kaldırdın. Ama mahalle maçlarına devam.";
  kayit(`${b.ad} kariyerini noktaladın. ${m}`, "olay");
  st("mutluluk", s.enLig >= 3 ? 6 : 0);
  return sessiz ? "" : { m, t: "iyi" };
}
function jubileSonrasi() {
  const s = spr(), b = bransBul(s);
  let h = `<div class="mk"><span class="etiket">Eski ${b.sporcu}</span><b>${s.bitti} yaşında bıraktın</b><div class="mk-iki"><div><span>En yüksek lig</span><b>${LIGLER[s.enLig]}</b></div><div><span>Şampiyonluk</span><b>${s.kupa}</b></div><div><span>Milli maç</span><b>${s.milli}</b></div><div><span>${istatAd(s)[0].toLocaleUpperCase("tr") + istatAd(s).slice(1)}</span><b>${binlik(s.toplam || 0)}</b></div></div></div>`;
  const L = [];
  if (!S.is) L.push(satir({ a: "Antrenör ol", d: s.enLig >= 2 ? "Kulüpler eski oyuncuları sever" : "Altyapıda başla", kapali: S.okul ? "Önce okulunu bitir" : null, f: () => yap(() => {
    const m = meslekBul("antrenor"); const sv = s.enLig >= 3 ? 1 : 0;
    S.is = { id: "antrenor", unvan: m.un[sv], kurum: sporKulup(s, Math.max(0, s.enLig - 1)), sv, maas: m.maas * (1 + s.enLig * 0.4), perf: 60, yil: 0, yarim: false };
    st("mutluluk", 6); return { m: `${S.is.kurum} kulübünde ${S.is.unvan.toLocaleLowerCase("tr")} olarak işe başladın. Düdük artık senin elinde.`, t: "iyi" };
  }) }));
  if (!s.yorum && s.enLig >= 3) L.push(satir({ a: "Televizyonda yorumcu ol", d: "Maç günleri stüdyoda", f: () => yap(() => { s.yorum = 1; if (typeof takipciEkle === "function") takipciEkle(20000); return "Bir spor kanalıyla anlaştın. İlk yayında kravatın yamuktu ama yorumların tuttu."; }) }));
  if (!s.okul) L.push(satir({ a: "Çocuklar için spor okulu aç", d: tl(fx(400000)), kapali: S.para < fx(400000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(400000)); s.okul = 1; S.karma += 3; return `Mahallede "${S.soyad} ${b.ad} Okulu"nu açtın. İlk gün otuz çocuk geldi; biri sana çok benziyordu.`; }) }));
  L.push(satir({ a: "Veteranlar maçına çık", kapali: S.bu["sp-vet"] ? "Bu yıl oynadın" : S.st.saglik < 40 ? "Sağlığın elvermiyor" : null, f: () => yap(() => { S.bu["sp-vet"] = 1; st("mutluluk", 4); st("saglik", sans(0.2) ? -4 : 2); return sec(["Eski takım arkadaşlarınla yardım maçı oynadınız. Kimse koşamadı ama herkes güldü.", "Veteranlar maçında attığın gol sosyal medyada dolaştı."]); }) }));
  h += bolum("Şimdi ne yapacaksın?", L.join(""));
  if (s.sezon.length) h += bolum("Kariyerin", s.sezon.slice(-8).reverse().map((z) => `<div class="satir duz"><span class="st-m"><b>${z.yas} yaş · ${esc(z.kulup)} · ${LIGLER[z.lig]}</b><small>${esc(z.not)}</small></span></div>`).join(""));
  return { b: "Spor kariyerin", h };
}

/* ---------- bağlantılar ---------- */
function sporOzet() {
  const s = spr();
  if (!s || s.elendi) return "Altyapı seçmelerine katıl";
  if (s.bitti) return `Eski ${bransBul(s).sporcu} · ${LIGLER[s.enLig]}`;
  return `${s.kulup} · ${LIGLER[s.lig]}${s.sakat ? " · sakat" : ""}`;
}
const _etkinlikSpor = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikSpor();
  if (S.hapis) return r;
  const s = spr();
  if ((s && !s.elendi) || (S.yas >= 8 && S.yas <= 18)) {
    const row = bolum("Spor kariyeri", satir({ a: s && !s.elendi ? "Spor kariyerin" : "Spor kulübü seçmeleri", d: sporOzet(), f: () => sayfaAc(sporSayfasi) }));
    r.h = sporPro() ? row + r.h : r.h + row;
  }
  return r;
};
const _kariyerSpor = kariyerSayfasi;
kariyerSayfasi = function () {
  const r = _kariyerSpor();
  if (sporPro()) r.h = bolum("Profesyonel sporcusun", satir({ a: "Spor kariyerin", d: sporOzet(), f: () => sayfaAc(sporSayfasi) })) + `<p class="not">Başka bir işte tam zamanlı çalışmaya başlarsan profesyonel kariyerin biter.</p>` + r.h;
  return r;
};
ROZETLER.push({ id: "sampiyon", ad: "Şampiyon", acik: "Süper Lig ya da Avrupa'da şampiyon ol" }, { id: "avrupa", ad: "Gurbetçi yıldız", acik: "Avrupa'da bir kulüpte oyna" });
const _ozetSonMeslek = typeof sonMeslek === "function" ? sonMeslek : null;
if (_ozetSonMeslek) sonMeslek = function () { const s = S.spor; if (s && s.enLig >= 1 && !S.is && (!s.bitti || !S.gecmis.length)) return `${s.enLig >= 3 ? "Ünlü " : "Profesyonel "}${bransBul(s).sporcu}`; return _ozetSonMeslek(); };

/* ---------- olaylar ---------- */
OLAYLAR.push(
  { id: "sp-teklif", w: 40, k: () => !!S._spTeklif && sporAktif() && !S.hapis, b: "Transfer teklifi", m: () => {
    const t = S._spTeklif, s = spr(); if (!t.kulup) t.kulup = sporKulup(s, t.lig);
    t.maas = sporMaas({ ...s, lig: t.lig });
    return t.ilk ? `${t.kulup} (${LIGLER[t.lig]}) sana ilk profesyonel sözleşmeni önerdi: aylık ${tl(t.maas * S.fiyat)}, üç yıl.${S.is ? " İşini bırakman gerekecek." : ""}` : `${t.kulup} (${LIGLER[t.lig]}) seni transfer etmek istiyor. Aylık ${tl(t.maas * S.fiyat)} maaş öneriyorlar.${t.lig === 4 ? " Yurt dışına taşınman gerekecek." : ""}`;
  }, s: [
    { a: "İmzala", f: () => { const t = S._spTeklif, s = spr(); S._spTeklif = null; t.kulup = t.kulup || sporKulup(s, t.lig); t.maas = t.maas || sporMaas({ ...s, lig: t.lig }); if (S.is && !S.is.yarim) isBirak(); s.lig = t.lig; s.kulup = t.kulup; s.soz = 3; s.maas = t.maas; s.enLig = Math.max(s.enLig, s.lig); st("mutluluk", 10); if (t.lig === 4) rozetVer("avrupa"); if (typeof takipciEkle === "function") takipciEkle(Math.round(800 * Math.pow(3, t.lig))); return { m: t.ilk ? `İlk profesyonel sözleşmeni imzaladın! ${t.kulup} formasıyla fotoğraf çektirirken ellerin titriyordu.` : `${t.kulup} ile imzaladın. Havalimanında taraftarlar seni meşalelerle karşıladı.`, t: "iyi" }; } },
    { a: "Reddet, burada kal", f: () => { const s = spr(); S._spTeklif = null; s.form = kis(s.form + 3); return `Teklifi reddettin. ${s.lig ? `${s.kulup} taraftarı "Sadakat!" pankartı astı.` : "Okulunu bitirmeyi seçtin."}`; } },
  ] },
  { id: "sp-sike", w: 0.9, k: (s) => sporPro() && S.spor.lig <= 3, b: "Şüpheli bir teklif", m: "Maçtan önceki gece otelde biri yanına yaklaştı: \"Yarın biraz yavaş oyna. Zarfta ne olduğuna sonra bakarsın.\"", s: [
    { a: "Zarfı al", f: () => { const n = fx(rnd(200, 800) * 1000); para(n); S.karma -= 8; if (sans(0.3)) { const s = spr(); s.men = 3; s.soz = 0; s.lig = Math.max(0, s.lig - 1); S.sabika++; return { m: `Şike soruşturmasında telefon kayıtların çıktı. ${tl(n)} aldın ama üç yıl men cezası yedin, adın gazetelerde.`, t: "kotu" }; } return `Ertesi gün kötü oynadın, takım kaybetti. Zarfta ${tl(n)} vardı. Aynaya bakamıyorsun.`; } },
    { a: "Reddet ve federasyona bildir", f: () => { S.karma += 5; st("mutluluk", 3); if (typeof takipciEkle === "function") takipciEkle(3000); return "Federasyona ifade verdin. Şike çetesi çökertildi; \"Dürüst futbolcu\" manşetlerine çıktın."; } },
    { a: "Reddet, sessiz kal", f: () => { S.karma += 1; return "\"Ben öyle işler yapmam\" dedin ve odana çıktın. Gece uyuyamadın."; } },
  ] },
  { id: "sp-doping", w: 0.8, k: (s) => sporAktif() && s.yas >= 17 && !S.spor.men, b: "Mucize takviye", m: "Takımın masörü sana küçük bir kutu uzattı: \"Herkes kullanıyor. Testte çıkmaz, kondisyonun uçar.\"", s: [
    { a: "Kullan", f: () => { const s = spr(); s.yet = kis(s.yet + 4); s.form = kis(s.form + 10); if (sans(0.35)) { s.men = 2; s.soz = 0; s.yet = kis(s.yet - 4); st("mutluluk", -12); return { m: "Doping testi pozitif çıktı. İki yıl men cezası aldın; sponsorlar tek tek çekildi.", t: "kotu" }; } st("saglik", -3); return "Gerçekten de bacakların hiç yorulmadı. Ama gece kalbin hızlı hızlı çarpıyor."; } },
    { a: "Reddet", f: () => { S.karma += 2; return "Kutuyu geri verdin. \"Ben kendi bacaklarımla koşarım.\""; } },
  ] },
  { id: "sp-taraftar", w: 1.2, k: () => sporPro() && S.spor.sezon.length && (S.spor.sezon.slice(-1)[0].perf || 60) < 50, f: () => { st("mutluluk", -6); return sec(["Kötü sezonun ardından bir grup taraftar antrenman tesisinin önünde seni protesto etti.", "Arabanın camına \"Formayı hak et!\" yazmışlar.", "Sosyal medyada hakaret mesajları yağıyor; telefonunu kapattın."]); } },
  { id: "sp-reklam", w: 1.2, k: () => sporPro() && S.spor.lig >= 3 && (S.spor.sezon.slice(-1)[0] || {}).perf >= 70, b: "Reklam teklifi", m: "Bir spor ayakkabısı markası seni reklam yüzü yapmak istiyor.", s: [
    { a: "Kabul et", f: () => { const n = fx(rnd(300, 1500) * 1000) * (S.spor.lig === 4 ? 2 : 1); para(n); if (typeof takipciEkle === "function") takipciEkle(15000); return { m: `Reklam filmi her maç arasında yayınlanıyor. ${tl(n)} kazandın.`, t: "iyi" }; } },
    { a: "Reddet, sahaya odaklan", f: () => { spr().form = kis(spr().form + 4); return "Teklifi geri çevirdin. Hoca bunu çok beğendi."; } },
  ] },
  { id: "sp-kaptan", w: 1, k: () => sporPro() && S.spor.sezon.filter((z) => z.kulup === S.spor.kulup).length >= 4 && !S.spor.kaptan, f: () => { S.spor.kaptan = S.spor.kulup; st("mutluluk", 6); return `${S.spor.kulup} kaptanlık bandını koluna taktı. Soyunma odasında konuşma yapma sırası artık sende.`; } },
  { id: "sp-yetenek-avcisi", w: 1.5, k: (s) => sporAktif() && S.spor.lig === 0 && s.yas >= 14 && s.yas <= 18 && S.spor.yet >= 40, f: () => { const s = spr(); s.form = kis(s.form + 6); s.yet = kis(s.yet + 2); return `Tribünde not alan bir adam vardı. Maçtan sonra hocana "Bu ${s.mevki.toLocaleLowerCase("tr")} kim?" diye sormuş.`; } },
  { id: "sp-veli", w: 1.2, k: (s) => sporAktif() && s.yas >= 10 && s.yas <= 15 && (canli("anne").length || canli("baba").length), b: "Okul mu, antrenman mı?", m: "Karnende zayıflar var. Ailen \"Bu top işi seni bir yere götürmez, derslerine çalış\" diyor.", s: [
    { a: "Antrenmanlara devam", f: () => { const s = spr(); s.ant += 0.5; if (S.okul && S.okul.notu != null) S.okul.notu = kis(S.okul.notu - 6); const p = canli("anne")[0] || canli("baba")[0]; yakin(p, -5); return "Ailenin sözünü dinlemedin; her akşam sahadaydın."; } },
    { a: "Dersleri öne al", f: () => { const s = spr(); s.form = kis(s.form - 6); if (S.okul && S.okul.notu != null) S.okul.notu = kis(S.okul.notu + 6); return "Antrenmanları haftada ikiye düşürdün. Notların toparlandı."; } },
  ] },
  { id: "sp-gurbet", w: 1.2, k: () => sporPro() && S.spor.lig === 4, f: () => { st("mutluluk", -3); return sec(["Soyunma odasında kimse Türkçe konuşmuyor. Maçtan sonra annenin dolmasını özledin.", "Yeni şehrin yağmuru bitmiyor. Akşamları memleketten maç izliyorsun.", "Takım arkadaşlarına çay demlemeyi öğrettin; artık molada herkes çay istiyor."]); } },
);
