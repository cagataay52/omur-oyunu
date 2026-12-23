/* ÖMÜR: "Şimşek Dağı" slot makinesi. Şeker Şöleni'nin motorunu kendi temasıyla çalıştırır. Farkı: kanatlı çarpan
   küreleri ana oyunda da düşer (2 ile 500 arası) ve bedava dönüşlerde küreler toplam çarpanda birikir. */

/* ---------- Hesap: ödeme oranı yaklaşık %96,5 (zdsim ile ölçüldü) ---------- */
const ZD_AGIR = SK_AGIR, ZD_CARP = [[2, 26], [3, 20], [4, 14], [5, 11], [6, 8], [8, 7], [10, 6], [12, 4], [15, 3], [20, 2.2], [25, 1.5], [50, 0.6], [100, 0.2], [250, 0.05], [500, 0.02]];
const ZDT = {
  ode: SK_ODE, agir: ZD_AGIR, obek: SK_OBEK, hak: 15, birik: 1, carp: ZD_CARP,
  bol: { ana: 1.4, cifte: 1.42, bedava: 1.55 }, hp: { ana: 0.0204, cifte: 0.0249, bedava: 0.013 }, tp: { ana: 0.0019, cifte: 0.0023, bedava: 0.0182 },
};

/* ---------- Çizim ve ekran ---------- */
KZ_SES.simsek = () => { kzHis(0, 0.07, 3200, 0.3, 0.6, "highpass"); kzHis(0.03, 0.22, 900, 0.2, 0.5); kzHis(0.08, 0.9, 130, 0.5, 0.7, "lowpass"); kzNota(90, 0.04, 0.6, 0.1, "sawtooth", 32); };
KZ_SES.kure = (n = 0) => { kzNota(520 * Math.pow(1.12, n), 0, 0.3, 0.07, "sine", 1040 * Math.pow(1.12, n)); kzNota(1560 * Math.pow(1.12, n), 0.06, 0.25, 0.03, "triangle"); };
const ZD_LIL = '"Cinzel", "Trajan Pro", Georgia, "Times New Roman", serif';
const zdTopNo = (x) => (x >= 100 ? 13 : x >= 25 ? 12 : x >= 10 ? 11 : 10);

/* Yıldırım: iki nokta arasında kırılan yol, birkaç kare titrer ve söner */
function zdYol(x1, y1, x2, y2, s) { let L = [[x1, y1], [x2, y2]]; for (let k = 0; k < 5; k++) { const Y = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], g = (Math.random() - 0.5) * s, dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1; Y.push([(a[0] + b[0]) / 2 - (dy / u) * g, (a[1] + b[1]) / 2 + (dx / u) * g], b); } L = Y; s *= 0.52; } return L; }
function zdSim(m, a, b, guc = 1) { if (!m.sc) return; m.S.push({ a, b, t: 0, ms: 420, son: -99, guc }); }
const zdYer = (m, x, y) => { const s = m.sahne.getBoundingClientRect(), r = m.q("#sk-cv").getBoundingClientRect(); return [r.left - s.left + (x + 0.5) * m.C, r.top - s.top + (y + 0.5) * m.C]; };
const zdEl = (m, sec1, kx = 0.5, ky = 0.5) => { const s = m.sahne.getBoundingClientRect(), r = m.q(sec1).getBoundingClientRect(); return [r.left - s.left + r.width * kx, r.top - s.top + r.height * ky]; };
function zdVur(m, x, y, guc = 1) {
  const z = m.q(".zd-ust"); if (!z) return; clearTimeout(m.vurS); z.classList.remove("vur"); void z.offsetWidth; z.classList.add("vur"); m.vurS = setTimeout(() => z.classList.remove("vur"), 620);
  zdSim(m, zdEl(m, ".zd-zeus", 0.2, 0.3), zdYer(m, x, y), guc); kzSes("simsek");
  if (!sakinHareket() && m.t - (m.cakT || -9999) > 1200) { m.cakT = m.t; m.sahne.classList.remove("cak"); void m.sahne.offsetWidth; m.sahne.classList.add("cak"); }
}
function zdCiz(m, d) {
  const c = m.c, C = m.C;
  // kürelerin çevresinde küçük kıvılcımlar
  if (!sakinHareket()) m.G.forEach((k, x) => k.forEach((h, y) => { if (h.s !== SK_TOP || h.a < 0.5) return; const X = (x + 0.5) * C, Y = (y + h.y + 0.5) * C; if (Y < 0) return; c.strokeStyle = "#fffbd0"; c.lineWidth = 1.4; c.globalAlpha = 0.85; c.beginPath(); for (let i = 0; i < 2; i++) { const a = Math.floor(m.t / 70) * 2.4 + i * 2.8 + h.f, r = C * 0.36; c.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); c.lineTo(X + Math.cos(a + 0.35) * r * 1.22, Y + Math.sin(a + 0.35) * r * 1.22); c.lineTo(X + Math.cos(a + 0.6) * r * 1.02, Y + Math.sin(a + 0.6) * r * 1.02); c.lineTo(X + Math.cos(a + 0.95) * r * 1.25, Y + Math.sin(a + 0.95) * r * 1.25); } c.stroke(); c.globalAlpha = 1; }));
  const s = m.sc; if (!s || (!m.S.length && !m.sKir)) return;
  s.clearRect(0, 0, m.sw, m.sh); m.sKir = m.S.length; s.lineJoin = s.lineCap = "round";
  m.S = m.S.filter((q) => {
    q.t += d; if (q.t >= q.ms) return false;
    if (q.t - q.son > 55) { q.son = q.t; const u = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); q.L = [zdYol(...q.a, ...q.b, u * 0.2)]; for (let i = 0; i < 3; i++) { const p = q.L[0][6 + Math.floor(Math.random() * 20)], a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) + (Math.random() - 0.5) * 2, r = u * (0.12 + Math.random() * 0.14); q.L.push(zdYol(p[0], p[1], p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, r * 0.3)); } }
    const al = (1 - q.t / q.ms) * (Math.random() * 0.3 + 0.7);
    for (const [w, r, a] of [[15, "#5fb8ff", 0.22], [7, "#9fdcff", 0.55], [2.6, "#ffffff", 1]]) { s.globalAlpha = a * al; s.strokeStyle = r; q.L.forEach((L, i) => { s.lineWidth = w * q.guc * (i ? 0.45 : 1); s.beginPath(); L.forEach((p, j) => (j ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.stroke(); }); }
    const g = s.createRadialGradient(q.b[0], q.b[1], 0, q.b[0], q.b[1], C * 0.95); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.4, "rgba(140,215,255,.55)"); g.addColorStop(1, "rgba(80,160,255,0)"); s.globalAlpha = al; s.fillStyle = g; s.fillRect(q.b[0] - C, q.b[1] - C, C * 2, C * 2); s.globalAlpha = 1; return true;
  });
}
const zdLevha = (m, n) => { const b = m.q("#zd-top"); b.textContent = `×${NF.format(n)}`; const p = b.parentNode; p.classList.remove("art"); void p.offsetWidth; p.classList.add("art"); };

Object.assign(ZDT, {
  id: "zd", oyun: "simsek", ad: "Şimşek Dağı", cls: "kz-sk kz-zd", rozet: "simsekci", tane: "Zeus madalyonu", yazi: ZD_LIL, kal: "900", adlar: ZD_AD, svg: ZD_SVG, zemin: zdDag, top: zdTopNo,
  renk: [["#ffcf4a", "#fff6c2"], ["#ff9f2e", "#ffe9a8"], ["#2fd08a", "#ffe27a"], ["#ffc93f", "#ff9cb8"], ["#f01f3e", "#ffc2c4"], ["#9a3df2", "#eed0ff"], ["#ffb412", "#fff7b0"], ["#18c06a", "#c9ffdc"], ["#1f8dff", "#cdeeff"], ["#ffd23d", "#8fe0ff"], ["#fff", "#8fdcff"]],
  buyuk: [[100, "Tanrısal!"], [50, "Efsanevi!"], [25, "Görkemli!"], [10, "Güzel kazanç"]],
  ust: () => `<div class="zd-ust" aria-hidden="true"><div class="zd-lev zl"><small>En çok</small><b>×${NF.format(SK_ENCOK)}</b></div>${zdZeus()}<div class="zd-lev zr"><small class="zgn">Küreler</small><small class="zgc">Toplam çarpan</small><b id="zd-top">×500</b></div></div><canvas class="kz-yag zd-sim" aria-hidden="true"></canvas><div class="kz-yag zd-parla" aria-hidden="true"></div>`,
  kur: (m) => { const cv = m.q(".zd-sim"); m.sw = m.sahne.clientWidth; m.sh = m.sahne.clientHeight; cv.style.width = m.sw + "px"; cv.style.height = m.sh + "px"; m.sc = kzTuval(cv, m.sw, m.sh); },
  ciz: zdCiz,
  basla: "Zeus uyanık, taşlar hazır", sans: ["Bulutlar toplanıyor", "Dağın tepesinden taş yağıyor", "Zeus bakıyor"], yok: ["Bu kez Zeus başka yere baktı", "Gök gürledi, yağmur yağmadı", "Dağ sessiz", "Bir dahaki sefere"], cifteAc: "Zeus madalyonu gelme şansı iki katına çıktı",
  bonusM: "Kürelerin çarpanı burada birikir ve dönüşler bitene kadar silinmez. Üç madalyon beş dönüş daha verir.", yaziR: ["#4a1a02", "#fffbd8", "#ffc62b"], topR: "#1a0a30",
  dustu: (m, h, x, y) => zdVur(m, x, y, h.x >= 25 ? 1.5 : 1),
  cagir: (m) => { let n = 0; m.G.forEach((k, x) => k.forEach((h, y) => { if (h.s === SK_HOROZ) m.bekle(n++ * 170, true).then(() => { if (!m.olu) zdVur(m, x, y); }); })); },
  geceBasla: (m) => zdLevha(m, 0), geceBit: (m) => zdLevha(m, 500),
  birikti: async (m, R) => {
    let c = R.once, n = 0; const T = []; m.G.forEach((k, x) => k.forEach((h, y) => { if (h.s === SK_TOP) T.push([h, x, y]); }));
    for (const [h, x, y] of T) { zdSim(m, zdYer(m, x, y), zdEl(m, "#zd-top"), 0.8); kzSes("kure", n++); c += h.x; zdLevha(m, c); await m.bekle(330); if (m.olu) return; }
  },
  kural: (m, o) => [`<img src="${skKucuk(m, 9)}" alt=""> Dört Zeus madalyonu ${o(3)}, beşi ${o(5)}, altısı ${o(100)} öder ve 15 bedava dönüş açar. Bedava dönüşte üç madalyon 5 dönüş daha ekler.`, `<img src="${skKucuk(m, 11)}" alt=""> Çarpan küresi her an düşebilir, 2 ile 500 arası. Kazançlı çevirmede kürelerin toplamı kazancı çarpar.`, `<img src="${skKucuk(m, 13)}" alt=""> Bedava dönüşlerde küreler toplam çarpanda birikir. Yeni küre düşen her kazançlı dönüş, biriken toplamla çarpılır.`, "Aynı taştan 8 tane nerede olursa olsun öder. Kazananlar kırılır, üsttekiler düşer."],
  geri: "96,5",
});
const simsekSayfasi = () => skSayfa(ZDT);
ROZETLER.push({ id: "simsekci", ad: "Zeus'un eli", acik: "Şimşek Dağı'nda bir turda bahsinin 100 katını kazan" });
