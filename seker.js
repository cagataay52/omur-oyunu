/* ÖMÜR: düşen taşlı slot motoru ve "Şeker Şöleni". 6 sütun, 5 sıra; aynı resimden 8 tane nerede olursa olsun
   öder, kazananlar patlar, üsttekiler düşer. 4 horoz şekeri 10 bedava dönüş açar; orada çarpan topları düşer.
   Motor temaya bakar (SKT); "Şimşek Dağı" aynı motoru simsek.js'teki kendi temasıyla çalıştırır. */

/* ---------- Hesap (çizimden bağımsız) ---------- */
const SK_ODE = [[10, 25, 50], [2.5, 10, 25], [2, 5, 15], [1.5, 2, 12], [1, 1.5, 10], [0.8, 1.2, 8], [0.5, 1, 5], [0.4, 0.9, 4], [0.25, 0.75, 2]];
const SK_HOROZ = 9, SK_TOP = 10, SK_ENCOK = 5000;
/* şeker ağırlıkları; her çevirmede bir şeker "bol" gelir, alttakinin aynısı da gelebilir (makaralar öbeklidir) */
const SK_AGIR = [5.6, 7.6, 8.8, 10, 11.6, 12.8, 14, 15.2, 16.4];
const SK_BOL = { ana: 1.81, cifte: 1.82, bedava: 2.53 }, SK_OBEK = 0.16;
const SK_HP = { ana: 0.0204, cifte: 0.0249, bedava: 0.015 };
const SK_TP = 0.03, SK_CARP = [[2, 26], [3, 20], [4, 13], [5, 12], [6, 8], [8, 7], [10, 6], [12, 4], [15, 3], [20, 2.2], [25, 1.6], [50, 0.7], [100, 0.3]];
const skAg = (L, r) => { let t = 0; for (const x of L) t += x; let q = r() * t; for (let i = 0; i < L.length; i++) { q -= L[i]; if (q <= 0) return i; } return L.length - 1; };
/* bir hücre: { s: şeker, x: çarpan } */
function skHucre(mod, sutun, r, A, T) {
  if (!sutun.some((h) => h && h.s === SK_HOROZ) && r() < T.hp[mod]) return { s: SK_HOROZ };
  if (T.tp[mod] && r() < T.tp[mod]) return { s: SK_TOP, x: T.carp[skAg(T.ca || (T.ca = T.carp.map((x) => x[1])), r)][0] };
  const o = sutun.length && sutun[sutun.length - 1];
  if (o && o.s < 9 && r() < T.obek) return { s: o.s };
  return { s: skAg(A, r) };
}
/* Bir çevirme: adımlar sırayla patlayan şekerleri ve yeni gelenleri tutar. İzgara sütun sütun, 0 en üst sıra. */
const SKT = { ode: SK_ODE, agir: SK_AGIR, bol: SK_BOL, obek: SK_OBEK, hp: SK_HP, tp: { bedava: SK_TP }, carp: SK_CARP, hak: 10 };
function skCevir(mod, r = Math.random, zorla = 0, T = SKT) {
  const bol = Math.floor(r() * 9), A = T.agir.map((a, i) => (i === bol ? a * T.bol[mod] : a));
  const G = Array.from({ length: 6 }, () => { const c = []; for (let y = 0; y < 5; y++) c.push(skHucre(mod, c, r, A, T)); return c; });
  if (zorla) { const L = [0, 1, 2, 3, 4, 5].sort(() => r() - 0.5).slice(0, zorla); G.forEach((c, i) => { const v = c.findIndex((h) => h.s === SK_HOROZ); if (L.includes(i)) { if (v < 0) c[Math.floor(r() * 5)] = { s: SK_HOROZ }; } else if (v >= 0) c[v] = { s: 8 }; }); }
  const ilk = G.map((c) => c.slice()), adim = [];
  let top = 0;
  for (let n = 0; n < 60; n++) {
    const say = Array(9).fill(0);
    for (const c of G) for (const h of c) if (h.s < 9) say[h.s]++;
    const kaz = [];
    say.forEach((n, s) => { if (n >= 8) kaz.push({ s, n, k: T.ode[s][n >= 12 ? 2 : n >= 10 ? 1 : 0] }); });
    if (!kaz.length) break;
    const v = new Set(kaz.map((q) => q.s)), sil = [], yeni = [];
    let k = 0; for (const q of kaz) k += q.k;
    top += k;
    G.forEach((c, x) => {
      const kal = []; c.forEach((h, y) => { if (v.has(h.s)) sil.push([x, y]); else kal.push(h); });
      const e = 5 - kal.length, ek = [];
      for (let i = 0; i < e; i++) { const h = skHucre(mod, [...kal, ...ek], r, A, T); ek.push(h); }
      yeni.push(ek); G[x] = [...ek, ...kal];
    });
    adim.push({ kaz, k, sil, yeni });
  }
  let horoz = 0, carp = 0;
  for (const c of G) for (const h of c) { if (h.s === SK_HOROZ) horoz++; else if (h.s === SK_TOP) carp += h.x; }
  const hk = mod !== "bedava" ? (horoz >= 6 ? 100 : horoz === 5 ? 5 : horoz === 4 ? 3 : 0) : 0;
  return { ilk, adim, son: G, top, horoz, carp, hk, kat: top * (top && carp ? carp : 1) + hk };
}
/* Bedava dönüşlerin tamamı baştan çekilir: oyun yarıda kapansa bile kazanç hesaptadır */
function skBedava(r = Math.random, tema = SKT) {
  const T = []; let hak = tema.hak, top = 0, bir = 0;
  while (T.length < hak && T.length < 60) {
    const c = skCevir("bedava", r, 0, tema);
    if (c.horoz >= 3) { hak += 5; c.ek = 5; }
    // çarpanı biriktiren tema: kazançlı dönüşte düşen küreler toplama eklenir, toplam o dönüşü çarpar
    if (tema.birik) { c.once = bir; if (c.top && c.carp) { bir += c.carp; c.kat = c.top * bir; } c.bir = bir; }
    if (top + c.kat >= SK_ENCOK) { c.kat = Math.max(0, SK_ENCOK - top); c.dolu = 1; }
    top += c.kat; c.birikim = top; T.push(c);
    if (c.dolu) break;
  }
  return { T, hak: T.length, top };
}

/* ---------- Ekran ---------- */
const SK_BAHIS = [20, 40, 100, 200, 400, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
const SK_RENK = [["#ff4fa0", "#ffc1e0"], ["#a94df5", "#e6c0ff"], ["#3ecf4a", "#d2ffcb"], ["#2ba6ff", "#d3f1ff"], ["#e8242f", "#ffb0a4"], ["#ff8a00", "#ffe1a0"], ["#f7283f", "#7bea6b"], ["#6a3df0", "#c9b4ff"], ["#ffd21c", "#fff6a8"], ["#ff3b2e", "#ffd03a"], ["#fff", "#ffd03a"]];
const SK_BUYUK = [[100, "Efsane!"], [50, "Muhteşem!"], [25, "Harika!"], [10, "Tatlı kazanç"]];
const skBahisler = () => SK_BAHIS.filter((b) => b <= 20000 || kzKur().ciro >= 2e6);
Object.assign(SKT, {
  id: "sk", oyun: "seker", ad: "Şeker Şöleni", cls: "kz-sk", rozet: "sekerci", tane: "horoz şekeri", yazi: KZ_LIL, renk: SK_RENK, buyuk: SK_BUYUK, adlar: SK_AD, svg: SK_SVG, zemin: skDiyar, top: () => 10,
  ust: () => `<div class="sk-tab" aria-hidden="true"><b>${NF.format(SK_ENCOK)} kata</b> kadar kazan</div>`,
  basla: "Aynı şekerden 8 tane gelsin, yeter", sans: ["Bol şans!", "Şekerler geliyor", "Hadi bakalım"], yok: ["Bu kez olmadı", "Az kalmıştı", "Bir dahaki sefere", "Şekerler naz yapıyor"], cifteAc: "Horoz şekeri gelme şansı iki katına çıktı",
  bonusM: "Çarpan topları düştüğünde kazancın katlanır. Üç horoz beş dönüş daha verir.", yaziR: ["#8a0f5c", "#fffbd0", "#ffc62b"], topR: "#6a0b52",
  kural: (m, o) => [`<img src="${skKucuk(m, 9)}" alt=""> Dört horoz şekeri ${o(3)}, beşi ${o(5)}, altısı ${o(100)} öder ve 10 bedava dönüş açar. Bedava dönüşte üç horoz 5 dönüş daha ekler.`, `<img src="${skKucuk(m, 10)}" alt=""> Çarpan topu yalnız bedava dönüşte düşer, 2 ile 100 arası. O dönüşün kazancı topların toplamıyla çarpılır.`, "Kazanan şekerler patlar, üsttekiler düşer. Yeni kazanç çıktıkça sürer."],
  geri: "96,8",
});
const skA = (T) => { const a = kzAyar(T.id, { b: 3, c: 0, h: 0 }); a.b = Math.min(a.b, skBahisler().length - 1); return a; };
const skBah = (T) => skBahisler()[skA(T).b];
const skTutar = (T) => Math.round(skBah(T) * (skA(T).c ? 1.25 : 1));

const sekerSayfasi = () => skSayfa(SKT);
function skSayfa(T) {
  kzAcik = true; kzYazi();
  return { b: T.ad, cls: "yr yr-kz " + T.cls, bagla: (el) => skKur(el, T), h: `<div class="sk-sahne">
    <div class="sk-ar" aria-hidden="true"><i>${T.zemin(0)}</i><i class="gece">${T.zemin(1)}</i></div>
    ${T.ust()}
    <div class="sk-kasa"><canvas id="sk-cv" role="img" aria-label="Altı sütun, beş sıra resim"></canvas></div>
    <div class="sk-serit" id="sk-ser" aria-live="polite"></div>
    <div class="sk-alt"><div class="sk-ek"><button data-k="al" class="sk-al"><small>Bonus al</small><b id="sk-alt"></b></button><button data-k="cifte" class="sk-cf" role="switch"><span><small>Çifte şans</small><b id="sk-cft"></b></span><i></i></button><span class="sk-byk">Bedava dönüş <b id="sk-kal">${T.hak}</b></span><span class="sk-byk">Toplam <b id="sk-top">₺0</b></span><button data-k="atla" class="sk-atla">Sonuca geç</button></div>
      <div class="sk-kum"><span class="sk-yan"><button class="kz-ik" data-k="bilgi" aria-label="Ödeme tablosu ve kurallar">${KZ_IK.bilgi}</button>${kzSesDug()}</span><button class="sk-pm" data-k="eksi" aria-label="Bahsi azalt">${KZ_IK.eksi}</button><button class="sk-cv" data-k="cevir" aria-label="Çevir">${KZ_IK.cevir}</button><button class="sk-pm" data-k="arti" aria-label="Bahsi artır">${KZ_IK.arti}</button><span class="sk-yan"><button class="kz-ik" data-k="hizli" aria-label="Hızlı oyun">${KZ_IK.hizli}</button><button class="kz-ik" data-k="oto" aria-label="Otomatik oyun">${KZ_IK.oto}</button></span></div></div>
    <div class="sk-bil"><span>Bakiye <b id="sk-bak"></b></span><span>Bahis <b id="sk-bah"></b></span></div>
    <canvas class="kz-yag" id="sk-yag" aria-hidden="true"></canvas><div id="sk-kut"></div></div>` };
}

function skKur(el, T) {
  const sahne = el.querySelector(".sk-sahne"), q = (s) => sahne.querySelector(s), cv = q("#sk-cv"), m = kzSaat(sahne);
  const gen = Math.min(sahne.clientWidth - 20, 560), yuk = sahne.clientHeight - (sahne.clientHeight < 640 ? 268 : 306), C0 = Math.floor(Math.min(gen / 6, Math.max(210, yuk) / 5)); let C = C0;
  // düğmeler ekranda kalana kadar ızgarayı küçült
  for (; C > 34; C--) { sahne.style.setProperty("--c", C + "px"); cv.style.width = C * 6 + "px"; cv.style.height = C * 5 + "px"; if (sahne.scrollHeight <= sahne.clientHeight) break; }
  const W = C * 6, H = C * 5, c = kzTuval(cv, W, H);
  Object.assign(m, { T, S: [], q, sahne, c, C, W, H, gor: S.para, P: [], Y: [], isik: -1, img: [], oto: 0, is_: 0, bosK: 0 });
  Promise.all(T.svg.map((f, i) => kzResim(T.id + i, f, C * 1.16))).then((L) => { m.img = L; });
  const D = skCevir("ana", Math.random, 0, T); m.G = D.son.map((k) => k.map((h) => skTas(h)));
  m.her = (d) => skCiz(m, d);
  sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b && !b.closest(".kz-pano")) skTus(m, b.dataset.k, b); else if (m.is_ && e.target.closest(".sk-kasa, .sk-kut")) m.gec = 1; });
  // ortadaki kutu ve "dokununca geç"
  m.kutu = (h) => { m.kutN = (m.kutN || 0) + 1; q("#sk-kut").innerHTML = h ? `<div class="sk-kut">${h}</div>` : ""; };
  /* süre dolunca ya da kutuya dokununca biter. tut: kutu ekranda kalır. Eski bir bekleyiş sonradan açılan kutuyu kapatmaz. */
  m.dokun = (ms, tut) => new Promise((ok) => { const n = m.kutN; let b = 0; const bit = () => { if (b) return; b = 1; sahne.removeEventListener("click", tik); if (!tut && !m.olu && m.kutN === n) m.kutu(""); ok(); }, t0 = m.t, tik = (e) => { if (m.t - t0 > 220 && e.target.closest(".sk-kut")) bit(); }; sahne.addEventListener("click", tik); m.bekle(ms, true).then(bit); });
  if (T.kur) T.kur(m);
  skYaz(m); m.serit(T.basla);
}
const skTas = (h, y = 0) => ({ s: h.s, x: h.x, y, sx: 1, sy: 1, a: 1, g: 0, r: 0, f: Math.random() * 6.28 });
function skYaz(m) {
  const a = skA(m.T), q = m.q, b = skBah(m.T);
  q("#sk-bak").textContent = kzTL(m.gor); q("#sk-bah").textContent = kzTL(skTutar(m.T));
  q("#sk-alt").textContent = kzTL(b * 100); q("#sk-cft").textContent = `Bahis ${kzTL(Math.round(b * 1.25))}`;
  const cf = q(".sk-cf"); cf.classList.toggle("on", !!a.c); cf.setAttribute("aria-checked", !!a.c);
  q('[data-k="hizli"]').classList.toggle("on", !!a.h); q('[data-k="hizli"]').setAttribute("aria-pressed", !!a.h);
  const mes = !!m.is_ || !!m.oto, cd = q(".sk-cv"); cd.classList.toggle("don", !!m.is_ && !m.oto); cd.innerHTML = m.oto ? `${KZ_IK.dur}<em>${m.oto}</em>` : KZ_IK.cevir; cd.setAttribute("aria-label", m.oto ? "Otomatik oyunu durdur" : "Çevir");
  for (const k of ["al", "cifte", "eksi", "arti", "oto"]) q(`[data-k="${k}"]`).setAttribute("aria-disabled", mes || (k === "al" && S.para < b * 100) || (k === "eksi" && !a.b) || (k === "arti" && a.b >= skBahisler().length - 1));
  m.serit = (h) => { q("#sk-ser").innerHTML = /^<(span|b)/.test(h) ? h : `<span>${h}</span>`; };
}
function skTus(m, k, b) {
  const a = skA(m.T);
  if (k === "ses") return kzSesDegis(b);
  if (k === "atla") { if (!m.bon || m.atla) return; m.atla = 1; m.gec = 1; m.hiz = 9; kzSes("tik"); return m.serit("Sonuca geçiliyor"); } // uzun bonus beklenmek zorunda değil
  if (k === "hizli") { a.h = a.h ? 0 : 1; kzSes("tik"); return skYaz(m); }
  if (k === "cevir") { if (m.oto) { m.oto = 0; return skYaz(m); } if (m.is_) { m.gec = 1; return; } return skBasla(m); }
  if (k === "bilgi") return skTablo(m);
  if (m.is_ || m.oto || b.getAttribute("aria-disabled") === "true") { if (k === "al" && !m.is_) m.serit("Bonus için bakiyen yetmiyor"); return; }
  if (k === "eksi" || k === "arti") { a.b = kis(a.b + (k === "arti" ? 1 : -1), 0, skBahisler().length - 1); kzSes("tik"); return skYaz(m); }
  if (k === "cifte") { a.c = a.c ? 0 : 1; kzSes("tik"); m.serit(a.c ? m.T.cifteAc : "Çifte şans kapandı"); return skYaz(m); }
  if (k === "al") return kzPano(m.sahne, "Bonus al", `<img class="sk-pimg" src="${m.img[9] ? m.img[9].toDataURL() : ""}" alt=""><p>En az dört ${m.T.tane} düşer, <b>${m.T.hak} bedava dönüş</b> başlar.</p><p class="sk-ucret">${kzTL(skBah(m.T) * 100)}</p>`, [["Vazgeç"], ["Satın al", () => skBasla(m, "al"), "ana"]]);
  if (k === "oto") return kzPano(m.sahne, "Otomatik oyun", `<p>Kaç kez çevrilsin? İstediğin an durdurabilirsin.</p>`, [10, 25, 50, 100].map((n) => [`${n} kez`, () => { m.oto = n; skBasla(m); }]).concat([["Vazgeç"]]));
}
/* gösterim bir yerde bozulursa sonuç zaten hesaptadır: ekran toparlanır, oyun sürer */
async function skBasla(m, tur) {
  if (m.is_) return;
  try { await skOyna(m, tur); } catch (e) {
    console.error(e); if (m.olu) return;
    m.kutu(""); m.isik = -1; m.P = []; m.Y = []; if (m.sahne.classList.contains("gece")) { m.sahne.classList.remove("gece"); try { if (m.T.geceBit) m.T.geceBit(m); } catch (h) {} }
    m.G = skCevir("ana", Math.random, 0, m.T).son.map((k) => k.map((h) => skTas(h))); m.oto = 0; m.is_ = 0; m.gor = S.para; skYaz(m); m.serit(m.T.basla);
  }
}
const skHiz = (m) => (skA(m.T).h ? 2.1 : 1) * (sakinHareket() ? 2 : 1);
async function skOyna(m, tur) {
  const T = m.T, a = skA(T), b = skBah(T), uc = tur === "al" ? b * 100 : skTutar(T);
  if (S.olu || S.para < uc) { m.oto = 0; skYaz(m); m.serit("Bakiyen bu bahse yetmiyor"); kzSes("yok"); return; }
  const R = skCevir(tur === "al" ? "ana" : a.c ? "cifte" : "ana", Math.random, tur === "al" ? (sans(0.06) ? 5 : 4) : 0, T); if (tur === "al") { R.kat -= R.hk; R.hk = 0; }
  const B = R.horoz >= 4 ? skBedava(Math.random, T) : null, kaz = Math.round(b * Math.min(SK_ENCOK, R.kat + (B ? B.top : 0)));
  const once = S.para; kzHesap(T.oyun, uc, kaz); // sonuç baştan hesaba geçer; ekran sonradan gösterir
  m.is_ = 1; m.gec = 0; m.b = b; m.kz = 0; if (m.oto) m.oto--;
  m.hiz = skHiz(m); m.bon = m.atla = 0;
  m.gor = once - uc; skYaz(m); m.serit(sec(T.sans));
  await skTur(m, R, 4);
  if (B && !m.olu) await skBonus(m, B);
  if (m.olu) return;
  if (kaz >= b * 100) rozetVer(T.rozet);
  const t = T.buyuk.find((x) => kaz >= b * x[0]);
  if (t && !B) await skKutla(m, t[1], kaz);
  if (kaz) { kzSes("para"); m.serit(`<span>Kazanç</span><b class="bk">${kzTL(kaz)}</b>`); }
  else m.serit(sec(T.yok));
  const g = m.gor; m.gor = S.para; kzSay(m, m.q("#sk-bak"), g, m.gor, 500);
  if (m.oto) await m.bekle(kaz ? 650 : 280);
  m.is_ = 0; skYaz(m); m.serit(m.q("#sk-ser").innerHTML);
  if (m.oto && !m.olu) skBasla(m);
}

/* ---------- Bir çevirmenin gösterimi ---------- */
const skInis = (h, a, b) => (t) => { const k = 0.7; if (t < k) { h.y = a + (b - a) * (t / k) * (t / k); h.sx = 0.96; h.sy = 1.05; } else { const z = Math.sin(((t - k) / (1 - k)) * Math.PI); h.y = b - z * 0.05; h.sy = 1 - z * 0.15; h.sx = 1 + z * 0.1; } if (t >= 1) { h.y = b; h.sx = h.sy = 1; } };
async function skTur(m, R, esik) {
  const T0 = m.T, RK = T0.renk;
  const hz = () => (m.gec ? 3.2 : 1);
  kzSes("don");
  // eskiler aşağı dökülür
  const eski = m.G; await Promise.all(eski.flatMap((k, x) => k.map((h, y) => { const a = h.y; return m.oyna(230, (t) => { h.y = a + t * t * 6.2; }, x * 38 + (4 - y) * 18); })));
  if (m.olu) return;
  m.G = R.ilk.map((k) => k.map((h) => skTas(h, -7)));
  let say = 0, ek = 0; const isler = [];
  m.G.forEach((k, x) => {
    if (say >= esik - 1 && x > 0 && !m.gec) { ek += 620; const e = ek; isler.push(m.oyna(1, null, x * 62 + e - 560).then(() => { if (m.olu) return; m.isik = x; kzSes("gerilim"); })); }
    const gc = x * 62 + ek;
    k.forEach((h, y) => { const s = h.s === SK_HOROZ ? ++say : 0; isler.push(m.oyna(430 / hz(), skInis(h, -6.4 + y, 0), gc + (4 - y) * 34).then(() => { if (m.olu) return; if (s) { kzSes("horoz", s); h.p = 1; skParca(m, x, y, 10, RK[9]); m.oyna(420, (t) => { h.g = Math.sin(t * Math.PI); h.sx = h.sy = 1 + 0.22 * Math.sin(t * Math.PI); }); } else if (h.s === SK_TOP) { kzSes("horoz", 3); if (T0.dustu) T0.dustu(m, h, x, y); } else if (y === 4) kzSes("dus", x); })); });
  });
  await Promise.all(isler); m.isik = -1;
  // patlamalar
  let n = 0, tur = 0;
  for (const A of R.adim) {
    if (m.olu) return;
    const v = new Set(A.kaz.map((z) => z.s)), L = []; m.G.forEach((k, x) => k.forEach((h, y) => { if (v.has(h.s)) L.push([h, x, y]); }));
    await m.bekle(90 / hz()); kzSes("kazan", n);
    const once = m.kz; tur += A.k; m.kz += Math.round(A.k * m.b);
    m.serit(A.kaz.map((z) => `<span class="sk-od">${z.n}<img src="${skKucuk(m, z.s)}" alt="${T0.adlar[z.s]}"> ${kzTL(Math.round(z.k * m.b))}</span>`).join("") + `<b class="bk" id="sk-kz"></b>`); kzSay(m, m.q("#sk-kz"), once, m.kz, 380);
    for (const z of A.kaz) { const Q = L.filter((e) => e[0].s === z.s); skYazi(m, kzTL(Math.round(z.k * m.b)), Q.reduce((a, e) => a + e[1], 0) / Q.length, Q.reduce((a, e) => a + e[2], 0) / Q.length); }
    await m.oyna(560 / hz(), (t) => { for (const [h] of L) { const s = Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5); h.g = s; h.sx = h.sy = 1 + 0.13 * s + 0.045 * Math.sin(t * 26); h.r = Math.sin(t * 20 + h.f) * 0.06; } });
    if (m.olu) return;
    kzSes("pat", n);
    for (const [h, x, y] of L) skParca(m, x, y, sakinHareket() ? 2 : 9, RK[h.s]);
    await m.oyna(170 / hz(), (t) => { for (const [h] of L) { h.sx = h.sy = 1.13 + t * 0.4; h.a = 1 - t; } });
    if (m.olu) return;
    // düşme
    const D = []; m.G = m.G.map((k, x) => {
      const kal = k.filter((h) => !v.has(h.s)), Y = A.yeni[x].map((h) => skTas(h, 0)), yeni = [...Y, ...kal], e = Y.length;
      yeni.forEach((h, y) => { h.g = 0; const a = y < e ? -e - 0.6 : -(y - k.indexOf(h)); if (a) { h.y = a; D.push(m.oyna((250 + Math.abs(a) * 45) / hz(), skInis(h, a, 0), x * 22 + (4 - y) * 16).then(() => { if (m.olu) return; if (h.s === SK_HOROZ && y < e) kzSes("horoz", 2); else if (h.s === SK_TOP && y < e) { kzSes("horoz", 3); if (T0.dustu) T0.dustu(m, h, x, y); } else if (y === 4 || y === e - 1) kzSes("dus", x); })); } });
      return yeni;
    });
    await Promise.all(D); n++;
  }
  if (m.olu) return;
  // çarpan topları
  if (tur && R.carp) {
    const T = []; m.G.forEach((k, x) => k.forEach((h, y) => { if (h.s === SK_TOP) T.push([h, x, y]); })); let c = 0; const taban = m.kz - (m.kzTaban || 0);
    for (const [h, x, y] of T) { kzSes("horoz", Math.min(9, 2 + c / 6)); skParca(m, x, y, 14, RK[10]); c += h.x; m.serit(`<span class="sk-od">${kzTL(taban)}</span><b class="bk">×${c}</b>`); await m.oyna(430 / hz(), (t) => { const s = Math.sin(t * Math.PI); h.g = s; h.sx = h.sy = 1 + 0.35 * s; }); if (m.olu) return; }
    if (R.once != null) { if (T0.birikti) await T0.birikti(m, R); if (m.olu) return; } const son = (m.kzTaban || 0) + Math.round((R.kat - R.hk) * m.b); m.serit(`<span class="sk-od">${kzTL(taban)} × ${R.bir || R.carp}</span><b class="bk" id="sk-kz"></b>`); await kzSay(m, m.q("#sk-kz"), taban, son - (m.kzTaban || 0), 700); m.kz = son;
  }
  if (R.hk) { m.kz += R.hk * m.b; m.serit(`<span class="sk-od">${R.horoz}<img src="${skKucuk(m, 9)}" alt="${T0.tane}"></span><b class="bk">${kzTL(R.hk * m.b)}</b>`); }
  if (R.horoz >= esik) { if (T0.cagir) T0.cagir(m); const L = m.G.flat().filter((h) => h.s === SK_HOROZ); kzSes("buyuk"); await m.oyna(1300, (t) => { for (const h of L) { h.g = 1; h.sx = h.sy = 1.12 + 0.14 * Math.sin(t * 18); h.r = Math.sin(t * 14) * 0.16; } }); for (const h of L) { h.sx = h.sy = 1; h.r = 0; h.g = 0.4; } }
}
async function skBonus(m, B) {
  m.kutu(`<div class="sk-kart"><img src="${m.img[9].toDataURL()}" alt=""><b>${m.T.hak} bedava dönüş</b><p>${m.T.bonusM}</p><button class="sk-bas" data-g>Başla</button></div>`); await m.dokun(m.oto ? 2200 : 6000); if (m.olu) return;
  m.sahne.classList.add("gece"); m.bon = 1; m.atla = 0; if (m.T.geceBasla) m.T.geceBasla(m); let kal = m.T.hak, top = 0; m.q("#sk-kal").textContent = kal; m.q("#sk-top").textContent = kzTL(0); m.kzTaban = 0; const ilk = m.kz;
  for (const R of B.T) {
    if (m.atla) break; kal--; m.q("#sk-kal").textContent = kal; m.kz = 0; m.gec = 0; m.serit("Bedava dönüş");
    await skTur(m, R, 3); if (m.olu) return; if (m.atla) break;
    const y = Math.round(R.birikim * m.b); if (y !== top) { await kzSay(m, m.q("#sk-top"), top, y, 420); top = y; const t = m.T.buyuk.find((x) => R.kat >= x[0] && x[0] >= 25); if (t) await skKutla(m, t[1], Math.round(R.kat * m.b)); }
    if (R.ek) { kal += R.ek; m.q("#sk-kal").textContent = kal; m.kutu('<div class="sk-kart kc"><b>+5 dönüş</b></div>'); kzSes("buyuk"); await m.dokun(1300); }
    if (m.olu) return; await m.bekle(R.kat ? 420 : 200);
  }
  if (m.olu) return; m.bon = 0; m.kz = ilk; if (m.atla) m.q("#sk-top").textContent = kzTL(Math.round(B.top * m.b)); m.hiz = skHiz(m);
  m.sahne.classList.remove("gece"); if (m.T.geceBit) m.T.geceBit(m);
  await skKutla(m, "Bonus bitti", Math.round(B.top * m.b), `${B.T.length} dönüşte bahsinin ${NF1.format(B.top)} katı`);
}
async function skKutla(m, ad, n, alt) {
  m.gec = 0; m.kutu(`<div class="sk-buyuk"><b>${ad}</b><strong id="sk-bz">₺0</strong>${alt ? `<small>${alt}</small>` : ""}</div>`); kzSes("buyuk");
  const ms = Math.min(3600, 1500 + (n / m.b) * 12); if (!sakinHareket()) kzYagmur(m, m.q("#sk-yag"), m.img.slice(0, 9), ms + 1400, 54);
  // ilk dokunuş sayacı bitirir, ikincisi kutuyu kapatır
  const el = m.q("#sk-bz"); let bitti = 0; m.oyna(ms, (t) => { if (!bitti) el.textContent = kzTL(n * kzYum(t)); }, 0, true); await m.dokun(ms, true); bitti = 1; if (m.olu) return; el.textContent = kzTL(n); kzSes("para"); await m.dokun(1300);
}

/* ---------- Tuval ---------- */
const skKucuk = (m, s) => { m.kc = m.kc || {}; return m.kc[s] || (m.img[s] ? (m.kc[s] = m.img[s].toDataURL()) : ""); };
function skParca(m, x, y, n, R) {
  if (m.P.length > 340) return; const C = m.C;
  m.P.push({ x: (x + 0.5) * C, y: (y + 0.5) * C, vx: 0, vy: 0, r: C * 0.3, t: 0, ms: 260, h: 1, c: R[1] });
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = C * (0.0016 + Math.random() * 0.0042); m.P.push({ x: (x + 0.5) * C, y: (y + 0.5) * C, vx: Math.cos(a) * v, vy: Math.sin(a) * v - C * 0.0018, r: C * (0.035 + Math.random() * 0.075), t: 0, ms: 420 + Math.random() * 420, c: R[i % 2], d: Math.random() * 6, k: i % 3 }); }
}
function skYazi(m, a, x, y) { m.Y.push({ a, x: (x + 0.5) * m.C, y: (y + 0.5) * m.C, t: 0, ms: 1100 }); }
function skCiz(m, d) {
  /* boşta beklerken iki karede bir çizmek yeter: pil ve ısı */
  if (m.is_ || m.P.length || m.Y.length || m.isik >= 0) m.bosK = 0; else if (++m.bosK > 30 && m.bosK % 2) { m.bosD = d; return; }
  d += m.bosD || 0; m.bosD = 0;
  const { c, C, W, H } = m; c.clearRect(0, 0, W, H);
  if (m.img.length < m.T.svg.length) return;
  if (m.isik >= 0) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,240,150,.1)"); g.addColorStop(0.5, "rgba(255,226,90,.75)"); g.addColorStop(1, "rgba(255,240,150,.1)"); c.globalAlpha = 0.6 + 0.4 * Math.sin(m.t / 70); c.fillStyle = g; c.fillRect(m.isik * C, 0, C, H); c.globalAlpha = 1; }
  const ust = [];
  const bas = (h, x, y) => {
    const X = (x + 0.5) * C, Y = (y + h.y + 0.5) * C, b = C * 1.0; if (Y < -C || Y > H + C) return;
    if (h.g > 0.02) { const r = C * 0.78, g = c.createRadialGradient(X, Y, C * 0.1, X, Y, r); g.addColorStop(0, `rgba(255,255,255,${0.95 * h.g * h.a})`); g.addColorStop(0.5, `rgba(255,232,110,${0.7 * h.g * h.a})`); g.addColorStop(1, "rgba(255,210,60,0)"); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
    const sal = (h.s === SK_HOROZ && !m.is_ ? Math.sin(m.t / 380 + h.f) * 0.07 : 0) + h.r;
    c.save(); c.globalAlpha = Math.max(0, h.a); c.translate(X, Y + (1 - h.sy) * C * 0.42); if (sal) c.rotate(sal); c.scale(h.sx, h.sy); c.drawImage(m.img[h.s === SK_TOP ? m.T.top(h.x) : h.s], -b / 2, -b / 2, b, b);
    if (h.s === SK_TOP) { c.font = `${m.T.kal || ""} ${Math.round(C * (h.x > 99 ? 0.27 : h.x > 9 ? 0.32 : 0.4))}px ${m.T.yazi}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = C * 0.11; c.strokeStyle = m.T.topR; c.strokeText("×" + h.x, 0, C * 0.03); c.fillStyle = "#fff"; c.fillText("×" + h.x, 0, C * 0.03); }
    c.restore();
  };
  m.G.forEach((k, x) => k.forEach((h, y) => (h.g > 0.02 ? ust.push([h, x, y]) : bas(h, x, y)))); for (const u of ust) bas(...u);
  if (m.T.ciz) m.T.ciz(m, d);
  m.P = m.P.filter((p) => { p.t += d; if (p.t >= p.ms) return false; const t = p.t / p.ms; if (p.h) { c.globalAlpha = 0.9 * (1 - t); c.strokeStyle = p.c; c.lineWidth = C * 0.09 * (1 - t); c.beginPath(); c.arc(p.x, p.y, p.r + C * 0.42 * t, 0, 6.29); c.stroke(); return true; }
    p.vy += C * 0.0000135 * d; p.x += p.vx * d; p.y += p.vy * d; c.globalAlpha = 1 - t * t; c.fillStyle = p.c; c.beginPath(); if (p.k === 2) { c.save(); c.translate(p.x, p.y); c.rotate(p.d + t * 7); c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); c.restore(); } else { c.arc(p.x, p.y, p.r * (1 - t * 0.5), 0, 6.29); c.fill(); } return true; });
  c.globalAlpha = 1;
  m.Y = m.Y.filter((y) => { y.t += d; if (y.t >= y.ms) return false; const t = y.t / y.ms, s = t < 0.18 ? kzSeker(t / 0.18) : 1; c.save(); c.globalAlpha = t > 0.75 ? (1 - t) / 0.25 : 1; c.font = `800 ${Math.round(C * 0.5)}px ${m.T.yazi}`; const g = c.measureText(y.a).width / 2 + 6; c.translate(Math.max(g, Math.min(W - g, y.x)), Math.max(C * 0.4, y.y - t * C * 0.7)); c.scale(s, s); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = C * 0.16; c.strokeStyle = m.T.yaziR[0]; c.strokeText(y.a, 0, 0); const r = c.createLinearGradient(0, -C * 0.22, 0, C * 0.22); r.addColorStop(0, m.T.yaziR[1]); r.addColorStop(1, m.T.yaziR[2]); c.fillStyle = r; c.fillText(y.a, 0, 0); c.restore(); return true; });
  c.globalAlpha = 1;
}
function skTablo(m) {
  const T = m.T, b = skBah(T), o = (k) => kzTL(Math.round(k * b));
  kzPano(m.sahne, "Ödeme tablosu", `<p>Bahsin ${kzTL(b)} iken:</p><div class="sk-tb">${T.ode.map((k, i) => `<div><img src="${skKucuk(m, i)}" alt="${T.adlar[i]}"><span><i>12+</i>${o(k[2])}</span><span><i>10–11</i>${o(k[1])}</span><span><i>8–9</i>${o(k[0])}</span></div>`).join("")}</div>
    ${kzKural([...T.kural(m, o), "Çifte şans bahsi dörtte bir artırır, bedava dönüş şansını iki katına çıkarır.", `Bir çevirmede en çok bahsin ${NF.format(SK_ENCOK)} katı kazanılır.`, `Makine uzun vadede yatırılan her 100 liranın yaklaşık ${T.geri} lirasını geri verir. Kalan kasanındır.`])}`);
}
