/* ÖMÜR: kendi kumarhanenin canlı salonu. Zemin, eşyalar ve insanlar tek tuvale çizilir; müşteriler kapıdan girer,
   yolunu bulur, oturur, oynar, susar, sıkılır, gider. Aynı motor hem yönetim ekranında hem gala gecesinde çalışır. */

const khImg = {};
/* eşyanın resmi; hazır değilse null döner ve yüklenince kendiliğinden görünür */
function khResim(t, d, g) {
  const k = `${t}|${d}|${g}`; if (k in khImg) return khImg[k]; khImg[k] = null; const b = kiBoy(t);
  svgResim(kiSvg(t, g, d)).then((im) => { const c = document.createElement("canvas"); c.width = b.w * 2; c.height = b.h * 2; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); khImg[k] = c; }).catch(() => { delete khImg[k]; }); return null;
}
const khIsik = {}; const khIsikAl = (r) => { if (khIsik[r]) return khIsik[r]; const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"), g = x.createRadialGradient(48, 48, 2, 48, 48, 48); g.addColorStop(0, r); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (khIsik[r] = c); };
const KH_ISIK = { seker: "rgba(255,79,154,.55)", simsek: "rgba(90,120,255,.6)", yedi: "rgba(255,70,70,.5)", ucurtma: "rgba(70,190,255,.5)", blackjack: "rgba(60,230,150,.42)", rulet: "rgba(60,230,150,.42)", poker: "rgba(80,150,255,.42)", bar: "rgba(255,190,90,.6)", sahne: "rgba(255,80,120,.6)", vip: "rgba(180,110,255,.55)", akvaryum: "rgba(80,210,255,.6)", fiskiye: "rgba(120,220,255,.4)", vezne: "rgba(255,210,120,.4)" };

/* Tuvali, kamerayı ve çizim sırasını kurar */
function khSahneKur(m, kap, cv) {
  const R = (m.R = { s: 1, px: 0, py: 0, yak: 1, cw: 0, ch: 0, anah: "", z: null, zemin: null }), v = m.v;
  R.yukle = () => {
    const B = khBoy(v), an = [B.W, B.H, v.tema, v.ad, v.renk].join("|"); if (R.anah === an) return; R.anah = an; const z = kiSalonSvg(B.W, B.H, v.tema, v.ad, v.renk);
    svgResim(z.svg).then((im) => {
      if (m.olu || R.anah !== an) return; const bas = () => { if (m.olu || R.anah !== an) return; const c = document.createElement("canvas"); c.width = z.GW * 2; c.height = z.GH * 2; const x = c.getContext("2d"); x.scale(2, 2); x.drawImage(im, 0, 0, z.GW, z.GH); R.zemin = c; R.z = z; R.cw = 0; };
      bas();
    }).catch(() => {});
  };
  R.boyut = () => {
    const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h || !R.z || (w === R.cw && h === R.ch)) return; R.cw = w; R.ch = h; R.c = kzTuval(cv, w, h); R.otur();
  };
  R.otur = () => { const z = R.z, s0 = Math.min(R.cw / z.GW, (R.ch - 4) / z.GH); R.s0 = s0; R.s = Math.max(s0, 0.44) * R.yak; R.sinir(); };
  R.sinir = () => { const z = R.z, w = z.GW * R.s, h = z.GH * R.s, f = (p, a, b) => (b <= a ? 0 : kis(p, -(b - a) / 2, (b - a) / 2)); R.px = f(R.px, R.cw, w); R.py = f(R.py, R.ch, h); R.ox = (R.cw - w) / 2 + R.px + z.X0 * R.s; R.oy = (R.ch - h) / 2 + R.py + z.Y0 * R.s; };
  R.ek = (x, y, z = 0) => [R.ox + KI_X(x, y) * R.s, R.oy + KI_Y(x, y, z) * R.s];
  R.kare = (X, Y) => { const a = (X - R.ox) / R.s / 32, b = (Y - R.oy) / R.s / 16; return [(a + b) / 2, (b - a) / 2]; };
  /* dokunulan eşya: önden arkaya, resmin dolu pikseline bakılır */
  R.dokunulan = (X, Y) => { for (let i = m.sira.length - 1; i >= 0; i--) { const e = m.sira[i], im = khResim(e.t, e.d, khGorevli(m, e)), b = kiBoy(e.t); if (!im) continue; const [ox, oy] = R.ek(e.x, e.y), u = Math.round(((X - ox) / R.s + (e.d ? b.w - b.sol : b.sol)) * 2), w = Math.round(((Y - oy) / R.s + b.ust) * 2); if (u < 0 || w < 0 || u >= im.width || w >= im.height) continue; try { if (im.getContext("2d").getImageData(u, w, 1, 1).data[3] > 90) return e; } catch (x) { return null; } } return null; };
  R.yukle();
}
const khGorevli = (m, e) => (m.acikMasa ? (KH_ESYA[e.t].tur === "masa" ? (m.acikMasa.has(e) ? 1 : 0) : 1) : 1);

/* yerleşim değişince: çizim sırası, dolu kareler, koltuklar */
function khDuzen(m) {
  const v = m.v, H = (m.H = khHesap(v)), L = [...v.esya], S2 = []; m.G = khDolu(v); m.Y = khYol(v, m.G);
  let kr = v.ekip.filter((p) => p.rol === "krupiye").length; m.acikMasa = new Set(v.esya.filter((e) => KH_ESYA[e.t].tur === "masa").sort((a, b) => KH_ESYA[b.t].kz - KH_ESYA[a.t].kz).filter((e) => (e.t !== "vip" || H.vipAcik) && kr-- > 0));
  const once = (a, b) => { const [aw, ah] = khOlcu(a), [bw, bh] = khOlcu(b), A = a.x + aw <= b.x || a.y + ah <= b.y, Z = b.x + bw <= a.x || b.y + bh <= a.y; return A && !Z; };
  while (L.length) { let i = L.findIndex((a) => !L.some((b) => b !== a && once(b, a))); if (i < 0) i = 0; S2.push(L.splice(i, 1)[0]); } m.sira = S2;
  m.kol = []; for (const e of v.esya) {
    const O = KI_OTUR[e.t]; if (!O || (KH_ESYA[e.t].tur === "masa" && !m.acikMasa.has(e))) continue; const on = khOn(e).filter(([a, b]) => `${a},${b}` in m.Y); if (!on.length) continue; const [w, h] = khOlcu(e);
    O.forEach(([a, b, poz], i) => { const x = e.x + (e.d ? b : a), y = e.y + (e.d ? a : b); const g = on.slice().sort((p, q) => Math.hypot(p[0] + 0.5 - x, p[1] + 0.5 - y) - Math.hypot(q[0] + 0.5 - x, q[1] + 0.5 - y))[0]; m.kol.push({ e, x, y, poz, g, dolu: null, tur: KH_ESYA[e.t].tur, cek: (KH_ESYA[e.t].cek || 0.7) * khLv(e) }); });
  }
  // eşyası kalkan ya da yolu kapanan müşteri yerini bırakır
  for (const k of m.K || []) { const s = k.kol && m.kol.find((q) => q.e === k.kol.e && q.x === k.kol.x && q.y === k.kol.y); if (k.kol) { if (s && !s.dolu) { s.dolu = k; k.kol = s; } else { k.kol = null; k.it = null; k.is = "bos"; k.yol = []; } } const t = `${Math.floor(k.x)},${Math.floor(k.y)}`; if (!k.it && m.G[t]) { const [a, b] = khKapi(v); k.x = a + 0.5; k.y = b + 0.5; k.yol = []; k.is = "bos"; } }
}

/* ---------- İnsanlar ---------- */
function khRota(m, a, b) {
  const k = (x, y) => `${x},${y}`, B = khBoy(m.v), h = k(...b), g = { [k(...a)]: null }, Q = [a];
  while (Q.length) { const [x, y] = Q.shift(); if (k(x, y) === h) { const L = []; let q = h; while (q) { L.unshift(q.split(",").map(Number)); q = g[q]; } return L; } const N = [[1, 0], [0, 1], [-1, 0], [0, -1]]; if ((x + y) % 2) N.reverse(); for (const [p, r] of N) { const X = x + p, Y = y + r, z = k(X, Y); if (X < 0 || Y < 0 || X >= B.W || Y >= B.H || m.G[z] || z in g) continue; g[z] = k(x, y); Q.push([X, Y]); } }
  return null;
}
const khAt = (k) => [Math.floor(k.x), Math.floor(k.y)];
function khGit(m, k, kare, sonra) { const L = khRota(m, khAt(k), kare); if (!L) return false; k.yol = L.slice(1).map(([x, y]) => [x + 0.5 + k.sx, y + 0.5 + k.sy]); k.sonra = sonra; k.is = "yuru"; return true; }
function khYeniKisi(m, o = {}) { const [a, b] = khKapi(m.v); const k = { x: a + 0.1, y: b + 0.5, sx: (Math.random() - 0.5) * 0.34, sy: (Math.random() - 0.5) * 0.34, poz: 0, faz: 0, tf: Math.random() * 4, hiz: 1.7 + Math.random() * 0.5, tip: kiTip(Math.random), yol: [], is: "bos", mut: 62, para: 1, t: 0, omur: 1, fis: 0, ...o }; m.K.push(k); return k; }
/* boş koltuk seç: çekici eşyaya daha çok giderler */
function khKoltukSec(m, f) { const L = m.kol.filter((s) => !s.dolu && !s.e.ariza && f(s)); if (!L.length) return null; let r = Math.random() * L.reduce((a, s) => a + s.cek ** 2, 0); return L.find((s) => (r -= s.cek ** 2) <= 0) || L[0]; }
function khOtur(m, k, s, ne, sure) { s.dolu = k; k.kol = s; if (!khGit(m, k, s.g, () => { k.is = "otur"; k.it = s.e; k.x = s.x; k.y = s.y; k.poz = s.poz; k.ne = ne; k.t = sure; k.tik = 0.6 + Math.random(); })) { s.dolu = null; k.kol = null; return false; } return true; }
function khKalk(m, k) { if (k.kol) { const g = k.kol.g; k.kol.dolu = null; k.kol = null; k.x = g[0] + 0.5; k.y = g[1] + 0.5; } k.it = null; k.is = "bos"; }
function khCik(m, k) { khKalk(m, k); k.gidiyor = 1; const [a, b] = khKapi(m.v); if (!khGit(m, k, [a, b], () => { k.sil = 1; })) k.sil = 1; }
/* müşterinin bir sonraki işi */
function khKarar(m, k) {
  if (k.uni || k.gidiyor) return; const v = m.v;
  if (!k.fis) { const V = v.esya.filter((e) => e.t === "vezne").map((e) => khOn(e).filter(([a, b]) => `${a},${b}` in m.Y)).flat(); k.fis = 1; if (V.length && khGit(m, k, sec(V), () => { k.is = "bek"; k.poz = 1; k.t = 0.8 + Math.random(); if (m.canli && Math.random() < 0.3) kzSes("fis"); })) return; if (!V.length) { k.mut -= 30; return khCik(m, k); } }
  if (k.omur <= 0) return khCik(m, k);
  const s = Math.random() < 0.13 ? khKoltukSec(m, (q) => q.tur === "hizmet") : khKoltukSec(m, (q) => q.tur === "makine" || q.tur === "masa");
  if (s) { k.bekle = 0; if (khOtur(m, k, s, s.tur === "hizmet" ? "ic" : "oyna", s.tur === "hizmet" ? 5 + Math.random() * 4 : 8 + Math.random() * 13)) return; }
  // yer yok: koltukta bekle, sahneyi izle ya da dolan
  k.bekle = (k.bekle || 0) + 1; k.mut -= m.canli ? 5 : 0; if (k.bekle > 3) { if (m.canli) k.mut -= 12; return khCik(m, k); }
  const d = khKoltukSec(m, (q) => q.e.t === "koltuk"); if (d && khOtur(m, k, d, "din", 4 + Math.random() * 3)) { k.mut += 3; return; }
  const sh = v.esya.filter((e) => ["sahne", "akvaryum", "fiskiye", "heykel"].includes(e.t)).map((e) => khOn(e)).flat().filter(([a, b]) => `${a},${b}` in m.Y), Y = sh.length && Math.random() < 0.7 ? sh : Object.keys(m.Y).map((q) => q.split(",").map(Number));
  if (!khGit(m, k, sec(Y), () => { k.is = "bek"; k.poz = 1; k.t = 1.5 + Math.random() * 2.5; })) khCik(m, k);
}
function khAdim(m, dt) {
  for (const k of m.K) {
    if (k.is === "yuru") {
      const h = k.yol[0]; if (!h) { k.is = "bos"; const f = k.sonra; k.sonra = null; if (f) f(); else khKarar(m, k); continue; }
      const dx = h[0] - k.x, dy = h[1] - k.y, u = Math.hypot(dx, dy), a = k.hiz * (k.kos || 1) * dt; if (u <= a) { k.x = h[0]; k.y = h[1]; k.yol.shift(); } else { k.x += (dx / u) * a; k.y += (dy / u) * a; k.poz = dx + dy >= 0 ? 0 : 1; k.ayna = dx - dy < 0; } k.tf += dt * k.hiz * (k.kos || 1) * 3.6; k.faz = Math.floor(k.tf) % 4;
    } else if (k.is === "bek" || k.is === "otur") {
      k.faz = 0; k.t -= dt; if (k.is === "otur" && k.ne === "oyna" && m.canli) { k.tik -= dt; if (k.tik <= 0) { k.tik = 1.1 + Math.random() * 0.9; khTik(m, k); } }
      if (k.t <= 0) { if (k.uni) { k.is = "bos"; if (k.sonra2) { const f = k.sonra2; k.sonra2 = null; f(); } continue; } k.omur -= k.ne === "oyna" ? 0.34 + Math.random() * 0.3 : 0.08; k.ne = ""; khKalk(m, k); khKarar(m, k); }
    } else if (!k.uni) khKarar(m, k); else if (m.uniKarar) m.uniKarar(k, dt);
  }
  for (const k of m.K) if (k.sil && m.giden) m.giden(k); m.K = m.K.filter((k) => !k.sil);
}
/* çalışanlar salonda dolaşır */
function khEkipKoy(m) {
  for (const p of m.v.ekip) { const q = { guvenlik: "guv", garson: "gar", temizlik: "tem", teknisyen: "tek", mudur: "mud" }[p.rol]; if (!q) continue; const r = tohum(p.ad + p.soyad), t = kiTip(r); t.kad = p.cins === "K"; if (!t.kad) { t.el = false; t.uz = 0; } else { t.kel = t.sak = false; t.el = false; } t.uni = q; t.ust = KH_ROL[p.rol].r; t.alt = "#1b2130"; t.cek = q === "guv" || q === "mud"; khYeniKisi(m, { uni: q, p, tip: t, hiz: 1.5, kos: 1 }); }
  m.uniKarar = (k, dt) => { k.bk = (k.bk || Math.random() * 2) - dt; if (k.bk > 0) return; k.bk = 2 + Math.random() * 5; const Y = Object.keys(m.Y).map((q) => q.split(",").map(Number)); if (Y.length) khGit(m, k, sec(Y), () => { k.is = "bek"; k.poz = Math.random() < 0.7 ? 0 : 1; k.t = 1 + Math.random() * 3; }); };
}
/* yönetim ekranında sakin bir akşam: gerçek doluluk kadar müşteri */
function khSakin(m, dt) { const H = m.H, oyn = m.kol.filter((s) => s.tur === "makine" || s.tur === "masa").length, h = Math.min(44, Math.round(oyn * H.o + 1 + oyn * 0.1)), n = m.K.filter((k) => !k.uni && !k.gidiyor).length; m.dg = (m.dg || 0) - dt; if (n < h && m.dg <= 0) { m.dg = 0.35 + Math.random() * 0.8; khYeniKisi(m, { fis: Math.random() < 0.5 ? 1 : 0 }); } }
/* sayfa açılınca salon boş görünmesin: müşteriler yerlerinde başlar */
function khDoldur(m) { const oyn = m.kol.filter((s) => s.tur === "makine" || s.tur === "masa"), n = Math.round(oyn.length * m.H.o); for (let i = 0; i < n; i++) { const s = khKoltukSec(m, (q) => q.tur === "makine" || q.tur === "masa"); if (!s) break; const k = khYeniKisi(m, { fis: 1 }); s.dolu = k; Object.assign(k, { kol: s, is: "otur", it: s.e, x: s.x, y: s.y, poz: s.poz, ne: "oyna", t: 2 + Math.random() * 14, tik: Math.random() }); } }

/* ---------- Çizim ---------- */
function khCiz(m, d) {
  const R = m.R; if (!R.z) return; R.boyut(); const c = R.c, s = R.s; if (!c) return; c.clearRect(0, 0, R.cw, R.ch); const z = R.z;
  c.drawImage(R.zemin, R.ox - z.X0 * s, R.oy - z.Y0 * s, z.GW * s, z.GH * s);
  const g = (m.karan = (m.karan || 0) + ((m.canli ? 1 : 0.25) - (m.karan || 0)) * Math.min(1, d / 600));
  c.globalCompositeOperation = "source-atop"; c.fillStyle = `rgba(6,2,28,${0.46 * g})`; c.fillRect(0, 0, R.cw, R.ch); c.globalCompositeOperation = "lighter";
  for (const e of m.sira) { const r = KH_ISIK[e.t]; if (!r || e.ariza || (KH_ESYA[e.t].tur === "masa" && !m.acikMasa.has(e))) continue; const [w, h] = khOlcu(e), [X, Y] = R.ek(e.x + w / 2, e.y + h / 2), q = (w + h) * 46 * s; c.globalAlpha = g * (0.8 + 0.2 * Math.sin(m.t / 260 + e.x * 2 + e.y)); c.drawImage(khIsikAl(r), X - q, Y - q * 0.55, q * 2, q * 1.1); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  { c.save(); /* neon canlı çizilir: karanlıkta da parlar, yazı tipi geç gelse de düzelir */ c.translate(R.ox, R.oy); c.scale(s, s); kiNeon(c, z, m.v.ad, m.v.renk); c.restore(); }
  if (m.koy) khKoyCiz(m, c, 0);
  // kişiler, önünde durdukları eşyadan sonra çizilir
  const S2 = m.sira, B = S2.map(() => []), son = []; for (const k of m.K) { if (k.it) { const i = S2.indexOf(k.it); if (i >= 0) { B[i].push(k); k.ic = 1; continue; } } k.ic = 0; let q = -1; const X = KI_X(k.x, k.y); for (let i = 0; i < S2.length; i++) { const e = S2[i], [w, h] = khOlcu(e); if (k.x >= e.x + w - 0.05 || k.y >= e.y + h - 0.05) continue; if (X > KI_X(e.x, e.y + h) - 14 && X < KI_X(e.x + w, e.y) + 14) { q = i; break; } } (q < 0 ? son : (B[q].on = B[q].on || [])).push(k); }
  const ins = (L) => { L.sort((a, b) => a.x + a.y - b.x - b.y); for (const k of L) khKisiCiz(m, c, k); };
  S2.forEach((e, i) => { if (B[i].on) ins(B[i].on); if (!(m.koy && m.koy.e === e)) khEsyaCiz(m, c, e); else if (m.koy) khKoyCiz(m, c, 1); if (B[i].length) ins(B[i]); }); ins(son); if (m.koy && !m.v.esya.includes(m.koy.e)) khKoyCiz(m, c, 1);
  if (m.canli && khSay(m.v, "sahne")) for (const e of S2) if (e.t === "sahne") { const [X, Y] = R.ek(e.x + (e.d ? 0.85 : 1.45), e.y + (e.d ? 1.45 : 0.85), 40), t = m.t / 520; c.font = `700 ${Math.round(13 * s + 4)}px serif`; c.fillStyle = "#ffe27a"; for (let i = 0; i < 2; i++) { const u = (t + i * 0.5) % 1; c.globalAlpha = Math.sin(u * 3.14); c.fillText(i ? "♪" : "♫", X + Math.sin(u * 5 + i * 3) * 12 * s, Y - u * 34 * s); } c.globalAlpha = 1; }
  if (m.gorevCiz) m.gorevCiz(c);
  m.yz = (m.yz || []).filter((y) => { y.t += d; if (y.t > y.ms) return false; const u = y.t / y.ms, [X, Y] = R.ek(y.x, y.y, 52 + u * 26); c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; c.font = `800 ${y.b || 13}px "Plus Jakarta Sans", system-ui, sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = "rgba(10,4,24,.85)"; c.strokeText(y.a, X, Y); c.fillStyle = y.r; c.fillText(y.a, X, Y); c.globalAlpha = 1; return true; });
}
function khEsyaCiz(m, c, e, al = 1) {
  const R = m.R, im = khResim(e.t, e.d, khGorevli(m, e)), b = kiBoy(e.t), [X, Y] = R.ek(e.x, e.y); if (!im) return; c.globalAlpha = al; const ti = e.ariza ? Math.sin(m.t / 45) * 0.8 : 0; c.drawImage(im, X - (e.d ? b.w - b.sol : b.sol) * R.s + ti, Y - b.ust * R.s, b.w * R.s, b.h * R.s); c.globalAlpha = 1;
  if (e.ariza) { const [w, h] = khOlcu(e), [A, B2] = R.ek(e.x + w / 2, e.y + h / 2, 74); for (let i = 0; i < 3; i++) { const u = (m.t / 1300 + i / 3) % 1; c.globalAlpha = 0.5 * (1 - u); c.fillStyle = "#c9c6d6"; c.beginPath(); c.arc(A + Math.sin(u * 5 + i) * 5 * R.s, B2 - u * 30 * R.s, (4 + u * 8) * R.s, 0, 7); c.fill(); } c.globalAlpha = 1; }
  if ((e.l || 1) > 1 && !m.canli) { const [w, h] = khOlcu(e), [A, B2] = R.ek(e.x + w, e.y + h, -2); c.font = `800 ${Math.max(9, Math.round(12 * R.s))}px sans-serif`; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(20,6,30,.9)"; c.strokeText("★".repeat(e.l - 1), A, B2); c.fillStyle = "#ffe27a"; c.fillText("★".repeat(e.l - 1), A, B2); }
}
function khKisiCiz(m, c, k) {
  const R = m.R, s = R.s, [X, Y] = R.ek(k.x, k.y), im = kiInsan(k.tip, k.poz, k.is === "yuru" ? k.faz : 0), w = 36 * s, h = 60 * s, ay = k.ayna && k.is === "yuru";
  if (ay) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(im, -w / 2, Y - 55 * s, w, h); c.restore(); } else c.drawImage(im, X - w / 2, Y - 55 * s, w, h);
  if (k.duy && k.duy.t > 0) { const [f, r] = k.duy.k, Q = Y - 62 * s, q = Math.max(6.5, 8.5 * s); c.globalAlpha = Math.min(1, k.duy.t * 2); c.fillStyle = r; c.beginPath(); c.arc(X, Q, q, 0, 7); c.fill(); c.strokeStyle = "#1a0a20"; c.lineWidth = 1; c.stroke(); c.fillStyle = "#1a0a20"; c.beginPath(); c.arc(X - q * 0.36, Q - q * 0.16, q * 0.13, 0, 7); c.arc(X + q * 0.36, Q - q * 0.16, q * 0.13, 0, 7); c.fill(); c.lineWidth = q * 0.17; c.beginPath(); if (f > 0) c.arc(X, Q + q * 0.02, q * 0.48, 0.35, 2.8); else if (f < 0) c.arc(X, Q + q * 0.72, q * 0.44, 3.6, 5.8); else { c.moveTo(X - q * 0.36, Q + q * 0.36); c.lineTo(X + q * 0.36, Q + q * 0.36); } c.stroke(); c.globalAlpha = 1; k.duy.t -= 0.016; }
}
const KH_DUY = { iyi: [1, "#5be08a"], orta: [0, "#ffd23d"], kotu: [-1, "#ff6b5e"] };
const khDuy = (k, ad, t = 1.6) => { k.duy = { k: KH_DUY[ad], t }; };
/* yerleştirme gölgesi: taban kareleri ve yarı saydam eşya */
function khKoyCiz(m, c, ust) {
  const R = m.R, q = m.koy, e = { ...q.e, x: q.x, y: q.y, d: q.d }, [w, h] = khOlcu(e); if (ust) return khEsyaCiz(m, c, e, 0.88);
  const B = khBoy(m.v), yol = (x, y, a, b) => { c.beginPath(); [[x, y], [x + a, y], [x + a, y + b], [x, y + b]].forEach(([i, j], n) => { const P = R.ek(i, j); if (n) c.lineTo(...P); else c.moveTo(...P); }); c.closePath(); };
  c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 1; for (let x = 0; x <= B.W; x++) { c.beginPath(); c.moveTo(...R.ek(x, 0)); c.lineTo(...R.ek(x, B.H)); c.stroke(); } for (let y = 0; y <= B.H; y++) { c.beginPath(); c.moveTo(...R.ek(0, y)); c.lineTo(...R.ek(B.W, y)); c.stroke(); }
  c.fillStyle = q.engel ? "rgba(255,70,70,.55)" : "rgba(70,235,140,.5)"; yol(e.x, e.y, w, h); c.fill(); c.strokeStyle = q.engel ? "#ff8a8a" : "#b6ffd6"; c.lineWidth = 2; c.stroke();
  if (khOnGerek(e.t)) { c.fillStyle = "rgba(255,255,255,.2)"; for (const [x, y] of khOn(e)) { if (x < 0 || y < 0 || x >= B.W || y >= B.H) continue; yol(x + 0.12, y + 0.12, 0.76, 0.76); c.fill(); } }
}
