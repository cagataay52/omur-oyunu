/* ÖMÜR: kulübünün maçı canlı. Saha arkadan, tribün hizasından görünür; futbolcular dizilişe göre yer tutar, paslaşır,
   şut çeker. Kaderi fkveri.js içindeki dakika hesabı belirler, burası onu oynatır. Başkan locadan karışabilir. */

const FK_EN = 34, FK_BOY = 105, FK_KW = 5.1, FK_KH = 4.1; // yarı en, boy, kale yarı eni ve yüksekliği (gözle seçilsin diye büyükçe)
Object.assign(KZ_SES, {
  duduk: (n = 1) => { for (let i = 0; i < n; i++) { kzNota(2350, i * 0.32, i === n - 1 ? 0.42 : 0.2, 0.05, "square"); kzNota(2500, i * 0.32 + 0.02, i === n - 1 ? 0.4 : 0.18, 0.03, "square"); } },
  gol: () => { kzHis(0, 2.2, 620, 0.32, 0.4); kzHis(0.05, 1.7, 1500, 0.14, 0.5); [392, 494, 587, 784].forEach((f, i) => kzNota(f, 0.1 + i * 0.09, 0.5, 0.035, "sawtooth")); },
  uuh: () => { kzHis(0, 0.9, 420, 0.24, 0.7); }, vur: () => { kzNota(150, 0, 0.09, 0.2, "sine", 55); kzHis(0, 0.05, 1500, 0.12, 0.8); }, pasv: () => kzNota(190, 0, 0.05, 0.07, "sine", 90),
  tezah: (n = 0) => { [0, 0.13].forEach((g) => kzHis(g, 0.07, 1500 + n * 60, 0.16, 0.9)); kzHis(0, 0.4, 560 + n * 20, 0.09, 0.6); }, direk: () => { kzNota(620, 0, 0.35, 0.12, "triangle", 540); },
});
const fkKod = (ad) => ad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, "").slice(0, 3).toLocaleUpperCase("tr");
let fkSahne = null; // testler ve sonuç ekranı için açık maç
/* ---------- Sahnede kim nerede ---------- */
function fkYerler(diz) { const R = [[0, 3]], D = FK_DIZ[diz] || [4, 4, 2]; D.forEach((n, l) => { const ar = n > 1 ? Math.min(l === 2 ? 16 : 17, 52 / (n - 1)) : 0; for (let i = 0; i < n; i++) { const k = Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2); R.push([(i - (n - 1) / 2) * ar, [21, 46, 71][l] + (l === 1 ? k * 4 : l === 0 ? k * 5 : 0)]); } }); return R; }
function fkSahaKur(m) {
  const M = m.M, v = m.v, T0 = fkT(v, FK_BEN), T1 = fkT(v, M.n), evK = fkKit(M.ev ? T0 : T1), dK = fkKit(M.ev ? T1 : T0, evK), kl = (k, d) => ({ r1: d, r2: "#ffffff", des: 0, sort: "#1d222c", cor: d });
  m.kit = M.ev ? [evK, dK] : [dK, evK]; const say = (c) => Math.min(...[m.kit[0].r1, m.kit[1].r1, "#3fa148"].map((x) => fkFark(x, c))), KR = ["#f5c518", "#e65a9b", "#7a4fd0", "#22b8c9", "#ff7a2f", "#2a2f3a"].sort((a, b) => say(b) - say(a)); m.kitK = [kl(0, KR[0]), kl(0, KR[1])]; m.O = [];
  const ri = tohum("tip" + M.n); for (const t of [0, 1]) { const L = t ? M.rk : M.XI, Y = fkYerler(t ? ["4-4-2", "4-3-3", "4-4-2", "3-5-2"][M.n % 4] : M.dz); L.slice(0, 11).forEach((p, i) => { const g = p.gor || { ten: ri.ara(0, 4), sac: ri.ara(0, 5) }, [bx, by] = Y[i] || [0, 50], o = { t, i, p, bx, by, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, ad: 0, kr: Math.random(), poz: "dur", hed: null, kal: i === 0, tip: { ten: TENLER[g.ten] || TENLER[2], sac: SACLAR[g.sac] || SACLAR[0], no: p.no, kal: i === 0, kel: g.tip === 3 && p.y > 27 && !p.gor ? 1 : 0 } }; m.O.push(o); }); }
  m.top = { x: 0, y: 52.5, z: 0, sah: null, u: null, tur: 0 }; m.pl = []; m.par = []; m.mes = []; fkDizil(m, M.ev ? 0 : 1, true);
}
const fkOz = (t, x, y) => (t ? [-x, FK_BOY - y] : [x, y]);
/* başlama vuruşu: herkes kendi yarısına */
function fkDizil(m, bas, hemen) {
  m.at = null; for (const o of m.O) { if (o.git) continue; const [x, y] = fkOz(o.t, o.bx * 0.92, Math.min(50, o.by * 0.62 + (o.kal ? 0 : 3))); if (hemen) { o.x = x; o.y = y; } else o.hed = { x, y, k: 1.5 }; o.poz = "dur"; }
  const s = m.O.filter((o) => o.t === bas && !o.git).sort((a, b) => b.by - a.by)[0], T = m.top; T.u = null; T.sah = null; const kur = () => { T.x = 0; T.y = 52.5; T.z = 0; s.hed = null; s.x = 0; s.y = bas ? 53.4 : 51.6; T.sah = s; m.tut = 0.5; }; if (hemen) kur(); else { T.x = 0; T.y = 52.5; T.z = 0; fkSonra(m, 1.55, kur); }
}
const fkSonra = (m, s, f) => m.pl.push({ s, f });
const fkUz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* topu bir noktaya ya da oyuncuya yollar */
function fkVur(m, x, y, z, sn, h, bit) { const T = m.top; T.sah = null; T.u = { x0: T.x, y0: T.y, z0: T.z, x, y, z, t: 0, sn, h, bit }; }
function fkPas(m, al, x, y, hiz = 23, h) { const T = m.top, u = Math.hypot(x - T.x, y - T.y), sn = kis(u / hiz, 0.32, 1.35); if (al) al.hed = { x, y, k: sn }; if (Math.random() < 0.5) kzSes("pasv"); fkVur(m, x, y, 0, sn, h == null ? (u > 26 ? u * 0.13 : 0) : h, () => { T.sah = al; al.hed = null; m.tut = 0.28 + Math.random() * 0.5; }); }
/* ---------- Topun ayakta olduğu an: kime atsın ---------- */
function fkOyna(m) {
  const T = m.top, s = T.sah, yon = s.t ? -1 : 1, oz = s.t ? FK_BOY - T.y : T.y, O = m.oran; const sah = O[0] / (O[0] + O[1]), kayip = 0.13 + (s.t ? sah : 1 - sah) * 0.3 + (oz > 74 ? 0.42 : 0) - (oz < 30 ? 0.12 : 0);
  if (Math.random() < kayip && !s.kal) { const r = m.O.filter((o) => o.t !== s.t && !o.git && !o.kal).sort((a, b) => fkUz(a, s) - fkUz(b, s))[Math.random() < 0.6 ? 0 : 1]; fkPas(m, r, r.x + (T.x - r.x) * 0.45, r.y + (T.y - r.y) * 0.45, 20, 0); return; }
  const L = m.O.filter((o) => o.t === s.t && o !== s && !o.git && !(o.kal && oz > 28)).map((o) => { const u = fkUz(o, s), il = (o.y - s.y) * yon; return [o, (u < 6 || u > 44 ? 0.05 : 1) * Math.exp(-Math.abs(u - 17) / 13) * (1 + kis(il / 16, -0.55, 1.5)) * (0.5 + Math.random())]; }).sort((a, b) => b[1] - a[1]);
  const a = L[0][0]; fkPas(m, a, kis(a.x + a.vx * 0.4, -32, 32), kis(a.y + yon * 2.5, 2, 103));
}
/* ---------- Pozisyon: gelen dakikanın şutu ---------- */
function fkAtak(m, e) {
  const T = m.top, yon = e.t ? -1 : 1, gy = e.t ? 0 : FK_BOY; let s = m.O.find((o) => o.t === e.t && o.p === e.o && !o.git) || m.O.filter((o) => o.t === e.t && !o.git).pop(); m.at = { e, s }; m.canliO = s;
  const uz = e.o.m === 3 ? rnd(8, 15) : e.o.m === 2 ? rnd(13, 23) : rnd(6, 11), sx = rnd(-11, 11), sy = gy - yon * uz, kn = Math.random() < 0.45, ar = kn ? (Math.random() < 0.5 ? -1 : 1) * rnd(22, 30) : kis(sx + (Math.random() < 0.5 ? -1 : 1) * rnd(9, 16), -30, 30), ay = gy - yon * (kn ? rnd(6, 16) : uz + rnd(9, 19));
  const as = m.O.filter((o) => o.t === e.t && o !== s && !o.kal && !o.git).sort((a, b) => Math.hypot(a.x - ar, a.y - ay) - Math.hypot(b.x - ar, b.y - ay))[0], d = Math.hypot(ar - T.x, ay - T.y), sn = kis(d / 25, 0.6, 1.7);
  if (T.sah && T.sah.t !== e.t) kzSes("pasv"); fkAnlat(m, fkSoz(m, kn ? "kanat" : "atak", as.p, e.t));
  as.hed = { x: ar, y: ay, k: sn }; s.hed = { x: sx, y: sy + -yon * 5, k: sn + 0.3 }; const kos = m.O.filter((o) => o.t === e.t && o !== s && o !== as && !o.git && o.p.m > 1).slice(-3); kos.forEach((o, i) => (o.hed = { x: (i - 1) * 9 + rnd(-3, 3), y: gy - yon * rnd(12, 22), k: sn + 0.7 }));
  fkVur(m, ar, ay, 0, sn, d > 24 ? d * 0.12 : 0.4, () => { T.sah = as; as.hed = null; fkSonra(m, 0.24, () => { const u = Math.hypot(sx - T.x, sy - T.y), q = kis(u / 26, 0.42, 0.95); s.hed = { x: sx, y: sy, k: q }; kzSes("pasv"); fkVur(m, sx, sy, kn ? 0.5 : 0, q, kn ? 4.6 : 0.2, () => { T.sah = s; s.hed = null; m.agir = 1; fkSonra(m, 0.2, () => fkSut(m, e, s, gy, yon)); }); }); });
}
function fkSut(m, e, s, gy, yon) {
  const T = m.top, k = m.O.find((o) => o.t !== e.t && o.kal && !o.git), yn = Math.random() < 0.5 ? -1 : 1, tip = e.tip; let x, z, y = gy, h = 0.3;
  if (tip === "gol") { x = yn * (2 + Math.random() * 2.4); z = 0.4 + Math.random() * 3; y = gy + yon * 1.6; } else if (tip === "kurt") { x = yn * (0.6 + Math.random() * 3); z = 0.6 + Math.random() * 2.3; y = gy - yon * 1.3; } else if (tip === "direk") { const u = Math.random() < 0.35; x = u ? yn * 2.4 : yn * FK_KW; z = u ? FK_KH : 1 + Math.random() * 2; } else { const u = Math.random() < 0.5; x = u ? yn * Math.random() * 4 : yn * (FK_KW + 1 + Math.random() * 4); z = u ? FK_KH + 1 + Math.random() * 3 : Math.random() * 2.5; y = gy + yon * 7; }
  const sn = kis(Math.hypot(x - T.x, y - T.y) / 27, 0.34, 0.85); kzSes("vur"); s.poz = "kos"; s.don = 0.35;
  if (k) { const git = tip === "kurt" ? x * 0.86 : tip === "gol" ? (Math.random() < 0.7 ? x * 0.45 : -x * 0.5) : x * 0.5; fkSonra(m, sn * 0.36, () => { if (Math.abs(git - k.x) > 0.9 || z > 1.4) { k.poz = "uc"; k.yn = git >= k.x ? 1 : -1; k.don = 0.95; } k.hed = { x: kis(git, -4.6, 4.6), y: gy - yon * 1.2, k: sn * 0.62 }; }); }
  fkVur(m, x, y, z, sn, h, () => fkSonuc(m, e, s, k, gy, yon, x, z));
}
function fkSonuc(m, e, s, k, gy, yon, x, z) {
  const T = m.top, M = m.M; m.agir = 0; const once = [...M.sk]; fkIsle(M, e); fkSkorYaz(m, e.tip === "gol" ? e.t : -1); const geri = (sn) => fkSonra(m, sn, () => { m.at = null; m.canliO = null; if (!k) return fkDizil(m, e.t ? 0 : 1); k.poz = "dur"; k.hed = null; k.x = kis(k.x, -5, 5); T.u = null; T.x = k.x; T.y = k.y; T.z = 0; T.sah = k; m.tut = 0.5; });
  if (e.tip === "gol") {
    T.u = { x0: T.x, y0: T.y, z0: T.z, x: x * 0.9, y: gy + yon * 2.4, z: 0, t: 0, sn: 0.5, h: 0 }; m.file = { t: e.t, g: 1, x }; const biz = !e.t, ev = biz === M.ev; m.sev = { g: ev ? 3.6 : 0.9 }; kzSes(ev || biz ? "gol" : "uuh"); m.bant = { a: "GOL!", b: `${M.dk}' ${e.o.gor ? `${e.o.ad} ${e.o.s}` : `${e.o.ad[0]}. ${e.o.s}`}`, r: m.kit[e.t], g: 0, sn: 2.9 }; fkAnlat(m, fkSoz(m, biz ? (once[0] < once[1] && M.sk[0] === M.sk[1] ? "esit" : M.dk > 84 && M.sk[0] === M.sk[1] + 1 ? "sonan" : "gol") : "yedik", e.o, e.t), biz ? "iyi" : "kt");
    const kx = (x > 0 ? 1 : -1) * 27, ky = gy - yon * 6; s.hed = { x: kx, y: ky, k: 1.9 }; s.sevin = 3; m.O.filter((o) => o.t === e.t && o !== s && !o.kal && !o.git).forEach((o, i) => { o.hed = { x: kx - Math.sign(kx) * (2.4 + (i % 4) * 2), y: ky - yon * (1 + Math.floor(i / 4) * 2.6) + rnd(-1, 1), k: 2.4 + i * 0.08 }; o.sevin = 3; }); if (biz && ev) fkMesale(m, 5); if (biz && !m.az) for (let i = 0; i < 60; i++) m.par.push({ x: rnd(-30, 30), y: gy + rnd(-20, 4), z: 10 + Math.random() * 9, vz: -2 - Math.random() * 2.4, vx: (Math.random() - 0.5) * 3, r: Math.random() < 0.5 ? m.kit[0].r1 : m.kit[0].r2, s: 5, d: Math.random() * 6 });
    fkSonra(m, 3.1, () => { m.O.forEach((o) => (o.sevin = 0)); m.canliO = null; if (M.dk === 45 || M.dk >= 90) { m.at = null; T.sah = null; return; } fkDizil(m, e.t ? 0 : 1); });
  } else if (e.tip === "kurt") { const tut = Math.random() < 0.5 && k; kzSes("uuh"); fkAnlat(m, fkSoz(m, tut ? "tuttu" : "celdi", k ? k.p : e.o, e.t ? 0 : 1)); if (tut) { T.u = null; T.sah = k; T.el = 1; geri(1.1); fkSonra(m, 1.1, () => (T.el = 0)); } else { fkVur(m, x + (x > 0 ? 1 : -1) * rnd(8, 14), gy + yon * 5, 0.3, 0.7, 1.4, () => (T.u = null)); geri(1.4); } }
  else if (e.tip === "direk") { kzSes("direk"); kzSes("uuh"); fkAnlat(m, fkSoz(m, "direk", e.o, e.t)); m.sars = 0.4; fkVur(m, x * 1.7, gy - yon * rnd(9, 16), 0, 0.6, 1, () => (T.u = null)); geri(1.4); }
  else { kzSes("uuh"); fkAnlat(m, fkSoz(m, "dis", e.o, e.t)); T.u = null; geri(1); }
}
function fkMesale(m, n) { if (m.R.sira < 5 || m.az) return; for (let i = 0; i < n; i++) { const k = rnd(1, Math.max(1, m.R.sira - 3)); m.mes.push({ x: rnd(-30, 30), y: 112 + k * 0.95, z: 2.4 + k * 0.8, s: 7 + Math.random() * 3, g: 0, b: Math.random() * 9 }); } }

/* ---------- Spiker ---------- */
const FK_SOZ = {
  atak: ["{a} boş alan buldu, sürüyor.", "Araya atılacak top. {a} başını kaldırdı.", "{a} ortadan geçiyor, kimse karşılamıyor.", "Üçe üç! {a} sürüyor topu."], kanat: ["{a} çizgide, orta geliyor.", "Kanattan {a}, bekini geçti!", "{a} kesti içeri, ceza sahası kalabalık."],
  gol: ["{a} vurdu ve top ağlarda! Locadaki çay tepsisi devrildi.", "GOOOL! {a} köşeyi buldu!", "{a} yanlış ayağıyla vurdu, doğru yere gitti!", "Kaleci uzandı ama {a} çoktan sevinmeye başlamıştı."], esit: ["{a} eşitledi! Stat yerinden oynadı.", "Maç yeniden başlıyor, golün adı {a}!"], sonan: ["SON DAKİKA! {a} attı, yanındaki adama sarıldın. Kim olduğunu bilmiyorsun.", "{a} son dakikada! Hoca sahaya koştu, bir ayakkabısı kulübede kaldı."],
  yedik: ["{a} attı. Locada kimse kimseye bakmıyor.", "Defans birbirine baktı, {a} kaleye baktı.", "Gol rakipten, {a}. Tribünden tek bir sandalye sesi geldi."], tuttu: ["{a} topu göğsünde yumuşattı.", "{a} yerinden bile kıpırdamadı, top ona geldi.", "{a} iki elle, tertemiz."], celdi: ["{a} parmak ucuyla çeldi!", "{a} uçtu! Fotoğrafçılar bunu çekti mi?", "{a} son anda, korner."],
  direk: ["DİREK! {a} ellerini başına koydu.", "Direk! Kale hâlâ sallanıyor. {a} inanamıyor."], dis: ["{a} topu otoparka yolladı.", "{a} vurdu, top taraftara hediye.", "Az farkla dışarıda! {a} çimi suçladı.", "{a} açıyı kapattı ama kendisi için."],
  sari: ["{a} sarı kart gördü. \"Ben ne yaptım?\" işareti de yaptı.", "Hakem {a} için cebine uzandı: sarı."], kir: ["KIRMIZI KART! {a} soyunma odasına gidiyor.", "{a} oyun dışı! Takım bir kişi eksik."], sakat: ["{a} yerde kaldı, sağlık ekibi sahada.", "{a} ayağını tutuyor. Hoca kulübeye döndü."],
  bos: ["Orta sahada top bir türlü yere inmiyor.", "Tribün üçlü çektiriyor.", "Hoca kulübenin önünde aynı işareti dördüncü kez yaptı.", "Çekirdekçi tam önünden geçti, iki dakikayı göremedin.", "Rakip kaleci vakit geçiriyor, tribün saatini gösteriyor.", "Top toplayıcı çocuk topu biraz yavaş verdi. Aferin.", "Oyun sıkıştı, herkes ortada.", "Yan hakem bayrağı kaldırdı. Sonra indirdi."],
};
const fkSozSon = [];
function fkSoz(m, k, p) { const L = FK_SOZ[k].filter((x) => !fkSozSon.includes(x)), s = sec(L.length ? L : FK_SOZ[k]); fkSozSon.push(s); if (fkSozSon.length > 9) fkSozSon.shift(); return s.replaceAll("{a}", p ? p.s : ""); }
function fkAnlat(m, t, c = "") { const e = m.q("#fk-an"); if (!e) return; e.innerHTML = `<b>${Math.max(1, m.M.dk)}'</b><span class="${c}">${esc(t)}</span>`; e.classList.remove("ye"); void e.offsetWidth; e.classList.add("ye"); m.sozT = 0; }

/* ---------- Bir adım ---------- */
function fkAdim(m, dt) {
  const M = m.M, T = m.top; M.cos = Math.max(0, M.cos - dt * 0.055 / m.hz); m.sozT += dt; m.oran = fkOran(M);
  for (const p of [...m.pl]) { p.s -= dt; if (p.s <= 0) { m.pl.splice(m.pl.indexOf(p), 1); p.f(); } }
  // saat: pozisyon oynanırken bekler
  if (!m.at && !m.bek) {
    m.sa += dt * 2.15; while (Math.floor(m.sa) > M.dk && !m.at && !m.bek) {
      const e = fkDak(M); if (!e && M.dk < 90) { if (m.sozT > 6) fkAnlat(m, fkSoz(m, "bos")); } if (e) { if (["gol", "kurt", "dis", "direk"].includes(e.tip)) { m.sa = M.dk; fkAtak(m, e); } else fkDurak(m, e); }
      if (M.dk === 45 && !m.dev) { m.dev = 1; m.bek = "dev"; } else if (M.dk >= 90) m.bek = "son"; else if (m.olay.includes(M.dk) && !m.at && !m.bek) { m.olay = m.olay.filter((x) => x !== M.dk); m.bek = "olay"; }
    }
  }
  if (m.bek && !m.at && m.bek !== "durak") { const b = m.bek; m.bek = "acik"; if (b === "dev") { kzSes("duduk", 2); fkDevre(m); } else if (b === "son") { kzSes("duduk", 3); fkMacSonu(m); } else fkMacOlay(m); return; }
  // top
  const u = T.u; T.tur += dt * 9; if (u) { u.t += dt; const q = Math.min(1, u.t / u.sn), g = 1 - Math.pow(1 - q, 1.25); T.x = u.x0 + (u.x - u.x0) * g; T.y = u.y0 + (u.y - u.y0) * g; T.z = u.z0 + (u.z - u.z0) * g + 4 * u.h * q * (1 - q); if (q >= 1) { T.u = null; if (u.bit) u.bit(); } }
  else if (T.sah && !m.at && !m.bek) { m.tut -= dt; if (m.tut <= 0) fkOyna(m); }
  // oyuncular
  const oz = T.sah ? T.sah.t : m.at ? m.at.e.t : m.sonT || 0; m.sonT = oz; m.top0 = (m.top0 || 0) + (oz === 0 ? dt : 0); m.topT = (m.topT || 0.01) + dt;
  const pr = [0, 1].map((t) => (t === oz ? [] : m.O.filter((o) => o.t === t && !o.kal && !o.git && !o.hed).sort((a, b) => fkUz(a, T) - fkUz(b, T)).slice(0, 2)));
  for (const o of m.O) {
    if (o.git && o.git !== 1) continue; if (o.don > 0) { o.don -= dt; if (o.don <= 0) o.poz = "dur"; } let hx, hy, hz = 7.6; const by = o.t ? FK_BOY - T.y : T.y, bx = o.t ? -T.x : T.x;
    if (o.hed) { const h = o.hed; h.k -= dt; hx = h.x; hy = h.y; const d = Math.hypot(hx - o.x, hy - o.y); hz = h.k > 0.03 ? Math.min(19, d / h.k) : 14; if (h.k <= 0 && d < 0.7) { if (!o.sevin && !(m.at && (o === m.at.s))) o.hed = null; } }
    else if (o.kal) { [hx, hy] = fkOz(o.t, kis(bx * 0.13, -3.4, 3.4), kis(2 + (by - 30) * 0.06, 1.6, 7)); }
    else if (T.sah === o) { const yn = o.t ? -1 : 1; hx = o.x + (o.x > 26 ? -2 : o.x < -26 ? 2 : Math.sin(m.t / 700 + o.i) * 2); hy = kis(o.y + yn * 5, 4, 101); hz = 4.6; }
    else { const sah = o.t === oz, k = (by - 52) * (sah ? 0.56 : 0.48) + (sah ? 7 : -5), y = kis(o.by + k, sah ? 14 : 9, sah ? 97 : 82), da = 1 - (sah ? 0 : 0.16); [hx, hy] = fkOz(o.t, kis(o.bx * da + bx * 0.3 + Math.sin(m.t / 1500 + o.i * 2.1) * 2.2, -32, 32), y + Math.cos(m.t / 1700 + o.i * 1.7) * 2); if (pr[o.t].includes(o) && !m.at) { const i = pr[o.t].indexOf(o); hx = T.x + (i ? 3.4 : 1.3); hy = T.y + (o.t ? 1 : -1) * (i ? 4 : 1.6); } }
    const dx = hx - o.x, dy = hy - o.y, d = Math.hypot(dx, dy), h = o.poz === "uc" ? hz : Math.min(hz, d * 3.4), k = Math.min(1, dt * 7); o.vx += ((d > 0.05 ? (dx / d) * h : 0) - o.vx) * k; o.vy += ((d > 0.05 ? (dy / d) * h : 0) - o.vy) * k; if (o.hed) { o.vx = d > 0.05 ? (dx / d) * hz : 0; o.vy = d > 0.05 ? (dy / d) * hz : 0; if (d < hz * dt) { o.x = hx; o.y = hy; o.vx = o.vy = 0; } }
    o.x += o.vx * dt; o.y += o.vy * dt; const s = Math.hypot(o.vx, o.vy); o.ad += s * dt * 0.62; if (o.poz !== "uc" && o.poz !== "kay") o.poz = o.sevin && (s < 2 || o === m.canliO) ? "sevin" : s > 1.1 ? "kos" : "dur";
    if (o.git === 1 && Math.abs(o.x) > 38) o.git = 2;
  }
  if (T.sah && !u) { const o = T.sah, s = Math.hypot(o.vx, o.vy) || 1; if (T.el) { T.x = o.x; T.y = o.y + (o.t ? -0.3 : 0.3); T.z = 2; } else { const k = Math.min(1, dt * 12); T.x += (o.x + (o.vx / s) * 0.9 + 0.35 - T.x) * k; T.y += (o.y + (Math.abs(o.vy) > 0.5 ? (o.vy / s) * 0.9 : (o.t ? -0.8 : 0.8)) - T.y) * k; T.z = 0; } }
  for (const p of m.par) { p.s -= dt; p.x += p.vx * dt; p.z = Math.max(0, p.z + p.vz * dt); p.d += dt * 5; } m.par = m.par.filter((p) => p.s > 0); for (const p of m.mes) { p.g += dt; } m.mes = m.mes.filter((p) => p.g < p.s);
  if (m.file) { m.file.g -= dt * 0.9; if (m.file.g <= 0) m.file = null; } if (m.bant) { m.bant.g += dt; if (m.bant.g > m.bant.sn) m.bant = null; } if (m.sev) { m.sev.g -= dt; if (m.sev.g <= 0) m.sev = null; } if (m.sars) m.sars = Math.max(0, m.sars - dt);
  m.yz -= dt; if (m.yz <= 0) { m.yz = 0.3; fkSaatYaz(m); }
}
/* kart ve sakatlık: oyun birkaç saniye durur */
function fkDurak(m, e) {
  m.bek = "durak"; kzSes("duduk"); fkIsle(m.M, e); fkAnlat(m, fkSoz(m, e.tip, e.o), e.tip === "sari" ? "" : e.t ? "iyi" : "kt"); const o = m.O.find((x) => x.p === e.o && x.t === e.t); m.kart = { tip: e.tip, o, g: 1.5 };
  if (o && e.tip !== "sari") { const y = o.x > 0 ? 1 : -1; fkSonra(m, 0.9, () => { if (m.top.sah === o) m.top.sah = m.O.find((x) => x !== o && x.t === o.t && !x.git && !x.kal); o.hed = { x: y * 41, y: 52, k: 4 }; if (e.tip === "kir") o.git = 1; else fkSonra(m, 3.6, () => { const yd = m.v.kadro.filter((p) => !m.M.XI.includes(p) && !p.x).sort((a, b) => (a.m === e.o.m ? 0 : 1) - (b.m === e.o.m ? 0 : 1) || b.g - a.g)[0]; o.hed = null; if (yd) { m.M.XI[m.M.XI.indexOf(e.o)] = yd; o.p = yd; o.tip = { ...o.tip, ten: TENLER[yd.gor.ten], sac: SACLAR[yd.gor.sac], no: yd.no }; o.x = y * 35; fkAnlat(m, `Yerine ${yd.no} numara ${yd.s} girdi.`); } }); }); }
  fkSonra(m, 1.5, () => { m.kart = null; if (m.bek === "durak") m.bek = m.M.dk >= 90 ? "son" : m.M.dk === 45 && !m.dev ? ((m.dev = 1), "dev") : null; });
}

/* ================= Çizim ================= */
function fkCizKur(m, kap, cv) {
  const R = (m.R = { w: 0, h: 0, cy: 6, cx: 0 }), M = m.M, v = m.v, kap2 = M.ev ? v.tes.kap : Math.min(5, v.lig + (M.n % 3 === 0 ? 1 : 0)), ist = M.ev ? fkT(v, FK_BEN) : fkT(v, M.n), r = tohum("trb" + M.n);
  Object.assign(R, { kap: kap2, sira: [0, 6, 10, 15, 21, 27][kap2], yan: [0, 0, 8, 12, 16, 19][kap2], gece: M.ev ? v.tes.isik : v.lig > 0, cim: M.ev ? v.tes.cim : Math.min(3, v.lig), r1: ist[1], r2: ist[2], dolu: kis(M.sey / FK_KAP[kap2], 0.12, 1) });
  R.renk = [R.r1, R.r2, "#efe2cf", "#272c38", renkKat(R.r1, "#ffffff", 0.3), R.r1]; const el = [m.kit[M.ev ? 1 : 0].r1, m.kit[M.ev ? 1 : 0].r2];
  // karşı tribün: her sıra bir şerit, üç ayrı hareket hali
  R.serit = Array.from({ length: Math.max(R.sira, 1) }, (_, k) => { const L = []; for (let i = 0; i < 96; i++) if (r() < R.dolu * (k ? 1 : 0.9)) { const dep = i > 80 && R.sira > 5; L.push([i + r() * 0.4, dep ? el[r() < 0.6 ? 0 : 1] : R.renk[Math.floor(r() * 6)], TENLER[Math.floor(r() * 5)], r()]); } return [0, 1, 2].map((q) => { const c = document.createElement("canvas"); c.width = 960; c.height = 26; const x = c.getContext("2d"); for (const [i, rk, tn, f] of L) { const y = q === 0 ? 8 : q === 1 ? 8 - (f > 0.45 ? 3 : 0) : 8 - (f < 0.6 ? 4 : 1); x.fillStyle = rk; x.fillRect(i * 10, y + 5, 7.6, 14); if (q === 2 && f < 0.5) { x.fillRect(i * 10 - 0.6, y - 4, 1.900, 10); x.fillRect(i * 10 + 6.4, y - 4, 1.900, 10); } x.fillStyle = tn; x.beginPath(); x.arc(i * 10 + 3.800, y + 2.4, 3.1, 0, 7); x.fill(); } return c; }); });
  R.yanK = Array.from({ length: 2 }, () => { const L = R.renk.map(() => []); for (let k = 0; k < R.yan; k++) for (let y = -10; y < 112; y += 1.9) if (r() < R.dolu) L[Math.floor(r() * 6)].push([k, y + r() * 0.6, r() * 6.28]); return L; });
  R.yama = Array.from({ length: 16 }, () => [r() * 60 - 30, r() * 100, 2 + r() * 5]); R.agac = Array.from({ length: 34 }, (_, i) => [-66 + i * 4 + r() * 2, 122 + r() * 16, 5 + r() * 5, r()]); R.yagmur = M.hava === "yağmurlu" ? Array.from({ length: 70 }, () => [r(), r(), 0.6 + r() * 0.6]) : null;
  R.boyut = () => { if (R.c && ++R.bk % 12) return; R.bk = 0; const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h || (w === R.w && h === R.h)) return; R.w = w; R.h = h; R.c = kzTuval(cv, w, h); const we = Math.min(w, h * 0.98); R.F = (46 * we) / 42; R.H = (21.9 * h) / R.F; R.uf = h * 0.104; const o = Math.min(2.5, window.devicePixelRatio || 1); R.ol = kis((R.F / 34) * 1.8 * 2.15 / 57 * o, 1, 3.2); };
  R.p = (x, y, z = 0) => { const d = Math.max(4, y - R.cy), s = R.F / d; return [R.w / 2 + (x - R.cx) * s, R.uf + (R.H - z) * s, s]; };
}
function fkCiz(m, d) {
  const R = m.R; R.boyut(); if (!R.c) return; const c = R.c, W = R.w, H = R.h, T = m.top, P = R.p, k = Math.min(1, d / 1000 * 2.6), M = m.M; R.cy += (kis(T.y - 46, -33, 63) - R.cy) * k; R.cx += (T.x * 0.42 - R.cx) * k; const sr = m.sars ? Math.sin(m.t / 16) * m.sars * 9 : 0; c.save(); c.translate(sr, 0);
  const poly = (L, f) => { c.fillStyle = f; c.beginPath(); L.forEach(([x, y, z], i) => { const q = P(x, y, z); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); }, gk = R.gece;
  // gökyüzü
  const g = c.createLinearGradient(0, 0, 0, H * 0.5); if (gk) { g.addColorStop(0, "#070d1e"); g.addColorStop(1, "#1a2c4c"); } else if (M.hava === "açık") { g.addColorStop(0, "#4f9fe0"); g.addColorStop(1, "#cfeaf7"); } else { g.addColorStop(0, "#7d8d9c"); g.addColorStop(1, "#c6d0d6"); } c.fillStyle = g; c.fillRect(-10, 0, W + 20, H);
  poly([[-160, 100], [160, 100], [160, 175], [-160, 175]], gk ? "#142420" : "#6fa257"); poly([[-160, -30], [160, -30], [160, 112], [-160, 112]], gk ? "#1d2f35" : R.kap ? "#8d8f86" : "#7fae62");
  if (R.sira < 12) for (const [x, y, z, t] of R.agac) { const q = P(x, y, 0), s = q[2]; if (q[0] < -40 || q[0] > W + 40) continue; c.fillStyle = gk ? "#0d1f1b" : "#6b4a32"; c.fillRect(q[0] - 0.4 * s, q[1] - z * 0.6 * s, 0.8 * s, z * 0.6 * s); c.fillStyle = gk ? (t < 0.5 ? "#17362c" : "#1d4135") : t < 0.5 ? "#3f8a4c" : "#529a58"; c.beginPath(); c.arc(q[0], q[1] - z * 0.95 * s, z * 0.5 * s, 0, 7); c.fill(); }
  fkTribunCiz(m, c, P, poly);
  // çim
  const Cm = [["#96914f", "#888347"], ["#4f9a45", "#458c3d"], ["#41a54c", "#369636"], ["#37b04e", "#2ca045"]][R.cim]; poly([[-37, -6], [37, -6], [37, 109], [-37, 109]], R.cim ? renkKat(Cm[1], "#000000", 0.14) : "#a08a56");
  for (let i = 0; i < 14; i++) { const y = i * 7.5; if (y + 7.5 < R.cy + 6) continue; poly([[-FK_EN, y], [FK_EN, y], [FK_EN, y + 7.5], [-FK_EN, y + 7.5]], Cm[i % 2]); }
  if (!R.cim) for (const [x, y, z] of R.yama) { const q = P(x, y); if (q[1] > H + 60) continue; c.fillStyle = "rgba(168,138,86,.6)"; c.beginPath(); c.ellipse(q[0], q[1], z * q[2], z * 0.32 * q[2], 0, 0, 7); c.fill(); }
  // çizgiler
  c.strokeStyle = `rgba(255,255,255,${R.cim ? 0.86 : 0.55})`; c.lineWidth = Math.max(1.1, W / 330); c.lineJoin = "round"; const yol = (L) => { c.beginPath(); let b = 0; for (const [x, y] of L) { if (y < R.cy + 5) { b = 0; continue; } const q = P(x, y); b ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); b = 1; } c.stroke(); }, dik = (x1, y1, x2, y2) => yol([[x1, y1], [x1, y2], [x2, y2], [x2, y1]]), yay = (x, y, q, a, b) => yol(Array.from({ length: 22 }, (_, i) => { const w = a + ((b - a) * i) / 21; return [x + Math.cos(w) * q, y + Math.sin(w) * q]; }));
  yol([[-34, 0], [-34, 105], [34, 105], [34, 0], [-34, 0]]); yol([[-34, 52.5], [34, 52.5]]); yay(0, 52.5, 9.15, 0, 6.284); dik(-20.2, 0, 20.2, 16.5); dik(-20.2, 105, 20.2, 88.5); dik(-9.2, 0, 9.2, 5.5); dik(-9.2, 105, 9.2, 99.5); yay(0, 11, 9.15, 0.65, 2.49); yay(0, 94, 9.15, 3.79, 5.63); for (const y of [11, 52.5, 94]) { const q = P(0, y); if (q[1] < H + 10) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(q[0], q[1], 0.3 * q[2], 0.16 * q[2], 0, 0, 7); c.fill(); } }
  fkPanoCiz(m, c, P, poly); fkKaleCiz(m, c, P, FK_BOY, 1);
  // köşe bayrakları, oyuncular ve top: uzaktan yakına
  const L = [...m.O.filter((o) => o.git !== 2), { tp: 1, y: T.y, x: T.x }]; L.sort((a, b) => b.y - a.y); for (const o of L) o.tp ? fkTopCiz(m, c, P) : fkOyuncuCiz(m, c, P, o); fkKaleCiz(m, c, P, 0, -1);
  if (gk) { const q = c.createRadialGradient(W / 2, H * 0.62, H * 0.1, W / 2, H * 0.62, H * 0.8); q.addColorStop(0, "rgba(255,255,240,.1)"); q.addColorStop(0.5, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(3,8,20,.42)"); c.fillStyle = q; c.fillRect(-10, 0, W + 20, H); }
  for (const p of m.par) { const q = P(p.x, p.y, p.z); c.fillStyle = p.r; c.globalAlpha = Math.min(1, p.s); c.fillRect(q[0], q[1], 0.7 * q[2] * Math.abs(Math.cos(p.d)) + 0.6, 0.5 * q[2]); } c.globalAlpha = 1;
  if (R.yagmur) { c.strokeStyle = "rgba(210,225,240,.34)"; c.lineWidth = 1; c.beginPath(); for (const p of R.yagmur) { const y = ((p[1] + (m.t / 700) * p[2]) % 1) * H, x = ((p[0] + y / H * 0.06) % 1) * W; c.moveTo(x, y); c.lineTo(x - 2.5, y + 13); } c.stroke(); }
  c.restore(); if (m.bant) fkBantCiz(m, c, W, H); if (m.kart) fkKartCiz(m, c, W, H);
}
function fkTribunCiz(m, c, P, poly) {
  const R = m.R, W = R.w, n = R.sira, h = 0.8, dr = 0.95, cos = Math.max(m.M.ev ? m.M.cos : 0, m.sev ? kis(m.sev.g / 1.4) : 0), y0 = 112, x0 = 41, kr = renkKat(R.r1, R.gece ? "#1a2430" : "#8a8f96", R.gece ? 0.62 : 0.5), kr2 = renkKat(kr, "#000000", 0.3);
  if (!n) { const s0 = P(0, 108); for (const [i, rk, tn] of [[-30, 0, 1], [-25, 1, 2], [-21, 2, 0], [-13, 3, 3], [-9, 0, 2], [-3, 1, 1], [4, 4, 0], [9, 0, 3], [12, 2, 1], [19, 3, 2], [24, 0, 0], [29, 1, 3]]) { const q = P(i, 109), s = q[2], z = cos > 0.2 ? Math.abs(Math.sin(m.t / 130 + i)) * cos * 1.1 : 0; c.fillStyle = R.renk[rk]; c.fillRect(q[0] - 0.7 * s, q[1] - (3 + z) * s, 1.4 * s, 2.2 * s); c.fillStyle = TENLER[tn]; c.beginPath(); c.arc(q[0], q[1] - (3.7 + z) * s, 0.65 * s, 0, 7); c.fill(); } return s0; }
  const zt = 1.6 + n * h, yt = y0 + n * dr;
  // yan tribünler
  for (const yn of [-1, 1]) { const a = R.yan; if (!a) break; const X = (k) => yn * (x0 + k * dr), z = (k) => 1.6 + k * h, y1 = Math.max(-12, R.cy + 9), y2 = 111; poly([[X(0), y1, 0], [X(0), y2, 0], [X(0), y2, 1.6], [X(0), y1, 1.6]], kr2); poly([[X(0), y1, 1.6], [X(0), y2, 1.6], [X(a), y2, z(a)], [X(a), y1, z(a)]], kr); if (R.kap > 3) poly([[X(0), y2, 1.6], [yn * 36, y0, 1.6], [yn * 36, y0 + a * dr, z(a)], [X(a), y2, z(a)]], renkKat(kr, "#000000", 0.14));
    R.yanK[yn < 0 ? 0 : 1].forEach((L, i) => { c.fillStyle = R.renk[i]; c.beginPath(); for (const [k, y, f] of L) { if (y < y1 + 1) continue; const q = P(X(k + 0.5), y, z(k) + 1.5 + (cos > 0.08 ? Math.max(0, Math.sin(m.t / 120 + f)) * cos * 1.1 : 0)); if (q[0] < -4 || q[0] > W + 4 || q[1] < -4) continue; const s = q[2]; c.rect(q[0] - 0.36 * s, q[1] - 0.45 * s, 0.76 * s, 1.15 * s); } c.fill(); });
    if (R.kap > 2) { const k = a * 0.5, zr = z(a) + 5; poly([[X(k), y1, zr], [X(k), 113, zr], [X(a + 1), 113, zr], [X(a + 1), y1, zr]], R.gece ? "#3a4757" : "#e2e7ea"); poly([[X(k), y1, zr], [X(k), 113, zr], [X(k), 113, zr - 1.5], [X(k), y1, zr - 1.5]], R.r1); } }
  // karşı tribün
  poly([[-46, y0, 0], [46, y0, 0], [46, y0, 1.6], [-46, y0, 1.6]], kr2); poly([[-46, y0, 1.6], [46, y0, 1.6], [46, yt, zt], [-46, yt, zt]], kr);
  for (let k = n - 1; k >= 0; k--) { const y = y0 + k * dr + 0.3, z = 1.6 + k * h, q = P(-46, y, z), e = P(46, y, z), s = q[2], hop = cos > 0.1 ? Math.max(0, Math.sin(m.t / 120 + k * 0.5)) * cos * 0.9 : 0, f = cos > 0.55 ? (Math.floor(m.t / 150 + k) % 2 ? 2 : 1) : cos > 0.12 ? Math.floor(m.t / 260 + k * 1.3) % 3 : Math.floor(m.t / 900 + k * 0.7) % 2; if (q[1] < -20) break; c.drawImage(R.serit[k][f], q[0], q[1] - (2.35 + hop) * s, e[0] - q[0], 2.5 * s); }
  if (R.kap > 2) { const zr = zt + 5.5, yf = y0 + n * dr * 0.55; poly([[-48, yf, zr], [48, yf, zr], [48, yt + 2, zr], [-48, yt + 2, zr]], R.gece ? "#445264" : "#eef1f3"); poly([[-48, yf, zr], [48, yf, zr], [48, yf, zr - 1.7], [-48, yf, zr - 1.7]], R.r1); if (R.gece) for (let i = 0; i < 12; i++) { const q = P(-44 + i * 8, yf, zr - 2), s = q[2]; c.fillStyle = "rgba(255,252,225,.2)"; c.beginPath(); c.arc(q[0], q[1], 2.6 * s, 0, 7); c.fill(); c.fillStyle = "#fffdf0"; c.beginPath(); c.arc(q[0], q[1], 0.6 * s, 0, 7); c.fill(); } }
  else if (R.gece) for (const x of [-52, 52]) { const a = P(x, 118, 0), b = P(x, 118, 30), s = a[2]; c.fillStyle = "#74859a"; c.fillRect(a[0] - 0.4 * s, b[1], 0.8 * s, a[1] - b[1]); c.fillStyle = "rgba(255,252,225,.16)"; c.beginPath(); c.arc(b[0], b[1], 13 * s, 0, 7); c.fill(); c.fillStyle = "#fffdf0"; c.fillRect(b[0] - 3.6 * s, b[1] - 2 * s, 7.2 * s, 4 * s); }
  // skor tabelası
  if (R.kap > 1) { const q = P(0, yt + 1, zt + (R.kap > 2 ? 9 : 4)), s = q[2], w = 20 * s, hh = 7.4 * s, sk = m.M.ev ? m.M.sk : [m.M.sk[1], m.M.sk[0]]; c.fillStyle = "#55677a"; for (const x of [-7, 7]) c.fillRect(q[0] + (x - 0.35) * s, q[1] - 2 * s, 0.7 * s, 8 * s); c.drawImage(fkYazi1(`${sk[0]} - ${sk[1]}`, "#ffcf3d", "#0b0f16", 400, 148, 0.757), q[0] - w / 2, q[1] - hh, w, hh); }
  // meşale ve duman
  for (const p of m.mes) { const q = P(p.x, p.y, p.z), s = q[2], t = m.t / 60 + p.b, sn = Math.min(1, p.g * 3, p.s - p.g); for (let i = 5; i >= 0; i--) { c.fillStyle = `rgba(${230 - i * 8},${120 - i * 4},${110},${0.16 * sn * (1 - i / 7)})`; c.beginPath(); c.arc(q[0] + Math.sin(t / 9 + i) * i * 0.7 * s, q[1] - i * 2 * s, (1.6 + i * 0.95) * s, 0, 7); c.fill(); } c.fillStyle = `rgba(255,70,40,${0.45 * sn})`; c.beginPath(); c.arc(q[0], q[1], (2 + Math.sin(t) * 0.35) * s, 0, 7); c.fill(); c.fillStyle = `rgba(255,240,200,${sn})`; c.beginPath(); c.arc(q[0], q[1], 0.6 * s, 0, 7); c.fill(); }
}
/* yazı tuvali: her karede harf dizmek yerine bir kez yazılıp resim gibi basılır. h: harf boyunun kutuya oranı */
const fkYazR = new Map();
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => fkYazR.clear()); // yazı tipi sonradan inerse yeniden yazılır
function fkYazi1(t, renk, zemin, en, boy, h) {
  const k = [t, renk, zemin, en, boy].join("|"); let r = fkYazR.get(k); if (r) return r; if (fkYazR.size > 60) fkYazR.clear();
  const c = document.createElement("canvas"); c.width = en; c.height = boy; const x = c.getContext("2d"); x.fillStyle = zemin; x.fillRect(0, 0, en, boy); x.fillStyle = renk; x.font = `700 ${boy * h}px "Barlow Condensed","Arial Narrow",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, en / 2, boy * 0.525, en * 0.92); fkYazR.set(k, c); return c;
}
/* reklam panoları */
function fkPanoCiz(m, c, P, poly) {
  const R = m.R, h = 2, A = [["#0d1b33", "#ffffff"], [R.r1, fkUst(R.r1)], ["#f2f2ee", "#b3202c"], ["#0f5c46", "#ffe07a"]]; if (!R.kap) return; const y1 = Math.max(-4, R.cy + 8);
  for (const yn of [-1, 1]) for (let y = -4, i = 0; y < 108; y += 14, i++) if (y + 14 > y1) poly([[yn * 38, Math.max(y, y1)], [yn * 38, y + 13.8], [yn * 38, y + 13.8, h], [yn * 38, Math.max(y, y1), h]], renkKat(A[(i + (yn > 0 ? 1 : 0)) % 4][0], "#000000", 0.12));
  const sp = m.v.sponsor ? m.v.sponsor.ad : "Reklam verin", N = [sp, m.M.ev ? m.v.ad : fkT(m.v, m.M.n)[0], "Topun Dibi", sp, "Damla Su"]; N.forEach((n, i) => { const x = -38 + i * 15.2, a = P(x, 109, h), b = P(x + 15, 109, 0), s = a[2], k = A[i % 4]; if (b[0] < 0 || a[0] > R.w) return; c.drawImage(fkYazi1(n.toLocaleUpperCase("tr"), k[1], k[0], 480, 64, 0.775), a[0], a[1], b[0] - a[0], b[1] - a[1]); });
}
function fkKaleCiz(m, c, P, y, yn) {
  if (y < m.R.cy + 6) return; const w = FK_KW, h = FK_KH, d = 3.2 * yn, f = m.file && (m.file.t ? 0 : 1) === (y ? 1 : 0) ? Math.sin(m.file.g * 14) * m.file.g * 1.1 : 0, A = [[-w, y, 0], [-w, y, h], [w, y, h], [w, y, 0]].map((q) => P(...q)), B = [[-w, y + d + f * yn, 0], [-w * 0.98, y + d * 0.45 + f * yn, h * 0.96], [w * 0.98, y + d * 0.45 + f * yn, h * 0.96], [w, y + d + f * yn, 0]].map((q) => P(...q)), ara = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; c.save();
  c.fillStyle = "rgba(255,255,255,.1)"; c.beginPath(); [B[0], B[1], B[2], B[3]].forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.fill(); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 0.8; c.beginPath(); const cz = (p, q) => { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); };
  for (let i = 0; i <= 14; i++) { const t = i / 14; cz(ara(B[0], B[3], t), ara(B[1], B[2], t)); cz(ara(B[1], B[2], t), ara(A[1], A[2], t)); } for (let i = 0; i <= 6; i++) { const t = i / 6; cz(ara(B[0], B[1], t), ara(B[3], B[2], t)); cz(ara(A[0], A[1], t), ara(B[0], B[1], t)); cz(ara(A[3], A[2], t), ara(B[3], B[2], t)); } c.stroke();
  c.strokeStyle = "#ffffff"; c.lineCap = "round"; c.lineWidth = Math.max(2, A[0][2] * 0.34); c.beginPath(); A.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.restore();
}
function fkTopCiz(m, c, P) { const T = m.top, a = P(T.x, T.y, 0), b = P(T.x, T.y, T.z), s = a[2], r = Math.max(2.5, 0.5 * s); c.fillStyle = "rgba(0,0,0,.32)"; c.beginPath(); c.ellipse(a[0] + T.z * 0.4 * s, a[1], r * 1.05, r * 0.5, 0, 0, 7); c.fill(); const y = b[1] - r * 0.8; c.fillStyle = "#fff"; c.beginPath(); c.arc(b[0], y, r, 0, 7); c.fill(); c.fillStyle = "#22262e"; for (let i = 0; i < 3; i++) { const w = T.tur + i * 2.1; c.beginPath(); c.arc(b[0] + Math.cos(w) * r * 0.55, y + Math.sin(w) * r * 0.55, r * 0.24, 0, 7); c.fill(); } c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 0.7; c.beginPath(); c.arc(b[0], y, r, 0, 7); c.stroke(); }
function fkOyuncuCiz(m, c, P, o) {
  const q = P(o.x, o.y), s = q[2], R = m.R; if (q[1] > R.h + 70 || q[0] < -40 || q[0] > R.w + 40) return; const k = (1.8 * 2.15 * s) / 57, sx = Math.abs(o.vx), sy = Math.abs(o.vy), hiz = Math.hypot(o.vx, o.vy); let yon = hiz > 1.1 ? (sx > sy * 1.15 ? 2 : o.vy > 0 ? 0 : 1) : o.sevin ? 1 : o.t ? 1 : 0; if (o.poz === "uc") yon = o.t ? 1 : 0; const im = fkAdam(o.kal ? m.kitK[o.t] : m.kit[o.t], o.tip, yon, Math.floor(o.ad) % 4, o.poz, R.ol), w = im.width / R.ol, h = 66, zp = o.poz === "sevin" && hiz < 2 ? Math.abs(Math.sin(m.t / 140 + o.i)) * 7 : 0;
  c.fillStyle = "rgba(0,0,0,.27)"; c.beginPath(); c.ellipse(q[0], q[1], 9 * k, 3.4 * k, 0, 0, 7); c.fill(); if (m.top.sah === o && !o.t) { c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = Math.max(1.2, 1.5 * k); c.beginPath(); c.ellipse(q[0], q[1], 11.5 * k, 4.6 * k, 0, 0, 7); c.stroke(); }
  c.save(); c.translate(q[0], q[1] - zp * k); if ((yon === 2 && o.vx < 0 && o.poz !== "uc") || (o.poz === "uc" && o.yn > 0)) c.scale(-1, 1); c.drawImage(im, (-w / 2) * k, -(h - 5) * k, w * k, h * k); c.restore();
  if ((m.top.sah === o && !o.t && !o.kal) || o === m.canliO) { const f = kis(11 * k * 1.25, 10.5, 15), ad = o.p.s; c.font = `700 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; const g = c.measureText(ad).width + 9, y = q[1] - 66 * k - f * 0.6 - zp * k, x = kis(q[0], g / 2 + 3, R.w - g / 2 - 3); c.fillStyle = "rgba(8,14,22,.78)"; c.beginPath(); c.roundRect(x - g / 2, y - f * 0.62, g, f * 1.24, 3); c.fill(); c.fillStyle = "#fff"; c.fillText(ad, x, y + 0.5); }
}
function fkBantCiz(m, c, W, H) {
  const b = m.bant, t = b.g, a = kis(t / 0.28), z = kis((b.sn - t) / 0.3), e = Math.min(kzYum(a), z), y = Math.max(12, H * 0.05), h = 74, r = b.r; c.save(); c.globalAlpha = Math.min(1, e * 1.3); c.beginPath(); c.rect(0, y - 8, W, h + 16); c.clip(); const w = W * e; c.fillStyle = r.r1; c.beginPath(); c.moveTo(-20, y); c.lineTo(w + 30, y); c.lineTo(w + 4, y + h); c.lineTo(-20, y + h); c.fill(); c.fillStyle = fkFark(r.r1, r.r2) > 60 ? r.r2 : "#fff"; c.fillRect(-20, y - 6, w + 40, 5); c.fillRect(-20, y + h + 1, w + 20, 5);
  c.fillStyle = fkUst(r.r1); c.textAlign = "left"; c.textBaseline = "middle"; const kk = 1 + Math.sin(t * 9) * 0.03; c.font = `700 ${50 * kk}px "Barlow Condensed","Arial Narrow",sans-serif`; c.fillText(b.a, 18 - (1 - e) * 80, y + h / 2 + 3); const g = c.measureText(b.a).width + 34; c.font = '700 22px "Barlow Condensed","Arial Narrow",sans-serif'; c.fillText(b.b, g - (1 - e) * 140, y + h / 2 + 3, W - g - 14); c.restore();
}
function fkKartCiz(m, c, W, H) { const k = m.kart; k.g -= 0.016; if (k.tip === "sakat") return; c.save(); c.translate(W - 46, H * 0.24); c.rotate(0.14); c.fillStyle = k.tip === "kir" ? "#e3242b" : "#ffd21f"; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 12; c.beginPath(); c.roundRect(-17, -25, 34, 50, 5); c.fill(); c.restore(); }

/* ================= Maç ekranı ================= */
function fkMacSayfasi() {
  const v = fkVar(), B = fkBenim(v), A = fkT(v, FK_BEN), K = fkT(v, B.n), [e, d] = B.ev ? [A, K] : [K, A];
  return { b: B.n === v.ezeli ? "Derbi" : `${v.hafta + 1}. hafta`, cls: "yr yr-kz kz-kh kz-fk fk-mac", bagla: (el) => fkMacKur(el, v), h: `<div class="kh-sahne" style="--r:${fkParlak(v.r1, v.r2)}"><div class="fk-tb"><span class="fk-tk">${fkArma(e)}<b>${esc(fkKod(e[0]))}</b></span><span class="fk-tt"><b id="fk-s0">0</b><i id="fk-dk">1'</i><b id="fk-s1">0</b></span><span class="fk-tk">${fkArma(d)}<b>${esc(fkKod(d[0]))}</b></span></div>
    <div class="fk-saha" id="fk-gor"><canvas id="fk-cv" role="img" aria-label="Maç sahası"></canvas><div class="fk-an" id="fk-an" aria-live="polite"></div></div><div class="fk-is" id="fk-is"></div>
    <div class="fk-ku"><div class="kh-sc fk-tz" role="radiogroup" aria-label="Hocaya haber">${["Geri çekil", "Dengede kal", "Bastır"].map((a, i) => `<button data-k="tz" data-v="${i}" role="radio" aria-checked="${i === 1}">${a}</button>`).join("")}</div><p class="fk-hk" id="fk-hk"></p><div class="fk-dz"><button class="fk-te" data-k="te"><i id="fk-tf"></i><span>Tribünü coştur</span></button><button data-k="hiz" id="fk-hz" aria-label="Hız">1×</button><button data-k="gec">Bitir</button></div></div><canvas class="kz-yag" id="kh-yag" aria-hidden="true"></canvas></div>` };
}
function fkMacKur(el, v) {
  const sahne = el.querySelector(".kh-sahne"), q = (s) => sahne.querySelector(s), m = kzSaat(sahne); fkYazi(); v.mac = 1; kaydet(); const M = fkMac(v); Object.assign(m, { v, q, sahne, M, hz: 1, sa: 0, dev: 0, bek: null, at: null, hak: 3, sozT: 0, yz: 0, tut: 0.5, oran: fkOran(M), olay: [rnd(17, 38), ...(sans(0.6) ? [rnd(54, 78)] : [])], az: matchMedia("(prefers-reduced-motion: reduce)").matches }); fkSahne = m;
  fkSahaKur(m); fkCizKur(m, q("#fk-gor"), q("#fk-cv")); kzSes("duduk", 1); fkAnlat(m, M.derbi ? "Derbi başladı. Kimse yerine oturmuyor." : `${M.hava === "yağmurlu" ? "Yağmur altında" : "Tribünde " + NF.format(M.sey) + " kişi var,"} maç başladı.`); fkSkorYaz(m, -1); fkSaatYaz(m); fkHakYaz(m);
  const yatay = matchMedia("(orientation: landscape) and (max-height: 499px)"); m.her = (d) => { if (yatay.matches) return; if (!m.dur && !m.bitti) { const dt = Math.min(0.05, d / 1000); for (let i = 0; i < m.hz; i++) if (!m.dur && !m.bitti) fkAdim(m, dt * (m.agir && m.hz === 1 ? 0.72 : 1)); } fkCiz(m, d); };
  sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b || b.closest(".kz-pano") || m.bitti) return; const k = b.dataset.k; if (k === "hiz") { m.hz = m.hz === 1 ? 2 : m.hz === 2 ? 4 : 1; b.textContent = m.hz + "×"; } else if (k === "te") fkTezahurat(m, b); else if (k === "tz") fkHaber(m, +b.dataset.v); else if (k === "gec") { m.dur = 1; kzPano(sahne, "Kalanını özetten izle", "<p>Maçın geri kalanı sen bakmadan oynanır. Sonuç az sonra gelir.</p>", [["Özete geç", () => { m.dur = 0; fkGec(m); }, "ana"], ["Maçta kal", () => (m.dur = 0)]]); } });
  m.bekle(1e12, true).then(() => { if (!m.bitti) { m.bitti = 1; while (M.dk < 90) fkIsle(M, fkDak(M)); if (m.at) fkIsle(M, m.at.e); v.mac = null; fkMacDefter(v, M, fkOdeme(m)); kaydet(); } }); // ekran kapandı: maç yarım kalmaz
}
function fkTezahurat(m, b) { const M = m.M; M.cos = kis(M.cos + 0.13 * (1.15 - M.cos), 0, 1); m.sayT = (m.sayT || 0) + 1; kzSes("tezah", m.sayT % 4); if (M.cos > 0.72 && M.ev && m.mes.length < 2) fkMesale(m, 1); b.classList.remove("bas"); void b.offsetWidth; b.classList.add("bas"); }
function fkHaber(m, i) { const M = m.M; if (M.tz === i) return; if (!m.hak) { fkAnlat(m, "Hoca telefonu kulübedeki su kovasına koymuş. Artık açmıyor."); return; } m.hak--; M.tz = i; kzSes("tik"); m.q(".fk-tz").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-checked", j === i)); fkAnlat(m, ["Haber gitti: takım geriye yaslandı.", "Haber gitti: hoca eski düzene döndü.", "Haber gitti: herkes ileri çıkıyor."][i]); fkHakYaz(m); }
const fkHakYaz = (m) => (m.q("#fk-hk").textContent = m.hak ? `Hocaya ${m.hak} haber daha yollayabilirsin` : "Hoca artık telefonunu açmıyor");
function fkSkorYaz(m, g) { const S2 = m.M.ev ? m.M.sk : [m.M.sk[1], m.M.sk[0]]; [0, 1].forEach((i) => { const e = m.q("#fk-s" + i); e.textContent = S2[i]; if (g >= 0 && (m.M.ev ? g : 1 - g) === i) { e.classList.remove("ye"); void e.offsetWidth; e.classList.add("ye"); } }); }
function fkSaatYaz(m) { const M = m.M; m.q("#fk-dk").textContent = `${Math.max(1, M.dk)}'`; const p = Math.round(kis((m.top0 / m.topT) * 100 || 50, 22, 78)), s = (a, b) => (M.ev ? `${a}–${b}` : `${b}–${a}`); m.q("#fk-is").innerHTML = `<span>Topa sahip olma <b>%${M.ev ? p : 100 - p}–${M.ev ? 100 - p : p}</b></span><span>Şut <b>${s(M.sut[0], M.sut[1])}</b></span><span>İsabet <b>${s(M.isa[0], M.isa[1])}</b></span>`; m.q("#fk-tf").style.width = Math.round(M.cos * 100) + "%"; }
function fkGec(m) { const M = m.M; if (m.at) { fkIsle(M, m.at.e); m.at = null; } while (M.dk < 90) fkIsle(M, fkDak(M)); fkSkorYaz(m, -1); kzSes("duduk", 3); fkMacSonu(m); }

/* ---------- Seçim kutuları ---------- */
function fkSorPano(m, b, t, s, r) {
  m.dur = 1; const p = kzPano(m.sahne, b, `<p>${esc(t)}</p><div class="kh-se">${s.map(([a], i) => `<button data-s="${i}">${esc(a)}</button>`).join("")}</div>`, []); p.classList.add("kh-olay"); p.onclick = (e) => { const x = e.target.closest("[data-s]"); if (!x) return; p.remove(); const c = s[+x.dataset.s][1](m.M, m.v); m.dur = 0; m.bek = null; if (c) fkAnlat(m, c); if (r) r(); fkSaatYaz(m); }; const o = p.querySelector("[data-s]"); if (o) o.focus({ preventScroll: true });
}
const fkPrim = (v) => Math.max(2e4, Math.round((v.kadro.reduce((a, p) => a + p.u, 0) / 22) * 0.3 / 1e4) * 1e4);
function fkDevre(m) {
  const M = m.M, [a, b] = M.sk, pr = fkPrim(m.v), geri = () => { fkDizil(m, M.ev ? 1 : 0, true); kzSes("duduk"); }; m.sa = 45;
  fkSorPano(m, `Devre arası, ${M.ev ? `${a}-${b}` : `${b}-${a}`}`, a > b ? "Soyunma odasının kapısındasın. İçeriden gülüşmeler geliyor." : a === b ? "Soyunma odasının kapısındasın. İçeride sadece bant sesi var." : "Soyunma odasının kapısındasın. İçeride kimse konuşmuyor.", [
    [`Kazanırsanız ${khTL(pr)} prim de`, (M) => { M.prim = pr; M.ek += 2.4; return "Prim sözü duyuldu, takım koridorda koşmaya başladı."; }], ["Kapıyı açıp bağır", (M, v) => { const i = sans(a < b ? 0.6 : 0.35); M.ek += i ? 2.6 : -2.2; for (const p of M.XI) p.mo = kis(p.mo + (i ? 1 : -4)); return i ? "Bağırdın. Kaptan ayağa kalktı, diğerleri de." : "Bağırdın. Hoca kapıyı yüzüne kapattı, takım küstü."; }], ["Çay söyle, hocaya karışma", (M) => { M.ek += 0.7; return "Hoca tahtaya üç ok çizdi. Kimse karışmadı, iyi oldu."; }] ], geri);
}
const FK_MACOL = [
  { k: (M) => M.ev, b: "Hakem", m: (M) => `Hakem tartışmalı bir pozisyonu geçti. Bütün tribün locaya, sana bakıyor.`, s: [["Ayağa kalk, itiraz et", (M, v) => { v.tar = kis(v.tar + 1.5); if (sans(0.4)) { M.ek -= 1.2; return "Hakem locayı gösterip raporuna bir şey yazdı. Tribün seni alkışladı."; } M.cos = 1; return "Bütün stat seninle ayağa kalktı!"; }], ["Oturduğun yerden sakin kal", (M, v) => { v.itibar = kis(v.itibar + 1); return "Kameralar sakin başkanı gösterdi. Federasyon bunu sevdi."; }]] },
  { b: "Rakip başkan", m: (M, v) => `${ek(fkT(v, M.n)[0], "in")} başkanı yanına geldi: "Yemeğine iddiaya var mısın?"`, s: [["Varım, kaybeden ısmarlar", (M) => { M.idd = 1; return "El sıkıştınız. Şimdi kebap da sahada."; }], ["Çayını uzat, maça dön", (M, v) => { v.itibar = kis(v.itibar + 0.5); return "Çayını aldı, şekersiz içti. Dost kaldınız."; }]] },
  { k: (M) => M.ev, b: "Meşale", m: () => "Kale arkasında meşaleler yandı. Güvenlik telsizden soruyor: \"Başkanım, müdahale edelim mi?\"", s: [["Bırakın, coşsunlar", (M, v) => { M.cos = 1; if (fkSahne) fkMesale(fkSahne, 6); v.tar = kis(v.tar + 1.5); const c = Math.round(fkL(v).odul * 0.004 / 1e4) * 1e4 + 2e4; v.kasa -= c; return `Stat duman altında. Federasyondan ${khTL(c)} ceza gelecek.`; }], ["Söndürün, kural kural", (M, v) => { v.tar = kis(v.tar - 1.5); v.itibar = kis(v.itibar + 1); return "Söndürdüler. Kale arkası on dakika sustu."; }]] },
  { b: "Yetenek avcısı", m: (M) => { const p = [...M.XI].sort((a, b) => fkDeger(b) - fkDeger(a))[0]; return `Locanın önündeki yabancı adam ${p.ad} ${ek(p.s, "in")} her koşusunu deftere yazıyor.`; }, s: [["Yanına otur, oyuncunu öv", (M, v) => { const p = [...v.kadro].sort((a, b) => fkDeger(b) - fkDeger(a))[0], f = Math.round((fkDeger(p) * (1.15 + Math.random() * 0.5)) / 1e4) * 1e4; v.gelen = v.gelen.filter((g) => g.id !== p.id); v.gelen.push({ id: p.id, n: sec(v.dunya[Math.min(3, v.lig + 1)]).n, f }); return `Kartını bıraktı. ${p.s} için teklif masanda: ${khTL(f)}.`; }], ["Önünden geç, görüşünü kapat", (M) => { M.ek += 0.5; return "Adam üç dakika sadece ceketini gördü."; }]] },
  { k: (M) => M.sk[0] < M.sk[1], b: "Kulübe", m: (M, v) => `Tribün "${v.td ? v.td.s : "Hoca"} istifa" diye bağırıyor. Hoca arkasına dönüp locaya baktı.`, s: [["Başparmağını kaldır", (M, v) => { M.ek += 1.6; if (v.td) v.td.g = kis(v.td.g + 0.5); return "Hoca başını salladı, ceketini çıkardı. Oyun değişti."; }], ["Gözlerini kaçır", (M, v) => { M.ek -= 1; v.tar = kis(v.tar + 1); return "Tribün haklı olduğunu düşündü. Hoca da."; }]] },
  { k: (M) => M.sk[0] > M.sk[1], b: "Vakit", m: () => "Öndesiniz. Yardımcın eğildi: \"Başkanım, top toplayıcı çocuklar biraz ağırdan alsın mı?\"", s: [["Alsınlar, ne olacak", (M, v) => { M.ek += 1.4; v.itibar = kis(v.itibar - 2); return "Bir çocuk topu almaya üç tur atarak gitti."; }], ["Hayır, oyun oynansın", (M, v) => { v.itibar = kis(v.itibar + 1.5); v.soz = kis(v.soz + 2); return "Top hemen geri geldi. Rakip taraftar bile alkışladı."; }]] },
  { b: "Çocuk taraftar", m: () => "Elinde karton bir pankart olan çocuk locanın önünde: \"Başkan amca, formanı değil kravatını ver!\"", s: [["Kravatını çıkarıp ver", (M, v) => { v.tar = kis(v.tar + 2); v.soz = kis(v.soz + 3); st("mutluluk", 2); return "Çocuk kravatı başına bağladı. Kameralar bayıldı."; }], ["Atkı yollat", (M, v) => { v.tar = kis(v.tar + 1); return "Atkı elden ele çocuğa ulaştı."; }]] },
];
function fkMacOlay(m) { const L = FK_MACOL.filter((o) => (!o.k || o.k(m.M, m.v)) && !(m.gor || (m.gor = [])).includes(o)), o = sec(L); if (!o) { m.bek = null; return; } m.gor.push(o); fkSorPano(m, o.b, o.m(m.M, m.v), o.s); }

/* ---------- Son düdük ---------- */
function fkOdeme(m) { const M = m.M, v = m.v, R = fkMacBitir(v, M); if (M.prim && M.sk[0] > M.sk[1]) { v.kasa -= M.prim; R.prim = M.prim; } v.izl = (v.izl || 0) + 1; return R; }
function fkMacDefter(v, M, R) {
  let e = null; for (let i = S.log.length - 1; i >= 0 && S.log[i].y === S.yas; i--) if (S.log[i].fk) { e = S.log[i]; break; } if (!e) { kayit("", "olay"); e = S.log[S.log.length - 1]; e.fk = 1; e.gn = [0, 0, 0]; } e.gn[R.s]++; e.m = `${ek(v.ad, "in")} ${e.gn[0] + e.gn[1] + e.gn[2]} maçını locadan izledin: ${e.gn[2]} galibiyet, ${e.gn[1]} beraberlik, ${e.gn[0]} mağlubiyet. ${fkL(v).ad} sıralamasında ${R.yer}. sıradasınız.`; e.t = e.gn[2] > e.gn[0] ? "iyi" : e.gn[2] < e.gn[0] ? "kotu" : "olay";
  const g = (S.bu.fkM = (S.bu.fkM || 0) + 1); if (g < 9) st("mutluluk", R.s === 2 ? (M.derbi ? 5 : 2) : R.s === 1 ? 0 : M.derbi ? -4 : -1); if (R.s === 2 && M.derbi) rozetVer("fk-derbi");
}
function fkMacSonu(m) {
  if (m.bitti) return; m.bitti = 1; const v = m.v, M = m.M, R = fkOdeme(m); v.mac = null; fkMacDefter(v, M, R); let id = ""; if (M.idd) { const c = fx(2500), k = M.sk[0] > M.sk[1]; if (M.sk[0] !== M.sk[1]) { if (!k) para(-c); id = k ? "Yemeği rakip başkan ısmarladı, tatlıyı da." : `İddiayı kaybettin, kebaplar ${tl(c)} tuttu.`; } else id = "Berabere: herkes kendi kebabını ödedi."; }
  kaydet(); const H = v.haber[0], gl = (t) => M.ol.filter((e) => e.tip === "gol" && e.t === t).map((e) => `${e.o.s} ${e.dk}'`).join(", "), A = fkT(v, FK_BEN), K = fkT(v, M.n), [e, d] = M.ev ? [A, K] : [K, A], dt = Math.round(R.tar) - Math.round(R.tar0);
  if (R.s === 2 && !m.az) kzYagmur(m, m.q("#kh-yag"), fkKonfeti(v), M.derbi ? 3200 : 2000, M.derbi ? 70 : 40); kzSes(R.s === 2 ? "buyuk" : R.s ? "tik" : "yok");
  setTimeout(() => { if (!m.sahne.isConnected) return; const p = kzPano(m.sahne, "Maç bitti", `<div class="fk-ga"><small>TOPUN DİBİ, ${esc(fkL(v).ad)} ${R.hafta}. hafta</small><b>${esc(H.m)}</b></div><div class="fk-sn"><span>${fkArma(e)}<small>${esc(e[0])}</small></span><strong>${M.ev ? `${M.sk[0]}-${M.sk[1]}` : `${M.sk[1]}-${M.sk[0]}`}</strong><span>${fkArma(d)}<small>${esc(d[0])}</small></span></div>${gl(0) || gl(1) ? `<p class="fk-gl">${[gl(M.ev ? 0 : 1), gl(M.ev ? 1 : 0)].map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}
    <div class="fk-rp"><div><span>Sıra</span><b>${R.yer}.</b>${R.once !== R.yer ? `<em class="${R.yer < R.once ? "iyi" : "kt"}">${R.yer < R.once ? "▲" : "▼"} ${Math.abs(R.yer - R.once)}</em>` : ""}</div><div><span>Taraftar</span><b>${Math.round(R.tar)}</b>${dt ? `<em class="${dt > 0 ? "iyi" : "kt"}">${dt > 0 ? "+" : "−"}${Math.abs(dt)}</em>` : ""}</div><div><span>${M.ev ? "Gişe" : "Deplasman"}</span><b>${M.ev ? khTL(R.bilet) : "Gişe yok"}</b></div></div>
    ${[R.prim ? `Söz verdiğin ${khTL(R.prim)} prim soyunma odasında dağıtıldı.` : "", R.sakat ? `${R.sakat.ad} ${R.sakat.s} ${R.sakat.x} hafta yok.` : "", R.ceza ? `${R.ceza.ad} ${R.ceza.s} gelecek maçta cezalı.` : "", id].filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("")}`, [["Kulübe dön", () => sayfaGeri(), "ana"]]); p.classList.add("kh-son", "fk-son"); p.onclick = (e) => { if (e.target.closest("[data-i]")) { p.remove(); sayfaGeri(); } }; }, R.s === 2 ? 900 : 500);
}
const fkKonfeti = (v) => [v.r1, v.r2, "#ffffff"].map((r) => { const c = document.createElement("canvas"); c.width = 30; c.height = 18; const x = c.getContext("2d"); x.fillStyle = r; x.fillRect(0, 0, 30, 18); return c; });
/* yarım kalan maç (uygulama kapanmış): bir kez, izlemeden oynanır */
function fkYarim(v) { if (!v.mac) return; v.mac = null; const R = fkHizli(v); kaydet(); setTimeout(() => fkEkr && fkEkr.sahne.isConnected && khSoyle(fkEkr, `Yarım kalan maç ${R.M.sk[0]}-${R.M.sk[1]} bitti.`), 300); }
function fkYazi() { if (document.getElementById("fk-yazi")) return; const l = document.createElement("link"); l.id = "fk-yazi"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap"; document.head.append(l); l.onload = () => { try { document.fonts.load('700 20px "Barlow Condensed"', "ŞĞİ 09").then(() => { for (const k in fkAdamD) delete fkAdamD[k]; }); } catch (e) {} }; }
