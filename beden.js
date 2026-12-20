"use strict";
/* Beden ve alışkanlıklar: boy, kilo, beden kitle indeksi, uyku, alkol, sigara, spor üyeliği, diyet.
   Etkileri yıllar içinde sağlığa, mutluluğa, işe ve portreye yansır. */

const GECE_ISLERI = ["doktor", "hemsire", "anestezi", "guvenlik", "polis", "otel", "taksi"];
const MASA_ISLERI = ["yazilimci", "muhasebe", "bankaci", "cagri", "memur", "zabit", "avukat", "hakim", "taksi", "gazeteci", "yazar", "akademisyen", "icerik"];
const HAREKETLI_ISLER = ["insaat", "kurye", "garson", "futbolcu", "antrenor", "fabrika", "asci", "otel"];

function bedenUret(s) {
  const E = s.cins === "E";
  const hedef = Math.round((E ? 176 : 163) + (Math.random() + Math.random() + Math.random() - 1.5) * 9);
  const b = { hedef, boy: 0, kilo: 0, uyku: 72, alkol: 0, spor: false, diyet: 0, sigaraYil: 0, ofs: Math.round((Math.random() * 3.4 - 1.4) * 10) / 10 };
  bedenBoy(b, s.yas);
  const vki = cocukVki(s.yas) + b.ofs + (s.yas >= 18 ? Math.random() * 1.5 + Math.max(0, s.yas - 30) * 0.06 : 0);
  b.kilo = Math.round(vki * (b.boy / 100) ** 2 * 10) / 10;
  return b;
}
function bedenBoy(b, yas) {
  const oran = yas >= 18 ? 1 : yas <= 0 ? 0.3 : 0.3 + 0.7 * Math.min(1, yas / 17) ** 0.85;
  b.boy = Math.round(b.hedef * oran * (yas > 70 ? 1 - (yas - 70) * 0.002 : 1));
}
/* Çocukların yaşa göre olağan beden kitle indeksi (yaklaşık). */
const cocukVki = (y) => (y <= 5 ? 15.8 : y >= 18 ? 21.3 : 15.4 + (y - 5) * 0.45);
const vkiHesap = (b) => (b && b.boy ? b.kilo / (b.boy / 100) ** 2 : 22);
function vkiDurum(v, yas) {
  if (yas < 13) return v < 14 ? "Zayıf" : v > 21 ? "Kilolu" : "Normal";
  return v < 18.5 ? "Zayıf" : v < 25 ? "Normal" : v < 30 ? "Fazla kilolu" : v < 35 ? "Obez" : "İleri derece obez";
}
const uykuDurum = (u) => (u >= 75 ? "Düzenli" : u >= 55 ? "Yeterli" : u >= 35 ? "Az uyuyorsun" : "Uykusuz");
const alkolDurum = (a) => (a <= 5 ? "İçmiyorsun" : a < 25 ? "Ara sıra" : a < 50 ? "Sık içiyorsun" : "Bağımlılık");

function bedenYili() {
  const b = S.beden;
  if (!b) return;
  const y = S.yas, i = S.is && !S.is.yarim ? S.is.id : null;
  const eskiBoy = b.boy;
  bedenBoy(b, y);
  if (y < 18) {
    const hedefK = (cocukVki(y) + (b.ofs || 0)) * (b.boy / 100) ** 2;
    b.kilo = Math.round(Math.max(b.kilo * (b.boy / Math.max(1, eskiBoy)) ** 2 * 0.98, b.kilo + (hedefK - b.kilo) * 0.6 + rnd(-6, 8) / 10) * 10) / 10;
  }
  /* ---- uyku ---- */
  let u = 76;
  if (canli("cocuk").some((c) => c.yas <= 1)) u -= 24;
  if (i && GECE_ISLERI.includes(i)) u -= 14;
  if (S.st.mutluluk < 35) u -= 10;
  if (S.ruh && S.ruh.stres >= 65) u -= 8;
  if (b.alkol >= 40) u -= 10;
  if (b.spor) u += 8;
  if (y >= 65) u -= 8;
  if (y < 18) u += 6;
  if (S.bu.uykuDuzen) u += 16;
  b.uyku = kis(Math.round(u + rnd(-6, 6)));
  /* ---- kilo (yetişkin) ---- */
  if (y >= 18) {
    const v = vkiHesap(b);
    let d = 0;
    if (y >= 25 && y <= 58) d += 0.3; else if (y > 72) d -= 0.8; else if (y > 62) d -= 0.4;
    if (b.spor) d += v > 23 ? -2.6 : v < 21 ? 0.8 : -0.2;
    if (b.diyet) d -= v > 21 ? 4.5 : 1;
    if (S.st.mutluluk < 35) d += 1.1;
    if (b.uyku < 45) d += 0.8;
    if (b.alkol >= 40) d += 1;
    if (i && MASA_ISLERI.includes(i)) d += 0.6;
    if (i && HAREKETLI_ISLER.includes(i)) d -= 0.6;
    if (S.bu.sigaraBirakti) d += 2.5;
    if (S.hastalik.some((h) => h.id === "kanser")) d -= 3;
    if (S.hapis) d -= 0.5;
    d -= Math.max(0, v - 26) * 0.25; // vücut bir yerden sonra dengeye oturur
    if (v < 19.5) d += 0.6;
    d += rnd(-15, 15) / 10;
    b.kilo = Math.max(38, Math.round((b.kilo + d) * 10) / 10);
  }
  b.diyet = 0;
  if (b.spor) { st("saglik", 2); if (y < 60) st("gorunus", 1); if (S.para < 0) { b.spor = false; kayit("Paran kalmayınca spor salonu üyeliğin bitti.", "kotu"); } }
  /* ---- alışkanlıklar ---- */
  if (S.bayrak.sigara) b.sigaraYil = (b.sigaraYil || 0) + 1;
  if (!S.bu.icti) b.alkol = Math.max(0, b.alkol - (b.alkol >= 50 ? 1 : 4));
  /* ---- etkiler ---- */
  const v = vkiHesap(b);
  if (y >= 18) {
    if (v >= 30) { st("saglik", -(v >= 35 ? 3 : 2)); if (sans(v >= 35 ? 0.09 : 0.05)) yeniTeshis(sec(["diyabet", "tansiyon"])); if (y >= 45 && sans(0.025)) yeniTeshis("kalp"); }
    if (v >= 28) st("gorunus", -1);
    if (v < 18) { st("saglik", -1); st("gorunus", -1); }
    if (v >= 20 && v < 25 && b.spor) st("gorunus", 1);
  }
  if (b.uyku < 40) { st("saglik", -2); st("mutluluk", -2); if (S.is) S.is.perf = kis(S.is.perf - 3); }
  else if (b.uyku >= 75) st("saglik", 1);
  if (b.alkol >= 50) {
    st("saglik", -3); st("mutluluk", -2);
    if (S.is && !S.is.yarim) S.is.perf = kis(S.is.perf - 6);
    [...canli("es"), ...canli("sevgili")].forEach((p) => yakin(p, -6));
    if (y >= 35 && sans(0.04)) yeniTeshis(sec(["kalp", "tansiyon"]));
    kayit(sec(["İçki hayatının merkezine oturdu; sabahları elin titriyor.", "Bu yıl da her akşam içtin. Yakınların endişeli.", "Alkol yüzünden işe geç kaldığın günler çoğaldı."]), "kotu");
  }
  if ((b.sigaraYil || 0) >= 20 && sans(0.03)) yeniTeshis("bronsit");
}
function yeniTeshis(id) {
  if (!hastalikEkle(id)) return;
  const h = S.hastalik.find((x) => x.id === id);
  kayit(h.bilinen ? `${hastalikAd(id)} teşhisi kondu.` : "Son zamanlarda kendini halsiz hissediyorsun.", "kotu");
}

function bedenOzet() {
  const b = S.beden;
  return `${NF1.format(b.kilo)} kg · ${vkiDurum(vkiHesap(b), S.yas).toLocaleLowerCase("tr")} · ${uykuDurum(b.uyku).toLocaleLowerCase("tr")}`;
}
/* Portre için: beden kitle indeksi ve yorgunluk. */
function bedenPortre() {
  const b = S.beden;
  if (!b) return {};
  return { vki: vkiHesap(b), yorgun: b.uyku < 42 || b.alkol >= 50 };
}

/* ---- sayfa ---- */
function bedenSayfasi() {
  const b = S.beden, v = vkiHesap(b), y = S.yas;
  const spUcret = fx(15000), dytUcret = fx(9000);
  const kutu = (a, d, c) => `<div><span class="etiket">${a}</span><b${c ? ` class="${c}"` : ""}>${d}</b></div>`;
  const vD = vkiDurum(v, y);
  let h = `<div class="beden-kart">${kutu("Boy", `${b.boy} cm`)}${kutu("Kilo", `${NF1.format(b.kilo)} kg`)}${kutu("Beden kitle indeksi", `${NF1.format(v)} · ${vD}`, vD === "Normal" ? "iyi" : vD.includes("obez") || vD === "Obez" ? "kotu" : "orta")}${kutu("Uyku", uykuDurum(b.uyku), b.uyku < 40 ? "kotu" : b.uyku < 55 ? "orta" : "iyi")}${kutu("Alkol", alkolDurum(b.alkol), b.alkol >= 50 ? "kotu" : b.alkol >= 25 ? "orta" : "")}${kutu("Sigara", S.bayrak.sigara ? `${b.sigaraYil || 0} yıldır içiyorsun` : b.sigaraYil ? "Bıraktın" : "İçmiyorsun", S.bayrak.sigara ? "kotu" : "")}</div>`;
  h += `<p class="not">Normal kilo aralığın ${NF1.format(18.5 * (b.boy / 100) ** 2)}–${NF1.format(24.9 * (b.boy / 100) ** 2)} kg. Kilo, uyku ve alışkanlıklar her yıl sağlığına ve görünüşüne yansır.</p>`;
  const L = [];
  if (y >= 14) L.push(b.spor
    ? satir({ a: "Spor salonu üyeliğini iptal et", d: `Üyesin · yılda ${tl(spUcret)}`, f: () => yap(() => { b.spor = false; return "Spor salonu üyeliğini iptal ettin. Spor çantan dolabın dibine gitti."; }) })
    : satir({ a: "Spor salonuna üye ol", d: `Yılda ${tl(spUcret)} · her yıl kilo verdirir, uykuyu düzeltir`, kapali: S.para < spUcret ? "Paran yetmiyor" : null, f: () => yap(() => { b.spor = true; st("saglik", 2); st("mutluluk", 2); return "Spor salonuna üye oldun. İlk hafta her yerin ağrıdı."; }) }));
  if (y >= 14) L.push(satir({ a: "Diyete başla", d: "Bu yıl kilo verirsin; biraz huysuzlaşırsın", kapali: b.diyet ? "Bu yıl diyettesin" : null, f: () => yap(() => { b.diyet = 1; st("mutluluk", -2); return sec(["Ekmeği bıraktın, akşam altıdan sonra yemiyorsun.", "Şekeri hayatından çıkardın; ilk hafta herkese kızdın.", "Porsiyonlarını küçülttün, salatayla dost oldun."]); }) }));
  if (y >= 16 && v >= 27) L.push(satir({ a: "Diyetisyene git", d: `${tl(dytUcret)} · daha etkili`, kapali: S.para < dytUcret ? "Paran yetmiyor" : b.diyet ? "Bu yıl diyettesin" : null, f: () => yap(() => { para(-dytUcret); b.diyet = 1; b.kilo = Math.round((b.kilo - rnd(2, 5)) * 10) / 10; st("saglik", 2); return "Diyetisyen sana bir beslenme planı verdi; tartıda ilk kilolar gitti."; }) }));
  if (y >= 12) L.push(satir({ a: "Uyku düzenine dikkat et", d: "Ekranı erken kapat, aynı saatte yat", kapali: S.bu.uykuDuzen ? "Bu yıl dikkat ediyorsun" : null, f: () => yap(() => { S.bu.uykuDuzen = 1; b.uyku = kis(b.uyku + 12); st("mutluluk", 2); return "Telefonu yatak odasından çıkardın. Sabahları dinlenmiş uyanıyorsun."; }) }));
  if (y >= 18) L.push(satir({ a: "Bir şeyler iç", d: "Keyif verir ama alışkanlık yapar", f: () => yap(() => { const f = azal("icki"); S.bu.icti = 1; b.alkol = Math.min(100, b.alkol + (f ? 9 : 14)); st("mutluluk", Math.round(rnd(2, 5) * (f || 0.2))); st("saglik", -1); return sec(["Akşam arkadaşlarla rakı masasına oturdun.", "Maç izlerken birkaç bira içtin.", "Yemekte bir kadeh şarap içtin."]); }) }));
  if (b.alkol >= 25) L.push(satir({ a: "İçkiyi bırak", d: "Kendi başına", kapali: S.bu.alkolBirak ? "Bu yıl zaten denedin" : null, f: () => yap(() => { S.bu.alkolBirak = 1; if (sans(b.alkol >= 50 ? 0.2 : 0.55)) { b.alkol = 0; st("saglik", 4); st("mutluluk", 3); return { m: "İçkiyi bıraktın. Sabahları başın ağrımıyor.", t: "iyi" }; } st("mutluluk", -3); return "Bir ay dayandın, sonra bir düğünde yeniden başladın."; }) }));
  if (b.alkol >= 50) L.push(satir({ a: "Bağımlılık tedavisi gör", d: "Devlet hastanesinde ücretsiz · birkaç hafta yatış", kapali: S.bu.alkolTedavi ? "Bu yıl tedavi gördün" : null, f: () => yap(() => { S.bu.alkolTedavi = 1; if (S.is && !S.is.yarim) S.is.perf = kis(S.is.perf - 8); if (sans(0.6)) { b.alkol = 5; st("saglik", 6); st("mutluluk", 5); [...canli("es"), ...canli("anne"), ...canli("baba"), ...canli("cocuk")].forEach((p) => yakin(p, 8)); return { m: "Bağımlılık tedavisini tamamladın. Ailen hastane çıkışında seni bekliyordu.", t: "iyi" }; } return "Tedaviyi yarıda bıraktın. Bir dahaki sefere daha hazır olacaksın."; }) }));
  if (S.bayrak.sigara) {
    L.push(satir({ a: "Sigarayı bırak", d: "Kendi başına", kapali: S.bu.sigbirak ? "Bu yıl zaten denedin" : null, f: () => yap(() => sigaraBirak(0.3)) }));
    L.push(satir({ a: "Sigara bırakma polikliniği", d: "Ücretsiz · ilaç ve takip", kapali: S.bu.sigbirak ? "Bu yıl zaten denedin" : null, f: () => yap(() => sigaraBirak(0.55)) }));
  }
  h += bolum("Ne yapmak istersin?", L.join(""));
  return { b: "Beden ve alışkanlıklar", h };
}
function sigaraBirak(p) {
  S.bu.sigbirak = 1;
  if (sans(p)) { S.bayrak.sigara = 0; S.bu.sigaraBirakti = 1; st("saglik", 4); return { m: "Sigarayı bıraktın! Merdivenleri artık nefes nefese çıkmıyorsun. Ama tatlıya düşkünlüğün arttı.", t: "iyi" }; }
  st("mutluluk", -3);
  return "Üç hafta dayandın, sonra bir çay ocağında yeniden başladın.";
}

/* ---- olaylar ---- */
const bdn = (s) => s.beden || { kilo: 70, boy: 170, uyku: 70, alkol: 0 };
OLAYLAR.push(
  { id: "b-kilo-laf", w: 2, k: (s) => s.yas >= 18 && vkiHesap(bdn(s)) >= 29 && (canli("anne").length || canli("baba").length), f: () => { st("mutluluk", -2); return sec(["Bayramda teyzen yanaklarını sıkıp \"Maşallah, serpilmişsin\" dedi.", "Eski kotun artık belinde kapanmıyor.", "Doktor tahlil sonuçlarına bakıp kilo vermen gerektiğini söyledi."]); } },
  { id: "b-horlama", w: 1.5, k: (s) => vkiHesap(bdn(s)) >= 30 && canli("es").length, b: "Horlama", m: () => "Eşin, gece horlamandan uyuyamadığını ve bazen nefesinin durduğunu söylüyor.", s: [
    { a: "Uyku testine gir", f: () => { para(-fx(4000)); S.beden.uyku = kis(S.beden.uyku + 15); st("saglik", 3); return "Uyku testinde uyku apnesi çıktı. Cihazla uyumaya başladın; sabahları zinde uyanıyorsun."; } },
    { a: "Abartıyorsun", f: () => { const e = canli("es")[0]; yakin(e, -5); return "Eşin yastığını alıp salona taşındı."; } },
  ] },
  { id: "b-maraton", w: 1.2, k: (s) => bdn(s).spor && s.yas >= 18 && s.yas <= 60 && vkiHesap(bdn(s)) < 26, f: () => { st("mutluluk", 7); st("saglik", 2); return { m: sec(["Şehir maratonunun 10 kilometrelik parkurunu bitirdin; madalyanı duvara astın.", "Spor salonunda ilk kez kendi kilon kadar ağırlık kaldırdın.", "Haftasonu bisikletle 60 kilometre pedal çevirdin."]), t: "iyi" }; } },
  { id: "b-icki-davet", w: 2, k: (s) => s.yas >= 18 && s.is && !s.is.yarim && bdn(s).alkol < 50, b: "İş çıkışı", m: "İş arkadaşların mesai sonrası meyhaneye gidiyor. \"Hadi, bir tek atarız\" diyorlar.", s: [
    { a: "Katıl", f: () => { S.bu.icti = 1; S.beden.alkol = Math.min(100, S.beden.alkol + 10); st("mutluluk", 4); if (S.is) S.is.perf = kis(S.is.perf + 2); return "Gece uzadı, müdürünle bile kadeh tokuşturdun."; } },
    { a: "Sadece yemek yerim", f: () => { st("mutluluk", 2); return "Masada oturdun, ayran içtin; kimse bir şey demedi."; } },
    { a: "Eve gideceğim", f: () => "Eve gidip erkenden yattın." },
  ] },
  { id: "b-alkol-esi", w: 2.5, k: (s) => bdn(s).alkol >= 50 && canli("es").length, b: "Ya içki ya ben", m: () => `${canli("es")[0].ad}, bavulunu kapının önüne koydu: \"Ya içkiyi bırakırsın ya da ben giderim.\"`, s: [
    { a: "Tedaviye başlayacağım", f: () => { const e = canli("es")[0]; if (sans(0.55)) { S.beden.alkol = 5; yakin(e, 15); st("saglik", 5); return { m: "Tedaviye başladın ve bu kez bıraktın. Eşin her kontrolde yanındaydı.", t: "iyi" }; } yakin(e, -10); return { m: "Tedaviye başladın ama iki ay sonra yeniden içtin.", t: "kotu" }; } },
    { a: "Abartıyorsun", f: () => { const e = canli("es")[0]; yakin(e, -25); if (e.yakinlik < 30) { bosan(e, true); return null; } return "Kapıyı çarpıp gitti; birkaç gün sonra döndü ama aranız buz gibi."; } },
  ] },
  { id: "b-alkol-trafik", w: 1.5, k: (s) => bdn(s).alkol >= 40 && s.ehliyet && s.varlik.some((v) => v.tip === "araba"), f: () => { if (sans(0.35)) { st("saglik", -rnd(10, 25)); para(-fx(80000)); S.ehliyet = false; return { m: "Alkollü araç kullanırken kaza yaptın. Ehliyetine el konuldu, araban hurdaya döndü.", t: "kotu" }; } para(-fx(25000)); S.ehliyet = false; return { m: "Yol kontrolünde alkollü yakalandın; ehliyetine altı ay el konuldu, ağır ceza yedin.", t: "kotu" }; } },
  { id: "b-uykusuz", w: 2, k: (s) => bdn(s).uyku < 38 && s.yas >= 16, f: () => { if (S.is) S.is.perf = kis(S.is.perf - 4); st("mutluluk", -2); return sec(["Toplantının ortasında uyuyakaldın.", "Sabah alarmı duymadın; bir saat geç kaldın.", "Gözlerinin altındaki morluklar için herkes \"Hasta mısın?\" diye soruyor."]); } },
  { id: "b-kilo-verdi", w: 1.5, k: (s) => bdn(s).spor && vkiHesap(bdn(s)) < 25 && s.yas >= 25, f: () => { st("gorunus", 2); st("mutluluk", 4); return "Eski fotoğraflarına bakan arkadaşların \"Ne yaptın böyle, gençleşmişsin\" dedi."; } },
);
