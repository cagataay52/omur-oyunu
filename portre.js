"use strict";
/* Gerçekçi portre: insan oranları, ışık-gölge, yaşa göre kırışıklık, ağaran saç, sarkma.
   avatar(g, yas, cins, o) — g: {ten, sac, tip, goz, renk, sakal, gozluk, ortu}
   o: {mutluluk, olu, bg, kirp, dikey, kiyafet: "takim"|"onluk"|"uniforma"} */

const KIYAFET_SADE = ["#2f4f53", "#6e2c38", "#2d4466", "#8a6a33", "#3d4248", "#4b3a66", "#2f5a45", "#7a4a32"];

function renkKat(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, "0")).join("");
}
const n1 = (v) => Math.round(v * 10) / 10;

function yuzOlcu(yas, cins) {
  if (yas < 3) return { ust: 30, cene: 70, w: 17.5, jaw: 12.5, gy: 53, ara: 7, gw: 3.3, by: 59.5, ay: 64, aw: 3.6 };
  if (yas < 13) return { ust: 25.5, cene: 69, w: 16, jaw: 10.5, gy: 50, ara: 6.8, gw: 3.5, by: 57.5, ay: 62.5, aw: 4.4 };
  const E = cins === "E";
  const genc = yas < 18;
  const o = E ? { ust: 23, cene: 70.2, w: genc ? 16.4 : 17, jaw: genc ? 11.4 : 13.4, gy: 46.5, ara: 7.1, gw: 3.4, by: 56.2, ay: 61.8, aw: 5.4 }
              : { ust: 23.5, cene: 68.5, w: 15, jaw: 9.6, gy: 46.5, ara: 6.8, gw: 3.7, by: 55.6, ay: 61, aw: 5 };
  if (yas >= 45) o.jaw += Math.min(1.6, (yas - 45) / 18); // yaşla yüz alt kısmı genişler
  if (yas >= 70) { o.cene += 0.8; o.ay += 0.4; }
  return o;
}

/* (50-a, y0) noktasından başlayıp (50, tepe) üzerinden (50+a, y0) noktasına giden kafatası eğrisi */
const kubbe = (a, y0, tepe) => `C${n1(50 - a)},${n1(tepe + (y0 - tepe) * 0.42)} ${n1(50 - a * 0.56)},${n1(tepe)} 50,${n1(tepe)} C${n1(50 + a * 0.56)},${n1(tepe)} ${n1(50 + a)},${n1(tepe + (y0 - tepe) * 0.42)} ${n1(50 + a)},${n1(y0)}`;

function avatar(g, yas, cins, o = {}) {
  if (!g) return "";
  const id = "p" + Math.random().toString(36).slice(2, 8);
  const bebek = yas < 3, cocuk = yas < 13, E = cins === "E";
  const f = yuzOlcu(yas, cins);
  let { ust, cene, w, jaw, gy, ara, gw, by, ay, aw } = f;
  /* Kilo: beden kitle indeksine göre yüz ve gövde genişler ya da incelir. */
  const kg = o.vki && yas >= 15 ? Math.max(-0.4, Math.min(1.2, (o.vki - 23) / 12)) : 0;
  if (kg) { w += kg * (kg > 0 ? 3.2 : 2.6); jaw += kg * (kg > 0 ? 4.8 : 3.6); cene += kg * 1.4; }
  const ten = TENLER[g.ten] || TENLER[2];
  const tenK = renkKat(ten, "#5a2c18", 0.32), tenA = renkKat(ten, "#ffffff", 0.22), tenG = renkKat(ten, "#3a1a0e", 0.55);
  const yasliT = Math.max(0, Math.min(1, (yas - 30) / 50)); // yaşlanma 0..1
  const kirT = Math.max(0, (yas - 34) / 46);
  let sacAna = SACLAR[g.sac] || SACLAR[0];
  const griT = yas < 38 ? 0 : Math.min(1, (yas - 38) / 34);
  const sac = renkKat(sacAna, "#d9d7d2", griT);
  const sacA = renkKat(sac, "#ffffff", 0.22), sacK = renkKat(sac, "#000000", 0.35);
  const kasR = renkKat(renkKat(sacAna, "#000000", 0.15), "#b9b5ae", griT * 0.7);
  const mutlu = o.mutluluk == null ? 62 : o.mutluluk;
  const ortu = g.ortu && cins === "K" && yas >= 14;
  const kel = E && !bebek && ((g.tip === 0 && yas >= 48) || yas >= 72);

  /* --- yüz konturu --- */
  const yuzD = `M50,${ust} C${n1(50 + w * 0.78)},${ust} ${50 + w},${ust + 8} ${50 + w},${gy - 1} C${50 + w},${gy + 7} ${n1(50 + w - 1.2)},${ay - 4} ${n1(50 + jaw)},${cene - 5.5} C${n1(50 + jaw - (E && !cocuk ? 1.2 : 3))},${E && !cocuk ? cene - 0.3 : cene - 1.2} ${E && !cocuk ? 55 : 53},${cene} 50,${cene} C${E && !cocuk ? 45 : 47},${cene} ${n1(50 - jaw + (E && !cocuk ? 1.2 : 3))},${E && !cocuk ? cene - 0.3 : cene - 1.2} ${n1(50 - jaw)},${cene - 5.5} C${n1(50 - w + 1.2)},${ay - 4} ${50 - w},${gy + 7} ${50 - w},${gy - 1} C${50 - w},${ust + 8} ${n1(50 - w * 0.78)},${ust} 50,${ust} Z`;

  /* --- arka plan: stüdyo ışığı --- */
  const bgR = o.bg || "#2a3146";
  const bg = o.bg === false ? "" : `<rect x="0" y="0" width="100" height="100" fill="${bgR}"/><rect x="0" y="0" width="100" height="100" fill="url(#${id}st)"/>`;

  /* --- gövde ve kıyafet --- */
  const omuz = bebek ? 84 : cocuk ? 82 : 80;
  const genis = (bebek ? 26 : cocuk ? 31 : E ? 38 : 34) + kg * 6;
  const govdeD = `M${50 - genis},101 C${50 - genis},${omuz + 4} ${50 - genis + 8},${omuz - 1} ${50 - 13},${omuz - 2} L${50 + 13},${omuz - 2} C${50 + genis - 8},${omuz - 1} ${50 + genis},${omuz + 4} ${50 + genis},101 Z`;
  let kiyafet = bebek ? "#e9e4da" : KIYAFET_SADE[g.renk || 0];
  const tur = !cocuk && o.kiyafet ? o.kiyafet : null;
  if (tur === "takim") kiyafet = E ? "#22283a" : "#2b2f45";
  if (tur === "onluk") kiyafet = "#e8ebef";
  if (tur === "uniforma") kiyafet = "#1f2c48";
  if (tur === "asker") kiyafet = "#5f6b45";
  const kumasK = renkKat(kiyafet, "#000000", 0.35);
  let yaka = "";
  const boyunAlt = omuz - 1;
  if (bebek) yaka = `<path d="M41,${omuz - 1.5} Q50,${omuz + 6} 59,${omuz - 1.5}" stroke="#d8d0c2" stroke-width="2.4" fill="none"/>`;
  else if (ortu) yaka = "";
  else if (tur === "takim" || tur === "uniforma") {
    const gom = tur === "uniforma" ? "#d9dde4" : "#f2f2f0";
    yaka = `<path d="M43.5,${omuz - 2.5} L50,${omuz + 8} L56.5,${omuz - 2.5} Z" fill="${gom}"/>` +
      (E || tur === "uniforma" ? `<path d="M48.6,${omuz + 1} L51.4,${omuz + 1} L52.4,${omuz + 14} L50,${omuz + 18} L47.6,${omuz + 14} Z" fill="${tur === "uniforma" ? "#1a2238" : "#6e2433"}"/><path d="M48.4,${omuz} L51.6,${omuz} L51,${omuz + 2.2} L49,${omuz + 2.2} Z" fill="${tur === "uniforma" ? "#141b2e" : "#561a27"}"/>` : "") +
      `<path d="M43.5,${omuz - 2.5} L50,${omuz + 16} L44,101 L33,101 L37,${omuz + 2} Z M56.5,${omuz - 2.5} L50,${omuz + 16} L56,101 L67,101 L63,${omuz + 2} Z" fill="${kiyafet}"/><path d="M43.5,${omuz - 2.5} L50,${omuz + 16} M56.5,${omuz - 2.5} L50,${omuz + 16}" stroke="${kumasK}" stroke-width="0.8" fill="none"/>` +
      (tur === "uniforma" ? `<rect x="28" y="${omuz + 1}" width="9" height="2.2" rx="1" fill="#c9a44a" opacity=".85"/><rect x="63" y="${omuz + 1}" width="9" height="2.2" rx="1" fill="#c9a44a" opacity=".85"/>` : "");
  } else if (tur === "asker") {
    yaka = `<path d="M42,${omuz - 2.6} L50,${omuz + 6} L58,${omuz - 2.6} L55,${omuz + 10} L50,${omuz + 7} L45,${omuz + 10} Z" fill="#4b5636"/><path d="M50,${omuz + 7} V101" stroke="#4b5636" stroke-width="1.2"/><path d="M26,${omuz + 9} q7,-4 12,0 q-3,6 -12,5z M62,${omuz + 12} q8,-5 13,1 q-6,5 -13,-1z" fill="#747f56"/>`;
  } else if (tur === "onluk") {
    yaka = `<path d="M44,${omuz - 2.5} L50,${omuz + 6} L56,${omuz - 2.5} Z" fill="${E ? "#9fb3c8" : "#7fa6b8"}"/><path d="M44,${omuz - 2.5} L50,${omuz + 18} L43,101 M56,${omuz - 2.5} L50,${omuz + 18} L57,101" stroke="#b9c0c9" stroke-width="0.9" fill="none"/><path d="M58,${omuz + 9} q4,6 1,12" stroke="#5b6573" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  } else if (E && yas >= 20) {
    yaka = `<path d="M43,${omuz - 2.6} L50,${omuz + 5} L57,${omuz - 2.6}" fill="${renkKat(ten, "#000000", 0.08)}"/><path d="M50,${omuz + 5} L42.5,${omuz + 8.5} L40.5,${omuz - 1.8} L43.5,${omuz - 3} Z M50,${omuz + 5} L57.5,${omuz + 8.5} L59.5,${omuz - 1.8} L56.5,${omuz - 3} Z" fill="${renkKat(kiyafet, "#ffffff", 0.25)}"/><path d="M50,${omuz + 5} L50,101" stroke="${kumasK}" stroke-width="0.6"/><circle cx="50" cy="${omuz + 11}" r="0.8" fill="${kumasK}"/><circle cx="50" cy="${omuz + 17}" r="0.8" fill="${kumasK}"/>`;
  } else if (!E && yas >= 18) {
    yaka = `<path d="M41.5,${omuz - 2.6} Q50,${omuz + 9} 58.5,${omuz - 2.6}" fill="${ten}"/><path d="M41.5,${omuz - 2.6} Q50,${omuz + 9} 58.5,${omuz - 2.6}" fill="url(#${id}gk)"/><path d="M44.5,${omuz - 1.6} Q50,${omuz + 5.2} 55.5,${omuz - 1.6}" stroke="#d8c08a" stroke-width="0.45" fill="none"/><circle cx="50" cy="${omuz + 3.6}" r="0.9" fill="#e2cb92"/>`;
  } else {
    yaka = `<path d="M42,${omuz - 2.6} Q50,${omuz + 5} 58,${omuz - 2.6}" stroke="${renkKat(kiyafet, "#ffffff", 0.2)}" stroke-width="1.6" fill="none"/>`;
  }
  const govde = `<path d="${govdeD}" fill="${kiyafet}"/><path d="${govdeD}" fill="url(#${id}kg)"/>${yaka}`;

  /* --- boyun --- */
  const bw = (bebek ? 6 : cocuk ? 5.6 : E ? 7.6 : 5.3) + kg * 2.2;
  const boyun = `<path d="M${50 - bw},${cene - 8} L${50 - bw - 0.4},${boyunAlt} Q50,${boyunAlt + 3} ${50 + bw + 0.4},${boyunAlt} L${50 + bw},${cene - 8} Z" fill="${ten}"/><path d="M${50 - bw},${cene - 8} L${50 - bw - 0.4},${boyunAlt} Q50,${boyunAlt + 3} ${50 + bw + 0.4},${boyunAlt} L${50 + bw},${cene - 8} Z" fill="url(#${id}bg)"/>` +
    (yas >= 60 ? `<path d="M${50 - bw + 1.5},${cene + 4} q1.5,4 0.5,8 M${50 + bw - 1.5},${cene + 4} q-1.5,4 -0.5,8" stroke="${tenK}" stroke-width="0.6" opacity="${0.25 + kirT * 0.4}" fill="none"/>` : "") +
    (E && !cocuk ? `<path d="M49,${cene + 5} q1,1.2 2,0" stroke="${tenK}" stroke-width="0.6" opacity=".35" fill="none"/>` : "");

  /* --- kulaklar --- */
  const kx = 50 + w - 0.6, ky1 = gy - 2.5, ky2 = by + 1;
  const kulakD = (s) => `M${50 + s * (w - 0.6)},${ky1} C${50 + s * (w + 3.2)},${ky1 - 1.6} ${50 + s * (w + 3.6)},${ky1 + 4} ${50 + s * (w + 2.6)},${ky2 - 2.5} C${50 + s * (w + 2)},${ky2} ${50 + s * (w + 0.6)},${ky2 + 0.6} ${50 + s * (w - 0.8)},${ky2} Z`;
  const kulak = ortu ? "" : [-1, 1].map((s) => `<path d="${kulakD(s)}" fill="${ten}"/><path d="M${50 + s * (w + 0.4)},${ky1 + 1.5} C${50 + s * (w + 2.4)},${ky1 + 1} ${50 + s * (w + 2.4)},${ky1 + 4.5} ${50 + s * (w + 1.4)},${ky2 - 3}" stroke="${tenK}" stroke-width="0.8" fill="none" opacity=".55"/>`).join("") +
    (!E && !cocuk && yas >= 14 ? `<circle cx="${50 - w - 1.2}" cy="${ky2 + 0.6}" r="0.75" fill="#e7cf93"/><circle cx="${50 + w + 1.2}" cy="${ky2 + 0.6}" r="0.75" fill="#e7cf93"/>` : "");
  void kx;

  /* --- saç: arka kısım --- */
  let arka = "", on = "";
  const sacTepe = ust - (bebek ? 1 : E ? (g.tip === 3 ? 1.4 : g.tip === 2 ? 3.6 : 3.4) : 4.2);
  if (!ortu && !bebek && !E) {
    const t = g.tip;
    if (t === 0) arka = `<path d="M${50 - w - 2.6},${gy} ${kubbe(w + 2.6, gy, sacTepe - 0.6)} C${50 + w + 3.6},${gy + 14} ${50 + w + 5},${omuz - 4} ${50 + w + 3},${omuz + 6} L${50 - w - 3},${omuz + 6} C${50 - w - 5},${omuz - 4} ${50 - w - 3.6},${gy + 14} ${50 - w - 2.6},${gy} Z" fill="url(#${id}sg)"/>`;
    if (t === 3) arka = `<path d="M${50 - w - 4},${gy} ${kubbe(w + 4, gy, sacTepe - 1.6)} C${50 + w + 8},${gy + 10} ${50 + w + 8},${omuz - 6} ${50 + w + 4},${omuz} C${55},${omuz + 3} ${45},${omuz + 3} ${50 - w - 4},${omuz} C${50 - w - 8},${omuz - 6} ${50 - w - 8},${gy + 10} ${50 - w - 4},${gy} Z" fill="url(#${id}sg)"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${50 - w - 5 + (i % 2) * 2},${gy + 4 + i * 4} q-2,2 0,4 M${50 + w + 5 - (i % 2) * 2},${gy + 4 + i * 4} q2,2 0,4" stroke="${sacK}" stroke-width="0.9" fill="none" opacity=".6"/>`).join("");
    if (t === 2) arka = `<path d="M${50 - w - 2.6},${gy} ${kubbe(w + 2.6, gy, sacTepe - 0.6)} C${50 + w + 3.2},${gy + 8} ${50 + w + 3},${ay + 1} ${50 + w + 1.2},${ay + 3} L${50 - w - 1.2},${ay + 3} C${50 - w - 3},${ay + 1} ${50 - w - 3.2},${gy + 8} ${50 - w - 2.6},${gy} Z" fill="url(#${id}sg)"/>`;
    if (t === 1) arka = `<ellipse cx="50" cy="${sacTepe - 2.5}" rx="7" ry="5.4" fill="url(#${id}sg)"/><path d="M45,${sacTepe - 2} q5,-3 10,0" stroke="${sacA}" stroke-width="0.7" fill="none" opacity=".5"/>`;
  }
  if (ortu) {
    const or = KIYAFET_SADE[(g.renk + 3) % KIYAFET_SADE.length];
    arka = `<path d="M${50 - w - 4.5},${gy + 2} ${kubbe(w + 4.5, gy + 2, ust - 5.4)} C${50 + w + 5},${gy + 16} ${50 + w + 9},${omuz - 4} ${50 + w + 14},${omuz + 4} L${50 + w + 12},101 L${50 - w - 12},101 L${50 - w - 14},${omuz + 4} C${50 - w - 9},${omuz - 4} ${50 - w - 5},${gy + 16} ${50 - w - 4.5},${gy + 2} Z" fill="${or}"/><path d="M${50 - w - 4.5},${gy + 2} ${kubbe(w + 4.5, gy + 2, ust - 5.4)} C${50 + w + 5},${gy + 16} ${50 + w + 9},${omuz - 4} ${50 + w + 14},${omuz + 4} L${50 + w + 12},101 L${50 - w - 12},101 L${50 - w - 14},${omuz + 4} C${50 - w - 9},${omuz - 4} ${50 - w - 5},${gy + 16} ${50 - w - 4.5},${gy + 2} Z" fill="url(#${id}og)"/>` +
      `<path d="M${50 - w - 2},${cene + 2} Q50,${cene + 9} ${50 + w + 2},${cene + 2}" stroke="${renkKat(or, "#000000", 0.3)}" stroke-width="0.9" fill="none" opacity=".6"/><path d="M${50 + w + 3},${gy + 14} q3,10 7,${omuz - gy - 10}" stroke="${renkKat(or, "#000000", 0.3)}" stroke-width="0.8" fill="none" opacity=".5"/>`;
    on = `<path d="M${50 - w - 0.6},${gy + 1} ${kubbe(w + 0.6, gy + 1, ust - 2.4)} C${50 + w - 1.4},${ust + 5} ${50 - w + 1.4},${ust + 5} ${50 - w - 0.6},${gy + 1} Z" fill="${or}"/><path d="M${50 - w + 0.8},${gy - 2} C${50 - w + 2},${ust + 4.4} ${50 + w - 2},${ust + 4.4} ${50 + w - 0.8},${gy - 2}" stroke="${renkKat(or, "#ffffff", 0.25)}" stroke-width="0.7" fill="none" opacity=".6"/>`;
  }

  /* --- saç: ön kısım --- */
  if (ortu) { /* örtü zaten çizildi */ }
  else if (bebek) on = `<path d="M45,${ust + 2.5} C46.5,${ust - 2} 51,${ust - 2.4} 53.5,${ust + 1.4} C51,${ust + 0.6} 48,${ust + 1} 45,${ust + 2.5} Z" fill="${sac}" opacity=".85"/>`;
  else if (E) {
    const tip = kel ? 9 : g.tip;
    const sakalYan = () => { const yIn = g.sakal && yas >= 20 ? gy + 3 : gy - 2; return `<path d="M${50 - w + 0.1},${gy - 8} L${50 - w + 1.9},${gy - 8} L${50 - w + 1.3},${yIn} L${50 - w + 0.4},${yIn + 0.4} Z M${50 + w - 0.1},${gy - 8} L${50 + w - 1.9},${gy - 8} L${50 + w - 1.3},${yIn} L${50 + w - 0.4},${yIn + 0.4} Z" fill="${sac}" opacity=".78"/>`; };
    if (tip === 9) {
      // dökülme: yanlarda ve arkada kalan saç
      on = `<path d="M${50 - w - 0.8},${gy + 1} C${50 - w - 1.6},${ust + 4} ${50 - w + 2},${ust - 0.5} ${50 - w + 4},${ust + 2} L${50 - w + 2.4},${gy - 4} Z M${50 + w + 0.8},${gy + 1} C${50 + w + 1.6},${ust + 4} ${50 + w - 2},${ust - 0.5} ${50 + w - 4},${ust + 2} L${50 + w - 2.4},${gy - 4} Z" fill="url(#${id}sg)" opacity=".92"/><path d="M${50 - w * 0.55},${ust + 1.8} C${50 - 3},${ust - 0.6} ${50 + 3},${ust - 0.6} ${50 + w * 0.55},${ust + 1.8}" stroke="${sac}" stroke-width="0.7" opacity=".3" fill="none"/>`;
    } else if (tip === 3) {
      on = `<path d="M${50 - w - 0.3},${gy - 6} ${kubbe(w + 0.3, gy - 6, sacTepe)} L${50 + w - 1},${gy - 7.5} C${50 + w - 3},${ust + 4} ${50 - w + 3},${ust + 4} ${50 - w + 1},${gy - 7.5} Z" fill="${sac}" opacity=".8"/><g fill="${sacK}" opacity=".35">${[[-8, 2], [-4, 0.6], [0, 0], [4, 0.6], [8, 2], [-6, 5], [-2, 4], [2, 4], [6, 5]].map(([dx, dy]) => `<circle cx="${50 + dx}" cy="${n1(sacTepe + 1.2 + dy)}" r="0.45"/>`).join("")}</g>` + sakalYan(gy - 1);
    } else if (tip === 2) {
      const kv = [];
      for (const [k, n, r, c] of [[1, 11, 2.3, sac], [0.62, 7, 2, sacK], [0.62, 7, 1.4, sac]]) for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + i * (0.88 / (n - 1))); const x = 50 - Math.cos(a) * (w + 0.6) * k; const y = ust + 2.6 - Math.sin(a) * (ust + 2.6 - sacTepe + 0.4) * (k === 1 ? 1 : 0.82) + (k === 1 ? 0 : 1.2); kv.push(`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${c}" opacity="${c === sacK ? 0.35 : 1}"/>`); }
      on = `<path d="M${50 - w - 0.6},${gy - 5.5} ${kubbe(w + 0.6, gy - 5.5, sacTepe)} L${50 + w - 1},${gy - 7.5} C${50 + w - 3},${ust + 3.4} ${50 - w + 3},${ust + 3.4} ${50 - w + 1},${gy - 7.5} Z" fill="url(#${id}sg)"/>${kv.join("")}<g stroke="${sacA}" stroke-width="0.6" fill="none" opacity=".45">${[0, 1, 2, 3].map((i) => `<path d="M${42 + i * 4.5},${ust - 1} q1.6,-1.6 3,0"/>`).join("")}</g>` + sakalYan(gy);
    } else {
      const yan = tip === 1 ? -1 : 1; // ayrık yönü
      on = `<path d="M${50 - w - 0.6},${gy - 5.5} ${kubbe(w + 0.6, gy - 5.5, sacTepe)} L${50 + w - 0.8},${gy - 7.5} C${50 + w - 1.6},${ust + 6} ${50 + yan * 7},${ust + 3.2} ${50 - yan * 2},${ust + 4.6} C${50 - yan * 7},${ust + 5.6} ${50 - w + 1.6},${ust + 7.4} ${50 - w + 0.8},${gy - 7.5} Z" fill="url(#${id}sg)"/>` +
        `<g stroke="${sacA}" stroke-width="0.55" fill="none" opacity=".5"><path d="M${50 + yan * 3},${sacTepe + 0.6} C${50 + yan * 8},${sacTepe + 1.4} ${50 + yan * 12},${ust + 2} ${50 + yan * (w - 1)},${gy - 8.5}"/><path d="M${50 - yan * 1},${sacTepe + 0.8} C${50 - yan * 6},${sacTepe + 1.8} ${50 - yan * 11},${ust + 3} ${50 - yan * (w - 1)},${gy - 8.5}"/></g>` +
        `<path d="M${50 + yan * 2.6},${sacTepe + 0.4} L${50 + yan * 1.6},${ust + 4.4}" stroke="${sacK}" stroke-width="0.6" opacity=".55"/>` + sakalYan(gy);
    }
  } else {
    const t = g.tip;
    if (t === 3) {
      const kv = [];
      for (let i = 0; i < 8; i++) { const x = 50 - w + 0.4 + i * ((w * 2 - 0.8) / 7); const y = ust + 2 + (i === 0 || i === 7 ? 6 : i === 1 || i === 6 ? 1.6 : -0.6); kv.push(`<circle cx="${n1(x)}" cy="${n1(y)}" r="4.4" fill="${sac}"/>`); }
      on = `<path d="M${50 - w - 2},${gy} ${kubbe(w + 2, gy, sacTepe - 0.4)} L${50 + w - 0.4},${gy - 4} L${50 - w + 0.4},${gy - 4} Z" fill="url(#${id}sg)"/>${kv.join("")}`;
    } else {
      // yandan ayrılmış, alna doğru dökülen perçem
      on = `<path d="M${50 - w - 1.4},${gy + 3} ${kubbe(w + 1.4, gy + 3, sacTepe)} C${50 + w - 0.4},${gy - 3} ${50 + w - 1.4},${ust + 7} ${50 + 4},${ust + 3.8} C${50 - 1},${ust + 7} ${50 - w + 4},${ust + 9} ${50 - w + 0.6},${gy + 2} Z" fill="url(#${id}sg)"/>` +
        `<g stroke="${sacA}" stroke-width="0.55" fill="none" opacity=".5"><path d="M${50 + 4},${sacTepe + 0.8} C${50 + 10},${sacTepe + 2} ${50 + w},${ust + 6} ${50 + w},${gy + 1}"/><path d="M${50 + 2},${sacTepe + 1} C${50 - 6},${sacTepe + 3} ${50 - w + 1},${ust + 7} ${50 - w - 0.2},${gy + 2}"/></g>` +
        `<path d="M${50 + 4},${sacTepe + 0.2} L${50 + 4},${ust + 3.8}" stroke="${sacK}" stroke-width="0.6" opacity=".5"/>`;
    }
  }
  const parilti = !ortu && !bebek && !kel ? `<path d="M${n1(50 - w * 0.6)},${ust + 1.4} Q${n1(50 - w * 0.1)},${sacTepe - 0.6} ${n1(50 + w * 0.4)},${sacTepe + 0.6}" stroke="#ffffff" stroke-opacity="${0.14 + griT * 0.12}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : "";

  /* --- yüz gölgeleri (yumuşak) --- */
  const golge = `<g filter="url(#${id}f)">` +
    `<ellipse cx="${50 + w * 0.82}" cy="${gy + 4}" rx="${w * 0.42}" ry="${(cene - ust) * 0.46}" fill="${tenK}" opacity=".42"/>` + // sağ yan gölge
    `<ellipse cx="${50 - ara}" cy="${gy - 1.6}" rx="${gw + 1.6}" ry="2.6" fill="${tenK}" opacity="${0.22 + yasliT * 0.18}"/><ellipse cx="${50 + ara}" cy="${gy - 1.6}" rx="${gw + 1.6}" ry="2.6" fill="${tenK}" opacity="${0.26 + yasliT * 0.18}"/>` + // göz çukuru
    `<ellipse cx="${50 + 2.2}" cy="${(gy + by) / 2 + 1}" rx="1.4" ry="${(by - gy) / 2}" fill="${tenK}" opacity=".35"/>` + // burun yan gölgesi
    `<ellipse cx="50" cy="${by + 2.4}" rx="3.4" ry="1.1" fill="${tenK}" opacity=".35"/>` + // burun altı
    `<ellipse cx="50" cy="${ay + 3.8}" rx="3" ry="1.3" fill="${tenK}" opacity=".3"/>` + // alt dudak altı
    (!cocuk ? `<ellipse cx="${50 - w + 3}" cy="${by - 0.5}" rx="2.6" ry="4.4" fill="${tenK}" opacity="${E ? 0.22 : 0.14}"/><ellipse cx="${50 + w - 3}" cy="${by - 0.5}" rx="2.6" ry="4.4" fill="${tenK}" opacity="${E ? 0.3 : 0.2}"/>` : "") + // elmacık altı
    `<ellipse cx="${50 - w * 0.42}" cy="${gy - 9}" rx="${w * 0.4}" ry="4" fill="${tenA}" opacity=".5"/>` + // alın ışığı
    `<ellipse cx="${50 - ara - 1}" cy="${by - 1.5}" rx="3" ry="2" fill="${tenA}" opacity=".4"/>` + // yanak ışığı
    `<ellipse cx="49.4" cy="${by - 3}" rx="0.9" ry="2.6" fill="${tenA}" opacity=".55"/>` + // burun sırtı ışığı
    (!o.olu ? `<ellipse cx="${50 - ara - 1.5}" cy="${by + 0.5}" rx="3.2" ry="2.2" fill="#d9605a" opacity="${cocuk ? 0.28 : !E ? 0.16 : 0.08}"/><ellipse cx="${50 + ara + 1.5}" cy="${by + 0.5}" rx="3.2" ry="2.2" fill="#d9605a" opacity="${cocuk ? 0.24 : !E ? 0.14 : 0.07}"/>` : "") +
    (E && !cocuk && !g.sakal && yas >= 17 ? `<path d="M${50 - jaw - 2},${ay - 4} C${50 - jaw},${cene + 1} ${50 + jaw},${cene + 1} ${50 + jaw + 2},${ay - 4} L${50 + 5},${ay + 1.4} Q50,${ay + 3} ${50 - 5},${ay + 1.4} Z" fill="#33404a" opacity="${0.1 + Math.min(0.06, yas / 900)}"/><path d="M44.5,${ay - 2.4} Q50,${ay - 4.4} 55.5,${ay - 2.4} L55,${ay - 1.4} Q50,${ay - 2.6} 45,${ay - 1.4} Z" fill="#33404a" opacity=".12"/>` : "") + // tıraş gölgesi
    (yas >= 70 ? `<ellipse cx="${50 - jaw + 1}" cy="${cene - 3}" rx="2.4" ry="3" fill="${tenK}" opacity=".25"/><ellipse cx="${50 + jaw - 1}" cy="${cene - 3}" rx="2.4" ry="3" fill="${tenK}" opacity=".3"/>` : "") + // gıdı / sarkma
    `<ellipse cx="50" cy="${ust + 1.5}" rx="${w}" ry="3" fill="${tenG}" opacity="${ortu || kel ? 0.1 : 0.32}"/>` + // saç gölgesi
    `</g>`;

  /* --- gözler --- */
  const gr = GOZLER[g.goz] || "#3a2a1e";
  const grK = renkKat(gr, "#000000", 0.45);
  const sclera = o.olu ? "#e9e4dc" : "#f1ece6";
  const lidY = (yasliT > 0.6 ? 0.25 : 0); // yaşla göz kapağı düşer
  const gozTek = (s) => {
    const x = 50 + s * ara, y = gy, a = gw, ust_ = a * (0.82 - lidY), alt_ = a * 0.5;
    const ic = x - s * a, dis = x + s * a; // iç köşe burun tarafı
    const d = `M${n1(ic)},${n1(y + 0.2)} Q${n1(x - s * a * 0.2)},${n1(y - ust_ * 1.15)} ${n1(dis)},${n1(y - 0.3)} Q${n1(x + s * a * 0.1)},${n1(y + alt_ * 1.1)} ${n1(ic)},${n1(y + 0.2)} Z`;
    if (o.olu) return `<path d="M${n1(ic)},${n1(y + 0.2)} Q${x},${n1(y + alt_ * 0.9)} ${n1(dis)},${n1(y - 0.3)}" stroke="${tenG}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M${n1(ic)},${n1(y - 0.2)} Q${x},${n1(y - ust_ * 0.4)} ${n1(dis)},${n1(y - 0.6)}" stroke="${tenK}" stroke-width="0.6" fill="none" opacity=".6"/>`;
    const cid = `${id}g${s > 0 ? "r" : "l"}`;
    const ir = a * (bebek ? 0.7 : cocuk ? 0.62 : 0.55);
    return `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${sclera}"/>` +
      `<g clip-path="url(#${cid})"><circle cx="${x}" cy="${n1(y - 0.1)}" r="${n1(ir)}" fill="${gr}"/><circle cx="${x}" cy="${n1(y - 0.1)}" r="${n1(ir)}" fill="url(#${id}ir)"/><circle cx="${x}" cy="${n1(y - 0.1)}" r="${n1(ir * 0.45)}" fill="#0d0a08"/><circle cx="${n1(x - ir * 0.35)}" cy="${n1(y - ir * 0.45)}" r="${n1(ir * 0.26)}" fill="#fff" opacity=".9"/><path d="${d}" fill="none" stroke="${tenG}" stroke-opacity=".25" stroke-width="2.2"/><rect x="${n1(x - a - 1)}" y="${n1(y - ust_ * 1.4)}" width="${n1(a * 2 + 2)}" height="${n1(ust_ * 0.55)}" fill="#000" opacity=".16"/></g>` +
      `<path d="M${n1(ic)},${n1(y + 0.2)} Q${n1(x - s * a * 0.2)},${n1(y - ust_ * 1.15)} ${n1(dis)},${n1(y - 0.3)}" stroke="${grK === "#000000" ? "#1a120c" : "#1f1610"}" stroke-width="${!E && !cocuk ? 1.05 : 0.8}" fill="none" stroke-linecap="round"/>` +
      (!E && !cocuk ? `<path d="M${n1(dis)},${n1(y - 0.3)} l${s * 1.5},-1" stroke="#1f1610" stroke-width="0.8" stroke-linecap="round"/>` : "") +
      `<path d="M${n1(ic + s * 0.4)},${n1(y - ust_ * 1.15 - 1.3)} Q${n1(x)},${n1(y - ust_ * 1.15 - 2.6 + lidY * 2)} ${n1(dis + s * 0.6)},${n1(y - 0.8 - lidY * 2)}" stroke="${tenK}" stroke-width="0.6" fill="none" opacity=".6"/>` + // kapak çizgisi
      (!bebek ? `<path d="M${n1(ic + s * 0.6)},${n1(y + alt_ * 0.9)} Q${x},${n1(y + alt_ * 1.6)} ${n1(dis - s * 0.4)},${n1(y + alt_ * 0.5)}" stroke="${tenK}" stroke-width="0.45" fill="none" opacity="${0.2 + kirT * 0.5}"/>` : "") +
      (yas >= 55 ? `<path d="M${n1(dis + s * 1.2)},${n1(y - 0.6)} l${s * 2},-1 M${n1(dis + s * 1.3)},${n1(y + 0.6)} l${s * 2.2},0.3 M${n1(dis + s * 1.1)},${n1(y + 1.6)} l${s * 1.8},1.2" stroke="${tenK}" stroke-width="0.45" opacity="${0.25 + kirT * 0.35}" fill="none" stroke-linecap="round"/>` : "") + // kaz ayağı
      (yas >= 50 ? `<path d="M${n1(ic + s * 0.8)},${n1(y + alt_ * 2.1)} Q${x},${n1(y + alt_ * 3.2)} ${n1(dis - s * 0.2)},${n1(y + alt_ * 1.8)}" stroke="${tenK}" stroke-width="0.5" fill="none" opacity="${0.18 + kirT * 0.3}"/>` : ""); // göz altı torbası
  };
  const gozler = gozTek(-1) + gozTek(1);

  /* --- kaşlar --- */
  const kasK = bebek ? 0.5 : E ? (cocuk ? 1.4 : 2.1) : cocuk ? 0.95 : 0.8;
  const kasY = gy - gw - (E && !cocuk ? 1.9 : 2.6) + (mutlu < 30 && !o.olu ? 0.6 : 0);
  const kas = bebek ? "" : [-1, 1].map((s) => {
    const ic = 50 + s * 2.8, tepe = 50 + s * (ara + 0.6), dis = 50 + s * (ara + gw + 1.6);
    const icY = kasY + (mutlu < 30 && !o.olu ? 0.6 : 0.4), tepeY = kasY - (E && !cocuk ? 0.7 : 1.7), disY = kasY + (E && !cocuk ? 0.6 : 0.2);
    return `<path d="M${n1(ic)},${n1(icY)} Q${n1(tepe)},${n1(tepeY - kasK * 0.6)} ${n1(dis)},${n1(disY)} Q${n1(tepe)},${n1(tepeY + kasK * 0.7)} ${n1(ic)},${n1(icY + kasK)} Z" fill="${kasR}" opacity="${cocuk ? 0.75 : 0.92}"/>`;
  }).join("");

  /* --- burun --- */
  const burunG = bebek ? 1.8 : cocuk ? 2.3 : E ? 3.1 : 2.6;
  const burun = `<path d="M${n1(50 - burunG - 0.6)},${by - 0.6} Q${n1(50 - burunG - 1)},${by + 1.4} ${n1(50 - 1.4)},${by + 1.3}" stroke="${tenK}" stroke-width="0.7" fill="none" opacity=".75" stroke-linecap="round"/>` +
    `<path d="M${n1(50 + burunG + 0.6)},${by - 0.6} Q${n1(50 + burunG + 1)},${by + 1.4} ${n1(50 + 1.4)},${by + 1.3}" stroke="${tenK}" stroke-width="0.7" fill="none" opacity=".75" stroke-linecap="round"/>` +
    `<ellipse cx="${n1(50 - 1.5)}" cy="${by + 0.9}" rx="0.95" ry="0.55" fill="${tenG}" opacity=".55"/><ellipse cx="${n1(50 + 1.5)}" cy="${by + 0.9}" rx="0.95" ry="0.55" fill="${tenG}" opacity=".55"/>` +
    `<ellipse cx="50" cy="${by - 0.6}" rx="1.3" ry="0.9" fill="${tenA}" opacity=".5"/>`;

  /* --- yaş çizgileri --- */
  const kirisik = yas < 34 ? "" : `<g stroke="${tenK}" fill="none" stroke-linecap="round">` +
    `<path d="M${50 - w * 0.5},${ust + 7.5} Q50,${ust + 6.4} ${50 + w * 0.5},${ust + 7.5}" stroke-width="0.5" opacity="${0.12 + kirT * 0.4}"/>` +
    (yas >= 48 ? `<path d="M${50 - w * 0.42},${ust + 10} Q50,${ust + 9} ${50 + w * 0.42},${ust + 10}" stroke-width="0.45" opacity="${0.1 + kirT * 0.38}"/>` : "") +
    (yas >= 42 ? `<path d="M${50 - 3.4},${by + 0.4} Q${50 - aw - 2.4},${ay - 1} ${50 - aw - 1.6},${ay + 2.4}" stroke-width="0.6" opacity="${0.15 + kirT * 0.45}"/><path d="M${50 + 3.4},${by + 0.4} Q${50 + aw + 2.4},${ay - 1} ${50 + aw + 1.6},${ay + 2.4}" stroke-width="0.6" opacity="${0.18 + kirT * 0.45}"/>` : "") + // gülme çizgisi
    (yas >= 52 ? `<path d="M49,${gy - gw - 0.8} l-0.4,-2.2 M51,${gy - gw - 0.8} l0.4,-2.2" stroke-width="0.4" opacity="${kirT * 0.5}"/>` : "") +
    (yas >= 62 ? `<path d="M${50 - aw - 1.2},${ay + 2.6} q-0.6,2 0.4,3.6 M${50 + aw + 1.2},${ay + 2.6} q0.6,2 -0.4,3.6" stroke-width="0.5" opacity="${kirT * 0.55}"/><path d="M47,${ay - 2.2} l-0.2,-1 M53,${ay - 2.2} l0.2,-1" stroke-width="0.35" opacity="${kirT * 0.5}"/>` : "") +
    `</g>` + (yas >= 60 ? `<circle cx="${50 - ara - 4}" cy="${by + 3}" r="0.45" fill="${tenK}" opacity=".3"/><circle cx="${50 + w - 4}" cy="${gy - 7}" r="0.5" fill="${tenK}" opacity=".25"/>` : "");

  /* --- ağız --- */
  const dudakR = renkKat(ten, "#a2454b", cins === "K" && yas >= 16 ? 0.66 : E && !cocuk ? 0.26 : 0.42);
  const dudakK = renkKat(dudakR, "#3a1512", 0.35), dudakA = renkKat(dudakR, "#ffffff", 0.16);
  const k = o.olu ? 0 : mutlu >= 78 ? 1.6 : mutlu >= 55 ? 0.9 : mutlu >= 30 ? 0.1 : -0.9; // köşe kalkışı
  const aw2 = aw + (mutlu >= 78 ? 0.6 : 0);
  const sol = `${50 - aw2},${n1(ay - k)}`, sag = `${50 + aw2},${n1(ay - k)}`;
  const ustD = `M${sol} Q${n1(50 - aw2 * 0.45)},${ay - 1.9} 50,${ay - 1.2} Q${n1(50 + aw2 * 0.45)},${ay - 1.9} ${sag} Q50,${n1(ay + 0.2 - k * 0.2)} ${sol} Z`;
  const altD = `M${sol} Q50,${n1(ay + 0.2 - k * 0.2)} ${sag} Q50,${n1(ay + (bebek ? 2.4 : 2.9) - k * 0.15)} ${sol} Z`;
  let agiz = `<path d="${altD}" fill="${dudakA}"/><path d="${ustD}" fill="${dudakR}"/><path d="M${sol} Q50,${n1(ay + 0.2 - k * 0.2)} ${sag}" stroke="${dudakK}" stroke-width="0.6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="${n1(ay + 1.3)}" rx="1.6" ry="0.5" fill="#fff" opacity=".2"/>`;
  if (mutlu >= 78 && !o.olu && !bebek) {
    const acik = `M${sol} Q50,${n1(ay + 0.4 - k * 0.2)} ${sag} Q50,${n1(ay + 3.4)} ${sol} Z`;
    agiz = `<path d="${altD}" fill="${dudakA}" transform="translate(0,0.5)"/><path d="${acik}" fill="#3a1a18"/><path d="M${n1(50 - aw2 + 1.2)},${n1(ay - k + 0.6)} Q50,${n1(ay + 0.4)} ${n1(50 + aw2 - 1.2)},${n1(ay - k + 0.6)} L${n1(50 + aw2 - 1.6)},${n1(ay - k + 1.6)} Q50,${n1(ay + 1.6)} ${n1(50 - aw2 + 1.6)},${n1(ay - k + 1.6)} Z" fill="#f4efe6"/><path d="${ustD}" fill="${dudakR}"/>`;
  }
  const agizKose = !o.olu && k > 0.5 ? `<path d="M${n1(50 - aw2 - 0.6)},${n1(ay - k - 0.4)} q-0.6,0.8 0,1.6 M${n1(50 + aw2 + 0.6)},${n1(ay - k - 0.4)} q0.6,0.8 0,1.6" stroke="${tenK}" stroke-width="0.45" fill="none" opacity=".5"/>` : "";

  /* --- sakal --- */
  const sakal = E && g.sakal && yas >= 20 && !o.olu ? `<path d="M${50 - w + 0.6},${gy + 1} C${50 - w + 1},${ay + 2} ${50 - jaw - 1},${cene - 3} ${50 - 4},${cene + 0.8} Q50,${cene + 2} ${50 + 4},${cene + 0.8} C${50 + jaw + 1},${cene - 3} ${50 + w - 1},${ay + 2} ${50 + w - 0.6},${gy + 1} L${50 + w - 2.4},${gy + 1.6} C${50 + w - 3},${by + 1} ${50 + aw + 2},${ay - 1} ${50 + aw + 0.4},${ay + 1.6} Q50,${ay + 4.2} ${50 - aw - 0.4},${ay + 1.6} C${50 - aw - 2},${ay - 1} ${50 - w + 3},${by + 1} ${50 - w + 2.4},${gy + 1.6} Z" fill="url(#${id}sg)" opacity=".9"/>` +
    `<path d="M${50 - aw - 0.8},${ay - 0.6} Q${50 - aw * 0.5},${ay - 3.4} 50,${ay - 2.6} Q${50 + aw * 0.5},${ay - 3.4} ${50 + aw + 0.8},${ay - 0.6} Q50,${ay - 1.9} ${50 - aw - 0.8},${ay - 0.6} Z" fill="${sac}" opacity=".92"/>` +
    `<g stroke="${sacA}" stroke-width="0.4" opacity=".35">${[0, 1, 2, 3, 4].map((i) => `<path d="M${44 + i * 3},${cene - 2} l0.2,2"/>`).join("")}</g>` : "";

  /* --- gözlük --- */
  const gozluk = g.gozluk && yas >= 28 ? `<g fill="rgba(200,220,255,.07)" stroke="#1d1d22" stroke-width="0.85"><rect x="${n1(50 - ara - gw - 2.2)}" y="${n1(gy - 3.6)}" width="${n1(gw * 2 + 4.4)}" height="7.2" rx="2.4"/><rect x="${n1(50 + ara - gw - 2.2)}" y="${n1(gy - 3.6)}" width="${n1(gw * 2 + 4.4)}" height="7.2" rx="2.4"/></g><path d="M${n1(50 - ara + gw + 2.2)},${gy - 1} Q50,${gy - 2.2} ${n1(50 + ara - gw - 2.2)},${gy - 1} M${n1(50 - ara - gw - 2.2)},${gy - 1.6} L${50 - w},${gy - 2.4} M${n1(50 + ara + gw + 2.2)},${gy - 1.6} L${50 + w},${gy - 2.4}" stroke="#1d1d22" stroke-width="0.85" fill="none"/><path d="M${n1(50 - ara - gw)},${gy - 2.4} l2.6,-0.6" stroke="#fff" stroke-width="0.6" opacity=".35" stroke-linecap="round"/>` : "";

  const yuz = `<path d="${yuzD}" fill="${ten}"/><g clip-path="url(#${id}y)">${golge}</g>`;
  const beden = (kg > 0.45 ? `<path d="M${n1(50 - jaw * 0.62)},${n1(cene - 1.6)} Q50,${n1(cene + 3.2 + kg * 1.5)} ${n1(50 + jaw * 0.62)},${n1(cene - 1.6)}" stroke="${tenK}" stroke-width="0.8" opacity="${n1(0.25 + kg * 0.2)}" fill="none" stroke-linecap="round"/>` : "") +
    (kg < -0.2 ? `<path d="M${n1(50 - w + 2.4)},${n1(by + 1)} q1.6,4 3.4,6.5 M${n1(50 + w - 2.4)},${n1(by + 1)} q-1.6,4 -3.4,6.5" stroke="${tenK}" stroke-width="1.6" opacity=".22" fill="none" stroke-linecap="round"/>` : "") +
    (o.yorgun && !cocuk ? `<path d="M${n1(50 - ara - gw)},${n1(gy + 2.3)} q${n1(gw)},1.9 ${n1(gw * 2)},0 M${n1(50 + ara - gw)},${n1(gy + 2.3)} q${n1(gw)},1.9 ${n1(gw * 2)},0" stroke="#4a2a3a" stroke-width="1.1" opacity=".34" fill="none" stroke-linecap="round"/>` : "");
  const dikey = o.dikey;
  const kirpS = dikey ? `<rect x="0" y="0" width="100" height="100"/>` : `<circle cx="50" cy="50" r="50"/>`;
  const defs = `<defs><clipPath id="${id}"> ${kirpS}</clipPath><clipPath id="${id}y"><path d="${yuzD}"/></clipPath>
    <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${bebek ? 1.6 : 1.3}"/></filter>
    <radialGradient id="${id}st" cx="40%" cy="32%" r="78%"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <linearGradient id="${id}kg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
    <linearGradient id="${id}bg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tenG}" stop-opacity=".55"/><stop offset=".45" stop-color="${tenK}" stop-opacity=".2"/><stop offset="1" stop-color="${tenK}" stop-opacity=".1"/></linearGradient>
    <linearGradient id="${id}gk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tenK}" stop-opacity=".45"/><stop offset="1" stop-color="${tenK}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}sg" x1="0.3" x2="0.7" y1="0" y2="1"><stop offset="0" stop-color="${sacA}"/><stop offset=".5" stop-color="${sac}"/><stop offset="1" stop-color="${sacK}"/></linearGradient>
    <linearGradient id="${id}og" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <radialGradient id="${id}ir" cx="50%" cy="50%" r="50%"><stop offset=".35" stop-color="${renkKat(gr, "#ffffff", 0.18)}" stop-opacity=".6"/><stop offset="1" stop-color="${grK}" stop-opacity=".9"/></radialGradient></defs>`;
  const vb = dikey ? "18 13 64 80" : o.bg === false ? "0 0 100 100" : "12 14 76 76";
  return `<svg viewBox="${vb}" class="av ${o.olu ? "gri" : ""}" aria-hidden="true"${dikey ? ' preserveAspectRatio="xMidYMid slice"' : ""}>${defs}<g clip-path="${o.kirp === false ? "" : `url(#${id})`}">${bg}${arka}${govde}${boyun}${kulak}${yuz}${beden}${kirisik}${on}${kas}${gozler}${burun}${agizKose}${agiz}${sakal}${gozluk}</g></svg>`;
}

/* oyuncunun mesleğine göre kıyafet */
function kiyafetTuru() {
  if (!S || S.yas < 18) return null;
  const m = S.siyaset ? S.siyaset.m : 0;
  if (m >= 1) return "takim";
  const id = S.is && S.is.id;
  if (["doktor", "dishekimi", "eczaci", "hemsire", "anestezi"].includes(id)) return "onluk";
  if (["polis", "guvenlik", "astsubay", "subay"].includes(id)) return "uniforma";
  if (["avukat", "hakim", "bankaci", "muhasebe", "yonetici", "akademisyen", "mimar"].includes(id) || S.varlik.some((v) => v.tip === "isletme")) return "takim";
  return null;
}
