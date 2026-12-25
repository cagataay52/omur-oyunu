/* ÖMÜR — ekler: kişilik özellikleri, hisse senedi borsası, yurt dışına göç, soy ağacı,
   deneme sınavı ve penaltı mini oyunları. yasam.js'ten sonra yüklenir; oyunu en sonda bu dosya başlatır. */

/* ================= Kişilik ================= */
const KISILIK = [
  { id: "hirsli", ad: "Hırslı", acik: "İşte daha kolay terfi eder", z: "tembel" },
  { id: "tembel", ad: "Tembel", acik: "Daha keyifli yaşar ama işte yavaştır", z: "hirsli" },
  { id: "sosyal", ad: "Sosyal", acik: "Kolay arkadaş edinir" },
  { id: "tutumlu", ad: "Tutumlu", acik: "Yaşam giderleri %12 düşüktür", z: "savurgan" },
  { id: "savurgan", ad: "Savurgan", acik: "Giderleri %12 yüksektir ama keyfini çıkarır", z: "tutumlu" },
  { id: "sportif", ad: "Sportif", acik: "Sağlığı her yıl biraz artar" },
  { id: "sansli", ad: "Şanslı", acik: "Zarlar ve kuponlar daha sık tutar" },
  { id: "comert", ad: "Cömert", acik: "Karması her yıl artar" },
  { id: "romantik", ad: "Romantik", acik: "Sevdikleriyle bağı hep sıcak kalır" },
];
const kisilikVar = (id) => !!(S && S.kisilik && S.kisilik.includes(id));
const kisilikAd = (id) => (KISILIK.find((k) => k.id === id) || { ad: id }).ad;
function kisilikSec() {
  const a = sec(KISILIK);
  const b = sec(KISILIK.filter((k) => k.id !== a.id && k.id !== a.z && k.z !== a.id));
  return [a.id, b.id];
}
function eklerKur(s) {
  if (!s.kisilik) {
    s.kisilik = kisilikSec();
    if (s === S && s.log) kayit(`Mizacın: ${s.kisilik.map((k) => kisilikAd(k).toLocaleLowerCase("tr")).join(" ve ")}.`, "sistem");
  }
  s.atalar = s.atalar || [];
  s.tarihce = s.tarihce || [];
  if (!s.borsa) s.borsa = { f: Object.fromEntries(HISSELER.map((h) => [h.id, h.f])), d: {}, a: {}, m: {} };
  if (s.gurbet === undefined) s.gurbet = null;
  s.tel = s.tel || { m: [], nid: 0, alacak: [] };
  if (s.log) for (const l of s.log) if (l.m && typeof l.m === "object") { l.t = l.m.t || l.t; l.m = l.m.m || ""; }
  s.tel.alacak = s.tel.alacak || [];
  if (!s.beden && typeof bedenUret === "function") s.beden = bedenUret(s);
  if (!s.ruh && typeof ruhUret === "function") s.ruh = ruhUret();
  KUR_KANCA.forEach((fn) => fn(s));
  return s;
}
function kisilikYili() {
  if (kisilikVar("sportif")) st("saglik", 1);
  if (kisilikVar("comert")) S.karma += 1;
  if (kisilikVar("tembel")) { st("mutluluk", 1); if (S.is) S.is.perf = kis(S.is.perf - 3); }
  if (kisilikVar("savurgan")) st("mutluluk", 1);
  if (kisilikVar("romantik")) [...canli("es"), ...canli("sevgili")].forEach((p) => yakin(p, 3));
}

/* ================= Borsa ================= */
const HISSELER = [
  { id: "BGTEK", ad: "Boğaziçi Teknoloji", sektor: "Teknoloji", f: 120, drift: 0.09, vol: 0.32, iyi: "yeni yapay zekâ çipini tanıttı", kotu: "veri sızıntısı skandalıyla sarsıldı" },
  { id: "EGEGD", ad: "Ege Gıda", sektor: "Gıda", f: 45, drift: 0.05, vol: 0.1, iyi: "zeytinyağı ihracatında rekor kırdı", kotu: "ürün geri çağırma kararı aldı" },
  { id: "KRDEN", ad: "Karadeniz Enerji", sektor: "Enerji", f: 80, drift: 0.06, vol: 0.2, iyi: "dev bir rüzgâr santrali ihalesi kazandı", kotu: "santral arızasıyla üretimi durdurdu" },
  { id: "TROTO", ad: "Toros Otomotiv", sektor: "Otomotiv", f: 210, drift: 0.05, vol: 0.18, iyi: "elektrikli modeliyle Avrupa'da satış rekoru kırdı", kotu: "fren sorunu yüzünden binlerce aracı geri çağırdı" },
  { id: "MRBNK", ad: "Marmara Bankası", sektor: "Banka", f: 30, drift: 0.05, vol: 0.16, iyi: "yılın en kârlı bankası oldu", kotu: "batık krediler yüzünden zarar açıkladı" },
  { id: "KPDTR", ad: "Kapadokya Turizm", sektor: "Turizm", f: 60, drift: 0.05, vol: 0.26, iyi: "turist rekoruyla kâr patlaması yaşadı", kotu: "sezonu iptallerle kapattı" },
  { id: "YLDZK", ad: "Yıldız Kripto Madencilik", sektor: "Kripto", f: 15, drift: 0.03, vol: 0.65, iyi: "kripto çılgınlığıyla tavan üstüne tavan yaptı", kotu: "kripto çöküşünde değerinin çoğunu kaybetti" },
];
const hisseFiyat = (id) => S.borsa.f[id] * S.fiyat;
const borsaDeger = () => (S.borsa ? HISSELER.reduce((t, h) => t + (S.borsa.a[h.id] || 0) * hisseFiyat(h.id), 0) : 0);
function borsaYili() {
  const b = S.borsa;
  for (const h of HISSELER) {
    let r = h.drift + ((rnd(-100, 100) + rnd(-100, 100)) / 200) * h.vol * 1.6;
    let haber = null;
    if (sans(0.05)) { r = rnd(40, 120) / 100; haber = h.iyi; }
    else if (sans(0.05)) { r = -rnd(30, 70) / 100; haber = h.kotu; }
    const once = b.f[h.id];
    b.f[h.id] = Math.max(0.5, Math.round(once * (1 + r) * 100) / 100);
    b.d[h.id] = b.f[h.id] / once - 1;
    if (haber && b.a[h.id]) kayit(`${h.ad} ${haber}; hissen %${Math.abs(Math.round(b.d[h.id] * 100))} ${b.d[h.id] > 0 ? "yükseldi" : "düştü"}.`, b.d[h.id] > 0 ? "iyi" : "kotu");
  }
  if (borsaDeger() / S.fiyat >= 1e7) rozetVer("borsa");
}
function hisseAl(id, tutar) {
  const fy = hisseFiyat(id), adet = Math.floor(Math.min(tutar, S.para) / fy);
  if (adet < 1) return "Bu tutar bir hisse almaya bile yetmiyor.";
  const n = Math.round(adet * fy);
  para(-n);
  S.borsa.a[id] = (S.borsa.a[id] || 0) + adet;
  S.borsa.m[id] = (S.borsa.m[id] || 0) + n;
  return `${HISSELER.find((h) => h.id === id).ad} hissesinden ${NF.format(adet)} adet aldın (${tl(n)}).`;
}
function hisseSat(id, oran) {
  const adet = Math.floor((S.borsa.a[id] || 0) * oran);
  if (adet < 1) return "Satacak hissen yok.";
  const n = Math.round(adet * hisseFiyat(id));
  const maliyet = (S.borsa.m[id] || 0) * (adet / S.borsa.a[id]);
  para(n);
  S.borsa.a[id] -= adet; S.borsa.m[id] -= maliyet;
  if (!S.borsa.a[id]) { delete S.borsa.a[id]; delete S.borsa.m[id]; }
  const kar = n - maliyet;
  return { m: `${NF.format(adet)} adet ${HISSELER.find((h) => h.id === id).ad} hissesi sattın: ${tl(n)}. ${kar >= 0 ? `Kârın ${tl(kar)}.` : `Zararın ${tl(-kar)}.`}`, t: kar >= 0 ? "iyi" : "kotu" };
}
function hisseKarsila() {
  for (const h of HISSELER) {
    if (S.para >= 0) return;
    if (!S.borsa.a[h.id]) continue;
    const r = hisseSat(h.id, 1);
    kayit(`Açığını kapatmak için ${h.ad} hisselerini sattın. ${r.m.split(". ").slice(1).join(". ")}`, "para");
  }
}
const yuzde = (d) => (d == null ? "—" : `${d >= 0 ? "+" : "−"}%${Math.abs(Math.round(d * 100))}`);
function borsaSayfasi() {
  if (S.yas < 18) return { b: "Borsa", h: '<p class="not">Yatırım hesabı açmak için 18 yaşını beklemelisin.</p>' };
  const deger = borsaDeger(), maliyet = HISSELER.reduce((t, h) => t + (S.borsa.a[h.id] ? S.borsa.m[h.id] : 0), 0);
  let h = `<div class="ozet iki"><div><span class="etiket">Portföy</span><b>${tl(deger)}</b></div><div><span class="etiket">Kâr / zarar</span><b class="${deger - maliyet < 0 ? "eksi" : ""}">${tl(deger - maliyet)}</b></div><span class="tam">Şirketler kurgudur. Fiyatlar her yıl değişir; bazen büyük haberler gelir.</span></div>`;
  h += bolum("Hisseler", HISSELER.map((x) => {
    const a = S.borsa.a[x.id] || 0, d = S.borsa.d[x.id];
    return satir({ a: `${x.ad}`, d: `${x.id} · ${x.sektor} · geçen yıl ${yuzde(d)}${a ? ` · elinde ${NF.format(a)} adet` : ""}`, r: tl(hisseFiyat(x.id)), cls: d > 0 ? "yukselen" : d < 0 ? "dusen" : "", f: () => sayfaAc(() => hisseSayfasi(x)) });
  }).join(""));
  return { b: "Borsa", h };
}
function hisseSayfasi(x) {
  const a = S.borsa.a[x.id] || 0, fy = hisseFiyat(x.id);
  const deger = a * fy, kar = deger - (S.borsa.m[x.id] || 0);
  let h = `<div class="ozet iki"><div><span class="etiket">Hisse fiyatı</span><b>${tl(fy)}</b></div><div><span class="etiket">Geçen yıl</span><b>${yuzde(S.borsa.d[x.id])}</b></div>
    <span class="tam">${a ? `Elinde ${NF.format(a)} adet · değeri ${tl(deger)} · ${kar >= 0 ? "kâr" : "zarar"} ${tl(Math.abs(kar))}` : "Bu şirketten hissen yok."} Oynaklık: ${x.vol > 0.5 ? "çok yüksek" : x.vol > 0.25 ? "yüksek" : x.vol > 0.15 ? "orta" : "düşük"}.</span></div>`;
  const al = (n, ad) => satir({ a: ad, r: tl(n), kapali: S.para < Math.max(n, fy) ? "Nakdin yetmiyor" : n < fy ? "Bir hisseye yetmez" : null, f: () => yap(() => hisseAl(x.id, n)) });
  h += bolum("Al", [al(fx(10000), "Biraz al"), al(fx(100000), "Orta miktar al"), al(fx(1000000), "Çok al"), S.para > fx(20000) ? al(Math.round(S.para / 2), "Nakdin yarısıyla al") : ""].join(""));
  if (a) h += bolum("Sat", [satir({ a: "Yarısını sat", r: tl(Math.floor(a / 2) * fy), f: () => yap(() => hisseSat(x.id, 0.5)) }), satir({ a: "Hepsini sat", r: tl(deger), f: () => yap(() => hisseSat(x.id, 1)) })].join(""));
  return { b: x.ad, h, giysi: "Hisse", hisse: x };
}

/* ================= Yurt dışına göç ================= */
const GURBET = [
  { ad: "Berlin", ulke: "Almanya", gelirX: 2.4, giderX: 2.2, k: 3.6, e: 4 },
  { ad: "Amsterdam", ulke: "Hollanda", gelirX: 2.6, giderX: 2.4, k: 4.4, e: 5 },
  { ad: "Londra", ulke: "Birleşik Krallık", gelirX: 2.8, giderX: 2.8, k: 5.5, e: 7.5 },
  { ad: "Toronto", ulke: "Kanada", gelirX: 2.5, giderX: 2.3, k: 4, e: 5 },
  { ad: "New York", ulke: "ABD", gelirX: 3.4, giderX: 3.2, k: 6.5, e: 9 },
  { ad: "Dubai", ulke: "Birleşik Arap Emirlikleri", gelirX: 2.8, giderX: 2.5, k: 4.2, e: 5 },
  { ad: "Bakü", ulke: "Azerbaycan", gelirX: 1.2, giderX: 1.1, k: 1.2, e: 1.3 },
];
const yerAd = () => (S.gurbet ? `${S.sehir}, ${S.gurbet.ulke}` : S.sehir);
function gocEngel() {
  if (S.yas < 18) return "18 yaşını doldurmalısın";
  if (S.hapis) return "Cezaevindesin";
  if (S.okul && ["lise", "uni", "yl", "dr"].includes(S.okul.tur)) return "Önce okulunu bitirmelisin";
  if (!S.bayrak.dil && S.egitim < 5) return "Yabancı dil ya da üniversite diploması gerekir";
  if (S.askerlik === "yok" && S.cins === "E" && S.yas < 38) return "Önce askerlik meselesini çözmelisin";
  return null;
}
function gocEt(g, isIle) {
  if (S.is && !isIle) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); }
  S.eskiSehir = S.gurbet ? S.eskiSehir : S.sehir;
  S.gurbet = { ad: g.ad, ulke: g.ulke, gelirX: g.gelirX, giderX: g.giderX, yil: S.dogum + S.yas };
  S.sehir = g.ad; S.evde = false;
  S.bayrak.gurbet = 1;
  rozetVer("gurbetci");
  st("mutluluk", 4);
}
function gurbetBitir() {
  if (!S.gurbet) return;
  if (S.is) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); }
  kayit(`${S.gurbet.ulke} macerası bitti; Türkiye'ye döndün.`, "olay");
  S.gurbet = null;
}
function gocSayfasi() {
  const engel = gocEngel();
  let h = `<p class="not">Yurt dışında maaşlar yüksek ama yaşam da pahalı. Gurbette her yıl biraz memleket özlemi çekersin. Devlet memurluğu ve siyaset Türkiye'de kalır.</p>`;
  if (engel) h += `<p class="not"><b>${esc(engel)}.</b></p>`;
  h += bolum("Nereye?", GURBET.map((g) => { const n = fx(150000 * g.giderX); return satir({ a: `${g.ad}, ${g.ulke}`, d: `Maaşlar ×${NF1.format(g.gelirX)} · yaşam ×${NF1.format(g.giderX)} · taşınma ${tl(n)}`, kapali: engel || (S.para < n ? "Taşınma masrafına paran yetmiyor" : null), f: () => sor({ b: `${ek(g.ad, "e")} taşın`, m: `${S.is ? `${S.is.unvan} işinden ayrılman gerekecek. ` : ""}${ek(g.ulke, "e")} taşınmak istediğine emin misin?`, s: [{ a: "Bavulları topla", ana: true, f: () => { if (gocEngel() || S.para < n) return "Şu an taşınamazsın."; para(-n); gocEt(g); const es = canli("es")[0]; return { m: `${g.ad} için tek yön bilet aldın. ${es ? `${es.ad} de seninle geldi. ` : ""}Havalimanında annen ağladı; sen de ağladın.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) }); }).join(""));
  return { b: "Yurt dışına göç", h };
}

/* ================= Soy ağacı ================= */
function agacKisi(av, ad, alt, cls = "") { return `<div class="agac-kisi ${cls}"><span class="mini">${av}</span><div><b>${esc(ad)}</b><small>${esc(alt)}</small></div></div>`; }
function soyAgaci() {
  const kat = (b, ic) => (ic ? `<div class="agac-kat"><h3>${esc(b)}</h3><div class="agac-sira">${ic}</div></div>` : "");
  const p2 = (p, rol) => agacKisi(kisiAvatar(p), `${p.ad} ${p.soyad}`, `${rol} · ${p.canli ? `${p.yas} yaşında` : "vefat etti"}`, p.canli ? "" : "olu");
  let h = '<p class="not">Kuşaklar yukarıdan aşağıya. Çocuğunla devam ettikçe atalar listesi uzar.</p><div class="agac">';
  const ebeveyn = new Set([...aile("anne"), ...aile("baba")].map((p) => `${p.ad} ${p.soyad}`));
  h += kat("Atalar", S.atalar.filter((a) => !ebeveyn.has(`${a.ad} ${a.soyad}`)).map((a) => agacKisi(avatar(a.gor, a.yas, a.cins, { olu: true, bg: "#cbc6bb" }), `${a.ad} ${a.soyad}`, `${a.dogum}–${a.olum} · ${a.meslek} · ${a.nesil}. kuşak`, "olu")).join(""));
  h += kat("Anne ve baba", [...aile("anne"), ...aile("baba")].map((p) => p2(p, p.tip === "anne" ? "Annen" : "Baban")).join(""));
  const es = canli("es")[0];
  h += kat("Sen" + (es ? " ve eşin" : "") + (aile("kardes").length ? ", kardeşlerin" : ""), agacKisi(avatar(S.gor, S.yas, S.cins, {}), `${S.ad} ${S.soyad}`, `Sen · ${S.yas} yaşında · ${S.nesil}. kuşak`, "sen") + (es ? p2(es, "Eşin") : "") + aile("kardes").map((p) => p2(p, p.cins === "K" ? "Kız kardeşin" : "Erkek kardeşin")).join(""));
  h += kat("Çocukların", aile("cocuk").map((p) => p2(p, p.cins === "K" ? "Kızın" : "Oğlun")).join(""));
  if (S.torun) h += kat("Torunların", `<div class="agac-kisi"><span class="mini torun">${S.torun}</span><div><b>${S.torun} torun</b><small>Soyun devam ediyor</small></div></div>`);
  h += "</div>";
  return { b: "Soy ağacı", h };
}

/* ================= Deneme sınavı (mini oyun) ================= */
const BILGI = [
  ["Türkiye'nin başkenti neresidir?", "Ankara", ["İstanbul", "İzmir", "Bursa"]],
  ["Suyun kimyasal formülü nedir?", "H₂O", ["CO₂", "O₂", "NaCl"]],
  ["İstanbul hangi yıl fethedildi?", "1453", ["1071", "1299", "1923"]],
  ["Cumhuriyet hangi yıl ilan edildi?", "1923", ["1919", "1920", "1938"]],
  ["Dünyanın en büyük okyanusu hangisidir?", "Büyük Okyanus", ["Atlas Okyanusu", "Hint Okyanusu", "Arktik Okyanusu"]],
  ["Bir üçgenin iç açıları toplamı kaç derecedir?", "180", ["90", "270", "360"]],
  ["Fotosentez çoğunlukla bitkinin hangi kısmında olur?", "Yaprak", ["Kök", "Gövde", "Tohum"]],
  ["Türkiye'nin en yüksek dağı hangisidir?", "Ağrı Dağı", ["Erciyes", "Uludağ", "Kaçkar"]],
  ["İstiklal Marşı'nın şairi kimdir?", "Mehmet Akif Ersoy", ["Namık Kemal", "Yahya Kemal", "Ziya Gökalp"]],
  ["Hangisi bir asal sayıdır?", "17", ["21", "27", "33"]],
  ["Güneş sistemindeki en büyük gezegen hangisidir?", "Jüpiter", ["Satürn", "Mars", "Neptün"]],
  ["Van Gölü hangi bölgededir?", "Doğu Anadolu", ["İç Anadolu", "Ege", "Marmara"]],
  ["Bir yılda kaç mevsim vardır?", "4", ["3", "5", "6"]],
  ["Dünya'ya en yakın yıldız hangisidir?", "Güneş", ["Kutup Yıldızı", "Sirius", "Vega"]],
  ["Hangi organ kanı vücuda pompalar?", "Kalp", ["Akciğer", "Karaciğer", "Böbrek"]],
  ["Türkiye kaç coğrafi bölgeye ayrılır?", "7", ["5", "6", "8"]],
];
function soruUret() {
  const y = S.yas;
  if (y >= 10 && sans(0.45)) { const [s, d, y2] = sec(BILGI); return { s, d, sec: [d, ...y2] }; }
  let s, d;
  if (y < 10) { const a = rnd(2, 19), b = rnd(2, 19); if (sans(0.5)) { s = `${a} + ${b} = ?`; d = a + b; } else { const [x, z] = a > b ? [a, b] : [b, a]; s = `${x} − ${z} = ?`; d = x - z; } }
  else if (y < 14) { const t = rnd(0, 2); if (t === 0) { const a = rnd(3, 12), b = rnd(3, 12); s = `${a} × ${b} = ?`; d = a * b; } else if (t === 1) { const a = rnd(12, 99), b = rnd(12, 99); s = `${a} + ${b} = ?`; d = a + b; } else { const b = rnd(2, 9), d0 = rnd(3, 12); s = `${b * d0} ÷ ${b} = ?`; d = d0; } }
  else { const t = rnd(0, 2); if (t === 0) { const a = sec([10, 15, 20, 25, 40]), b = sec([80, 120, 200, 300, 400]); s = `${b} sayısının %${yuzdeEk(a)} kaçtır?`; d = (a * b) / 100; } else if (t === 1) { const a = rnd(11, 19); s = `${a}² = ?`; d = a * a; } else { const a = rnd(12, 25), b = rnd(3, 9); s = `${a} × ${b} = ?`; d = a * b; } }
  const yanlis = new Set();
  while (yanlis.size < 3) { const v = d + sec([-10, -3, -2, -1, 1, 2, 3, 10, 5, -5]) * (d > 50 ? rnd(1, 2) : 1); if (v !== d && v >= 0) yanlis.add(v); }
  return { s, d: String(d), sec: [String(d), ...[...yanlis].map(String)] };
}
function denemeBasla() {
  if (S.bu.deneme) return;
  S.bu.deneme = 1;
  denemeSoru({ i: 0, dogru: 0, onceki: "" });
}
function denemeSoru(t) {
  if (t.i >= 5) return yap(() => denemeBitti(t));
  const q = soruUret();
  const secenek = q.sec.slice().sort(() => Math.random() - 0.5);
  dlgEkle({ b: `Deneme sınavı · ${t.i + 1}/5`, m: (t.onceki ? t.onceki + " " : "") + q.s, s: secenek.map((x) => ({ a: x, direkt: true, f: () => {
    const ok = x === q.d;
    if (ok) t.dogru++;
    ses(ok ? "tik" : "kotu");
    denemeSoru({ ...t, i: t.i + 1, onceki: ok ? "Doğru!" : `Yanlış; doğrusu ${q.d}.` });
  } })) });
}
function denemeBitti(t) {
  const o = S.okul;
  if (o && o.notu != null) o.notu = kis(o.notu + t.dogru * 2 - 2);
  if (o && t.dogru >= 3) o._ders = (o._ders || 0) + 1;
  st("zeka", t.dogru >= 4 ? 2 : t.dogru >= 2 ? 1 : 0);
  st("mutluluk", t.dogru >= 4 ? 3 : t.dogru <= 1 ? -2 : 0);
  if (t.dogru === 5) rozetVer("inek");
  return { m: `Deneme sınavında 5 sorudan ${t.dogru} tanesini bildin. ${t.dogru === 5 ? "Kusursuz! Öğretmenin kâğıdını sınıfa gösterdi." : t.dogru >= 3 ? "Fena değil; notların yükseliyor." : "Biraz daha çalışman lazım."}`, t: t.dogru >= 3 ? "iyi" : "olay" };
}

/* ================= Penaltı (mini oyun) ================= */
const YON = ["Sol", "Orta", "Sağ"];
function penaltiBasla() {
  if (S.bu.penalti) return yap(() => "Bu yıl yeterince penaltı attın; bacakların yoruldu.");
  S.bu.penalti = 1;
  penaltiAdim({ tur: 0, ben: 0, o: 0, golum: 0, asama: "sut", mesaj: "Topu beyaz noktaya koydun. Nereye vuracaksın?" });
}
function penaltiAdim(t) {
  const h = `<div class="penalti"><span>Sen</span><b>${t.ben} – ${t.o}</b><span>Rakip</span><small>${t.tur + 1}. atış</small></div>`;
  if (t.tur >= 5) return dlgEkle({ b: t.ben > t.o ? "Kazandın!" : t.ben < t.o ? "Kaybettin" : "Berabere", m: t.mesaj, h, s: [{ a: "Bitir", ana: true, direkt: true, f: () => yap(() => penaltiBitti(t)) }] });
  const futbol = (S.hobi && S.hobi.futbol) || 0;
  if (t.asama === "sut") {
    dlgEkle({ b: "Penaltı · şut", m: t.mesaj, h, s: YON.map((y, i) => ({ a: y, direkt: true, f: () => {
      const kaleci = rnd(0, 2);
      let m;
      if (sans(0.12 - futbol / 1000)) m = sec(["Top direğe çarptı!", "Top üstten auta gitti."]);
      else if (kaleci === i && !sans(futbol / 300 + (S.bayrak.yetenek ? 0.15 : 0))) m = `Kaleci ${YON[kaleci].toLocaleLowerCase("tr")} tarafa uzandı ve kurtardı!`;
      else { t.ben++; t.golum++; m = `Gol! Kaleci ${YON[kaleci].toLocaleLowerCase("tr")} tarafa atladı, top ağlarda.`; }
      ses(m.startsWith("Gol") ? "iyi" : "kotu");
      penaltiAdim({ ...t, asama: "kale", mesaj: `${m} Şimdi kaleye geçiyorsun. Nereye atlayacaksın?` });
    } })) });
  } else {
    dlgEkle({ b: "Penaltı · kaleci", m: t.mesaj, h, s: YON.map((y, i) => ({ a: y, direkt: true, f: () => {
      const sut = rnd(0, 2);
      let m;
      if (sans(0.1)) m = "Rakip topu auta yolladı!";
      else if (sut === i && sans(0.75)) m = `Doğru köşe! ${YON[sut]} köşede topu çeldin.`;
      else { t.o++; m = sut === i ? "Doğru köşeye atladın ama top elinden sıyrıldı." : `Rakip ${YON[sut].toLocaleLowerCase("tr")} köşeye vurdu; gol.`; }
      penaltiAdim({ ...t, tur: t.tur + 1, asama: "sut", mesaj: m });
    } })) });
  }
}
function penaltiBitti(t) {
  if (S.hobi) S.hobi.futbol = Math.min(100, (S.hobi.futbol || 0) + 2);
  st("saglik", 1);
  if (t.golum === 5) rozetVer("altinayak");
  if (t.ben > t.o) { st("mutluluk", 5); return { m: `Penaltı atışlarını ${t.ben}-${t.o} kazandın! Arkadaşların seni omuzlarında taşıdı.`, t: "iyi" }; }
  if (t.ben < t.o) { st("mutluluk", -2); return `Penaltılarda ${t.ben}-${t.o} kaybettin. "Zemin kayıyordu" dedin.`; }
  st("mutluluk", 1);
  return `Penaltılar ${t.ben}-${t.o} berabere bitti; rövanşa sözleştiniz.`;
}

/* ================= Yıllık akış ================= */
function eklerYili() {
  kisilikYili();
  borsaYili();
  if (S.gurbet && !S.hapis) {
    const aile = canli("es").length + canli("cocuk").length;
    st("mutluluk", aile ? -1 : -2);
    if (S.dogum + S.yas - S.gurbet.yil >= 3) S.bayrak.dil = 1;
  }
}

/* ================= Olaylar ================= */
OLAYLAR.push(
  { id: "gurbet-bayram", w: 3, k: (s) => s.gurbet && (canli("anne").length || canli("baba").length), b: "Bayram özlemi", m: () => "Bayram geldi; memlekette herkes bir arada, sen uzaktasın.", s: [
    { a: () => `Uçakla eve git (${tl(fx(45000))})`, f: () => { para(-fx(45000)); st("mutluluk", 9); [...canli("anne"), ...canli("baba")].forEach((p) => yakin(p, 8)); return "Bayram sabahı kapıyı çaldığında annen şaşkınlıktan ağladı. Bavulun dönüşte baklavayla doldu."; } },
    { a: "Görüntülü ara", f: () => { st("mutluluk", 2); return "Görüntülü aradın; bütün aile ekrana sığmaya çalıştı."; } },
  ] },
  { id: "gurbet-dil", w: 2.5, k: (s) => s.gurbet && s.dogum + s.yas - s.gurbet.yil < 3, f: () => { st("mutluluk", 1); return sec(["Fırında ekmek isterken yanlış kelimeyi kullandın; fırıncı sana bir kek verdi.", "Toplantıda bir deyimi kelimesi kelimesine çevirdin; herkes gülümsedi.", "Komşuna \"Afiyet olsun\"un karşılığını anlatmaya çalıştın; olmadı."]); } },
  { id: "gurbet-vatandaslik", w: 2, k: (s) => s.gurbet && s.dogum + s.yas - s.gurbet.yil >= 5 && !s.bayrak.vatandas, b: "Vatandaşlık", m: () => `${S.gurbet.ulke} vatandaşlığına başvurma hakkı kazandın.`, s: [
    { a: "Başvur", f: () => { S.bayrak.vatandas = 1; st("mutluluk", 5); return { m: `Törende ${S.gurbet.ulke} vatandaşı oldun. Çifte pasaportun artık cüzdanında.`, t: "iyi" }; } },
    { a: "Gerek yok", f: () => "Oturum iznin sana yetiyor." },
  ] },
  { id: "gurbet-teklif", w: 1.2, k: (s) => !s.gurbet && s.is && !s.is.yarim && s.egitim >= 5 && s.yas >= 24 && s.yas <= 48 && !s.hapis && !meslekBul(s.is.id).kpss, b: "Yurt dışından iş teklifi", m: () => { S.bu.teklif = sec(GURBET.filter((g) => g.gelirX > 2)); return `${ek(S.bu.teklif.ad, "de")}ki bir şirket seni aynı pozisyon için istiyor; maaş ${NF1.format(S.bu.teklif.gelirX)} katı.`; }, s: [
    { a: "Kabul et ve taşın", f: () => { const g = S.bu.teklif || GURBET[0]; gocEt(g, true); S.is.maas *= g.gelirX; S.is.kurum = sec(["Global Tech", "Nordic Group", "Atlas Corp", "Bright Labs"]); return { m: `${ek(g.ad, "e")} taşındın. İlk ay kiralık bir odada valizinden yaşadın.`, t: "iyi" }; } },
    { a: "Memleket güzel", f: () => "Teklifi geri çevirdin; akşam çayını balkonda içmeye devam ettin." },
  ] },
  { id: "borsa-gundem", w: 1.5, k: (s) => s.borsa && Object.keys(s.borsa.a).length > 0, f: () => sec(["Sabah kahvende hisse grafiklerine bakmadan duramıyorsun.", "Bir arkadaşın 'Borsada kaç para kaybettin?' diye sordu; konuyu değiştirdin.", "Telefonundaki borsa uygulaması ekran süresinde birinci sıraya yerleşti."]) },
  { id: "sansli-para", w: 1.5, k: (s) => kisilikVar("sansli"), f: () => { const n = fx(rnd(2, 20) * 100); para(n); return `Kaldırımda ${tl(n)} buldun. Şansın yine yaver gitti.`; } },
  { id: "romantik-surpriz", w: 1.5, k: (s) => kisilikVar("romantik") && (canli("es").length || canli("sevgili").length), f: () => { const p = canli("es")[0] || canli("sevgili")[0]; yakin(p, 6); st("mutluluk", 3); return `${ek(p.ad, "e")} sürpriz bir akşam yemeği hazırladın; mumlar, çiçekler, şarkılar.`; } },
  { id: "sosyal-davet", w: 1.5, k: (s) => kisilikVar("sosyal") && s.yas >= 12, f: () => { const p = arkadasEkle(); st("mutluluk", 3); return `Bir doğum günü partisinde herkesle kaynaştın; ${p.ad} ile arkadaş oldun.`; } },
  { id: "ata-fotograf", w: 1.5, k: (s) => s.atalar && s.atalar.length && s.yas >= 20, f: () => { const a = sec(S.atalar); st("mutluluk", 2); return `Eski bir kutuda ${a.ad} ${ek(a.soyad, "in")} gençliğinden kalma fotoğraflarını buldun.`; } },
);

/* ================= Başlat (bütün betikler yüklendikten sonra) ================= */
window.claude?.hot?.ready ? window.claude.hot.ready(basla) : basla(window.claude?.hot?.data ?? {});
