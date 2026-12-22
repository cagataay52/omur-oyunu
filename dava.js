"use strict";
/* Boşanma davası: avukat, duruşmalar, mal paylaşımı, nafaka, velayet ve hafta sonu görüşmeleri.
   Durum: S.dava = { pid, o (dava kimden), ay, mal, vel, naf, oturum, avk, kul[], teklif, not }, S.nafaka = [{ pid, cid, n, yil, yon }],
   çocukta c.velayet = "ben" | "es" | "ortak", c.eb = diğer ebeveynin kimliği */

const DV_OTURUM = 3;
const dvEs = () => (S.dava ? kisi(S.dava.pid) : null);
/* velayeti konuşulacak çocuklar: bu evlilikten, 18 yaşından küçük */
const dvCocuk = (pid) => canli("cocuk").filter((c) => c.yas < 18 && (c.eb == null || c.eb === pid) && (c.ebev == null || c.ebev === pid));
/* evlilikte edinilen mallar (bugünün parasıyla). Evlilik öncesi mallar ve mal ayrılığı sözleşmesi dışarıda kalır */
function dvMal(p) {
  if (p.sozlesme) return { nakit: 0, mallar: [], borc: 0, top: 0 };
  const evY = p.evYil == null ? -1e9 : p.evYil, mallar = S.varlik.filter((v) => ["ev", "araba"].includes(v.tip) && v.yil >= evY && !v.miras);
  const nakit = Math.max(0, S.para) + Math.max(0, S.mevduat || 0) + Math.max(0, S.fon || 0), ev = mallar.reduce((t, v) => t + v.deger * S.fiyat, 0);
  const borc = mallar.length ? S.krediler.filter((k) => ["konut", "tasit"].includes(k.tur)).reduce((t, k) => t + krediKalan(k), 0) : 0;
  return { nakit, mallar, borc, top: Math.max(0, Math.round(nakit + ev - borc)) };
}
const dvGelirim = () => ((S.is ? S.is.maas : 0) + (S.emekli ? S.emekli.maas : 0));
const YIL_ES = () => { const p = canli("es")[0]; if (p && p.evYil == null) p.evYil = yrYil(); };
YIL_KANCA.push(YIL_ES);
const _bebekDava = bebekDogdu;
bebekDogdu = function (es) { const c = _bebekDava.apply(this, arguments); if (es && es.id && ["es", "sevgili"].includes(es.tip)) c.eb = es.id; return c; };

/* bosan (oyun.js) evliliği bitirir; paylaşım, nafaka ve velayet burada belirlenir */
function davaAc(p, o) {
  if (S.dava) davaKarar(true);
  const C = dvCocuk(p.id), M = dvMal(p), fark = Math.abs(dvGelirim() - (p.maas || 0)) > 25000;
  C.forEach((c) => { c.eb = p.id; });
  if (!C.length && M.top < fx(60000) && !fark) return kayit("Paylaşacak bir şeyiniz yoktu; tek celsede boşandınız.");
  const yk = C.length ? C.reduce((t, c) => t + c.yakinlik, 0) / C.length : 50, kus = p.kusur ? -12 : 0;
  S.dava = { pid: p.id, o: o ? 1 : 0, oturum: 0, avk: 0, kul: [], sabir: 2, mal: kis(50 + kus / 2 + (o ? -3 : 0)), naf: kis(50 + kus), vel: kis(50 + (yk - 62) / 2 + kus / 2 + (S.is || S.emekli ? 4 : -4) - (S.hapis ? 45 : 0) - (S.sabika ? 6 : 0) - (S.beden && S.beden.alkol >= 50 ? 12 : 0) - (S.kumar && S.kumar.bag >= 45 ? 10 : 0)),
    not: o ? `${p.ad} dilekçesini verdi. Sıra senin savunmanda.` : "Dilekçeni verdin. Mübaşir adınızı okuyunca salona gireceksiniz." };
  const c2 = C.length ? ` ${C.length > 1 ? C.length + " çocuğunuzun" : ek(C[0].ad, "in")} velayeti de bu davada belli olacak.` : "";
  dlgEkle({ b: "Boşanma davası", m: `${o ? `${p.ad} boşanma davası açtı.` : `${p.ad} ile boşanma davanız başladı.`}${M.top ? ` Paylaşılacak mal varlığı yaklaşık ${tl(M.top)}.` : ""}${c2}`, s: [
    { a: "Dava dosyasını aç", d: "Avukat tut, duruşmalara gir ya da anlaş", ana: true, direkt: true, f: () => sayfaAc(davaSayfasi, true) },
    { a: "Hâkim karar versin", d: "Hiçbir şey yapmadan sonucu bekle", direkt: true, f: () => { davaKarar(); kaydet(); ciz(); } }] });
}

const DV_AVUKAT = [["Kendin savun", 0, 0, "Ücretsiz"], ["Genç bir avukat", 45000, 5, "İşine asılır, tecrübesi az"], ["Deneyimli boşanma avukatı", 160000, 10, "Dosyanın her satırını bilir"], ["Ünlü avukat", 600000, 16, "Karşı taraf adını duyunca geriler"]];
const DV_HAMLE = [
  { id: "tanik", ad: "Tanık dinlet", d: "Komşular ve ailen konuşsun", f: (D) => { const n = rnd(-3, 12); D.vel += n; D.naf += n / 2; return n >= 0 ? "Üst kat komşunuz çocuklara nasıl baktığını tek tek anlattı. Hâkim not aldı." : "Tanığın heyecanlanıp kendi boşanmasını anlatmaya başladı."; } },
  { id: "banka", ad: "Banka kayıtlarını sun", d: "Mal paylaşımını etkiler", f: (D) => { const n = rnd(2, 12); D.mal += n; return "Birikimlerin çoğunun senin maaşından geldiği kayıtlardan görüldü."; } },
  { id: "ev", ad: "Çocuğun odasını göster", d: "Uzman eve gelip rapor yazar", coc: 1, f: (D) => { const n = Math.round((evKonfor() - 35) / 4) + rnd(0, 6); D.vel += n; return n >= 6 ? "Uzman çalışma masasını, kitapları ve duvardaki resimleri rapora yazdı: \"Çocuk için uygun ortam.\"" : "Uzman eve şöyle bir baktı ve raporuna \"eksikler var\" yazdı."; } },
  { id: "sucla", ad: "Karşı tarafı suçla", d: "Geri tepebilir", f: (D, p) => { yakin(p, -20); if (sans(0.45)) { D.naf += 12; D.mal += 6; D.vel += 5; return `${ek(p.ad, "in")} mesajlarını dosyaya koydun. Hâkim uzun uzun okudu.`; } D.naf -= 9; D.vel -= 9; return "Hâkim gözlüğünün üstünden baktı: \"Burası kavga yeri değil.\""; } },
  { id: "sakin", ad: "Sakin ve saygılı konuş", d: "Uzlaşma ihtimali artar", f: (D, p) => { yakin(p, 14); D.vel += 4; D.sabir++; D.uz = (D.uz || 0) + 0.2; return `${p.ad} ilk kez başını kaldırıp sana baktı. Salonda ses yükselmedi.`; } },
  { id: "is", ad: "Gelirini ve iş düzenini anlat", d: "Nafaka ve velayeti etkiler", f: (D) => { if (S.is || S.emekli) { D.vel += 6; D.naf += 5; return "Mesai saatlerini, izin günlerini ve bütçeni tek sayfada sundun."; } D.vel -= 3; D.naf += 8; return "İşsiz olduğunu söyledin. Hâkim bunu nafaka için not etti ama velayet için başını salladı."; } },
];
const DV_ANLASMA = [
  { id: "adil", ad: "Her şey ortadan", d: "Mal yarı yarıya, ortak velayet", mal: 50, vel: "ortak", naf: 0, zor: 0.62 },
  { id: "cocuk", ad: "Çocuk bende, mal sende", d: "Velayet sende, malın %65'i onda", mal: 35, vel: "ben", naf: 0, zor: 0.5, coc: 1 },
  { id: "mal", ad: "Çocuk sende, mal bende", d: "Velayet onda, malın %60'ı sende, nafaka ödersin", mal: 60, vel: "es", naf: 1, zor: 0.6, coc: 1 },
  { id: "hepsi", ad: "Çocuk da mal da bende", d: "Kabul etmesi çok zor", mal: 65, vel: "ben", naf: 0, zor: 0.16 },
];
const dvVelAd = (v) => ({ ben: "Sende", es: "Onda", ortak: "Ortak" })[v];
/* nafaka: aylık, 2026 parasıyla. yon -1 sen ödersin, 1 sana ödenir */
function dvNafaka(p, C, naf, sadeceCocuk) {
  const L = [], g = dvGelirim(), e = p.maas || 22000, olc = 1 + (50 - naf) / 100;
  for (const c of C) if (c.velayet !== "ortak") { const ben = c.velayet === "ben"; L.push({ pid: p.id, cid: c.id, yon: ben ? 1 : -1, n: Math.round(Math.max(3500, (ben ? e : g) * 0.13) * (ben ? 2 - olc : olc) / 100) * 100, yil: 18 - c.yas }); }
  if (!sadeceCocuk && Math.abs(g - e) > 25000) { const ben = g > e; L.push({ pid: p.id, cid: null, yon: ben ? -1 : 1, n: Math.round(Math.abs(g - e) * 0.18 * (ben ? olc : 2 - olc) / 100) * 100, yil: kis(Math.round((yrYil() - (p.evYil ?? yrYil() - 5)) / 3), 2, 8) }); }
  return L;
}
function davaBitir(p, mal, velFn, naf, cocukNaf, bas) {
  const C = dvCocuk(p.id), M = dvMal(p), D = S.dava; S.dava = null;
  let pay = Math.round(M.top * (1 - mal / 100)), sat = [];
  const odenen = pay;
  if (pay > 0) {
    let n = Math.min(pay, Math.max(0, S.para)); para(-n); pay -= n;
    for (const k of ["mevduat", "fon"]) if (pay > 0 && S[k] > 0) { n = Math.min(pay, S[k]); S[k] -= n; pay -= n; }
    // nakit yetmezse evlilikte alınan mallar satılıp paylaşılır
    for (const v of M.mallar.slice().sort((a, b) => a.deger - b.deger)) { if (pay <= 0) break; const g = Math.round(v.deger * S.fiyat * 0.97); S.varlik = S.varlik.filter((x) => x !== v); sat.push(v.ad); para(g); if (v.tip === "ev" && !S.varlik.some((x) => x.tip === "ev")) { const K = S.krediler.filter((k) => k.tur === "konut"); for (const k of K) para(-Math.round(krediKalan(k))); S.krediler = S.krediler.filter((k) => k.tur !== "konut"); } tasitDenetle(); n = Math.min(pay, Math.max(0, S.para)); para(-n); pay -= n; }
    if (pay > 0) para(-pay);
  }
  for (const c of C) { c.velayet = velFn(c); if (c.velayet === "es") yakin(c, -5); }
  const L = dvNafaka(p, C, naf, cocukNaf); S.nafaka = (S.nafaka || []).filter((x) => x.pid !== p.id).concat(L);
  const ver = L.filter((x) => x.yon < 0).reduce((t, x) => t + x.n, 0), al = L.filter((x) => x.yon > 0).reduce((t, x) => t + x.n, 0);
  const m = [bas, odenen ? `Mal paylaşımında ${p.ad} ${tl(odenen)} aldı${sat.length ? ` (${sat.join(", ")} satıldı)` : ""}.` : M.top ? "" : "Paylaşılacak ortak mal çıkmadı.", ...C.map((c) => c.velayet === "ortak" ? `${ek(c.ad, "in")} velayeti ortak.` : c.velayet === "ben" ? `${ek(c.ad, "in")} velayeti sende.` : `${ek(c.ad, "in")} velayeti ${ek(p.ad, "de")}; hafta sonları göreceksin.`), ver ? `Ayda ${tl(fx(ver))} nafaka ödeyeceksin.` : "", al ? `Sana ayda ${tl(fx(al))} nafaka ödenecek.` : ""].filter(Boolean).join(" ");
  st("mutluluk", C.some((c) => c.velayet === "es") ? -9 : C.length ? 4 : 1);
  return { b: "Karar", m, t: C.some((c) => c.velayet === "es") ? "kotu" : "olay", D };
}
function davaKarar(sessiz) {
  const D = S.dava, p = dvEs(); if (!D) return; if (!p) { S.dava = null; return; }
  const v0 = D.vel + rnd(-6, 6), r = davaBitir(p, kis(Math.round(D.mal), 32, 68), (c) => { const v = v0 + (c.yas >= 12 ? (c.yakinlik - 55) / 2 : 0); return S.hapis ? "es" : v >= 57 ? "ben" : v >= 47 ? "ortak" : "es"; }, kis(D.naf, 20, 80), false, `Aile mahkemesi kararını verdi: ${p.ad} ile boşandınız.`);
  kayit(r.m, r.t); if (!sessiz) dlgEkle({ b: r.b, m: r.m }, true);
}
function davaSayfasi() {
  const D = S.dava, p = dvEs(); if (!D || !p) return iliskiSayfasi();
  const C = dvCocuk(p.id), M = dvMal(p), et = (f) => act(() => { f(); kaydet(); ciz(); if (S.dava) sayfaYenile(); else sayfaKapat(); });
  const olc = (ad, v, l, r) => `<div class="dv-o"><span>${ad}</span><div class="dv-t"><i style="left:${kis(v, 4, 96)}%"></i></div><small>${l}</small><small>${r}</small></div>`;
  const bonus = DV_AVUKAT[D.avk][2], hamle = (h) => et(() => { D.not = h.f(D, p); D.kul.push(h.id); D.oturum++; for (const k of ["vel", "mal", "naf"]) D[k] = kis(D[k] + bonus / 3 + rnd(-2, 2)); if (D.oturum >= DV_OTURUM) { kayit(D.not); davaKarar(); } });
  const teklif = (t) => et(() => { const s = kis(t.zor + p.yakinlik / 260 + (D.uz || 0) + bonus / 120 + (t.vel === "ben" ? (D.vel - 50) / 150 : 0), 0.03, 0.93); if (sans(s)) { const r = davaBitir(p, t.mal, () => t.vel, 50, true, `${p.ad} ile anlaşmalı boşandınız.`); kayit(r.m, "olay"); st("mutluluk", 3); yakin(p, 10); dlgEkle({ b: "Protokol imzalandı", m: r.m }, true); return; } D.sabir--; D.tek = (D.tek || []).concat(t.id); D.not = `${p.ad} teklifini reddetti: "${sec(["Bunu hak etmiyorum.", "Mahkemede görüşürüz.", "Avukatım buna gülerdi."])}"`; });
  const g = (x) => `<span>${avatar(x.gor, x.yas, x.cins, { mutluluk: 35, bg: "#d9d2c3" })}</span>`;
  const h = `<div class="dv-salon"><small>T.C. Aile Mahkemesi, esas no ${yrYil()}/${100 + (p.id * 37) % 800}</small><div class="dv-taraf"><div>${g(S)}<b>${esc(S.ad)}</b><small>${D.o ? "Davalı" : "Davacı"}</small></div><i>${yrIk("kalkan")}</i><div>${g(p)}<b>${esc(p.ad)}</b><small>${D.o ? "Davacı" : "Davalı"}</small></div></div><p>${D.oturum ? `${D.oturum}. duruşma bitti` : "Duruşmalar henüz başlamadı"}, toplam ${DV_OTURUM} duruşma</p></div>
    <p class="dv-not" aria-live="polite">${esc(D.not)}</p>
    <h3>Dava nasıl gidiyor?</h3><div class="dv-kart">${C.length ? olc(`Velayet: ${esc(C.map((c) => c.ad).join(", "))}`, D.vel, esc(p.ad), "Sen") : ""}${M.top ? olc(`Mal paylaşımı: ${tl(M.top)}`, D.mal, esc(p.ad), "Sen") : `<p class="dv-b">${p.sozlesme ? "Mal ayrılığı sözleşmeniz var, mal paylaşılmaz." : "Paylaşılacak ortak mal yok."}</p>`}${olc("Nafaka", D.naf, "Aleyhine", "Lehine")}</div>
    ${D.avk || D.oturum ? `<p class="dv-b dv-avk">${yrIk("kep")} ${esc(D.avk ? DV_AVUKAT[D.avk][0] + " dosyana bakıyor." : "Kendini savunuyorsun.")}</p>` : `<h3>Avukatın</h3><div class="dv-l">${DV_AVUKAT.slice(1).map(([ad, n, , d], i) => { const f = fx(n); return `<button class="satir yr-b" data-a="${et(() => { if (S.para < f) return; para(-f); D.avk = i + 1; D.not = `${ad} dosyayı aldı ve ilk iş çayını söyledi.`; })}"${S.para < f ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${ad}</b><small>${S.para < f ? "Paran yetmiyor" : d}</small></span><strong>${tl(f)}</strong></button>`; }).join("")}</div>`}
    <h3>${D.oturum + 1}. duruşmada ne yapacaksın?</h3><div class="dv-l">${DV_HAMLE.filter((x) => !D.kul.includes(x.id) && (!x.coc || C.length)).map((x) => `<button class="satir yr-b" data-a="${hamle(x)}"><span class="st-m"><b>${x.ad}</b><small>${x.d}</small></span></button>`).join("")}</div>
    <h3>Anlaşma öner</h3>${D.sabir > 0 ? `<div class="dv-l">${DV_ANLASMA.filter((t) => (!t.coc || C.length) && !(D.tek || []).includes(t.id)).map((t) => `<button class="satir yr-b" data-a="${teklif(t)}"><span class="st-m"><b>${C.length ? t.ad : t.id === "adil" ? "Yarı yarıya bölüşelim" : "Çoğu bende kalsın"}</b><small>${C.length ? t.d : t.id === "adil" ? "Mal yarı yarıya" : "Malın %65'i sende, kabul etmesi zor"}</small></span></button>`).join("")}</div><p class="not">Anlaşırsanız dava hemen biter ve eşler arasında nafaka ödenmez.</p>` : `<p class="dv-b">${esc(p.ad)} artık anlaşmaya yanaşmıyor.</p>`}`;
  return { b: "Boşanma davası", cls: "yr yr-dava", tabela: ["Aile Mahkemesi", "Boşanma davası", "kalkan"], h };
}
ONCE_KANCA.push(() => { if (S.dava) davaKarar(true); });

/* ---------- menü girişleri ---------- */
const davaSatir = () => satir({ a: "Dava dosyası", d: `${dvEs() ? dvEs().ad + " ile boşanma davan sürüyor" : "Dava sürüyor"}`, f: () => sayfaAc(davaSayfasi) });
const _etkDava = etkinlikSayfasi;
etkinlikSayfasi = function () { const r = _etkDava(); if (S.dava && !S.hapis) r.h = bolum("Mahkeme", davaSatir()) + r.h; return r; };
const _iliskiDava = iliskiSayfasi;
iliskiSayfasi = function () { const r = _iliskiDava(); if (S.dava) r.h = bolum("Mahkeme", davaSatir()) + r.h; return r; };
const velAcik = (c) => c && c.tip === "cocuk" && c.canli && c.yas < 18 && c.velayet && kisi(c.eb) && kisi(c.eb).canli;
const _kisiDava = kisiSayfasi;
kisiSayfasi = function (p) {
  const r = _kisiDava(p), k = "dv" + (p && p.id); if (!p || !p.canli || S.hapis) return r;
  const L = [];
  if (p.tip === "es" && !p.sozlesme) L.push(satir({ a: "Mal ayrılığı sözleşmesi öner", d: "Boşanırsanız herkesin malı kendinde kalır", kapali: S.bu[k + "s"] ? "Bu yıl konuştunuz" : null, f: () => yap(() => { S.bu[k + "s"] = 1; if (sans(0.15 + p.yakinlik / 200)) { p.sozlesme = 1; yakin(p, -6); return `${p.ad} noterde imzaladı. Dönüş yolunda ikiniz de az konuştunuz.`; } yakin(p, -14); return `${p.ad}: "Demek ayrılacağımızı düşünüyorsun." Konu kapandı ama soğukluk kaldı.`; }) }));
  if (velAcik(p)) {
    const e = kisi(p.eb);
    if (p.velayet !== "ben") L.push(satir({ a: "Hafta sonunu birlikte geçir", d: p.velayet === "ortak" ? "Bu hafta sıra sende" : `${ek(p.ad, "i")} ${ek(e.ad, "den")} al`, kapali: (S.bu[k + "h"] || 0) >= 2 ? "Bu yılki görüşme günlerin doldu" : null, f: () => yap(() => { S.bu[k + "h"] = (S.bu[k + "h"] || 0) + 1; yakin(p, rnd(9, 14)); st("mutluluk", 4); para(-fx(2000)); return `${sec(p.yas < 6 ? [`${p.ad} ile lunaparka gittiniz. Dönüşte arabada uyuyakaldı.`, `${p.ad} ile hamurdan dinozor yaptınız.`] : p.yas < 13 ? [`${p.ad} ile uçurtma uçurdunuz.`, `${p.ad} ile battaniyeden çadır kurup film izlediniz.`] : [`${p.ad} ile hamburger yiyip hiç konuşmadan telefonlarınıza baktınız. Yine de güzeldi.`, `${p.ad} sana ilk kez hoşlandığı kişiyi anlattı.`])} Pazar akşamı kapıda sıkıca sarıldı.`; }) }));
    if (p.velayet !== "ben") L.push(satir({ a: "Velayet davası aç", d: `${tl(fx(90000))} · yakınlığın ve düzenin önemli`, kapali: S.bu[k + "v"] ? "Bu yıl dava açtın" : S.para < fx(90000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "v"] = 1; para(-fx(90000)); return velDegis(p); }) }));
    L.push(satir({ a: `${ek(e.ad, "i")} ara, çocuğu konuş`, d: "Aranız iyiyse işler kolaylaşır", kapali: S.bu[k + "k"] ? "Bu yıl konuştunuz" : null, f: () => yap(() => { S.bu[k + "k"] = 1; yakin(e, 10); return `${e.ad} ile ${ek(p.ad, "in")} okulunu ve sağlığını kavga etmeden konuştunuz.`; }) }));
    r.h = r.h.replace("</small>", ` · Velayeti ${p.velayet === "ben" ? "sende" : p.velayet === "ortak" ? "ortak" : ek(e.ad, "de")}</small>`);
  }
  if (S.dava && S.dava.pid === p.id) L.unshift(davaSatir());
  if (L.length) r.h += bolum(p.tip === "cocuk" ? "Velayet" : "Hukuk işleri", L.join(""));
  return r;
};
function velDegis(c, kolay) {
  const e = kisi(c.eb), p = kis(0.12 + (c.yakinlik - 45) / 120 + (S.is || S.emekli ? 0.08 : -0.1) + (c.yas >= 12 ? 0.12 : 0) + (kolay || 0) - (S.sabika ? 0.1 : 0), 0.04, 0.88);
  if (sans(p)) { c.velayet = "ben"; yakin(c, 10); yakin(e, -15); S.nafaka = (S.nafaka || []).filter((x) => x.cid !== c.id).concat(dvNafaka(e, [c], 50, true)); st("mutluluk", 12); return { m: `Hâkim ${ek(c.ad, "in")} velayetini sana verdi. ${c.ad} kapıdan iki bavul ve bir peluş ayıyla girdi.`, t: "iyi" }; }
  yakin(e, -12); st("mutluluk", -7); return { m: `Hâkim "Çocuğun düzeni bozulmasın" dedi; ${ek(c.ad, "in")} velayeti değişmedi.`, t: "kotu" };
}

/* ---------- her yıl ---------- */
YIL_KANCA.push(() => {
  for (const c of canli("cocuk")) if (c.velayet) {
    const e = kisi(c.eb);
    if (c.yas >= 18 || !e || ["es", "sevgili"].includes(e.tip)) { c.velayet = null; continue; }
    if (!e.canli && c.velayet !== "ben") { c.velayet = null; kayit(`${e.ad} hayatını kaybedince ${ek(c.ad, "in")} velayeti sana geçti.`); continue; }
    if (c.velayet === "es" && !((S.bu["dv" + c.id + "h"] || 0) > 0)) { yakin(c, -7); if (sans(0.5)) kayit(`Bu yıl ${ek(c.ad, "i")} hafta sonları göremedin. Telefonda sesi uzaktan geldi.`, "kotu"); }
  }
  const L = S.nafaka || [];
  S.nafaka = L.filter((x) => { const e = kisi(x.pid), c = x.cid && kisi(x.cid); if (!e || !e.canli || ["es", "sevgili"].includes(e.tip) || (x.cid && (!c || !c.canli || c.yas >= 18)) || x.yil <= 0) { if (x.yil <= 0 || (c && c.yas >= 18)) kayit(`${e ? ek(e.ad, "in") : "Eski eşinin"} nafaka süresi doldu.`); return false; } return true; });
  if (S.nafaka.some((x) => x.yon < 0) && S.para < 0 && !S.hapis) S._nafBorc = 1;
});
/* velayeti eski eşte olan çocuğun ev gideri sende değildir, ortaksa yarısı sendedir; yerine nafaka ödersin */
GIDER_KANCA.push(() => {
  let g = 0;
  for (const c of canli("cocuk")) if (c.yas < 18 && c.velayet) g -= GIDER.cocuk * 12 * (c.velayet === "es" ? 1 : c.velayet === "ortak" ? 0.5 : 0);
  for (const x of S.nafaka || []) if (x.yon < 0 && !S.hapis) g += x.n * 12;
  return g;
});
GELIR_KANCA.push((f) => {
  let n = 0, eksik = 0; for (const x of S.nafaka || []) { x.yil--; if (x.yon > 0) { if (sans(0.85)) n += x.n * 12 * f; else { eksik += x.n * 12; S._nafYok = x.pid; } } }
  if (eksik) S._nafEksik = eksik; return n ? { n: Math.round(n), not: `Eski eşinden ${tl(Math.round(n))} nafaka aldın.` } : null;
});
const velC = (f) => canli("cocuk").filter((c) => velAcik(c) && f(c)), dvK = () => kisi(S.bu.dvC), dvE = () => kisi(dvK().eb);
OLAYLAR.push(
  { id: "dv-naf-borc", w: 40, k: () => !!S._nafBorc && (S.nafaka || []).some((x) => x.yon < 0) && !S.hapis, b: "Ödenmeyen nafaka", m: () => { S._nafBorc = 0; return "Nafakanı düzenli ödeyemedin. İcra dairesinden tebligat geldi; ödemezsen üç ay tazyik hapsi var."; }, s: [
    { a: "Borç bulup öde", f: () => { const n = fx((S.nafaka || []).filter((x) => x.yon < 0).reduce((t, x) => t + x.n, 0) * 3); para(-n); return `Eşten dosttan borç alıp ${tl(n)} birikmiş nafakayı kapattın.`; } },
    { a: "Nafakanın azaltılmasını iste", f: () => { if (sans(S.is ? 0.35 : 0.7)) { S.nafaka.forEach((x) => { if (x.yon < 0) x.n = Math.round(x.n * 0.6 / 100) * 100; }); return { m: "Hâkim gelirine baktı ve nafakayı yüzde kırk azalttı.", t: "iyi" }; } return "Hâkim talebini reddetti; nafaka aynı kaldı."; } },
    { a: "Ödeme", f: () => { st("mutluluk", -14); if (S.is) S.is.perf = kis(S.is.perf - 25); canli("cocuk").filter((c) => c.velayet === "es").forEach((c) => yakin(c, -10)); return { m: "Üç ay tazyik hapsinde kaldın. Çıktığında çocuğunun gözlerine bakmak zordu.", t: "kotu" }; } },
  ] },
  { id: "dv-naf-yok", w: 30, k: () => !!S._nafYok && !!kisi(S._nafYok) && !S.hapis, b: "Nafaka yatmadı", m: () => `${kisi(S._nafYok).ad} bu yıl nafakayı ödemedi: "İşler kötü, biraz idare et."`, s: [
    { a: "İcraya ver", f: () => { const e = kisi(S._nafYok), n = fx(S._nafEksik || 0); S._nafYok = 0; yakin(e, -15); if (sans(0.75)) { para(n); return `İcra maaşına el koydu; ${tl(n)} hesabına geçti.`; } return "Üzerine kayıtlı hiçbir şey çıkmadı. Dosya bekliyor."; } },
    { a: "Bu seferlik idare et", f: () => { const e = kisi(S._nafYok); S._nafYok = 0; yakin(e, 12); S.karma += 2; return `${e.ad} teşekkür etti.`; } },
  ] },
  { id: "dv-goster", w: 4, k: (s) => !s.hapis && velC((c) => c.velayet === "es").length > 0, b: "Görüş günü", m: () => { const c = sec(velC((x) => x.velayet === "es")); S.bu.dvC = c.id; return `Cumartesi sabahı kapıdasın ama ${kisi(c.eb).ad} "${c.ad} hasta, bu hafta olmaz" diyor. İçeriden çizgi film sesi geliyor.`; }, s: [
    { a: "Sakince başka gün iste", f: () => { const c = dvK(), e = dvE(); yakin(e, 6); if (sans(0.6)) { yakin(c, 8); return `Pazar günü ${ek(c.ad, "i")} aldın. Hasta değildi ama ikiniz de bunu konuşmadınız.`; } return "\"Bakarız\" dedi. O hafta sonu olmadı."; } },
    { a: "Çocuk teslim merkezine başvur", f: () => { const c = dvK(), e = dvE(); yakin(e, -14); yakin(c, 6); return `Görevliler eşliğinde görüştünüz. ${c.ad} "Neden bu ablalar da geldi?" diye sordu.`; } },
    { a: "Kapıda bağır", f: () => { const c = dvK(), e = dvE(); yakin(e, -20); yakin(c, -10); st("mutluluk", -6); return `Komşular cama çıktı. ${c.ad} perdenin arkasından baktı.`; } },
  ] },
  { id: "dv-seninle", w: 3.5, k: (s) => !s.hapis && velC((c) => c.velayet === "es" && c.yas >= 9 && c.yakinlik >= 62).length > 0, b: "\"Seninle yaşamak istiyorum\"", m: () => { const c = sec(velC((x) => x.velayet === "es" && x.yas >= 9 && x.yakinlik >= 62)); S.bu.dvC = c.id; return `${c.ad} pazar akşamı arabadan inmedi. "Seninle yaşamak istiyorum" dedi.`; }, s: [
    { a: () => `Velayet davası aç (${tl(fx(90000))})`, f: () => { para(-fx(90000)); return velDegis(dvK(), 0.25); } },
    { a: "Önce eski eşinle konuş", f: () => { const c = dvK(), e = dvE(); if (sans(kis(e.yakinlik / 110, 0.1, 0.8))) { c.velayet = "ortak"; S.nafaka = (S.nafaka || []).filter((x) => x.cid !== c.id); yakin(c, 12); return { m: `${e.ad} uzun süre sustu, sonra kabul etti. Artık velayet ortak, bir hafta sende bir hafta onda.`, t: "iyi" }; } yakin(e, -8); return `${e.ad} "Çocuğun aklını sen çeliyorsun" dedi ve telefonu kapattı.`; } },
    { a: "Bunun zor olduğunu anlat", f: () => { const c = dvK(); yakin(c, -12); st("mutluluk", -5); return `${c.ad} başını salladı ve kapıyı sessizce kapattı.`; } },
  ] },
  { id: "dv-ne-zaman", w: 3, k: (s) => !s.hapis && velC((c) => c.velayet === "ben" && c.yas >= 4).length > 0, b: "Zor soru", m: () => { const c = sec(velC((x) => x.velayet === "ben" && x.yas >= 4)); S.bu.dvC = c.id; return `${c.ad} uyumadan önce sordu: "${kisi(c.eb).cins === "K" ? "Annem" : "Babam"} neden artık burada yaşamıyor?"`; }, s: [
    { a: "Yaşına göre dürüstçe anlat", f: () => { const c = dvK(); yakin(c, 9); S.karma += 2; return `"İkimiz de seni çok seviyoruz, bu hiç değişmedi" dedin. ${c.ad} elini tutup uyudu.`; } },
    { a: "Suçu ona at", f: () => { const c = dvK(), e = dvE(); yakin(c, -8); yakin(e, -12); S.karma -= 4; return `${c.ad} bir şey demedi. Ertesi gün okulda resimde sizi iki ayrı eve çizdi.`; } },
    { a: "Konuyu değiştir", f: () => { yakin(dvK(), -3); return "Bir masal daha okudun. Soru havada kaldı."; } },
  ] },
  { id: "dv-gosteri", w: 3, k: (s) => !s.hapis && velC((c) => c.yas >= 6 && c.yas <= 14).length > 0, b: "Okul gösterisi", m: () => { const c = sec(velC((x) => x.yas >= 6 && x.yas <= 14)); S.bu.dvC = c.id; return `${ek(c.ad, "in")} yıl sonu gösterisinde boş kalan tek koltuk ${ek(kisi(c.eb).ad, "in")} yanında.`; }, s: [
    { a: "Yanına otur", f: () => { const c = dvK(), e = dvE(); yakin(c, 10); yakin(e, 9); st("mutluluk", 4); return `${c.ad} sahneden ikinizi yan yana gördü ve repliğini unuttu. En çok siz alkışladınız.`; } },
    { a: "Arkada ayakta izle", f: () => { const c = dvK(); yakin(c, 3); return `${c.ad} seni kalabalıkta aradı ve sonunda el salladı.`; } },
  ] },
);
