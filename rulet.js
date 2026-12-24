/* ÖMÜR: Avrupa ruleti. Tek sıfır, gerçek çark sırası. Örtüde tek sayı, ikili, üçlü, dörtlü, altılı,
   düzine, kolon, renk, tek çift ve yarı bahisleri oynanır; çizgiye dokunmak iki yandaki sayıları seçer. */
const RL_SIRA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RL_KIR = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const rlRenk = (n) => (n === 0 ? "yeşil" : RL_KIR.has(n) ? "kırmızı" : "siyah");
const RL_HEX = { yeşil: "#0c8a4b", kırmızı: "#c21f2e", siyah: "#17161b" };
const rlAra = (a, b, ad = 1) => { const L = []; for (let i = a; i <= b; i += ad) L.push(i); return L; };
/* dış bahisler: [kimlik, yazı, sayılar, kaç katı] */
const RL_DIS = [["d1", "1. düzine", rlAra(1, 12), 2], ["d2", "2. düzine", rlAra(13, 24), 2], ["d3", "3. düzine", rlAra(25, 36), 2], ["alt", "1–18", rlAra(1, 18), 1], ["cift", "Çift", rlAra(2, 36, 2), 1], ["kir", "Kırmızı", [...RL_KIR], 1], ["siy", "Siyah", rlAra(1, 36).filter((n) => !RL_KIR.has(n)), 1], ["tek", "Tek", rlAra(1, 35, 2), 1], ["ust", "19–36", rlAra(19, 36), 1], ["k1", "2'ye 1", rlAra(1, 34, 3), 2], ["k2", "2'ye 1", rlAra(2, 35, 3), 2], ["k3", "2'ye 1", rlAra(3, 36, 3), 2]];
const RL_KAT = { 1: 35, 2: 17, 3: 11, 4: 8, 6: 5 };
const RL_TUR = { 1: "tek sayı", 2: "ikili", 3: "üçlü", 4: "dörtlü", 6: "altılı" };
/* kimlikten bahis: "17" · "17-20" · "kir" */
function rlBahis(id) { const d = RL_DIS.find((x) => x[0] === id); if (d) return { L: d[2], p: d[3], ad: d[1] === "2'ye 1" ? `${id[1]}. kolon` : d[1] }; const L = id.split("-").map(Number); return { L, p: RL_KAT[L.length], ad: L.length === 1 ? `${L[0]}` : `${L.join(", ")}` }; }
const rlOde = (B, n) => Object.entries(B).reduce((t, [id, x]) => { const b = rlBahis(id); return t + (b.L.includes(n) ? x * (b.p + 1) : 0); }, 0);

/* örtünün ölçüleri: sol iki sütun dış bahis, sağda üç sütun sayı */
function rlOlcu(W, H) { const h = H / 14, dis = Math.min(58, W * 0.145), X0 = dis * 2, w = (W - X0) / 3; return { W, H, h, dis, X0, w }; }
function rlYer(o, id) {
  const { h, dis, X0, w } = o, i = RL_DIS.findIndex((x) => x[0] === id);
  if (i >= 0) { if (i < 3) return [dis * 1.5, h * (1 + i * 4 + 2)]; if (i < 9) return [dis * 0.5, h * (1 + (i - 3) * 2 + 1)]; return [X0 + w * (i - 9 + 0.5), h * 13.5]; }
  const L = id.split("-").map(Number), m = (n) => (n ? [X0 + w * (((n - 1) % 3) + 0.5), h * (Math.floor((n - 1) / 3) + 1.5)] : null), P = L.filter((n) => n).map(m);
  if (id === "0") return [X0 + w * 1.5, h * 0.5];
  const x = P.reduce((a, p) => a + p[0], 0) / P.length, y = P.reduce((a, p) => a + p[1], 0) / P.length;
  if (L.includes(0)) return [L.length === 4 ? X0 : x, h];
  return [L.length === 3 || L.length === 6 ? X0 : x, y];
}
/* dokunulan nokta hangi bahis */
function rlNokta(o, x, y) {
  const { h, dis, X0, w } = o; if (x < 0 || y < 0 || x > o.W || y > o.H) return null;
  if (x < X0) { if (y < h || y >= h * 13) return null; return x < dis ? RL_DIS[3 + Math.min(5, Math.floor((y - h) / (2 * h)))][0] : RL_DIS[Math.min(2, Math.floor((y - h) / (4 * h)))][0]; }
  const fx2 = (x - X0) / w, fy = (y - h) / h, i = Math.round(fx2), j = Math.round(fy), dx = Math.abs(fx2 - i) * w < Math.min(15, w * 0.2), dy = Math.abs(fy - j) * h < Math.min(8, h * 0.26), c = Math.min(2, Math.floor(fx2)), r = Math.floor(fy), N = (a, b) => a * 3 + b + 1;
  if (y >= h * 13) return RL_DIS[9 + c][0];
  if (j === 0 && dy) return dx ? (i === 0 || i === 3 ? "0-1-2-3" : i === 1 ? "0-1-2" : "0-2-3") : `0-${c + 1}`;
  if (y < h) return "0";
  if (dy && j >= 1 && j <= 11) { if (dx) return i === 0 || i === 3 ? [0, 1, 2].map((q) => N(j - 1, q)).concat([0, 1, 2].map((q) => N(j, q))).join("-") : [N(j - 1, i - 1), N(j - 1, i), N(j, i - 1), N(j, i)].join("-"); return `${N(j - 1, c)}-${N(j, c)}`; }
  if (dx) return i === 0 || i === 3 ? [0, 1, 2].map((q) => N(r, q)).join("-") : `${N(r, i - 1)}-${N(r, i)}`;
  return String(N(r, c));
}
function rlOrtu(o) {
  const { W, H, h, dis, X0, w } = o, L = "#f1dfb0", hucre = (x, y, g, yk, r, id, ic) => `<g data-h="${id}"><rect x="${n1(x)}" y="${n1(y)}" width="${n1(g)}" height="${n1(yk)}" fill="${r}" stroke="${L}" stroke-width="1.600"/>${ic}</g>`;
  const yz = (x, y, a, b, d) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" dominant-baseline="central" font-size="${b}" font-weight="800" fill="#fff"${d ? ` transform="rotate(-90 ${n1(x)} ${n1(y)})"` : ""}>${a}</text>`; let s = "";
  RL_DIS.forEach(([id, ad], i) => { if (i < 3) s += hucre(dis, h * (1 + i * 4), dis, h * 4, "rgba(0,0,0,.08)", id, yz(dis * 1.5, h * (3 + i * 4), ad, Math.min(16, h * 0.74), 1)); else if (i < 9) { const y = h * (1 + (i - 3) * 2), cy = y + h, r = id === "kir" ? RL_HEX.kırmızı : id === "siy" ? RL_HEX.siyah : "rgba(0,0,0,.08)"; s += hucre(0, y, dis, h * 2, r, id, id === "kir" || id === "siy" ? `<path d="M${n1(dis / 2)} ${n1(cy - h * 0.62)}l${n1(dis * 0.27)} ${n1(h * 0.62)}-${n1(dis * 0.27)} ${n1(h * 0.62)}-${n1(dis * 0.27)}-${n1(h * 0.62)}z" fill="none" stroke="${L}" stroke-width="1.600"/>` : yz(dis / 2, cy, ad, Math.min(15, h * 0.68), 1)); } else s += hucre(X0 + w * (i - 9), h * 13, w, h, "rgba(0,0,0,.08)", id, yz(X0 + w * (i - 8.5), h * 13.5, ad, 15)); });
  s += `<g data-h="0"><path d="M${n1(X0)} ${n1(h)}V${n1(h * 0.5)}Q${n1(X0)} 1 ${n1(X0 + h)} 1H${n1(W - h)}Q${n1(W - 1)} 1 ${n1(W - 1)} ${n1(h * 0.5)}V${n1(h)}z" fill="${RL_HEX.yeşil}" stroke="${L}" stroke-width="1.600"/>${yz(X0 + w * 1.5, h * 0.53, "0", 18)}</g>`;
  for (let n = 1; n <= 36; n++) { const x = X0 + w * ((n - 1) % 3), y = h * (Math.floor((n - 1) / 3) + 1); s += `<g data-h="${n}"><rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="transparent" stroke="${L}" stroke-width="1.600"/><ellipse cx="${n1(x + w / 2)}" cy="${n1(y + h / 2)}" rx="${n1(Math.min(w * 0.36, h * 0.86))}" ry="${n1(h * 0.41)}" fill="${RL_HEX[rlRenk(n)]}"/>${yz(x + w / 2, y + h / 2 + 0.5, n, Math.min(18, h * 0.62))}</g>`; }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`;
}

/* ================= Çark ================= */
let rlCarkSon = null;
/* çark bir kez çizilir; aynı boyda yeniden açılınca hazırı kullanılır */
function rlCarkHazirla(D) { const o = Math.min(2.5, window.devicePixelRatio || 1); if (!rlCarkSon || rlCarkSon.D !== D || rlCarkSon.o !== o) rlCarkSon = rlCarkYap(D, o); return rlCarkSon; }
function rlCarkYap(D, o) {
  const R = D / 2, yeni = (f) => { const c = document.createElement("canvas"); c.width = c.height = Math.round(D * o); const x = c.getContext("2d"); x.scale(o, o); x.translate(R, R); f(x); return c; };
  const hal = (c, r, d) => { c.beginPath(); c.arc(0, 0, R * r, 0, 6.2832); c.fillStyle = d; c.fill(); }, rad = (c, a, b, L) => { const g = c.createRadialGradient(0, 0, R * a, 0, 0, R * b); L.forEach(([p, r]) => g.addColorStop(p, r)); return g; }, lin = (c, L) => { const g = c.createLinearGradient(-R * 0.7, -R * 0.7, R * 0.7, R * 0.7); L.forEach(([p, r]) => g.addColorStop(p, r)); return g; };
  const pirinc = [[0, "#fff3c4"], [0.3, "#d9a743"], [0.55, "#8d5f16"], [0.75, "#e9c169"], [1, "#6d4610"]];
  const tekne = yeni((c) => {
    hal(c, 0.995, lin(c, [[0, "#a4622f"], [0.4, "#5e2f12"], [0.7, "#7d441d"], [1, "#331606"]]));
    for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(0, 0, R * (0.87 + Math.random() * 0.12), Math.random() * 6.28, Math.random() * 6.28); c.strokeStyle = `rgba(${Math.random() < 0.5 ? "30,10,0" : "255,190,120"},${0.05 + Math.random() * 0.07})`; c.lineWidth = 1; c.stroke(); }
    hal(c, 0.872, lin(c, pirinc)); hal(c, 0.858, rad(c, 0.72, 0.86, [[0, "#2a1106"], [0.45, "#6c381a"], [0.8, "#8f5227"], [1, "#4a2410"]]));
    const isi = c.createConicGradient ? c.createConicGradient(-2.4, 0, 0) : null; if (isi) { isi.addColorStop(0, "rgba(255,235,200,.45)"); isi.addColorStop(0.12, "rgba(255,235,200,0)"); isi.addColorStop(0.5, "rgba(255,235,200,.16)"); isi.addColorStop(0.62, "rgba(255,235,200,0)"); isi.addColorStop(0.9, "rgba(255,235,200,0)"); isi.addColorStop(1, "rgba(255,235,200,.45)"); hal(c, 0.858, isi); }
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4 + 0.2); c.translate(R * 0.79, 0); if (i % 2) c.rotate(Math.PI / 2); const g = c.createLinearGradient(-R * 0.035, -R * 0.02, R * 0.035, R * 0.02); g.addColorStop(0, "#fffbe6"); g.addColorStop(0.5, "#dcae52"); g.addColorStop(1, "#7a5114"); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 4; c.shadowOffsetY = 2; c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.042, 0); c.lineTo(0, -R * 0.016); c.lineTo(R * 0.042, 0); c.lineTo(0, R * 0.016); c.closePath(); c.fill(); c.restore(); }
  });
  const da = Math.PI * 2 / 37, gobek = yeni((c) => {
    hal(c, 0.735, lin(c, pirinc));
    RL_SIRA.forEach((n, i) => { const a = i * da - Math.PI / 2 - da / 2, r = rlRenk(n), dl = (r1, r2, renk) => { c.beginPath(); c.arc(0, 0, R * r2, a, a + da); c.arc(0, 0, R * r1, a + da, a, true); c.closePath(); c.fillStyle = renk; c.fill(); };
      dl(0.585, 0.715, RL_HEX[r]); dl(0.43, 0.585, { yeşil: "#075a30", kırmızı: "#7d101b", siyah: "#09090c" }[r]);
      c.save(); c.rotate(a + da / 2 + Math.PI / 2); c.fillStyle = "#fff"; c.font = `800 ${n1(R * 0.082)}px "Plus Jakarta Sans", system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, 0, -R * 0.65); c.restore(); });
    c.fillStyle = rad(c, 0.43, 0.585, [[0, "rgba(0,0,0,.65)"], [0.5, "rgba(0,0,0,.12)"], [1, "rgba(255,255,255,.12)"]]); c.beginPath(); c.arc(0, 0, R * 0.585, 0, 6.2832); c.arc(0, 0, R * 0.43, 6.2832, 0, true); c.fill();
    for (let i = 0; i < 37; i++) { c.save(); c.rotate(i * da - Math.PI / 2 - da / 2); c.strokeStyle = "#e4bd69"; c.lineWidth = Math.max(1, R * 0.009); c.beginPath(); c.moveTo(R * 0.43, 0); c.lineTo(R * 0.585, 0); c.stroke(); c.lineWidth = 0.8; c.strokeStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.moveTo(R * 0.585, 0); c.lineTo(R * 0.715, 0); c.stroke(); c.restore(); }
    for (const [r, k] of [[0.586, 0.011], [0.432, 0.016]]) { c.beginPath(); c.arc(0, 0, R * r, 0, 6.2832); c.strokeStyle = lin(c, pirinc); c.lineWidth = R * k; c.stroke(); }
    hal(c, 0.424, rad(c, 0, 0.43, [[0, "#b8713a"], [0.5, "#7a4019"], [1, "#33160a"]])); for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * Math.PI / 8); c.strokeStyle = "rgba(255,200,130,.17)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(R * 0.12, 0); c.lineTo(R * 0.42, 0); c.stroke(); c.restore(); }
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + 0.4); const g = c.createLinearGradient(0, -R * 0.03, 0, R * 0.03); g.addColorStop(0, "#fff1bd"); g.addColorStop(0.5, "#cf9a3a"); g.addColorStop(1, "#74490f"); c.fillStyle = g; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 5; c.shadowOffsetY = 3; c.beginPath(); c.moveTo(0, -R * 0.026); c.lineTo(R * 0.2, -R * 0.013); c.lineTo(R * 0.2, R * 0.013); c.lineTo(0, R * 0.026); c.fill(); c.beginPath(); c.arc(R * 0.215, 0, R * 0.031, 0, 6.2832); c.fill(); c.restore(); }
    hal(c, 0.115, lin(c, pirinc)); hal(c, 0.078, rad(c, 0, 0.08, [[0, "#fffbe0"], [0.5, "#e6b956"], [1, "#8a5a14"]]));
  });
  return { D, R, o, tekne, gobek, da };
}
function rlCiz(m) {
  const { c, k } = m, { D, R } = k, B = m.top; c.clearRect(0, 0, D, D); c.drawImage(k.tekne, 0, 0, D, D); c.save(); c.translate(R, R); c.rotate(m.aci); c.drawImage(k.gobek, -R, -R, D, D); c.restore();
  const g = c.createLinearGradient(0, 0, D, D); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.42, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.28)"); c.fillStyle = g; c.beginPath(); c.arc(R, R, R * 0.735, 0, 6.2832); c.fill();
  if (B) { const x = R + Math.cos(B.a) * R * B.r, y = R + Math.sin(B.a) * R * B.r, b = R * 0.038; c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(x + b * 0.5, y + b * 0.8 + (B.z || 0) * R, b, b * 0.8, 0, 0, 6.2832); c.fill(); const q = c.createRadialGradient(x - b * 0.35, y - b * 0.4, b * 0.1, x, y, b); q.addColorStop(0, "#fff"); q.addColorStop(0.6, "#eceae4"); q.addColorStop(1, "#a29d92"); c.fillStyle = q; c.beginPath(); c.arc(x, y, b, 0, 6.2832); c.fill(); }
}

/* ================= Ekran ================= */
function ruletSayfasi() {
  kzAcik = true; kzYazi();
  return { b: "Rulet", cls: "yr yr-kz kz-ms kz-rl", bagla: rlKur, h: `<div class="ms-sahne"><div class="rl-ust"><div class="ms-duvar" aria-hidden="true"></div><canvas id="rl-cv" role="img" aria-label="Rulet çarkı"></canvas><div class="rl-son" id="rl-son"></div><div class="rl-soz" id="ms-soz" aria-live="polite"></div></div>
    <div class="ms-masa"><div class="rl-ortu" id="rl-ortu" role="group" aria-label="Bahis örtüsü"></div></div>
    <div class="ms-ray"><div id="ms-dug"></div><div class="ms-bil"><button class="kz-ik" data-k="bilgi" aria-label="Kurallar">${KZ_IK.bilgi}</button><span>Bakiye<b id="ms-bak"></b></span><span>Bahis<b id="ms-bah"></b></span>${kzSesDug()}</div></div>
    <div class="rl-buyuk" id="rl-buyuk" hidden></div><canvas class="kz-yag" id="ms-yag" aria-hidden="true"></canvas></div>` };
}
const rlTop = (B) => Object.values(B).reduce((a, b) => a + b, 0);
function rlKur(el) {
  const m = msKur(el, rlTus), z = kzKur(), q = m.q, yer = q("#rl-ortu"), W = Math.min(m.masa.clientWidth - 20, 430), H = Math.min(m.masa.clientHeight - 20, 480); z.rl = z.rl || { s: [], y: null };
  m.o = rlOlcu(W, Math.floor(H)); yer.style.width = W + "px"; yer.innerHTML = rlOrtu(m.o) + '<div id="rl-fis"></div><div class="rl-ip" id="rl-ip" hidden></div>';
  const cv = q("#rl-cv"), D = Math.round(Math.min(m.sahne.clientWidth * 0.97, m.sahne.clientHeight * 0.6, 470)); m.c = kzTuval(cv, D, D); m.k = rlCarkHazirla(D); m.aci = Math.random() * 6; m.hizC = 0.00028; m.top = null; m.B = {}; m.G = []; m.hal = "bahis";
  const son = z.rl.s[0]; if (son != null) m.yuva = son;
  const ust = q(".rl-ust").clientHeight; m.sahne.style.setProperty("--cy", `${Math.round(ust - D * 0.62 - D * 0.19 - 6)}px`); m.sahne.style.setProperty("--cb", `${Math.round((m.sahne.clientHeight - 150 - D) / 2)}px`);
  m.her = (d) => { if (!m.don) { m.aci += m.hizC * d; if (m.yuva != null) m.top = { r: 0.505, a: m.aci + RL_SIRA.indexOf(m.yuva) * m.k.da - Math.PI / 2 }; } rlCiz(m); };
  /* bas, kaydır, bırak: parmağın altındaki bahis yanar, bırakınca fiş konur */
  const nk = (e) => { const r = yer.getBoundingClientRect(); return rlNokta(m.o, e.clientX - r.left, e.clientY - r.top); }, goster = (id) => { if (m.sec === id) return; m.sec = id; rlIsik(m, id); };
  yer.addEventListener("pointerdown", (e) => { if (m.is_ || m.hal === "sonuc") { if (m.hal === "sonuc" && !m.is_) rlYeni(m); else return; } e.preventDefault(); try { yer.setPointerCapture(e.pointerId); } catch (h) {} m.bas = 1; goster(nk(e)); });
  yer.addEventListener("pointermove", (e) => { if (m.bas) goster(nk(e)); });
  yer.addEventListener("pointerup", (e) => { if (!m.bas) return; m.bas = 0; const id = nk(e); goster(null); if (id) rlKoy(m, id); });
  yer.addEventListener("pointercancel", () => { m.bas = 0; goster(null); });
  rlSonlar(m); rlDug(m); m.soz("Bahisler lütfen.");
}
function rlSonlar(m) { const L = kzKur().rl.s; m.q("#rl-son").innerHTML = L.slice(0, 10).map((n, i) => `<i class="${i ? "" : "ilk"}" style="--r:${RL_HEX[rlRenk(n)]}">${n}</i>`).join(""); }
function rlIsik(m, id) {
  const b = id && rlBahis(id), ip = m.q("#rl-ip"); m.q("#rl-ortu").classList.toggle("sec", !!id);
  m.q("#rl-ortu").querySelectorAll("[data-h]").forEach((g) => g.classList.toggle("on", !!b && (g.dataset.h === id || b.L.includes(+g.dataset.h) && /^\d+$/.test(g.dataset.h))));
  ip.hidden = !b; if (b) { const [x, y] = rlYer(m.o, id); ip.innerHTML = `${esc(b.ad)}<small>${b.p} katı</small>`; ip.style.left = kis(x, 62, m.o.W - 62) + "px"; ip.style.top = (y < 70 ? y + 64 : y - 34) + "px"; }
}
function rlKoy(m, id) {
  const t = rlTop(m.B); if (t + m.fis > S.para) { m.soz("Bakiyeniz bu fişe yetmiyor."); return kzSes("yok"); } if (t + m.fis > msEnCok()) return m.soz(`Bu masada toplam bahis en çok ${kzTL(msEnCok())}.`);
  m.B[id] = (m.B[id] || 0) + m.fis; m.G.push([id, m.fis]); kzSes("fis"); m.yk = id; rlFisler(m); m.yk = null; rlDug(m); const b = rlBahis(id); m.soz(`${b.ad}: tutarsa ${kzTL(m.B[id] * (b.p + 1))} alırsın.`);
}
function rlFisler(m, kazanan) { m.q("#rl-fis").innerHTML = Object.entries(m.B).map(([id, n]) => { const [x, y] = rlYer(m.o, id), d = kzBol(n)[0] || 100; return `<span class="rl-f ${kazanan == null ? "" : rlBahis(id).L.includes(kazanan) ? "tut" : "gitti"}${m.yk === id ? " yeni" : ""}" data-b="${id}" style="left:${n1(x)}px;top:${n1(y)}px">${kzFisSvg(d).replace(/(<text[^>]*?)font-size="\d+"([^>]*>)[^<]*/, (t, a, b) => `${a}font-size="${n >= 1e6 || /\d{3}|,\d/.test(kzKisa(n)) ? 25 : 31}"${b}${kzKisa(n)}`)}</span>`; }).join(""); }
function rlDug(m) {
  const t = rlTop(m.B), y = kzKur().rl.y, yt = y ? rlTop(y) : 0, F = kzFisler(); if (!F.includes(m.fis)) m.fis = F[S.para >= 5000 ? 1 : 0];
  m.bah(t); m.q("#ms-dug").innerHTML = kzFisSira(m.fis) + msDug([["geri", "Geri al", "", "", !m.G.length], t ? ["sil", "Temizle"] : ["yine", "Yinele", "", "", !yt || yt > S.para], ["cevir", "Çevir", "ana", "", !t]]);
}
function rlYeni(m) { m.hal = "bahis"; m.B = {}; m.G = []; m.q("#rl-ortu").querySelectorAll(".kazan").forEach((g) => g.classList.remove("kazan")); rlFisler(m); rlDug(m); m.soz("Bahisler lütfen."); }
function rlTus(m, k, b) {
  if (k === "bilgi") return kzPano(m.sahne, "Rulet kuralları", `${kzKural(["Fişini seç, örtüde bir yere dokun. Bastığında hangi sayıları kapladığın yanar, parmağını kaydırıp düzeltebilirsin.", "İki sayının arasındaki çizgi ikili, dört sayının köşesi dörtlü bahistir. Sayıların en dış çizgisi üçlü, iki sıranın dış köşesi altılıdır.", "Sıfır gelirse renk, tek çift, düzine ve kolon bahisleri kaybeder. Kasanın payı buradan gelir: yüzde 2,7."])}<table class="kz-tbl"><tr><th>Bahis</th><th>Öder</th></tr>${[["Tek sayı", 35], ["İkili", 17], ["Üçlü", 11], ["Dörtlü", 8], ["Altılı", 5], ["Düzine, kolon", 2], ["Renk, tek çift, yarı", 1]].map(([a, n]) => `<tr><td>${a}</td><td>${n} katı</td></tr>`).join("")}</table>`);
  if (m.is_) return;
  if (k === "fis") { if (m.hal === "sonuc") rlYeni(m); m.fis = +b.dataset.fis; kzSes("fis"); return rlDug(m); }
  if (m.hal === "sonuc") rlYeni(m);
  if (k === "geri") { const g = m.G.pop(); if (g) { m.B[g[0]] -= g[1]; if (m.B[g[0]] <= 0) delete m.B[g[0]]; } }
  if (k === "sil") { m.B = {}; m.G = []; }
  if (k === "yine") { m.B = { ...kzKur().rl.y }; m.G = Object.entries(m.B); }
  if (k === "cevir") return rlCevir(m);
  kzSes("fis"); rlFisler(m); rlDug(m);
}
async function rlCevir(m) {
  const t = rlTop(m.B); if (!t || t > S.para) return m.soz("Bakiyeniz bu bahse yetmiyor.");
  const z = kzKur(), n = rnd(0, 36), don = rlOde(m.B, n), net = don - t; z.rl.y = { ...m.B }; z.rl.s.unshift(n); z.rl.s.length = Math.min(14, z.rl.s.length); if (m.B[n] && don) rozetVer("teksayi"); kzHesap("rulet", t, don);
  m.is_ = 1; m.hal = "donuyor"; const g0 = m.gor; m.gor = g0 - t; m.q("#ms-bak").textContent = kzTL(m.gor); m.q("#ms-dug").innerHTML = msDug([["", "Başka bahis yok", "duz", "", 1]]); m.soz("Başka bahis yok."); m.sahne.classList.add("donuyor"); await m.bekle(500, true); if (m.olu) return;
  // top: çarkın tersine döner, yavaşlar, bölmelere düşüp sekerek durur
  const T = sakinHareket() ? 1500 : 6200, i = RL_SIRA.indexOf(n), a0 = m.aci, wT = 0.00105 * T, A = -(Math.PI * 2 * 8 + Math.random() * 6), yp = m.k.da; let sonY = null, sonS = 0; m.don = 1; m.yuva = null;
  if (sesAcik()) try { kzAc(); kzHis(0, T / 1000 * 0.72, 1100, 0.055, 0.7); } catch (e) {}
  await m.oyna(T, (u) => {
    m.aci = a0 + wT * (u - u * u * 0.32); let g = A * Math.pow(1 - u, 2.5), r = 0.815, hop = 0;
    if (u > 0.66) { const s = (u - 0.66) / 0.34; if (s < 0.3) r = 0.815 - 0.2 * Math.pow(s / 0.3, 2); else { const w = (s - 0.3) / 0.7, k = Math.min(1, w * 1.25), L = [[0, 0.34, 0.075], [0.34, 0.6, 0.045], [0.6, 0.8, 0.02]]; r = 0.615 - 0.11 * kzYum(k); for (const [a, b, h] of L) if (w >= a && w < b) hop = h * Math.sin((w - a) / (b - a) * Math.PI); r += hop; g += Math.sin(w * 15) * 0.05 * (1 - w) * (1 - w); } }
    m.top = { a: m.aci + i * yp - Math.PI / 2 + g, r, z: hop * 0.7 };
    if (u > 0.72) { const y = Math.floor(g / yp * 1.0); if (y !== sonY && m.t - sonS > 45) { sonY = y; sonS = m.t; kzSes("bilye"); } }
  }, 0, true);
  if (m.olu) return; m.don = 0; m.yuva = n; m.hizC = 0.00028; const r = rlRenk(n), ad = n ? `${n}, ${r}` : "Sıfır"; m.soz(n ? `${ad[0]}${ad.slice(1)}.` : "Sıfır."); const by = m.q("#rl-buyuk"); by.innerHTML = `<b style="--r:${RL_HEX[r]}">${n}</b><span>${n ? `${r[0].toLocaleUpperCase("tr")}${r.slice(1)}, ${n % 2 ? "tek" : "çift"}` : "Kasa kazanır"}</span>`; by.hidden = false; kzSes(net > 0 ? "kazan" : "bilye", 3);
  await m.bekle(1500, true); if (m.olu) return; by.hidden = true; m.sahne.classList.remove("donuyor"); rlSonlar(m); await m.bekle(550, true); if (m.olu) return;
  const o = m.q(`#rl-ortu [data-h="${n}"]`); if (o) o.classList.add("kazan"); rlFisler(m, n); kzSes("fis"); m.bak(); if (net > 0) { kzSes(net >= t * 8 ? "buyuk" : "para"); if (net >= t * 5 && !sakinHareket()) kzYagmur(m, m.q("#ms-yag"), null, 2400, 40); } else if (net < 0) kzSes("yok");
  m.soz(don ? `${ad} kazandı, ${kzTL(don)} aldınız.` : `${ad} geldi. Masadaki fişler kasaya.`); m.hal = "sonuc"; m.is_ = 0;
  m.q("#ms-dug").innerHTML = `<p class="ms-net ${net > 0 ? "iyi" : net < 0 ? "kt" : ""}">${net > 0 ? `Bu tur ${kzTL(net)} kazandın` : net < 0 ? `Bu tur ${kzTL(-net)} kaybettin` : "Bahsin sana döndü"}</p>${msDug([["yeni", "Yeni bahis"], ["yine", "Aynı bahis", "ana", kzTL(t), t > S.para]])}`;
}
