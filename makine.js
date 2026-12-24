/* ÖMÜR: Altın Martı'nın makineleri. "Yedi Yıldız" kollu makine: üç makara, beş çizgi, büyüyen büyük ikramiye.
   "Uçurtma": yükselen çarpan; ip kopmadan parayı çekmek gerekir. */

/* ================= Yedi Yıldız ================= */
/* 0 yedi, 1 üçlü BAR, 2 ikili BAR, 3 BAR, 4 çan, 5 karpuz, 6 limon, 7 kiraz, 8 yıldız (hepsinin yerine geçer) */
const YY_SERIT = [[7, 6, 3, 5, 4, 6, 2, 7, 5, 0, 6, 3, 4, 5, 1, 6, 7, 3, 5, 8, 6, 4], [6, 5, 3, 4, 6, 7, 2, 5, 0, 6, 4, 3, 5, 6, 1, 7, 5, 4, 6, 3, 8, 5], [5, 6, 4, 3, 6, 7, 5, 2, 6, 0, 4, 5, 3, 6, 1, 5, 7, 6, 4, 8, 3, 6]];
const YY_ODE = [150, 50, 25, 12, 15, 9, 6, 10], YY_CIZGI = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]], YY_AD = ["Yedi", "Üçlü BAR", "İkili BAR", "BAR", "Çan", "Karpuz", "Limon", "Kiraz", "Yıldız"];
const YY_IKR = 2000, YY_YAN = 300; // orta çizgide üç yıldız (üstüne birikmiş ikramiye), öteki çizgilerde üç yıldız
/* çizgi değeri; çizgi bahsinin katı */
function yyCizgi(a) {
  const d = a.filter((x) => x !== 8);
  if (!d.length) return { k: YY_IKR, s: 8 };
  if (d.every((x) => x === d[0])) return { k: YY_ODE[d[0]], s: d[0] };
  if (d.every((x) => x >= 1 && x <= 3)) return { k: 6, s: 3, kar: 1 };
  const ki = a.filter((x) => x === 7).length; if (ki === 2) return { k: 3, s: 7 }; if (ki === 1 && a[0] === 7) return { k: 1, s: 7 };
  return null;
}
function yyCevir(r = Math.random) {
  const dur = YY_SERIT.map((s) => Math.floor(r() * s.length)), G = dur.map((d, i) => [0, 1, 2].map((y) => YY_SERIT[i][(d + y) % YY_SERIT[i].length])), kaz = [];
  YY_CIZGI.forEach((c, i) => { const v = yyCizgi(c.map((y, x) => G[x][y])); if (v) kaz.push({ i, ...v, k: v.s === 8 && i ? YY_YAN : v.k }); });
  const k = kaz.reduce((t, x) => t + x.k, 0), buyuk = G.every((g) => g[1] === 8);
  return { dur, G, kaz, kat: k / 5, buyuk };
}
const YY_SVG = (() => {
  const bar = (n) => { const h = 27, y0 = 60 - (n * h + (n - 1) * 4) / 2, R = [["#2f6fe0", "#123a8f"], ["#e5303d", "#8c0d1a"], ["#26262e", "#000"]]; let s = ""; for (let i = 0; i < n; i++) { const y = y0 + i * (h + 4), [a, b] = R[n === 1 ? 2 : (i + n) % 3]; s += `<rect x="10" y="${y}" width="100" height="${h}" rx="6" fill="${b}" stroke="#f3cd72" stroke-width="2.500"/><rect x="12.500" y="${y + 2.500}" width="95" height="${h / 2 - 2}" rx="4" fill="${a}"/><text x="60" y="${y + h * 0.77}" text-anchor="middle" font-size="23" font-weight="800" letter-spacing="7" fill="#fff" font-family="Plus Jakarta Sans, Arial, sans-serif">BAR</text>`; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${s}</svg>`; };
  return [
    () => skSvg(skD("a", [[0, "#ff8a7a"], [0.35, "#f01f2f"], [1, "#96000f"]]), `<path d="M20 14h80v20C82 52 70 74 67 106H36c3-30 14-50 33-66H36v12H20z" fill="url(#a)" stroke="#ffd766" stroke-width="5" stroke-linejoin="round"/><path d="M20 14h80v20C82 52 70 74 67 106H36c3-30 14-50 33-66H36v12H20z" fill="none" stroke="#7d000d" stroke-width="1.500"/><path d="M27 21h64" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`),
    () => bar(3), () => bar(2), () => bar(1),
    () => skSvg(skG("a", [[0, "#fff6bd"], [0.45, "#ffc52b"], [1, "#a96500"]]), '<circle cx="60" cy="97" r="9" fill="#a96500" stroke="#5e3600" stroke-width="2.500"/><path d="M60 13c-6 0-9 4-9 9-16 5-24 18-24 36 0 16-4 23-13 30v6h92v-6c-9-7-13-14-13-30 0-18-8-31-24-36 0-5-3-9-9-9z" fill="url(#a)" stroke="#7a4800" stroke-width="3" stroke-linejoin="round"/><path d="M24 84h72" stroke="#7a4800" stroke-width="2.500"/><path d="M39 60c0-14 5-23 14-28" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>'),
    SK_SVG[6],
    () => skSvg(skG("a", [[0, "#fffbb0"], [0.5, "#ffe02a"], [1, "#d19a00"]]), '<path d="M106 40c4 4 4 9 1 12 1 28-20 50-46 50-10 0-18-3-25-8-6 3-13 2-17-3s-4-11 0-15c-4-28 14-54 42-56 12-1 23 3 31 10 5-1 11 5 14 10z" fill="url(#a)" stroke="#8d6200" stroke-width="3" stroke-linejoin="round" transform="rotate(-8 60 60)"/><path d="M31 58c3-16 12-25 26-28" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>'),
    () => skSvg(skG("a", [[0, "#ff9c9c"], [0.4, "#e8142c"], [1, "#7d0014"]]) + skD("l", [[0, "#9cf06a"], [1, "#1d8a2f"]]), '<path d="M36 74C38 44 56 24 84 14M80 78C78 52 80 32 84 14" stroke="#4d7a1c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 14c-14-8-34-4-42 10 14 8 32 4 42-10z" fill="url(#l)" stroke="#0e5a20" stroke-width="2.500"/><circle cx="35" cy="82" r="23" fill="url(#a)" stroke="#5e000f" stroke-width="3"/><circle cx="82" cy="85" r="23" fill="url(#a)" stroke="#5e000f" stroke-width="3"/><ellipse cx="27" cy="73" rx="7" ry="5" fill="#fff" opacity=".9" transform="rotate(-30 27 73)"/><ellipse cx="74" cy="76" rx="7" ry="5" fill="#fff" opacity=".9" transform="rotate(-30 74 76)"/>'),
    () => { const P = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 23 : 51; return `${n1(60 + r * Math.cos(a))} ${n1(62 + r * Math.sin(a))}`; }).join(" "); return skSvg(skG("h", [[0, "#fff6b0", 0.95], [0.6, "#ffb300", 0.4], [1, "#ffb300", 0]], "") + skG("a", [[0, "#fffbd8"], [0.45, "#ffcf33"], [1, "#d97a00"]]), `<circle cx="60" cy="60" r="59" fill="url(#h)"/><polygon points="${P}" fill="url(#a)" stroke="#8a4300" stroke-width="4" stroke-linejoin="round"/><path d="M60 20l8 22-26 40z" fill="#fff" opacity=".4"/><text x="60" y="74" text-anchor="middle" font-size="27" font-weight="800" fill="#8a1300" font-family="Plus Jakarta Sans, Arial, sans-serif">7Y</text>`); },
  ];
})();
const YY_BAHIS = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000], yyA = () => { const a = kzAyar("yy", { b: 1 }); const L = yyL(); a.b = Math.min(a.b, L.length - 1); return a; }, yyL = () => YY_BAHIS.filter((b) => b <= 10000 || kzKur().ciro >= 2e6);
const yyIkr = () => { const z = kzKur(); if (z.ikr == null) z.ikr = 180000 + rnd(0, 90000); return Math.round(z.ikr); };
function yediSayfasi() {
  kzAcik = true; kzYazi();
  const amp = (n) => Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join("");
  return { b: "Yedi Yıldız", cls: "yr yr-kz kz-mk", bagla: yyKur, h: `<div class="yy-sahne"><div class="yy-dolap"><div class="yy-tac"><div class="yy-amp">${amp(11)}</div><b>YEDİ YILDIZ</b><span>Büyük ikramiye</span><strong id="yy-ikr"></strong></div>
    <div class="yy-cetvel" aria-hidden="true">${[8, 0, 1, 4].map((i) => `<span>${`<img src="${kzVeri(YY_SVG[i]())}" alt="">`.repeat(3)}<b data-o="${i}"></b></span>`).join("")}</div><div class="yy-cam"><canvas id="yy-cv" role="img" aria-label="Üç makara"></canvas></div><div class="yy-pano"><div><span>Bahis</span><b id="yy-bah"></b></div><div><span>Kazanç</span><b id="yy-kaz"></b></div><div><span>Bakiye</span><b id="yy-bak"></b></div></div>
    <div class="yy-tus"><button data-k="bilgi" class="kz-ik" aria-label="Ödeme tablosu">${KZ_IK.bilgi}</button><button data-k="eksi" class="yy-b" aria-label="Bahsi azalt">${KZ_IK.eksi}</button><button data-k="cek" class="yy-cek">Çevir</button><button data-k="arti" class="yy-b" aria-label="Bahsi artır">${KZ_IK.arti}</button>${kzSesDug()}</div><div class="yy-tepsi" aria-hidden="true"></div>
    <button class="yy-kol" data-k="cek" aria-label="Kolu çek"><i></i></button></div><canvas class="kz-yag" id="yy-yag" aria-hidden="true"></canvas><div id="sk-kut"></div></div>` };
}
function yyKur(el) {
  const sahne = el.querySelector(".yy-sahne"), q = (s) => sahne.querySelector(s), m = kzSaat(sahne), cam = q(".yy-cam"), W = Math.min(cam.clientWidth - 32, 380), C = Math.floor(Math.min(W / 3, (sahne.clientHeight - (sahne.clientHeight < 640 ? 296 : 340)) / 2.7, 118)), H = Math.round(C * 2.7);
  Object.assign(m, { q, sahne, C, W: C * 3 + 16, H, c: kzTuval(q("#yy-cv"), C * 3 + 16, H), gor: S.para, is_: 0, img: [], kaz: [], M: YY_SERIT.map((s) => ({ p: Math.floor(Math.random() * s.length), v: 0 })) });
  m.hiz = sakinHareket() ? 2 : 1; Promise.all(YY_SVG.map((f, i) => kzResim("yy" + i, f, C * 0.96))).then((L) => { m.img = L; });
  m.her = () => yyCiz(m); sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b || b.closest(".kz-pano") || b.getAttribute("aria-disabled") === "true") return; const k = b.dataset.k, a = yyA(); if (k === "ses") return kzSesDegis(b); if (k === "bilgi") return yyTablo(m); if (m.is_) return; if (k === "eksi" || k === "arti") { a.b = kis(a.b + (k === "arti" ? 1 : -1), 0, yyL().length - 1); kzSes("tik"); return yyYaz(m); } yyBasla(m); });
  yyYaz(m); q("#yy-kaz").textContent = "₺0";
}
function yyYaz(m) { const a = yyA(), q = m.q; q("#yy-bah").textContent = kzTL(yyL()[a.b]); q("#yy-bak").textContent = kzTL(m.gor); q("#yy-ikr").textContent = kzTL(yyIkr()); m.sahne.querySelectorAll("[data-o]").forEach((e) => { const i = +e.dataset.o; e.textContent = i === 8 ? "İkramiye" : kzTL((YY_ODE[i] * yyL()[a.b]) / 5); }); q('[data-k="eksi"]').setAttribute("aria-disabled", !!m.is_ || !a.b); q('[data-k="arti"]').setAttribute("aria-disabled", !!m.is_ || a.b >= yyL().length - 1); q(".yy-cek").setAttribute("aria-disabled", !!m.is_); }
function yyCiz(m) {
  const { c, C, W, H } = m, by = C * 0.86; c.clearRect(0, 0, W, H); if (m.img.length < 9) return;
  m.M.forEach((r, x) => {
    const X = x * (C + 8), S2 = YY_SERIT[x], n = S2.length; c.save(); c.beginPath(); c.roundRect ? c.roundRect(X, 0, C, H, 8) : c.rect(X, 0, C, H); c.clip(); c.fillStyle = "#fdf9ef"; c.fillRect(X, 0, C, H);
    const ust = Math.floor(r.p), kes = r.p - ust, bul = Math.min(1, Math.abs(r.v) * 45);
    for (let i = -1; i < 4; i++) { const s = S2[(((ust + i) % n) + n) % n], y = (i - kes + 0.5) * by + H * 0.022, b = C * 0.8; if (bul > 0.35) { c.globalAlpha = 0.36; for (const o of [-0.24, -0.08, 0.08, 0.24]) c.drawImage(m.img[s], X + (C - b) / 2, y - b / 2 + o * C * bul, b, b); c.globalAlpha = 1; } else c.drawImage(m.img[s], X + (C - b) / 2, y - b / 2, b, b); }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(40,18,0,.72)"); g.addColorStop(0.2, "rgba(40,18,0,.12)"); g.addColorStop(0.5, "rgba(255,255,255,.12)"); g.addColorStop(0.8, "rgba(40,18,0,.12)"); g.addColorStop(1, "rgba(40,18,0,.72)"); c.fillStyle = g; c.fillRect(X, 0, C, H); c.restore();
  });
  const RK = ["#ff3148", "#23a4ff", "#1fc45b", "#ffb300", "#b04dff"];
  m.kaz.forEach((k, j) => { if (Math.floor(m.t / 700) % m.kaz.length !== j && m.kaz.length > 1) return; const P = YY_CIZGI[k.i].map((y, x) => [x * (C + 8) + C / 2, (y + 0.5) * by + H * 0.022]); c.lineCap = c.lineJoin = "round"; for (const [g, r] of [[9, "rgba(255,255,255,.85)"], [5, RK[k.i]]]) { c.lineWidth = g; c.strokeStyle = r; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } for (const [x, y] of P) { c.lineWidth = 4; c.strokeStyle = RK[k.i]; c.beginPath(); c.arc(x, y, C * (0.41 + 0.025 * Math.sin(m.t / 90)), 0, 6.29); c.stroke(); } });
}
async function yyBasla(m) {
  const b = yyL()[yyA().b], z = kzKur(); if (S.para < b) { kzSes("yok"); m.q("#yy-kaz").textContent = "Bakiye yetmiyor"; return; }
  yyIkr(); z.ikr += b * 0.008; const R = yyCevir(), odul = R.buyuk ? Math.round(z.ikr * Math.min(1, b / 1000)) : 0, kaz = Math.round(b * R.kat) + odul; if (odul) { z.ikr -= odul; if (z.ikr < 180000) z.ikr = 180000; rozetVer("jackpot"); }
  kzHesap("yedi", b, kaz); m.is_ = 1; m.kaz = []; m.gor -= b; yyYaz(m); m.q("#yy-kaz").textContent = "₺0"; const d = m.q(".yy-dolap"); d.classList.remove("kazandi"); d.classList.add("cekildi"); kzSes("kol"); await m.bekle(230); if (m.olu) return;
  await Promise.all(m.M.map((r, x) => {
    const n = YY_SERIT[x].length, p0 = ((r.p % n) + n) % n, he = R.dur[x], yol = (3 + x * 2) * n + ((p0 - he + n) % n), T = 950 + x * 480 + (x === 2 && R.G[0][1] === R.G[1][1] ? 700 : 0); let son = p0, sk = 0;
    // makara yukarıdan aşağı akar, durunca yaylanır
    return m.oyna(T, (t) => { const v = Math.min(1, t / 0.88), u = v * (1.12 - 0.12 * v), y = t > 0.88 ? Math.sin(((t - 0.88) / 0.12) * Math.PI * 1.5) * 0.13 * (1 - (t - 0.88) / 0.12) : 0; r.p = p0 - yol * u - y; r.v = r.p - son; son = r.p; if (x === 2 && t < 0.86 && m.t - sk > 80) { sk = m.t; kzSes("tik"); } }).then(() => { if (m.olu) return; r.p = he; r.v = 0; kzSes("makara"); });
  }));
  if (m.olu) return; d.classList.remove("cekildi"); m.kaz = R.kaz;
  if (kaz) { d.classList.add("kazandi"); kzSes("kazan", Math.min(8, R.kaz.length * 2)); kzSay(m, m.q("#yy-kaz"), 0, kaz, Math.min(1800, 400 + R.kat * 30)); if (R.kat >= 10 || odul) { kzSes("buyuk"); if (!sakinHareket()) kzYagmur(m, m.q("#yy-yag"), null, odul ? 6000 : 2600, odul ? 90 : 46); } if (odul) { m.q("#sk-kut").innerHTML = `<div class="sk-kut yy-kut"><div class="sk-buyuk"><b>Büyük ikramiye!</b><strong>${kzTL(kaz)}</strong></div></div>`; await m.bekle(5200, true); if (m.olu) return; m.q("#sk-kut").innerHTML = ""; } else await m.bekle(350); kzSes("para"); }
  if (m.olu) return; const g = m.gor; m.gor = S.para; m.is_ = 0; yyYaz(m); kzSay(m, m.q("#yy-bak"), g, m.gor, 500);
}
function yyTablo(m) { const b = yyL()[yyA().b] / 5, im = (i) => (m.img[i] ? m.img[i].toDataURL() : ""), o = (k) => kzTL(Math.round(k * b)); kzPano(m.sahne, "Ödeme tablosu", `<p>Bahsin ${kzTL(b * 5)} iken üç aynı:</p><div class="sk-tb yy-tb">${YY_ODE.map((k, i) => `<div><img src="${im(i)}" alt="${YY_AD[i]}"><span><b>${o(k)}</b></span></div>`).join("")}<div><img src="${im(8)}" alt="Yıldız"><span><b>${o(YY_IKR)}</b></span></div></div>${kzKural(["Beş çizgi oynanır: üç sıra ve iki çapraz.", `Karışık üç BAR ${o(6)}, iki kiraz ${o(3)}, soldaki tek kiraz ${o(1)} öder.`, "Yıldız her resmin yerine geçer.", `Orta sırada üç yıldız büyük ikramiyeyi verir. İkramiyenin tamamı için bahsin en az ${kzTL(1000)} olmalı.`, "Makine uzun vadede yatırılan her 100 liranın yaklaşık 95 lirasını geri verir."])}`); }

/* ================= Uçurtma ================= */
/* kopma anı: çarpanı en az x görme olasılığı 0,97 / x */
const ucKop = (r = Math.random) => Math.max(1, Math.floor((0.97 / (1 - r())) * 100) / 100);
const UC_HIZ = 0.00013; const ucCarp = (ms) => Math.exp(UC_HIZ * ms * (1 + ms / 42000)), ucX = (n) => "×" + n.toFixed(2).replace(".", ","), UC_BAHIS = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000], UC_OTO = [0, 1.5, 2, 3, 5, 10];
const ucA = () => { const a = kzAyar("uc", { b: 2, o: 0 }); a.b = Math.min(a.b, UC_BAHIS.length - 1); return a; };
function ucurtmaSayfasi() {
  kzAcik = true; kzYazi(); const z = kzKur(); if (!z.uc) z.uc = Array.from({ length: 12 }, () => ucKop());
  return { b: "Uçurtma", cls: "yr yr-kz kz-uc", bagla: ucKur, h: `<div class="uc-sahne"><div class="uc-gec yatay" id="uc-gec"></div><div class="uc-gok"><canvas id="uc-cv" role="img" aria-label="Uçurtma ve çarpan"></canvas><div class="uc-x" id="uc-x" aria-live="off">×1,00</div><p class="uc-d" id="uc-d"></p></div>
    <div class="uc-masa"><div class="uc-oy" id="uc-oy"></div><div class="uc-ay"><div class="uc-sc"><span>Bahis</span><div><button data-k="eksi" aria-label="Bahsi azalt">${KZ_IK.eksi}</button><b id="uc-bah"></b><button data-k="arti" aria-label="Bahsi artır">${KZ_IK.arti}</button></div></div><div class="uc-sc"><span>Kendiliğinden çek</span><div><button data-k="oeksi" aria-label="Azalt">${KZ_IK.eksi}</button><b id="uc-oto"></b><button data-k="oarti" aria-label="Artır">${KZ_IK.arti}</button></div></div></div>
    <button class="uc-ana" data-k="ana" id="uc-ana"></button><div class="uc-alt"><button class="kz-ik" data-k="bilgi" aria-label="Kurallar">${KZ_IK.bilgi}</button><span>Bakiye <b id="uc-bak"></b></span>${kzSesDug()}</div></div><canvas class="kz-yag" id="uc-yag" aria-hidden="true"></canvas></div>` };
}
function ucKur(el) {
  const sahne = el.querySelector(".uc-sahne"), q = (s) => sahne.querySelector(s), m = kzSaat(sahne), gok = q(".uc-gok"); Object.assign(m, { q, sahne, gor: S.para, hal: "bos" }); ucOyuncular(m); ucYaz(m); ucGecmis(m); const W = gok.clientWidth, H = gok.clientHeight, r = tohum("bulut" + S.yas);
  Object.assign(m, { W, H, c: kzTuval(q("#uc-cv"), W, H), g: 0, P: [], iz: [], bl: Array.from({ length: 9 }, () => ({ x: r() * W, y: r() * H * 0.72, s: 0.35 + r() * 0.7 })), kay: 0 });
  m.her = (d) => { ucAkis(m, d); ucCiz(m, d); };
  sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b || b.closest(".kz-pano") || b.getAttribute("aria-disabled") === "true") return; const k = b.dataset.k, a = ucA(); if (k === "ses") return kzSesDegis(b); if (k === "ana") return ucBas(m); if (k === "bilgi") return kzPano(sahne, "Uçurtma kuralları", kzKural(["Bahsini koy, uçurtma havalansın. Çarpan yükseldikçe bahsin de büyür.", "İp kopmadan parayı çekersen bahsini o anki çarpanla alırsın. İp koparsa bahsin gider.", "Kendiliğinden çek ayarlıysa o çarpana gelince para çekilir.", "İpin ne zaman kopacağı önceden bellidir ve geçmiş uçuşlarla ilgisi yoktur. ×2'yi görme şansı yüzde 48,5; ×10'u görme şansı yüzde 9,7.", "Uzun vadede yatırılan her 100 liranın 97 lirası geri döner."])); if (m.hal === "ucus") return; if (k === "eksi" || k === "arti") a.b = kis(a.b + (k === "arti" ? 1 : -1), 0, UC_BAHIS.length - 1); if (k === "oeksi" || k === "oarti") a.o = kis(a.o + (k === "oarti" ? 1 : -1), 0, UC_OTO.length - 1); kzSes("tik"); ucYaz(m); });
  const z = kzKur(); // yarıda kalmış uçuş: bahis geri verilir
  if (z.ucb) { const b = z.ucb; z.ucb = 0; kzBitir("ucurtma", b, b); m.gor = S.para; ucYaz(m); q("#uc-d").textContent = `Yarım kalan uçuşun bahsi iade edildi: ${kzTL(b)}`; } else q("#uc-d").textContent = "Bahsini koy, ipi sal";
}
const ucGecmis = (m) => { m.q("#uc-gec").innerHTML = kzKur().uc.slice(0, 16).map((x) => `<i class="${x >= 10 ? "c" : x >= 2 ? "b" : ""}">${ucX(x)}</i>`).join(""); };
function ucYaz(m) {
  const a = ucA(), b = UC_BAHIS[a.b], q = m.q, u = m.hal === "ucus"; q("#uc-bah").textContent = kzTL(u ? m.b : b); q("#uc-oto").textContent = a.o ? ucX(UC_OTO[a.o]) : "Kapalı"; q("#uc-bak").textContent = kzTL(m.gor);
  for (const [k, v] of [["eksi", u || !a.b], ["arti", u || a.b >= UC_BAHIS.length - 1 || UC_BAHIS[a.b + 1] > (kzKur().ciro >= 2e6 ? 1e6 : 25000)], ["oeksi", u || !a.o], ["oarti", u || a.o >= UC_OTO.length - 1]]) q(`[data-k="${k}"]`).setAttribute("aria-disabled", v);
  const n = q("#uc-ana"); delete n.dataset.cek; m.yzT = -999; n.className = "uc-ana " + (u ? (m.cek ? "bek" : "cek") : ""); if (!u) n.innerHTML = `Uçur<small>${kzTL(b)}</small>`; else if (m.cek) n.innerHTML = `Çektin<small>${kzTL(m.cek)}</small>`; n.setAttribute("aria-disabled", u ? !!m.cek : S.para < b);
}
/* salondaki öteki oyuncular; yalnız görüntü */
function ucOyuncular(m) { m.oy = Array.from({ length: 4 }, () => ({ ad: sec(sans(0.5) ? ADLAR_E : ADLAR_K), b: sec([100, 250, 500, 1000, 2500, 5000]), h: 1.1 + Math.pow(Math.random(), 2.4) * 7, c: 0 })); ucOyYaz(m); }
const ucOyYaz = (m) => { m.q("#uc-oy").innerHTML = m.oy.map((o) => `<span class="${o.c ? "al" : m.hal === "koptu" ? "yan" : ""}"><b>${esc(o.ad)}</b><em>${o.c ? `${ucX(o.c)} ${kzTL(Math.round(o.b * o.c))}` : kzTL(o.b)}</em></span>`).join(""); };
function ucBas(m) {
  if (m.hal === "ucus") return m.cek ? null : ucCek(m, ucCarp(m.g));
  const b = UC_BAHIS[ucA().b]; if (S.para < b || (m.hal === "koptu" && m.g < 500)) return;
  kzKoy(b); kzKur().ucb = b; kaydet(); ucAcik = m; m.b = b; m.cek = 0; m.gor -= b; m.kop = ucKop(); m.hal = "ucus"; m.g = 0; m.iz = []; m.P = []; m.oto = UC_OTO[ucA().o]; ucOyuncular(m); ucYaz(m); m.q("#uc-x").className = "uc-x"; m.q("#uc-d").textContent = ""; kzSes("don");
}
function ucCek(m, x) { x = Math.floor(x * 100) / 100; const k = Math.round(m.b * x); m.cek = k; m.cx = x; kzKur().ucb = 0; kzBitir("ucurtma", m.b, k); if (x >= 10) rozetVer("ucurtma"); const g = m.gor; m.gor = S.para; ucYaz(m); kzSay(m, m.q("#uc-bak"), g, m.gor, 500); m.q("#uc-d").textContent = `${ucX(x)} ile ${kzTL(k)} çektin`; kzSes("para"); if (x >= 5 && !sakinHareket()) kzYagmur(m, m.q("#uc-yag"), null, 2200, 36); }
/* uçuş sürerken ekran kapanırsa para o anki çarpanla çekilmiş sayılır */
let ucAcik = null;
function ucBitir() { const m = ucAcik; ucAcik = null; if (m && m.hal === "ucus" && !m.cek && kzKur().ucb) ucCek(m, Math.min(ucCarp(m.g), m.kop)); }
const _ucGeri = sayfaGeri, _ucKapat = sayfaKapat;
sayfaGeri = function () { ucBitir(); _ucGeri(); };
sayfaKapat = function () { ucBitir(); _ucKapat(); };
function ucAkis(m, d) {
  if (m.hal === "koptu") { m.g += d; return; } if (m.hal !== "ucus") return; m.g += d; const x = ucCarp(m.g);
  let y = 0; for (const o of m.oy) if (!o.c && x >= o.h && o.h < m.kop) { o.c = o.h; y = 1; } if (y) ucOyYaz(m);
  if (!m.cek && m.oto && x >= m.oto && m.oto <= m.kop) ucCek(m, m.oto);
  if (x >= m.kop) { m.hal = "koptu"; m.g = 0; const z = kzKur(); z.uc.unshift(m.kop); z.uc.length = Math.min(16, z.uc.length); if (!m.cek) { z.ucb = 0; kzBitir("ucurtma", m.b, 0); m.q("#uc-d").textContent = "İp koptu, bahis gitti"; } else m.q("#uc-d").textContent = `İp koptu. Sen ${kzTL(m.cek)} çekmiştin`; m.q("#uc-x").textContent = ucX(m.kop); m.q("#uc-x").className = "uc-x kop"; kaydet(); kzSes("kop"); ucGecmis(m); ucYaz(m); ucOyYaz(m); return; }
  metin(m.xE || (m.xE = m.q("#uc-x")), ucX(x));
  // düğmedeki tutar saniyede on kez değişir; her karede yazmak sayfayı boşuna yeniden dizer
  if (!m.cek && !(m.t - m.yzT < 95)) { m.yzT = m.t; const a = m.q("#uc-ana"), t = kzTL(Math.round(m.b * Math.floor(x * 100) / 100)), k = a.querySelector("small"); if (k && a.dataset.cek) metin(k, t); else { a.innerHTML = `Çek<small>${t}</small>`; a.dataset.cek = 1; } } const sn = Math.floor(x * 4); if (sn !== m.sn) { m.sn = sn; if (!m.cek && m.g > 300) kzSes("tik"); }
}
function ucUcurtma(c, b, t, kopuk) {
  // kuyruk
  c.save(); c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = b * 0.035; c.beginPath(); c.moveTo(0, b * 0.62); const K = []; for (let i = 1; i <= 16; i++) { const x = Math.sin(t / 190 - i * 0.62) * b * 0.045 * i * 0.5 - i * b * 0.035, y = b * 0.62 + i * b * 0.085; c.lineTo(x, y); if (i % 3 === 0) K.push([x, y, i]); } c.stroke();
  for (const [x, y, i] of K) { c.save(); c.translate(x, y); c.rotate(Math.sin(t / 190 - i) * 0.6); c.fillStyle = ["#ffd23d", "#ff5c8a", "#3fd0ff", "#9ff06a", "#ff9f1c"][(i / 3 - 1) % 5]; c.beginPath(); c.moveTo(0, 0); c.lineTo(-b * 0.12, -b * 0.06); c.lineTo(-b * 0.12, b * 0.06); c.closePath(); c.moveTo(0, 0); c.lineTo(b * 0.12, -b * 0.06); c.lineTo(b * 0.12, b * 0.06); c.closePath(); c.fill(); c.restore(); }
  const N = [[0, -b * 0.62], [b * 0.46, -b * 0.08], [0, b * 0.62], [-b * 0.46, -b * 0.08]], M = [0, -b * 0.08], R = [["#ff6d5a", "#e02637"], ["#ffcf3d", "#f29a00"], ["#ff8d3d", "#d8430f"], ["#ffe27a", "#ffb81c"]]; c.shadowColor = "rgba(0,30,60,.35)"; c.shadowBlur = 12; c.shadowOffsetY = 8;
  [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, z], i) => { const g = c.createLinearGradient(N[a][0], N[a][1], N[z][0], N[z][1]); g.addColorStop(0, R[[1, 0, 1, 0][i]][0]); g.addColorStop(1, R[[1, 0, 1, 0][i]][1]); c.fillStyle = g; c.beginPath(); c.moveTo(...M); c.lineTo(...N[a]); c.lineTo(...N[z]); c.closePath(); c.fill(); c.shadowColor = "transparent"; });
  c.strokeStyle = "#7a1420"; c.lineWidth = b * 0.03; c.lineJoin = "round"; c.beginPath(); N.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.moveTo(...N[0]); c.lineTo(...N[2]); c.moveTo(...N[3]); c.lineTo(...N[1]); c.stroke();
  // ortada altın martı
  c.fillStyle = "#fff"; c.beginPath(); c.arc(M[0], M[1], b * 0.17, 0, 6.29); c.fill(); c.strokeStyle = "#c98a12"; c.lineWidth = b * 0.05; c.beginPath(); c.moveTo(-b * 0.115, M[1] - b * 0.015); c.quadraticCurveTo(-b * 0.055, M[1] - b * 0.085, 0, M[1] + b * 0.035); c.quadraticCurveTo(b * 0.055, M[1] - b * 0.085, b * 0.115, M[1] - b * 0.015); c.stroke(); c.restore();
}
function ucCiz(m, d) {
  const { c, W, H, t } = m, ucus = m.hal === "ucus", kop = m.hal === "koptu"; if (kop && m.g > 2600) m.hal = "bos"; const x = ucus ? ucCarp(m.g) : kop ? m.kop : 1, yk = Math.min(1, Math.log(x) / Math.log(14)); // yükseldikçe gök koyulaşır
  const kr = (a, b2, p) => `rgb(${a.map((v, i) => Math.round(v + (b2[i] - v) * p)).join(",")})`, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, kr([44, 140, 224], [18, 22, 74], yk)); g.addColorStop(0.62, kr([150, 214, 246], [122, 70, 150], yk)); g.addColorStop(1, kr([255, 236, 200], [255, 158, 110], yk)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const gx = W * 0.8, gy = H * (0.2 + yk * 0.42), gg = c.createRadialGradient(gx, gy, 6, gx, gy, H * 0.4); gg.addColorStop(0, "rgba(255,250,220,1)"); gg.addColorStop(0.1, "rgba(255,240,180,.9)"); gg.addColorStop(0.16, "rgba(255,225,150,.35)"); gg.addColorStop(1, "rgba(255,215,140,0)"); c.fillStyle = gg; c.fillRect(0, 0, W, H);
  if (yk > 0.45) { c.fillStyle = "#fff"; for (let i = 0; i < 34; i++) { c.globalAlpha = (yk - 0.45) * 1.6 * (0.4 + 0.6 * Math.abs(Math.sin(t / 700 + i))); c.fillRect((i * 137) % W, (i * 71) % (H * 0.55), 1.8, 1.8); } c.globalAlpha = 1; }
  m.kay += d * (ucus ? 0.02 + yk * 0.09 : 0.008);
  for (const b of m.bl) { const X = ((b.x - m.kay * b.s * 1.6) % (W + 160) + W + 160) % (W + 160) - 80, Y = b.y + (ucus || kop ? yk * H * 0.35 * b.s : 0), s = b.s * 34; c.fillStyle = `rgba(255,255,255,${0.55 + b.s * 0.35 - yk * 0.35})`; c.beginPath(); c.arc(X, Y, s * 0.6, 0, 6.29); c.arc(X + s * 0.7, Y - s * 0.32, s * 0.74, 0, 6.29); c.arc(X + s * 1.5, Y, s * 0.6, 0, 6.29); c.rect(X - s * 0.1, Y, s * 1.7, s * 0.58); c.fill(); }
  // dağlar, deniz, kale ve kumsal
  const in_ = yk * H * 0.16; c.save(); c.translate(0, in_); c.fillStyle = kr([112, 150, 178], [72, 48, 110], yk); c.beginPath(); c.moveTo(0, H * 0.79); [[0.1, 0.68], [0.2, 0.735], [0.33, 0.63], [0.45, 0.72], [0.56, 0.66], [0.7, 0.745], [0.82, 0.68], [1, 0.76]].forEach(([a, b]) => c.lineTo(a * W, b * H)); c.lineTo(W, H * 0.82); c.lineTo(0, H * 0.82); c.fill();
  const dg = c.createLinearGradient(0, H * 0.78, 0, H); dg.addColorStop(0, kr([42, 138, 178], [70, 44, 120], yk)); dg.addColorStop(1, kr([22, 92, 140], [30, 20, 70], yk)); c.fillStyle = dg; c.fillRect(0, H * 0.785, W, H * 0.4); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const Y = H * (0.8 + (i % 5) * 0.028), X = ((i * 97 + t * 0.008 * (1 + (i % 3))) % (W + 40)) - 20; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 14 + (i % 4) * 6, Y); c.stroke(); }
  const kl = kr([214, 176, 128], [96, 60, 92], yk); c.fillStyle = kl; c.fillRect(W * 0.72, H * 0.735, W * 0.3, H * 0.075); for (const a of [0.7, 0.86]) { c.fillRect(W * a, H * 0.7, W * 0.075, H * 0.11); for (let i = 0; i < 3; i++) c.fillRect(W * a + i * W * 0.029, H * 0.688, W * 0.017, H * 0.014); } c.fillStyle = "rgba(60,30,20,.35)"; c.fillRect(W * 0.8, H * 0.765, W * 0.03, H * 0.045);
  c.fillStyle = kr([240, 214, 160], [128, 84, 100], yk); c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.3, H * 0.86, W * 0.62, H * 1.01); c.lineTo(W * 0.62, H * 1.3); c.lineTo(0, H * 1.3); c.fill(); c.restore();
  // ipi tutan sen
  const ex = W * 0.13, ey = H * 0.875 + in_, b = Math.min(H * 0.19, 74); c.fillStyle = "#20304a"; c.beginPath(); c.arc(ex, ey - b * 0.42, b * 0.1, 0, 6.29); c.fill(); c.fillStyle = "#d8333f"; c.beginPath(); c.moveTo(ex - b * 0.12, ey); c.lineTo(ex - b * 0.09, ey - b * 0.31); c.lineTo(ex + b * 0.09, ey - b * 0.31); c.lineTo(ex + b * 0.12, ey); c.fill(); c.strokeStyle = "#20304a"; c.lineCap = "round"; c.lineWidth = b * 0.06; c.beginPath(); c.moveTo(ex - b * 0.05, ey); c.lineTo(ex - b * 0.07, ey + b * 0.2); c.moveTo(ex + b * 0.05, ey); c.lineTo(ex + b * 0.08, ey + b * 0.2); c.moveTo(ex + b * 0.06, ey - b * 0.26); c.lineTo(ex + b * 0.2, ey - b * 0.38); c.stroke(); const hx = ex + b * 0.21, hy = ey - b * 0.4;
  // uçurtmanın yeri: süreyle sağa, çarpanla yukarı
  const s = ucus || kop ? Math.min(1, (kop ? m.sonS : m.g) / 7000) : 0, ax = W * (0.27 + 0.5 * (1 - Math.pow(1 - s, 1.7))), ust = Math.min(0.44, Math.max(0.27, (H * 0.07 + Math.min(82, Math.max(52, W * 0.17)) + 96) / H)), ay = H * (0.68 - (0.68 - ust) * (1 - Math.pow(1 - s, 1.5))), sl = ucus ? 1 : 0.6; if (ucus) m.sonS = m.g;
  let kx = ax + Math.sin(t / 620) * 9 * sl, ky = ay + Math.cos(t / 470) * 7 * sl, ro = 0.32 + Math.sin(t / 380) * 0.1; if (kop) { const u = m.g / 1000; kx += u * W * 0.35 + Math.sin(u * 7) * 20; ky += -u * H * 0.16 + u * u * 26; ro += u * 2.6; }
  if (ucus) { m.iz.push([kx, ky]); if (m.iz.length > 260) m.iz.shift(); }
  if (ucus && m.iz.length > 2) { c.strokeStyle = m.cek ? "rgba(120,255,170,.85)" : "rgba(255,255,255,.7)"; c.lineWidth = 3; c.setLineDash([2, 9]); c.beginPath(); m.iz.forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.stroke(); c.setLineDash([]); }
  c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(hx, hy); if (kop) { const u = Math.min(1, m.g / 900); c.quadraticCurveTo(hx + 40 * (1 - u), hy - 50 * (1 - u), hx + 70 * (1 - u * 0.4), hy + 22 * u); } else c.quadraticCurveTo(hx + (kx - hx) * 0.55, hy + (ky - hy) * 0.18 + 12, kx, ky); c.stroke();
  const by = Math.min(W, H) * (0.2 - yk * 0.035); c.save(); c.translate(kx, ky); c.rotate(ro); if (kop) c.globalAlpha = Math.max(0, 1 - m.g / 2600); ucUcurtma(c, by, t, kop); c.restore();
}
