"use strict";
/* Elden Ele, vasıta bölümü: gerçek araçların ilanları, ilan sayfası ve kendi garajın.
   Araçların kendisi otoveri.js'te, fotoğraf bilgisi otofoto.js'te. */

/* ================= ilanlar ================= */
/* her yıl kaç ilan: [sınıf, sayı, sıfır olabilecek ilk kaç ilan] */
const ARAC_SAYI = [["yeni", 8, 4], ["eski", 7, 0], ["klasik", 3, 0], ["sehir", 2, 1], ["elektrik", 3, 2], ["suv", 4, 2], ["luks", 4, 2], ["spor", 3, 1]];
const ARAC_PARCA = ["Kaput", "Tavan", "Bagaj", "Sağ ön çamurluk", "Sağ ön kapı", "Sağ arka kapı", "Sağ arka çamurluk", "Sol ön çamurluk", "Sol ön kapı", "Sol arka kapı", "Sol arka çamurluk"];
const OTO_GALERI = ["Direksiyon Oto", "Köprübaşı Otomotiv", "Yeni Yol Oto", "Kavşak Motorlu Araçlar"], OTO_KISI = ["Murat K.", "Ayşe T.", "Hasan B.", "Elif S.", "Orhan D.", "Zeynep A.", "Kemal Y.", "Derya U."];
const otoKar = (r, L) => { const A = [...L]; for (let q = A.length - 1; q > 0; q--) { const w = Math.floor(r() * (q + 1)); [A[q], A[w]] = [A[w], A[q]]; } return A; };
/* bu yılın ilanları: şehir ve yıl aynı kaldıkça liste değişmez. Bir model aynı yıl iki kez ancak başka renkle çıkar. */
let otoOn = null;
function aracIlanlari() {
  const Y = yrYil(), an = `${S.sehir}${Y}${S.fiyat}`; if (otoOn && otoOn.an === an) return otoOn.L;
  const L = [];
  for (const [t, n, sn] of ARAC_SAYI) {
    const rk = tohum(`${t}${S.sehir}${Y}oto`), M = OTO_M.filter((q) => q.t === t && q.y[0] <= Y); if (!M.length) continue;
    let H = otoKar(rk, M).flatMap((q) => [[q, rk.ara(0, otoSetler(q.id).length - 1)]]); if (t === "yeni") H = [[OTO_ID.egea, H.find((x) => x[0].id === "egea")[1]], ...H.filter((x) => x[0].id !== "egea")];
    for (const [q, s] of [...H]) if (otoSetler(q.id).length > 1) H.push([q, (s + 1) % otoSetler(q.id).length]);
    if (sn) H = [...H.filter((x) => !x[0].y[1]), ...H.filter((x) => x[0].y[1])]; H = H.slice(0, n);
    H.forEach(([q, set], j) => {
      const r = tohum(`${q.id}${set}${S.sehir}${Y}oto`), biten = !!q.y[1] && q.y[1] < Y, sifir = !biten && !q.y[1] && j < sn, mt = r() < 0.62 ? 0 : r.ara(0, q.m.length - 1), M1 = otoMt(q, mt);
      const yil = sifir ? Y : biten ? r.ara(q.y[0], q.y[1]) : Math.max(q.y[0], Y - r.ara(1, 7)), yas = Y - yil, km = sifir ? 0 : biten ? r.ara(q.t === "klasik" ? 96 : 84, q.t === "spor" ? 110 : q.t === "klasik" ? 340 : 290) : Math.max(2, Math.round(yas * r.ara(8, 21) + r.ara(1, 6)));
      const parca = otoKar(r, ARAC_PARCA.map((_, i) => i)), yipr = q.t === "eski" || q.t === "klasik", boya = sifir ? 0 : yipr ? r.ara(0, 4) : r() < 0.4 ? r.ara(1, 2) : 0, degisen = sifir ? 0 : yipr ? r.ara(0, 2) : r() < 0.2 ? 1 : 0;
      const orta = (q.y[0] + (q.y[1] || Y)) / 2, taban = q.f * (M1[8] || 1), oran = sifir ? 1 : biten ? 1 + (yil - orta) * 0.022 + (190 - km) / 190 * 0.16 - boya * 0.014 - degisen * 0.03 + r.ara(-3, 3) / 100 : Math.max(0.42, Math.pow(0.915, yas) - km / 2600 - boya * 0.014 - degisen * 0.04);
      const galeri = sifir || r() < 0.4, renk = otoSetler(q.id)[set].r, ad = otoAd(q, mt), no = yrNo(`${q.id}${set}${S.sehir}${Y}no`, 10).replace(/^0/, "1");
      const kosul = sifir ? r.sec(["Sıfır kilometre, hemen teslim", "Bayiden sıfır, stokta", "Sıfır, plakası sende"]) : q.t === "klasik" ? r.sec(["Koleksiyonluk, garajdan çıkmadı", "Restorasyonu yeni bitti", "Dededen kalma, orijinal", "Orijinal döşeme, yürüyeni kusursuz"]) : !boya && !degisen ? r.sec(["Hatasız, boyasız", "Değişensiz, boyasız, tertemiz"]) : !degisen ? `${boya} parça boyalı, değişen yok` : r.sec(["Masrafsız, bakımlı", "Uygun fiyata, muayenesi yeni", "Aile aracı, bakımları tam"]);
      const model = `${ad} ${M1[7] && /\d/.test(M1[7]) ? "" : M1[0]}`.trim();
      L.push({ q, mt, set, a: { id: q.t, ad, keyif: OTO_KEYIF[q.t], fiyat: taban }, no, kusur: sifir ? null : pzKusur(no, galeri), model, motor: M1[0], yakit: M1[2], vites: M1[3], yil, yas, km: km * 1000, sifir, renk, fiyat: fx(Math.round(Math.max(taban * 0.3, taban * oran) / 1000) * 1000), boyali: new Set(parca.slice(0, boya)), degisen: new Set(parca.slice(boya, boya + degisen)), galeri, kim: galeri ? r.sec(OTO_GALERI) : r.sec(OTO_KISI), uye: Y - r.ara(1, 12), mah: r.sec(MAHALLE_AD), gun: r.ara(1, 28), takas: r() < 0.4, baslik: `${sifir ? "" : yil + " "}${model}, ${kosul.toLocaleLowerCase("tr")}`, ad });
    });
  }
  const s = tohum(`${S.sehir}${Y}sira`), C = L.map((x) => [s(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]); otoOn = { an, L: C }; return C;
}
const kmYaz = (i) => (i.km ? `${NF.format(i.km)} km` : "0 km");
const otoTarih = (i) => { const g = (yrYil() * 7 + i.gun * 13) % 28 + 1; return `${g} ${["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"][i.gun % 12]}`; };
const otoResim = (i, kare = "k") => `<span class="oto-r">${otoImg(i.q.id, i.set, kare, `${i.renk[0]} ${i.model}`)}</span>`;
const otoAlindi = (i) => (S.bu.otoAlinan || []).includes(i.no);
const otoSayi = (n) => String(n).replace(".", ",");

/* ================= liste ================= */
let otoSuz = "tum", otoSira = "oneri", otoMarka = "";
const OTO_SUZ = { tum: ["Tümü", () => true], sifir: ["Sıfır", (i) => i.sifir], ikinci: ["İkinci el", (i) => !i.sifir], ucuz: ["Bütçeme uygun", (i) => pzFiyat(i) <= S.para || !tasitHesap(pzFiyat(i)).neden], elektrik: ["Elektrikli", (i) => i.yakit === "Elektrik"], suv: ["SUV", (i) => i.q.k === "SUV"], luks: ["Lüks", (i) => i.q.t === "luks"], spor: ["Spor", (i) => i.q.t === "spor"], klasik: ["Klasik", (i) => i.q.t === "klasik"], sahip: ["Araç sahibinden", (i) => !i.galeri] };
const OTO_SIRA = { oneri: ["Önerilen sıralama", () => 0], ucuz: ["Önce en ucuz", (a, b) => a.fiyat - b.fiyat], pahali: ["Önce en pahalı", (a, b) => b.fiyat - a.fiyat], guc: ["Önce en güçlü", (a, b) => otoMt(b.q, b.mt)[1] - otoMt(a.q, a.mt)[1]], km: ["Önce en az kilometre", (a, b) => a.km - b.km], yeni: ["Önce en yeni model", (a, b) => b.yil - a.yil] };
/* vitrin: listenin göz alan beş aracı */
const otoVitrin = (T) => { const r = tohum(`${S.sehir}${yrYil()}vitrin`), al = (f) => r.sec(T.filter(f)), V = [al((i) => i.q.t === "spor"), al((i) => i.q.t === "luks" && i.sifir) || al((i) => i.q.t === "luks"), al((i) => i.q.t === "yeni" && i.sifir), al((i) => i.q.t === "klasik"), al((i) => i.q.t === "elektrik"), al((i) => i.q.t === "suv")]; return [...new Set(V.filter(Boolean))]; };
GIYSI["Araba satın al"] = (K) => {
  const P = yrBol(K, /Galeri/); if (!P) return null;
  const T = aracIlanlari(), MR = [...new Set(T.map((i) => i.q.b))].sort((a, b) => a.localeCompare(b, "tr")); if (!MR.includes(otoMarka)) otoMarka = "";
  const mk = (i) => !otoMarka || i.q.b === otoMarka, L = T.filter((i) => mk(i) && OTO_SUZ[otoSuz][1](i)).sort(OTO_SIRA[otoSira][1]);
  P.h3.remove(); const not = K.querySelector(".not"); if (not) not.remove();
  const vit = otoSuz === "tum" && !otoMarka && otoSira === "oneri" ? `<div class="oto-vit" role="group" aria-label="Vitrin ilanları">${otoVitrin(T).map((i) => yrGit(() => arabaDetay(i.no), `oto-v${otoAlindi(i) ? " alindi" : ""}`, `${otoResim(i)}<span><b>${esc(i.ad)}</b><small>${i.yil} · ${kmYaz(i)}</small><strong>${tl(pzFiyat(i))}</strong></span>`)).join("")}</div>` : "";
  yrDegis(P.liste, `<nav class="oto-yol" aria-label="Kategori">Vasıta <i>›</i> Otomobil <i>›</i> ${otoMarka ? `${esc(S.sehir)} <i>›</i> <b>${esc(otoMarka)}</b>` : `<b>${esc(S.sehir)}</b>`}</nav>${vit}
    <div class="oto-suz">${Object.entries(OTO_SUZ).map(([k, [ad, f]]) => { const n = T.filter((i) => mk(i) && f(i)).length; return n || k === otoSuz ? `<button class="${k === otoSuz ? "sec" : ""}" aria-pressed="${k === otoSuz}" data-a="${act(() => { otoSuz = k; sayfaYenile(); })}">${ad} <i>${n}</i></button>` : ""; }).join("")}</div>
    <div class="oto-ust oto-iki"><label><span class="gizli">Marka</span><select class="oto-sira oto-mk"><option value="">Bütün markalar</option>${MR.map((m) => `<option${m === otoMarka ? " selected" : ""}>${esc(m)}</option>`).join("")}</select></label><label><span class="gizli">Sıralama</span><select class="oto-sira oto-sr">${Object.entries(OTO_SIRA).map(([k, [ad]]) => `<option value="${k}"${k === otoSira ? " selected" : ""}>${ad}</option>`).join("")}</select></label></div>
    <p class="oto-say"><b>${L.length}</b> ilan bulundu</p>
    <div class="oto-l">${L.map((i) => yrGit(() => arabaDetay(i.no), `oto-s${otoAlindi(i) ? " alindi" : ""}`, `<span class="oto-f">${otoResim(i)}${otoAlindi(i) ? "<em>Satıldı</em>" : i.sifir ? '<em class="yeni">Sıfır</em>' : ""}</span><span class="oto-m"><b>${esc(i.baslik)}</b><span class="oto-o"><i>${i.yil}</i><i>${kmYaz(i)}</i><i>${i.renk[0]}</i><i>${i.yakit}</i></span><span class="oto-a"><strong>${tl(pzFiyat(i))}</strong><small>${esc(i.mah)}<br>${otoTarih(i)}</small></span></span>`)).join("") || '<p class="oto-bos">Bu süzgeçte ilan yok. Başka bir süzgeç dene ya da seneye yeniden bak.</p>'}</div>
    <p class="not">İlanlar her yıl yenilenir. Arabalar her yıl değer kaybeder. Zorunlu sigorta, vergi, yakıt ve muayene her yıl cebinden çıkar; tutarı ilanın içinde yazar.</p>
    ${yrGit(otoKaynakSayfasi, "oto-kay", `<span>Fotoğraf kaynakları</span>`)}`);
  return { cls: "yr-oto", tabela: ["Elden Ele", "Vasıta ilanları", "araba"], bagla: (el) => { const bag = (c, f) => { const s = el.querySelector(c); if (s) s.addEventListener("change", () => { f(s.value); sayfaYenile(); }); }; bag(".oto-sr", (v) => (otoSira = v)); bag(".oto-mk", (v) => { otoMarka = v; otoSuz = "tum"; }); } };
};

/* ================= ilan sayfası ================= */
function otoAciklama(i) {
  const r = tohum(i.no + "ac"), P = [i.q.d], elk = i.yakit === "Elektrik";
  if (i.sifir) P.push("Araç sıfır kilometredir, plakası henüz takılmamıştır.", r.sec(["Renk seçimi stokla sınırlıdır.", "Teslimat aynı gün yapılır."]), "Üç yıl üretici garantisi vardır.");
  else {
    P.push(i.q.t === "klasik" ? r.sec(["Yağmurda çıkarılmadı, güneşte bırakılmadı.", "Her pazar yarım saat çalıştırılır.", "Yedek parça kutusu da araçla birlikte verilecektir."]) : r.sec(["Aracım garaj arabasıdır, kapalı otoparkta durur.", "İlk sahibinden aldım, o günden beri bende.", "Şehir içinde işe gidip gelmek için kullandım.", elk ? "Evde gece tarifesiyle şarj edildi." : "Uzun yol arabasıdır, yakıtı azdır."]), r.sec(["Bakımları zamanında yapıldı, faturaları duruyor.", elk ? "Batarya sağlığı yüzde 94, raporu mevcut." : "Triger seti ve balataları yeni değişti.", "Lastikleri bu sezon takıldı, muayenesi yeni."]));
    P.push(!i.boyali.size && !i.degisen.size ? "Boyası ve değişeni yoktur; istediğiniz yerde ekspertize girer." : `${[i.boyali.size && `${i.boyali.size} parça boya`, i.degisen.size && `${i.degisen.size} parça değişen`].filter(Boolean).join(" ve ")} vardır, aşağıdaki şemada işaretlidir.`);
  }
  P.push(i.takas ? "Uygun araçla takas olur." : r.sec(["Takas düşünmüyorum.", "Ciddi alıcıya çay ikramımızdır.", "Son fiyatı telefonda sormayın lütfen."]));
  return P.join(" ");
}
/* dört sayılık özet: güç, hızlanma, son hız, tüketim */
const otoGucler = (q, mt) => { const M = otoMt(q, mt); return `<div class="oto-guc">${[["Güç", M[1], "hp"], ["0-100", M[4] == null ? "–" : otoSayi(M[4]), M[4] == null ? "" : "sn"], ["Son hız", M[5], "km/s"], [M[2] === "Elektrik" ? "100 km'de" : "100 km'de", M[6].replace(/ (L|kWh)$/, ""), /kWh/.test(M[6]) ? "kWh" : "L"]].map(([a, b, c]) => `<div><small>${a}</small><b>${b}<i>${c}</i></b></div>`).join("")}</div>`; };
const OTO_KARE = { on: "Önden", arka: "Arkadan", yan: "Yandan", ic: "İç mekân" };
/* kaydırılan galeri; son kare kilometreyi gösteren gösterge paneli */
function otoGaleri(q, set, ek = []) {
  const K = otoKareler(q.id, set), T = [...(K.length ? K.map((k) => [otoImg(q.id, set, k, `${otoAd(q)}, ${(OTO_KARE[k] || "").toLocaleLowerCase("tr")}`), otoKunye(q.id, set, k)]) : [[otoImg(q.id, set, "on"), ""]]), ...ek.map((x) => [x, ""])];
  return `<div class="yr-galeri oto-g">${T.map(([h, kn], n) => `<div>${h}<em>${n + 1}/${T.length}</em>${kn ? `<cite>${esc(kn)}</cite>` : ""}</div>`).join("")}</div>`;
}
function arabaDetay(no) {
  const i = aracIlanlari().find((x) => x.no === no);
  if (!i) return arabaSayfasi();
  const f = pzFiyat(i), pz = pzOku(i.no) || {}, kr = tasitHesap(f), bizim = otoAlindi(i), eksik = f - S.para, engel = bizim ? "Bu araç artık senin" : pz.kapali ? "Satıcı seninle görüşmüyor" : null, kapali = engel ? engel : eksik > 0 ? `${tl(eksik)} eksiğin var` : null, M = otoMt(i.q, i.mt), O = i.q.o;
  const o = { act: act(() => yap(() => otoSatinAl(i))), kapali };
  const tablo = [["İlan no", i.no], ["İlan tarihi", `${otoTarih(i)} ${yrYil()}`], ["Marka", i.q.b], ["Model", `${i.q.a}${i.q.n ? ` (${i.q.n})` : ""}`], ["Motor", i.motor], ["Yıl", i.yil], ["Yakıt", i.yakit], ["Vites", i.vites], ["Kilometre", kmYaz(i)], ["Kasa tipi", i.q.k], ["Motor gücü", `${M[1]} hp`], ["Renk", i.renk[0]], ["Boy, en, yükseklik", `${NF.format(O[0])} × ${NF.format(O[1])} × ${NF.format(O[2])} mm`], ["Garanti", i.sifir ? "3 yıl" : "Yok"], ["Ağır hasar kaydı", pz.bil && i.kusur === "hasar" ? "Var (ekspertiz)" : "Yok"], ["Kimden", i.galeri ? "Galeriden" : "Araç sahibinden"], ["Takas", i.takas ? "Olur" : "Olmaz"]];
  const say = (S2) => [...S2].map((n) => ARAC_PARCA[n]).join(", ");
  return { b: i.model, cls: "yr yr-oto yr-detay", tabela: ["Elden Ele", `İlan no ${i.no}`, "araba"], h: `<h3 class="oto-bas">${esc(i.baslik)}</h3>
    ${otoGaleri(i.q, i.set, [kokpitCiz(i.km, i.yakit === "Elektrik", i.vites === "Düz", i.no)])}
    ${bizim ? '<p class="yr-satildi">Bu aracı sen aldın. Hayırlı olsun!</p>' : ""}
    <div class="oto-p"><strong>${f < i.fiyat ? `<s>${tl(i.fiyat)}</s> ` : ""}${tl(f)}</strong><small>${yrIk("konum")}${esc(S.sehir)}, ${esc(i.mah)}</small></div>
    ${otoGucler(i.q, i.mt)}
    ${bizim ? "" : yrGit(() => pzSayfasi(() => { const x = aracIlanlari().find((y) => y.no === i.no); return x && otoKonu(x); }, arabaSayfasi), "pz-git", `${yrIk("sohbet")}<span><b>${esc(i.kim)} ile yazış</b><small>${pz.kapali ? "Konuşma bitti" : pz.tamam ? "Fiyatta anlaştınız" : "Soru sor, pazarlık et"}</small></span>`)}
    ${pz.bil && i.kusur ? `<p class="pz-son eks">${PZ_KUSUR[i.kusur].ad}. ${PZ_KUSUR[i.kusur].d}</p>` : ""}
    <h3>İlan bilgileri</h3><dl class="oto-t">${tablo.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    ${(() => { const m = gdIlan(i); return `<h3>Yıllık masrafı</h3><dl class="oto-t">${[["Zorunlu trafik sigortası", m.sig], ["Motorlu taşıtlar vergisi", m.mtv], [i.yakit === "Elektrik" ? "Şarj, 12.500 km" : "Yakıt, 12.500 km", m.yak], ["Toplam", m.sig + m.mtv + m.yak]].map(([a, n]) => `<div><dt>${a}</dt><dd>${tl(fx(n))}</dd></div>`).join("")}</dl>`; })()}
    <h3>Açıklama</h3><p class="oto-ac">${esc(otoAciklama(i))}</p>
    <h3>Boya ve değişen</h3><div class="oto-k">${semaCiz(i.boyali, i.degisen)}<ul><li class="or">Orijinal<b>${11 - i.boyali.size - i.degisen.size} parça</b></li><li class="bo">Boyalı<b>${esc(say(i.boyali)) || "Yok"}</b></li><li class="de">Değişen<b>${esc(say(i.degisen)) || "Yok"}</b></li></ul></div>
    <div class="yr-satici"><span>${esc(i.kim.split(" ").map((x) => x[0]).join(""))}</span><div><b>${esc(i.kim)}</b><small>${i.galeri ? "Oto galeri" : "Araç sahibi"}, ${i.uye} yılından beri üye</small></div></div>
    <p class="not">İlan ve satıcılar kurgudur, fiyatlar yaklaşıktır. Marka ve modeller sahiplerine aittir; oyunun bu markalarla bağı yoktur.</p>
    <div class="yr-karar">${yrDug(o, "yr-ana", `<span class="st-m"><b>${bizim ? "Satın alındı" : "Satın al"}</b><small>${esc(kapali || `${tl(f)} öde, noterde devral`)}</small></span>`)}${bizim ? "" : yrDug({ act: act(() => yap(() => otoSatinAl(i, 1))), kapali: engel || kr.neden }, "yr-iki", `<span class="st-m"><b>Taşıt kredisiyle al</b><small>${esc(engel || kr.neden || `Peşinat ${tl(kr.pes)}, 4 yıl, yılda ${tl(kr.taksit)}`)}</small></span>`)}</div>` };
}
/* fotoğrafları çekenler: serbest lisansın istediği künye */
function otoKaynakSayfasi() {
  const F = typeof OTO_FOTO !== "undefined" ? OTO_FOTO : {}, L = OTO_M.filter((q) => F[q.id]).map((q) => [q, F[q.id].flatMap((s) => Object.entries(s.k).map(([k, b]) => [s.r[0], k, b]))]);
  const ls = (t) => { const m = /^CC (BY(?:-SA)?) ([\d.]+)(?: (\w\w))?/.exec(t); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? m[3] + "/" : ""}` : t === "CC0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : ""; }, bag = (u, t) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t));
  return { b: "Fotoğraf kaynakları", h: `<p class="not">Araba fotoğrafları Wikimedia Commons'tan, aşağıdaki kişilerin serbest lisanslı işleridir. Kırpıldı, küçültüldü ve plakaları kapatıldı. 3B arabaların üstü de bu fotoğraflardan yapıldı: gövdeye açıldı, eksik yerleri dolduruldu, bazılarının boyası değiştirildi. Bu hâlleri de aynı lisansla paylaşılır. Marka ve model adları sahiplerinindir; oyunun bu firmalarla bir bağı yoktur.</p>${L.map(([q, K]) => `<details class="oto-kd"><summary>${esc(q.b)} ${esc(q.a)}<small>${K.length} fotoğraf</small></summary><ul class="oto-kl">${K.map(([r, k, b]) => { const [ad, uz] = b[2].split("|"); return `<li><b>${esc(r)}, ${esc((OTO_KARE[k] || k).toLocaleLowerCase("tr"))}</b><span>${bag("https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(ad.replace(/ /g, "_") + "." + (uz || "jpg")), ad)}</span><small>${esc(b[0])}, ${bag(ls(b[1]), b[1])}</small></li>`; }).join("")}</ul></details>`).join("")}` };
}

/* ================= garajın ================= */
/* araç nesnesi her sayfada önce tanınır: eski kayıttaki "Lüks SUV" burada gerçek bir modele dönüşür */
const otoHepsi = () => { for (const v of S.varlik) if (v.tip === "araba" && !v.mod) otoTani(v); };
const _varlikOto = varlikSayfasi;
varlikSayfasi = function () { otoHepsi(); return _varlikOto(); };
/* araç kartı: büyük fotoğraf, plaka, dört özellik */
function otoKart(v) {
  const q = otoTani(v), M = otoMt(q, v.mt || 0);
  return `<div class="oto-garaj">${otoGaleri(q, v.set || 0)}<div class="oto-kim"><div><b>${esc(v.ad)}</b><small>${v.my || v.yil} model · ${esc((otoSetler(q.id)[v.set || 0] || otoSetler(q.id)[0]).r[0])} · ${esc(M[0])}, ${esc(M[3].toLocaleLowerCase("tr"))} vites</small></div><span class="yr-plaka">${yrPlaka(v)}</span></div>${otoGucler(q, v.mt || 0)}</div>`;
}
