/* ÖMÜR: Girne'deki "Altın Martı" kumarhanesi. Burada bütün oyunların ortak parçaları var:
   kasa hesabı, sesler, fişler, iskambil kâğıtları, kutlama ve oyun salonu. Oyunların kendisi seker.js,
   masa.js, rulet.js ve makine.js içinde. */

/* ================= Kasa ================= */
function kzKur() {
  const k = kmr();
  if (!k.kz) k.kz = { ciro: 0, net: 0, el: 0, enb: 0, oyun: {}, a: {} };
  return k.kz;
}
const kzAyar = (ad, v) => { const a = kzKur().a; return (a[ad] = a[ad] || v); };
let kzAcik = false;
const kzRozet = () => rozetKontrol();
/* fişi masaya koymak ve elin sonucunu almak; tek hamlelik oyunlar için kzHesap */
function kzKoy(n) { para(-n); kzKur().ciro += n; }
function kzBitir(oyun, bahis, donus) {
  const k = kmr(), z = kzKur(), net = donus - bahis;
  para(donus);
  k.el++; k.buYil++; k.yil = S.yas; z.el++; z.net += net;
  if (net > 0) k.kazanc += net; else k.kayip -= net;
  const o = (z.oyun[oyun] = z.oyun[oyun] || [0, 0]); o[0]++; o[1] += net;
  if (net > z.enb) z.enb = net;
  const g = (S.bu.kzG = S.bu.kzG || { n: 0, net: 0, son: 0, bag: 0 }); g.n++; g.net += net;
  // bağımlılık: her elde azıcık birikir, bir yılda en çok 30 puan
  if (g.bag < 30) {
    let d = 0.07 + 2.2 * (bahis / Math.max(fx(5000), S.para + bahis)) + (donus > bahis * 20 ? 1.5 : 0) + (net < 0 && k.bag >= 30 ? 0.05 : 0);
    if (kisilikVar("savurgan")) d *= 1.25;
    if (kisilikVar("tutumlu")) d *= 0.7;
    k.kr = (k.kr || 0) + d; g.bag += d;
    if (k.kr >= 1) { k.bag = kis(k.bag + Math.floor(k.kr)); k.kr %= 1; }
  }
  kzGunluk(g);
  kaydet();
}
function kzHesap(oyun, bahis, donus) { kzKoy(bahis); kzBitir(oyun, bahis, donus); }
/* günlükte bir gece tek satırdır; her elden sonra güncellenir */
function kzGunluk(g) {
  let e = null;
  for (let i = S.log.length - 1; i >= 0 && S.log[i].y === S.yas; i--) if (S.log[i].kz) { e = S.log[i]; break; }
  if (!e) { kayit("", "olay"); e = S.log[S.log.length - 1]; e.kz = 1; }
  const a = Math.abs(g.net);
  e.m = `Altın Martı'da ${NF.format(g.n)} el oynadın. ${g.net > 0 ? `Kasadan ${tl(a)} kazançla çıktın.` : g.net < 0 ? `${tl(a)} masalarda kaldı.` : "Ne kazandın ne kaybettin."}`;
  e.t = g.net > 0 ? "iyi" : a > Math.max(fx(20000), S.para * 0.2) ? "kotu" : "olay";
}
/* salondan çıkınca gecenin keyfi */
function kzCikis() {
  if (!kzAcik) return;
  kzAcik = false;
  const g = S && S.bu && S.bu.kzG;
  if (g) {
    const d = g.net - g.son, o = d / Math.max(fx(20000), S.para + Math.max(0, -d));
    if (Math.abs(o) > 0.02) st("mutluluk", Math.round(kis(o * 25, -14, 12)));
    g.son = g.net;
  }
  kaydet(); ciz(true);
}
const _kzSayfaKapat = sayfaKapat;
sayfaKapat = function () { _kzSayfaKapat(); kzCikis(); };
const _kzSayfaCiz = sayfaCiz;
sayfaCiz = function (koru) { _kzSayfaCiz(koru); if (kzAcik && !document.querySelector("#sheet .yr-kz")) kzCikis(); };

/* telefon dönünce oyun yeni boya göre baştan kurulur; elin sonucu zaten kasaya yazılmıştır */
let kzEn = window.innerWidth, kzBoySaat = 0;
window.addEventListener("resize", () => { clearTimeout(kzBoySaat); kzBoySaat = setTimeout(() => { if (window.innerWidth === kzEn) return; kzEn = window.innerWidth; const y = yigin[yigin.length - 1], g = document.querySelector("#sheet .yr-kz:not(.kz-sl):not(.kz-kh)"); if (y && g && !document.querySelector("#sheet .kz-pano")) sayfaCiz(true); }, 260); });

/* ================= Ses ================= */
const kzAc = () => { SES_AC = SES_AC || new (window.AudioContext || window.webkitAudioContext)(); if (SES_AC.state !== "running") { const s = SES_AC.resume(); if (s && s.catch) s.catch(() => {}); } return SES_AC; };
let kzGurultu = null, kzSonSes = {};
function kzNota(f, t = 0, s = 0.15, g = 0.08, tip = "triangle", f2) {
  const A = SES_AC, o = A.createOscillator(), v = A.createGain(), b = A.currentTime + t;
  o.type = tip; o.frequency.setValueAtTime(f, b); if (f2) o.frequency.exponentialRampToValueAtTime(f2, b + s);
  v.gain.setValueAtTime(0.0001, b); v.gain.exponentialRampToValueAtTime(g, b + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, b + s);
  o.connect(v); v.connect(A.destination); o.start(b); o.stop(b + s + 0.02);
}
function kzHis(t, s, fr, g, q = 1, tip = "bandpass") {
  const A = SES_AC;
  if (!kzGurultu) { kzGurultu = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = kzGurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = A.createBufferSource(), f = A.createBiquadFilter(), v = A.createGain(), b = A.currentTime + t;
  n.buffer = kzGurultu; f.type = tip; f.frequency.value = fr; f.Q.value = q;
  v.gain.setValueAtTime(g, b); v.gain.exponentialRampToValueAtTime(0.0001, b + s);
  n.connect(f); f.connect(v); v.connect(A.destination); n.start(b, Math.random() * 0.5); n.stop(b + s + 0.02);
}
const KZ_SES = {
  fis: () => { kzHis(0, 0.05, 5200, 0.16, 3); kzNota(2700, 0, 0.05, 0.03, "sine"); kzHis(0.045, 0.04, 4300, 0.1, 3); },
  kart: () => kzHis(0, 0.11, 3600, 0.13, 0.7, "highpass"),
  cevirk: () => { kzHis(0, 0.05, 2400, 0.12, 1); kzHis(0.05, 0.05, 4200, 0.09, 1); },
  dus: (n = 0) => { kzNota(190 + n * 12, 0, 0.09, 0.09, "sine", 90); kzHis(0, 0.03, 900, 0.05); },
  don: () => kzHis(0, 0.22, 700, 0.06, 0.6),
  pat: (n = 0) => { kzNota(420 + n * 70, 0, 0.12, 0.08, "sine", 900 + n * 120); kzHis(0, 0.09, 2600, 0.09, 0.8); kzNota(1300 + n * 160, 0.05, 0.1, 0.03, "triangle"); },
  kazan: (n = 0) => [523, 659, 784].forEach((f, i) => kzNota(f * Math.pow(1.122, Math.min(9, n)), i * 0.06, 0.18, 0.055)),
  horoz: (n = 1) => { const f = 660 * Math.pow(1.19, n); kzNota(f, 0, 0.5, 0.07, "sine"); kzNota(f * 2, 0.03, 0.4, 0.035, "sine"); kzNota(f * 1.5, 0.09, 0.4, 0.04, "sine"); },
  gerilim: () => { for (let i = 0; i < 8; i++) kzNota(330 + i * 40, i * 0.08, 0.09, 0.03, "square"); },
  tik: () => kzNota(1500, 0, 0.03, 0.03, "square"),
  bilye: () => { kzNota(2300 + Math.random() * 900, 0, 0.035, 0.05, "sine"); kzHis(0, 0.02, 5000, 0.05, 2); },
  makara: () => { kzNota(120, 0, 0.09, 0.14, "square", 70); kzHis(0, 0.05, 1400, 0.1); },
  kol: () => { kzHis(0, 0.12, 500, 0.12); kzNota(240, 0.02, 0.2, 0.05, "sawtooth", 90); },
  buyuk: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { kzNota(f, i * 0.11, 0.32, 0.07); kzNota(f / 2, i * 0.11, 0.3, 0.05, "sawtooth"); }),
  para: () => { for (let i = 0; i < 7; i++) { kzNota(1900 + Math.random() * 1400, i * 0.05, 0.12, 0.028, "sine"); } },
  yok: () => { kzNota(330, 0, 0.16, 0.05); kzNota(247, 0.12, 0.24, 0.05); },
  kop: () => { kzHis(0, 0.18, 1800, 0.18, 0.5); kzNota(700, 0, 0.5, 0.06, "sawtooth", 110); },
};
function kzSes(ad, n) {
  if (!sesAcik() || !KZ_SES[ad]) return;
  const z = performance.now(); if (z - (kzSonSes[ad] || 0) < 28) return; kzSonSes[ad] = z;
  try { kzAc(); KZ_SES[ad](n); } catch (e) {}
}

/* ================= Yardımcılar ================= */
const KZ_LIL = '"Rammetto One", "Plus Jakarta Sans", system-ui, sans-serif', KZ_ART = '"Limelight", Georgia, "Times New Roman", serif';
function kzYazi() {
  if (document.getElementById("kz-yazi")) return;
  const l = document.createElement("link"); l.id = "kz-yazi"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@900&family=Limelight&family=Rammetto+One&display=swap"; document.head.append(l);
  l.onload = () => { try { document.fonts.load(`20px "Rammetto One"`, "Şeker ×09"); document.fonts.load(`20px "Limelight"`, "Şeker 09"); document.fonts.load(`900 20px "Cinzel"`, "Şğı ×09"); } catch (e) {} };
}
const kzSayi = (n) => (Math.abs(n) >= 1e9 ? NF1.format(n / 1e9) + " milyar" : NF.format(Math.round(n)));
const kzTL = (n) => (n < 0 ? "−" : "") + "₺" + kzSayi(Math.abs(n));
const kzKisa = (n) => (n >= 1e6 ? NF1.format(n / 1e6) + "Mn" : n >= 1000 ? NF1.format(n / 1000) + "B" : String(n));
const kzYum = (t) => 1 - Math.pow(1 - t, 3);
const kzSeker = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
/* aynı hata her karede yazılmasın */
const kzHatalar = new Set();
function kzHata(e) { const a = String(e && e.message); if (kzHatalar.has(a)) return; kzHatalar.add(a); console.error(e); }
/* Masa oyunlarında bir gösterim yarıda bozulursa ekran kayıttaki elden yeniden kurulur; fiş ve para hesabı önceden yapılmıştır */
let kzKurtar = 0;
window.addEventListener("unhandledrejection", () => { if (!document.querySelector("#sheet .yr-kz:not(.kz-sl):not(.kz-kh)") || performance.now() - kzKurtar < 1500) return; kzKurtar = performance.now(); setTimeout(() => { if (document.querySelector("#sheet .yr-kz:not(.kz-sl):not(.kz-kh)")) sayfaCiz(true); }, 60); });
/* Ekranlar kendi parçalarını sahnenin içinde arar (q): sayfa kapanmışsa eski el yeni açılan sayfaya yazamaz, hata da vermez. */
/* Bir oyun ekranının saati: ekran kapanınca bekleyen her şey hemen biter, m.olu true olur */
function kzSaat(kok) {
  const m = { olu: false, hiz: 1, is: new Set(), her: null, t: 0 };
  let son = performance.now();
  const kare = (z) => {
    if (!kok.isConnected) { m.olu = true; for (const i of [...m.is]) i.bit(); m.is.clear(); return; }
    const ham = z - son, d = Math.max(0, Math.min(60, ham)); son = z; m.t += d; if (m.her && m.t > 1200) kzBekci(kok, ham); // açılıştaki geçici yavaşlık sayılmaz
    requestAnimationFrame(kare); // önce sıradaki kare istenir: bir çizim hatası ekranı dondurmaz
    for (const i of [...m.is]) { i.g += d * (i.sabit ? 1 : m.hiz); const o = Math.min(1, i.g / i.ms); if (i.f && i.g >= 0) try { i.f(Math.max(0, o)); } catch (e) { i.f = null; kzHata(e); } if (o >= 1) { m.is.delete(i); i.bit(); } }
    if (m.her) try { m.her(d, m.t); } catch (e) { kzHata(e); }
  };
  requestAnimationFrame(kare);
  m.oyna = (ms, f, gec = 0, sabit) => new Promise((ok) => { if (m.olu) return ok(); m.is.add({ g: -gec, ms: Math.max(1, ms), f, bit: ok, sabit }); });
  m.bekle = (ms, sabit) => m.oyna(ms, null, 0, sabit);
  return m;
}
/* sayının akarak değişmesi */
function kzSay(m, el, a, b, ms = 600, bicim = kzTL) { if (!el) return Promise.resolve(); if (a === b || m.olu) { el.textContent = bicim(b); return Promise.resolve(); } return m.oyna(ms, (t) => { el.textContent = bicim(a + (b - a) * kzYum(t)); }, 0, true).then(() => { el.textContent = bicim(b); }); }
const kzTuval = (cv, w, h) => { const o = Math.min(kzKal.o, window.devicePixelRatio || 1); cv.width = Math.round(w * o); cv.height = Math.round(h * o); cv.style.width = w + "px"; cv.style.height = h + "px"; const c = cv.getContext("2d"); c.setTransform(o, 0, 0, o, 0, 0); cv._kz = [w, h]; return c; };
/* Akıcılık bekçisi: aygıt kareleri yetiştiremiyorsa tuvalin çözünürlüğü kademe kademe iner. İnince hızlanmıyorsa sorun tuval değildir, geri alınır. */
const kzKal = { o: 2.5, son: 0, bitti: 0, n: 0, t: 0 }, KZ_KADEME = [2.5, 2, 1.6, 1.3];
function kzBoyla(kok, o) { kzKal.o = o; for (const cv of kok.querySelectorAll("canvas")) if (cv._kz) kzTuval(cv, ...cv._kz); }
function kzBekci(kok, ham) {
  const K = kzKal; if (K.bitti || document.hidden || ham <= 0 || ham > 130) return; K.n++; K.t += ham; if (K.n < 32) return;
  const ort = K.t / K.n, dpr = window.devicePixelRatio || 1; K.n = K.t = 0;
  if (K.son && ort > K.son * 0.88) { kzBoyla(kok, K.once); K.bitti = 1; return; }
  if (ort < 24) { K.son = 0; return; }
  const y = KZ_KADEME.find((x) => x < Math.min(K.o, dpr) - 0.05); if (!y) { K.bitti = 1; return; } K.once = K.o; K.son = ort; kzBoyla(kok, y);
}
const kzVeri = (svg) => "data:image/svg+xml," + encodeURIComponent(svg);
const kzResimler = {};
/* SVG'yi istenen boyda tuvale basar ve saklar */
function kzResim(ad, svg, w, h = w) {
  const o = Math.min(2.5, window.devicePixelRatio || 1), k = `${ad}|${Math.round(w)}|${Math.round(h)}|${o}`;
  if (kzResimler[k]) return kzResimler[k];
  return (kzResimler[k] = svgResim(svg()).then((img) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * o); c.height = Math.ceil(h * o); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c; }).catch(() => { delete kzResimler[k]; const c = document.createElement("canvas"); c.width = c.height = 2; return c; }));
}
/* oyunun içinde açılan pencere: kurallar, satın alma */
function kzPano(kok, baslik, h, dug) {
  const e = document.createElement("div"); e.className = "kz-pano"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", baslik);
  e.innerHTML = `<div class="kz-pn"><b class="kz-pb">${esc(baslik)}</b><div class="kz-pi">${h}</div><div class="kz-pd">${(dug || [["Tamam"]]).map(([a, , c], i) => `<button data-i="${i}" class="${c || ""}">${esc(a)}</button>`).join("")}</div></div>`;
  e.onclick = (o) => { const b = o.target.closest("[data-i]"); if (!b && o.target !== e) return; e.remove(); if (b) { const f = (dug || [])[+b.dataset.i]; if (f && f[1]) f[1](); } };
  kok.append(e); const b = e.querySelector("[data-i]"); if (b) b.focus({ preventScroll: true }); return e;
}
const KZ_IK = {
  bilgi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/></svg>',
  ses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',
  sessiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></svg>',
  hizli: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.500 2L5 13.500h5.500L9 22l9.500-12.500H13z"/></svg>',
  oto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M19.500 12a7.500 7.500 0 0 1-13.300 4.700M4.500 12a7.500 7.500 0 0 1 13.300-4.700"/><path d="M18.500 3.500v4h-4M5.500 20.500v-4h4"/></svg>',
  cevir: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M38.500 21A15 15 0 0 0 11 16.500M9.500 27A15 15 0 0 0 37 31.500"/><path d="M11 8v9h9M37 40v-9h-9"/></svg>',
  dur: '<svg viewBox="0 0 48 48" fill="currentColor"><rect x="13" y="13" width="22" height="22" rx="4"/></svg>',
  eksi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 12h12"/></svg>',
  arti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg>',
  geri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M8.500 5L4 9.500 8.500 14"/><path d="M4.500 9.500H14a5.500 5.500 0 0 1 0 11h-3"/></svg>',
};
const kzSesDug = () => `<button class="kz-ik" data-k="ses" aria-label="Ses">${sesAcik() ? KZ_IK.ses : KZ_IK.sessiz}</button>`;
function kzSesDegis(b) { yaz("omur_ses", !sesAcik()); b.innerHTML = sesAcik() ? KZ_IK.ses : KZ_IK.sessiz; kzSes("fis"); }
/* uzun, okunaklı kural satırları */
const kzKural = (L) => `<ul class="kz-kr">${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;

/* Kutlama yağmuru: altınlar ve verilen resimler ekranın üstünden dökülür */
function kzYagmur(m, cv, L, ms = 3000, n = 60) {
  const W = cv.parentNode.clientWidth, H = cv.parentNode.clientHeight, c = kzTuval(cv, W, H), P = [];
  for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: -40 - Math.random() * H * 0.9, v: 0.2 + Math.random() * 0.26, d: Math.random() * 6.28, h: 0.002 + Math.random() * 0.008, r: 10 + Math.random() * 15, i: L && L.length && Math.random() < 0.55 ? L[i % L.length] : null });
  let son = 0;
  return m.oyna(ms, (t) => {
    const g = t * ms - son; son = t * ms; c.clearRect(0, 0, W, H); c.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1;
    for (const p of P) { p.y += p.v * g; p.d += p.h * g; if (p.y > H + 40) p.y = -40; c.save(); c.translate(p.x, p.y);
      if (p.i) { c.rotate(p.d * 0.5); c.drawImage(p.i, -p.r * 1.2, -p.r * 1.2, p.r * 2.4, p.r * 2.4); }
      else { const s = Math.cos(p.d); c.scale(Math.max(0.12, Math.abs(s)), 1); const a = c.createLinearGradient(0, -p.r, 0, p.r); a.addColorStop(0, s > 0 ? "#fff3b0" : "#ffe07a"); a.addColorStop(0.5, "#ffc32b"); a.addColorStop(1, "#c97a00"); c.fillStyle = a; c.beginPath(); c.arc(0, 0, p.r * 0.72, 0, 6.29); c.fill(); c.strokeStyle = "#a86100"; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(0, 0, p.r * 0.5, 0, 6.29); c.strokeStyle = "rgba(255,255,255,.65)"; c.stroke(); }
      c.restore(); }
  }, 0, true).then(() => { c.globalAlpha = 1; c.clearRect(0, 0, W, H); });
}

/* ================= Fişler ================= */
const KZ_FIS = [[100, "#d5323c", "#8e141d"], [500, "#1f8f4e", "#0c5a2c"], [1000, "#22242c", "#000"], [5000, "#7a35c9", "#4b178a"], [25000, "#ef7f1a", "#a44c00"], [100000, "#d9a520", "#8d6206"], [1000000, "#2d8fe0", "#0f5796"]];
const kzFisRenk = (n) => KZ_FIS.find((x) => x[0] === n) || KZ_FIS[0];
function kzFisSvg(n) {
  const [, a, b] = kzFisRenk(n); let k = "";
  for (let i = 0; i < 6; i++) k += `<path d="M42 3.500a46.500 46.500 0 0 1 16 0l-2.300 11.500a35 35 0 0 0-11.400 0z" transform="rotate(${i * 60} 50 50)" fill="#f7f3ea"/><path d="M47 6h6l-.8 6h-4.400z" transform="rotate(${i * 60} 50 50)" fill="${a}"/>`;
  return `<svg class="kz-fs" viewBox="0 0 100 104" aria-hidden="true"><circle cx="50" cy="54" r="47" fill="${b}"/><circle cx="50" cy="50" r="47" fill="${a}"/>${k}<circle cx="50" cy="50" r="34.500" fill="${b}" opacity=".55"/><circle cx="50" cy="50" r="33" fill="none" stroke="#f7f3ea" stroke-width="1.500" stroke-dasharray="3 3.900"/><circle cx="50" cy="50" r="28.500" fill="#fbf8f1"/><circle cx="50" cy="50" r="28.500" fill="none" stroke="${b}" stroke-width="1.600"/><text x="50" y="${n >= 1e5 ? 57.5 : 58.5}" text-anchor="middle" font-size="${n >= 1e5 && n < 1e6 ? 21 : n >= 25000 || n < 1000 ? 24 : 28}" font-weight="800" fill="${b}" font-family="Plus Jakarta Sans, system-ui, sans-serif" letter-spacing="-1">${kzKisa(n)}</text><path d="M10 40A42 42 0 0 1 55 8" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/><circle cx="50" cy="50" r="46.300" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.400"/></svg>`;
}
/* tutarı fişlere böler: büyükten küçüğe */
function kzBol(n) { const L = []; for (const [d] of KZ_FIS.slice().reverse()) while (n >= d && L.length < 40) { L.push(d); n -= d; } return L; }
/* üst üste fiş yığını */
function kzYigin(n, enc = 7) { const L = kzBol(n).slice(0, enc); return `<span class="kz-yg" style="--n:${L.length}">${L.map((d, i) => `<i style="--i:${i}">${kzFisSvg(d)}</i>`).join("")}</span>`; }
const kzFisler = () => KZ_FIS.filter(([d]) => d <= 1000 || S.para >= d * 2 || kzKur().ciro >= d * 40).map((x) => x[0]);
/* alttaki fiş sırası */
const kzFisSira = (secili) => `<div class="kz-fsira" role="group" aria-label="Fişler">${kzFisler().map((d) => `<button data-fis="${d}" class="${d === secili ? "on" : ""}" aria-label="${kzTL(d)} fiş" ${S.para < d ? 'aria-disabled="true"' : ""}>${kzFisSvg(d)}</button>`).join("")}</div>`;

/* ================= İskambil ================= */
/* kâğıt: { d: 1..13, t: 0 maça, 1 kupa, 2 karo, 3 sinek } */
const KZ_TUR = ["M50 6C40 26 14 38 14 60c0 14 10 22 21 22 6 0 10-2 13-6-1 8-4 13-11 18h26c-7-5-10-10-11-18 3 4 7 6 13 6 11 0 21-8 21-22C86 38 60 26 50 6z", "M50 92C38 74 10 58 10 34 10 19 20 9 32 9c9 0 15 5 18 13C53 14 59 9 68 9c12 0 22 10 22 25 0 24-28 40-40 58z", "M50 4L86 50 50 96 14 50z", "M50 6a19 19 0 0 0-16 29 20 20 0 1 0 12 35c-1 10-4 17-11 23h30c-7-6-10-13-11-23a20 20 0 1 0 12-35A19 19 0 0 0 50 6z"];
const KZ_TURAD = ["maça", "kupa", "karo", "sinek"], KZ_HARF = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const KZ_KAD = ["", "as", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "vale", "kız", "papaz"];
const kzAd = (k) => `${KZ_TURAD[k.t]} ${KZ_KAD[k.d]}`;
const kzIm = (t, x, y, b, ters) => `<path d="${KZ_TUR[t]}" transform="translate(${x} ${y}) ${ters ? "rotate(180) " : ""}scale(${b / 100}) translate(-50 -50)"/>`;
const KZ_YER = { 2: [[50, 30], [50, 110]], 3: [[50, 28], [50, 70], [50, 112]], 4: [[33, 30], [67, 30], [33, 110], [67, 110]], 5: [[33, 30], [67, 30], [50, 70], [33, 110], [67, 110]], 6: [[33, 30], [67, 30], [33, 70], [67, 70], [33, 110], [67, 110]], 7: [[33, 30], [67, 30], [50, 50], [33, 70], [67, 70], [33, 110], [67, 110]], 8: [[33, 30], [67, 30], [50, 50], [33, 70], [67, 70], [50, 90], [33, 110], [67, 110]], 9: [[33, 28], [67, 28], [33, 56], [67, 56], [50, 70], [33, 84], [67, 84], [33, 112], [67, 112]], 10: [[33, 28], [67, 28], [50, 42], [33, 56], [67, 56], [33, 84], [67, 84], [50, 98], [33, 112], [67, 112]] };
/* resimli kâğıtlar: yarım figür, ters çevrilip alta da konur */
function kzFigur(d, t) {
  const kir = t === 1 || t === 2, A = kir ? "#c81e2d" : "#1c3f8f", B = kir ? "#1c3f8f" : "#b5202c", Al = "#f0b429", sac = d === 12 ? (kir ? "#a8541d" : "#3a2418") : kir ? "#c98a35" : "#4a2c1a", c = "#1a1420";
  const govde = `<path d="M14 70V58c2-9 12-14 23-16h26c11 2 21 7 23 16v12z" fill="${A}" stroke="${c}" stroke-width="1.200"/><path d="M42 42h16l5 28H37z" fill="${Al}" stroke="${c}" stroke-width="1"/><path d="M46 42h8l3 28H43z" fill="#fff8e6"/>${[48, 55, 62, 69].map((y) => `<circle cx="50" cy="${y}" r="1.700" fill="${B}"/>`).join("")}<path d="M16 60l8-9 6 7 6-8M84 60l-8-9-6 7-6-8" stroke="${Al}" stroke-width="2" fill="none"/><path d="M20 70l5-8 6 8M80 70l-5-8-6 8" stroke="#fff" stroke-width="1.500" fill="none"/>`;
  const yuz = `<path d="M40 24c0-7 4-11 10-11s10 4 10 11c0 9-4 15-10 15s-10-6-10-15z" fill="#f6d3b3" stroke="${c}" stroke-width="1"/><path d="M44 23.500h3.500M52.500 23.500H56" stroke="${c}" stroke-width="1.500" stroke-linecap="round"/><circle cx="45.900" cy="25.700" r="1" fill="${c}"/><circle cx="54.200" cy="25.700" r="1" fill="${c}"/><path d="M50 26v4l-1.500.6" stroke="${c}" stroke-width=".9" fill="none"/><path d="M47.500 ${d === 13 ? 33.2 : 34}q2.500 ${d === 12 ? 1.8 : 1.2} 5 0" stroke="${d === 12 ? "#c3202f" : c}" stroke-width="${d === 12 ? 1.7 : 1}" fill="none" stroke-linecap="round"/>`;
  if (d === 13) return `${govde}<path d="M37 26c-3 9 1 17 5 20h16c4-3 8-11 5-20z" fill="${sac}" stroke="${c}" stroke-width="1"/>${yuz}<path d="M40 29c2 1 5 2 7 1.500 1-.8 5-.8 6 0 2 .5 5-.5 7-1.500 1 10-4 18-10 18s-11-8-10-18z" fill="${sac}" stroke="${c}" stroke-width=".9"/><path d="M47.300 33.500q2.700 1.700 5.400 0" stroke="#c3202f" stroke-width="1.300" fill="none"/><path d="M35 15l-3-13 9 6 9-8 9 8 9-6-3 13z" fill="${Al}" stroke="${c}" stroke-width="1.200" stroke-linejoin="round"/><path d="M35 15h30" stroke="${B}" stroke-width="3"/><circle cx="50" cy="8.500" r="1.900" fill="${B}"/><path d="M79 70V16" stroke="${c}" stroke-width="4.500"/><path d="M79 70V16" stroke="#dfe6ef" stroke-width="2.600"/><path d="M73 46h12" stroke="${Al}" stroke-width="3.500" stroke-linecap="round"/><path d="M76.700 18L79 9l2.300 9z" fill="#dfe6ef" stroke="${c}" stroke-width=".8"/>`;
  if (d === 12) return `${govde}<path d="M36 21c-7 12-6 25-1 31h9V22zM64 21c7 12 6 25 1 31h-9V22z" fill="${sac}" stroke="${c}" stroke-width="1"/>${yuz}<path d="M39 23c1-9 6-12 11-12s10 3 11 12c-4-4-7-6-11-6s-7 2-11 6z" fill="${sac}" stroke="${c}" stroke-width=".8"/><path d="M37 13c-1-5 0-8 2-10l4 5 3-7 4 6 4-6 3 7 4-5c2 2 3 5 2 10-8-4-18-4-26 0z" fill="${Al}" stroke="${c}" stroke-width="1.100" stroke-linejoin="round"/>${[42, 50, 58].map((x) => `<circle cx="${x}" cy="9.500" r="1.300" fill="${B}"/>`).join("")}<path d="M42 42q8 5 16 0" stroke="${Al}" stroke-width="2.400" fill="none"/><path d="M24 66c-1-8-2-12 0-18" stroke="#2f7d3a" stroke-width="1.800" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="24" cy="39.500" rx="3" ry="4.500" transform="rotate(${a} 24 44)" fill="${B}" stroke="${c}" stroke-width=".6"/>`).join("")}<circle cx="24" cy="44" r="2.200" fill="${Al}"/>`;
  return `${govde}<path d="M36 22c-3 8-3 16 1 21l7-3V20zM64 22c3 8 3 16-1 21l-7-3V20z" fill="${sac}" stroke="${c}" stroke-width="1"/>${yuz}<path d="M35 18c1-9 8-14 17-13 9 0 15 5 15 12-10-2-21-2-32 1z" fill="${B}" stroke="${c}" stroke-width="1.100"/><path d="M35 18c10-3 22-3 32-1l-1 3c-10-2-20-2-30 1z" fill="${Al}" stroke="${c}" stroke-width=".8"/><path d="M64 9c6-7 14-7 17-3-5 0-9 4-13 10z" fill="#fff" stroke="${c}" stroke-width=".9"/><path d="M22 70V18" stroke="${c}" stroke-width="4"/><path d="M22 70V18" stroke="#9a6a3a" stroke-width="2.300"/><path d="M22 3c5 5 6 9 0 16-6-7-5-11 0-16z" fill="#dfe6ef" stroke="${c}" stroke-width="1"/>`;
}
const kzKartC = {};
function kzKartSvg(k) {
  const a = k.d + "-" + k.t; if (kzKartC[a]) return kzKartC[a];
  const r = k.t === 1 || k.t === 2 ? "#cf1b2b" : "#17171f", h = KZ_HARF[k.d], kose = `<g><text x="12.500" y="22" text-anchor="middle" font-size="${h === "10" ? 19 : 23}" font-weight="800" letter-spacing="${h === "10" ? -2.5 : 0}" font-family="Plus Jakarta Sans, system-ui, sans-serif">${h}</text>${kzIm(k.t, 12.5, 32, 14)}</g>`;
  let ic;
  if (k.d === 1) ic = kzIm(k.t, 50, 70, 50) + (k.t === 0 ? `<circle cx="50" cy="66" r="9" fill="none" stroke="#fff" stroke-width="1.200"/><path d="M50 60v12M44 66h12" stroke="#fff" stroke-width="1.200"/>` : "");
  else if (k.d <= 10) ic = KZ_YER[k.d].map(([x, y]) => kzIm(k.t, x, y, 21, y > 70)).join("");
  else { const f = kzFigur(k.d, k.t); ic = `<rect x="22" y="13" width="56" height="114" rx="3" fill="#fffaf0" stroke="${r}" stroke-width="1.100"/><svg x="22" y="13" width="56" height="57" viewBox="14 -1 72 71" preserveAspectRatio="xMidYMax slice">${f}</svg><g transform="rotate(180 50 70)"><svg x="22" y="13" width="56" height="57" viewBox="14 -1 72 71" preserveAspectRatio="xMidYMax slice">${f}</svg></g>${kzIm(k.t, 29.5, 21, 10)}${kzIm(k.t, 70.5, 119, 10, true)}`; }
  return (kzKartC[a] = `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".7" y=".7" width="98.600" height="138.600" rx="8" fill="#fffefb" stroke="#c9c3b8" stroke-width="1.200"/><g fill="${r}">${ic}${kose}<g transform="rotate(180 50 70)">${kose}</g></g></svg>`);
}
const KZ_SIRT = (() => { let d = ""; for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) d += `<path d="M${15 + x * 14} ${14 + y * 14}l5 7-5 7-5-7z"/>`; return `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".7" y=".7" width="98.600" height="138.600" rx="8" fill="#fffefb" stroke="#c9c3b8" stroke-width="1.200"/><rect x="6" y="6" width="88" height="128" rx="5" fill="#8d1526"/><g fill="none" stroke="#e9b8a0" stroke-width=".9" opacity=".75">${d}</g><circle cx="50" cy="70" r="20" fill="#8d1526" stroke="#f0cf9a" stroke-width="1.600"/><path d="M34 72c5-9 11-9 16-1 5-8 11-8 16 1-6-3-11-2-16 5-5-7-10-8-16-5z" fill="#f0cf9a"/><rect x="9.500" y="9.500" width="81" height="121" rx="3.500" fill="none" stroke="#f0cf9a" stroke-width="1.100"/></svg>`; })();
const kzKart = (k, kapali) => `<span class="kz-k ${kapali ? "ters" : ""}" ${kapali ? 'aria-label="kapalı kâğıt"' : `aria-label="${kzAd(k)}"`} role="img"><span class="kz-k3"><span class="kz-on">${kapali === 2 ? "" : kzKartSvg(k)}</span><span class="kz-ar">${KZ_SIRT}</span></span></span>`;
/* kaç deste istenirse o kadar, karışık */
function kzDeste(n = 1) { const L = []; for (let i = 0; i < n; i++) for (let t = 0; t < 4; t++) for (let d = 1; d <= 13; d++) L.push({ d, t }); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
