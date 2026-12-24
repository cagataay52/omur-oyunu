/* ÖMÜR: kendi kumarhanenin ekranları: kuruluş, salon planı, ekip, kurallar, yorumlar, defter. Gala gecesi khgece.js'te. */

const KH_IK = {
  ozet: '<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9.500v.1M15 9.500v.1"/>', esya: '<path d="M12 3l8.500 4.700v8.600L12 21l-8.500-4.700V7.700zM3.500 7.700L12 12.500l8.500-4.800M12 12.500V21"/>', ekip: '<circle cx="9" cy="8.500" r="3.500"/><path d="M3 20q0-6 6-6t6 6M16 5.500a3.300 3.300 0 0 1 0 6M17.500 14.200Q21 15 21 20"/>', kural: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>', defter: '<path d="M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3"/>',
  yildiz: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="currentColor"/>', kisi: '<circle cx="12" cy="8" r="4"/><path d="M4.500 21q0-7.500 7.500-7.500t7.500 7.500"/>', para: '<circle cx="12" cy="12" r="9"/><path d="M10 7v10q5 0 5.500-5M7.500 11.500l6-2.500M7.500 14.500l6-2.500"/>', buyut: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M7.500 10.500h6M10.500 7.500v6"/>', don: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300"/><path d="M18 2.500v5h-5"/>', ay: '<path d="M19 14.500A8 8 0 1 1 10.500 4a6.500 6.500 0 0 0 8.500 10.500z" fill="currentColor"/>',
};
const khIk = (a) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KH_IK[a]}</svg>`;
const khRenkM = (n) => (n >= 68 ? "#4fd88a" : n >= 50 ? "#ffd23d" : n >= 35 ? "#ff9d4a" : "#ff6b5e");
const khYuz = (n) => { const a = n >= 68 ? "M8 14q4 4.500 8 0" : n >= 50 ? "M8 15q4 1.800 8 0" : n >= 35 ? "M8.500 15.500h7" : "M8 16.500q4-4 8 0"; return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="${khRenkM(n)}"/><g stroke="#1a0a20" stroke-width="2" stroke-linecap="round" fill="none"><path d="${a}"/><path d="M8.500 9.200v.1M15.500 9.200v.1" stroke-width="2.800"/></g></svg>`; };
const khTL = (n) => kisaTL(n * S.fiyat).replaceAll(" ", "\u00a0"); // sayı ile birimi satır sonunda ayrılmasın
const khCubuk = (n) => `<i class="kh-cb"><i style="width:${Math.round(n)}%;background:${khRenkM(n)}"></i></i>`;
const khResimS = (t) => kzVeri(kiSvg(t));
/* geceyi yarıda bırakan için: o ana kadarki kasa sayılır */
function khYarim(v) { const g = v && v.acik; if (!g) return; v.acik = null; khGeceOde(v, g); kaydet(); }

/* salonun durağan resmi: kuruluş sayfası ve Altın Martı'daki kart */
const KH_ORNEK = [["seker", 0, 2, 1], ["simsek", 0, 3, 1], ["yedi", 1, 0, 0], ["ucurtma", 2, 0, 0], ["bar", 4, 0, 0], ["rulet", 3, 3, 0], ["palmiye", 7, 6, 0], ["palmiye", 0, 0, 0]].map(([t, x, y, d]) => ({ t, x, y, d }));
function khOnizle(boy, tema, ad, renk, L) {
  const B = KH_BOY[boy], z = kiSalonSvg(B.W, B.H, tema, ad || " ", renk), y = [["stroke-width=\"5\" opacity=\".4\"", renk], ["stroke-width=\"2\"", renk], ["", "none"]].map(([k, r]) => `<text stroke="${r}" ${k} fill="${r === "none" ? "#fff8ee" : renk}" stroke-linejoin="round">${esc(ad)}</text>`).join("");
  const es2 = L.slice().sort((a, b) => a.x + a.y - b.x - b.y).map((q) => { const b = kiBoy(q.t); return `<image href="${kzVeri(kiSvg(q.t, 1, q.d))}" x="${KI_X(q.x, q.y) - (q.d ? b.w - b.sol : b.sol)}" y="${KI_Y(q.x, q.y) - b.ust}" width="${b.w}" height="${b.h}"/>`; }).join("");
  return z.svg.replace(/width="\d+" height="\d+"/, "").replace(/<\/svg>$/, () => `<g transform="matrix(1 .5 0 1 ${z.nx} ${z.nx * 0.5 - KI_DUVAR + z.TY})" text-anchor="middle" font-family="Limelight, Georgia, serif" font-size="${n1(z.fs)}">${y}</g>${es2}</svg>`);
}

/* ================= Kuruluş ================= */
let khTas = null;
function khKurSayfasi() {
  kzYazi(); khTas = khTas || { ad: sec(KH_ADLAR), renk: KH_RENK[0], tema: "kirmizi", ortak: 0 }; const T = khTas, ucret = fx(KH_KURULUS) * (T.ortak ? 0.5 : 1), e = khKurEngel() || (S.para < ucret ? `${tl(ucret - S.para)} eksiğin var` : null);
  const h = `<div class="kh-kur"><div class="kh-onz" id="kh-onz"></div>
    <label class="kh-ad"><span>Tabeladaki ad</span><input id="kh-adg" maxlength="14" value="${esc(T.ad)}" autocomplete="off" spellcheck="false"></label>
    <div class="kh-oner">${KH_ADLAR.map((a) => `<button data-k="ad" data-v="${esc(a)}">${esc(a)}</button>`).join("")}</div>
    <h3>Neon rengi</h3><div class="kh-renk">${KH_RENK.map((r) => `<button data-k="renk" data-v="${r}" aria-pressed="${r === T.renk}" aria-label="Neon rengi" style="--k:${r}"></button>`).join("")}</div>
    <h3>Salonun havası</h3><div class="kh-tema">${Object.entries(KH_TEMA).map(([k, t]) => `<button data-k="tema" data-v="${k}" aria-pressed="${k === T.tema}" style="--a:${t.h1};--b:${t.d1};--c:${t.bas}"><i></i><b>${t.ad}</b><small>${t.d}</small></button>`).join("")}</div>
    <h3>Sermaye</h3><div class="kh-tema iki"><button data-k="ortak" data-v="0" aria-pressed="${!T.ortak}"><b>Tek başına</b><small>${tl(fx(KH_KURULUS))}, kârın hepsi senin</small></button><button data-k="ortak" data-v="1" aria-pressed="${!!T.ortak}"><b>Ortakla</b><small>${tl(fx(KH_KURULUS / 2))}, kâr ve zarar yarı yarıya</small></button></div>
    <p class="kh-not">Türkiye'de kumarhane açmak yasak, bu yüzden salon Girne'de. Lisans, bina, altı makine, bir blackjack masası, vezne ve beş çalışan fiyata dahil.</p>
    <div class="kh-git"><button data-k="kur" ${e ? 'aria-disabled="true"' : ""}><b>${e ? esc(e) : `${esc(T.ad)} kapılarını açsın`}</b><small>${tl(ucret)}</small></button></div></div>`;
  return { b: "Kendi kumarhanen", cls: "yr yr-kz kz-kh", h, bagla: (el) => {
    const onz = () => { el.querySelector("#kh-onz").innerHTML = khOnizle(0, T.tema, T.ad, T.renk, KH_ORNEK); }; onz();
    const g = el.querySelector("#kh-adg"); g.addEventListener("input", () => { T.ad = g.value.replace(/[<>&"]/g, "").trimStart(); onz(); const b = el.querySelector('[data-k="kur"] b'); if (!e) b.textContent = T.ad.trim() ? `${T.ad.trim()} kapılarını açsın` : "Bir ad yaz"; });
    el.querySelector(".kh-kur").addEventListener("click", (o) => {
      const b = o.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k, d = b.dataset.v;
      if (k === "ad") { T.ad = d; g.value = d; g.dispatchEvent(new Event("input")); return kzSes("tik"); }
      if (k === "kur") { const ad = T.ad.trim(); if (b.getAttribute("aria-disabled") || !ad || khKurEngel() || S.para < ucret) return; para(-ucret); const v = khKur(ad, T.renk, T.tema, +T.ortak ? { cins: sec(["E", "K"]) } : null); khTas = null; st("mutluluk", 10); kayit(`Girne'de ${v.ad} adında bir kumarhane açtın.${v.ortak ? ` Ortağın ${v.ortak.ad} ${v.ortak.soyad}.` : ""} Kasanın öbür tarafına geçtin.`, "iyi"); kaydet(); ciz(true); kzSes("buyuk"); yigin.pop(); return sayfaAc(khSayfasi); }
      T[k] = k === "ortak" ? +d : d; kzSes("tik"); const y = el.querySelector(".kh-kur").scrollTop; sayfaCiz(true); const n = document.querySelector("#sheet .kh-kur"); if (n) n.scrollTop = y;
    });
  } };
}

/* ================= Salon ekranı ================= */
function khSayfasi() {
  const v = khVar(); if (!v) return khKurSayfasi(); kzYazi(); khYarim(v);
  return { b: v.ad, cls: "yr yr-kz kz-kh", bagla: (el) => khEkranKur(el, v), h: `<div class="kh-sahne" style="--r:${v.renk}">
    <div class="kh-ust" id="kh-ust"></div>
    <div class="kh-gor" id="kh-gor"><canvas id="kh-cv" role="img" aria-label="Salonun yukarıdan görünüşü"></canvas><button class="kh-yak" data-k="yak" aria-label="Yakınlaştır">${khIk("buyut")}</button><div class="kh-koy" id="kh-koy"></div><div class="kh-akis" id="kh-akis" aria-live="polite"></div></div>
    <nav class="kh-sek" id="kh-sek">${[["ozet", "Durum"], ["esya", "Eşya"], ["ekip", "Ekip"], ["kural", "Kurallar"], ["defter", "Defter"]].map(([k, a]) => `<button data-k="sek" data-v="${k}">${khIk(k)}<span>${a}</span></button>`).join("")}</nav>
    <div class="kh-ic" id="kh-ic"></div><div class="kh-alt" id="kh-alt"></div><canvas class="kz-yag" id="kh-yag" aria-hidden="true"></canvas></div>` };
}
function khEkranKur(el, v) {
  const sahne = el.querySelector(".kh-sahne"), q = (s) => sahne.querySelector(s), m = kzSaat(sahne), cv = q("#kh-cv"), kap = q("#kh-gor"); Object.assign(m, { v, q, sahne, K: [], yz: [], sek: khSekme, hz: 1 });
  if (!khFon) khFon = kzVeri(kiManzara()); kap.style.backgroundImage = `url("${khFon}")`; khM = m; khSahneKur(m, kap, cv); khDuzen(m); khEkipKoy(m); khDoldur(m);
  const yatay = matchMedia("(orientation: landscape) and (max-height: 499px)");
  m.her = (d) => { if (yatay.matches) return; /* yan ekranda salon görünmez, gece de beklesin */ const dt = Math.min(0.05, d / 1000) * m.hz; if (!m.dur) { if (m.canli) khGeceAdim(m, dt); else khSakin(m, dt); khAdim(m, dt); } khCiz(m, d); };
  sahne.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b && !b.closest(".kz-pano")) khTus(m, b.dataset.k, b.dataset.v, b); });
  sahne.addEventListener("input", (e) => { if (e.target.id === "kh-rtp") { v.ay.rtp = +e.target.value; khKuralYaz(m); } });
  sahne.addEventListener("change", (e) => { if (e.target.id === "kh-rtp") { kaydet(); khYenile(m); } });
  // tuval: sürükle, dokun
  let b = null; const yer = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", (e) => { const [X, Y] = yer(e); b = { X, Y, px: m.R.px, py: m.R.py, k: 0 }; if (m.koy) { b.koy = 1; khKoyTasi(m, X, Y); } try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", (e) => { if (!b || !m.R.z) return; const [X, Y] = yer(e); if (b.koy) return khKoyTasi(m, X, Y); if (Math.hypot(X - b.X, Y - b.Y) > 7) b.k = 1; if (b.k) { m.R.px = b.px + X - b.X; m.R.py = b.py + Y - b.Y; m.R.sinir(); } });
  const bit = (e) => { if (!b) return; const z = b; b = null; if (z.k || z.koy || e.type === "pointercancel") return; khDokun(m, z.X, z.Y); };
  cv.addEventListener("pointerup", bit); cv.addEventListener("pointercancel", bit);
  khUstYaz(m); khSekYaz(m); khAltYaz(m);
}
let khSekme = "ozet", khFon = "", khM = null;
/* bir şey değişince: hesap, sıra, üst şerit ve açık sekme */
function khYenile(m, sekme = true) { khDuzen(m); m.v.deger = Math.max(m.v.deger, 0); khUstYaz(m); if (sekme) khSekYaz(m, true); khAltYaz(m); kaydet(); }
function khUstYaz(m) {
  const v = m.v, H = m.H, kar = (H.gece * (1 - KH_DEVLET) - H.geceGider) * (v.ortak ? 0.5 : 1);
  m.q("#kh-ust").innerHTML = `<div class="kh-ch m">${khYuz(v.mem)}<span><b>${v.mem}</b><small>Memnuniyet</small></span></div><div class="kh-ch">${khIk("yildiz")}<span><b>${v.itibar}</b><small>İtibar</small></span></div><div class="kh-ch">${khIk("kisi")}<span><b>${NF.format(Math.round(H.N))}</b><small>Müşteri</small></span></div><div class="kh-ch"><span><b class="${kar >= 0 ? "iyi" : "kt"}">${kar >= 0 ? "+" : "−"}${khTL(Math.abs(kar))}</b><small>Gecelik net</small></span></div>`;
}
function khAltYaz(m) {
  const v = m.v, g = khGece(v), n = 4 - g.n, G = KH_GECE[Math.min(3, g.n)], e = n <= 0 ? "Bu yılın dört gecesi de geçti" : S.hapis ? "Sen içerideyken gala olmaz" : !m.kol.some((k) => k.tur === "makine" || k.tur === "masa") ? "Oynanacak bir şey yok" : null;
  m.q("#kh-alt").innerHTML = `<button class="kh-ac" data-k="gece" ${e ? 'aria-disabled="true"' : ""}>${khIk("ay")}<span><b>${e || `${G[0]}: kapıları aç`}</b><small>${e ? "Yaş alınca yeniden açılır" : `Bu yıl ${n} gecen var, canlı yönet`}</small></span></button>`; if (e && n > 0) m.q("#kh-alt small").textContent = "";
}

/* ---------- Sekmeler ---------- */
function khSekYaz(m, koru) {
  const ic = m.q("#kh-ic"), y = ic.scrollTop; m.q("#kh-sek").querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === m.sek)); khSekme = m.sek;
  ic.innerHTML = { ozet: khOzet, esya: khEsyaSek, ekip: khEkipSek, kural: khKuralSek, defter: khDefter }[m.sek](m); ic.scrollTop = koru ? y : 0; if (m.sek === "kural") khKuralYaz(m);
}
const khYorumH = (y) => `<div class="kh-yo"><span class="kh-av">${avatar(y.gor, y.yas, y.cins, { mutluluk: y.p * 20 })}</span><div><b>${esc(y.ad)} ${esc(y.s)}.</b><span class="kh-yl" aria-label="${y.p} yıldız">${"★".repeat(y.p)}<i>${"★".repeat(5 - y.p)}</i></span><p>${esc(y.m)}</p></div></div>`;
function khOzet(m) {
  const v = m.v, H = m.H, og = khOgut(v, H), yon = Math.round(H.hedef) - v.mem;
  return `<section class="kh-mem"><div class="kh-bg">${khYuz(v.mem)}<div><b>Müşteri memnuniyeti ${v.mem}</b><em>${khDurum(v.mem)}</em><small>${Math.abs(yon) < 3 ? "Bu düzende yerinde sayar" : yon > 0 ? `Bu düzen sürerse ${Math.round(H.hedef)} olur` : `Bu düzen sürerse ${Math.round(H.hedef)} seviyesine düşer`}</small></div></div>${Object.entries(KH_KALEM).map(([k, [ad]]) => `<div class="kh-kl"><span>${ad}</span>${khCubuk(H.F[k])}<b>${Math.round(H.F[k])}</b></div>`).join("")}</section>
    ${og.length ? `<h3>Önce bunlara bak</h3><div class="kh-og">${og.map(([, t, s]) => `<button data-k="${s === "bakim" ? "bakim" : "sek"}" data-v="${s === "bakim" ? "" : s}">${esc(t)}<i aria-hidden="true">›</i></button>`).join("")}</div>` : `<p class="kh-not">Salon tıkır tıkır. Şikâyet kutusu boş.</p>`}
    <h3>Müşteriler ne diyor?</h3>${v.yorum.length ? v.yorum.slice(0, 8).map(khYorumH).join("") : '<p class="kh-not">Henüz yorum yok. Bir gala gecesi aç ya da yılın dolmasını bekle.</p>'}`;
}
function khEsyaSek(m) {
  const v = m.v, y = KH_BOY[v.boy + 1], bk = khBakimUcret(v);
  let h = `<div class="kh-iki"><button class="kh-kart" data-k="bakim" ${bk ? "" : 'aria-disabled="true"'}><b>Bakım yaptır</b><small>${bk ? `${khTL(bk)}, hepsi yenilenir` : "Her şey pırıl pırıl"}</small></button><button class="kh-kart buy" data-k="buyut" ${y && S.para >= fx(y.fiyat) ? "" : 'aria-disabled="true"'}><b>${y ? "Salonu büyüt" : "En büyük salon"}</b><small>${y ? `${y.ad}, ${khTL(y.fiyat)}` : "Daha ötesi yok"}</small></button></div><p class="kh-not">Salondaki bir eşyaya dokun: yükselt, taşı, sat.</p>`;
  for (const t in KH_TUR) h += `<h3>${KH_TUR[t]}</h3><div class="kh-duk">${Object.entries(KH_ESYA).filter(([, e]) => e.tur === t).map(([k, e]) => { const n = khSay(v, k), az = S.para < fx(e.fiyat); return `<button data-k="al" data-v="${k}" ${az ? 'aria-disabled="true"' : ""}><span class="kh-rs"><img src="${khResimS(k)}" alt=""></span><b>${e.ad}</b><small>${e.d}</small><span class="kh-fy">${khTL(e.fiyat)}${n ? `<i>${n} tane var</i>` : ""}</span></button>`; }).join("")}</div>`;
  return h;
}
const khBakimUcret = (v) => { const n = v.esya.reduce((a, e) => a + (e.dur < 96 ? KH_ESYA[e.t].fiyat * 0.09 * ((100 - e.dur) / 60) : 0), 0); return n < 4000 ? 0 : n; };
function khEkipSek(m) {
  const v = m.v, G = m.H.G, X = khBoy(v).ekipX;
  return `<p class="kh-not">${v.boy ? `Bu boyda her isim bir ekibi yönetir, maaşa ekibi de girer.` : "Her isim kendi vardiyasını yönetir."} Aylık maaş yükü ${tl(fx(v.ekip.reduce((a, p) => a + p.maas, 0) * X))}.</p>` + Object.entries(KH_ROL).map(([r, R]) => { const L = v.ekip.map((p, i) => [p, i]).filter(([p]) => p.rol === r), n = G[r]; return `<section class="kh-rol"><header><div><b>${R.ad}</b><small>${R.d}</small></div><span class="${L.length < n ? "kt" : ""}">${n ? `${L.length} / ${n}` : L.length ? "Görevde" : "İsteğe bağlı"}</span><button data-k="aday" data-v="${r}" aria-label="${R.ad} al">${KZ_IK.arti}</button></header>${L.map(([p, i]) => `<button class="kh-ki" data-k="kisi" data-v="${i}"><span class="kh-av">${avatar(p.gor, p.yas, p.cins, { mutluluk: p.moral })}</span><span><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>${KH_HUY[p.huy][0]}</small></span><span class="kh-yt"><small>Ustalık ${p.yet}</small>${khCubuk(p.yet)}<small>Moral ${p.moral}</small>${khCubuk(p.moral)}</span></button>`).join("")}</section>`; }).join("");
}
const khSecim = (ad, k, L, i) => `<h3>${ad}</h3><div class="kh-sc" role="radiogroup" aria-label="${ad}">${L.map((x, j) => `<button data-k="ay" data-v="${k}:${j}" role="radio" aria-checked="${i === j}">${x[0]}</button>`).join("")}</div><p class="kh-acik">${L[i][L[i].length - 1]}${k === "ikram" && L[i][1] ? `. Kişi başı ${tl(fx(L[i][1]))}` : ""}</p>`;
function khKuralSek(m) {
  const v = m.v, A = v.ay, rk = khReklam(v);
  return `<h3>Makine ödeme oranı</h3><div class="kh-rt"><b id="kh-rtn"></b><span id="kh-rta"></span></div><input type="range" id="kh-rtp" min="84" max="97" step="1" value="${A.rtp}" aria-label="Makine ödeme oranı"><div class="kh-uc"><span>Cimri, kasa dolar</span><span>Cömert, salon dolar</span></div>
    ${khSecim("Bahis sınırı", "limit", KH_LIMIT, A.limit)}${khSecim("İkram", "ikram", KH_IKRAM, A.ikram)}${khSecim("Sorumlu oyun", "sorumlu", KH_SORUMLU, A.sorumlu)}
    <h3>Görünüş</h3><div class="kh-iki"><button class="kh-kart" data-k="reklam" ${v.reklam === S.yas || S.para < fx(rk) ? 'aria-disabled="true"' : ""}><b>Reklam ver</b><small>${v.reklam === S.yas ? "Bu yıl afişlerin asılı" : `${khTL(rk)}, bu yıl daha çok müşteri`}</small></button><button class="kh-kart" data-k="tema"><b>Dekoru değiştir</b><small>${KH_TEMA[v.tema].ad}, yenisi ${khTL(khDekor(v))}</small></button></div>`;
}
const khReklam = (v) => 700e3 * [1, 2, 3.6, 6][v.boy], khDekor = (v) => 900e3 * [1, 1.8, 3, 5][v.boy];
function khKuralYaz(m) { const r = m.v.ay.rtp, b = m.q("#kh-rtn"); if (!b) return; b.textContent = `%${r}`; m.q("#kh-rta").textContent = r < 87 ? "Yasal sınır 87. Denetim gelirse ceza yazar." : r < 90 ? "Hızlı kazandırır, müşteri çabuk fark eder." : r < 94 ? "Girne ortalaması bu civarda." : "Oyuncu uzun oturur, salonu över."; }
function khDefter(m) {
  const v = m.v, H = m.H, g = H.gid, top = Object.values(g).reduce((a, b) => a + b, 0), brut = H.ciro - top, ver = Math.max(0, brut) * 0.22, L = [["Masa ve makine geliri", H.ciro, 1], ["Devlet payı", -g.devlet], ["Kira, elektrik, lisans", -g.isletme], ["Maaşlar", -g.ekip], ["İkram", -g.ikram], ["Bakım ve sanatçı", -g.bakim], ["Vergi", -ver]], G = v.gecmis, mx = Math.max(1, ...G.map((x) => Math.abs(x.kar))), tek = khTeklif(v);
  return `<h3>Bu düzenle bir yıl</h3><div class="kh-df">${L.map(([a, n, b]) => `<div class="${b ? "kd1" : ""}"><span>${a}</span><b>${n < 0 ? "−" : ""}${khTL(Math.abs(n))}</b></div>`).join("")}<div class="son"><span>${v.ortak ? "Net kâr (ortakla)" : "Net kâr"}</span><b class="${H.kar >= 0 ? "iyi" : "kt"}">${H.kar < 0 ? "−" : ""}${khTL(Math.abs(H.kar))}</b></div>${v.ortak ? `<div><span>Senin payın</span><b>${H.kar < 0 ? "−" : ""}${khTL(Math.abs(H.kar) / 2)}</b></div>` : ""}</div>
    ${G.length ? `<h3>Geçen yıllar</h3><div class="kh-gr" role="img" aria-label="Yıllık net kâr">${G.map((x) => `<div><b>${x.kar < 0 ? "−" : ""}${khTL(Math.abs(x.kar)).replace("₺", "")}</b><i class="${x.kar < 0 ? "ek" : ""}" style="height:${Math.max(4, Math.round((Math.abs(x.kar) / mx) * 84))}px"></i><small>${String(x.y).slice(2)}</small></div>`).join("")}</div><p class="kh-not">Kuruluş ${v.kurulus}. Bugüne kadar payına düşen: ${v.toplamKar < 0 ? "−" : ""}${khTL(Math.abs(v.toplamKar))}.</p>` : ""}
    <h3>Sahiplik</h3><div class="kh-iki">${v.ortak ? `<button class="kh-kart" data-k="ortak" ${S.para < fx(khOrtakF(v)) ? 'aria-disabled="true"' : ""}><b>Ortağın payını al</b><small>${esc(v.ortak.ad)} ${khTL(khOrtakF(v))} istiyor</small></button>` : ""}<button class="kh-kart" data-k="ad"><b>Adını değiştir</b><small>Yeni tabela ${khTL(150e3)}</small></button><button class="kh-kart teh" data-k="sat"><b>Kumarhaneyi sat</b><small>Bu yılki teklif ${khTL(tek)}</small></button></div>
    <p class="kh-not">Kumar bağımlılık yapar. Bu salonda kazandığın her lira, birinin kaybettiği liradır. Gerçek hayatta ücretsiz destek hatları vardır.</p>`;
}
const khTeklif = (v) => Math.round(v.deger * (0.84 + tohum("khs" + yrYil() + v.ad)() * 0.24)), khOrtakF = (v) => Math.round(v.deger * 1.16);

/* ---------- Yerleştirme ---------- */
function khKoyBasla(m, t, e) {
  const v = m.v, yeni = !e, q = yeni ? khBosYer(v, t) : e; if (!q) return khSoyle(m, "Bu eşya için boş yer yok. Bir şey sat ya da salonu büyüt."); m.koy = { e: e || { t, x: q.x, y: q.y, d: q.d, l: 1, dur: 100 }, x: q.x, y: q.y, d: q.d, yeni }; m.sahne.classList.add("koyuyor"); khKoyYaz(m); kzSes("tik");
}
function khKoyTasi(m, X, Y) { const q = m.koy, B = khBoy(m.v), [w, h] = khOlcu(q); q.t = q.e.t; const [ex, ey] = khOlcu({ t: q.e.t, d: q.d }), [a, b] = m.R.kare(X, Y), x = kis(Math.round(a - ex / 2), 0, B.W - ex), y = kis(Math.round(b - ey / 2), 0, B.H - ey); if (x === q.x && y === q.y) return; q.x = x; q.y = y; khKoyYaz(m); }
function khKoyYaz(m) { const q = m.koy; q.t = q.e.t; q.engel = khYerEngel(m.v, q.e, q.x, q.y, q.d); m.q("#kh-koy").innerHTML = `<p>${q.engel ? esc(q.engel) : `Yerini seç, sonra ${q.yeni ? "koy" : "bırak"}`}</p><div><button data-k="kvaz">Vazgeç</button><button data-k="kdon" aria-label="Döndür">${khIk("don")}</button><button data-k="kkoy" class="ana" ${q.engel ? 'aria-disabled="true"' : ""}>${q.yeni ? `Koy, ${khTL(KH_ESYA[q.e.t].fiyat)}` : "Bırak"}</button></div>`; }
function khKoyBit(m) { m.koy = null; m.sahne.classList.remove("koyuyor"); m.q("#kh-koy").innerHTML = ""; }
const khSoyle = (m, t) => { const e = document.createElement("p"); e.textContent = t; const a = m.q("#kh-akis"); a.append(e); while (a.children.length > 3) a.firstChild.remove(); setTimeout(() => e.remove(), 4200); };
/* salondaki bir eşyaya dokununca */
function khDokun(m, X, Y) {
  if (!m.R.z) return; if (m.canli) return khGeceDokun(m, X, Y); const e = m.R.dokunulan(X, Y); if (!e) return; kzSes("tik");
  const v = m.v, q = KH_ESYA[e.t], ge = q.kz && (e.l || 1) < 3, f = khYukFiyat(e), sat = q.fiyat * khLv(e) * 0.45 * (0.5 + e.dur / 200);
  kzPano(m.sahne, khMakineAd(e), `<img class="kh-pr" src="${khResimS(e.t)}" alt=""><p>${q.d}.</p><div class="kh-kl"><span>Durumu</span>${khCubuk(e.dur)}<b>${e.dur}</b></div>${q.kz ? `<p>Doluyken gecede ${khTL(q.kz * khLv(e))} bırakır.${ge ? ` Yükseltilirse ${khTL(q.kz * khLv({ l: e.l + 1 }))}.` : " En üst düzeyde."}</p>` : ""}${e.t === "vip" && !m.H.vipAcik ? "<p><b>Kapalı:</b> yüksek bahis sınırı ve 55 itibar ister.</p>" : ""}`, [
    ...(ge ? [[S.para >= fx(f) ? `Yükselt, ${khTL(f)}` : "Yükseltmeye paran yetmiyor", () => { if (S.para < fx(f)) return; para(-fx(f)); e.l = (e.l || 1) + 1; e.dur = 100; kzSes("buyuk"); khSoyle(m, `${q.ad} yenilendi. Müşteri fark edecek.`); khYenile(m); }, "ana"]] : []),
    ["Taşı", () => khKoyBasla(m, e.t, e)], [`Sat, ${khTL(sat)}`, () => { v.esya = v.esya.filter((x) => x !== e); para(fx(sat)); kzSes("para"); khSoyle(m, `${q.ad} satıldı.`); khYenile(m); }], ["Kapat"]]);
}

/* ---------- Düğmeler ---------- */
function khTus(m, k, d, b) {
  const v = m.v; if (b && b.getAttribute("aria-disabled") === "true") return;
  if (k === "yak") { m.R.yak = m.R.yak > 1 ? 1 : 1.65; m.R.otur(); return kzSes("tik"); }
  if (m.canli) return khGeceTus(m, k, d, b);
  const ode = (n) => { if (S.para < fx(n)) { khSoyle(m, "Bakiyen yetmiyor"); kzSes("yok"); return false; } para(-fx(n)); return true; };
  if (k === "kvaz") return khKoyBit(m);
  if (k === "kdon") { const q = m.koy; q.d = q.d ? 0 : 1; const [w, h] = khOlcu({ t: q.e.t, d: q.d }), B = khBoy(v); q.x = Math.min(q.x, B.W - w); q.y = Math.min(q.y, B.H - h); kzSes("tik"); return khKoyYaz(m); }
  if (k === "kkoy") { const q = m.koy; if (khYerEngel(v, q.e, q.x, q.y, q.d)) return; if (q.yeni && !ode(KH_ESYA[q.e.t].fiyat)) return; Object.assign(q.e, { x: q.x, y: q.y, d: q.d }); const t = q.e.t; if (q.yeni) { v.esya.push(q.e); khSoyle(m, `${KH_ESYA[t].ad} yerinde. ${KH_ESYA[t].tur === "masa" && khSay(v, "masa") > v.ekip.filter((p) => p.rol === "krupiye").length ? "Başına krupiye lazım." : ""}`); } kzSes("kol"); khKoyBit(m); return khYenile(m); }
  if (m.koy) khKoyBit(m);
  if (k === "sek") { m.sek = d; kzSes("tik"); return khSekYaz(m); }
  if (k === "gece") return khGeceBasla(m);
  if (k === "al") { const e = KH_ESYA[d]; if (S.para < fx(e.fiyat)) return; return khKoyBasla(m, d); }
  if (k === "bakim") { const n = khBakimUcret(v); if (!n || !ode(n)) return; v.esya.forEach((e) => { e.dur = 100; }); kzSes("kol"); khSoyle(m, "Ustalar bütün gün çalıştı, her şey yeni gibi."); return khYenile(m); }
  if (k === "buyut") { const y = KH_BOY[v.boy + 1]; if (!y || S.para < fx(y.fiyat)) return; return kzPano(m.sahne, "Salonu büyüt", `<p><b>${y.ad}</b>: ${y.W}×${y.H} kare, gecede ${y.mus} müşteriye kadar.</p><p>Kira, lisans ve maaş yükü de büyür. Yılda ${khTL(y.gider + y.lisans)} sabit gider olur, şu an ${khTL(khBoy(v).gider + khBoy(v).lisans)}.</p><p class="sk-ucret">${tl(fx(y.fiyat))}</p>`, [["Vazgeç"], ["Büyüt", () => { if (!ode(y.fiyat)) return; const eH = khBoy(v).H; v.boy++; const f = khBoy(v).H - eH; for (const e of v.esya) if (!e.d && e.y > 0 && e.x === 0 && e.y >= eH - 3) e.y += f; khKapiAc(v); st("mutluluk", 6); kayit(`${v.ad} büyüdü: ${y.ad} oldu.`, "iyi"); kzSes("buyuk"); m.R.yukle(); khYenile(m); m.K.forEach((q) => { if (!q.it) { const [a, c] = khKapi(v); q.x = a + 0.5; q.y = c + 0.5; q.yol = []; q.is = "bos"; } }); }, "ana"]]); }
  if (k === "reklam") { if (v.reklam === S.yas || !ode(khReklam(v))) return; v.reklam = S.yas; khSoyle(m, "Afişler asıldı, telefonlar çalmaya başladı."); kzSes("horoz", 2); return khYenile(m); }
  if (k === "ay") { const [a, i] = d.split(":"); v.ay[a] = +i; kzSes("tik"); return khYenile(m); }
  if (k === "tema") return kzPano(m.sahne, "Dekor", `<p>Yeni dekor ${khTL(khDekor(v))}.</p>`, [...Object.entries(KH_TEMA).filter(([t]) => t !== v.tema).map(([t, T]) => [T.ad, () => { if (!ode(khDekor(v))) return; v.tema = t; v.itibar = kis(v.itibar + 1); m.R.yukle(); kzSes("buyuk"); khYenile(m); }]), ["Vazgeç"]]);
  if (k === "ad") { const p = kzPano(m.sahne, "Yeni ad", `<input id="kh-yad" class="kh-gir" maxlength="14" value="${esc(v.ad)}" autocomplete="off">`, [["Vazgeç"], ["Tabelayı değiştir", () => {}, "ana"]]); p.querySelector('[data-i="1"]').addEventListener("click", () => { const y = p.querySelector("#kh-yad").value.replace(/[<>&"]/g, "").trim(); if (!y || y === v.ad || !ode(150e3)) return; kayit(`${v.ad} artık ${y}.`, "olay"); v.ad = y; const h = m.sahne.closest(".panel").querySelector("header h2"); if (h) h.textContent = y; m.R.yukle(); khYenile(m); }); return; }
  if (k === "ortak") { const f = khOrtakF(v); if (!ode(f)) return; const o = v.ortak; v.ortak = null; v.deger *= 2; kzSes("buyuk"); kayit(`${o.ad} ${ek(o.soyad, "in")} payını aldın, ${v.ad} tamamen senin.`, "iyi"); return khYenile(m); }
  if (k === "sat") return kzPano(m.sahne, "Kumarhaneyi sat", `<p>${esc(v.ad)} için ${tl(fx(khTeklif(v)))} veriyorlar. Çalışanlar yeni sahiple devam eder.</p>`, [["Vazgeç"], ["Sat", () => { const n = fx(khTeklif(v)); S.varlik = S.varlik.filter((x) => x !== v); para(n); st("mutluluk", 3); kayit(`${ek(v.ad, "i")} ${tl(n)} karşılığında sattın. Anahtarı teslim ederken ışıklar hâlâ yanıyordu.`, "para"); kaydet(); ciz(true); sayfaKapat(); }, "ana"]]);
  if (k === "aday") return khAdaylar(m, d);
  if (k === "kisi") return khKisiPano(m, v.ekip[+d]);
}
/* büyüyünce kapı kayar; önünü kapatan eşya varsa boş yere taşınır */
function khKapiAc(v) { for (const e of [...v.esya]) if (khYerEngel(v, e, e.x, e.y, e.d)) { const q = khBosYer({ ...v, esya: v.esya.filter((x) => x !== e) }, e.t); if (q) Object.assign(e, q); } }
const khSatir = (p) => `<div class="kh-ay"><span class="kh-av">${avatar(p.gor, p.yas, p.cins, { mutluluk: p.moral })}</span><div><b>${esc(p.ad)} ${esc(p.soyad)}, ${p.yas}</b><small>${KH_HUY[p.huy][0]}</small><small>Ustalık ${p.yet}, aylık ${tl(fx(p.maas))}</small></div></div>`;
function khAdaylar(m, rol) {
  const v = m.v, k = `kha${rol}`; if (!S.bu[k]) S.bu[k] = [rnd(34, 50), rnd(48, 66), rnd(62, 86)].map((y) => khKisi(rol, y)); const L = S.bu[k];
  const p = kzPano(m.sahne, `${KH_ROL[rol].ad} adayları`, L.length ? L.map((a, i) => `<button class="kh-sec" data-a2="${i}">${khSatir(a)}</button>`).join("") : "<p>Bu yılın adayları bitti. Seneye yenileri başvurur.</p>", [["Kapat"]]);
  p.addEventListener("click", (e) => { const b = e.target.closest("[data-a2]"); if (!b) return; const a = L.splice(+b.dataset.a2, 1)[0]; if (!a) return; a.yil = yrYil(); v.ekip.push(a); p.remove(); kzSes("horoz", 2); khSoyle(m, `${a.ad} yarın akşam işbaşı yapıyor.`); m.K = m.K.filter((q) => !q.uni); khEkipKoy(m); khYenile(m); });
}
function khKisiPano(m, p) {
  const v = m.v, adil = khAdil(p.rol, p.yet), kurs = 22000, yen = Math.round((p.maas * 1.12) / 500) * 500;
  kzPano(m.sahne, KH_ROL[p.rol].ad, `${khSatir(p)}<div class="kh-kl"><span>Ustalık</span>${khCubuk(p.yet)}<b>${p.yet}</b></div><div class="kh-kl"><span>Moral</span>${khCubuk(p.moral)}<b>${p.moral}</b></div><p>${p.maas < adil * 0.93 ? `Piyasada bu ustalığa ${tl(fx(adil))} veriyorlar, haberi var.` : p.maas > adil * 1.08 ? "Piyasanın üstünde kazanıyor, burayı seviyor." : "Maaşı piyasaya uygun."}</p>`, [
    [`Zam yap, ${tl(fx(yen))}`, () => { p.maas = yen; p.moral = kis(p.moral + 14); kzSes("para"); khSoyle(m, `${ek(p.ad, "in")} yüzü güldü.`); khYenile(m); }, "ana"],
    [p.kurs === S.yas ? "Bu yıl kursa gitti" : `Kurs, ${khTL(kurs)}`, () => { if (p.kurs === S.yas) return; if (S.para < fx(kurs)) return khSoyle(m, "Bakiyen yetmiyor"); para(-fx(kurs)); p.kurs = S.yas; p.yet = kis(p.yet + rnd(6, 12)); p.moral = kis(p.moral + 4); khSoyle(m, `${p.ad} kurstan döndü, elleri hızlanmış.`); khYenile(m); }],
    ["İşten çıkar", () => { const t = p.maas * Math.min(6, 1 + yrYil() - p.yil); para(-fx(t)); v.ekip = v.ekip.filter((x) => x !== p); for (const q of v.ekip) q.moral = kis(q.moral - 3); khSoyle(m, `${p.ad} ayrıldı, tazminatı ${khTL(t)}.`); m.K = m.K.filter((q) => !q.uni); khEkipKoy(m); khYenile(m); }], ["Kapat"]]);
}

/* varlıklar ve kumar menüsündeki satır */
function khSatirM() { const v = khVar(), e = v ? null : khKurEngel(); return satir({ a: v ? v.ad : "Kendi kumarhaneni aç", d: v ? `Kumarhanen, Girne. Memnuniyet ${v.mem}` : `Girne'de, ${kisaTL(fx(KH_KURULUS))}. Ortakla yarısı`, kapali: e, f: () => sayfaAc(khSayfasi) }); }
/* Altın Martı'nın girişindeki kart */
function khKapiKart() {
  const v = khVar(), e = v ? null : khKurEngel();
  return `<h3 class="sl-b">Kasanın öbür tarafı</h3><button class="sl-kendi" data-a="${act(() => (e ? null : sayfaAc(khSayfasi)))}" ${e ? 'aria-disabled="true"' : ""}><span class="sl-kr">${v ? khOnizle(v.boy, v.tema, v.ad, v.renk, v.esya) : khOnizle(0, "zumrut", "Senin adın", KH_RENK[0], KH_ORNEK)}</span><span class="sl-ky"><b>${v ? esc(v.ad) : "Kendi kumarhanen"}</b><small>${v ? `Memnuniyet ${v.mem}, itibar ${v.itibar}` : e || `Girne'de kendi salonunu aç, ${kisaTL(fx(KH_KURULUS))}`}</small></span></button>`;
}
