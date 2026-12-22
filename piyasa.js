"use strict";
/* Borsa: yatırım uygulaması görünümü. Alış ve satış kuralları ekler.js'te; burası yalnızca çizer.
   Yıllık fiyatlar gerçektir. Yıl içindeki mumlar iki yıl sonu fiyatının arasına çizilen temsilî bir yoldur. */
const PY_LOGO = {
  BGTEK: ["#3566e8", '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'],
  EGEGD: ["#5c8a2c", '<path d="M12 21V9M12 13c-5 0-7-3-7-7 5 0 7 3 7 7zM12 10c0-4 2-6 7-6 0 4-2 6-7 6z"/>'],
  KRDEN: ["#0f8a94", '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'],
  TROTO: ["#c2451e", '<path d="M3 15v-3l3-1 2.5-4h7l3 4 2.5 1v3M3 15h18"/><circle cx="7.5" cy="16" r="2"/><circle cx="16.5" cy="16" r="2"/>'],
  MRBNK: ["#7a4bd0", '<path d="M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>'],
  KPDTR: ["#c23a7c", '<path d="M12 15c-4 0-6-4-6-7a6 6 0 0 1 12 0c0 3-2 7-6 7zM10 15l.5 3M14 15l-.5 3M10 18h4v3h-4z"/>'],
  YLDZK: ["#a8760a", '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M9.5 8.5h4a1.8 1.8 0 0 1 0 3.5h-4zM9.5 12h4.5a1.8 1.8 0 0 1 0 3.5H9.5z"/>'],
};
const pyLogo = (id) => { const [c, p] = PY_LOGO[id] || ["#475069", ""]; return `<span class="py-logo" style="--c:${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg></span>`; };
const PY2 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PY1 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pyTl = (n) => (Math.abs(n) < 1e4 ? `${n < 0 ? "−" : ""}₺${PY2.format(Math.abs(n))}` : tl(n));
const pyYz = (d) => `${d >= 0 ? "+" : "−"}%${PY2.format(Math.abs(d * 100))}`;
const pyFark = (d) => (d == null ? '<span class="py-d">yeni</span>' : `<span class="py-d ${d >= 0 ? "art" : "eks"}">${d >= 0 ? "▲" : "▼"} ${pyYz(d)}</span>`);
const PY_AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const PY_MUM = 26;

/* geçen yılın fiyatından bugünküne giden yol: her mum { o, h, l, c } */
function pyMumlar(x) {
  const b = hisseFiyat(x.id), a = b / (1 + (S.borsa.d[x.id] || 0)), n = PY_MUM * 4, r = tohum(`${x.id}${yrYil()}${S.soyad}`), W = [0];
  for (let i = 1; i <= n; i++) W.push(W[i - 1] + (r() + r() + r() - 1.5) * 2);
  const oyn = (0.05 + x.vol * 0.32) / Math.sqrt(n), P = W.map((w, i) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * i / n + (w - W[n] * i / n) * oyn));
  return Array.from({ length: PY_MUM }, (_, i) => { const L = P.slice(i * 4, i * 4 + 5); return { o: L[0], c: L[4], h: Math.max(...L), l: Math.min(...L) }; });
}
/* yıl sonu fiyatları, son nokta bugün */
function pyYillar(id) {
  const L = ((typeof cepHazir === "function" ? cepHazir().hb || {} : {})[id] || []).slice(), f = hisseFiyat(id);
  if (L.length && Math.abs(L[L.length - 1] / f - 1) < 0.05) L.pop();
  return L.concat(f);
}
const pyKucuk = (x) => {
  const L = pyMumlar(x), D = [L[0].o, ...L.map((m) => m.c)], a = Math.min(...D), b = Math.max(...D), art = (S.borsa.d[x.id] || 0) >= 0;
  return `<svg class="py-kucuk ${art ? "art" : "eks"}" viewBox="0 0 64 30" aria-hidden="true"><polyline points="${D.map((v, i) => `${(i / (D.length - 1) * 62 + 1).toFixed(1)},${(27 - (v - a) / (b - a || 1) * 24).toFixed(1)}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
};

/* ---------- büyük grafik: mum ya da çizgi, sağda fiyat ekseni ---------- */
let pyNokta = [];
function pyGrafik(o) {
  const W = 360, H = o.h || 220, sag = 50, alt = 20, ust = 10, gw = W - sag - 4, D = o.mum ? o.mum.flatMap((m) => [m.h, m.l]) : o.cizgi, ek = o.maliyet ? [o.maliyet] : [];
  let a = Math.min(...D, ...ek), b = Math.max(...D, ...ek); const pay = (b - a || b * 0.1 || 1) * 0.08; a = Math.max(0, a - pay); b += pay;
  const y = (v) => ust + (1 - (v - a) / (b - a)) * (H - ust - alt), n = o.mum ? o.mum.length : o.cizgi.length, x = (i) => (o.mum ? 4 + (i + 0.5) * gw / n : 4 + (n > 1 ? i / (n - 1) : 1) * (gw - 6));
  const son = o.mum ? o.mum[n - 1].c : o.cizgi[n - 1], art = son >= (o.mum ? o.mum[0].o : o.cizgi[0]), yaz = (v) => (o.sade ? NF.format(v) : v >= 1e6 ? NF1.format(v / 1e6) + "mn" : v >= 1000 ? NF.format(v) : PY1.format(v));
  const izgara = [0.1, 0.37, 0.64, 0.91].map((k) => { const v = a + (b - a) * k, yy = y(v); return `<path d="M4 ${yy.toFixed(1)}H${W - sag}" class="py-iz"/>${Math.abs(yy - y(son)) < 13 ? "" : `<text x="${W - sag + 6}" y="${(yy + 4).toFixed(1)}">${yaz(v)}</text>`}`; }).join("");
  const g = "py" + ++czNo, N = o.mum ? [] : o.cizgi.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`), k = Math.max(3, gw / n * 0.62);
  const govde = o.mum ? o.mum.map((m, i) => { const yk = y(Math.max(m.o, m.c)), h = Math.max(1.5, Math.abs(y(m.o) - y(m.c))); return `<g class="${m.c >= m.o ? "art" : "eks"}"><path d="M${x(i).toFixed(1)} ${y(m.h).toFixed(1)}V${y(m.l).toFixed(1)}" stroke="currentColor" stroke-width="1.2"/><rect x="${(x(i) - k / 2).toFixed(1)}" y="${yk.toFixed(1)}" width="${k.toFixed(1)}" height="${h.toFixed(1)}" rx="1" fill="currentColor"/></g>`; }).join("")
    : `<g class="${art ? "art" : "eks"}"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon points="${x(0).toFixed(1)},${H - alt} ${N.join(" ")} ${x(n - 1).toFixed(1)},${H - alt}" fill="url(#${g})"/><polyline points="${N.join(" ")}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  const ay = (i) => PY_AY[Math.min(11, Math.floor(i / n * 12))];
  pyNokta = Array.from({ length: n }, (_, i) => o.mum ? [x(i), y(o.mum[i].c), `${ay(i)}: açılış ${pyTl(o.mum[i].o)}, kapanış ${pyTl(o.mum[i].c)}`] : [x(i), y(o.cizgi[i]), `${o.ad ? o.ad(i) : ay(i)}: ${o.sade ? NF.format(o.cizgi[i]) : pyTl(o.cizgi[i])}`]);
  const xy = o.ad ? [...new Set([0, Math.floor((n - 1) / 2), n - 1])].map((i) => [x(i), o.ad(i), i === 0 ? "start" : i === n - 1 ? "end" : "middle"]) : [0, 3, 6, 9].map((m) => [4 + (m + 0.1) / 12 * gw, PY_AY[m], "start"]);
  const mal = o.maliyet ? `<path d="M4 ${y(o.maliyet).toFixed(1)}H${W - sag}" class="py-mal"/><text x="8" y="${(y(o.maliyet) - 5 < 14 ? y(o.maliyet) + 13 : y(o.maliyet) - 5).toFixed(1)}" class="py-malt">Ortalama maliyetin</text>` : "";
  return `<div class="py-g"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.etiket)}">${izgara}${govde}${mal}<g class="${art ? "art" : "eks"}"><path d="M4 ${y(son).toFixed(1)}H${W - sag}" stroke="currentColor" stroke-dasharray="2 4"/><rect x="${W - sag + 1}" y="${(y(son) - 9).toFixed(1)}" width="${sag - 2}" height="18" rx="5" class="py-et"/></g><text x="${W - sag + 6}" y="${(y(son) + 4).toFixed(1)}" class="py-ett">${yaz(son)}</text>${xy.map(([k2, t, h]) => `<text x="${k2.toFixed(1)}" y="${H - 5}" text-anchor="${h}">${t}</text>`).join("")}<g class="py-im" hidden><path d="M0 ${ust}V${H - alt}"/><circle r="4.5"/></g></svg><p class="py-oku" aria-live="off">${esc(o.not)}</p></div>`;
}
/* parmağı ya da fareyi grafikte gezdirince o anın fiyatı yazar */
function pyBagla(el) {
  const g = el.querySelector(".py-g"); if (!g || !pyNokta.length) return;
  const svg = g.querySelector("svg"), im = g.querySelector(".py-im"), oku = g.querySelector(".py-oku"), ilk = oku.textContent, L = pyNokta;
  const git = (e) => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 360, p = L.reduce((a, b) => (Math.abs(b[0] - px) < Math.abs(a[0] - px) ? b : a)); im.removeAttribute("hidden"); im.firstElementChild.setAttribute("transform", `translate(${p[0]} 0)`); im.lastElementChild.setAttribute("cx", p[0]); im.lastElementChild.setAttribute("cy", p[1]); oku.textContent = p[2]; oku.classList.add("acik"); };
  const bit = () => { im.setAttribute("hidden", ""); oku.textContent = ilk; oku.classList.remove("acik"); };
  svg.addEventListener("pointerdown", git); svg.addEventListener("pointermove", git); svg.addEventListener("pointerleave", bit); svg.addEventListener("pointercancel", bit);
}

/* ---------- ana ekran ---------- */
let pySuz = "tum";
const pyMaliyet = () => HISSELER.reduce((t, h) => t + (S.borsa.a[h.id] ? S.borsa.m[h.id] : 0), 0);
function pyEndeks() {
  const L = Array(PY_MUM + 1).fill(0);
  for (const h of HISSELER) { const M = pyMumlar(h), t = h.f * S.fiyat; [M[0].o, ...M.map((m) => m.c)].forEach((v, i) => { L[i] += v / t * 1000 / HISSELER.length; }); }
  return L;
}
GIYSI.Borsa = (K) => {
  const P = yrBol(K, /Hisseler/), oz = K.querySelector(".ozet"); if (!P || !oz) return null;
  const top = borsaDeger(), m = pyMaliyet(), kz = Math.round(top - m), E = pyEndeks(), ed = E[E.length - 1] / E[0] - 1;
  const R = P.L.map((o) => ({ o, x: HISSELER.find((h) => h.ad === o.a) })).filter((q) => q.x), D = (q) => S.borsa.d[q.x.id];
  const serit = R.map((q) => `<span><b>${q.x.id}</b> ${pyTl(hisseFiyat(q.x.id))} ${pyFark(D(q))}</span>`).join("");
  const el = R.filter((q) => S.borsa.a[q.x.id]).sort((a, b) => S.borsa.a[b.x.id] * hisseFiyat(b.x.id) - S.borsa.a[a.x.id] * hisseFiyat(a.x.id)).map((q) => {
    const a = S.borsa.a[q.x.id], d = a * hisseFiyat(q.x.id), k = d - S.borsa.m[q.x.id], pay = d / top * 100;
    return yrDug(q.o, "py-s py-sahip", `${pyLogo(q.x.id)}<span class="py-m"><b>${q.x.id}</b><small>${NF.format(a)} adet, ortalama ${pyTl(S.borsa.m[q.x.id] / a)}</small><span class="py-pay"><i style="width:${pay.toFixed(1)}%"></i></span><small>Portföyün %${NF.format(pay)}'${pyEk(Math.round(pay))}</small></span><span class="py-f"><b>${tl(d)}</b><span class="py-d ${k >= 0 ? "art" : "eks"}">${k >= 0 ? "+" : "−"}${tl(Math.abs(k))}</span></span>`);
  }).join("");
  const sz = { tum: R, art: R.filter((q) => D(q) > 0), eks: R.filter((q) => D(q) < 0) }, G = (sz[pySuz] || R).slice().sort((a, b) => (pySuz === "art" ? D(b) - D(a) : pySuz === "eks" ? D(a) - D(b) : 0));
  const sek = (id, ad) => `<button class="py-sek${pySuz === id ? " sec" : ""}" aria-pressed="${pySuz === id}" data-a="${act(() => { pySuz = id; sayfaYenile(); })}">${ad} <i>${sz[id].length}</i></button>`;
  yrDegis(oz, `<div class="py-serit" aria-hidden="true"><div>${serit}${serit}</div></div>
    <div class="py-hesap"><small>Portföy değerin</small><strong>${tl(top)}</strong>${m ? `<span class="py-d ${kz >= 0 ? "art" : "eks"}">${kz >= 0 ? "▲ +" : "▼ −"}${tl(Math.abs(kz))} (${pyYz(kz / m)})</span>` : '<span class="py-bos">Henüz hissen yok. Aşağıdan bir şirket seç.</span>'}<div class="py-iki"><span>Alım gücün<b>${tl(S.para)}</b></span><span>Yatırdığın<b>${tl(m)}</b></span></div></div>
    <div class="py-kart"><div class="py-bas"><span><b>Ömür 7 endeksi</b><small>Yedi şirketin ortalaması</small></span><span class="py-sagu"><b>${NF.format(E[E.length - 1])}</b>${pyFark(ed)}</span></div>${pyGrafik({ cizgi: E, sade: 1, h: 150, etiket: `Ömür 7 endeksi bir yılda ${pyYz(ed)}`, not: "Yıl içi hareket temsilîdir, yıl başı ve bugün gerçektir." })}</div>
    ${el ? `<h3>Elindekiler</h3><div class="py-l">${el}</div>` : ""}`);
  P.h3.textContent = "Piyasa";
  yrDegis(P.liste, `<div class="py-sekler">${sek("tum", "Tümü")}${sek("art", "Yükselen")}${sek("eks", "Düşen")}</div><div class="py-l">${G.map((q) => yrDug(q.o, "py-s", `${pyLogo(q.x.id)}<span class="py-m"><b>${q.x.id}</b><small>${esc(q.x.ad)}</small></span>${pyKucuk(q.x)}<span class="py-f"><b>${pyTl(hisseFiyat(q.x.id))}</b>${pyFark(D(q))}</span>`)).join("") || '<p class="py-bos">Bu yıl böyle bir hisse yok.</p>'}</div><p class="not">Şirketler kurgudur. Fiyatlar yılda bir değişir; bazen büyük haberler gelir.</p>`);
  return { cls: "yr-borsa", tabela: ["Borsa", `${yrYil()} piyasası`, "grafik"], bagla: pyBagla };
};
/* %32'si, %40'ı, %6'sı */
const pyEk = (n) => { const b = n % 10, o = Math.floor(n / 10) % 10; return n === 100 ? "ü" : n === 0 ? "ı" : b ? ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][b] : ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"][o]; };

/* ---------- tek hisse ---------- */
let pySure = "yil";
GIYSI.Hisse = (K, v) => {
  const x = v.hisse, oz = K.querySelector(".ozet"), A = yrBol(K, /^Al$/), T = yrBol(K, /^Sat$/); if (!x || !oz || !A) return null;
  const f = hisseFiyat(x.id), d = S.borsa.d[x.id], a = S.borsa.a[x.id] || 0, ort = a ? S.borsa.m[x.id] / a : 0, M = pyMumlar(x), Y = pyYillar(x.id), uzun = Y.length >= 3, yil = pySure === "yil" || !uzun;
  const L = pySure === "bes" ? Y.slice(-6) : Y, k = a * f - (a ? S.borsa.m[x.id] : 0), oyn = x.vol > 0.5 ? "Çok yüksek" : x.vol > 0.25 ? "Yüksek" : x.vol > 0.15 ? "Orta" : "Düşük";
  const sek = (id, ad) => `<button class="py-sek${(yil ? "yil" : pySure) === id ? " sec" : ""}" aria-pressed="${(yil ? "yil" : pySure) === id}" data-a="${act(() => { pySure = id; sayfaYenile(); })}">${ad}</button>`;
  const grafik = yil ? pyGrafik({ mum: M, maliyet: ort && ort > f * 0.5 && ort < f * 1.8 ? ort : 0, etiket: `${x.ad} hissesi bir yılda ${pyYz(d || 0)}`, not: "Yıl içi mumlar temsilîdir, yıl başı ve bugün gerçektir." })
    : pyGrafik({ cizgi: L, maliyet: 0, etiket: `${x.ad} yıllara göre fiyatı`, ad: (i) => String(yrYil() - (L.length - 1 - i)), not: "Yıl sonu fiyatları" });
  yrDegis(oz, `<div class="py-hbas">${pyLogo(x.id)}<span><strong>${pyTl(f)}</strong>${pyFark(d)}<small>${d == null ? "" : "son bir yılda"}</small></span></div>
    <div class="py-kart">${grafik}${uzun ? `<div class="py-sekler orta">${sek("yil", "1 yıl")}${Y.length > 6 ? sek("bes", "5 yıl") : ""}${sek("tumu", "Tümü")}</div>` : ""}</div>
    ${a ? `<div class="py-poz"><div class="py-bas"><b>Elindeki hisse</b><span class="py-d ${k >= 0 ? "art" : "eks"}">${k >= 0 ? "▲ +" : "▼ −"}${tl(Math.abs(k))} (${pyYz(k / S.borsa.m[x.id])})</span></div>${yrKunye([["Adet", NF.format(a)], ["Değeri", tl(a * f)], ["Ortalama maliyet", pyTl(ort)], ["Ödediğin", tl(S.borsa.m[x.id])]])}</div>` : ""}
    ${yrKunye([["Sektör", x.sektor], ["Oynaklık", oyn], ["Yılın en yükseği", pyTl(Math.max(...M.map((m) => m.h)))], ["Yılın en düşüğü", pyTl(Math.min(...M.map((m) => m.l)))]])}`);
  const kac = (o, i) => { const n = [fx(1e4), fx(1e5), fx(1e6), Math.round(S.para / 2)][i]; return Math.floor(Math.min(n, S.para) / f); };
  A.h3.innerHTML = `Alış emri <small>Nakdin ${tl(S.para)}</small>`;
  yrDegis(A.liste, `<div class="py-emir al">${A.L.map((o, i) => yrDug(o, "py-e", `<b>${esc(o.a)}</b><strong>${esc(o.r)}</strong><small>${o.kapali ? esc(o.n) : `yaklaşık ${NF.format(kac(o, i))} adet`}</small>`)).join("")}</div>`);
  if (T) { T.h3.textContent = "Satış emri"; yrDegis(T.liste, `<div class="py-emir sat">${T.L.map((o, i) => yrDug(o, "py-e", `<b>${esc(o.a)}</b><strong>${esc(o.r)}</strong><small>${NF.format(i ? a : Math.floor(a / 2))} adet</small>`)).join("")}</div>`); }
  return { cls: "yr-borsa yr-detay", tabela: [x.id, x.ad, "grafik"], bagla: pyBagla };
};
