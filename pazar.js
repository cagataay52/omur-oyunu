"use strict";
/* İlan sitelerinin kuralları: pazarlık, gizli kusur ve ekspertiz, kendi arabanı satma, taşıt kredisi,
   satılık ve kiralık ev ilanları, kiracılar.
   Durum: S.bu.pz (bu yılki pazarlıklar), S.bu.sat (satıştaki araçlar), S.kiraEv (oturduğun kiralık), ev.kir (kiracı), araba.kusur */

/* ================= Pazarlık ================= */
/* t: { no, tur: "araba" | "ev" | "kira", fiyat, galeri, sifir, acil, kusur, kim } */
const PZ_KUSUR = {
  km: { ad: "Kilometresi düşürülmüş", oran: 0.12, d: "Göstergedeki kilometre gerçek değil; araba çok daha fazla yol yapmış." },
  motor: { ad: "Motoru yağ yakıyor", oran: 0.14, d: "Motor her bin kilometrede yağ eksiltiyor; yakında rektifiye ister." },
  sanz: { ad: "Şanzımanı vuruntulu", oran: 0.1, d: "Vites geçişlerinde vuruntu var; şanzıman onarım istiyor." },
  hasar: { ad: "Ağır hasarı gizlenmiş", oran: 0.15, d: "Araba ağır kaza geçirmiş, şasisi düzeltilmiş. İlanda bundan hiç söz edilmemiş." },
};
function pzKusur(no, galeri) { const r = tohum(no + "kusur"); return r() < (galeri ? 0.1 : 0.24) ? r.sec(Object.keys(PZ_KUSUR)) : null; }
const pzOku = (no) => (S.bu.pz || {})[no];
function pzAl(t) {
  const P = S.bu.pz = S.bu.pz || {};
  if (!P[t.no]) { const r = tohum(t.no + "pz"); P[t.no] = { m: [[0, r.sec(["Merhaba, buyurun.", "Merhabalar, ilan güncel, buyurun.", "Selam, hangi ilan için yazmıştınız?"])]], ind: 0, sabir: r.ara(2, 4), koz: 0 }; }
  return P[t.no];
}
const pzYuvar = (t, n) => (t.tur === "kira" ? Math.round(n / 100) * 100 : fx(n / S.fiyat));
const pzFiyat = (t) => { const s = pzOku(t.no); return s && s.ind ? pzYuvar(t, t.fiyat * (1 - s.ind)) : t.fiyat; };
function pzEsnek(t) {
  const r = tohum(t.no + "esnek"), a = t.sifir ? [0, 2] : t.tur !== "araba" ? [3, 9] : t.galeri ? [2, 8] : [4, 13];
  return r.ara(...a) / 100 + (t.acil ? 0.05 : 0) + pzOku(t.no).koz + (S.st.zeka - 50) / 1600;
}
function pzTeklif(t, oran) {
  const s = pzAl(t), n = pzYuvar(t, t.fiyat * (1 - oran)), lim = pzEsnek(t), r = tohum(t.no + "ses" + s.m.length);
  s.m.push([1, `${tl(n)} olursa ${t.tur === "kira" ? "hemen tutarım" : "hemen alırım"}.`]);
  if (oran <= lim) { s.ind = oran; s.tamam = 1; s.m.push([0, r.sec([`Tamam, ${tl(n)} olsun. Hayırlısı.`, `Sizi kırmayayım, ${tl(n)}. Ne zaman geliyorsunuz?`, `Peki, anlaştık: ${tl(n)}.`])]); return; }
  s.sabir--;
  if (s.sabir <= 0) { s.kapali = 1; s.m.push([0, r.sec(["Kusura bakmayın, sizinle anlaşamayacağız.", "Ben satmaktan vazgeçtim, iyi günler.", "Bu fiyatlarla vaktimi almayın lütfen."])]); return; }
  if (oran <= lim * 1.8 + 0.02 && !s.karsi && lim > 0.02) { s.karsi = 1; s.ind = Math.max(s.ind, Math.round(lim * 70) / 100); s.m.push([0, `O olmaz ama ${tl(pzFiyat(t))} derseniz konuşuruz. Son fiyatım budur.`]); return; }
  s.m.push([0, r.sec(t.tur === "araba" ? ["O paraya ancak tekerleklerini veririm.", "Ölücülere kapalıyız, ciddi teklif lütfen.", "Piyasaya bakın, sonra yazın."] : ["Bu semtte o fiyata oda bile yok.", "Emsallerine bir bakın isterseniz.", "Çok düşük bir teklif, kusura bakmayın."])]);
}
function pzSor(t, ne) {
  const s = pzAl(t), r = tohum(t.no + ne);
  if (ne === "kusur") {
    s.kusurS = 1; s.m.push([1, "Söylemek istediğiniz bir kusuru var mı?"]);
    if (!t.kusur) s.m.push([0, r.sec(["Yok, içiniz rahat olsun. İstediğiniz yere bakın.", "Bilinen bir kusuru yok, isterseniz ekspertize sokalım."])]);
    else if (r() < 0.45) { s.bil = 1; s.koz += 0.07; s.m.push([0, `Dürüst olayım: ${PZ_KUSUR[t.kusur].ad.toLocaleLowerCase("tr")}. Fiyatta yardımcı olurum.`]); }
    else s.m.push([0, r.sec(["Yok yok, tertemiz. Ekspertize ne gerek var, boşa masraf.", "Ufak tefek şeyler vardır, eski araba sonuçta.", "Ben bir şey duymadım, usta da duymadı."])]);
  } else if (ne === "neden") {
    s.nedenS = 1; s.m.push([1, t.tur === "kira" ? "Ev neden boş, eski kiracı niye çıktı?" : "Neden satıyorsunuz?"]);
    if (t.acil || r() < 0.25) { s.koz += 0.03; s.m.push([0, r.sec(t.tur === "kira" ? ["Üç aydır boş duruyor, artık bir an önce tutulsun istiyorum.", "Aidatı ben ödüyorum, boş kalmasın."] : ["Acil nakit lazım, bu ay satmam gerekiyor.", "Yurt dışına taşınıyorum, elimde kalmasın.", "Yenisini aldım, ikisine birden para yetişmiyor."])]); }
    else s.m.push([0, r.sec(t.tur === "kira" ? ["Tayini çıktı, başka şehre gitti.", "Kendi evini aldı, güle güle oturdu."] : ["Değiştirmek istiyorum, acelem yok.", "İhtiyaç fazlası, satılmasa da olur."])]);
  } else if (ne === "eks") {
    if (S.para < fx(8000)) return;
    s.eks = 1; para(-fx(8000)); s.m.push([1, "Ekspertize sokalım, masrafı benden."]);
    if (t.kusur) { s.bil = 1; s.koz += PZ_KUSUR[t.kusur].oran; s.m.push([2, `Ekspertiz raporu: ${PZ_KUSUR[t.kusur].ad}. ${PZ_KUSUR[t.kusur].d}`]); s.m.push([0, r.sec(["Valla benim de haberim yoktu. Fiyatta anlaşırız.", "Neyse, ona göre konuşalım o zaman."])]); }
    else s.m.push([2, "Ekspertiz raporu: Motor, şanzıman ve şasi temiz. İlanda yazanlar doğru."]);
  }
}
/* sohbet sayfası; eylemler pencere açmaz, mesaj olarak yazılır */
function pzSayfasi(bul, geri) {
  const t = bul(); if (!t) return geri();
  const s = pzAl(t), et = (f) => act(() => { f(); kaydet(); ciz(); sayfaYenile(); }), c = (ad, f, k) => `<button class="pz-c" data-a="${et(f)}"${k ? ' aria-disabled="true"' : ""}>${ad}</button>`;
  const son = s.kapali || s.tamam, teklif = [0.03, 0.06, 0.1, 0.15].filter((o) => o > s.ind + 0.005);
  const T = son ? "" : [!s.nedenS && c(t.tur === "kira" ? "Eski kiracı niye çıktı?" : "Neden satıyorsunuz?", () => pzSor(t, "neden")), t.tur === "araba" && !t.sifir && !s.kusurS && c("Bir kusuru var mı?", () => pzSor(t, "kusur")), t.tur === "araba" && !t.sifir && !s.eks && c(`Ekspertize sokalım (${tl(fx(8000))})`, () => pzSor(t, "eks"), S.para < fx(8000)), ...teklif.map((o) => c(`${tl(pzYuvar(t, t.fiyat * (1 - o)))} teklif et`, () => pzTeklif(t, o)))].filter(Boolean).join("");
  const im = (x) => esc(t.kim.split(" ").map((y) => y[0]).join("").slice(0, 2));
  return { b: t.kim, cls: `yr yr-oto yr-detay pz${t.tur === "araba" ? "" : " yr-emlak2"}`, tabela: [t.kim, s.kapali ? "Yanıt vermiyor" : t.galeri ? (t.tur === "araba" ? "Oto galeri" : "Emlak ofisi") : t.tur === "kira" ? "Ev sahibi" : "İlan sahibi", "sohbet"],
    h: `<div class="pz-u"><span>${t.resim}</span><div><b>${esc(t.baslik)}</b><strong>${pzFiyat(t) < t.fiyat ? `<s>${tl(t.fiyat)}</s> ` : ""}${tl(pzFiyat(t))}${t.tur === "kira" ? " / ay" : ""}</strong></div></div>
    <div class="pz-m" aria-live="polite">${s.m.map(([k, m]) => (k === 2 ? `<p class="rapor">${yrIk("kalkan")}<span>${esc(m)}</span></p>` : `<p class="${k ? "ben" : "o"}">${k ? "" : `<i>${im()}</i>`}<span>${esc(m)}</span></p>`)).join("")}</div>
    ${son ? `<p class="pz-son ${s.kapali ? "eks" : "art"}">${s.kapali ? "Satıcı konuşmayı bitirdi. Bu ilandan bu yıl alamazsın." : `Anlaştınız: ${tl(pzFiyat(t))}. İlana dönüp işlemi tamamla.`}</p>` : `<p class="pz-ip">${s.sabir === 1 ? "Satıcı sıkılmaya başladı. Bir kötü teklif daha verirsen konuşmayı bitirir." : "Bir yanıt seç:"}</p><div class="pz-cl">${T}</div>`}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(sayfaGeri)}"><span class="st-m"><b>İlana dön</b><small>Güncel fiyat ${tl(pzFiyat(t))}</small></span></button></div>`,
    bagla: (el) => { if (s.m.length > 1) { const g = el.querySelector(".gov"); g.scrollTop = g.scrollHeight; } } };
}

/* ================= Araba alımı: kredi, gizli kusur ================= */
KREDI_REEL.tasit = 0.14;
const TASIT = { pes: 0.3, yil: 4 };
const vidAl = (v) => v.vid || (v.vid = Math.random().toString(36).slice(2, 8));
const otoKonu = (i) => ({ no: i.no, tur: "araba", fiyat: i.fiyat, galeri: i.galeri, sifir: i.sifir, kusur: i.kusur, kim: i.kim, baslik: i.baslik, resim: otoResim(i) });
function tasitHesap(f) { const pes = Math.round(f * TASIT.pes), tutar = f - pes, taksit = taksitHesap("tasit", tutar, TASIT.yil); return { pes, tutar, taksit, neden: S.para < pes ? `Peşinat için ${tl(pes - S.para)} eksiğin var` : krediUygun(taksit) }; }
function otoSatinAl(i, kredi) {
  if (otoAlindi(i)) return "Bu aracı zaten aldın.";
  const s = pzOku(i.no) || {}, f = pzFiyat(i), n = S.varlik.length;
  if (s.kapali) return "Satıcı sana satmak istemiyor.";
  let m;
  const o = { ad: i.ad, renk: i.renk[1], km: i.km, mod: i.q.id, mt: i.mt, set: i.set, my: i.yil };
  if (kredi) {
    const h = tasitHesap(f); if (h.neden) return h.neden;
    para(h.tutar); m = arabaAl(i.a, f, o);
    if (S.varlik.length > n) { krediAc("tasit", `${i.model} taşıt kredisi`, h.tutar, TASIT.yil); S.krediler[S.krediler.length - 1].vid = vidAl(S.varlik[S.varlik.length - 1]); m = `${i.model} artık kapında; ama ruhsatında bankanın rehni var. ${TASIT.yil} yıl boyunca yılda ${tl(h.taksit)} taksit ödeyeceksin.`; }
  } else m = arabaAl(i.a, f, o);
  if (S.varlik.length > n) {
    const v = S.varlik[S.varlik.length - 1]; vidAl(v);
    if (i.kusur) v.kusur = { tip: i.kusur, bil: s.bil ? 1 : 0, yas: S.yas, galeri: i.galeri ? 1 : 0 };
    (S.bu.otoAlinan = S.bu.otoAlinan || []).push(i.no);
  }
  return m;
}
/* kredili araç elden çıkınca kalan borç hemen kapanır */
function tasitDenetle() {
  for (const k of (S.krediler || []).filter((x) => x.tur === "tasit" && x.vid && !S.varlik.some((v) => v.vid === x.vid))) {
    const n = Math.round(krediKalan(k)); S.krediler = S.krediler.filter((x) => x !== k); para(-n);
    kayit(`Araba elden çıkınca banka rehnini kaldırmak için kalan ${tl(n)} taşıt kredisini kapattın.`, "para");
  }
}
const _yapPazar = yap;
yap = function (fn, d) { return _yapPazar(() => { const r = fn(); if (S && !S.olu) tasitDenetle(); return r; }, d); };
YIL_KANCA.push(() => { if (S.krediler) tasitDenetle(); });
/* taksit ödenemezse banka önce rehinli arabayı geri alır */
const _karsilaPazar = bankadanKarsila;
bankadanKarsila = function () {
  _karsilaPazar();
  for (const k of S.krediler.filter((x) => x.tur === "tasit")) {
    if (S.para >= 0) return;
    const v = S.varlik.find((x) => x.vid === k.vid); if (!v) continue;
    const deger = Math.round(v.deger * S.fiyat * 0.8), kalan = Math.round(krediKalan(k)), fark = deger - kalan;
    S.varlik = S.varlik.filter((x) => x !== v); S.krediler = S.krediler.filter((x) => x !== k); para(fark); st("mutluluk", -7);
    kayit(`Taşıt kredisinin taksidini ödeyemedin. Banka ${otoEk(v, "i")} çekiciyle götürüp ${tl(deger)} karşılığında sattı${fark < 0 ? `; ${tl(-fark)} borcun kaldı.` : fark > 0 ? `; artan ${tl(fark)} hesabına yattı.` : "."}`, "kotu");
  }
};

/* ================= Kendi arabanı sat ================= */
const SAT_FIYAT = [[0.95, "Hızlı satılsın", "Piyasanın altında; çok kişi yazar"], [1.02, "Piyasa fiyatı", "Birkaç ciddi alıcı çıkar"], [1.12, "Biraz yüksek", "Az kişi yazar, pazarlık isterler"], [1.25, "Hayal fiyatı", "Belki kimse yazmaz"]];
const satilik = (v) => (S.bu.sat || {})[v.vid];
function ilanaKoy(v, oran, soyle) {
  vidAl(v);
  const n = Math.max(0, (oran < 1 ? rnd(3, 4) : oran < 1.1 ? rnd(2, 3) : oran < 1.2 ? rnd(1, 2) : rnd(0, 1)) - (v.bakim < 40 ? 1 : 0)), fiyat = Math.round(fx(v.deger * oran));
  const A = Array.from({ length: n }, () => { const cins = sec(["E", "K"]), ust = Math.min(1, rnd(95, 104) / 100 / Math.max(1, oran)) * (v.kusur && v.kusur.bil && soyle ? 0.92 : 1) * (v.bakim >= 75 ? 1 : v.bakim < 40 ? 0.93 : 0.98); return { ad: `${adSec(cins)} ${sec(SOYADLAR)[0]}.`, ust: Math.min(ust, 1), n: Math.round(fx(fiyat / S.fiyat * Math.min(1, ust) * rnd(92, 99) / 100)), m: sec(["Merhaba, son ne olur?", "Araba duruyor mu? Hemen gelirim.", "Nakit alıcıyım, bugün alırım.", "Eşime sürpriz yapacağım, yardımcı olun.", "Takas düşünür müsünüz? Düşünmezseniz nakit veririm."]) }; });
  (S.bu.sat = S.bu.sat || {})[v.vid] = { fiyat, A, gizli: v.kusur && v.kusur.bil && !soyle ? 1 : 0 };
  if (v.kusur && v.kusur.bil) S.karma = (S.karma || 0) + (soyle ? 2 : -4);
}
function arabayiSat(v, a) {
  const I = satilik(v); if (!S.varlik.includes(v)) return "Bu araba artık senin değil.";
  para(a.n); S.varlik = S.varlik.filter((x) => x !== v); st("mutluluk", 2);
  if (I.gizli && sans(0.6)) S._otoDava = { n: a.n / S.fiyat * PZ_KUSUR[v.kusur.tip].oran * 1.5, ad: a.ad };
  return { m: `${v.ad} noterde ${a.ad} adına geçti: ${tl(a.n)}. Anahtarı verirken bir an duraksadın.`, t: "iyi" };
}
function otoSatSayfasi(v) {
  if (!S.varlik.includes(v)) return varlikSayfasi();
  const I = (vidAl(v), satilik(v)), dg = v.deger * S.fiyat;
  let h = `<div class="pz-u"><span class="oto-r">${otoImg(otoTani(v).id, v.set || 0)}</span><div><b>${esc(v.ad)}</b><small>${NF.format(Math.round(arabaHazir(v).km))} km, piyasa değeri ${tl(dg)}</small></div></div>`;
  if (v.kusur && v.kusur.bil) h += `<p class="pz-son eks">${PZ_KUSUR[v.kusur.tip].ad}. Alıcı bunu bilmek ister.</p>`;
  if (!I) {
    const koy = (o) => () => { const git = (s) => { ilanaKoy(v, o, s); kaydet(); sayfaYenile(); }; if (!(v.kusur && v.kusur.bil)) return git(1); sor({ b: "Kusuru yazacak mısın?", m: `${PZ_KUSUR[v.kusur.tip].ad}. İlana yazarsan teklifler düşer, yazmazsan alıcı sonra dava açabilir.`, s: [{ a: "İlana yaz", direkt: true, ana: true, f: () => git(1) }, { a: "Yazma", direkt: true, f: () => git(0) }] }); };
    h += bolum("Kaça koyacaksın?", SAT_FIYAT.map(([o, a, d]) => satir({ a, d, r: tl(fx(v.deger * o)), f: koy(o) })).join(""));
  } else {
    h += `<div class="oto-ust"><span>İlandaki fiyat <b>${tl(I.fiyat)}</b></span><span>${I.A.filter((a) => !a.git).length} alıcı</span></div>`;
    h += I.A.map((a) => `<div class="pz-al${a.git ? " git" : ""}"><p class="o"><i>${esc(a.ad.slice(0, 2).toLocaleUpperCase("tr"))}</i><span>${esc(a.m)}</span></p><div><b>${esc(a.ad)}</b><strong>${tl(a.n)}</strong></div>${a.git ? "<small>Vazgeçti</small>" : `<div class="pz-cl"><button class="pz-c ana" data-a="${act(() => yap(() => arabayiSat(v, a)))}">Sat</button><button class="pz-c" data-a="${act(() => { if (sans(a.ist ? 0.35 : 0.65) && a.n < I.fiyat * a.ust * 0.995) { a.n = Math.round(Math.min(I.fiyat * a.ust, a.n * 1.05)); a.m = "Peki, son teklifim bu."; } else if (sans(a.ist ? 0.6 : 0.3)) { a.git = 1; a.m = "Pahalı geldi, başkasına bakacağım."; } else a.m = "Bundan fazla veremem."; a.ist = 1; kaydet(); sayfaYenile(); })}">Biraz daha iste</button></div>`}</div>`).join("") || '<p class="oto-bos">Bu fiyata kimse yazmadı. Seneye daha düşük bir fiyatla yeniden dene.</p>';
    h += '<p class="not">İlan yıl sonunda kapanır. Fiyatı ancak seneye yeni ilanla değiştirebilirsin.</p>';
  }
  const hemen = Math.round(dg * 0.84);
  h += `<div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => yap(() => arabaGaleri(v)))}"><span class="st-m"><b>Galeriye hemen sat</b><small>${tl(hemen)}, bugün nakit</small></span></button></div>`;
  return { b: "Arabanı sat", cls: "yr yr-oto yr-detay pz", tabela: ["Elden Ele", I ? "İlanın yayında" : "Arabanı sat", "araba"], h };
}
function arabaGaleri(v) { if (!S.varlik.includes(v)) return "Bu araba artık senin değil."; const n = Math.round(v.deger * S.fiyat * 0.84); para(n); S.varlik = S.varlik.filter((x) => x !== v); return `Galerici arabanın etrafında iki tur attı, lastiklere tekme vurdu ve ${tl(n)} saydı. ${v.ad} satıldı.`; }
const _arabamPazar = arabamSayfasi;
arabamSayfasi = function (v) {
  const r = _arabamPazar(v); if (!S.varlik.includes(v)) return r;
  const L = [], kr = S.krediler.find((k) => k.tur === "tasit" && k.vid === v.vid);
  if (v.kusur && v.kusur.bil) { const K = PZ_KUSUR[v.kusur.tip], n = fx(v.deger * K.oran * 0.8); if (v.kusur.tip === "motor" || v.kusur.tip === "sanz") L.push(satir({ a: v.kusur.tip === "motor" ? "Motoru yaptır" : "Şanzımanı yaptır", d: `${K.ad} · ${tl(n)}`, kapali: S.para < n ? "Paran yetmiyor" : null, f: () => yap(() => { para(-n); v.deger *= 1 + K.oran * 0.6; v.kusur = null; v.bakim = kis(v.bakim + 15); return "Usta üç gün uğraştı; arabanın sesi yeniden düzgün çıkıyor."; }) })); }
  L.push(satir({ a: "Arabanı sat", d: kr ? `Satınca kalan ${tl(krediKalan(kr))} krediyi kapatırsın` : satilik(v) ? "İlanın yayında, alıcılara bak" : "İlana koy ya da galeriye ver", f: () => sayfaAc(() => otoSatSayfasi(v)) }));
  r.h += bolum("Satış", L.join(""));
  return r;
};
YIL_KANCA.push(() => { for (const v of S.varlik) if (v.tip === "araba" && v.kusur && !v.kusur.bil && !S._kusV && sans(0.65)) S._kusV = vidAl(v); });
const kusV = () => S.varlik.find((v) => v.vid === S._kusV && v.kusur);
OLAYLAR.push(
  { id: "pz-kusur", w: 60, k: () => !!S._kusV && !!kusV() && !S.hapis, b: "Arabada gizli kusur", m: () => { const v = kusV(), K = PZ_KUSUR[v.kusur.tip]; v.kusur.bil = 1; if (v.kusur.tip === "km") v.km = Math.round(v.km * 1.6); return `Servisteki usta başını iki yana salladı: "${K.d}" ${v.kusur.galeri ? "Galerici" : "Satıcı"} bundan hiç söz etmemişti.`; }, s: [
    { a: "Masrafını karşıla, yaptır", f: () => { const v = kusV(); S._kusV = 0; const K = PZ_KUSUR[v.kusur.tip], n = fx(v.deger * K.oran); para(-n); if (v.kusur.tip === "motor" || v.kusur.tip === "sanz") v.kusur = null; else v.deger *= 0.92; st("mutluluk", -3); return `Onarım ve kontroller ${tl(n)} tuttu. Bir dahaki sefere ekspertize sokacaksın.`; } },
    { a: () => `Satıcıya dava aç (${tl(fx(15000))})`, f: () => { const v = kusV(); S._kusV = 0; const K = PZ_KUSUR[v.kusur.tip]; para(-fx(15000)); if (sans(v.kusur.galeri ? 0.75 : 0.5)) { const n = fx(v.deger * K.oran * 1.3); para(n); v.deger *= 0.92; return { m: `Bilirkişi seni haklı buldu; satıcı ayıplı mal için ${tl(n)} ödedi.`, t: "iyi" }; } v.deger *= 0.9; st("mutluluk", -4); return { m: "Satıcı kusuru bilmediğini söyledi, mahkeme de inandı. Masraf sende kaldı.", t: "kotu" }; } },
    { a: "Böyle kullanmaya devam et", f: () => { const v = kusV(); S._kusV = 0; v.deger *= 0.88; v.bakim = kis(v.bakim - 20); return "Radyonun sesini açtın; artık o ses duyulmuyor."; } },
  ] },
  { id: "pz-dava", w: 60, k: () => !!S._otoDava, b: "Sattığın araba", m: () => `Arabanı alan ${S._otoDava.ad} kusuru öğrenmiş. "Bana bunu söylemedin" diyor ve parasını istiyor.`, s: [
    { a: () => `Farkı öde (${tl(fx(S._otoDava ? S._otoDava.n * 0.7 : 0))})`, f: () => { const n = fx(S._otoDava.n * 0.7); S._otoDava = null; para(-n); S.karma = (S.karma || 0) + 3; return `${tl(n)} ödeyip helalleştiniz.`; } },
    { a: "Mahkemede görüşürüz de", f: () => { const n = fx(S._otoDava.n * 1.3); S._otoDava = null; if (sans(0.7)) { para(-n); st("mutluluk", -5); return { m: `Mahkeme ayıbı gizlediğine karar verdi; masraflarla ${tl(n)} ödedin.`, t: "kotu" }; } return "Alıcı davayı takip etmedi, dosya düştü."; } },
  ] },
);

/* ================= Ev ilanları ================= */
const EV_SAYI = [["2+1", 5], ["1+1", 4], ["3+1", 4], ["mustakil", 2], ["villa", 2]], KIRA_SAYI = [["2+1", 4], ["1+1", 3], ["3+1", 2], ["mustakil", 1]];
const EV_SEMT = [["Merkezde", 1.12], ["Metroya yakın", 1.07], ["Sakin semtte", 1], ["Gelişen semtte", 0.92], ["Üniversiteye yakın", 1.03]], KIRA_KAT = { "1+1": 0.8, "2+1": 1.05, "3+1": 1.4, mustakil: 1.9 };
function evIlanlari(kira) {
  const L = [];
  for (const [id, n] of kira ? KIRA_SAYI : EV_SAYI) for (let j = 0; j < n; j++) {
    const k = KONUTLAR.find((x) => x.id === id), tek = id === "mustakil" || id === "villa", an = `${id}${j}${S.sehir}${yrYil()}${kira ? "kr" : "ev"}`, r = tohum(an), [a, b] = EV_OLCU[id], m = r.ara(a, b), yas = r() < 0.2 ? 0 : r.ara(1, 32), semt = !j && !kira ? EV_SEMT[2] : r.sec(EV_SEMT), acil = j ? r() < 0.16 : false, esyali = kira && r() < 0.35, sahip = r() < 0.35;
    const oran = !j && !kira ? 1 : kis(semt[1] * (1 + (m - (a + b) / 2) / ((a + b) / 2) * 0.6) * (1 - (yas - 12) * 0.006) * (1 + r.ara(-4, 4) / 100) * (acil ? 0.91 : 1) * (esyali ? 1.2 : 1), 0.68, 1.42);
    const fiyat = kira ? Math.round(GIDER.kira * sehirBul(S.sehir).k * KIRA_KAT[id] * oran * S.fiyat / 100) * 100 : fx(k.fiyat * sehirBul(S.sehir).e * oran), oda = id === "mustakil" ? "4+1" : id === "villa" ? "6+2" : id;
    const oz = r.sec(tek ? ["meyve ağaçlı bahçe", "geniş teras", "kapalı garaj"] : ["asansörlü", "güney cephe", "kapalı otopark", "ebeveyn banyolu", "geniş balkonlu"]);
    L.push({ k, id, kira: !!kira, tur: kira ? "kira" : "ev", no: yrNo(an + "no", 10).replace(/^0/, "2"), m, net: Math.round(m * 0.86), yas, semt: semt[0], acil, esyali, fiyat, oda, tek, kat: tek ? "2 katlı" : `${r.ara(1, 8)}. kat`, isit: tek ? "Yerden ısıtma" : r.sec(["Kombi", "Kombi", "Merkezi"]), aidat: tek ? 0 : fx(r.ara(6, 28) * 100), mah: r.sec(MAHALLE_AD), galeri: !sahip, kim: sahip ? r.sec(OTO_KISI) : r.sec(EMLAKCI), gun: r.ara(1, 28), an, oz, baslik: `${semt[0]} ${esyali ? "eşyalı " : ""}${id === "villa" ? "havuzlu, deniz manzaralı villa" : id === "mustakil" ? "bahçeli müstakil ev" : oda + " daire"}, ${oz}`, dep: 2 });
  }
  const s = tohum(`${S.sehir}${yrYil()}evsira`); return L.map((x) => [s(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
}
const evFoto = (i) => evCiz(i.id, tohum(i.an + "f"));
const evKonu = (i) => ({ no: i.no, tur: i.kira ? "kira" : "ev", fiyat: i.fiyat, galeri: i.galeri, acil: i.acil, kim: i.kim, baslik: i.baslik, resim: evFoto(i) });
const evAlindi = (i) => (S.bu.evAlinan || []).includes(i.no);
let evTip = 0, evSuz = "tum", evSira = "oneri";
const EV_SUZ = { tum: ["Tümü", () => true], butce: ["Bütçeme uygun", (i) => (i.kira ? kiraEngel(i) == null : i.fiyat <= S.para || !konutHesap(i.fiyat).neden)], b1: ["1+1", (i) => i.id === "1+1"], b2: ["2+1", (i) => i.id === "2+1"], b3: ["3+1", (i) => i.id === "3+1"], tek: ["Müstakil ve villa", (i) => i.tek], acil: ["Acil", (i) => i.acil], sahip: ["Ev sahibinden", (i) => !i.galeri] };
const EV_SIRA = { oneri: ["Önerilen sıralama", () => 0], ucuz: ["Önce en ucuz", (a, b) => a.fiyat - b.fiyat], pahali: ["Önce en pahalı", (a, b) => b.fiyat - a.fiyat], genis: ["Önce en geniş", (a, b) => b.m - a.m], yeni: ["Önce en yeni bina", (a, b) => a.yas - b.yas] };
GIYSI["Ev satın al"] = (K) => {
  const T = evIlanlari(evTip), L = T.filter(EV_SUZ[evSuz][1]).sort(EV_SIRA[evSira][1]), kr = S.kiraEv && S.kiraEv.sehir === S.sehir ? S.kiraEv : null, tip = (n, ad) => `<button class="${evTip === n ? "sec" : ""}" aria-pressed="${evTip === n}" data-a="${act(() => { evTip = n; evSuz = "tum"; sayfaYenile(); })}">${ad}</button>`;
  K.replaceChildren(); yrBas(K, `<div class="ev-tip">${tip(0, "Satılık")}${tip(1, "Kiralık")}</div>
    <nav class="oto-yol" aria-label="Kategori">Emlak <i>›</i> ${evTip ? "Kiralık" : "Satılık"} konut <i>›</i> <b>${esc(S.sehir)}</b></nav>
    ${evTip ? `<p class="ev-not">${evTur() === "kira" ? `Şu an ayda ${tl(kiraTutar() * S.fiyat)} kira ödüyorsun${kr ? ` (${esc(kr.ad.toLocaleLowerCase("tr"))}, ${esc(kr.mah)})` : ""}.` : evTur() === "aile" ? "Ailenin yanında kira ödemiyorsun." : evTur() === "sahip" ? "Kendi evin var; kiralık tutmana gerek yok." : "Yurtta kalıyorsun."}</p>` : ""}
    <div class="oto-suz">${Object.entries(EV_SUZ).filter(([, [, f]]) => T.some(f) || evSuz === "butce").map(([k, [ad, f]]) => `<button class="${k === evSuz ? "sec" : ""}" aria-pressed="${k === evSuz}" data-a="${act(() => { evSuz = k; sayfaYenile(); })}">${ad} <i>${T.filter(f).length}</i></button>`).join("")}</div>
    <div class="oto-ust"><span><b>${L.length}</b> ilan bulundu</span><label><span class="gizli">Sıralama</span><select class="oto-sira">${Object.entries(EV_SIRA).map(([k, [ad]]) => `<option value="${k}"${k === evSira ? " selected" : ""}>${ad}</option>`).join("")}</select></label></div>
    <div class="oto-l">${L.map((i) => yrGit(() => evDetay(i.no), `oto-s${evAlindi(i) ? " alindi" : ""}`, `<span class="oto-f"><span class="oto-r">${evFoto(i)}</span>${evAlindi(i) ? `<em>${i.kira ? "Tuttun" : "Satıldı"}</em>` : i.acil ? '<em class="acil">Acil</em>' : ""}</span><span class="oto-m"><b>${esc(i.baslik)}</b><small>${esc(i.k.ad)}</small><span class="oto-o"><i>${i.m} m²</i><i>${i.kat}</i><i>${i.yas ? i.yas + " yaşında" : "Sıfır bina"}</i></span><span class="oto-a"><strong>${tl(pzFiyat(i))}</strong><small>${i.kira ? "aylık<br>" : ""}${esc(i.mah)}</small></span></span>`)).join("") || '<p class="oto-bos">Bu süzgeçte ilan yok. Başka bir süzgeç dene.</p>'}</div>
    <p class="not">${evTip ? "Tutarken iki aylık depozito ve bir aylık komisyon ödersin." : "Kendi evinde kira ödemezsin. İkinci evini kiraya verebilirsin."} İlanlar her yıl yenilenir.</p>`);
  return { cls: "yr-oto yr-emlak2", tabela: ["Yuvacık", evTip ? "Kiralık konut ilanları" : "Satılık konut ilanları", "ev"], bagla: (el) => { const s = el.querySelector(".oto-sira"); if (s) s.addEventListener("change", () => { evSira = s.value; sayfaYenile(); }); } };
};
function konutHesap(f) { const pes = Math.round(f * 0.2), tutar = f - pes, taksit = taksitHesap("konut", tutar, 10); return { pes, tutar, taksit, neden: S.para < pes ? `Peşinat için ${tl(pes - S.para)} eksiğin var` : krediUygun(taksit) }; }
const evBul = (no) => evIlanlari(0).concat(evIlanlari(1)).find((i) => i.no === no);
/* kiralık için engel: gelir, para ya da oturduğun yer */
function kiraEngel(i) {
  const f = pzFiyat(i), t = evTur();
  if (S.gurbet) return "Yurt dışındayken buradan ev tutamazsın";
  if (t === "sahip") return "Zaten kendi evin var"; if (t === "yurt") return "Yurtta kalıyorsun";
  if (S.para < f * 3) return `Depozito ve komisyon için ${tl(f * 3 - S.para)} eksiğin var`;
  if (yillikGelir() < f * 12 * 2 && S.para < f * 24 && !canli("anne").length && !canli("baba").length) return "Gelirin yetmiyor, kefilin de yok";
  return null;
}
function evAl(k, f, o = {}) {
  const kr = o.kredi ? konutHesap(f) : null; if (kr && kr.neden) return kr.neden;
  if (!kr && S.para < f) return "Bu ev için paran yetmiyor.";
  if (kr) { para(-kr.pes); krediAc("konut", `${k.ad} konut kredisi`, kr.tutar, 10); } else para(-f);
  const v = { tip: "ev", tur: k.id, ad: k.ad, deger: f / S.fiyat, sehir: S.sehir, yil: S.dogum + S.yas, ...(o.v || {}) };
  S.varlik.push(v); vidAl(v);
  const ilk = S.varlik.filter((x) => x.tip === "ev").length === 1; if (ilk) S.evde = false; else kiraSor(v);
  st("mutluluk", kr ? 9 : 10);
  return { m: `${kr ? "Konut kredisiyle " : ""}${ek(S.sehir, "de")} bir ${k.ad.toLocaleLowerCase("tr")} aldın.${ilk ? (kr ? " On yıl boyunca bankaya çalışacaksın ama artık ev sahibisin!" : " Ev sahibi oldun; artık kira yok!") : ""}`, t: "iyi" };
}
function evTut(i) {
  const n = kiraEngel(i); if (n) return n;
  const f = pzFiyat(i), ayni = S.kiraEv; para(-f * 3); S.evde = false; S._kiraNo = (S._kiraNo || 0) + 1;
  S.kiraEv = { sehir: S.sehir, tur: i.id, ad: i.k.ad, kira: f / S.fiyat, mah: i.mah, esyali: i.esyali ? 1 : 0, yil: yrYil() }; (S.bu.evAlinan = S.bu.evAlinan || []).push(i.no); st("mutluluk", 5);
  return { m: `${esc(i.mah)} ${i.k.ad.toLocaleLowerCase("tr")} artık senin yuvan. Depozito ve komisyonla ${tl(f * 3)} ödedin; aylık kiran ${tl(f)}.${ayni ? " Eski evin anahtarını teslim ettin." : ""}`, t: "iyi" };
}
/* oturduğun kiralığın aylık kirası (2026 parasıyla) */
function kiraTutar() { return S.kiraEv && !S.gurbet && S.kiraEv.sehir === S.sehir ? S.kiraEv.kira : GIDER.kira * sehirBul(S.sehir).k; }
function evDetay(no) {
  const i = typeof no === "object" ? evIlanlari(0).find((x) => x.k === no) : evBul(no); if (!i) return evSayfasi();
  const f = pzFiyat(i), s = pzOku(i.no) || {}, bizim = evAlindi(i), h = i.kira ? null : konutHesap(f), kapat = bizim ? (i.kira ? "Bu ev artık senin yuvan" : "Bu ev artık senin") : s.kapali ? "Satıcı seninle görüşmüyor" : null;
  const d = (ad, cls, alt, kapali, fn) => yrDug({ act: act(() => yap(fn)), kapali }, cls, `<span class="st-m"><b>${ad}</b><small>${esc(kapali || alt)}</small></span>`), v = { m: i.m, mah: i.mah, bina: i.yas };
  const al = (kredi) => () => { const n = S.varlik.length, r = evAl(i.k, pzFiyat(i), { kredi, v }); if (S.varlik.length > n) (S.bu.evAlinan = S.bu.evAlinan || []).push(i.no); return r; };
  const T = [["İlan no", i.no], ["Tür", i.k.ad], ["Oda sayısı", i.oda], ["Brüt / net", `${i.m} / ${i.net} m²`], ["Kat", i.kat], ["Bina yaşı", i.yas || "Sıfır"], ["Isıtma", i.isit], ["Aidat", i.aidat ? tl(i.aidat) : "Yok"], i.kira ? ["Eşyalı", i.esyali ? "Evet" : "Hayır"] : ["Tapu", "Kat mülkiyetli"], i.kira ? ["Depozito", tl(f * 2)] : ["Krediye uygun", "Evet"], ["Kimden", i.galeri ? "Emlak ofisinden" : "Ev sahibinden"]];
  return { b: i.k.ad, cls: "yr yr-oto yr-emlak2 yr-detay", tabela: ["Yuvacık", `İlan no ${i.no}`, "ev"], h: `<h3 class="oto-bas">${esc(i.baslik)}</h3><div class="yr-galeri oto-g"><div>${evFoto(i)}<em>1/2</em></div><div class="plan">${planCiz(i.id)}<em>2/2</em></div></div>
    ${bizim ? `<p class="yr-satildi">${i.kira ? "Bu evi tuttun. Güle güle otur!" : "Bu evi sen aldın. Hayırlı olsun!"}</p>` : ""}
    <div class="oto-p"><strong>${f < i.fiyat ? `<s>${tl(i.fiyat)}</s> ` : ""}${tl(f)}${i.kira ? "<small>aylık</small>" : ""}</strong><small>${yrIk("konum")}${esc(S.sehir)}, ${esc(i.mah)}</small></div>
    ${bizim ? "" : yrGit(() => pzSayfasi(() => { const x = evBul(i.no); return x && evKonu(x); }, evSayfasi), "pz-git", `${yrIk("sohbet")}<span><b>${esc(i.kim)} ile yazış</b><small>${s.kapali ? "Konuşma bitti" : s.tamam ? "Fiyatta anlaştınız" : "Soru sor, pazarlık et"}</small></span>`)}
    <h3>İlan bilgileri</h3><dl class="oto-t">${T.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(String(b))}</dd></div>`).join("")}</dl>
    <h3>Açıklama</h3><p class="oto-ac">${esc(`Konum: ${i.semt.toLocaleLowerCase("tr")}. Öne çıkan özelliği: ${i.oz}. ${i.yas === 0 ? "Bina yeni teslim edildi, ilk siz oturacaksınız." : i.yas > 25 ? "Bina eskidir; deprem raporunu sormanızı öneririz." : "Bina bakımlı, komşular düzgündür."} ${i.acil ? "Acil durumdan dolayı bu fiyata, kaçırmayın." : i.kira ? "Düzenli geliri olan kiracı aranıyor." : "Yerinde görmek isteyenler arayabilir."}`)}</p>
    <div class="yr-satici"><span>${esc(i.kim.split(" ").map((x) => x[0]).join("").slice(0, 3))}</span><div><b>${esc(i.kim)}</b><small>${i.galeri ? "Yetkili emlak ofisi" : "Ev sahibi"} · ilanlar kurgudur</small></div></div>
    <div class="yr-karar">${i.kira ? d("Evi tut", "yr-ana", `${tl(f * 3)} öde: depozito, komisyon`, kapat || kiraEngel(i), () => evTut(evBul(i.no))) : d("Peşin satın al", "yr-ana", `Tek ödeme ${tl(f)}`, kapat || (S.para < f ? `${tl(f - S.para)} eksiğin var` : null), al(0)) + d("Konut kredisiyle al", "yr-iki", `Peşinat ${tl(h.pes)}, yılda ${tl(h.taksit)}`, kapat || h.neden, al(1))}</div>` };
}

YIL_KANCA.push(() => { if (S.kiraEv && (S.kiraEv.sehir !== S.sehir || evTur() !== "kira" || S.gurbet)) S.kiraEv = null; const v = evinV(); if (v && v.kir && v.kir.ad) { kayit(`${ek(v.ad, "e")} taşınman gerektiği için kiracın ${v.kir.ad} evi boşalttı.`); delete v.kir; } });
const _ekonomiPazar = ekonomiYili;
ekonomiYili = function () { _ekonomiPazar(); tasitDenetle(); };

/* ================= Kiracılar ================= */
/* v.kir: yok → emlakçı yönetir · "bos" → boş · { ad, is, oran, risk, temiz, kefil, il, yil, borclu } */
const KIRACI_TIP = [["öğretmen", 0.03, 0.96, 0.9], ["memur", 0.03, 0.96, 0.85], ["yazılımcı", 0.06, 1.08, 0.8], ["yeni evli çift", 0.07, 1, 0.85], ["emekli", 0.03, 0.9, 0.95], ["üç öğrenci", 0.15, 1.06, 0.4], ["serbest meslek", 0.15, 1.12, 0.7], ["yeni işe girmiş", 0.18, 1.1, 0.7], ["müzisyen", 0.16, 1.04, 0.5]];
const kiraTam = (v) => v.deger * 0.05 / 12;
function kiraciAday(v) {
  const A = S.bu.kirA = S.bu.kirA || {};
  return A[vidAl(v)] || (A[v.vid] = KIRACI_TIP.slice().sort(() => Math.random() - 0.5).slice(0, 4).map(([is, risk, oran, temiz]) => { const cins = sec(["E", "K"]), kefil = sans(risk > 0.1 ? 0.4 : 0.7) ? 1 : 0; return { ad: `${adSec(cins)} ${sec(SOYADLAR)}`, cins, gor: gorunusUret(cins), yas: is === "emekli" ? rnd(60, 72) : is === "üç öğrenci" ? rnd(19, 23) : rnd(26, 50), is, oran: oran * rnd(96, 104) / 100, risk: risk * (kefil ? 0.6 : 1.2), temiz, kefil, evcil: sans(0.3) ? 1 : 0, il: 55, yil: 0 }; }));
}
function kiraciYerles(v, a) { v.kir = { ...a }; return { m: `${a.ad} ile kira sözleşmesini imzaladınız. Aylık kira ${tl(fx(kiraTam(v) * a.oran))}.`, t: "iyi" }; }
function kiraSor(v) {
  sor({ b: "Bu evi ne yapacaksın?", m: `${v.ad} oturduğun ev değil. Kiraya verirsen düzenli gelir getirir.`, s: [{ a: "Kiracıyı kendim seçeceğim", d: "Kira yüksek, risk sende", ana: true, direkt: true, f: () => { v.kir = "bos"; sayfaAc(() => evYonetSayfasi(v)); } }, { a: "Emlakçı yönetsin", d: "Biraz az kazanırsın ama uğraşmazsın", direkt: true, f: () => { delete v.kir; } }, { a: "Boş dursun", direkt: true, f: () => { v.kir = "bos"; } }] });
}
/* bir yıllık kira geliri (2026 parasıyla). ekonomiYili her ev için bir kez çağırır */
function kiraGeliri(v) {
  if (v === evinV()) return 0;
  const K = v.kir;
  if (K === undefined) return v.deger * 0.045; if (K === "bos") return 0;
  K.yil++; const yil = kiraTam(v) * 12 * K.oran, zor = S.ulke && S.ulke.durum === "kriz" ? 1.6 : 1;
  if (K.borclu) { K.borclu++; return 0; }
  if (sans(K.risk * zor)) { K.borclu = 1; return yil * 0.4; }
  if (K.yil >= 2 && sans(0.13)) { const has = K.temiz < 0.6 && sans(0.6) ? fx(rnd(20, 60) * 1000) : 0; if (has) para(-has); kayit(`Kiracın ${K.ad} ${ek(v.sehir, "de")}ki evden çıktı.${has ? ` Duvarlar ve parke harap olmuş; onarım ${tl(has)} tuttu.` : " Evi tertemiz bıraktı."}`, has ? "kotu" : "olay"); v.kir = "bos"; S._kirBos = vidAl(v); }
  return yil;
}
function evYonetSayfasi(v) {
  if (!S.varlik.includes(v)) return varlikSayfasi();
  vidAl(v); const ben = v === evinV(), K = v.kir, dg = Math.round(v.deger * S.fiyat), sat = Math.round(dg * 0.97), kr = fx(kiraTam(v));
  let h = `<div class="ev-kart">${evCiz(v.tur, tohum(v.ad + v.yil + v.sehir))}<div class="ev-alt"><span class="etiket">${esc(v.sehir)}${v.mah ? ", " + esc(v.mah) : ""} · ${v.yil} yılında alındı</span><b>${tl(dg)}</b><div class="mk-iki"><div><span>Durum</span><b>${ben ? "Burada oturuyorsun" : K === "bos" ? "Boş" : K ? "Kirada" : "Emlakçı yönetiyor"}</b></div><div><span>${ben ? "Konfor" : "Aylık kira"}</span><b>${ben ? evKonfor() : K === "bos" ? "Yok" : tl(fx(K ? kiraTam(v) * K.oran : v.deger * 0.045 / 12))}</b></div></div></div></div>`;
  if (ben) h += bolum("Evin", satir({ a: "Evini düzenle", d: "Eşya, temizlik, tadilat", f: () => sayfaAc(evimSayfasi) }));
  else if (K && K !== "bos") {
    const k = "kr" + v.vid;
    h += `<div class="kisi"><span class="buyuk">${avatar(K.gor, K.yas, K.cins)}</span><div><b>${esc(K.ad)}</b><span>Kiracın, ${esc(K.is)}</span><small>${K.yil ? K.yil + " yıldır oturuyor" : "Yeni taşındı"}${K.kefil ? " · kefili var" : ""}${K.evcil ? " · evcil hayvanı var" : ""}</small><span class="etiket">Aranız</span>${bar(K.il, "yak")}</div></div>`;
    if (K.borclu) h += '<p class="not eksi">Kirasını ödemiyor.</p>';
    const zam = (o, ad) => satir({ a: ad, d: `Yeni kira ${tl(fx(kiraTam(v) * K.oran * o))}`, kapali: S.bu[k + "z"] ? "Bu yıl zam yaptın" : K.borclu ? "Önce eski borcunu ödesin" : null, f: () => yap(() => { S.bu[k + "z"] = 1; const y = K.oran * o; if (sans(kis((y - 1.08) * 2.2 + (o - 1) - K.il / 250, 0, 0.9))) { v.kir = "bos"; return `${K.ad} "Bu parayı veremem" dedi ve bir ay içinde çıktı. Ev boş kaldı.`; } K.oran = y; K.il = kis(K.il - (o > 1.15 ? 18 : 8)); return `${K.ad} biraz söylendi ama yeni kirayı kabul etti.`; }) });
    h += bolum("Kira", [zam(1.08, "Makul zam yap"), zam(1.2, "Yüksek zam yap"),
      satir({ a: "Uğra, hatır sor", kapali: S.bu[k + "u"] ? "Bu yıl uğradın" : null, f: () => yap(() => { S.bu[k + "u"] = 1; K.il = kis(K.il + 12); K.risk *= 0.85; return `${K.ad} çay ikram etti. Musluğun damladığını söyledi, birlikte tamir ettiniz.`; }) }),
      K.borclu ? satir({ a: "Tahliye davası aç", d: tl(fx(35000)), cls: "tehlike", f: () => yap(() => tahliye(v)) }) : satir({ a: "Sözleşmeyi bitir", cls: "tehlike", f: () => yap(() => { if (sans(0.25)) { para(-fx(20000)); v.kir = "bos"; return `${K.ad} itiraz etti; taşınma masrafına ${tl(fx(20000))} verip anlaştınız.`; } v.kir = "bos"; return `${K.ad} anlayışla karşıladı ve evi boşalttı.`; }) })].join(""));
  } else {
    if (K === "bos") h += `<h3>Kiracı adayları</h3>${kiraciAday(v).map((a) => `<button class="satir yr-b kr-a" data-a="${act(() => yap(() => kiraciYerles(v, a)))}"><span class="kr-y">${avatar(a.gor, a.yas, a.cins)}</span><span class="st-m"><b>${esc(a.ad)}</b><small>${esc(a.is)}, ${a.yas} yaşında</small><small>${[a.kefil ? "Kefili var" : "Kefili yok", a.risk > 0.1 ? "Referans vermedi" : "Eski ev sahibi memnun", a.evcil && "Kedisi var"].filter(Boolean).join(" · ")}</small></span><strong>${tl(fx(kiraTam(v) * a.oran))}</strong></button>`).join("")}<p class="not">Ortalama kira ${tl(kr)}. Yüksek teklif veren her zaman düzenli ödemez.</p>`;
    h += bolum("Yönetim", [K === "bos" ? satir({ a: "Emlakçıya bırak", d: `Uğraşmazsın, ayda yaklaşık ${tl(fx(v.deger * 0.045 / 12))}`, f: () => yap(() => { delete v.kir; return "Anahtarı emlakçıya verdin. Kira her ay hesabına yatacak."; }) }) : satir({ a: "Kiracıyı kendin seç", d: "Emlakçıyla sözleşme biter, aday listesi açılır", f: () => { v.kir = "bos"; kaydet(); sayfaYenile(); } })].join(""));
  }
  if (!ben && v.sehir === S.sehir) h += bolum("Taşınma", satir({ a: "Bu eve taşın", d: "Şimdiki evin boşalır", kapali: K && K !== "bos" ? "Önce kiracı çıkmalı" : null, f: () => yap(() => { const e = evinV(); if (e) e.kir = "bos"; S.evde = false; delete v.kir; S.varlik = [v, ...S.varlik.filter((x) => x !== v)]; st("mutluluk", 3); return `${v.ad} artık senin yuvan. İlk gece koliler arasında uyudun.`; }) }));
  h += bolum("Satış", satir({ a: "Evi sat", d: "Tapu dairesinde devredilir", r: tl(sat), cls: "tehlike", f: () => sor({ b: v.ad, m: `${v.ad} bugün ${tl(sat)} ediyor. Satmak ister misin?`, s: [{ a: "Sat", f: () => { if (!S.varlik.includes(v)) return "Bu ev artık senin değil."; para(sat); S.varlik = S.varlik.filter((x) => x !== v); if (!evSahibi() && !S.evde) kayit("Artık kirada oturuyorsun."); return `${v.ad} satıldı: ${tl(sat)}.`; } }, { a: "Vazgeç" }] }) }));
  return { b: v.ad, h };
}
function tahliye(v) {
  const K = v.kir; if (!K || K === "bos") return "Ev zaten boş."; para(-fx(35000));
  if (sans(0.8)) { const n = fx(kiraTam(v) * 12 * K.oran * 0.5); para(n); v.kir = "bos"; S._kirBos = 0; return { m: `Mahkeme tahliye kararı verdi. ${K.ad} evi boşalttı; birikmiş kiranın ${tl(n)} kadarını icradan aldın.`, t: "iyi" }; }
  st("mutluluk", -4); return { m: `Dava uzadı; ${K.ad} hâlâ evinde oturuyor.`, t: "kotu" };
}
const kirBorclu = () => S.varlik.find((v) => v.tip === "ev" && v.kir && v.kir.borclu), kirBosV = () => S.varlik.find((v) => v.vid === S._kirBos && v.kir === "bos"), kirIyi = () => S.varlik.filter((v) => v.tip === "ev" && v.kir && v.kir.ad && !v.kir.borclu && v !== evinV());
OLAYLAR.push(
  { id: "kr-borc", w: 45, k: () => !!kirBorclu() && !S.hapis, b: "Kira gelmiyor", m: () => { const v = kirBorclu(); return `Kiracın ${v.kir.ad} aylardır kira yatırmıyor. "İşler bozuk abi, biraz daha sabret" diye mesaj attı.`; }, s: [
    { a: "Biraz daha sabret", f: () => { const v = kirBorclu(), K = v.kir; K.il = kis(K.il + 10); if (sans(0.4)) { const n = fx(kiraTam(v) * 7 * K.oran); K.borclu = 0; para(n); return { m: `${K.ad} sözünü tuttu ve birikmiş ${tl(n)} kirayı ödedi.`, t: "iyi" }; } return `${K.ad} teşekkür etti. Kira yine gelmedi.`; } },
    { a: () => (kirBorclu() && kirBorclu().kir.kefil ? "Kefiline git" : "İhtarname gönder"), f: () => { const v = kirBorclu(), K = v.kir; if (sans(K.kefil ? 0.8 : 0.4)) { const n = fx(kiraTam(v) * 7 * K.oran); K.borclu = 0; para(n); K.il = kis(K.il - 15); return { m: `${K.kefil ? "Kefil borcu üstlendi" : "İhtarname işe yaradı"}: ${tl(n)} hesabına yattı.`, t: "iyi" }; } return "Yanıt gelmedi. Geriye tahliye davası kalıyor."; } },
    { a: () => `Tahliye davası aç (${tl(fx(35000))})`, f: () => tahliye(kirBorclu()) },
    { a: () => `Taşınma parası ver, çıksın (${tl(fx(15000))})`, f: () => { const v = kirBorclu(), a = v.kir.ad; para(-fx(15000)); v.kir = "bos"; return `${a} bir hafta sonra evi boşalttı. Alacağını sildin ama ev artık boş.`; } },
  ] },
  { id: "kr-bos", w: 40, k: () => !!S._kirBos && !!kirBosV() && !S.hapis, b: "Evin boş kaldı", m: () => `${ek(kirBosV().sehir, "de")}ki ${kirBosV().ad.toLocaleLowerCase("tr")} için yeni kiracı gerekiyor.`, s: [
    { a: () => { const v = kirBosV(), a = v && kiraciAday(v)[0]; return a ? `${a.ad}, ${a.is}: ${tl(fx(kiraTam(v) * a.oran))}` : "İlk aday"; }, f: () => { const v = kirBosV(); S._kirBos = 0; return kiraciYerles(v, kiraciAday(v)[0]); } },
    { a: () => { const v = kirBosV(), a = v && kiraciAday(v)[1]; return a ? `${a.ad}, ${a.is}: ${tl(fx(kiraTam(v) * a.oran))}` : "İkinci aday"; }, f: () => { const v = kirBosV(); S._kirBos = 0; return kiraciYerles(v, kiraciAday(v)[1]); } },
    { a: "Emlakçı ilgilensin", f: () => { const v = kirBosV(); S._kirBos = 0; delete v.kir; return "Emlakçı bir hafta içinde kiracı buldu."; } },
    { a: "Şimdilik boş dursun", f: () => { S._kirBos = 0; return "Evi boş bıraktın. Camlarını ayda bir açıp havalandırıyorsun."; } },
  ] },
  { id: "kr-ariza", w: 2.5, k: () => kirIyi().length > 0 && !S.hapis, b: "Kiracın arıyor", m: () => { const v = sec(kirIyi()); S._kirA = vidAl(v); return `${v.kir.ad}: "${sec(["Kombi bozuldu, ev buz gibi.", "Banyodan alt kata su sızıyor.", "Mutfak dolabının kapağı elimde kaldı."])}"`; }, s: [
    { a: () => `Hemen usta gönder (${tl(fx(12000))})`, f: () => { const v = S.varlik.find((x) => x.vid === S._kirA); para(-fx(12000)); v.kir.il = kis(v.kir.il + 15); v.kir.risk *= 0.9; return `Usta aynı gün geldi. ${v.kir.ad} teşekkür mesajına kalp koydu.`; } },
    { a: "Kiracı kendisi yaptırsın", f: () => { const v = S.varlik.find((x) => x.vid === S._kirA); v.kir.il = kis(v.kir.il - 20); if (sans(0.3)) { const a = v.kir.ad; v.kir = "bos"; S._kirBos = v.vid; return `${a} sözleşmeyi feshedip çıktı.`; } return `${v.kir.ad} parasını kiradan keseceğini söyledi.`; } },
  ] },
);
