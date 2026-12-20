"use strict";
/* Ömür raporu: ölümden sonra hayatın özeti — puan, grafikler, rakamlar, en önemli anlar,
   en iyi karar ve en büyük pişmanlık, kuşakların karşılaştırması. */

/* Günlükteki bir satırın "önem" puanı. */
const ONEMLI = [
  [/Liseden mezun|ortaokulu bitirdi|okula başladı/, 1], [/^(Grip|Bronşit|Migren|Bel fıtığı)/, 0], [/^Arkadaşın .*hayatını kaybetti/, 2], [/^\S+ terfi etti/, 1], [/bebek sahibi oldu|torunun var/, 4], [/doğdun/, 9], [/evlendi(niz|n)|ile evlendiniz/, 10], [/oğlunuz|kızınız|artık sizin çocuğunuz/, 9], [/mezun oldun|Yüksek lisansını|Doktoranı/, 8],
  [/bölümüne yerleştin/, 7], [/İşe alındın|işe başladın/, 6], [/terfi|yükseldin/, 5], [/hayatını kaybetti/, 8], [/boşan/, 8],
  [/cezaevi|hapis|Cezaevi/, 8], [/iflas|battı/, 8], [/açıldı!/, 7], [/Cumhurbaşkanı|Başbakan|Belediye başkanı|milletvekili|seçildin/, 10],
  [/teşhisi kondu|kalp krizi geçirdin/, 6], [/Rozet kazandın/, 3], [/piyango|ikramiye|büyük ikramiye/, 5], [/taşındın|için tek yön bilet/, 5], [/emekli oldun|Emekli oldun/, 6],
  [/Sigarayı bıraktın|İçkiyi bıraktın|bağımlılık tedavisini tamamladın/, 6], [/tükenmişlik|Tükenmişlik/, 5], [/ehliyetini aldın/, 3],
];
function anPuani(l) {
  if (!l || typeof l.m !== "string" || ["baslik", "sistem", "para"].includes(l.t)) return 0;
  let p = l.t === "iyi" ? 2 : l.t === "kotu" ? 2 : l.t === "rozet" ? 1 : 0;
  l.kat = -1;
  for (let i = 0; i < ONEMLI.length; i++) if (ONEMLI[i][0].test(l.m)) { p += ONEMLI[i][1]; l.kat = i; break; }
  return p;
}
function onemliAnlar(n = 10) {
  const L = (S.log || []).map((l, i) => { const k = { ...l, i }; k.p = anPuani(k); return k; }).filter((l) => l.p >= 5);
  /* aynı yıldan en fazla iki, aynı türden en fazla iki an */
  const say = {}, tur = {};
  const sec2 = L.sort((a, b) => b.p - a.p || a.i - b.i).filter((l) => (say[l.y] || 0) < 2 && (l.kat < 0 || (tur[l.kat] || 0) < 2) && ((say[l.y] = (say[l.y] || 0) + 1), (tur[l.kat] = (tur[l.kat] || 0) + 1), true)).slice(0, n);
  return sec2.sort((a, b) => a.i - b.i);
}
/* Tarihçedeki en büyük sıçrama ve düşüş yılları; o yılın en önemli olayıyla. */
function donumNoktalari() {
  const v = S.tarihce || [];
  let iyi = null, kotu = null;
  for (let i = 1; i < v.length; i++) {
    const d = (v[i].m - v[i - 1].m) + (v[i].s - v[i - 1].s) * 0.5 + Math.sign(v[i].n - v[i - 1].n) * Math.min(25, Math.log10(1 + Math.abs(v[i].n - v[i - 1].n)) * 2.5);
    if (!iyi || d > iyi.d) iyi = { y: v[i].y, d };
    if (!kotu || d < kotu.d) kotu = { y: v[i].y, d };
  }
  const olayi = (y, t) => {
    const l = (S.log || []).filter((l) => (l.y === y || l.y === y - 1) && typeof l.m === "string" && (t ? l.t === t : true) && !["baslik", "sistem", "para"].includes(l.t));
    const en = l.sort((a, b) => anPuani(b) - anPuani(a))[0];
    return en && anPuani(en) >= 6 ? en : null;
  };
  return { iyi: iyi && iyi.d > 4 ? olayi(iyi.y, "iyi") : null, kotu: kotu && kotu.d < -4 ? olayi(kotu.y, "kotu") : null };
}
/* Davranışa bağlı pişmanlık ve iyi karar adayları. */
function pismanlikAdayi() {
  const sebep = (S.olumSebep || "").toLocaleLowerCase("tr");
  if (S.bayrak.sigara && /kanser|kalp|akciğer/.test(sebep)) return "Sigarayı hiç bırakmadın; doktorlar bunun ömrünü kısalttığını söyledi.";
  if (S.beden && S.beden.alkol >= 50) return "İçkiyi bırakamadın; sevdiklerinle aranı açtı.";
  if (S.sabika >= 2) return `${S.sabika} kez cezaevine girdin; özgürlüğünün kıymetini geç anladın.`;
  const cs = S.kisiler.filter((p) => p.tip === "cocuk");
  if (cs.length && cs.every((c) => c.yakinlik < 25)) return "Çocuklarınla aranı hiç düzeltemedin; son yıllarında yanında değillerdi.";
  if (S.kisiler.some((p) => p.eskiEs)) return "Evliliğin boşanmayla bitti.";
  if (S.ruh && S.ruh.stres >= 70) return "Hayatın boyunca kendine hiç dinlenme fırsatı vermedin.";
  return null;
}
function iyiKararAdayi() {
  if (S.beden && S.beden.sigaraYil && !S.bayrak.sigara) return "Sigarayı bıraktın; ciğerlerin sana teşekkür etti.";
  const isl = S.log.find((l) => typeof l.m === "string" && /açıldı!/.test(l.m));
  if (isl && S.varlik.some((v) => v.tip === "isletme" && (v.toplamKar || 0) > 0)) return `${isl.m.replace(" Açılışta lokma dağıttın.", "")} Kendi işin sana bol kazanç getirdi.`;
  const es = S.kisiler.find((p) => p.tip === "es");
  if (es && es.yakinlik >= 70) return `${es.ad} ile evlendin; ömür boyu yanında oldu.`;
  if (S.egitim >= 5) return `${bolumAd(S.bolum) || "Üniversite"} okudun; kapılar sana hep açıktı.`;
  return null;
}
function omurPuani() {
  const v = S.tarihce || [];
  const ortM = v.length ? v.reduce((a, d) => a + d.m, 0) / v.length : S.st.mutluluk;
  const servetEn = v.length ? Math.max(...v.map((d) => d.n)) : netServet();
  const torun = S.torun || 0;
  const cocuk = S.kisiler.filter((p) => p.tip === "cocuk").length;
  const es = S.kisiler.some((p) => p.tip === "es" || (p.tip !== "eski" && p.eskiEs === false && p.evli));
  const rozet = (S.log || []).filter((l) => l.t === "rozet").length;
  const p = Math.min(35, S.yas * 0.4) + ortM * 0.25 + Math.min(15, Math.max(0, Math.log10(Math.max(1, servetEn / S.fiyat)) - 4) * 3.5) + Math.min(10, (canli("es").length || S.kisiler.some((p) => p.tip === "es") ? 4 : 0) + cocuk * 1.5 + torun * 0.7) + Math.min(5, rozet);
  return { puan: Math.round(Math.min(100, p)), ortM: Math.round(ortM), servetEn };
}
function omurBasligi(o) {
  if (S.yas < 18) return "Yarım kalan bir hayat";
  if ((S.bayrak.makam || 0) >= 7) return "Tarihe geçen bir ömür";
  if ((S.bayrak.makam || 0) >= 4) return "Halka adanmış bir ömür";
  if (S.sabika >= 2) return "Fırtınalı bir hayat";
  if (o.servetEn / S.fiyat > 1e8) return "Servet içinde bir ömür";
  if (o.ortM >= 70 && S.yas >= 75) return "Uzun ve mutlu bir hayat";
  if ((S.torun || 0) >= 4) return "Kalabalık bir sofranın başı";
  if (o.ortM < 40) return "Zorluklarla geçen bir ömür";
  if (S.yas >= 85) return "Uzun soluklu bir hayat";
  return "Dolu dolu bir ömür";
}

function raporEkrani() {
  const el = $("olum");
  const o = omurPuani();
  const v = (S.tarihce || []).slice();
  const anlar = onemliAnlar(10);
  const dn = donumNoktalari();
  const iyi = iyiKararAdayi() || (dn.iyi && `${dn.iyi.y} yaşında: ${dn.iyi.m}`);
  const kotu = pismanlikAdayi() || (dn.kotu && `${dn.kotu.y} yaşında: ${dn.kotu.m}`);
  const cocuklar = S.kisiler.filter((p) => p.tip === "cocuk");
  const ark = S.kisiler.filter((p) => ["arkadas", "eskiark"].includes(p.tip)).length;
  const rakam = [
    ["Yaşadığı yıl", S.yas], ["En yüksek servet", kisaTL(o.servetEn)], ["Son servet", kisaTL(netServet())],
    ["Ortalama mutluluk", o.ortM], ["Çalıştığı iş", (S.gecmis || []).length + (S.is ? 1 : 0)], ["Çocuk", cocuklar.length],
    ["Torun", S.torun || 0], ["Arkadaş", ark], ["Gezdiği ülke", (S.ulkeler || []).length], ["Kazandığı rozet", (S.log || []).filter((l) => l.t === "rozet").length],
  ];
  let h = `<div class="rapor"><button class="t-geri" data-a="${act(() => olumEkrani())}">‹ Mezar taşı</button>`;
  h += `<div class="r-bas"><div class="r-puan" style="--p:${o.puan}"><b>${o.puan}</b><small>ömür puanı</small></div><div><span class="etiket">Ömür raporu</span><h2>${esc(S.ad)} ${esc(S.soyad)}</h2><p>${S.dogum} – ${S.olumYil} · ${esc(omurBasligi(o))}</p></div></div>`;
  if (v.length >= 2) {
    h += `<div class="gr-kart genis" data-bicim="tl"><div class="gr-bas"><span>Net servet</span><b data-son="${esc(kisaTL(v[v.length - 1].n))}">${esc(kisaTL(v[v.length - 1].n))}</b></div><div class="gr-alan">${cizgiGrafik(v, "n", "#22d3ee", { h: 120, ad: "Net servet" })}</div></div>`;
    h += `<div class="gr-izgara">${[["mutluluk", "m"], ["saglik", "s"]].map(([k, a]) => `<div class="gr-kart" data-bicim="sayi"><div class="gr-bas"><span>${STAT_IK[k]}${STATAD[k]}</span><b data-son="${v[v.length - 1][a]}">${v[v.length - 1][a]}</b></div><div class="gr-alan">${cizgiGrafik(v, a, STAT_RENK[k], { min: 0, max: 100, ad: STATAD[k], izgara: [50] })}</div></div>`).join("")}</div>`;
  }
  h += `<h3>Rakamlarla</h3><div class="r-rakam">${rakam.map(([a, b]) => `<div><b>${esc(String(b))}</b><span>${a}</span></div>`).join("")}</div>`;
  if (iyi || kotu) h += `<div class="r-karar">${iyi ? `<div class="iyi"><span class="etiket">En iyi kararı</span><p>${esc(iyi)}</p></div>` : ""}${kotu ? `<div class="kotu"><span class="etiket">En büyük pişmanlığı</span><p>${esc(kotu)}</p></div>` : ""}</div>`;
  if (anlar.length) h += `<h3>Hayatının en önemli anları</h3><ol class="r-anlar">${anlar.map((l) => `<li class="${l.t}"><span class="r-yas">${l.y === 0 ? "Doğum" : l.y + " yaş"}</span>${olaySimgesi(l.m, l.t)}<p>${esc(l.m)}</p></li>`).join("")}</ol>`;
  const nesil = [...(S.atalar || []), { ad: S.ad, soyad: S.soyad, dogum: S.dogum, olum: S.olumYil, yas: S.yas, meslek: sonMeslek(), servet: netServet(), nesil: S.nesil, sen: 1 }];
  if (nesil.length > 1) {
    const enUzun = Math.max(...nesil.map((a) => a.yas || 0)), enZengin = Math.max(...nesil.map((a) => a.servet || -Infinity));
    h += `<h3>Kuşaklar</h3><div class="r-nesil">${nesil.map((a) => `<div class="${a.sen ? "sen" : ""}"><span class="r-n">${a.nesil || "?"}. kuşak</span><b>${esc(a.ad)} ${esc(a.soyad || "")}</b><small>${a.dogum}–${a.olum || "?"} · ${a.yas} yaş · ${esc(a.meslek || "—")}${a.servet != null ? ` · ${kisaTL(a.servet)}` : ""}</small><span class="r-rek">${a.yas === enUzun ? "En uzun yaşayan" : ""}${a.servet === enZengin && a.servet > 0 ? `${a.yas === enUzun ? " · " : ""}En zengin` : ""}</span></div>`).join("")}</div>`;
  }
  h += `<div class="tuslar"><button class="btn" data-a="${act((b) => raporKopyala(b, o, anlar, iyi, kotu))}">Raporu metin olarak kopyala</button><button class="btn duz" data-a="${act(() => olumEkrani())}">Geri dön</button></div></div>`;
  el.innerHTML = h;
  el.scrollTop = 0;
  if (typeof grafikBagla === "function") grafikBagla(el);
}
function raporKopyala(btn, o, anlar, iyi, kotu) {
  const t = [`${S.ad} ${S.soyad} (${S.dogum}–${S.olumYil}) · ${omurBasligi(o)}`, `Ömür puanı: ${o.puan}/100 · ${S.yas} yıl · en yüksek servet ${kisaTL(o.servetEn)}`, iyi ? `En iyi kararı: ${iyi}` : "", kotu ? `En büyük pişmanlığı: ${kotu}` : "", "", "Önemli anlar:", ...anlar.map((l) => `- ${l.y} yaş: ${l.m}`)].filter((x, i) => x || i === 4).join("\n");
  const bitti = () => { btn.textContent = "Kopyalandı ✓"; };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(bitti, () => { btn.textContent = "Kopyalanamadı"; });
  else btn.textContent = "Kopyalanamadı";
}
