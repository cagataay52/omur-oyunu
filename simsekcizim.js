/* ÖMÜR: Şimşek Dağı makinesinin çizimleri: altın eşyalar, kesme taşlar, Zeus madalyonu, kanatlı küreler, Zeus ve dağ.
   Sıra: 0 taç, 1 kum saati, 2 yüzük, 3 kadeh, 4 yakut, 5 ametist, 6 topaz, 7 zümrüt, 8 safir, 9 Zeus, 10-13 küreler */

const zdSvg = (def, ic) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><defs>${def}${skD("al", [[0, "#fff6c2"], [0.28, "#ffd65a"], [0.55, "#e09a1c"], [0.78, "#ffc93f"], [1, "#a35c08"]])}${skD("ay", [[0, "#a35c08"], [0.2, "#ffd65a"], [0.42, "#fff9d8"], [0.6, "#f0ae2c"], [0.85, "#c67a10"], [1, "#7d4304"]], 'x1="0" y1="0" x2="1" y2="0"')}${skG("gl", [[0, "#1a0a30", 0.5], [1, "#1a0a30", 0]], "")}</defs><ellipse cx="60" cy="108" rx="38" ry="8" fill="url(#gl)"/>${ic}</svg>`;
const ZD_K = "#6b3602";
/* Kesme taş: köşeler verilir, yüzeyler ışığa göre boyanır; altın yuvaya oturur */
function zdTas(K, R, ic = 0.5) {
  const cx = 60, cy = 59, n = K.length, D = (p, k) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k], P = (L) => L.map((p) => n1(p[0]) + " " + n1(p[1])).join("L");
  const O = K.map((p) => D(p, 0.9)), M = O.map((p, i) => { const q = O[(i + 1) % n]; return D([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 0.84); }), T = O.map((p) => D(p, ic));
  const renk = (L, e) => { const x = L.reduce((a, p) => a + p[0], 0) / L.length - cx, y = L.reduce((a, p) => a + p[1], 0) / L.length - cy, b = kis(0.5 + (-x * 0.55 - y * 0.85) / 62 + e, 0, 1); return b < 0.5 ? renkKat(R[0], R[1], b * 2) : renkKat(R[1], R[2], (b - 0.5) * 2); };
  const yuz = (L, e = 0) => `<path d="M${P(L)}z" fill="${renk(L, e)}" stroke="${renk(L, e + 0.12)}" stroke-width=".8" stroke-linejoin="round"/>`;
  let s = "";
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, h = (i + n - 1) % n; s += yuz([O[i], O[j], M[i]], i % 2 ? 0.1 : -0.08) + yuz([O[i], M[h], T[i], M[i]], i % 2 ? -0.05 : 0.07) + yuz([M[i], T[i], T[j]], i % 2 ? 0.16 : -0.02); }
  return zdSvg(skD("ta", [[0, R[2]], [0.5, R[1]], [1, R[0]]], 'x1=".1" y1="0" x2=".8" y2="1"') + skG("is", [[0, R[2], 0.9], [1, R[1], 0]], 'cx=".5" cy=".85" r=".6"'),
    `<path d="M${P(K)}z" fill="url(#al)" stroke="${ZD_K}" stroke-width="3" stroke-linejoin="round"/><path d="M${P(K.map((p) => D(p, 0.95)))}z" fill="none" stroke="#fff3b8" stroke-width="1.500" stroke-linejoin="round" opacity=".8"/><path d="M${P(O)}z" fill="${R[0]}" stroke="${renkKat(R[0], "#000000", 0.45)}" stroke-width="2.500" stroke-linejoin="round"/>${s}<path d="M${P(T)}z" fill="url(#ta)" stroke="${R[2]}" stroke-width="1.200" stroke-linejoin="round"/><path d="M${P(O)}z" fill="url(#is)" opacity=".55"/>
    <path d="M${P([T[0], D([(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2], 0.98), D(T[1], 0.2), D(T[n - 1], 0.55)])}z" fill="#fff" opacity=".42"/><path d="M36 25l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" opacity=".95"/>`);
}
const zdCok = (n, r, b = -90, sx = 1, sy = 1) => Array.from({ length: n }, (_, i) => { const a = (b + i * 360 / n) * Math.PI / 180; return [60 + r * sx * Math.cos(a), 59 + r * sy * Math.sin(a)]; });
const zdMucevher = (x, y, r, a, b, c) => `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="url(#al)" stroke="${ZD_K}" stroke-width="1.500"/><circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/><path d="M${x - r} ${y}a${r} ${r} 0 0 0 ${r * 2} 0z" fill="${a}"/><circle cx="${n1(x - r * 0.3)}" cy="${n1(y - r * 0.35)}" r="${n1(r * 0.32)}" fill="${c}"/>`;
/* defne dalı: iki yanda kıvrılan yapraklar */
const zdDefne = (cx, cy, r, n, b, renk = "url(#al)", say = 1) => { let s = ""; for (const y of [-1, 1]) for (let i = 0; i < n; i++) { const a = (90 + y * (18 + i * (135 / n))) * Math.PI / 180, X = cx + r * Math.cos(a), Y = cy + r * Math.sin(a), d = a * 180 / Math.PI + y * 62; s += `<path transform="translate(${n1(X)} ${n1(Y)}) rotate(${n1(d)}) scale(${b})" d="M0 0C5 -8 16 -9 24 0 16 7 6 7 0 0z" fill="${renk}" stroke="${ZD_K}" stroke-width="${n1(1.6 / b)}"/>`; } return s; };

/* Zeus'un yüzü (madalyon ve büyük figür aynı yüzü kullanır); 0,0 burnun üstü, yaklaşık 100 birim geniş */
function zdYuz(oz = "") {
  const tel = (L, w, r, o = 1) => L.map((d) => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`).join("");
  return `<g class="zd-yuz${oz}">
    <path d="M-46 -26C-62 -14 -66 12 -56 28 -66 40 -58 58 -46 62 -42 40 -40 0 -30 -30z" fill="url(#zsa)" stroke="#8792b8" stroke-width="2"/><path d="M46 -26C62 -14 66 12 56 28 66 40 58 58 46 62 42 40 40 0 30 -30z" fill="url(#zsa)" stroke="#8792b8" stroke-width="2"/>
    <path d="M-33 -24C-34 -46 -18 -56 0 -56 18 -56 34 -46 33 -24L31 14C28 34 14 44 0 44 -14 44 -28 34 -31 14z" fill="url(#zte)"/>
    <path d="M-33 -6c-5-3-9 2-7 9 2 6 5 8 9 8zM33 -6c5-3 9 2 7 9-2 6-5 8-9 8z" fill="#d98f63"/>
    <path d="M-31 -8C-28 -14 -20 -16 -9 -12L-5 -4 -4 10C-14 12 -28 8 -31 -8z" fill="#b8683f" opacity=".35"/><path d="M31 -8C28 -14 20 -16 9 -12L5 -4 4 10C14 12 28 8 31 -8z" fill="#b8683f" opacity=".45"/>
    <path d="M-25 -3Q-16 -10 -7 -2 -16 4 -25 -3zM25 -3Q16 -10 7 -2 16 4 25 -3z" fill="#fff"/><g class="zd-goz"><circle cx="-15" cy="-3" r="3.900" fill="#1c8fe8"/><circle cx="15" cy="-3" r="3.900" fill="#1c8fe8"/><circle cx="-15" cy="-3" r="1.800" fill="#04183a"/><circle cx="15" cy="-3" r="1.800" fill="#04183a"/><circle cx="-16.300" cy="-4.500" r="1.200" fill="#fff"/><circle cx="13.700" cy="-4.500" r="1.200" fill="#fff"/></g>
    <path d="M-28 -4Q-16 -12 -6 -3M28 -4Q16 -12 6 -3" fill="none" stroke="#6b2f14" stroke-width="2.400" stroke-linecap="round"/>
    <path d="M-4 -9L-6 11Q-9 15 -5 17 0 20 5 17 9 15 6 11L4 -9z" fill="#eeb083"/><path d="M4 -9L6 11Q9 15 5 17L0 18.500Q3 6 1 -9z" fill="#c97b4e" opacity=".7"/><path d="M-6 16q2 2 4 1M6 16q-2 2-4 1" stroke="#8a4524" stroke-width="1.800" fill="none" stroke-linecap="round"/>
    <path d="M-34 -12C-28 -22 -14 -22 -5 -12 -14 -13 -24 -13 -34 -8zM34 -12C28 -22 14 -22 5 -12 14 -13 24 -13 34 -8z" fill="#f7f9ff" stroke="#8792b8" stroke-width="1.600" stroke-linejoin="round"/>
    <path d="M-14 -34Q0 -30 14 -34M-12 -27Q0 -23 12 -27" stroke="#c07a50" stroke-width="1.800" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M-35 4C-42 34 -40 62 -26 82 -20 78 -18 78 -15 90 -8 86 -4 90 0 102 4 90 8 86 15 90 18 78 20 78 26 82 40 62 42 34 35 4 31 16 24 22 12 20 4 19 -4 19 -12 20 -24 22 -31 16 -35 4z" fill="url(#zsk)" stroke="#8792b8" stroke-width="2.200" stroke-linejoin="round"/>
    ${tel(["M-30 24C-32 44 -30 58 -24 70", "M-21 32C-23 50 -20 64 -14 78", "M-9 42C-11 58 -8 74 -1 90", "M30 24C32 44 30 58 24 70", "M21 32C23 50 20 64 14 78", "M9 42C11 58 8 74 1 90"], 2.4, "#a4afd3", 0.9)}${tel(["M-26 28C-28 46 -25 58 -20 68", "M25 28C27 46 24 58 19 68", "M-3 46C-4 60 -2 70 1 82"], 2.6, "#fff")}
    <path d="M-10 31Q0 27 10 31 5 38 0 38 -5 38 -10 31z" fill="#7a2320"/><path d="M-8 31Q0 28.500 8 31L6 33.500Q0 32 -6 33.500z" fill="#fff"/>
    <path d="M0 21C-10 17 -24 20 -32 34 -22 34 -14 34 -8 31 -4 29 -2 27 0 26 2 27 4 29 8 31 14 34 22 34 32 34 24 20 10 17 0 21z" fill="#fff" stroke="#8792b8" stroke-width="1.800" stroke-linejoin="round"/>
    <path d="M-36 -18C-46 -48 -24 -70 0 -70 24 -70 46 -48 36 -18 33 -32 28 -40 18 -46 6 -38 -8 -38 -18 -46 -28 -40 -33 -32 -36 -18z" fill="url(#zsa)" stroke="#8792b8" stroke-width="2.200" stroke-linejoin="round"/>${tel(["M-34 -34C-30 -50 -20 -60 -8 -63", "M34 -34C30 -50 20 -60 8 -63", "M-22 -48C-14 -56 -6 -60 0 -62"], 2.2, "#a4afd3", 0.9)}
    <g>${[[-38, -30, -72], [-35, -42, -54], [-28, -52, -36], [-18, -59, -20], [38, -30, 72], [35, -42, 54], [28, -52, 36], [18, -59, 20]].map(([x, y, d]) => `<path transform="translate(${x} ${y}) rotate(${d})" d="M0 6C-8 -2 -7 -14 0 -21 7 -14 8 -2 0 6z" fill="url(#zal)" stroke="#7a4204" stroke-width="1.700"/><path transform="translate(${x} ${y}) rotate(${d})" d="M0 3V-15" stroke="#a86a10" stroke-width="1.200"/>`).join("")}<path d="M0 -76l9 12-9 12-9-12z" fill="#2bb6ff" stroke="#7a4204" stroke-width="2.200" stroke-linejoin="round"/><path d="M0 -76l9 12H-9z" fill="#b6eaff"/></g></g>`;
}
const ZD_YDEF = skD("zsa", [[0, "#ffffff"], [0.6, "#dfe6fa"], [1, "#a9b5da"]]) + skD("zsk", [[0, "#ffffff"], [0.55, "#eaeffc"], [1, "#aebadf"]]) + skD("zte", [[0, "#f3b98d"], [0.6, "#e6a071"], [1, "#c9794c"]]) + skD("zal", [[0, "#fff3b0"], [0.45, "#ffc938"], [1, "#b86c08"]]);

const zdKure = ([a, b, c]) => {
  const kanat = [0, 1, 2, 3].map((i) => `<path transform="translate(${28 + i * 1.5} ${50 + i * 9}) rotate(${-26 + i * 24})" d="M8 0C-2 -9 -17 -10 -27 -3 -18 -1 -17 5 -6 7 1 8 6 6 8 0z" fill="url(#al)" stroke="${ZD_K}" stroke-width="2" stroke-linejoin="round"/>`).join("");
  return zdSvg(skG("ku", [[0, "#ffffff"], [0.22, c], [0.62, b], [1, a]], 'cx=".38" cy=".3" r=".8"') + skG("ha", [[0.6, c, 0.75], [1, c, 0]], ""), `<circle cx="60" cy="60" r="58" fill="url(#ha)"/><g>${kanat}</g><g transform="translate(120 0) scale(-1 1)">${kanat}</g>
    <circle cx="60" cy="60" r="38" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.500"/><circle cx="60" cy="60" r="33" fill="url(#ku)" stroke="${a}" stroke-width="2.500"/><path d="M36 76C52 88 78 84 87 62M33 64C36 80 50 92 64 91" fill="none" stroke="${c}" stroke-width="2.500" opacity=".75" stroke-linecap="round"/><path d="M42 34C50 28 62 27 70 30" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85" fill="none"/>`);
};

const ZD_SVG = [
  /* taç */
  () => zdSvg(skD("ka", [[0, "#ff5a6e"], [1, "#8e0c25"]]), `<path d="M22 74C24 60 40 50 60 50s36 10 38 24z" fill="url(#ka)"/>
    <path d="M12 38L32 58 45 24 60 52 75 24 88 58 108 38 98 90C84 98 36 98 22 90z" fill="url(#ay)" stroke="${ZD_K}" stroke-width="3" stroke-linejoin="round"/><path d="M14 43L32 62 45 30M75 30l13 32 18-19" fill="none" stroke="#fff6c2" stroke-width="2" opacity=".8" stroke-linejoin="round"/>
    <path d="M23 78C37 86 83 86 97 78L95 95C82 103 38 103 25 95z" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.600" stroke-linejoin="round"/>${zdMucevher(60, 91, 6, "#a10c2a", "#ff4460", "#ffd3da")}${zdMucevher(40, 89, 4.2, "#0c5aa8", "#3fb4ff", "#e0f5ff")}${zdMucevher(80, 89, 4.2, "#0c5aa8", "#3fb4ff", "#e0f5ff")}
    ${[[12, 36, 6], [45, 21, 7], [75, 21, 7], [108, 36, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.200"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff"/>`).join("")}<path d="M60 46l8 11-8 13-8-13z" fill="#ff4460" stroke="${ZD_K}" stroke-width="2.200" stroke-linejoin="round"/><path d="M60 46l8 11H52z" fill="#ffb3bf"/>`),
  /* kum saati */
  () => zdSvg(skG("ca", [[0, "#ffffff", 0.85], [0.6, "#a8dcff", 0.5], [1, "#5fa8e0", 0.65]]) + skD("ku", [[0, "#ffe27a"], [1, "#f08a1c"]]), `<rect x="25" y="16" width="7" height="88" rx="3.500" fill="url(#ay)" stroke="${ZD_K}" stroke-width="2"/><rect x="88" y="16" width="7" height="88" rx="3.500" fill="url(#ay)" stroke="${ZD_K}" stroke-width="2"/>
    <path d="M36 22h48c0 20-6 28-18 37 12 9 18 17 18 39H36c0-22 6-30 18-39C42 50 36 42 36 22z" fill="url(#ca)" stroke="#3d6c9c" stroke-width="2.600"/><path d="M42 37h36c-3 10-9 15-18 22-9-7-15-12-18-22z" fill="url(#ku)"/><path d="M60 58v24" stroke="#ffb531" stroke-width="3"/><path d="M39 96c2-10 12-17 21-17s19 7 21 17z" fill="url(#ku)"/><path d="M43 27c0 10 3 17 8 22M43 90c0-8 3-14 8-19" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M18 10h84v13c0 3-2 4-4 4H22c-2 0-4-1-4-4zM18 110h84V97c0-3-2-4-4-4H22c-2 0-4 1-4 4z" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.600" stroke-linejoin="round"/><path d="M23 15h74M23 98h74" stroke="#fff8d0" stroke-width="2" opacity=".85"/>${zdMucevher(60, 18.5, 4, "#5a1aa8", "#a55cff", "#eedcff")}${zdMucevher(60, 102, 4, "#5a1aa8", "#a55cff", "#eedcff")}`),
  /* yüzük */
  () => zdSvg(skD("tm", [[0, "#d9fff0"], [0.5, "#2fd08a"], [1, "#046a45"]]), `<path fill-rule="evenodd" d="M60 34a37 37 0 1 1 0 74 37 37 0 0 1 0-74zm0 13a24.500 24.500 0 1 0 0 49 24.500 24.500 0 0 0 0-49z" fill="url(#ay)" stroke="${ZD_K}" stroke-width="3"/><path d="M29 66a32 32 0 0 1 14-23M90 78a32 32 0 0 1-17 22" stroke="#fff8d0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/><path d="M37 82a25 25 0 0 0 13 13" stroke="${ZD_K}" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M34 34c2 10 12 16 26 16s24-6 26-16z" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.600" stroke-linejoin="round"/><path d="M44 8h32l13 15-29 24L31 23z" fill="url(#tm)" stroke="#03452d" stroke-width="2.800" stroke-linejoin="round"/><path d="M31 23h58M44 8l5 15 11 24 11-24 5-15M49 23l11-15 11 15" fill="none" stroke="#e6fff5" stroke-width="1.500" opacity=".85"/><path d="M44 8h16L49 23H31z" fill="#fff" opacity=".45"/>`),
  /* kadeh */
  () => zdSvg(skD("sa", [[0, "#d02a5a"], [1, "#6a0a2c"]]), `<path d="M35 34C16 30 12 56 40 62M85 34c19-4 23 22-5 28" fill="none" stroke="${ZD_K}" stroke-width="10" stroke-linecap="round"/><path d="M35 34C16 30 12 56 40 62M85 34c19-4 23 22-5 28" fill="none" stroke="#ffc93f" stroke-width="5.500" stroke-linecap="round"/>
    <path d="M30 22h60c2 32-8 50-24 54v12c12 2 20 7 21 16H33c1-9 9-14 21-16V76C38 72 28 54 30 22z" fill="url(#ay)" stroke="${ZD_K}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="60" cy="22" rx="30" ry="8" fill="url(#al)" stroke="${ZD_K}" stroke-width="2.600"/><ellipse cx="60" cy="23" rx="24" ry="5" fill="url(#sa)"/><path d="M42 23q8-4 18-2" stroke="#ff9cb8" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M34 45c14 7 38 7 52 0" stroke="${ZD_K}" stroke-width="1.800" fill="none" opacity=".55"/><path d="M38 34c1 18 6 28 13 34" stroke="#fff9d8" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>${zdMucevher(60, 51, 6.5, "#0c5aa8", "#3fb4ff", "#e0f5ff")}<ellipse cx="60" cy="80" rx="9" ry="4" fill="url(#al)" stroke="${ZD_K}" stroke-width="2"/>`),
  () => zdTas(zdCok(5, 49), ["#7d0218", "#f01f3e", "#ffc2c4"]),
  () => zdTas([[60, 9], [68, 14], [107, 84], [102, 97], [18, 97], [13, 84], [52, 14]], ["#3a0a86", "#9a3df2", "#eed0ff"], 0.46),
  () => zdTas(zdCok(6, 49), ["#9a4a00", "#ffb412", "#fff7b0"]),
  () => zdTas([[36, 11], [84, 11], [101, 30], [101, 88], [84, 107], [36, 107], [19, 88], [19, 30]], ["#00502c", "#18c06a", "#c9ffdc"], 0.56),
  () => zdTas([[60, 7], [84, 28], [105, 59], [84, 90], [60, 111], [36, 90], [15, 59], [36, 28]], ["#062c86", "#1f8dff", "#cdeeff"], 0.48),
  /* Zeus madalyonu */
  () => zdSvg(ZD_YDEF + skG("zg", [[0, "#8fe0ff"], [0.5, "#2a6fe0"], [1, "#1a1a78"]], ""), `<circle cx="60" cy="58" r="51" fill="url(#al)" stroke="${ZD_K}" stroke-width="3"/><circle cx="60" cy="58" r="43" fill="url(#zg)" stroke="${ZD_K}" stroke-width="2"/><path d="M30 26l10 16-7 1 11 17M92 24L80 40l8 2-12 17" fill="none" stroke="#fffbd0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="translate(60 54) scale(.6)">${zdYuz()}</g>${zdDefne(60, 58, 47, 7, 0.62)}<path d="M20 97h80l-7 9 7 9H20l7-9z" fill="#c4123a" stroke="#5c0418" stroke-width="2.500" stroke-linejoin="round"/><path d="M27 101h66" stroke="#ff8ea2" stroke-width="1.600"/><path d="M60 98l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffe27a"/>`),
  ...[["#04603a", "#1fc777", "#a8ffd0"], ["#0a3a9a", "#2b95ff", "#bfeaff"], ["#4a0f9c", "#a246f5", "#ecc9ff"], ["#8a0418", "#ff3a48", "#ffd0b8"]].map((r) => () => zdKure(r)),
];
const ZD_AD = ["taç", "kum saati", "yüzük", "kadeh", "yakut", "ametist", "topaz", "zümrüt", "safir", "Zeus", "çarpan küresi"];

/* Makaraların arkasında duran Zeus: kolu ve gözleri CSS ile oynar */
function zdZeus() {
  const D = 'stroke="#8a4524" stroke-width="2.600" stroke-linejoin="round"';
  return `<svg class="zd-zeus" viewBox="0 -30 300 260" aria-hidden="true"><defs>${ZD_YDEF}${skD("zde", [[0, "#f3b98d"], [0.55, "#e09a6b"], [1, "#b86a40"]], 'x1="0" y1="0" x2="1" y2="1"')}${skD("zto", [[0, "#ffffff"], [0.6, "#dfe4f6"], [1, "#a7b1d6"]])}${skD("zpe", [[0, "#8a3df0"], [1, "#3b1090"]])}${skG("zha", [[0, "#fffbd8", 0.95], [0.35, "#ffe08a", 0.55], [1, "#ffd23d", 0]], "")}${skD("zsi", [[0, "#ffffff"], [0.5, "#bfeeff"], [1, "#ffe14a"]])}</defs>
    <ellipse class="zd-hale" cx="150" cy="92" rx="122" ry="96" fill="url(#zha)"/>
    <path d="M84 118C52 128 34 170 26 236h70zM216 118c32 10 50 52 58 118h-70z" fill="url(#zpe)" stroke="#2a0a68" stroke-width="2.500"/>
    <path d="M206 134C236 128 258 146 262 176c3 22-2 42-10 56h-34c2-30-2-60-12-98z" fill="url(#zde)" ${D}/><path d="M218 206h38l-3 24h-36z" fill="url(#zal)" stroke="#7a4204" stroke-width="2.400"/><path d="M222 214h30M221 222h30" stroke="#a86a10" stroke-width="2"/>
    <path d="M96 128C118 114 182 114 204 128 224 150 222 200 214 236H86C78 200 76 150 96 128z" fill="url(#zde)" ${D}/><path d="M112 176q20 14 37 2M188 176q-20 14-37 2M150 150v60" stroke="#a85c34" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M214 122C232 128 236 148 226 160 190 176 140 206 108 236H84c4-30 60-84 130-114z" fill="url(#zto)" stroke="#7d88b2" stroke-width="2.400" stroke-linejoin="round"/><path d="M208 138C170 156 126 192 98 234M222 154c-36 16-76 44-104 80" stroke="#9aa5cd" stroke-width="2.400" fill="none"/><path d="M214 122C146 150 92 200 84 234" stroke="#ffcf4a" stroke-width="5" fill="none"/>
    <circle cx="219" cy="136" r="13" fill="url(#zal)" stroke="#7a4204" stroke-width="2.400"/><path d="M221 127l-7 10h5l-2 9 8-12h-5z" fill="#fff"/>
    <g class="zd-kol"><path d="M98 126C78 118 66 122 58 108 50 92 46 76 44 62L68 52C74 70 82 86 96 98 108 108 112 128 104 146z" fill="url(#zde)" ${D}/><path d="M42 76l30-12 5 14-30 14z" fill="url(#zal)" stroke="#7a4204" stroke-width="2.400" stroke-linejoin="round"/><path d="M46 81l27-11" stroke="#a86a10" stroke-width="2"/>
      <g class="zd-cak"><path d="M66 -22L30 34H50L28 88 78 24H57L84 -22z" fill="url(#zsi)" stroke="#e08a00" stroke-width="3.500" stroke-linejoin="round"/><path d="M68 -16L42 28H56" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>
      <path d="M40 34C36 26 44 20 52 22L68 26C76 30 76 44 72 54 64 62 48 64 42 58 36 52 36 42 40 34z" fill="url(#zde)" ${D}/><path d="M42 34q12-4 28 2M41 43q12-3 31 2M43 52q12-3 27 1" stroke="#8a4524" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(150 84)">${zdYuz()}</g></svg>`;
}

/* Dağ, tapınak ve gökyüzü */
function zdDag(gece) {
  const P = gece ? { u: "#120a3e", o: "#3b1b86", a: "#8a3fc0", b1: "#5a3aa8", b2: "#2c1766", d1: "#2b1a66", d2: "#1b0f4a", m1: "#b7a7ee", m2: "#6a55b8", is: "#c79bff" } : { u: "#2f6fd8", o: "#8cc4ff", a: "#ffe3a6", b1: "#ffffff", b2: "#cfe0ff", d1: "#8fa8dc", d2: "#6f86c4", m1: "#fffaf0", m2: "#d8c39a", is: "#fff2b8" };
  const bul = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-92 20c-30 0-32-30-6-34 0-26 38-34 52-14 10-26 58-28 66 0 16-14 48-6 46 16 26-2 32 32 4 32z" fill="${P.b1}"/><path d="M-92 20c-14 0-22-8-21-18 12 8 34 8 46 2 18 10 44 8 58-2 16 10 42 10 58 0 10 6 24 4 32-2 4 10-4 20-15 20z" fill="${P.b2}" opacity=".85"/></g>`;
  const tap = (x, y, s) => { let k = ""; for (let i = 0; i < 6; i++) k += `<rect x="${-58 + i * 21}" y="-46" width="11" height="60" fill="url(#zm)"/><path d="M${-55 + i * 21} -44v56M${-51 + i * 21} -44v56" stroke="${P.m2}" stroke-width="1.400" opacity=".8"/><rect x="${-60 + i * 21}" y="-50" width="15" height="5" fill="${P.m1}"/><rect x="${-60 + i * 21}" y="12" width="15" height="5" fill="${P.m1}"/>`; return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-54" y="-46" width="108" height="60" fill="${gece ? "#2a1766" : "#a98f62"}"/>${k}<path d="M-72 -50h144v-9H-72z" fill="url(#zm)"/><path d="M-76 -59L0 -92 76 -59z" fill="url(#zm)" stroke="${P.m2}" stroke-width="2"/><path d="M-54 -63L0 -86 54 -63z" fill="${gece ? "#5b3fb0" : "#e7d3a6"}"/><path d="M4 -82l-10 12h7l-4 8 12-13h-7z" fill="#ffd23d"/><path d="M-70 17h140v7H-70zM-78 24h156v8H-78z" fill="${P.m1}"/><path d="M-70 24h140M-78 32h156" stroke="${P.m2}" stroke-width="2"/></g>`; };
  const yil = gece ? Array.from({ length: 50 }, (_, i) => { const r = tohum("zy" + i); return `<circle cx="${Math.round(r() * 400)}" cy="${Math.round(r() * 380)}" r="${n1(0.6 + r() * 1.5)}" fill="#fff" opacity="${n1(0.4 + r() * 0.6)}"/>`; }).join("") : "";
  let isin = ""; if (!gece) for (let i = 0; i < 14; i++) { const a = (i * 25.7 - 90) * Math.PI / 180, b = a + 0.16; isin += `<path d="M200 190L${n1(200 + 700 * Math.cos(a))} ${n1(190 + 700 * Math.sin(a))} ${n1(200 + 700 * Math.cos(b))} ${n1(190 + 700 * Math.sin(b))}z" fill="#fff" opacity=".13"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 860" preserveAspectRatio="xMidYMax slice"><defs>${skD("zk", [[0, P.u], [0.4, P.o], [0.78, P.a], [1, P.a]])}${skD("zm", [[0, P.m1], [1, P.m2]])}${skD("z1", [[0, P.d1], [1, P.d2]])}${skG("zi", [[0, P.is, 0.95], [1, P.is, 0]], "")}</defs>
    <rect width="400" height="860" fill="url(#zk)"/>${yil}${isin}<circle cx="200" cy="210" r="270" fill="url(#zi)"/>
    <path d="M-20 560L60 380 96 430 150 330 206 420 262 350 312 440 352 396 430 560v320H-20z" fill="url(#z1)"/><path d="M60 380l14 20-10 8-12-6-10 18zM150 330l20 32-14 4-10-10-14 22zM262 350l18 32-16 0-10-12-12 14zM352 396l14 24-14-4-14 8z" fill="${gece ? "#8d79d8" : "#fff"}" opacity=".9"/>
    ${bul(70, 470, 0.8, 0.9)}${bul(330, 486, 0.9, 0.9)}${tap(66, 560, 0.72)}${tap(338, 566, 0.72)}${bul(200, 590, 1.35, 0.95)}${bul(20, 640, 1.1, 1)}${bul(384, 650, 1.1, 1)}
    ${bul(60, 100, 0.55, gece ? 0.6 : 0.95)}${bul(346, 66, 0.62, gece ? 0.6 : 0.95)}${bul(376, 216, 0.5, 0.7)}${bul(18, 246, 0.5, 0.7)}
    ${bul(120, 730, 1.5, 1)}${bul(320, 750, 1.6, 1)}${bul(30, 800, 1.7, 1)}${bul(210, 830, 2, 1)}${bul(390, 840, 1.7, 1)}<rect y="838" width="400" height="30" fill="${P.b2}"/></svg>`.replace(/(id="|url\(#)(\w+)/g, `$1$2${gece ? "n" : "d"}`);
}
