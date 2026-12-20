/* ÖMÜR — ek sistemler: banka (mevduat, kredi, borsa fonu), yetenek ve hobiler, hayat hedefleri, ses.
   oyun.js'ten sonra yüklenir; oyun.js bu dosyadaki işlevleri çağırır. */

/* ================= Ses ================= */
let SES_AC = null;
const sesAcik = () => yukle("omur_ses", true);
function ses(t) {
  if (!sesAcik()) return;
  try {
    SES_AC = SES_AC || new (window.AudioContext || window.webkitAudioContext)();
    if (SES_AC.state === "suspended") SES_AC.resume();
    const notalar = { tik: [660], yas: [523, 659], iyi: [523, 659, 784], kotu: [392, 311], rozet: [659, 784, 988, 1319], olum: [392, 330, 262] }[t] || [600];
    notalar.forEach((f, i) => {
      const o = SES_AC.createOscillator(), g = SES_AC.createGain();
      o.type = "triangle"; o.frequency.value = f;
      o.connect(g); g.connect(SES_AC.destination);
      const t0 = SES_AC.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.1, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (t === "olum" ? 0.5 : 0.22));
      o.start(t0); o.stop(t0 + 0.55);
    });
  } catch (e) {}
}

/* ================= Yeni alanlar ve eski kayıtların uyarlanması ================= */
function ozellikKur(s, cocukluk) {
  s.mevduat = s.mevduat || 0;
  s.fon = s.fon || 0;
  s.krediler = s.krediler || [];
  s.hobi = s.hobi || {};
  if (s.yetenek === undefined) s.yetenek = sans(0.65) ? { id: sec(YETENEKLER).id, guc: rnd(1, 3), bilinen: false } : null;
  if (!s.hedefler) s.hedefler = hedefSec(cocukluk);
  yasamKur(s);
  return s;
}

/* ================= Banka ================= */
/* Krediler sabit faizli, eşit taksitlidir. */
const KREDI_REEL = { konut: 0.09, ihtiyac: 0.18 };
const annuite = (A, r, n) => (r > 0 ? (A * r) / (1 - Math.pow(1 + r, -n)) : A / n);
const krediKalan = (k) => (k.r > 0 ? (k.taksit * (1 - Math.pow(1 + k.r, -k.n))) / k.r : k.taksit * k.n) * S.fiyat;
const krediBorcu = () => (S.krediler || []).reduce((t, k) => t + krediKalan(k), 0);
const krediTaksit = () => (S.krediler || []).reduce((t, k) => t + k.taksit, 0) * S.fiyat;
const taksitHesap = (tur, tutar, yil) => annuite(tutar, KREDI_REEL[tur], yil);
function yillikGelir() {
  let g = 0;
  if (S.is) g += S.is.maas * 12 * S.fiyat;
  if (S.emekli) g += S.emekli.maas * 12 * S.fiyat;
  const es = canli("es")[0];
  if (es && es.maas) g += es.maas * 12 * S.fiyat;
  return g;
}
const mevduatFaizi = () => 0.04;
const krediFaizi = (tur = "konut") => KREDI_REEL[tur];
function krediAc(tur, ad, tutar, yil) {
  const r = KREDI_REEL[tur];
  const taksit = annuite(tutar / S.fiyat, r, yil);
  S.krediler.push({ tur, ad, taksit, n: yil, r, ilk: tutar / S.fiyat });
  return taksit * S.fiyat;
}
function krediUygun(taksit) {
  const g = yillikGelir();
  if (S.yas < 18) return "18 yaşını doldurmalısın";
  if (!g) return "Düzenli bir gelirin olmalı";
  if (S.para < 0) return "Borcun varken kredi çıkmaz";
  if (krediTaksit() + taksit > g * 0.5) return "Gelirin bu taksidi kaldırmaz";
  return null;
}
/* her yıl: taksitler, mevduat faizi, fon getirisi. Gelir ve gideri ekonomiYili'ne bildirir */
function bankaYili() {
  let gelir = 0, gider = 0;
  for (const k of S.krediler) {
    gider += k.taksit * S.fiyat;
    k.n--;
    if (k.n <= 0) { kayit(`${k.ad} borcunun son taksidini ödedin. Artık borcun yok!`, "iyi"); if (k.tur === "konut") rozetVer("borcsuz"); }
  }
  S.krediler = S.krediler.filter((k) => k.n > 0);
  if (S.mevduat > 0) {
    const f = Math.round(S.mevduat * (0.04 + rnd(-1, 1) / 100));
    S.mevduat += f;
    if (f > 0) kayit(`Mevduatın ${tl(f)} faiz getirdi.`, "para");
  }
  if (S.fon > 0) {
    const r = Math.max(-0.5, rnd(-24, 36) / 100);
    const once = S.fon;
    S.fon = Math.round(S.fon * (1 + r));
    if (Math.abs(r) > 0.25) kayit(`Borsa fonun ${r > 0 ? "uçtu" : "çakıldı"}: ${tl(once)} → ${tl(S.fon)}.`, r > 0 ? "iyi" : "kotu");
  }
  return { gelir, gider };
}
/* nakit eksiye düşerse önce mevduattan, sonra fondan karşılanır */
function bankadanKarsila() {
  if (S.para >= 0) return;
  for (const k of ["mevduat", "fon"]) {
    if (S.para >= 0 || S[k] <= 0) continue;
    const n = Math.min(S[k], -S.para);
    S[k] -= n; para(n);
    kayit(`Açığını kapatmak için ${k === "mevduat" ? "mevduatından" : "borsa fonundan"} ${tl(n)} çektin.`, "para");
  }
  hisseKarsila();
}
function bankaSayfasi() {
  const nakit = Math.max(0, S.para);
  const yatir = (oran, ad) => satir({ a: ad, r: tl(Math.round(nakit * oran)), kapali: nakit <= 0 ? "Nakdin yok" : null, f: () => yap(() => { const n = Math.round(nakit * oran); para(-n); S.mevduat += n; ses("tik"); return `${tl(n)} vadeli hesaba yatırdın.`; }) });
  const cek = (oran, ad) => satir({ a: ad, r: tl(Math.round(S.mevduat * oran)), f: () => yap(() => { const n = Math.round(S.mevduat * oran); S.mevduat -= n; para(n); return `Vadeli hesaptan ${tl(n)} çektin.`; }) });
  const fonAl = (n, ad) => satir({ a: ad, r: tl(n), kapali: S.para < n || n <= 0 ? "Nakdin yetmiyor" : null, f: () => yap(() => { para(-n); S.fon += n; return `Borsa fonuna ${tl(n)} yatırdın. Artık her akşam endeksi kontrol ediyorsun.`; }) });
  let h = `<div class="ozet iki"><div><span class="etiket">Vadeli mevduat</span><b>${tl(S.mevduat)}</b></div><div><span class="etiket">Borsa fonu</span><b>${tl(S.fon)}</b></div>
    <div><span class="etiket">Kredi borcu</span><b>${tl(krediBorcu())}</b></div><div><span class="etiket">Yıllık taksit</span><b>${tl(krediTaksit())}</b></div>
    <span class="tam">Mevduat faizi %4 · konut kredisi %9 · ihtiyaç kredisi %18</span></div>`;
  if (S.yas < 18) return { b: "Banka", h: h + '<p class="not">Banka hesabı açmak için 18 yaşını beklemelisin.</p>' };
  h += `<p class="not">Mevduat her yıl güvenli bir faiz getirir. Borsa fonu ortalamada daha çok kazandırır ama bazı yıllar sert düşer.</p>`;
  h += bolum("Vadeli mevduat", [yatir(0.5, "Nakdin yarısını yatır"), yatir(1, "Nakdin tamamını yatır"), S.mevduat > 0 ? cek(0.5, "Yarısını çek") : "", S.mevduat > 0 ? cek(1, "Hepsini çek") : ""].join(""));
  h += bolum("Hisse senetleri", satir({ a: "Borsada hisse al ya da sat", d: `Portföyün ${tl(borsaDeger())}`, f: () => sayfaAc(borsaSayfasi) }));
  h += bolum("Borsa fonu", [fonAl(fx(10000), "Küçük bir miktar al"), fonAl(fx(100000), "Orta miktar al"), fonAl(Math.round(nakit / 2), "Nakdin yarısıyla al"),
    S.fon > 0 ? satir({ a: "Fonun hepsini sat", r: tl(S.fon), f: () => yap(() => { const n = S.fon; S.fon = 0; para(n); return `Fonunu sattın: ${tl(n)} hesabına geçti.`; }) }) : ""].join(""));
  const kr = S.krediler.map((k) => { const kalan = Math.round(krediKalan(k)); return satir({ a: k.ad, d: `Yıllık taksit ${tl(k.taksit * S.fiyat)} · ${k.n} yıl kaldı`, r: tl(kalan), kapali: S.para < kalan ? "Kapatmak için nakdin yetmiyor" : null, f: () => sor({ b: "Erken kapama", m: `${k.ad} borcunu ${tl(kalan)} ödeyerek kapatmak ister misin?`, s: [{ a: "Kapat", f: () => { if (S.para < kalan) return "Nakdin yetmiyor."; para(-kalan); S.krediler = S.krediler.filter((x) => x !== k); return { m: `${k.ad} borcunu kapattın.`, t: "iyi" }; } }, { a: "Vazgeç" }] }) }); });
  h += bolum("Kredilerin", kr.join(""));
  const ihtiyac = (tutar, yil) => { const taksit = taksitHesap("ihtiyac", tutar, yil); return satir({ a: `${tl(tutar)} ihtiyaç kredisi`, d: `${yil} yıl · yıllık taksit ${tl(taksit)}`, kapali: krediUygun(taksit), f: () => yap(() => { const n = krediUygun(taksit); if (n) return n; krediAc("ihtiyac", "İhtiyaç kredisi", tutar, yil); para(tutar); return `Banka ${tl(tutar)} krediyi onayladı. İlk taksit gelecek yıl.`; }) }); };
  h += bolum("Kredi çek", [ihtiyac(fx(100000), 2), ihtiyac(fx(500000), 3), ihtiyac(fx(2000000), 5)].join(""));
  return { b: "Banka", h };
}
/* evSayfasi'na eklenen krediyle alım listesi */
function konutKredisiListesi() {
  const sh = sehirBul(S.sehir);
  return bolum(`Konut kredisiyle al (%20 peşinat, 10 yıl, faiz %${Math.round(krediFaizi("konut") * 100)})`, KONUTLAR.map((k) => {
    const f = fx(k.fiyat * sh.e), pes = Math.round(f * 0.2), tutar = f - pes;
    const taksit = taksitHesap("konut", tutar, 10);
    const neden = S.para < pes ? `Peşinat için ${tl(pes - S.para)} eksiğin var` : krediUygun(taksit);
    return satir({ a: k.ad, d: `Peşinat ${tl(pes)} · yıllık taksit ${tl(taksit)}`, r: tl(f), kapali: neden, f: () => yap(() => {
      const n = S.para < pes ? "Peşinat için paran yetmiyor." : krediUygun(taksit);
      if (n) return n;
      para(-pes);
      krediAc("konut", `${k.ad} konut kredisi`, tutar, 10);
      S.varlik.push({ tip: "ev", tur: k.id, ad: k.ad, deger: f / S.fiyat, sehir: S.sehir, yil: S.dogum + S.yas });
      const ilk = S.varlik.filter((v) => v.tip === "ev").length === 1;
      if (ilk) S.evde = false;
      st("mutluluk", 9);
      return { m: `Konut kredisiyle ${ek(S.sehir, "de")} bir ${k.ad.toLocaleLowerCase("tr")} aldın. On yıl boyunca bankaya çalışacaksın ama artık ev sahibisin!`, t: "iyi" };
    }) });
  }).join(""));
}

/* ================= Yetenek ve hobiler ================= */
const YETENEKLER = [
  { id: "muzik", ad: "müzik", hobi: "Enstrüman çal", yas: 6, alet: () => sec(["bağlama", "gitar", "piyano", "keman", "darbuka"]) },
  { id: "resim", ad: "resim", hobi: "Resim yap", yas: 5 },
  { id: "yazi", ad: "yazarlık", hobi: "Yazı yaz", yas: 10 },
  { id: "yemek", ad: "yemek", hobi: "Yemek yap", yas: 12 },
  { id: "satranc", ad: "satranç", hobi: "Satranç oyna", yas: 6 },
  { id: "futbol", ad: "futbol", hobi: "Halı sahaya git", yas: 6 },
];
const HOBI_SEVIYE = (v) => (v >= 80 ? "Usta" : v >= 60 ? "İleri" : v >= 40 ? "Orta" : v >= 15 ? "Başlangıç" : "Acemi");
function hobiCalis(y) {
  const f = azal("hobi-" + y.id);
  if (!f) return `Bu yıl ${y.ad} için yeterince zaman ayırdın; biraz dinlen.`;
  const yet = S.yetenek && S.yetenek.id === y.id;
  const yasF = S.yas < 25 ? 1.25 : S.yas > 60 ? 0.6 : 1;
  const once = S.hobi[y.id] || 0;
  const art = Math.max(1, Math.round(rnd(3, 7) * f * yasF * (yet ? 1 + S.yetenek.guc * 0.5 : 1)));
  S.hobi[y.id] = Math.min(100, once + art);
  st("mutluluk", Math.round(3 * f) || 1);
  if (y.id === "satranc") st("zeka", f >= 1 ? 1 : 0);
  if (y.id === "futbol") { st("saglik", Math.round(3 * f)); if (yet && S.hobi.futbol >= 30) S.bayrak.yetenek = 1; }
  let m = {
    muzik: `${S.bayrak.alet || "Enstrüman"} çalıştın.`,
    resim: sec(["Bir natürmort çizdin.", "Pencereden görünen manzarayı suluboyayla yaptın.", "Karakalem bir portre denedin."]),
    yazi: sec(["Bir öykü yazdın.", "Günlüğüne uzun uzun yazdın.", "Bir şiir karaladın; kimseye göstermedin."]),
    yemek: sec(["Mantı açtın; hamur her yere yapıştı.", "Annenin tarifiyle karnıyarık yaptın.", "İlk kez baklava denedin."]),
    satranc: sec(["Parkta yaşlı amcalarla satranç oynadın.", "Çevrim içi satranç maçlarında puanını yükselttin.", "Bir açılış kitabı bitirdin."]),
    futbol: sec(["Halı sahada iki gol attın.", "Halı sahada kaleye geçtin; maç 8-7 bitti.", "Arkadaşlarla halı saha maçı yaptınız."]),
  }[y.id];
  if (yet && !S.yetenek.bilinen && sans(0.3)) { S.yetenek.bilinen = true; m += ` Hocan sende doğal bir ${y.ad} yeteneği olduğunu söyledi!`; }
  const esik = [15, 40, 60, 80].find((e) => once < e && S.hobi[y.id] >= e);
  if (esik === 80) rozetVer("usta");
  if (esik) m += ` ${y.ad[0].toLocaleUpperCase("tr") + y.ad.slice(1)} seviyen yükseldi: ${HOBI_SEVIYE(S.hobi[y.id])}.`;
  return { m, t: esik ? "iyi" : "olay" };
}
function hobiSayfasi() {
  const l = YETENEKLER.filter((y) => S.yas >= y.yas).map((y) => {
    const v = S.hobi[y.id] || 0;
    const ilkMasraf = y.id === "muzik" && !S.bayrak.alet ? fx(8000) : y.id === "resim" ? fx(1200) : 0;
    const yildiz = S.yetenek && S.yetenek.bilinen && S.yetenek.id === y.id ? " · Doğal yeteneğin var" : "";
    return satir({ a: y.hobi, d: `${HOBI_SEVIYE(v)}${ilkMasraf ? " · " + tl(ilkMasraf) : ""}${yildiz}`, ek: bar(v, "hobi"), kapali: ilkMasraf && S.para < ilkMasraf && S.yas >= 18 ? "Paran yetmiyor" : null, f: () => yap(() => {
      if (ilkMasraf) {
        if (S.yas < 18) { /* çocukken masrafı ailen öder */ } else para(-ilkMasraf);
        if (y.id === "muzik") { S.bayrak.alet = y.alet(); kayit(`Bir ${S.bayrak.alet} aldın.`); }
      }
      return hobiCalis(y);
    }) });
  });
  const not = S.yetenek && S.yetenek.bilinen ? `<p class="not">Doğal yeteneğin: ${esc(YETENEKLER.find((y) => y.id === S.yetenek.id).ad)}. Bu alanda iki kat hızlı ilerlersin.</p>` : '<p class="not">Herkesin içinde gizli bir yetenek olabilir. Farklı hobiler dene; bir gün biri sana söyleyecek.</p>';
  return { b: "Hobiler", h: not + bolum("Ne yapmak istersin?", l.join("")) };
}

/* ================= Hayat hedefleri ================= */
const HEDEFLER = [
  { id: "ev", ad: "Ev sahibi ol", k: () => evSahibi() },
  { id: "uni", ad: "Üniversite bitir", k: () => S.egitim >= 5 },
  { id: "evlen", ad: "Evlen", k: () => aile("es").length > 0 || aile("eski").some((p) => p.eskiEs) },
  { id: "cocuk3", ad: "Üç çocuk sahibi ol", k: () => aile("cocuk").length >= 3 },
  { id: "servet", ad: "5 milyon TL servet yap", k: () => netServet() / S.fiyat >= 5e6 },
  { id: "yas85", ad: "85 yaşını gör", k: () => S.yas >= 85 },
  { id: "isletme", ad: "Kendi işini kur", k: () => S.varlik.some((v) => v.tip === "isletme") },
  { id: "yonetici", ad: "Kariyerinde üçüncü basamağa çık", k: () => S.is && S.is.sv >= 2 },
  { id: "gezgin", ad: "Beş farklı ülke gez", k: () => (S.ulkeler || []).length >= 5 },
  { id: "baskan", ad: "Belediye başkanı ol", k: () => (S.bayrak.makam || 0) >= 3 },
  { id: "basbakan", ad: "Başbakan ol", k: () => (S.bayrak.makam || 0) >= 7 },
  { id: "cb", ad: "Cumhurbaşkanı ol", k: () => (S.bayrak.makam || 0) >= 8 },
  { id: "fenomen", ad: "100 bin takipçiye ulaş", k: () => S.takipci >= 1e5 },
  { id: "gurbet", ad: "Bir süre yurt dışında yaşa", k: () => !!S.bayrak.gurbet },
  { id: "portfoy", ad: "Hisse portföyünü 5 milyon TL'ye çıkar", k: () => borsaDeger() / S.fiyat >= 5e6 },
  { id: "yat", ad: "Bir yat ya da tekne sahibi ol", k: () => S.varlik.some((v) => v.tur === "yat" || v.tur === "tekne") },
  { id: "usta", ad: "Bir hobide ustalaş", k: () => Object.values(S.hobi || {}).some((v) => v >= 80) },
  { id: "roman", ad: "Bir roman yayımlat", k: () => !!S.bayrak.roman },
  { id: "sporaraba", ad: "Spor araba al", k: () => S.varlik.some((v) => v.tur === "spor") },
  { id: "borcsuz", ad: "Borçsuz emekli ol", k: () => S.emekli && S.para >= 0 && !S.krediler.length },
  { id: "dost", ad: "Beş yakın dost edin", k: () => canli("arkadas").filter((p) => p.yakinlik >= 60).length >= 5 },
  { id: "hayvan", ad: "Bir evcil hayvan sahiplen", k: () => aile("pet").length > 0 },
];
function hedefSec() {
  const l = HEDEFLER.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  return l.map((h) => ({ id: h.id, tamam: false }));
}
function hedefKontrol() {
  if (!S || !S.hedefler || S.olu) return;
  for (const h of S.hedefler) {
    if (h.tamam) continue;
    const d = HEDEFLER.find((x) => x.id === h.id);
    if (d && safe(d.k)) {
      h.tamam = S.yas;
      st("mutluluk", 8);
      kayit(`Hayat hedefini tamamladın: ${d.ad}.`, "rozet");
      tost(`Hedef tamam: ${d.ad}`);
      ses("rozet");
      if (S.hedefler.every((x) => x.tamam)) { kayit("Üç hayat hedefinin hepsini tamamladın!", "rozet"); rozetVer("hedefler"); }
    }
  }
}
function hedefSayfasi() {
  const l = S.hedefler.map((h) => { const d = HEDEFLER.find((x) => x.id === h.id) || { ad: h.id }; return `<div class="satir duz"><span class="hedef ${h.tamam ? "tamam" : ""}" aria-hidden="true">${h.tamam ? "✓" : ""}</span><span class="st-m"><b>${esc(d.ad)}</b><small>${h.tamam ? `${h.tamam} yaşında tamamlandı` : "Henüz tamamlanmadı"}</small></span></div>`; });
  return { b: "Hayat hedeflerin", h: `<p class="not">Her hayat üç hedefle başlar. Hepsini tamamlarsan bir rozet kazanırsın.</p>` + bolum("Hedefler", l.join("")) };
}
const hedefOzet = () => (S.hedefler ? `${S.hedefler.filter((h) => h.tamam).length} / ${S.hedefler.length}` : "—");

