"use strict";
/* ÖMÜR — soy ağacı: kuşaklar bağlantı çizgileriyle yukarıdan aşağıya; her ataya dokununca hayat özeti.
   Çocukla devam ederken ataya daha fazla bilgi yazılır: eşi, çocuk ve torun sayısı, ölüm sebebi, ömür başlığı ve puanı, eğitimi, şehri. */

const _devamSoy = devam;
devam = function (c) {
  const eski = S;
  const es = aile("es").slice(-1)[0] || aile("eski").filter((p) => p.eskiEs).slice(-1)[0];
  let o = null, baslik = "";
  try { if (typeof omurPuani === "function") { o = omurPuani(); baslik = omurBasligi(o); } } catch (e) {}
  const bilgi = {
    es: es ? { ad: es.ad, soyad: es.soyad, cins: es.cins, gor: es.gor, bosandi: es.tip === "eski" } : null,
    cocuk: aile("cocuk").length, torun: eski.torun || 0, sebep: eski.olumSebep || "", sehir: eski.sehir,
    egitim: EGITIM_AD[eski.egitim] + (eski.bolum && typeof bolumAd === "function" ? `, ${bolumAd(eski.bolum).replace(/\s*\(.*\)$/, "")}` : ""),
    baslik, puan: o ? o.puan : null, devamEden: c.ad, sabika: eski.sabika || 0, makam: eski.bayrak && eski.bayrak.makam ? MAKAM[eski.bayrak.makam].ad : null,
    hayal: eski.hayal && typeof HAYALLER !== "undefined" ? (() => { const h = HAYALLER.find((x) => x.id === eski.hayal.id); return h ? { ad: h.ad, tamam: !!eski.hayal.tamam } : null; })() : null,
  };
  const r = _devamSoy(c);
  const a = S.atalar && S.atalar[S.atalar.length - 1];
  if (a && a.ad === eski.ad && a.dogum === eski.dogum) { Object.assign(a, bilgi); kaydet(); }
  return r;
};

const soyAv = (gor, yas, cins, olu) => avatar(gor, yas, cins, { olu, bg: olu ? "#cbc6bb" : "#e4ded2" });
function soyDugum(o) {
  const ic = `<span class="soy-av">${o.av}</span><span class="soy-m"><b>${esc(o.ad)}</b><small>${esc(o.alt)}</small>${o.alt2 ? `<small>${esc(o.alt2)}</small>` : ""}</span>`;
  return o.f ? `<button class="soy-d ${o.cls || ""}" data-a="${act(o.f)}">${ic}</button>` : `<div class="soy-d ${o.cls || ""}">${ic}</div>`;
}
function soyKusak(etiket, ic, cls = "") {
  return ic ? `<div class="soy-k ${cls}"><span class="soy-etiket">${esc(etiket)}</span><div class="soy-sira">${ic}</div></div>` : "";
}
function soyAgaciSayfasi() {
  const atalar = S.atalar || [];
  const ebeveyn = [...aile("anne"), ...aile("baba")];
  const direkt = ebeveyn.find((p) => atalar.some((a) => a.ad === p.ad && a.soyad === p.soyad));
  const es = canli("es")[0] || aile("es").slice(-1)[0];
  const enUzun = atalar.length ? atalar.reduce((m, a) => (a.yas > m.yas ? a : m), atalar[0]) : null;
  const kurucu = atalar[0];
  let h = `<div class="mk"><span class="etiket">${esc(S.soyad)} ailesi</span><b>${S.nesil}. kuşak</b>
    <div class="mk-iki"><div><span>Kurucu</span><b>${kurucu ? esc(kurucu.ad) + " · " + kurucu.dogum : "Sensin"}</b></div><div><span>En uzun yaşayan</span><b>${enUzun && enUzun.yas > S.yas ? `${esc(enUzun.ad)} · ${enUzun.yas}` : `Sen · ${S.yas}`}</b></div>
    <div><span>Ortalama ömür</span><b>${atalar.length ? Math.round(atalar.reduce((t, a) => t + a.yas, 0) / atalar.length) + " yıl" : "—"}</b></div><div><span>Torun</span><b>${S.torun || 0}</b></div></div></div>`;
  if (srL().length || S.asir) h += srL().concat(S.asir || []).map(srSatir).join("");
  h += `<p class="not">${atalar.length ? "Bir ataya dokun, hayatının özetini gör." : "Çocuğunla devam ettikçe ağaç yukarı doğru büyür."}</p><div class="soy">`;
  atalar.forEach((a, i) => {
    const son = i === atalar.length - 1;
    const esD = son && direkt ? ebeveyn.find((p) => p !== direkt) : null;
    const esBilgi = a.es || (esD ? { ad: esD.ad, soyad: esD.soyad, cins: esD.cins, gor: esD.gor } : null);
    let ic = soyDugum({ av: soyAv(a.gor, a.yas, a.cins, true), ad: `${a.ad} ${a.soyad}`, alt: `${a.dogum}–${a.olum}`, alt2: `${a.yas} yıl${a.meslek && a.meslek !== "—" ? " · " + a.meslek : ""}`, cls: "olu", f: () => sayfaAc(() => ataSayfasi(a)) });
    if (esBilgi) ic += `<span class="soy-kalp">♥</span>` + soyDugum({ av: soyAv(esBilgi.gor, esD ? esD.yas : a.yas, esBilgi.cins, esD ? !esD.canli : true), ad: esBilgi.ad, alt: esD ? (esD.canli ? `${esD.yas} yaşında` : "Vefat etti") : esBilgi.bosandi ? "Eski eşi" : "Eşi", cls: esD && esD.canli ? "kucuk" : "kucuk olu", f: esD ? () => sayfaAc(() => kisiSayfasi(esD)) : null });
    h += soyKusak(`${a.nesil}. kuşak${a.cocuk ? ` · ${a.cocuk} çocuk` : ""}`, ic, "cift");
  });
  if (!atalar.length && ebeveyn.length) h += soyKusak("Anne ve baba", ebeveyn.map((p) => soyDugum({ av: kisiAvatar(p), ad: `${p.ad} ${p.soyad}`, alt: `${p.tip === "anne" ? "Annen" : "Baban"} · ${p.canli ? p.yas + " yaşında" : "vefat etti"}`, cls: p.canli ? "" : "olu", f: () => sayfaAc(() => kisiSayfasi(p)) })).join('<span class="soy-kalp">♥</span>'), "cift");
  let sen = soyDugum({ av: soyAv(S.gor, S.yas, S.cins, S.olu), ad: `${S.ad} ${S.soyad}`, alt: `Sen · ${S.yas} yaşında`, alt2: typeof sonMeslek === "function" ? sonMeslek() : "", cls: "sen" });
  if (es) sen += `<span class="soy-kalp">♥</span>` + soyDugum({ av: kisiAvatar(es), ad: es.ad, alt: es.canli ? `Eşin · ${es.yas}` : "Eşin · vefat etti", cls: es.canli ? "kucuk" : "kucuk olu", f: () => sayfaAc(() => kisiSayfasi(es)) });
  h += soyKusak(`${S.nesil}. kuşak · sen`, sen, "cift");
  const kardes = aile("kardes");
  if (kardes.length) h += `<div class="soy-yan"><span class="soy-etiket">Kardeşlerin</span><div class="soy-cipler">${kardes.map((p) => `<button class="soy-cip ${p.canli ? "" : "olu"}" data-a="${act(() => sayfaAc(() => kisiSayfasi(p)))}"><span class="mini">${kisiAvatar(p)}</span>${esc(p.ad)}<small>${p.canli ? p.yas : "†"}</small></button>`).join("")}</div></div>`;
  const cocuk = aile("cocuk");
  h += soyKusak(`${S.nesil + 1}. kuşak · çocukların`, cocuk.map((c) => soyDugum({ av: kisiAvatar(c), ad: c.ad, alt: `${c.cins === "K" ? "Kızın" : "Oğlun"} · ${c.canli ? c.yas : "vefat etti"}`, alt2: c.canli && typeof cocukDurum === "function" ? cocukDurum(c) : "", cls: c.canli ? "" : "olu", f: () => sayfaAc(() => kisiSayfasi(c)) })).join(""));
  const torunlu = cocuk.filter((c) => c.torunlar && c.torunlar.length);
  if (torunlu.length) h += soyKusak(`${S.nesil + 2}. kuşak · torunların`, torunlu.map((c) => `<div class="soy-torun"><small>${esc(ek(c.ad, "in"))} çocukları</small><div class="soy-cipler">${c.torunlar.map((t) => `<span class="soy-cip"><span class="mini torun">${esc(t.ad[0])}</span>${esc(t.ad)}<small>${S.dogum + S.yas - t.dogum}</small></span>`).join("")}</div></div>`).join(""));
  else if (S.torun) h += soyKusak(`${S.nesil + 2}. kuşak · torunların`, `<div class="soy-torun"><small>${S.torun} torun</small></div>`);
  h += "</div>";
  return { b: "Soy ağacı", h };
}
function ataSayfasi(a) {
  const satirlar = [
    ["Yaşadığı yıllar", `${a.dogum}–${a.olum} · ${a.yas} yıl`],
    ["Meslek", a.meslek || "—"],
    a.egitim && ["Eğitim", a.egitim],
    a.sehir && ["Şehir", a.sehir],
    ["Servet", a.servet != null ? kisaTL(a.servet) : "—"],
    a.es !== undefined && [a.es && a.es.bosandi ? "Eski eşi" : "Eşi", a.es ? `${a.es.ad} ${a.es.soyad}` : "Hiç evlenmedi"],
    a.cocuk !== undefined && ["Çocuk · torun", `${a.cocuk} çocuk · ${a.torun || 0} torun`],
    a.makam && ["En yüksek makam", a.makam],
    a.sabika && ["Sabıka", `${a.sabika} kez`],
    a.hayal && ["Hayali", `${a.hayal.ad} · ${a.hayal.tamam ? "gerçekleşti" : "yarım kaldı"}`],
    a.sebep && ["Ölüm sebebi", a.sebep[0].toLocaleUpperCase("tr") + a.sebep.slice(1)],
    a.devamEden && ["Soyu sürdüren", a.devamEden],
  ].filter(Boolean);
  let h = `<div class="ata-bas"><span class="ata-av">${soyAv(a.gor, a.yas, a.cins, true)}</span><div><span class="etiket">${a.nesil}. kuşak</span><h2>${esc(a.ad)} ${esc(a.soyad)}</h2>${a.baslik ? `<p>${esc(a.baslik)}${a.puan != null ? ` · ömür puanı ${a.puan}` : ""}</p>` : ""}</div></div>`;
  h += `<div class="liste">${satirlar.map(([k, v]) => `<div class="satir duz"><span class="st-m"><small>${esc(k)}</small><b>${esc(String(v))}</b></span></div>`).join("")}</div>`;
  if (a.cocuk === undefined) h += `<p class="not">Bu ata eski bir sürümde kaydedildiği için ayrıntıları eksik.</p>`;
  return { b: `${a.ad} ${a.soyad}`, h };
}
