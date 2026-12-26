"use strict";
/* Canlı 3B sahne: parmakla çevrilen, nefes alan, göz kırpan insan. Aynı anda tek sahne çizilir;
   tuval, sayfa yeniden çizilse de elde tutulur ve yeni yerine takılır. */

/* ================= görüntü düzeyi ================= */
/* gol: gölge haritası, tap ve yay: gölge yumuşaklığı, px: mekân, spx: karakter sahnesi piksel sınırı, kisi: aynı anda çizilen insan, uz: görüş, kc: kalabalığın doku boyu */
const B3_KADEME = [
  { ad: "Yüksek", gol: 2048, tap: 12, yay: 4.2, aniso: 8, pano: 1024, px: 1.1e6, spx: 1.4e6, dpr: 2, kisi: 8, uz: 190, kc: 0 },
  { ad: "Dengeli", gol: 1024, tap: 8, yay: 2.4, aniso: 4, pano: 1024, px: 0.8e6, spx: 1.05e6, dpr: 2, kisi: 7, uz: 170, kc: 0.5 },
  { ad: "Hafif", gol: 1024, tap: 4, yay: 1.7, aniso: 2, pano: 512, px: 0.46e6, spx: 0.7e6, dpr: 1.6, kisi: 4, uz: 130, kc: 0.5 },
];
const B3_KAYIT = "omur_3b";
/* n: geçerli düzey, sec: oyuncunun seçtiği düzey (yoksa kendiliğinden), kayip: oyunun yüzünden bırakılan görüntüler */
const b3Kad = { n: 0, sec: null, gpu: "", kayip: [], gizli: -1e9, bek: 0, sig: 0, elma: false };
const b3KadYaz = (dus) => { const k = yukle(B3_KAYIT, {}) || {}; yaz(B3_KAYIT, { ...k, sec: b3Kad.sec, dus: dus == null ? k.dus || 0 : dus, gun: Math.floor(Date.now() / 864e5) }); };
/* ilk düzey: ekran kartının adı ve bellek; daha önce zorlandıysa oradan başlar (bir hafta sonra yeniden dener) */
function b3KademeBul(gpu) {
  const k = yukle(B3_KAYIT, {}) || {}, t = matchMedia("(pointer: coarse)").matches, b = navigator.deviceMemory || 0; b3Kad.gpu = gpu; let n = t ? 1 : 0;
  /* iPhone ve iPad her kuşakta yalnız "Apple GPU" der ve ekran kartı düşerse tarayıcı sayfayı kapatabilir: en hafiften başlanır */
  b3Kad.elma = (t || navigator.maxTouchPoints > 1) && /Apple/i.test(gpu); if (b3Kad.elma) n = 2; else if (/Mali-(4|T\d|G31|G5[12]\b)|Adreno \(TM\) ([345]\d\d|60\d|61\d)\b|PowerVR|Vivante/i.test(gpu) || (b && b <= 2)) n = 2; else if (t && /Adreno \(TM\) (6[5-9]\d|7[3-9]\d|8\d\d)|Immortalis|Mali-G7[1-9]\d/i.test(gpu) && !(b && b < 6)) n = 0;
  if (k.dus && Math.floor(Date.now() / 864e5) - (k.gun || 0) < 7) n = Math.max(n, k.dus); b3Kad.oto = n; b3Kad.sec = k.sec == null ? null : k.sec; b3Kad.n = b3Kad.sec == null ? n : b3Kad.sec; b3Sade();
}
const b3Ay = () => B3_KADEME[b3Kad.n];
/* zayıf telefonda pencerelerin arkası bulanıklaştırılmaz, yalnız karartılır */
const b3Sade = () => document.documentElement.classList.toggle("hafif", b3Kad.n > 1);
function b3KademeKoy(n) { b3Kad.n = Math.max(0, Math.min(2, n)); b3Sade(); if (b3S.M) b3S.M.ayar = b3Ay(); b3M.kirli = Math.max(b3M.kirli, 3); b3S.kirli = Math.max(b3S.kirli, 3); }
/* oyuncunun seçimi: null kendiliğinden */
function b3KademeSec(v) {
  const kapali = b3PKapali; b3Kad.sec = v; b3KadYaz(v == null ? 0 : null); b3S.kalite = 1; b3S.yavas = 0; b3Kad.sig = 0; b3Kad.kayip = [];
  if (v === 3) { b3PKapali = true; b3MotorSil(); } else if (kapali) { b3PKapali = false; b3PVar = undefined; b3Var(); } else b3KademeKoy(v == null ? b3Kad.oto || 0 : v);
  if (kapali !== b3PKapali) b3Tazele();
}
/* 3B kapanınca ekran kartındaki her şey bırakılır */
function b3MotorSil() { const M = b3S.M; b3IzSil(); if (!M) return; if (b3S.K) { try { b3S.K.sil(); } catch (e) {} } Object.assign(b3S, { M: undefined, K: null, an: "", istek: null, el: null, ad: "", odunc: 0 }); b3S.tv.remove(); const y = M.gl.getExtension("WEBGL_lose_context"); if (y) y.loseContext(); b3S.tv.width = b3S.tv.height = 1; }
/* düz çizim ile 3B arasında geçince ekrandaki her yer yeniden çizilir */
function b3Tazele() { try { if (typeof S !== "undefined" && S && !$("oyun").hidden) ciz(); if (typeof sayfaYenile === "function" && !$("sheet").hidden) sayfaYenile(); } catch (e) {} }
/* menüdeki seçim penceresi */
const B3_SEC = [[null, "Otomatik", "Telefonuna göre kendisi ayarlar"], [0, "Yüksek", "En net görüntü"], [1, "Dengeli", "Güçlü telefonlar için"], [2, "Hafif", "Takılmaya karşı"], [3, "Kapalı", "Düz çizimler, 3B yerler açılmaz"]];
const b3SecAd = () => (B3_SEC.find((x) => x[0] === b3Kad.sec) || B3_SEC[0])[1];
const b3Gorunsun = () => b3Var() || b3Kad.sec === 3 || !!b3Kad.sig;
const b3SecPen = () => dlgEkle({ b: "3B görünüm", m: `Oyun takılır ya da kendiliğinden kapanırsa daha hafifini seç. Şu an: ${b3SecAd()}.`, s: B3_SEC.filter((x) => x[0] !== 0 || !b3Kad.elma).map(([v, a, d]) => ({ a, d, ana: v === b3Kad.sec, direkt: true, f: () => { if (v !== b3Kad.sec || b3Kad.sig) b3KademeSec(v); if (!$("sheet").hidden) sayfaYenile(); } })) });
/* kare hızını izler: telefon yetişemiyorsa önce çözünürlük, sonra düzey düşer. s: b3S ya da b3M, ms: iki kare arası, is_: karenin hazırlanma süresi */
function b3Tempo(s, ms, is_) {
  const T = s.tem || (s.tem = { L: [], I: [], ara: 20, iyi: 0, den: 0 }); if (window.b3Izle || ms > 400) return; if (T.ara > 0) { T.ara--; return; } T.L.push(ms); T.I.push(is_); if (T.L.length < 36) return;
  const or = (L) => L.sort((a, b) => a - b)[18], m = or(T.L), i = or(T.I); T.L = []; T.I = []; const kl = s.kalite; if (m > 39) { T.iyi = 0; T.ara = 14; T.dus = (T.dus || 0) + 1; /* yavaşlık hazırlıktaysa piksel azaltmak işe yaramaz */ if (i < m * 0.6 && s.kalite > 0.72) s.kalite = Math.max(0.7, s.kalite * (m > 60 ? 0.78 : 0.88)); else if (b3Kad.n < 2 && b3Kad.sec == null) { b3KademeKoy(b3Kad.n + 1); b3KadYaz(b3Kad.n); s.kalite = Math.max(0.85, s.kalite); T.ara = 30; } else if (i < m * 0.6 && s.kalite > 0.56) s.kalite = 0.55; else if (m > 70) s.yavas = 1; }
  /* saniyede 30 kare: piksel azaltmak akıcılık getiriyorsa öyle kalır, getirmiyorsa (pil tasarrufu gibi) görüntü eski netliğine döner */
  else if (m > 28) { T.iyi = 0; if (!T.otuz && i < m * 0.6 && s.kalite > 0.62) { T.ara = 14; T.dus = (T.dus || 0) + 1; if (!T.den) T.k0 = s.kalite; if (++T.den > 2) { s.kalite = T.k0; T.otuz = 1; } else s.kalite *= 0.86; } }
  else if (m < 21) { if (T.den) { T.tavan = s.kalite; T.den = 0; } if (s.kalite < (T.tavan || 1) && (T.dus || 0) < 4 && ++T.iyi > 5) { T.iyi = 0; s.kalite = Math.min(T.tavan || 1, s.kalite + 0.12); } } if (kl !== s.kalite) s.kirli = Math.max(s.kirli, 2);
}
/* ekran kartı görüntüyü bıraktı. Başka uygulamaya geçildiyse telefonun olağan işidir; değilse görünüm bir düzey hafifler */
document.addEventListener("visibilitychange", () => { b3Kad.gizli = performance.now(); if (!document.hidden && b3S.yok) { if (b3S.yok > 5 && b3Kad.sec !== 3 && !b3Kad.sig) b3PKapali = false; b3S.yok = 0; } });
function b3Birakti() { const t = performance.now(); if (document.hidden || t - b3Kad.gizli < 5000) return; b3Kad.kayip = b3Kad.kayip.filter((x) => t - x < 240000).concat(t); if (b3Kad.n < 2) { b3KademeKoy(b3Kad.n + 1); b3KadYaz(b3Kad.n); } b3S.kalite = Math.min(b3S.kalite, 0.8);
  /* Safari 30 saniyede üçüncü düşüşte açık sayfaları kapatır: ikinciden sonra yarım dakika beklenir, üçüncüde 3B bırakılır */
  b3Kad.bek = t + (b3Kad.kayip.length > 1 ? 32000 : 1800); if (b3Kad.kayip.length > 2) { b3Kad.sig = 1; b3PKapali = true; const kod = b3Kod(); setTimeout(() => { b3MotorSil(); b3Tazele(); b3SigSor(kod, "Telefonun ekran kartı üç boyutlu görünümü üst üste bıraktı."); }, 350); }
}
const b3Kal = () => Math.max(0, b3Kad.bek - performance.now());
/* ---------- çökme sigortası ----------
   3B açıkken küçük bir iz tutulur, düzgün kapanışta silinir. Oyun açılırken iz duruyorsa sayfa 3B'deyken
   tarayıcı tarafından kapatılmıştır: 3B kendiliğinden başlatılmaz, oyuncuya sorulur. */
const B3_IZ = "omur_3b_iz", b3Iz = { ad: "", bas: 0 };
const b3IzSil = () => { try { localStorage.removeItem(B3_IZ); } catch (e) {} };
function b3IzKoy(ad) { if (ad) b3Iz.ad = ad; if (document.hidden) return; const t = Date.now(); b3Iz.bas = b3Iz.bas || t; b3Iz.son = { t, ad: b3Iz.ad, yer: mh3.ac ? "M" : ev3.ac ? "E" : b3M.acik ? "S" : "K", n: b3Kad.n, mb: b3S.M ? Math.round((b3S.M.dokuB || 0) / 1048576) : 0, sn: Math.round((t - b3Iz.bas) / 1000), k: b3Kad.kayip.length }; yaz(B3_IZ, b3Iz.son); }
const b3Kod = (z = b3Iz.son) => (z ? `V${OMUR_SURUM}-${z.yer}-${z.ad}-D${z.n}-${z.mb}MB-${z.sn}sn-K${z.k}` : "yok");
setInterval(() => { if (b3S.M) b3IzKoy(); }, 4000);
addEventListener("pagehide", b3IzSil); document.addEventListener("visibilitychange", () => { if (document.hidden) b3IzSil(); else if (b3S.M) b3IzKoy(); });
const b3SigSor = (kod, neden) => dlgEkle({ b: "3B görünüm kapandı", m: `${neden} Hayatın kayıtlı, oyun düz çizimlerle sürüyor.`, h: `<p class="b3-kod">Sorun kodu: ${esc(kod)}</p>`, s: [{ a: "3B olmadan devam et", ana: 1, direkt: true, d: "Menü, Ayarlar'dan geri açılır", f: () => b3KademeSec(3) }, { a: "En hafif 3B'yi dene", direkt: true, f: () => { const w = b3Kal(); if (w > 1500) tost(`Ekran kartı toparlanıyor, ${Math.ceil(w / 1000)} saniye sürer`); setTimeout(() => b3KademeSec(2), w); } }] }, true);
(function () {
  const k = yukle(B3_KAYIT, {}) || {}, z = yukle(B3_IZ, null), gun = Math.floor(Date.now() / 864e5), L = navigator.locks; b3IzSil();
  /* kilit: oyun başka bir sekmede açıksa iz ona aittir */
  const tut = () => { try { if (L) L.request("omur3b", { ifAvailable: true }, (l) => (l ? new Promise(() => {}) : null)).catch(() => {}); } catch (e) {} };
  if (k.sec === 3) { b3PKapali = true; b3Kad.sec = 3; } if (!z || !(Date.now() - z.t < 240000)) return tut();
  b3PKapali = true; b3Kad.sig = 1; const kes = () => { const c = (gun - (k.cg || 0) < 7 ? k.cok || 0 : 0) + 1; b3Kad.sec = c > 1 || k.sec === 3 ? 3 : null; yaz(B3_KAYIT, { ...k, cok: c, cg: gun, dus: 2, gun, sec: b3Kad.sec }); const g = () => setTimeout(() => b3SigSor(b3Kod(z), "Sayfa az önce kendiliğinden kapandı. Büyük olasılıkla üç boyutlu görünüm telefonunu zorladı."), 500); if (document.readyState === "complete") g(); else addEventListener("load", g); tut(); };
  const birak = () => { b3Kad.sig = 0; b3PKapali = k.sec === 3; b3Tazele(); };
  if (L && L.query) L.query().then((q) => ((q.held || []).some((h) => h.name === "omur3b") ? birak() : kes()), kes); else kes();
})();
/* yarıda kalan yeri kendiliğinden yeniden açar; üst üste olursa oyuncuya sorar */
function b3Yeniden(ad, ac) {
  clearTimeout(b3Yeniden.t); /* oyuncu bu arada başka bir şey açtıysa ya da uyarı duruyorsa üstüne açılmaz */
  const dene = () => { if (document.hidden) return void document.addEventListener("visibilitychange", dene, { once: true }); ac(); };
  if (b3Kad.sig) return; if (b3Kad.kayip.length < 2) return void (b3Yeniden.t = setTimeout(dene, 450 + b3Kal()));
  dlgEkle({ b: `${ad} kapandı`, m: "Telefonun ekran kartı üç boyutlu görünümü bıraktı. Görünümü en hafif düzeye aldım. Arkada açık uygulamaları kapatmak işe yarar.", s: [{ a: "Yeniden aç", ana: 1, direkt: true, f: () => { const w = b3Kal(); if (w > 1500) tost(`Ekran kartı toparlanıyor, ${Math.ceil(w / 1000)} saniye sonra açılacak`); b3Yeniden.t = setTimeout(dene, w + 50); } }, { a: "3B olmadan devam et", direkt: true, f: () => b3KademeSec(3) }, { a: "Şimdi değil", direkt: true, f: () => {} }] });
}
/* yer hiç açılamadıysa nedenini söyler */
const b3Acilamadi = (ad, ac) => b3Kal() ? tost(`Ekran kartı toparlanıyor, ${Math.ceil(b3Kal() / 1000)} saniye sonra dene`) : dlgEkle({ b: `${ad} açılamadı`, m: "Tarayıcı üç boyutlu görünüme şu an izin vermedi. Oyunu kapatıp yeniden açmak çoğu zaman yeter.", s: [{ a: "Yeniden dene", ana: 1, direkt: true, f: ac }, { a: "Şimdi değil", direkt: true, f: () => {} }] });
/* arkaya alınan oyun ekran belleğini boş tutar */
document.addEventListener("visibilitychange", () => { const M = b3S.M; if (document.hidden && M && !M.gl.isContextLost()) { M.boyut(2, 2); M.hafifle(); } });

const B3ST = new Map();
const b3S = { M: undefined, tv: null, K: null, an: "", istek: null, kuruyor: false, el: null, ad: "", don: -0.35, hiz: 0, z: 0, zh: 0, raf: 0, son: 0, bas: 0, kirp: 2.5, gul: 0, gulH: 0, bakis: 0, donus: null, parmak: new Map(), kirli: 9, yavas: 0, kalite: 1, yok: 0 };
const b3SMesgul = () => b3S.odunc || b3S.kuruyor || b3S.parmak.size > 0;
const B3_KAD = { boy: 0, bel: 0.5, yuz: 1, ayak: -1 };
/* ad: sahnenin adı; o: { gor, yas, cins, av: portre ayarları, kad: "boy|bel|yuz", dekor, yedek: 3B yoksa gösterilecek çizim, ust: sahnenin üstüne konacak html } */
function b3Sahne(ad, o) {
  if (!b3Var()) return o.yedek;
  const yeni = !B3ST.has(ad) || b3S.ad !== ad; B3ST.set(ad, o); if (yeni) o.ilk = 1;
  const kd = (k, a) => `<button type="button" data-b3k="${k}">${a}</button>`;
  return `<div class="b3-s b3-${o.dekor || "studyo"}" data-b3s="${ad}" tabindex="0" role="group" aria-label="${esc(o.et || "Üç boyutlu görünüm")}. Çevirmek için sürükle ya da sağ sol okları kullan."><div class="b3-dk" aria-hidden="true"><i></i><u></u></div><div class="b3-kd" role="group" aria-label="Yakınlık">${o.ayak ? kd("ayak", "Ayak") : ""}${kd("boy", "Boydan")}${o.yer || o.odak ? "" : kd("bel", "Belden")}${kd("yuz", o.yakinAd || "Yüz")}</div>${o.ust || ""}<p class="b3-bk" aria-live="polite">Hazırlanıyor</p></div>`;
}
/* ---------- kurma ---------- */
function b3SMotor() {
  if (b3S.M) return b3S.M; if (b3Kal()) { clearTimeout(b3S.bekT); b3S.bekT = setTimeout(b3SBak, b3Kal() + 60); return null; } b3IzKoy("motor"); const c = document.createElement("canvas"); c.className = "b3-tv"; c.width = c.height = 2; const M = b3Motor(c, b3Ay()); if (!M) { /* tarayıcı yeni bir görüntü vermedi: birkaç denemeden sonra düz çizimlere dönülür */ if (++b3S.yok > 5) b3PKapali = true; return null; } b3S.yok = 0; b3S.tv = c; b3S.M = M;
  c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (b3S.M !== M) return; c.remove(); b3S.M = undefined; b3S.K = null; b3S.an = ""; b3S.el = null; b3Birakti(); const g = b3M.acik && b3M.tv === c && b3M.o.kayip; if (g) g(); else setTimeout(b3SBak, 500); }); return M;
}
const b3SKimlik = (t) => JSON.stringify({ ...t, giysi: t.giysi.map((g) => ({ ...g, r: g.u ? g.r : 0 })), gulus: 0 }), b3SYuzsuz = (t) => b3SKimlik({ ...t, yuz: 0 }), b3SSussuz = ({ makyaj, oje, dovme, pirsing, ...t }) => b3SKimlik(t);
/* yalnız renk değiştiyse gövdeyi yeniden kurmaya gerek yok */
function b3SBoya(K, t) {
  for (let i = 0; i < t.giysi.length; i++) {
    const g = t.giysi[i], e = K.t.giysi[i]; if (g.r === e.r) continue; const kl = B3_KALIP[g.t]; if (!kl) continue;
    for (const x of K.parca) { if (x.yer && x.ad === g.t) { if (kl.asil) x.renk2 = [...b3Lin(g.r).map((v) => Math.min(1.4, 0.25 + v)), 0]; else x.renk = [...b3Lin(g.r), 1]; const ds = g.desen || kl.desen; if (ds) x.ekD = b3DesenDoku(b3S.M, ds, g.r, x.yn); } else if ((kl.ek || []).some((e) => ({ kapuson: "kapuson", bogaz: "yaka" })[e] === x.ad)) x.renk = [...b3Lin(g.r), 1]; }
  }
  K.t = t;
}
/* yalnız süs değiştiyse (makyaj, oje, dövme, takı) karakter yeniden kurulmaz */
function b3SSusle(t, an) { const K = b3S.K, M = b3S.M; if (!K || !b3S.an || M.gl.isContextLost() || b3SSussuz(K.t) !== b3SSussuz(t)) return false; K.susle(t); b3S.an = an; b3S.kirli = 3; b3DokuTemizle(M, K.dokular(), 40); b3SusTemizle(M, K.dokular()); return true; }
async function b3SKur() {
  if (b3S.kuruyor) return; b3S.kuruyor = true; const el0 = b3S.el; if (el0 && !b3S.K) el0.classList.add("bekle");
  try { while (b3S.istek) {
    const t = b3S.istek; b3S.istek = null; if (b3S.odunc) break; const M = b3SMotor(); if (!M) break; const an = b3SKimlik(t);
    if (b3S.K && b3S.an === an) { b3SBoya(b3S.K, t); b3S.kirli = 3; continue; } if (b3SSusle(t, an)) continue;
    const agir = setTimeout(() => b3S.el && b3S.el.classList.add("bekle"), 350); let K; try { K = await b3Kur(M, t); } finally { clearTimeout(agir); } if (M !== b3S.M) { b3S.istek = b3S.istek || t; continue; } if (b3S.odunc) { K.sil(); break; }
    const kem = b3Durus(K.isk, 0, {}), o = K.olcu, G = [{ parca: K.parca, kemik: kem }]; b3SZemin(M, K); await M.derlendi(); if (M !== b3S.M) { b3S.istek = b3S.istek || t; continue; } if (!await M.kapanmaS(G, G, [0, o.alt + o.boy / 2, 0], o.boy * 0.56, 40, 0.03, () => M === b3S.M && !b3S.odunc)) { K.sil(); if (M !== b3S.M) b3S.istek = b3S.istek || t; else if (b3S.odunc) break; }
    const es = b3S.K; b3S.K = K; b3S.an = an; if (b3S.yuzT) { const y = b3S.yuzT; if (b3SYuzsuz(y) === b3SYuzsuz(t)) K.yuzle(y); b3S.yuzT = null; } if (es) { es.sil(); b3DokuTemizle(M, K.dokular(), 40); }
    const st_ = B3ST.get(b3S.ad); if (es && st_ && st_.doner && !sakinHareket() && !b3S.yavas) b3S.donus = { t: 0, a: b3S.don }; b3S.gulH = 0.35; b3S.kirli = 3; if (b3S.el) b3S.el.classList.add("hazir"); b3SCal();
  } } catch (e) { if (e.kayip) { b3S.kuruyor = false; if (b3S.M && b3S.M.gl.isContextLost()) return; return void setTimeout(b3SBak, 600); } if (window.b3Izle) console.log("b3 sahne", e.stack); b3S.hata = (b3S.hata || 0) + 1; const el = b3S.el, o = B3ST.get(b3S.ad); if (el && o && !b3S.K) { el.classList.add("yok"); el.querySelector(".b3-bk").textContent = "Görünüm yüklenemedi, internetini kontrol et"; } }
  b3S.kuruyor = false; if (b3S.el) b3S.el.classList.remove("bekle"); if (b3S.istek) b3SKur(); else b3PIsle();
}
/* ayak altındaki gölge */
function b3SZemin(M, K) {
  const g = 25, r = K.olcu.boy * 0.55, V = new Float32Array(g * g * 3), N = V.slice(), U = new Float32Array(g * g * 2), bi = new Uint8Array(g * g * 4), bw = bi.slice(), F = []; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const k = j * g + i, u = (i / (g - 1)) * 2 - 1, v = (j / (g - 1)) * 2 - 1, q = (a) => a * (0.45 + 0.55 * Math.abs(a)); V.set([q(u) * r, K.olcu.alt - 0.015, q(v) * r], k * 3); N[k * 3 + 1] = 1; U.set([q(u), q(v)], k * 2); bi[k * 4] = B3_KEMIK - 1; bw[k * 4] = 255; if (i && j) F.push(k, k - 1, k - g, k - g, k - 1, k - g - 1); }
  const a = M.ag({ p: V, n: N, u: U, bi, bw, idx: Uint16Array.from(F) }), s0 = K.sil; K.parca.push({ ad: "zemin", ag: a, tur: "zemin", golsuz: 1, renk: [0, 0, 0, 1] }); K.sil = () => { s0(); M.silAg(a); };
}
/* ---------- çizim ---------- */
function b3SDondur(K, a) { const c = Math.cos(a), s = Math.sin(a), O = new Float32Array(K.length); for (let i = 0; i < K.length; i += 12) for (let e = 0; e < 4; e++) { const x = K[i + e], z = K[i + 8 + e]; O[i + e] = c * x + s * z; O[i + 4 + e] = K[i + 4 + e]; O[i + 8 + e] = -s * x + c * z; } return O; }
const b3Sar1 = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
/* yakın görünümün odağı: yüz, yüzün bir bölümü (odak) ya da bedenin bir yeri (yer); geçişler yumuşaktır */
const B3_YERBAK = { kol: { bb: 3.1 }, onkol: { bb: 3.3, kol: { ic: 1 } }, onkolD: { bb: 3.3, kol: { ic: 0 } }, bilek: { bb: 2.3, kol: { ic: 1 } }, el: { bb: 2.4, kol: { ic: 0 } }, oje: { bb: 2.5, kol: { ic: 0, kal: 1 }, yer: "el" }, boyun: { bb: 2.7 }, ense: { bb: 2.9 }, baldir: { bb: 4 }, ayak: { bb: 2.6 } };
const B3_ODAK = { goz: [1.75, (o) => o.gozY], dudak: [1.6, (o) => o.ceneY + 0.36 * o.s], burun: [1.8, (o) => (o.gozY + o.ceneY) / 2], yuz: [2.7, (o) => (o.gozY * 1.1 + o.ceneY * 0.9) / 2], kulakL: [1.9, (o) => o.gozY - 0.05 * o.s, -1.6], kulakR: [1.9, (o) => o.gozY - 0.05 * o.s, 1.6] };
function b3SOdak(K, o_, kem0) {
  const o = K.olcu, D = b3S.odak || (b3S.odak = {}); let h, an = "yuz";
  if (o_.yer) { const [yer, s] = o_.yer, B = B3_YERBAK[yer], q = b3YerBak(K, B.yer || yer, s, kem0), c = Math.cos(b3S.don), n = Math.sin(b3S.don); an = yer + (s ? 1 : 0); h = { m: [c * q.m[0] + n * q.m[2], q.m[1], -n * q.m[0] + c * q.m[2]], bb: B.bb * o.s }; if (D.an !== an) b3S.donH = -Math.atan2(q.n[0], q.n[2]) + (B.kol ? 0 : 0.12 * (s ? -1 : 1)); }
  else if (o_.odak && B3_ODAK[o_.odak]) { an = o_.odak; const B = B3_ODAK[an]; h = { m: [0, B[1](o), 0], bb: B[0] * o.s }; if (D.an !== an) b3S.donH = B[2] || (an === "goz" ? -0.12 : -0.2); }
  else h = { m: [0, o.bas[1] - 0.12 * o.s, 0], bb: 3.75 * o.s };
  if (!D.m || D.K !== K.olcu.boy || D.sah !== b3S.ad || sakinHareket()) Object.assign(D, { m: h.m, bb: h.bb }); else { const f = 0.16; D.m = D.m.map((v, e) => v + (h.m[e] - v) * f); D.bb += (h.bb - D.bb) * f; if (Math.abs(h.bb - D.bb) > 0.02 || Math.abs(h.m[1] - D.m[1]) > 0.02) b3S.kirli = Math.max(b3S.kirli, 2); }
  D.an = an; D.K = K.olcu.boy; D.sah = b3S.ad; return D;
}
function b3SCiz(zt) {
  const { M, K, tv, el } = b3S, o = K.olcu, z = b3S.z, dg = b3Sar1(b3S.don), T = K.t, sakin = sakinHareket() || b3S.yavas;
  /* bakış kameraya döner, sırtı dönükken serbest kalır */
  const o_ = B3ST.get(b3S.ad) || {}, Yr = o_.yer, hb = Math.abs(dg) < 1.75 ? Math.max(-0.62, Math.min(0.62, -dg)) : 0; b3S.bakis += (hb - b3S.bakis) * (sakin ? 1 : 0.12);
  const kem0 = b3Durus(K.isk, sakin ? 0 : zt, { bas: [b3S.bakis * 0.72, 0], goz: [b3S.bakis * 0.28, 0], agirlik: T.yas < 3 ? 0.3 : 1, goster: Yr && B3_YERBAK[Yr[0]].kol ? { y: Yr[1] ? ".R" : ".L", ...B3_YERBAK[Yr[0]].kol } : null }), kem = b3SDondur(kem0, b3S.don), od = b3SOdak(K, o_, kem0);
  const en = Math.max(1, el.clientWidth), yk = Math.max(1, el.clientHeight), ac = 0.27, up = o_.ustPay || 0, bb0 = o.boy * (1.17 + up), bb1 = od.bb, ay = Math.max(0, -z), ab = 5.3 * Math.min(1, o.boy / 17) * Math.max(1, (1.22 * yk) / en), bb = bb0 * Math.pow((ay ? ab : bb1) / bb0, ay || z), w = ay ? (bb0 - bb) / (bb0 - ab) : (bb0 - bb) / (bb0 - bb1), y0 = o.alt + o.boy * (0.485 + up / 2), y1 = ay ? o.alt + ab * 0.22 : od.m[1], cy = y0 + (y1 - y0) * w, u = bb / 2 / Math.tan(ac / 2), dar = Math.max(1, (0.62 * yk) / en), e = u * (1 + (dar - 1) * (1 - z) * 0.5), eg = 0.045 + ay * 0.24 + (b3S.egim || 0);
  const x1 = od.m[0] * Math.max(0, z), z1 = od.m[2] * Math.max(0, z);
  const kir = b3S.kirpma > 0 ? Math.sin(Math.min(1, b3S.kirpma) * Math.PI) : 0;
  M.ciz({ parca: K.parca, kemik: kem, d: [kir, Math.max(0, Math.min(1, (T.gulus || 0) + b3S.gul))], goz: [ay * 0.35 + x1, cy + eg * e, Math.cos(eg) * e + z1], hedef: [ay * 0.35 + x1, cy, z1], aci: ac, yakin: e * 0.4, uzak: e * 2, isik: [0.30, 0.60, 0.80], merkez: z > 0.7 ? (Yr ? [x1, y1, z1] : [0, o.bas[1] - 0.92 * o.s, 0]) : [0, o.alt + o.boy / 2, 0], gen: z > 0.7 ? 4.2 * o.s : o.boy * 0.62 });
  el.style.setProperty("--b3z", (z + ay * 2.6).toFixed(3)); el.style.setProperty("--b3a", ay.toFixed(3));
}
function b3SDon(t) {
  b3S.raf = 0; const { el, K } = b3S; if (b3S.odunc || !el || !K || !el.isConnected || document.hidden) return;
  const dt = Math.min(0.1, (t - b3S.son) / 1000 || 0.016), S3 = b3S, sakin = sakinHareket() || S3.yavas, oyna = S3.parmak.size || Math.abs(S3.hiz) > 0.02 || Math.abs(S3.zh - S3.z) > 0.002 || S3.donus || S3.donH != null || S3.kirli > 0;
  if (!oyna && sakin) return; if (!oyna && t - S3.son < 30) return b3SCal(); S3.son = t;
  if (!S3.parmak.size) { S3.don += S3.hiz * dt; S3.hiz *= Math.exp(-dt * 3.2); if (Math.abs(S3.hiz) < 0.02) S3.hiz = 0; }
  if (S3.donH != null) { const f = b3Sar1(S3.donH - S3.don); S3.don += f * (sakin ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(f) < 0.01) S3.donH = null; }
  if (S3.donus) { S3.donus.t += dt / 1.25; const q = Math.min(1, S3.donus.t), k = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; S3.don = S3.donus.a + k * Math.PI * 2; if (q >= 1) { S3.don = S3.donus.a; S3.donus = null; } }
  S3.z += (S3.zh - S3.z) * (sakin ? 1 : 1 - Math.exp(-dt * 7)); S3.bas += dt; S3.gulH = Math.max(0, S3.gulH - dt * 0.16); S3.gul += (S3.gulH - S3.gul) * 0.1;
  if (S3.kirpma > 0) S3.kirpma -= dt * 6.5; else if (S3.bas > S3.kirp) { S3.kirpma = 1; S3.kirp = S3.bas + 2.2 + Math.random() * 3.6; }
  const ay = b3Ay(), dpr = Math.min(window.devicePixelRatio || 1, ay.dpr + 0.4), k = Math.min(1, Math.sqrt(ay.spx / Math.max(1, el.clientWidth * el.clientHeight * dpr * dpr))) * S3.kalite; S3.M.boyut(Math.max(2, Math.round(el.clientWidth * dpr * k)), Math.max(2, Math.round(el.clientHeight * dpr * k)));
  const a = performance.now(); b3SCiz(S3.bas); if (S3.kirli > 0) S3.kirli--; if (oyna) { if (S3.art) b3Tempo(S3, dt * 1000, performance.now() - a); S3.art = 1; } else S3.art = 0;
  b3SCal();
}
const b3SCal = () => { if (!b3S.raf) b3S.raf = requestAnimationFrame(b3SDon); };
/* ---------- sahneyi ekrandaki yerine takma ---------- */
function b3SBak() {
  if (b3S.odunc) return;
  const L = [...document.querySelectorAll("[data-b3s]")].filter((e) => e.getClientRects().length), el = L[L.length - 1];
  if (!el) { if (b3S.el) { b3S.el = null; b3S.ad = ""; clearTimeout(b3S.bos); b3S.bos = setTimeout(() => { if (!b3S.el && b3S.K) { b3S.K.sil(); b3S.K = null; b3S.an = ""; if (b3S.M) { b3DokuTemizle(b3S.M, new Set(), 12); b3S.M.hafifle(); b3S.M.boyut(2, 2); } } }, 12000); } return; }
  const M = b3SMotor(), o = B3ST.get(el.dataset.b3s); if (!M || !o) return; clearTimeout(b3S.bos);
  if (el !== b3S.el) { el.insertBefore(b3S.tv, el.children[1]); b3S.el = el; b3SBagla(el); }
  if (b3S.ad !== el.dataset.b3s || o.ilk) { if (o.ilk || b3S.ad !== el.dataset.b3s) { b3S.zh = b3S.z = B3_KAD[o.kad || "boy"]; b3S.don = -0.35; b3S.hiz = 0; b3S.donus = null; b3S.donH = null; } b3S.ad = el.dataset.b3s; o.ilk = 0; }
  if (o.kadH != null) { b3S.zh = B3_KAD[o.kadH]; o.kadH = null; }
  b3SDugme(); let t; try { t = b3Tarif(JSON.parse(JSON.stringify(o.gor)), o.yas, o.cins, { mutluluk: 68, ...(o.av || {}) }); } catch (e) { if (window.b3Izle) console.log("b3 tarif", e.stack); return; }
  if (o.gor.yz == null) b3Yz(o.gor); const an = b3SKimlik(t); /* tasarım ekranında kaydırıcı oynarken yalnız yüz tazelenir, parmak durunca tam kurulur */ if (o.canli && b3S.K && b3S.an !== an && b3SYuzsuz(b3S.K.t) === b3SYuzsuz(t)) { b3S.K.yuzle(t); if (b3S.kuruyor) b3S.yuzT = t; b3S.an = ""; b3S.kirli = 2; b3SCal(); clearTimeout(b3S.tamT); b3S.tamT = setTimeout(() => { if (b3S.el === el) { b3S.istek = t; b3SKur(); } }, 420); return; }
  if (b3S.K && b3S.an === an) { el.classList.add("hazir"); b3S.K.t.gulus = t.gulus; if (JSON.stringify(b3S.K.t.giysi) !== JSON.stringify(t.giysi)) b3SBoya(b3S.K, t); b3S.kirli = 2; b3SCal(); return; }
  if (b3S.K && !b3S.kuruyor && b3SSusle(t, an)) { el.classList.add("hazir"); b3SCal(); return; }
  if (b3S.K) { el.classList.add("hazir"); b3S.kirli = 1; b3SCal(); } b3S.istek = t; b3SKur();
}
const b3SDugme = () => { if (!b3S.el) return; const k = Object.entries(B3_KAD).sort((a, b) => Math.abs(a[1] - b3S.zh) - Math.abs(b[1] - b3S.zh))[0][0]; b3S.el.querySelectorAll("[data-b3k]").forEach((b) => { const on = b.dataset.b3k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
function b3SBagla(el) {
  const P = b3S.parmak; let sx = 0, st_ = 0, ar = 0, zb = 0; P.clear();
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-b3k]"); if (!b) return; b3S.zh = B3_KAD[b.dataset.b3k]; b3SDugme(); ses("tik"); b3SCal(); });
  el.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; P.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} b3S.hiz = 0; b3S.donus = null; b3S.donH = null; sx = e.clientX; st_ = e.timeStamp; el.classList.add("tut"); if (P.size === 2) { const [a, b] = [...P.values()]; ar = Math.hypot(a[0] - b[0], a[1] - b[1]); zb = b3S.zh; } b3SCal(); });
  el.addEventListener("pointermove", (e) => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 2) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); b3S.zh = Math.max((B3ST.get(b3S.ad) || {}).ayak ? -1 : 0, Math.min(1, zb + Math.log(d / Math.max(20, ar)) * 0.75)); b3SDugme(); } else { const dx = e.clientX - p[0]; p[0] = e.clientX; p[1] = e.clientY; b3S.don += dx * 0.0105; const dt = Math.max(8, e.timeStamp - st_); b3S.hiz = 0.6 * b3S.hiz + 0.4 * ((e.clientX - sx) / dt) * 10.5; sx = e.clientX; st_ = e.timeStamp; } b3S.kirli = Math.max(b3S.kirli, 1); b3SCal(); });
  const bit = (e) => { if (!P.delete(e.pointerId)) return; if (e.timeStamp - st_ > 90) b3S.hiz = 0; b3S.hiz = Math.max(-7, Math.min(7, b3S.hiz)); el.classList.remove("tut"); el.classList.add("dondu"); b3SCal(); }; el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit);
  el.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.altKey) return; e.preventDefault(); b3S.zh = Math.max((B3ST.get(b3S.ad) || {}).ayak ? -1 : 0, Math.min(1, b3S.zh - e.deltaY * 0.004)); b3SDugme(); b3SCal(); }, { passive: false });
  el.addEventListener("keydown", (e) => { if (e.target !== el) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); b3S.hiz = d * 1.6; if (sakinHareket() || b3S.yavas) { b3S.don += d * 0.4; b3S.hiz = 0; } b3S.kirli = 2; b3SCal(); } });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && b3S.el) { b3S.son = performance.now(); b3S.kirli = 2; b3SCal(); } });
window.addEventListener("resize", () => { if (b3S.el) { b3S.kirli = 2; b3SCal(); } });
/* sayfa her yeniden çizildiğinde sahne yerine oturur */
{ const s = document.getElementById("sheet"); if (s && window.MutationObserver) new MutationObserver(() => { if (b3S.el || s.querySelector("[data-b3s]")) b3SBak(); }).observe(s, { childList: true, attributes: true, attributeFilter: ["hidden"] }); }

/* ================= Karakter sayfası ================= */
let b3Kyas = null;
const B3_CAG = [[1, "Bebek"], [7, "Çocuk"], [16, "Genç"], [30, "Yetişkin"], [50, "Orta yaş"], [75, "Yaşlı"]];
function karakterSayfasi(p) {
  const ben = !p, k = p || S, y = b3Kyas == null ? k.yas : b3Kyas, g = JSON.parse(JSON.stringify(k.gor)); if (k.gor.yz == null) k.gor.yz = b3Yz(g); if (y !== k.yas && y < 13) { delete g.giy; delete g.alt; delete g.ayk; delete g.aks; } if (y < 14) { delete g.ortu; }
  const av = ben ? { mutluluk: S.st.mutluluk, kiyafet: y === k.yas ? kiyafetTuru() : null, ...(typeof bedenPortre === "function" && y === k.yas ? bedenPortre() : {}) } : { mutluluk: 45 + (p.yakinlik || 50) * 0.45 }, yas = (v) => act(() => { b3Kyas = v === k.yas ? null : v; ses("tik"); sayfaCiz(true); });
  const cag = [[k.yas, "Şimdi"], ...B3_CAG.filter(([a]) => Math.abs(a - k.yas) > 4)].sort((a, b) => a[0] - b[0]), disari = ben && S.yas >= 13 && !S.hapis && !S.asker && !S.olu, git = (a, d, f) => `<button class="satir yr-b" data-a="${act(f)}"><span class="st-m"><b>${a}</b><small>${d}</small></span></button>`;
  return { b: ben ? "Karakterin" : k.ad, cls: "yr yr-karakter", tabela: [ben ? `${S.ad} ${S.soyad}` : `${p.ad} ${p.soyad || ""}`.trim(), ben ? `${S.yas} yaşında` : `${iliskiAd(p)}, ${p.yas} yaşında`, "aski"], h: `${b3Sahne("kisi", { gor: g, yas: y, cins: k.cins, av, kad: "boy", dekor: "studyo", et: ben ? "Karakterin" : k.ad, yedek: `<div class="gd-dene">${avatar(g, y, k.cins, { ...av, kirp: false, vb: "8 12 84 89", bg: "#3a3148" })}</div>` })}
    <h3>${ben ? "Kendini başka yaşta gör" : "Başka yaşta nasıl olurdu?"}</h3><div class="b3-yas" role="group" aria-label="Yaş">${cag.map(([a, ad]) => `<button class="${a === y ? "on" : ""}" aria-pressed="${a === y}" data-a="${yas(a)}"><b>${ad}</b><small>${a} yaş</small></button>`).join("")}</div>
    ${disari ? `<h3>Görünüşünü değiştir</h3><div class="dv-l">${typeof yuzDuzenle === "function" ? git("Yüzünü düzenle", "Yüz hatların, göz ve ten rengin", yuzDuzenle) : ""}${git("Giyim mağazası", "Dene, beğenirsen al", () => sayfaAc(magazaSayfasi))}${git("Gardırop", "Dolabındaki kıyafetler", () => sayfaAc(gardiropSayfasi))}${git("Kuaför", S.cins === "E" ? "Saç, sakal ve boya" : "Saç, boya ve başörtüsü", () => { kfT = null; sayfaAc(kuaforSayfasi); })}</div>` : ""}` };
}
const b3Kisi = (p) => { b3Kyas = null; sayfaAc(() => karakterSayfasi(p), !p); };
{ const e = document.getElementById("sahne"); if (e) { const f = () => { if (S && !kuyruk.length) b3Kisi(null); }; e.addEventListener("click", f); e.addEventListener("keydown", (x) => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); f(); } }); e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", "Karakterini gör"); } }
