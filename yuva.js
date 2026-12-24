"use strict";
/* ÖMÜR — kayıt yuvaları: aynı anda üç ayrı hayat. Her hayat kendi yuvasına otomatik kaydedilir (S._yuva);
   giriş ekranında yuvalar listelenir, silinir, doluysa yeni hayat bir yuvanın yerine geçer.
   Oyun içinden başka bir yuvaya geçilebilir ya da hayatın o anı boş bir yuvaya kopyalanabilir.
   KAYIT anahtarı "son oynanan hayat" olarak kalır; eski tek kayıtlı oyunlar ilk açılışta 1. yuvaya taşınır. */

const YUVA_SAYI = 3;
const yuvaKey = (n) => "omur_yuva_" + n;
let _hedefYuva = 0;
const yuvaOku = (n) => yukle(yuvaKey(n), null);
const yuvalar = () => Array.from({ length: YUVA_SAYI }, (_, i) => ({ n: i + 1, s: yuvaOku(i + 1) }));
function bosYuva() { const y = yuvalar().find((x) => !x.s); return y ? y.n : 0; }
function yuvaSil(n) {
  if (!n) return;
  try { localStorage.removeItem(yuvaKey(n)); } catch (e) {}
  const k = yukle(KAYIT, null);
  if (k && k._yuva === n) { try { localStorage.removeItem(KAYIT); } catch (e) {} }
}
function yuvaGoc() {
  const k = yukle(KAYIT, null);
  if (!k || k.v !== 1) return;
  const ayni = k._yuva && yuvaOku(k._yuva);
  if (ayni && ayni.id === k.id) return;
  const n = bosYuva();
  if (!n) return;
  k._yuva = n; k._son = k._son || Date.now();
  yaz(yuvaKey(n), k); yaz(KAYIT, k);
}

/* her kayıtta hayat kendi yuvasına da yazılır */
const _kaydetYuva = kaydet;
kaydet = function () {
  if (!S) return;
  if (!S._yuva) { S._yuva = _hedefYuva || bosYuva() || 0; _hedefYuva = 0; }
  S._son = Date.now();
  // aynı metin iki yere yazılır; hayatı iki kez metne çevirmeye gerek yok
  let j; try { j = JSON.stringify(S); } catch (e) { return _kaydetYuva(); }
  for (const k of S._yuva ? [KAYIT, yuvaKey(S._yuva)] : [KAYIT]) try { localStorage.setItem(k, j); } catch (e) {}
};
/* çocukla devam eden kuşak aynı yuvada kalır */
const _devamYuva = devam;
devam = function (c) { _hedefYuva = (S && S._yuva) || 0; return _devamYuva(c); };
/* ölümden sonra "Yeni bir hayat" aynı yuvayı kullanır */
const _girisAcYuva = girisAc;
girisAc = function (yeniForm) {
  _hedefYuva = yeniForm && S && S.olu ? S._yuva || 0 : 0;
  yuvaGoc();
  return _girisAcYuva(yeniForm);
};

function zamanOnce(t) {
  if (!t) return "";
  const d = (Date.now() - t) / 60000;
  if (d < 2) return "az önce";
  if (d < 60) return `${Math.round(d)} dk önce`;
  if (d < 60 * 24) return `${Math.round(d / 60)} saat önce`;
  const g = Math.round(d / 1440);
  return g < 30 ? `${g} gün önce` : new Date(t).toLocaleDateString("tr-TR");
}
function yuvaDurum(s) {
  if (s.olu) return `${s.yas} yaşında öldü`;
  const is = s.hapis ? "Cezaevinde" : s.is ? s.is.unvan : s.emekli ? "Emekli" : s.okul ? s.okul.ad : s.yas < 6 ? "Okul öncesi" : "İşsiz";
  return `${s.yas} yaşında · ${is}`;
}
function yuvaKart(n, s, f, sil, cls = "") {
  return `<div class="yuva ${s.olu ? "olu" : ""} ${cls}">
    <button class="yuva-ac" data-a="${act(f)}"><span class="yn">${n}</span><span class="mini">${avatar(s.gor, s.yas, s.cins, { olu: s.olu, bg: s.olu ? "#2a2e3d" : "#2a3146" })}</span>
      <span class="yuva-m"><b>${esc(s.ad)} ${esc(s.soyad)}</b><small>${esc(yuvaDurum(s))}</small><small>${s.nesil > 1 ? s.nesil + ". kuşak · " : ""}${esc(s.sehir)}${s._son ? " · " + zamanOnce(s._son) : ""}</small></span></button>
    ${sil ? `<button class="yuva-sil" aria-label="Yuvayı sil" data-a="${act(sil)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg></button>` : ""}
  </div>`;
}
const bosKart = (n) => `<div class="yuva bos"><span class="yn">${n}</span><span class="yuva-m"><b>Boş yuva</b><small>Yeni bir hayat burada başlar</small></span></div>`;

/* giriş ekranındaki yuva listesi */
function yuvaKartlari() {
  const L = yuvalar();
  if (!L.some((x) => x.s)) return "";
  return `<h3 class="yuva-bas">Hayatların</h3><div class="yuvalar">${L.map(({ n, s }) => (s ? yuvaKart(n, s, () => yuvaAc(n), () => yuvaSilSor(n)) : bosKart(n))).join("")}</div>`;
}
function yuvaAc(n) {
  const s = yuvaOku(n);
  if (!s) return girisAc();
  S = s; S.bu = S.bu || {}; S._yuva = n;
  if (typeof ozellikKur === "function") ozellikKur(S);
  yaz(KAYIT, S);
  oyunAc();
}
function yuvaSilSor(n) {
  const s = yuvaOku(n);
  if (!s) return girisAc();
  $("giris-ic").innerHTML = `<h1 class="kucuk">Yuvayı sil</h1>
    <div class="yuvalar">${yuvaKart(n, s, () => {})}</div>
    <p class="alt">${esc(s.ad)} ${esc(s.soyad)} adlı hayat ${s.olu ? "" : "bütün kuşaklarıyla "}silinecek. Mezarlık ve rozetler kalır. Bu işlem geri alınamaz.</p>
    <div class="tuslar"><button class="btn tehlike buyuk" data-a="${act(() => { yuvaSil(n); if (S && S._yuva === n) S = null; girisAc(); })}">Sil</button>
    <button class="btn" data-a="${act(() => girisAc())}">Vazgeç</button></div>`;
}
/* yeni hayat başlatırken yer kontrolü */
function yuvaliBasla(fn) {
  const n = bosYuva();
  if (n) { _hedefYuva = n; return fn(); }
  $("giris-ic").innerHTML = `<h1 class="kucuk">Yuvalar dolu</h1>
    <p class="alt">Üç yuvada da bir hayat var. Yeni hayat hangisinin yerine geçsin? Seçtiğin hayat silinecek.</p>
    <div class="yuvalar">${yuvalar().map(({ n: k, s }) => yuvaKart(k, s, () => { _hedefYuva = k; fn(); })).join("")}</div>
    <button class="btn" data-a="${act(() => girisAc())}">Vazgeç</button>`;
}

/* oyun içi: yuvalar sayfası */
function yuvaSayfasi() {
  const L = yuvalar();
  const bos = L.filter((x) => !x.s);
  const kart = ({ n, s }) => {
    if (!s) return bosKart(n);
    if (S && n === S._yuva) return yuvaKart(n, S, () => sayfaKapat(), null, "aktif");
    return yuvaKart(n, s, () => sor({ b: `${s.ad} ${s.soyad}`, m: `Bu hayat kaydedilecek ve ${n}. yuvadaki hayata geçeceksin.`, s: [
      { a: "Geç", direkt: true, f: () => { kaydet(); sayfaKapat(); kuyruk.length = 0; $("dlg").hidden = true; yuvaAc(n); } },
      { a: "Vazgeç" },
    ] }));
  };
  let h = `<p class="not">Aynı anda üç ayrı hayat sürdürebilirsin. Her hayat yıl geçtikçe kendi yuvasına kaydedilir.</p>`;
  h += `<div class="yuvalar">${L.map(kart).join("")}</div>`;
  h += bolum("Bu an", satir({ a: "Bu anı boş bir yuvaya kaydet", d: bos.length ? `${bos[0].n}. yuvaya bir kopya; istediğinde buradan devam edersin` : "Boş yuva yok", kapali: !bos.length ? true : S.olu ? "Hayat sona erdi" : null, f: () => yap(() => {
    const k = JSON.parse(JSON.stringify(S));
    k._yuva = bos[0].n; k.id = Date.now(); k._son = Date.now(); k._kopya = S.yas;
    yaz(yuvaKey(k._yuva), k);
    return { m: `Hayatının bu anı (${S.yas} yaş) ${k._yuva}. yuvaya kaydedildi. Oradan farklı bir yol deneyebilirsin.`, t: "iyi" };
  }) }));
  return { b: "Kayıt yuvaları", h };
}
