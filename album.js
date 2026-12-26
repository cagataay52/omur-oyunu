"use strict";
/* Fotoğraf albümü: hayatın önemli anları o yaştaki portrelerle kendiliğinden albüme girer.
   S.alb = { k: { an: 1 }, f: [{ i, y, s, t, n, kis: [{ g, y, c, a, r }], x, fav }], no }, S.aileAlbum = önceki kuşaktan kalanlar */

const ALB_ENCOK = 64;
const albKopya = (p, r, d) => ({ g: JSON.parse(JSON.stringify(p.gor)), y: Math.max(0, p.yas - (d || 0)), c: p.cins, a: p.ad, ...(r ? { r } : {}) });
const albBen = (y, r) => albKopya({ gor: S.gor, yas: y, cins: S.cins, ad: S.ad }, r);
function albEkle(y, s, t, n, kis, x) {
  const A = S.alb; A.no = (A.no || 0) + 1; const f = { i: A.no, y, s, t, n, kis: kis.slice(0, 5) }; if (x) f.x = x;
  A.f.push(f); A.f.sort((a, b) => a.y - b.y || a.i - b.i);
  while (A.f.length > ALB_ENCOK) { let j = A.f.findIndex((q) => !q.fav && ["gezi", "studyo", "park", "deniz", "oda", "hayvan"].includes(q.s)); if (j < 0) j = A.f.findIndex((q) => !q.fav); A.f.splice(j < 0 ? 0 : j, 1); }
  return f;
}
const albEs = () => canli("es")[0] || canli("nisanli")[0] || canli("sevgili")[0];
/* Her kayıtta çalışır: yeni bir an varsa fotoğrafını ekler. İlk çalıştığında (eski kayıt, varis) bilinen geçmişten kurar. */
function albTara() {
  if (!S || S.olu || !S.gor || !S.ad) return;
  let geri = false; if (!S.alb) { S.alb = { k: {}, f: [], no: 0 }; geri = S.yas > 0; }
  const K = S.alb.k, Y = S.yas, yeni = (k) => (K[k] ? false : ((K[k] = 1), true));
  const iz = (re, en = 0) => { const l = (S.log || []).find((q) => q.y >= en && q.t !== "baslik" && re.test(q.m)); return l ? l.y : null; };
  /* o yaşta kişi: d yıl önce */
  const o = (p, y) => albKopya(p, null, Y - y);
  if (yeni("dogum")) { const eb = [...aile("anne"), ...aile("baba")].filter((p) => p.gor && !p.uvey), L = eb.slice(0, 2).map((p) => { const q = o(p, 0); if (p.canli === false && p.olumYas) q.y = Math.max(18, q.y); else q.y = Math.max(17, q.y); return q; }); albEkle(0, "hastane", "Dünyaya geldin", `${S.sehir}, ${S.dogum}`, [L[0], albBen(0), L[1]].filter(Boolean)); }
  if (Y >= 6 && !K.okul && (S.okul || Y >= 7)) { yeni("okul"); albEkle(geri ? 6 : Y, "okul", "Okulun ilk günü", "Önlük yeni, çanta senden büyük", [albBen(geri ? 6 : Y)]); }
  for (let e = 3; e <= Math.min(7, S.egitim); e++) if (yeni("mez" + e) && !(e < S.egitim && K["mez" + (e + 1)])) {
    const y = geri ? iz(/mezun|diploma/i, [0, 0, 0, 17, 19, 21, 23, 26][e]) : Y; if (y == null) continue; const eb = [...canli("anne"), ...canli("baba")].slice(0, 2).map((p) => o(p, y));
    albEkle(y, "mezun", `${EGITIM_AD[e]} mezuniyeti`, e >= 4 && S.bolum ? bolumAd(S.bolum) : "Kepler havada", [eb[0], albBen(y, "mezun"), eb[1]].filter(Boolean));
  }
  if (S.ehliyet && yeni("ehliyet")) { const y = geri ? iz(/ehliyet/i, 18) : Y; if (y != null) albEkle(y, "yol", "Ehliyetini aldın", "Trafik artık seni de tanıyor", [albBen(y)]); }
  if (S.is && !S.is.yarim && yeni("is")) { const y = geri ? iz(/işe (başla|gir|alın)/i, 15) : Y; if (y != null) albEkle(y, "ofis", "İlk işin", `${S.is.unvan}, ${S.is.kurum}`, [albBen(y)]); }
  for (const p of canli("es")) if (p.gor && yeni("dug" + p.id)) { const y = p.evYil == null ? Y : kis(p.evYil - S.dogum, 16, Y); albEkle(y, "dugun", "Nikâh günü", `${S.ad} ve ${p.ad}`, [{ ...albBen(y), r: S.cins === "K" ? "gelin" : "damat" }, { ...o(p, y), r: p.cins === "K" ? "gelin" : "damat" }]); }
  for (const c of canli("cocuk")) if (c.gor && yeni("coc" + c.id)) {
    const bebek = geri ? c.yas <= Y - 16 : c.yas <= 1, y = bebek ? Y - c.yas : Y, e = albEs(); if (geri && !bebek) continue;
    albEkle(y, bebek ? "hastane" : "oda", bebek ? `${c.ad} dünyaya geldi` : `${c.ad} aileye katıldı`, bebek ? `${c.cins === "K" ? "Kızının" : "Oğlunun"} ilk fotoğrafı` : "Artık bir kişi daha fazlasınız", [albBen(y), { ...o(c, y), ...(bebek ? { r: "bebek" } : {}) }, e && e.gor && (e.evYil == null || e.evYil - S.dogum <= y) ? o(e, y) : null].filter(Boolean));
  }
  const vy = (v) => (geri ? kis((v.yil || 0) - S.dogum, 0, Y) : Y);
  const ev = S.varlik.find((v) => v.tip === "ev" && !v.miras); if (ev && yeni("ev")) { const y = vy(ev), e = albEs(); albEkle(y, "ev", "İlk evin", `${ev.ad}, ${ev.sehir}`, [albBen(y), e && e.gor && !geri ? o(e, y) : null].filter(Boolean), { tur: ev.tur, no: ev.ad + ev.sehir + ev.yil + "f" }); }
  const ar = S.varlik.find((v) => v.tip === "araba" && !v.miras); if (ar && yeni("araba")) { const y = vy(ar); albEkle(y, "araba", "İlk araban", ar.ad, [albBen(y)], (otoTani(ar), { tur: ar.tur, renk: ar.renk || "#7f8994", mod: ar.mod, set: ar.set })); }
  S.varlik.forEach((v) => { if (v.tip === "isletme" && !(v.lok && v.lok.yeni) && (lokMu(v) || !K.isletme) && yeni("dk" + v.tur + v.yil)) { K.isletme = 1; const y = vy(v); albEkle(y, lokMu(v) ? "dukkan" : "ofis", lokMu(v) ? "Açılış günü" : "Kendi işinin patronu", v.ad, [albBen(y)], lokMu(v) ? { tur: v.tur, kon: (v.lok || {}).kon || KONSEPT[v.tur][0].id, ad: v.ad } : null); } });
  if (S.asker) K.askerde = 1; if (S.askerlik === "yapildi" && !S.asker && yeni("tezkere")) { const y = geri ? iz(/terhis|tezkere/i, 18) : K.askerde ? Y : null; if (y != null) albEkle(y, "kisla", "Tezkere", "Şafak doğan güneş", [albBen(y, "asker")]); }
  if (S.siyaset && S.siyaset.m >= 3 && yeni("mak" + S.siyaset.m) && !geri) albEkle(Y, "kursu", `${MAKAM[S.siyaset.m].ad} oldun`, "Kürsüdeki ilk konuşman", [albBen(Y)]);
  if (S.emekli && yeni("emekli")) { const y = geri ? iz(/emekli/i, 40) : Y; if (y != null) albEkle(y, "pasta", "Emeklilik günü", "Yarın alarm kurmak yok", [albBen(y)], { m: "Nice yıllara" }); }
  for (const c of canli("cocuk")) for (const t of c.torunlar || []) if (yeni("torun") && !geri) { const bb = { g: t.gor || gorunusUret(t.cins, c.gor), y: t.yas || 0, c: t.cins, a: t.ad, r: "bebek" }; albEkle(Y, "oda", "İlk torunun", `${t.ad}, ${ek(c.ad, "in")} bebeği`, [albBen(Y), bb, albKopya(c)]); }
  for (const p of canli("pet")) if (yeni("pet" + p.id) && !geri && (K.petN = (K.petN || 0) + 1) <= 4) albEkle(Y, "hayvan", `${p.ad} eve geldi`, p.irk || "Yeni dostun", [albBen(Y)], { tur: p.tur, irk: p.irk || p.tur });
  for (const id of S.ulkeler || []) if (yeni("ul" + id) && !geri && (K.ulN = (K.ulN || 0) + 1) <= 14) { const u = ULKELER.find((q) => q.id === id), e = albEs(); albEkle(Y, "gezi", u ? u.ad : id, "Seyahat hatırası", [albBen(Y), e && e.gor && Y >= 18 && (S.dogum + Y) % 2 ? o(e, Y) : null].filter(Boolean), { id: u ? id : "yayla" }); }
  for (let y = 10; y <= Y; y += 10) if (yeni("on" + y) && !geri && !S.hapis) { const e = canli("es")[0], L = canli("cocuk").filter((c) => c.gor).slice(0, 3); albEkle(y, L.length ? "studyo" : "pasta", L.length ? "Aile fotoğrafı" : `${y}. yaş günün`, L.length ? `${y} yaşındasın` : "Mumları tek nefeste söndürdün", [albBen(y), ...(y === 10 ? [...canli("anne"), ...canli("baba")].slice(0, 2).map((p) => albKopya(p)) : []), e && e.gor ? albKopya(e) : null, ...L.map((c) => albKopya(c))].filter(Boolean), { m: String(y) }); }
}
const _kaydetAlb = kaydet;
kaydet = function () { albTara(); _kaydetAlb(); };

/* ================= Fotoğraf çizimi (320 x 240) ================= */
const albIc = (svg, x, y, w, h) => svg.replace("<svg ", `<svg x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" `);
const ALB_FON = {
  hastane: () => `<rect width="320" height="240" fill="#cfe6e4"/><path d="M0 170h320v70H0z" fill="#b3d3cf"/><rect x="22" y="24" width="92" height="80" rx="4" fill="#fff"/><rect x="28" y="30" width="80" height="68" fill="#a7d3f0"/><path d="M68 30v68M28 64h80" stroke="#fff" stroke-width="5"/><rect x="214" y="30" width="78" height="52" rx="5" fill="#fff"/><path d="M253 40v32M237 56h32" stroke="#e0566a" stroke-width="9"/><g><path d="M176 74q-4 40 8 80M150 60q8 50 20 90" stroke="#8fa9a6" stroke-width="1.500" fill="none"/><ellipse cx="176" cy="52" rx="17" ry="21" fill="#f08aa0"/><ellipse cx="148" cy="38" rx="16" ry="20" fill="#6fb2e8"/></g>`,
  oda: () => `<rect width="320" height="240" fill="#ecd9bf"/><path d="M0 0h320v12H0z" fill="#dcc3a1"/><rect x="24" y="30" width="74" height="54" fill="#8a5a36"/><rect x="29" y="35" width="64" height="44" fill="#9ec7b0"/><path d="M29 79l20-24 14 14 12-10 18 20z" fill="#5f8f6d"/><rect x="226" y="26" width="72" height="84" rx="3" fill="#fff"/><rect x="232" y="32" width="60" height="72" fill="#b7dcf0"/><path d="M262 32v72" stroke="#fff" stroke-width="4"/><path d="M222 22h22q4 50-10 92h-12zM302 22h-22q-4 50 10 92h12z" fill="#c26a4e"/><rect x="6" y="146" width="308" height="94" rx="22" fill="#4f7f86"/><rect x="24" y="128" width="272" height="70" rx="18" fill="#639aa2"/>`,
  okul: () => `<rect width="320" height="240" fill="#a9daf3"/><g fill="#fff" opacity=".85"><ellipse cx="60" cy="30" rx="30" ry="9"/><ellipse cx="262" cy="22" rx="34" ry="9"/></g><rect x="34" y="62" width="252" height="130" fill="#f0c98b"/><path d="M26 62h268l-16-18H42z" fill="#b65a3c"/>${[0, 1, 2, 3, 4, 5].map((i) => (i === 2 || i === 3 ? "" : `<rect x="${48 + i * 38}" y="84" width="26" height="30" fill="#7fb4d3"/><rect x="${48 + i * 38}" y="132" width="26" height="30" fill="#7fb4d3"/>`)).join("")}<rect x="120" y="70" width="80" height="19" rx="3" fill="#2f5f8a"/><text x="160" y="84" font-size="12" font-weight="800" text-anchor="middle" fill="#fff" font-family="Segoe UI, sans-serif">İLKOKUL</text><path d="M134 192v-58a26 26 0 0 1 52 0v58z" fill="#7a4a30"/><path d="M0 190h320v50H0z" fill="#9aa88a"/><path d="M118 240l22-50h40l22 50z" fill="#d9cdb8"/>`,
  mezun: () => { const r = tohum("kep"), R = ["#ffd35c", "#ff7d6b", "#7fe0c0", "#fff"]; return `<rect width="320" height="240" fill="#26407c"/><g fill="#1c3166">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 44} 0h22v240h-22z"/>`).join("")}</g>${Array.from({ length: 34 }, () => `<rect x="${r.ara(4, 312)}" y="${r.ara(30, 150)}" width="5" height="9" fill="${r.sec(R)}" transform="rotate(${r.ara(0, 60)} 160 90)"/>`).join("")}<path d="M0 6q160 46 320 0v26q-160 46-320 0z" fill="#e9b13c"/><text x="160" y="47" font-size="19" font-weight="800" letter-spacing="3" text-anchor="middle" fill="#26305a" font-family="Segoe UI, sans-serif">MEZUNİYET</text>`; },
  yol: () => `<rect width="320" height="240" fill="#f6b98a"/><circle cx="238" cy="78" r="28" fill="#fff0c4"/><path d="M0 122l70-50 62 40 70-58 118 70v116H0z" fill="#8d6b86"/><path d="M0 150q160-34 320 0v90H0z" fill="#5f7a58"/><path d="M120 240l34-98h14l52 98z" fill="#4b525e"/><path d="M164 150l2 16M168 178l4 26" stroke="#ffe08a" stroke-width="4"/>${albIc(levhaCiz("tek"), 34, 74, 48, 48)}<path d="M58 122v70" stroke="#79808c" stroke-width="5"/>`,
  ofis: () => `<rect width="320" height="240" fill="#d5dbe6"/><rect x="18" y="20" width="176" height="104" fill="#fff"/><rect x="24" y="26" width="164" height="92" fill="#a5cbe8"/><g fill="#7693b3"><path d="M24 118V74h22v44zM52 118V52h26v66zM84 118V84h20v34zM110 118V44h24v74zM140 118V70h28v48z"/></g><path d="M106 26v92" stroke="#fff" stroke-width="5"/><rect x="216" y="34" width="86" height="8" fill="#8a623f"/><rect x="216" y="84" width="86" height="8" fill="#8a623f"/><g>${["#c2513f", "#3f7fb0", "#e2ad3b", "#4f9068", "#7a5aa0", "#c2513f"].map((c, i) => `<rect x="${222 + i * 12}" y="${50 + (i % 3) * 4}" width="9" height="${34 - (i % 3) * 4}" fill="${c}"/>`).join("")}</g><path d="M280 34q-16-20-6-30 6 8 6 16 2-14 12-18 4 20-8 32z" fill="#4f9068"/><path d="M0 196h320v44H0z" fill="#a87b52"/>`,
  dugun: () => { const r = tohum("cicek"), C = ["#f6a5b5", "#fff", "#f7d3a6", "#e8718a"]; return `<rect width="320" height="240" fill="#f3e4dc"/><path d="M0 178h320v62H0z" fill="#dcbfae"/><path d="M52 240V112a108 100 0 0 1 216 0v128" fill="none" stroke="#6d8f5a" stroke-width="16"/>${Array.from({ length: 44 }, (_, i) => { const a = Math.PI * (i / 43), ic = i < 6 || i > 37, x = 160 - Math.cos(a) * 108, y = 112 - Math.sin(a) * 100; return `<circle cx="${n1(x + r.ara(-8, 8))}" cy="${n1(y + r.ara(-7, 8) + (ic ? 0 : 0))}" r="${r.ara(6, 10)}" fill="${r.sec(C)}"/>`; }).join("")}${Array.from({ length: 12 }, (_, i) => `<circle cx="${i % 2 ? r.ara(260, 276) : r.ara(44, 60)}" cy="${122 + i * 10}" r="${r.ara(6, 10)}" fill="${r.sec(C)}"/>`).join("")}<path d="M0 14q80 26 160 6t160 2" stroke="#c9a47c" fill="none"/>${[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => `<circle cx="${x}" cy="${[20, 26, 27, 24, 17, 14, 14, 15][i]}" r="4" fill="#ffd97a"/>`).join("")}`; },
  kisla: () => `<rect width="320" height="240" fill="#bcd4dd"/><path d="M0 120l80-44 70 30 90-52 80 46v140H0z" fill="#8f9c78"/><path d="M0 178h320v62H0z" fill="#b8ab8a"/><rect x="34" y="66" width="24" height="128" fill="#e8e2d2"/><rect x="262" y="66" width="24" height="128" fill="#e8e2d2"/><rect x="26" y="46" width="268" height="26" fill="#566440"/><text x="160" y="65" font-size="15" font-weight="800" letter-spacing="2" text-anchor="middle" fill="#f3ecd8" font-family="Segoe UI, sans-serif">HUDUT TABURU</text>`,
  kursu: () => `<rect width="320" height="240" fill="#7a1f2b"/><g fill="#66171f">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 50} 0h24v240h-24z"/>`).join("")}</g><rect x="0" y="0" width="320" height="26" fill="#c9a24b"/>${[40, 100, 220, 280].map((x) => `<path d="M${x} 206l-6-60M${x + 8} 206l4-52" stroke="#1d1d22" stroke-width="3"/>`).join("")}`,
  pasta: () => `<rect width="320" height="240" fill="#f7dcc0"/>${[[34, 48, "#ef7f6d"], [72, 34, "#5fa8d8"], [250, 36, "#f2b83f"], [288, 54, "#7cc08a"]].map(([x, y, c]) => `<path d="M${x} ${y + 24}q8 40-2 90" stroke="#a98f78" fill="none"/><ellipse cx="${x}" cy="${y}" rx="19" ry="24" fill="${c}"/><ellipse cx="${x - 6}" cy="${y - 9}" rx="4" ry="7" fill="#fff" opacity=".5"/>`).join("")}<path d="M96 0l14 22L124 0M128 0l14 22L156 0M160 0l14 22L188 0M192 0l14 22L220 0" fill="#c9637f"/>`,
  studyo: () => `<rect width="320" height="240" fill="#5d7280"/><ellipse cx="160" cy="110" rx="190" ry="130" fill="#7f96a3"/><ellipse cx="160" cy="100" rx="120" ry="90" fill="#a2b6c0"/>`,
  park: () => `<rect width="320" height="240" fill="#b5e0f2"/><circle cx="52" cy="40" r="20" fill="#fff2b8"/><path d="M0 140q90-34 320-8v108H0z" fill="#8cbf6a"/><path d="M0 176q170-26 320 10v54H0z" fill="#74ab57"/>${[[40, 120, 1], [270, 112, 1.25], [214, 128, 0.7]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0h10v44H-5z" fill="#7a5233"/><circle cy="-14" r="28" fill="#4f8f48"/><circle cx="-18" cy="0" r="18" fill="#458240"/><circle cx="19" cy="-2" r="19" fill="#5a9c50"/></g>`).join("")}`,
  deniz: () => `<rect width="320" height="240" fill="#9fdcf2"/><circle cx="250" cy="44" r="24" fill="#fff0b0"/><path d="M0 98h320v80H0z" fill="#2f9cc4"/><path d="M20 118h60M130 112h70M230 130h60M60 146h80M190 152h60" stroke="#9fe0f0" stroke-width="3" stroke-linecap="round"/><path d="M70 96l0-46 34 46z" fill="#fff"/><path d="M50 98h64l-10 12H60z" fill="#c2513f"/><path d="M0 176q80-16 160 0t160-4v68H0z" fill="#f0d59c"/>`,
};
function albFon(f) {
  const x = f.x || {};
  if (f.s === "ev") return albIc(evCiz(x.tur, tohum(x.no || "ev")), -20, -4, 360, 220) + '<rect y="214" width="320" height="26" fill="#8f9a86"/>';
  if (f.s === "araba" && otoFotoVar(x)) return otoSvg(x.mod, x.set || 0, "on", 0, 0, 320, 240);
  if (f.s === "araba") return `<rect width="320" height="240" fill="#cfdde4"/><path d="M0 50h60V20h50v40h46V32h64v30h40V16h60v124H0z" fill="#a9bcc7"/><rect y="138" width="320" height="102" fill="#7f8791"/><path d="M0 142h320" stroke="#d9dee2" stroke-width="6"/>${albIc(arabaCiz(x.tur, x.renk || "#7f8994", 0), 62, 84, 262, 123)}`;
  if (f.s === "dukkan") return albIc(dukkanCiz({ tur: x.tur, ad: x.ad || "", itibar: 34, lok: { kon: x.kon } }), -8, 0, 336, 196) + '<rect y="190" width="320" height="50" fill="#b9b1a4"/>';
  if (f.s === "gezi") return albIc(kartpostal(x.id), 0, 0, 360, 240).replace('x="0"', 'x="-20"');
  if (f.s === "hayvan") return ALB_FON.park() + `<defs><clipPath id="ah${f.i}"><circle cx="236" cy="176" r="56"/></clipPath></defs><circle cx="236" cy="176" r="60" fill="#fff"/><g clip-path="url(#ah${f.i})">${albIc(hayvanCiz(x.tur, x.irk), 176, 116, 120, 120)}</g>`;
  return (ALB_FON[f.s] || ALB_FON.studyo)(x.r);
}
function albUst(k, X, Y, W) {
  const o = yuzOlcu(k.y, k.c), t = o.ust, w = o.w, g = (s) => `<g transform="translate(${n1(X)} ${n1(Y)}) scale(${n1(W) / 100})">${s}</g>`;
  if (k.r === "mezun") return g(`<path d="M${50 - w} ${t + 9}q${w}-8 ${w * 2} 0l-1-10q-${w - 1}-6-${w * 2 - 2} 0z" fill="#171b2b"/><path d="M50 ${t - 14}l34 9-34 10-34-10z" fill="#20263c"/><path d="M50 ${t - 5}l25 4v15" stroke="#f0bd45" stroke-width="1.400" fill="none"/><path d="M73.500 ${t + 13}h3.500l1 8h-5.500z" fill="#f0bd45"/><path d="M38 80l7 21h-8l-7-19zM62 80l-7 21h8l7-19z" fill="#f0bd45"/>`);
  if (k.r === "gelin") return g(`<g fill="#fff" fill-opacity=".72"><path d="M50 ${t - 5}C${50 - w - 12} ${t - 8} ${50 - w - 12} 48 16 101H33C${50 - w - 3} 74 ${50 - w - 3} ${t + 16} 50 ${t + 1}z"/><path d="M50 ${t - 5}C${50 + w + 12} ${t - 8} ${50 + w + 12} 48 84 101H67C${50 + w + 3} 74 ${50 + w + 3} ${t + 16} 50 ${t + 1}z"/></g><path d="M${50 - w * 0.7} ${t + 3}q${w * 0.7}-9 ${w * 1.4} 0" stroke="#f4d98a" stroke-width="2" fill="none"/><g fill="#fff">${[-0.5, -0.18, 0.18, 0.5].map((q) => `<circle cx="${n1(50 + w * q)}" cy="${n1(t - 1 + Math.abs(q) * 3)}" r="1.700"/>`).join("")}</g>`);
  if (k.r === "damat") return g('<circle cx="66" cy="90" r="3.400" fill="#fff"/><circle cx="66" cy="90" r="1.500" fill="#f2a4b4"/><path d="M66 93l1 5" stroke="#5f8f4f" stroke-width="1.200"/>');
  if (k.r === "bebek") return g(`<path d="M18 74q32 14 64 0l6 30H12z" fill="${k.c === "K" ? "#f2b9c6" : "#a9cbe8"}"/><path d="M18 74q32 14 64 0" stroke="#fff" stroke-width="2.500" fill="none"/>`);
  return "";
}
const ALB_GIY = { gelin: { t: "abiye", r: "#fbfaf6" }, damat: { t: "takim", r: "#20242f" }, mezun: { t: "tisort", r: "#20263c" } };
function albKisiCiz(k, X, W) {
  const Y = 240 - W * 0.985, gor = ALB_GIY[k.r] ? { ...k.g, giy: ALB_GIY[k.r], aks: [] } : k.g;
  return albIc(avatar(gor, k.y, k.c, { bg: false, kirp: false, mutluluk: 88, ...(k.r === "asker" ? { kiyafet: "asker" } : {}) }), X - W / 2, Y, W, W) + albUst(k, X - W / 2, Y, W);
}
/* arabanın gerçek fotoğrafı varsa kare onundur; sen kameranın arkasındasın */
const otoFotoVar = (x) => !!(x && x.mod && OTO_ID[x.mod] && otoKareler(x.mod, x.set || 0).includes("on"));
const albKunye = (f) => (f.s === "araba" && otoFotoVar(f.x) ? otoKunye(f.x.mod, f.x.set || 0, "on") : "");
function albCiz(f, boyut) {
  const yan = { ev: [0.72, -78], araba: [0.72, -100], dukkan: [0.74, 0], hayvan: [0.9, -64], gezi: [0.82, -40] }[f.s] || [1, 0], n = f.kis.length;
  const buyuk = (n === 1 ? 186 : n === 2 ? 164 : n === 3 ? 146 : 126) * yan[0], ara = Math.min(112, (n > 3 ? 290 : 250) / n) * (yan[0] < 1 ? 0.78 : 1);
  const L = (f.s === "araba" && otoFotoVar(f.x) ? [] : f.kis).map((k, i) => { const W = k.y < 3 ? Math.min(buyuk * 0.66, 100) : k.y < 13 ? buyuk * 0.8 : buyuk; return { k, X: 160 + yan[1] + (i - (n - 1) / 2) * ara, W }; }).sort((a, b) => b.W - a.W);
  const on = f.s === "pasta" ? `<g transform="translate(${n > 1 ? 160 : 236} 196)"><path d="M-40 0h80v46h-80z" fill="#fff4e6"/><path d="M-40 0h80v12q-10 10-20 0t-20 0-20 0-20 0z" fill="#d9566f"/><path d="M-17-16v16M17-16v16" stroke="#6fb2e8" stroke-width="4"/><path d="M-17-26q5 6 0 10-5-4 0-10zM17-26q5 6 0 10-5-4 0-10z" fill="#ffb52e"/><text y="35" font-size="${String((f.x || {}).m || "").length > 4 ? 11 : 21}" font-weight="800" text-anchor="middle" fill="#7a2f45" font-family="Segoe UI, sans-serif">${esc((f.x || {}).m || "")}</text></g>`
    : f.s === "kursu" ? '<path d="M84 206h152l-8 34H92z" fill="#6b4226"/><path d="M78 198h164v10H78z" fill="#8a5a36"/><path d="M140 198q0-14-8-20M180 198q0-14 8-20" stroke="#1d1d22" stroke-width="3" fill="none"/><rect x="126" y="170" width="9" height="13" rx="4" fill="#1d1d22"/><rect x="185" y="170" width="9" height="13" rx="4" fill="#1d1d22"/>' : "";
  return `<svg viewBox="0 0 320 240"${boyut ? ` width="${boyut}" height="${boyut * 0.75}"` : ""} role="img" aria-label="${esc(f.t)}, ${f.y} yaş">${albFon(f)}${L.map((q) => albKisiCiz(q.k, q.X, q.W)).join("")}${on}<rect width="320" height="240" fill="${f.eski ? "#8a5a22" : "#ffd9a0"}" opacity="${f.eski ? 0.2 : 0.05}"/></svg>`;
}

/* ================= Albüm sayfaları ================= */
let albOn = null, albCek = null;
const albOnAd = (d) => (d === "aile" ? "Aileden" : d === "fav" ? "Sevdiklerin" : d ? `${d * 10}'${["", "lu", "li", "lu", "lı", "li", "lı", "li", "li", "lı", "lü"][d] || "li"} yaşlar` : "Çocukluk");
function albKare(f, git) { return `<button class="al-k" style="--d:${((f.i * 7) % 5) - 2}deg" data-a="${act(git)}"><span>${albCiz(f)}</span><b>${esc(f.t)}</b><small>${f.fav ? '<i aria-label="Sevdiklerinde">♥</i> ' : ""}${f.yil || S.dogum + f.y}, ${f.y} yaş</small></button>`; }
function albumSayfasi() {
  albTara(); const A = S.alb ? S.alb.f : [], aileA = S.aileAlbum || [], onlar = [...new Set(A.map((f) => Math.floor(f.y / 10)))]; const S1 = [...(A.some((f) => f.fav) ? ["fav"] : []), ...onlar, ...(aileA.length ? ["aile"] : [])];
  if (!S1.includes(albOn)) albOn = onlar.length ? onlar[onlar.length - 1] : S1[0];
  const L = albOn === "aile" ? aileA : albOn === "fav" ? A.filter((f) => f.fav) : A.filter((f) => Math.floor(f.y / 10) === albOn), i = S1.indexOf(albOn), git = (d) => act(() => { albOn = d; ses("tik"); sayfaCiz(); });
  return { b: "Fotoğraf albümü", cls: "yr yr-anilar", tabela: ["Fotoğraf albümü", `${A.length} fotoğraf`, "kamera"], h: `<div class="al-s yatay" role="group" aria-label="Bölümler">${S1.map((d) => `<button class="${d === albOn ? "on" : ""}" aria-pressed="${d === albOn}" data-a="${git(d)}">${albOnAd(d)}</button>`).join("")}</div>
    <div class="al-y"><h3>${albOnAd(albOn)}</h3><div class="al-g">${L.map((f) => albKare(f, () => sayfaAc(() => albFotoSayfasi(f)))).join("") || "<p>Bu sayfa boş.</p>"}</div></div>
    <div class="al-c"><button data-a="${git(S1[i - 1])}"${i <= 0 ? " disabled" : ""}>Önceki sayfa</button><button data-a="${git(S1[i + 1])}"${i >= S1.length - 1 ? " disabled" : ""}>Sonraki sayfa</button></div>
    ${S.olu || S.yas < 6 ? "" : `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { albCek = { kis: [], yer: "park" }; sayfaAc(cekSayfasi); })}"${S.bu.foto || S.hapis ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Fotoğraf çek</b><small>${S.hapis ? "Buraya kamera sokamazsın" : S.bu.foto ? "Bu yılki pozunu verdin" : "Yılda bir kez, istediğin kişiyle"}</small></span></button></div>`}`,
    bagla: (el) => { const o = el.querySelector(".al-s .on"); if (o) o.parentNode.scrollLeft = o.offsetLeft - 40; } };
}
function albFotoSayfasi(f) {
  const benim = !!(S.alb && S.alb.f.includes(f)), aileden = !benim; if (!benim && !(S.aileAlbum || []).includes(f)) return albumSayfasi();
  return { b: f.t, cls: "yr yr-anilar", tabela: [f.t, `${f.yil || S.dogum + f.y}, ${f.y} yaş`, "kamera"], h: `<figure class="al-b"><span>${albCiz(f)}</span><figcaption><b>${esc(f.not || f.t)}</b><small>${esc(f.n || "")}</small></figcaption></figure><p class="not">${albKunye(f) ? `${esc(albKunye(f))}. Bütün kaynaklar Menü, Hakkında bölümünde.` : `Fotoğrafta: ${f.kis.map((k) => (k.a === S.ad && benim ? "sen" : esc(k.a))).join(", ")}`}</p>
    ${aileden || S.olu ? "" : `<label class="al-n"><span>Altına ne yazalım?</span><input maxlength="42" value="${esc(f.not || "")}" placeholder="${esc(f.t)}" autocomplete="off"></label>`}
    <div class="al-t">${aileden || S.olu ? "" : `<button aria-pressed="${!!f.fav}" class="${f.fav ? "on" : ""}" data-a="${act(() => { f.fav = f.fav ? 0 : 1; ses("tik"); kaydet(); sayfaCiz(true); })}">${f.fav ? "Sevdiklerinde" : "Sevdiklerine ekle"}</button>`}<button class="ana" data-a="${act(() => albPaylas(f))}">${navigator.share ? "Paylaş" : "Resmi indir"}</button></div>
    ${aileden || S.olu ? "" : '<p class="not">Sevdiklerine eklediğin fotoğraflar, hayata çocuğunla devam edersen onun albümüne geçer.</p>'}`,
    bagla: (el) => { const I = el.querySelector(".al-n input"); if (I) I.onchange = () => { f.not = I.value.trim(); kaydet(); sayfaCiz(true); }; } };
}
async function albPaylas(f) {
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1060; const c = cv.getContext("2d"); c.fillStyle = "#fbf9f4"; c.fillRect(0, 0, 1080, 1060);
  try { c.drawImage(await svgResim(await otoGom(() => albCiz(f, 960)).then((s) => (/data-b3k/.test(s) ? b3SvgHazir(() => albCiz(f, 960)) : s))), 60, 60, 960, 720); } catch (e) { return sor({ b: "Resim hazırlanamadı", m: "Tarayıcın bu fotoğrafı resme çeviremedi.", s: [{ a: "Tamam", direkt: true, f: () => {} }] }); }
  c.fillStyle = "#2a2520"; c.textAlign = "center"; let fs = 58; const ad = f.not || f.t; do { c.font = `800 ${fs}px ${KART_FONT}`; fs -= 2; } while (c.measureText(ad).width > 940 && fs > 26);
  c.fillText(ad, 540, 880); c.fillStyle = "#6b6157"; c.font = `600 34px ${KART_FONT}`; c.fillText(`${f.sahip || `${S.ad} ${S.soyad}`}, ${f.yil || S.dogum + f.y}`, 540, 940); c.font = `700 26px ${KART_FONT}`; c.fillText("Ömür", 540, 1006); if (albKunye(f)) { c.font = `500 19px ${KART_FONT}`; c.fillText(`${albKunye(f)}. Kırpıldı.`, 540, 1040, 1000); }
  const dosya = `omur-${f.yil || S.dogum + f.y}-${f.i}.png`, url = cv.toDataURL("image/png"), indir = () => { const a = document.createElement("a"); a.href = url; a.download = dosya; document.body.appendChild(a); a.click(); a.remove(); };
  if (!navigator.share) return indir();
  try { const b = await new Promise((ok) => cv.toBlob(ok, "image/png")), F = new File([b], dosya, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [F] })) { await navigator.share({ files: [F], title: ad }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  indir();
}
function cekSayfasi() {
  const C = albCek; if (!C || S.bu.foto || S.olu) return albumSayfasi();
  const K = S.kisiler.filter((p) => p.canli && p.gor && ["anne", "baba", "kardes", "es", "nisanli", "sevgili", "cocuk", "arkadas"].includes(p.tip) && p.yakinlik >= 30 && !p.yurtdisi).sort((a, b) => b.yakinlik - a.yakinlik).slice(0, 12), sc = K.filter((p) => C.kis.includes(p.id));
  const kare = { i: 0, y: S.yas, s: C.yer, t: "Hatıra", kis: [albBen(S.yas), ...sc.map((p) => albKopya(p))] };
  return { b: "Fotoğraf çek", cls: "yr yr-anilar", tabela: ["Fotoğraf çek", "Kadrajı sen kur", "kamera"], h: `<div class="al-v"><div>${albCiz(kare)}</div><i></i><i></i><i></i><i></i></div>
    <h3>Nerede?</h3><div class="kf-sek">${[["park", "Park"], ["deniz", "Sahil"], ["oda", "Ev"], ["studyo", "Stüdyo"]].map(([k, a]) => `<button class="${C.yer === k ? "on" : ""}" aria-pressed="${C.yer === k}" data-a="${act(() => { C.yer = k; ses("tik"); sayfaCiz(true); })}">${a}</button>`).join("")}</div>
    <h3>Yanında kim olsun?</h3>${K.length ? `<div class="al-p">${K.map((p) => { const v = C.kis.includes(p.id); return `<button class="${v ? "on" : ""}" aria-pressed="${v}" data-a="${act(() => { if (v) C.kis = C.kis.filter((x) => x !== p.id); else if (C.kis.length < 4) C.kis.push(p.id); ses("tik"); sayfaCiz(true); })}"><span>${avatar(p.gor, p.yas, p.cins)}</span><b>${esc(p.ad)}</b><small>${iliskiAd(p)}</small></button>`; }).join("")}</div>` : '<p class="not">Şu an poz verecek kadar yakın kimsen yok. Tek başına da güzel çıkarsın.</p>'}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (S.bu.foto) return; S.bu.foto = 1; const ad = sc.map((p) => p.ad); albEkle(S.yas, C.yer, ad.length ? `${ad.join(", ")} ve sen`.replace(/^(.*), (\S+) ve sen$/, "$1, $2 ve sen") : "Kendi pozun", { park: "Parkta", deniz: "Sahilde", oda: "Evde", studyo: "Stüdyoda" }[C.yer] + ` çekildi`, kare.kis); albOn = Math.floor(S.yas / 10); albCek = null; if (yigin.length > 1) yigin.pop(); yap(() => { st("mutluluk", 2 + Math.min(3, sc.length)); sc.forEach((p) => yakin(p, 3)); return { b: "Gülümse!", m: ad.length ? sec([`Üçüncü denemede herkesin gözü açık çıktı. Fotoğraf albüme girdi.`, `${sec(ad)} tam çekerken bir şaka yaptı, en güzel gülüşünüz o oldu.`]) : "Zamanlayıcıyı kurup koştun. Fotoğraf albüme girdi.", t: "iyi" }; }); })}"><span class="st-m"><b>Çek</b></span></button></div>` };
}
KUR_KANCA.push(() => { albOn = null; albCek = null; });

/* menüde, ölüm ekranında ve sonraki kuşakta albüm */
const _menuAlb = menuSayfasi;
menuSayfasi = function () { albTara(); const r = _menuAlb(), s = satir({ a: "Fotoğraf albümü", d: `${S.alb ? S.alb.f.length : 0} fotoğraf`, f: () => sayfaAc(albumSayfasi) }); const t = document.createElement("template"); t.innerHTML = r.h; const b = t.content.querySelector("[data-a]"); b.insertAdjacentHTML("afterend", s); const k = document.createElement("div"); k.append(t.content); r.h = k.innerHTML; return r; };
const _olumAlb = olumEkrani;
olumEkrani = function () {
  _olumAlb(); document.body.classList.remove("alb-ust"); const t = $("olum").querySelector(".tuslar");
  if (t && S.alb && S.alb.f.length) t.insertAdjacentHTML("afterbegin", `<button class="btn alb-btn" data-a="${act(() => { document.body.classList.add("alb-ust"); albOn = null; sayfaAc(albumSayfasi, true); })}">Fotoğraf albümüne bak</button>`);
};
const _devamAlb = devam;
devam = function (c) {
  const e = S, A = e.alb ? e.alb.f : [], fav = A.filter((f) => f.fav), sec1 = (fav.length ? fav : A.filter((f) => ["dugun", "hastane", "studyo", "mezun"].includes(f.s))).slice(-10).map((f) => ({ ...f, eski: 1, yil: e.dogum + f.y, sahip: `${e.ad} ${e.soyad}`, fav: 0 }));
  _devamAlb(c); document.body.classList.remove("alb-ust"); S.aileAlbum = [...(e.aileAlbum || []), ...sec1].slice(-24); kaydet();
};
