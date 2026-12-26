"use strict";
/* Telefonun kendisi ve uygulama arayüzleri: kilit ekranı, ana ekran, bildirim merkezi, durum çubuğu, uygulama açılışı.
   Oyun mantığı cep.js ve ask.js'te; burada yalnızca görünüm ve dokunma hareketleri var. Uygulamaların hepsi kurgusaldır. */

/* ================= Çizim: uygulama simgeleri ve arayüz simgeleri ================= */
const UYG_IK = {
  laklak: '<path d="M9.2 3.5C5.2 3.5 2 6.1 2 9.4c0 1.8 1 3.4 2.6 4.5L4 17l3.3-1.8c.6.1 1.2.2 1.9.2 4 0 7.2-2.7 7.2-6S13.2 3.5 9.2 3.500z"/><path d="M18 9.600c0 4-3.7 7.2-8.2 7.4 1.2 1.5 3.2 2.4 5.5 2.4.6 0 1.1 0 1.6-.2L20 21l-.6-2.900c1.6-1 2.6-2.5 2.6-4.2 0-1.8-1.5-3.4-4-4.300z" opacity=".72"/>',
  karecik: '<rect x="3.5" y="3.5" width="10" height="10" rx="2.6"/><rect x="15.3" y="3.5" width="5.2" height="10" rx="2" opacity=".72"/><rect x="3.5" y="15.3" width="10" height="5.2" rx="2" opacity=".72"/><circle cx="17.9" cy="17.9" r="2.6"/>',
  kalp: '<path d="M9.5 19.500S2 15 2 9.600A4.2 4.2 0 0 1 9.5 7a4.2 4.2 0 0 1 7.5 2.600c0 5.4-7.5 9.9-7.5 9.900z"/><path d="M17.6 5.200c2.6-.4 4.4 1.7 4.4 4.1 0 4.3-4.6 7.9-6.7 9.3 2-2.2 4-5.3 4-9 0-1.7-.6-3.3-1.7-4.400z" opacity=".72"/>',
  meydan: '<path d="M3 9.500v5a1.5 1.5 0 0 0 1.5 1.500H7l1.2 4.200a1.2 1.2 0 0 0 1.2.8h1.100a1 1 0 0 0 1-1.300L10.5 16l7.5 3.500v-15L9.5 8H4.500A1.5 1.5 0 0 0 3 9.500z"/><path d="M20 8.500a4.5 4.5 0 0 1 0 7z" opacity=".72"/>',
  banka: '<path d="M12 2.800l9 4.900v2H3v-2z"/><path d="M4.8 11h2.600v6H4.800zM10.7 11h2.600v6h-2.600zM16.6 11h2.600v6h-2.600z" opacity=".8"/><rect x="3" y="18.2" width="18" height="2.8" rx="1"/>',
  borsa: '<rect x="4" y="12" width="3.6" height="8.5" rx="1.2" opacity=".72"/><rect x="10.2" y="8.5" width="3.6" height="12" rx="1.2" opacity=".85"/><rect x="16.4" y="4" width="3.6" height="16.5" rx="1.2"/>',
  haber: '<path d="M3 5.500A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.500V20H5a2 2 0 0 1-2-2z"/><path d="M18.3 9H20a1 1 0 0 1 1 1v8a2 2 0 0 1-2.7 1.900z" opacity=".72"/><path d="M5.5 7h9v3.500h-9zM5.5 12.500h9M5.5 15h9M5.5 17.300h5.5" stroke="rgba(20,30,50,.62)" stroke-width="1.3" fill="rgba(20,30,50,.62)"/>',
  is: '<path d="M8 6.500V5.200A2.2 2.2 0 0 1 10.2 3h3.600A2.2 2.2 0 0 1 16 5.200v1.300h-2V5h-4v1.500z"/><path d="M3 8.500A2 2 0 0 1 5 6.500h14a2 2 0 0 1 2 2v3.700c-2.6 1.2-5.7 1.8-9 1.800s-6.4-.6-9-1.800z"/><path d="M3 14c2.7 1.2 5.7 1.8 9 1.800s6.3-.6 9-1.800v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" opacity=".75"/>',
  saglik: '<path d="M12 20.800S2.5 15.3 2.5 8.900A5 5 0 0 1 12 6.500a5 5 0 0 1 9.5 2.400c0 6.4-9.5 11.9-9.5 11.900z"/><path d="M4.5 12.300h3.800l1.5-3 2.5 5.6 1.7-3.4 1 .8h4.5" fill="none" stroke="#d91c4a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
  galeri: '<circle cx="16.5" cy="7.5" r="2.7" opacity=".8"/><path d="M2.5 18.500l6-9a1.2 1.2 0 0 1 2 0l3.7 5.5 1.6-2a1.2 1.2 0 0 1 1.9 0l3.8 5.500a1.3 1.3 0 0 1-1.1 2H3.600a1.3 1.3 0 0 1-1.1-2z"/>',
  oyun: '<path d="M7.5 6.500h9A5.5 5.5 0 0 1 22 12.200l-.3 3.900a2.6 2.6 0 0 1-4.6 1.400l-1.9-2.300H8.800l-1.9 2.300a2.6 2.6 0 0 1-4.6-1.400L2 12.200a5.5 5.5 0 0 1 5.5-5.700z"/><path d="M7.6 9v4M5.6 11h4" stroke="#b45309" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.3" cy="12.3" r="1.15" fill="#b45309"/><circle cx="17.9" cy="9.8" r="1.15" fill="#b45309"/>',
  pervane: '<path d="M11.300 11.500C9.500 5.500 4.500 3.500 2.600 5.200c-1.600 1.500-.6 5.600 3.200 7-2.600 1.400-2.900 4.600-1.300 5.700 2.200 1.500 5.600-1.200 6.800-5.200z"/><path d="M12.700 11.500c1.800-6 6.800-8 8.700-6.300 1.600 1.500.6 5.600-3.200 7 2.600 1.400 2.900 4.600 1.300 5.700-2.200 1.500-5.600-1.200-6.800-5.200z" opacity=".8"/><rect x="11.200" y="8" width="1.600" height="11.500" rx=".8"/>',
  ayar: '<g>' + [0, 45, 90, 135].map((a) => `<rect x="10.1" y="1.8" width="3.8" height="20.4" rx="1.3" transform="rotate(${a} 12 12)"/>`).join("") + '<circle cx="12" cy="12" r="7.4"/></g><circle cx="12" cy="12" r="3.2" fill="#5b6070"/>',
};
const OI = {
  geri: '<path d="M15 4.500L7.5 12l7.5 7.5"/>', ara: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.600l4.6 4.6"/>', arti: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ahize: '<path d="M6.5 3.800l2.7.6 1.3 3.7-1.9 1.700a12.5 12.5 0 0 0 5.6 5.600l1.7-1.9 3.7 1.3.6 2.700a2.2 2.2 0 0 1-2.3 2.500C10.5 19.6 4.4 13.5 4 6.100a2.2 2.2 0 0 1 2.5-2.300z"/>',
  gonder: '<path d="M4 11.800L20 4l-5.5 16.5-3.2-6.300z"/><path d="M11.3 14.200L20 4"/>', kalp: '<path d="M12 20S3.5 15 3.5 9.200A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.200C20.5 15 12 20 12 20z"/>',
  yorum: '<path d="M20.3 11.500a8 8 0 0 1-11.8 7L4 20l1.4-4.300a8 8 0 1 1 14.9-4.200z"/>', tekrar: '<path d="M4 9.500L7 6.500l3 3M7 6.500V15a2.5 2.5 0 0 0 2.5 2.500H13M20 14.500l-3 3-3-3M17 17.500V9a2.5 2.5 0 0 0-2.5-2.500H11"/>',
  goz: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>', gozkapali: '<path d="M4 4l16 16M9.5 6.200A9.3 9.3 0 0 1 12 5.800c6 0 9.2 6.2 9.2 6.200a16 16 0 0 1-3 3.600M6.3 7.800A15 15 0 0 0 2.8 12S6 18.2 12 18.200a9 9 0 0 0 3.9-.9"/>',
  kisi: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', kisiler: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.500a6.5 6.5 0 0 1 13 0M16 5.300a3.5 3.5 0 0 1 0 6.400M18 14.200a6.5 6.5 0 0 1 3.5 5.3"/>',
  ev: '<path d="M4 10.500L12 4l8 6.500V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1z"/>', can: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.5 1.500h-15zM10 20.500h4"/>', kare: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M12 8.500v7M8.5 12h7"/>',
  pusula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.500l-2 5-5 2 2-5z"/>', durum: '<circle cx="12" cy="12" r="4"/><path d="M12 3.500a8.5 8.5 0 0 1 7.4 4.300M20.4 12.500a8.5 8.5 0 0 1-4.4 7M12.5 20.500a8.5 8.5 0 0 1-8-5M3.6 11a8.5 8.5 0 0 1 4.7-6.6"/>',
  sohbet: '<path d="M4 5.500h16v11h-8.500L7 20v-3.500H4z"/>', yildiz: '<path d="M12 3.800l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>', kivrim: '<path d="M4 17.500l5.5-6 4 3.500L20 7.500M15 7.500h5v5"/>', kalem: '<path d="M4.5 19.500l1-4.500L16 4.500l3.5 3.500L9 18.500z"/>',
  kilit: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.500V8a3.5 3.5 0 0 1 7 0v2.5"/>', ay: '<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>', simsek: '<path d="M13 3L5.5 13.500h5.500L10.5 21 18.5 10H13z"/>', palet: '<path d="M12 3.500a8.5 8.5 0 1 0 0 17c1.6 0 2-1.2 1.4-2.3-.7-1.2.2-2.4 1.6-2.400h2a3.5 3.5 0 0 0 3.5-3.600C20.3 7.3 16.7 3.5 12 3.500z"/><path d="M7.8 12h.01M9.8 8.200h.01M14.2 8.200h.01"/>',
  para: '<path d="M4 8.500h15M16 5l3.5 3.500L16 12M20 15.500H5M8 12l-3.5 3.500L8 19"/>', kumbara: '<rect x="4" y="6" width="16" height="13" rx="3"/><path d="M4 10.500h16M15.5 15h1.5"/>', takvim: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.500v4M15.5 3.500v4"/>', anahtar: '<path d="M14.5 6.500a4 4 0 0 0 5 5L11 20a2.3 2.3 0 0 1-3.3 0l-.7-.7a2.3 2.3 0 0 1 0-3.300z"/>',
  yaprak: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-12 14M5 20c1.5-4 4-7 8-9"/>', tel: '<rect x="6.5" y="3" width="11" height="18" rx="2.8"/><path d="M10.5 18h3"/>', kum: '<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>', mega: '<path d="M4 10v4h3.500l8 4.500v-13L7.5 10zM18.5 9.500a4 4 0 0 1 0 5"/>',
};
const oik = (ad, dolu) => `<svg viewBox="0 0 24 24" fill="${dolu ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OI[ad] || OI.yildiz}</svg>`;
const uygIk = (u) => `<i class="uik" style="--a:${u.r[0]};--b:${u.r[1]}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${UYG_IK[u.id]}</svg></i>`;
const tikIk = (gor) => `<svg class="tik${gor ? " gor" : ""}" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6.500l3.5 3.500L12 2.500M9 9l1 1 7.5-7.5"/></svg>`;
const ov = (svg, b, ek2) => `<span class="ov ${ek2 || ""}" style="--b:${b}px">${svg}</span>`;
const oDug = (ikon, ad, f, cls, kapali) => `<button class="odug ${cls || ""}" aria-label="${esc(ad)}" data-a="${act(f)}" ${kapali ? 'aria-disabled="true"' : ""}>${oik(ikon)}</button>`;
const ustBar = (o) => `<header class="uy-ust ${o.cls || ""}">${o.geri === false ? "" : oDug("geri", "Geri", sayfaGeri)}${o.bas || `<div class="uy-bas"><h2>${esc(o.b)}</h2>${o.alt ? `<small>${esc(o.alt)}</small>` : ""}</div>`}${o.sag || ""}</header>`;
const cepSekme = {};
const altBar = (uyg, L) => `<nav class="uy-alt" aria-label="Uygulama menüsü">${L.map(([id, ad, ikon, n, f]) => { const on = cepSekme[uyg] === id; return `<button class="${on ? "on" : ""}${f ? " ozel" : ""}" ${on ? 'aria-current="page"' : ""} data-a="${act(f || (() => { cepSekme[uyg] = id; sayfaCiz(); }))}">${oik(ikon, on && !["pusula", "durum", "kivrim", "ahize", "kisiler"].includes(ikon))}<span>${esc(ad)}</span>${n ? `<em>${n > 9 ? "9+" : n}</em>` : ""}</button>`; }).join("")}</nav>`;
const uyg = (id, ust, ic, alt, bagla) => ({ b: "", tam: 1, bagla, h: `<div class="uy uy-${id}">${ust}<div class="gov">${ic}</div>${alt || ""}</div>` });
const saatYaz = (dk) => `${String(Math.floor(dk / 60) % 24).padStart(2, "0")}:${String(dk % 60).padStart(2, "0")}`;
const cepTohum = (n) => { const x = Math.sin((n + 1) * 12.9898 + (S.dogum || 0)) * 43758.5453; return x - Math.floor(x); };
const sakinHareket = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= Cihaz: kabuk ve geçişler ================= */
const telModu = () => yigin.length > 0 && yigin[0] === telefonAna;
let cepSon = 0, cepKilitli = false, cepKok = [50, 80];
const cepPil = () => Math.max(3, 97 - Math.max(0, (S.bu.ekran || 0) - (S.bu.sarj || 0)) * (cepHazir().model === "eski" ? 4 : 2));
function telefonAna() { return cepKilitli ? kilitEkrani() : anaEkran(); }
/* telefonu aç; uygulama verilirse doğrudan ona geç */
function cepAc(id) {
  cepSon = 0; cepAktif = null;
  cepKilitli = !id && (!S.bu.kilit || (!cepHazir().sessiz && okunmamis() > 0));
  S.bu.kilit = 1;
  sayfaAc(telefonAna, true);
  if (id) cepUygAc(CEP_UYG.find((u) => u.id === id));
}
function kilitAc(sonra) { cepKilitli = false; cepSon = 0; ses("tik"); sayfaCiz(); if (sonra) sonra(); }
function cepEve() { if (yigin.length > 1) { yigin.length = 1; sayfaCiz(); } else sayfaKapat(); }

const _sayfaCizTel = sayfaCiz;
sayfaCiz = function (koru) {
  if (!telModu()) { cepSon = 0; cepAktif = null; return _sayfaCizTel(koru); }
  const el = $("sheet"), fn = yigin[yigin.length - 1];
  if (yigin.length === 1) cepAktif = null;
  const v = fn(), der = yigin.length;
  const hareket = koru || der === cepSon ? "" : cepSon === 0 ? "belir" : der === 1 ? "eve" : der === 2 && cepSon === 1 ? "ac" : der > cepSon ? "ileri" : "geri";
  let k = el.querySelector(".tf");
  if (!k) {
    el.innerHTML = `<div class="perde" data-a="${act(sayfaKapat)}"></div><section class="tf" role="dialog" aria-modal="true" aria-label="Telefonun"><i class="tf-tus ses"></i><i class="tf-tus ses iki"></i><button class="tf-tus guc" aria-label="Telefonu bırak" data-a="${act(sayfaKapat)}"></button>
      <div class="tf-cam"><div class="tf-duvar"></div><div class="tf-ekran"></div><button class="tf-ust" aria-label="Bildirim merkezini aç" data-a="${act(merkezAc)}"></button><i class="tf-goz"></i><button class="tf-cubuk" data-a="${act(cepEve)}"><i></i></button><div class="tf-catlak"></div></div></section>`;
    k = el.querySelector(".tf");
  }
  const c = cepHazir(), E = k.querySelector(".tf-ekran"), eskiG = E.querySelector(".gov"), y = koru && eskiG ? eskiG.scrollTop : 0, yatay = koru ? [...E.querySelectorAll(".yatay")].map((x) => x.scrollLeft) : [];
  const I0 = E.querySelector(".yz-f input"), odakta = koru && I0 && document.activeElement === I0, yazi = koru && I0 ? I0.value : "";
  if (odakta) cepOdak = true;
  k.className = `tf m-${c.model}${c.kirik ? " kirik" : ""}`;
  k.querySelector(".tf-duvar").style.background = CEP_DUVAR[c.duvar][1];
  k.querySelector(".tf-cubuk").setAttribute("aria-label", der > 1 ? "Ana ekrana dön" : "Telefonu bırak");
  durumCubugu();
  const u = hareket === "ac" && CEP_UYG.find((x) => x.id === cepAktif);
  E.innerHTML = `<div class="tf-sayfa ${hareket}" style="transform-origin:${cepKok[0]}% ${cepKok[1]}%">${v.tam ? v.h : `<div class="uy">${ustBar({ b: v.b })}<div class="gov">${v.h}</div></div>`}</div>${u ? `<div class="tf-acilis" style="transform-origin:${cepKok[0]}% ${cepKok[1]}%;--a:${u.r[0]};--b:${u.r[1]}">${uygIk(u)}</div>` : ""}`;
  el.hidden = false;
  const G = E.querySelector(".gov"); if (G) G.scrollTop = y;
  E.querySelectorAll(".yatay").forEach((x, i) => { if (yatay[i]) x.scrollLeft = yatay[i]; });
  cepSon = der;
  if (yazi) { const I = E.querySelector(".yz-f input"); if (I) I.value = yazi; }
  if (v.bagla) v.bagla(el);
};
function durumCubugu() {
  const b = document.querySelector(".tf-ust");
  if (!b || !S) return;
  const p = cepPil();
  b.innerHTML = `<b>${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</b><span>${cepHazir().sessiz ? oik("ay", 1) : ""}<svg viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 18 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M1.5 4.800a10.5 10.5 0 0 1 15 0M4.3 7.800a6.5 6.5 0 0 1 9.4 0"/><path d="M9 11h.01" stroke-width="3"/></svg><i class="pil${p < 20 ? " az" : ""}"><i style="width:${p}%"></i></i></span>`;
}
setInterval(() => { if (!document.hidden) durumCubugu(); }, 15000);

/* ================= Uygulamalar ================= */
const CEP_UYG = [
  { id: "laklak", ad: "Laklak", r: ["#3fe0b0", "#078a78"], yas: 12, dok: 1, f: () => telefonSayfasi, n: () => okunmamis() + grupOkunmamis() },
  { id: "karecik", ad: "Karecik", r: ["#b79bff", "#6236d9"], yas: 13, dok: 1, f: () => karecikSayfasi },
  { id: "kalp", ad: "Kalp Kalbe", r: ["#ff86a4", "#d11a5b"], yas: 18, dok: 1, f: () => kkUygulama, n: () => (S.ask && S.ask.uyg ? S.ask.uyg.es.filter((c) => !c.soh && !c.yak).length : 0) },
  { id: "meydan", ad: "Meydan", r: ["#7da0ff", "#2f45d0"], yas: 13, dok: 1, f: () => meydanSayfasi },
  { id: "banka", ad: "Banka", r: ["#ffcf5c", "#c27a06"], yas: 18, f: () => cepBanka },
  { id: "borsa", ad: "Borsa", r: ["#3d4660", "#161b2b"], yas: 18, f: () => cepBorsa },
  { id: "haber", ad: "Haberler", r: ["#ff7a6b", "#c9252d"], yas: 12, f: () => cepHaber },
  { id: "is", ad: "İş Bul", r: ["#4cc3f7", "#0b67a8"], yas: 15, f: () => { SEKME.kariyer = "ilan"; return cepIs; } },
  { id: "saglik", ad: "Sağlık", r: ["#ffffff", "#f3dfe6"], yas: 12, f: () => cepSaglik },
  { id: "galeri", ad: "Galeri", r: ["#58dcea", "#0c7490"], yas: 12, f: () => galeriSayfasi },
  { id: "oyun", ad: "Oyunlar", r: ["#ffc94d", "#e07a0a"], yas: 12, f: () => cepOyunSayfasi },
  { id: "pervane", ad: "Pervane", r: ["#ff9a5c", "#d9252b"], yas: 13, buyuk: 1, f: () => yvSayfasi },
  { id: "ayar", ad: "Ayarlar", r: ["#a9afbf", "#5b6070"], yas: 12, f: () => cepAyarSayfasi },
];
const cepUyg = (id) => CEP_UYG.find((u) => u.id === id);
function cepUygAc(u, dugme) {
  if (S.yas < u.yas) { tost(`${u.ad} ${u.yas} yaşında açılır`, "sade"); return; }
  const cam = document.querySelector(".tf-cam");
  if (dugme && cam) { const a = dugme.getBoundingClientRect(), b = cam.getBoundingClientRect(); cepKok = [Math.round((a.left + a.width / 2 - b.left) / b.width * 100), Math.round((a.top + a.height * 0.4 - b.top) / b.height * 100)]; }
  if (u.buyuk) { cepKullan(); sayfaKapat(); return sayfaAc(u.f(), true); } // tam ekran isteyen uygulama telefon çerçevesinden çıkar
  cepAktif = u.id; cepKullan(); sayfaAc(u.f());
}
/* okunmamış bildirimler: { ad, m, u, av, f } */
function cepBildirim() {
  const c = cepHazir(), B = [], gor = new Set();
  const lak = (f) => () => { cepAktif = "laklak"; cepSekme.laklak = "sohbet"; yigin.push(telefonSayfasi); sayfaAc(f); };
  for (const m of S.tel.m.filter((x) => !x.ok).reverse()) { const k = sohbetAnahtar(m); if (gor.has(k)) continue; gor.add(k); const b = sohbetBaslik(k); B.push({ ad: b.ad, m: m.m, u: cepUyg("laklak"), av: b.p ? kisiAvatar(b.p) : "", f: lak(() => sohbetSayfasi(k)) }); }
  for (const g of ["aile", "ark"]) if (c.gr[g] && c.gr[g].yeni && grupVar(g)) { const s = c.gr[g].L[c.gr[g].L.length - 1], p = kisi(s.k); B.push({ ad: GRUP_AD[g], m: `${p ? p.ad + ": " : ""}${s.m}`, u: cepUyg("laklak"), f: lak(() => grupSohbet(g)) }); }
  const u = S.ask && S.ask.uyg; if (u) for (const e of u.es.filter((x) => !x.soh && !x.yak)) B.push({ ad: `${e.ad} ile eşleştin`, m: "Bir merhaba de", u: cepUyg("kalp"), av: avatar(e.gor, e.yas, e.cins), f: () => { cepAktif = "kalp"; cepSekme.kalp = "es"; yigin.push(kkUygulama); sayfaAc(() => kkSohbet(e)); } });
  return B;
}
const bildKart = (x, once) => `<button class="bild" data-a="${act(once ? () => kilitAc(x.f) : x.f)}">${x.av ? `<span class="bild-av">${ov(x.av, 38)}${uygIk(x.u)}</span>` : uygIk(x.u)}<span><b>${esc(x.ad)}</b><small>${esc(x.m)}</small></span><em>şimdi</em></button>`;
function kilitEkrani() {
  const s = cepHazir().sessiz, B = s ? [] : cepBildirim(), t = new Date();
  return { b: "", tam: 1, h: `<div class="kl"><button class="kl-ac" aria-label="Kilidi aç" data-a="${act(() => kilitAc())}"></button><div class="kl-saat">${oik("kilit", 0)}<span>${t.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} ${S.dogum + S.yas}</span><b>${t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</b></div>
    <div class="kl-bild">${B.slice(0, 4).map((x) => bildKart(x, 1)).join("")}${B.length > 4 ? `<p>${B.length - 4} bildirim daha</p>` : ""}${s ? "<p>Bildirimler sessizde</p>" : ""}</div><div class="kl-alt">Açmak için dokun</div></div>`,
    bagla: (el) => { const k = el.querySelector(".kl"); let y0 = null; k.addEventListener("pointerdown", (e) => { y0 = e.clientY; }); k.addEventListener("pointerup", (e) => { if (y0 != null && y0 - e.clientY > 60) kilitAc(); y0 = null; }); } };
}
function anaEkran() {
  const hava = [["Güneşli", 27], ["Parçalı bulutlu", 19], ["Yağmurlu", 12], ["Karlı", -2], ["Açık", 23]][Math.floor(cepTohum(S.yas) * 5)], sic = hava[1] + Math.round(cepTohum(S.yas + 40) * 6 - 3);
  const dug = (u) => { const kilit = S.yas < u.yas, n = !kilit && u.n && !cepHazir().sessiz ? u.n() : 0; return `<button class="cep-uyg${kilit ? " kilit" : ""}" data-a="${act((b) => cepUygAc(u, b))}" aria-label="${esc(u.ad)}${n ? `, ${n} yeni` : kilit ? `, ${u.yas} yaşında açılır` : ""}">${uygIk(u)}${n ? `<em>${n > 9 ? "9+" : n}</em>` : ""}<span>${esc(u.ad)}</span></button>`; };
  const pil = cepPil(), son = cepHazir().gon[cepHazir().gon.length - 1];
  const w2 = S.yas >= 18 ? `<button class="wd wd-para" data-a="${act((b) => cepUygAc(cepUyg("banka"), b))}"><small>Hesabın</small><b>${Math.abs(S.para) >= 1e5 ? kisaTL(S.para) : tl(S.para)}</b><span>Birikim ${(S.mevduat || 0) >= 1e5 ? kisaTL(S.mevduat) : tl(S.mevduat || 0)}</span></button>`
    : `<button class="wd wd-pil" data-a="${act((b) => cepUygAc(cepUyg("ayar"), b))}"><small>Ekran süresi</small><b>${String(cepSaat()).replace(".", ",")} sa</b><span>günlük ortalama</span></button>`;
  return { b: "", tam: 1, h: `<div class="anaek"><div class="wdler"><button class="wd wd-hava h${Math.floor(cepTohum(S.yas) * 5)}" data-a="${act((b) => cepUygAc(cepUyg("haber"), b))}"><small>${esc(S.sehir)}</small><b>${sic}°</b><span>${hava[0]}</span><i></i></button>${w2}</div>
    <button class="wd-genis" data-a="${act((b) => cepUygAc(cepUyg(son && S.yas >= 13 ? "karecik" : "galeri"), b))}">${ov(avatar(S.gor, S.yas, S.cins), 44)}<span><b>${esc(S.ad)}, ${S.yas} yaşında</b><small>${son ? `Son fotoğrafın ${binlik(son.n)} beğeni aldı` : esc(S.is ? `${S.is.unvan} · ${S.is.kurum}` : S.okul ? S.okul.ad : S.sehir)}</small></span></button>
    <div class="cep-izgara">${CEP_UYG.filter((u) => !u.dok).map(dug).join("")}</div>
    <button class="birak" data-a="${act(sayfaKapat)}">Telefonu bırak</button><div class="cep-dok">${CEP_UYG.filter((u) => u.dok).map(dug).join("")}</div></div>` };
}
function merkezAc() { if (cepKilitli) return kilitAc(); if (yigin[yigin.length - 1] === bildirimMerkezi) sayfaGeri(); else { yigin.push(bildirimMerkezi); sayfaCiz(); } }
function bildirimMerkezi() {
  const c = cepHazir(), B = cepBildirim(), D = Object.keys(CEP_DUVAR), p = cepPil();
  const kut = (ikon, ad, on, f) => `<button class="hz${on ? " on" : ""}" aria-pressed="${!!on}" data-a="${act(f)}">${oik(ikon, on)}<span>${esc(ad)}</span></button>`;
  const git = (x) => ({ ...x, f: () => { yigin.length = 1; x.f(); } });
  return { b: "", tam: 1, h: `<div class="mrk"><div class="gov"><div class="hzler">${kut("ay", "Sessiz", c.sessiz, () => { c.sessiz = !c.sessiz; kaydet(); ciz(); sayfaYenile(); })}${kut("simsek", `Şarj %${p}`, p >= 95, () => { S.bu.sarj = S.bu.ekran || 0; ses("tik"); kaydet(); sayfaYenile(); })}${kut("palet", CEP_DUVAR[c.duvar][0], 0, () => { c.duvar = D[(D.indexOf(c.duvar) + 1) % D.length]; kaydet(); sayfaYenile(); })}${kut("kilit", "Kilitle", 0, () => { yigin.length = 1; cepKilitli = true; cepSon = 0; sayfaCiz(); })}</div>
    <h3>Bildirimler</h3>${B.length ? B.slice(0, 12).map((x) => bildKart(git(x))).join("") : `<p class="mrk-bos">Yeni bildirim yok</p>`}</div></div>` };
}

/* ================= Sohbet parçaları (Laklak ve Kalp Kalbe ortak) ================= */
let cepYaz = null;
/* k sohbetinde henüz görünmeyen balon sayısı; Claude yazıyorsa clBek söyler */
const cepBek = (k) => (cepYaz && cepYaz.k === k ? cepYaz.n : typeof clBek === "function" ? clBek(k) : 0), cepMesgul = (k) => !!cepYaz || cepBek(k) > 0;
/* karşı tarafın son n balonunu "yazıyor…" ile sırayla göster */
function yaziyor(k, n) {
  if (n <= 0 || sakinHareket()) return;
  const o = cepYaz = { k, n };
  const adim = () => { if (cepYaz !== o) return; o.n--; if (o.n <= 0) cepYaz = null; else setTimeout(adim, 1000); ses("tik"); if (telModu()) sayfaYenile(); };
  setTimeout(adim, 1100);
}
/* B: { ben, m, saat, kim, not, tarih, gor } */
function balonDiz(B, k) {
  const bekle = cepBek(k), L = bekle ? B.slice(0, -bekle) : B;
  return `<div class="blr">${L.map((x, i) => x.tarih ? `<div class="bl-t"><span>${esc(x.tarih)}</span></div>` : x.not ? `<div class="bl-t not"><span>${esc(x.not)}</span></div>` : `<div class="bl ${x.ben ? "ben" : "o"}${L[i + 1] && !L[i + 1].tarih && !L[i + 1].not && !!L[i + 1].ben === !!x.ben && L[i + 1].kim === x.kim ? "" : " uc"}">${x.kim ? `<b style="color:${x.renk || "#6fe3c4"}">${esc(x.kim)}</b>` : ""}<span>${esc(x.m)}</span><small>${x.saat || ""}${x.ben ? tikIk(x.gor !== 0) : ""}</small></div>`).join("")}${bekle ? `<div class="bl o uc yaz" role="status" aria-label="Yazıyor"><i></i><i></i><i></i></div>` : ""}</div>`;
}
const altaKay = (el) => { const g = el.querySelector(".tf-ekran .gov") || el.querySelector(".gov"); if (g) g.scrollTop = g.scrollHeight; };
let cepOdak = false;
/* yazma çubuğu: hazır öneriler ve serbest metin */
const yazma = (cips, acik, ipucu) => `<div class="yz">${cips.length ? `<div class="yz-c yatay">${cips.map(([a, f]) => `<button data-a="${act(f)}">${esc(a)}</button>`).join("")}</div>` : ""}<form class="yz-f"><input type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Mesaj yaz" placeholder="${esc(ipucu || "Mesaj yaz")}" ${acik ? "" : "disabled"}><button type="submit" aria-label="Gönder" ${acik ? "" : "disabled"}>${oik("gonder", 1)}</button></form></div>`;
const yazmaBagla = (f) => (el) => { altaKay(el); const F = el.querySelector(".yz-f"); if (!F) return; const I = F.querySelector("input"); if (cepOdak && !I.disabled) I.focus({ preventScroll: true }); cepOdak = false; F.addEventListener("submit", (e) => { e.preventDefault(); const m = I.value.trim(); if (!m) return; I.value = ""; cepOdak = true; f(m); }); };

/* ================= Laklak ================= */
const mesajSaat = (ms, m) => { const Y = ms.filter((x) => x.y === m.y), i = Y.indexOf(m); return Math.min(1430, 500 + Math.floor(cepTohum(Y[0].id) * 420) + i * 47); };
const mesajTarih = (ms, m) => (m.y === S.yas ? saatYaz(mesajSaat(ms, m)) : `${m.y} yaş`);
const cevrim = (p) => { const r = cepTohum(p.id * 3 + S.yas); return !p.canli ? "vefat etti" : r < 0.35 ? "çevrimiçi" : `son görülme bugün ${saatYaz(480 + Math.floor(r * 860))}`; };
const laklakAlt = () => altBar("laklak", [["sohbet", "Sohbetler", "sohbet", okunmamis() + grupOkunmamis()], ["durum", "Durum", "durum"], ["arama", "Aramalar", "ahize"], ["kisi", "Kişiler", "kisiler"]]);
let lakSuz = "hepsi", lakAra = "";
telefonSayfasi = function () {
  const c = cepHazir(), sk = cepSekme.laklak = cepSekme.laklak || "sohbet";
  const bas = (ad, sag) => ustBar({ bas: `<div class="uy-bas buyuk"><h2>${ad}</h2></div>`, sag });
  const ara = (ip) => `<label class="aracuk">${oik("ara")}<input type="search" placeholder="${ip}" aria-label="${ip}" value="${esc(lakAra)}"></label>`;
  const suz = (el) => { const I = el.querySelector(".aracuk input"); if (!I) return; const f = () => { lakAra = I.value; const q = lakAra.toLocaleLowerCase("tr"); el.querySelectorAll(".sr").forEach((x) => { x.hidden = !!q && !x.textContent.toLocaleLowerCase("tr").includes(q); }); }; I.addEventListener("input", f); if (lakAra) f(); };
  if (sk === "durum") return uyg("laklak", bas("Durum"), durumListe(), laklakAlt());
  if (sk === "arama") {
    const L = S.tel.m.filter((m) => m.not && kisi(m.kim)).reverse().slice(0, 30);
    return uyg("laklak", bas("Aramalar"), L.length ? L.map((m) => { const p = kisi(m.kim), bos = /Cevapsız/.test(m.not); return `<button class="sr" data-a="${act(() => aramaBaslat(p))}">${ov(kisiAvatar(p), 50)}<span class="sr-m"><b class="${bos ? "kirmizi" : ""}">${esc(p.ad)} ${esc(p.soyad)}</b><small>${esc(m.not)} · ${m.y} yaş</small></span><i class="sr-ik">${oik("ahize")}</i></button>`; }).join("") : `<div class="bos-u">${oik("ahize")}<b>Henüz arama yok</b><p>Bir sohbeti açıp ahizeye dokunarak sevdiklerini ara.</p></div>`, laklakAlt());
  }
  if (sk === "kisi") {
    const L = cepKisiler().sort((a, b) => a.ad.localeCompare(b.ad, "tr")); let harf = "";
    return uyg("laklak", bas("Kişiler"), ara("Kişi ara") + (L.map((p) => { const h = p.ad[0].toLocaleUpperCase("tr"), b = h !== harf ? `<div class="harf">${h}</div>` : ""; harf = h; return `${b}<button class="sr" data-a="${act(() => sayfaAc(() => sohbetSayfasi("p" + p.id)))}">${ov(kisiAvatar(p), 46)}<span class="sr-m"><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>${esc(iliskiAd(p))}</small></span></button>`; }).join("") || `<div class="bos-u">${oik("kisiler")}<b>Rehberin boş</b></div>`), laklakAlt(), suz);
  }
  const gr = new Map();
  for (const m of S.tel.m) { const k = sohbetAnahtar(m); if (!gr.has(k)) gr.set(k, []); gr.get(k).push(m); }
  const R = [];
  if (lakSuz !== "okunmamis") for (const g of ["aile", "ark"]) if (c.gr[g] && grupVar(g)) { const x = c.gr[g], s = x.L[x.L.length - 1], p = s.k && kisi(s.k); R.push({ t: 1e9 + (x.yeni ? 1 : 0), yeni: x.yeni ? 1 : 0, av: grupAv(g, 50), ad: GRUP_AD[g], m: cepBek("g" + g) ? "yazıyor…" : `${s.ben ? "" : p ? p.ad + ": " : ""}${s.m}`, ben: s.ben, saat: s.y === S.yas ? saatYaz(600 + Math.floor(cepTohum(s.y + g.length) * 700)) : `${s.y} yaş`, f: () => grupSohbet(g) }); }
  if (lakSuz !== "grup") for (const [k, ms] of gr) { const b = sohbetBaslik(k), son = ms[ms.length - 1], yeni = ms.filter((m) => !m.ok).length; if (lakSuz === "okunmamis" && !yeni) continue; R.push({ t: son.id, yeni, bekl: ms.some((m) => !m.bitti && m.c == null && m.sec), av: b.p ? ov(kisiAvatar(b.p), 50) : `<span class="ov kurum" style="--b:50px">${b.av}</span>`, ad: b.ad, m: cepBek(k) ? "yazıyor…" : sonMetin(son).replace(/^Sen: /, ""), ben: !cepBek(k) && /^Sen: /.test(sonMetin(son)), saat: mesajTarih(ms, son), f: () => sohbetSayfasi(k) }); }
  R.sort((a, b) => b.t - a.t);
  const cip = [["hepsi", "Tümü"], ["okunmamis", "Okunmamış"], ["grup", "Gruplar"]].map(([id, ad]) => `<button class="cipp${lakSuz === id ? " on" : ""}" aria-pressed="${lakSuz === id}" data-a="${act(() => { lakSuz = id; sayfaCiz(); })}">${ad}</button>`).join("");
  return uyg("laklak", bas("Laklak", oDug("kalem", "Yeni sohbet", () => { cepSekme.laklak = "kisi"; sayfaCiz(); }, "dolgu")), ara("Sohbetlerde ara") + `<div class="cipler">${cip}</div>` + clKart() + (R.map((x) => `<button class="sr${x.yeni ? " yeni" : ""}" data-a="${act(() => sayfaAc(x.f))}">${x.av}<span class="sr-m"><b>${esc(x.ad)}</b><small>${x.ben ? tikIk(1) : ""}${esc(x.m)}</small></span><span class="sr-s"><small>${x.saat}</small>${x.yeni ? `<em>${x.yeni}</em>` : x.bekl ? `<em class="bekl" aria-label="Cevap bekliyor"></em>` : ""}</span></button>`).join("") || `<div class="bos-u">${oik("sohbet")}<b>Burada sohbet yok</b><p>Kalem simgesine dokunup birine sen yaz.</p></div>`) + (S.tel.m.some((m) => !m.bitti && m.c == null && m.sec) ? `<p class="dip">Yeşil noktalı sohbetler cevap bekliyor. Cevapsız kalanlar seneye kırılır.</p>` : ""), laklakAlt(), suz);
};
const grupAv = (g, b) => { const u = grupUye(g).slice(0, 2); return `<span class="ov2" style="--b:${b}px">${u.map((p) => ov(kisiAvatar(p), Math.round(b * 0.66))).join("")}</span>`; };
const sohbetUst = (av, ad, alt, f, sag) => ustBar({ cls: "soh", bas: `<button class="uy-kim" data-a="${act(f)}">${av}<span><b>${esc(ad)}</b><small class="${alt === "çevrimiçi" || alt === "yazıyor…" ? "acik" : ""}">${esc(alt)}</small></span></button>`, sag });
sohbetSayfasi = function (k) {
  const ms = S.tel.m.filter((m) => sohbetAnahtar(m) === k);
  ms.forEach((m) => (m.ok = true));
  const b = sohbetBaslik(k), p = b.p, yaz = p && p.canli && cepKisiler().includes(p) && telefonVar(), B = [];
  let y = null;
  for (const m of ms) {
    if (m.y !== y) { y = m.y; B.push({ tarih: `${y} yaş · ${S.dogum + y}` }); }
    const t = mesajSaat(ms, m), s = saatYaz(t), s2 = saatYaz(t + 3);
    if (m.ben) B.push({ ben: 1, m: m.ben, saat: s, gor: m.sessiz ? 1 : 1 });
    if (m.not) B.push({ not: m.not });
    if (m.m) B.push({ m: m.m, saat: s });
    if (m.c != null && m.sec && !m.gec) B.push({ ben: 1, m: m.yaz || m.sec[m.c], saat: s2 });
    if (m.d) for (const d of m.d.split("\n")) B.push({ m: d, saat: s2 });
    if (m.sessiz) B.push({ not: "Görüldü" });
    if (m.c == null && m.sec && m.bitti) B.push({ not: "Cevap vermedin" });
  }
  if (!B.length) B.push({ not: "Henüz yazışmadınız. İlk mesajı sen at." });
  const acik = ms.find((m) => !m.bitti && m.c == null && m.sec), bekle = cepBek(k), hak = yaz ? yazHakki(p) : 0;
  let alt = "", gon = null;
  if (S.olu) alt = "";
  else if (acik && !bekle) { const ver = (i, m) => {
      if (cepMesgul(k)) return; cepKullan(); const K = m && p && clAcik() ? shKisi(p) : null, g = K && clTelGecmis(k), d = cevapla(acik, i, m), n = d ? d.split("\n").length : 0, h = d && [acik, S.tel.m[S.tel.m.length - 1]].find((x) => x.d === d);
      if (h && K && clUygun(K, { id: "" })) clYaz(k, n, { K, metin: m, gec: g, not: acik.bitti ? clNot(K, { id: "", b: [] }, { hazir: d.replace(/\n/g, " ") }) : "Oyuncu az önceki soruna net cevap vermedi. Son sözüne karşılık ver, sonra sorunu kısaca hatırlat." }, K.H, (b) => { h.d = b.join("\n"); }); else if (d) yaziyor(k, n); sayfaYenile();
    }; alt = yazma(acik.sec.map((a, i) => [a, () => ver(i)]), true, p ? "Seç ya da kendin yaz" : "Mesaj yaz"); gon = (m) => ver(-1, m); }
  else if (yaz) { alt = hak > 0 ? yazma(bekle ? [] : shCipler(shKisi(p)).map((x) => [x, () => cepGonder(p, x)]), true) : yazma([], false, `Bu yıl ${ek(p.ad, "e")} yeterince yazdın`); gon = (m) => cepGonder(p, m); }
  kaydet(); ciz();
  const ara = yaz ? oDug("ahize", S.bu["tla" + p.id] ? "Bu yıl aradın" : "Sesli ara", () => aramaBaslat(p), "", S.bu["tla" + p.id]) : "";
  return uyg("laklak sohbet", sohbetUst(p ? ov(kisiAvatar(p), 40) : `<span class="ov kurum" style="--b:40px">${b.av}</span>`, b.ad, bekle ? "yazıyor…" : p ? cevrim(p) : b.alt, () => p && p.canli && sayfaAc(() => kisiSayfasi(p)), ara), balonDiz(B, k), alt, yazmaBagla(gon || (() => {})));
};
function cepGonder(p, y) {
  const k = "p" + p.id; if (yazHakki(p) <= 0 || cepMesgul(k)) return;
  const g = clAcik() ? clTelGecmis(k) : null, pr = S.para; ses("tik"); const a = yazmaya(p, y), K = g && shKisi(p);
  const son = S.tel.m[S.tel.m.length - 1], n = son.d ? son.d.split("\n").length : 0;
  if (n && K && S.para === pr && clUygun(K, a)) clYaz(k, n, { K, metin: son.ben, gec: g, not: clNot(K, a, { son: yazHakki(p) <= 0 }) }, K.H, (b) => { son.d = b.join("\n"); }); else if (n) yaziyor(k, n);
  sayfaYenile();
}
function grupSohbet(g) {
  const G = cepHazir().gr[g], k = "g" + g;
  if (!G) return telefonSayfasi();
  G.yeni = false;
  const R = ["#6fe3c4", "#ffb86b", "#8ab4ff", "#ff9ecb", "#d5b8ff"], B = []; let y = null, i = 0;
  for (const m of G.L) {
    if (m.y !== y) { y = m.y; i = 0; B.push({ tarih: `${y} yaş · ${S.dogum + y}` }); }
    if (m.not) { B.push({ not: m.m }); continue; }
    const p = m.k && kisi(m.k), saat = saatYaz(600 + Math.floor(cepTohum(y + g.length) * 600) + i++ * 2);
    B.push(m.ben ? { ben: 1, m: m.m, saat } : { m: m.m, saat, kim: p ? p.ad : "Eski üye", renk: R[(m.k || 0) % 5] });
  }
  const bekle = cepBek(k), kn = !G.c && GRUP_KONU.find((x) => x.id === G.konu), u = (G.u || []).map(kisi), ok = kn && !S.olu && telefonVar() && u.every((p) => p && p.canli);
  const hak = grupHak(g), yaz = (m) => {
    if (cepMesgul(k)) return; const gc = clAcik() ? G.L.slice(-14).filter((x) => !x.not).map((x) => ({ ben: x.ben, kim: x.k && kisi(x.k) ? kisi(x.k).ad : "", m: x.m })) : null, n = grupYaz(g, m), s = grupYaz.son; ses("tik");
    if (n && gc && s && clUygun(s.K, s.a) && !(S.yas < 18 && g !== "aile")) { const e = G.L.slice(-n); clYaz(k, n, { K: s.K, metin: m, gec: gc, grup: grupUye(g).slice(0, 6).map(shKisi), not: "" }, G.sh, (b) => { const i = G.L.indexOf(e[0]); if (i >= 0) G.L.splice(i, e.length, ...b.map((x) => ({ y: S.yas, k: x.k, m: x.m }))); G.soz = b[b.length - 1].k; }); } else yaziyor(k, n); sayfaYenile();
  }, kon = S.olu || !telefonVar() || !grupUye(g).length ? null : hak > 0;
  const alt = S.olu ? "" : yazma(bekle ? [] : ok ? kn.s.map((s) => [s.a, () => { if (G.c) return; G.c = true; let n = 0; cepEylem(() => { G.L.push({ y: S.yas, ben: 1, m: s.a }); for (const [j, m] of s.f(u)) { G.L.push({ y: S.yas, k: G.u[j], m }); n++; } }); yaziyor(k, n); sayfaYenile(); }]) : kon ? (G.sh && G.sh.q === "genel" && G.sh.cip ? G.sh.cip : G.sh && G.sh.q && SH_SORU[G.sh.q] ? SH_SORU[G.sh.q].cip.slice(0, 3) : GRUP_ACILIS[g].filter((x) => !(G.sh && G.sh.y === S.yas && G.sh.ben.includes(shSade(x))))).map((x) => [x, () => yaz(x)]) : [], !!kon, kon ? "Gruba yaz" : "Gruba bu yıl yeterince yazdın");
  telRozet();
  return uyg("laklak sohbet", sohbetUst(grupAv(g, 40), GRUP_AD[g], bekle ? "yazıyor…" : `${grupUye(g).map((p) => p.ad).join(", ")}, sen`, () => {}), balonDiz(B, k), alt, yazmaBagla(yaz));
}
/* sesli arama ekranı: sonuç baştan bellidir, ekran onu canlandırır */
const ARA_LAF = { anne: ["Akşam ne yediğini soruyor", "Komşunun kızının düğününü anlatıyor", "Üstüne kalın giy diyor"], baba: ["Arabadan gelen sesi tarif ediyor", "Memleket meselelerine girdi", "Telefonu annene uzatmaya çalışıyor"], es: ["Bugün aklına gelen her şeyi sayıyor", "Akşam için liste yapıyor", "Bir şarkı mırıldanıyor"], genel: ["Eski günlerden bir anı açtı", "Kahkahası telefonu titretti", "Sana bir sır verdi", "Hafta sonu planı yapıyorsunuz", "Bir süre ikiniz de sustunuz, rahatsız etmedi"] };
function aramaBaslat(p) {
  if (!p || !p.canli) return;
  if (S.bu["tla" + p.id]) { tost(`Bu yıl ${ek(p.ad, "i")} zaten aradın`, "sade"); return; }
  sesliAra(p);
  const m = S.tel.m[S.tel.m.length - 1], dk = +(m.not.match(/(\d+) dakika/) || [])[1] || 0, d = { t: Date.now(), dk, laf: (ARA_LAF[p.tip === "sevgili" ? "es" : p.tip] || ARA_LAF.genel).concat(ARA_LAF.genel).slice(0, 5) };
  sayfaAc(() => aramaEkrani(p, d));
}
function aramaEkrani(p, d) {
  const gec = () => { const s = (Date.now() - d.t) / 1000 - 2; return s < 0 ? ["Çalıyor…", "", 0] : !d.dk ? ["Cevap yok", "", 1] : s * 6 < d.dk ? [saatYaz(Math.floor(s * 6)), d.laf[Math.floor(s / 2.6) % d.laf.length], 0] : [`Arama bitti · ${d.dk} dakika`, "", 1]; };
  const [a, b] = gec();
  return { b: "", tam: 1, h: `<div class="arama"><div class="ar-ust"><small>Laklak sesli arama</small><b>${esc(p.ad)} ${esc(p.soyad)}</b><span class="ar-s">${a}</span></div><div class="ar-av">${ov(kisiAvatar(p), 168)}</div><p class="ar-l">${esc(b)}</p><button class="ar-kapat" aria-label="Aramayı bitir" data-a="${act(sayfaGeri)}">${oik("ahize", 1)}</button></div>`,
    bagla: (el) => { const k = el.querySelector(".arama"), t = setInterval(() => { if (!k.isConnected) return clearInterval(t); const [x, y, bit] = gec(); k.querySelector(".ar-s").textContent = x; k.querySelector(".ar-l").textContent = y; k.classList.toggle("bagli", !!y); if (bit) { clearInterval(t); setTimeout(() => { if (k.isConnected) sayfaGeri(); }, 1300); } }, 250); } };
}
/* tam ekran hikâye/durum izleyici. x: { ad, av, arka (html), m, kalp, k } */
function hikaye(L, i) {
  const d = { i };
  const git = (n) => { d.i += n; if (d.i < 0) d.i = 0; if (d.i >= L.length) return sayfaGeri(); if (L[d.i].ac) L[d.i].ac(); sayfaCiz(); };
  if (L[i].ac) L[i].ac();
  sayfaAc(() => { const x = L[d.i]; return { b: "", tam: 1, h: `<div class="hk" style="background:${x.renk || "#111"}">${x.arka || ""}<div class="hk-cz">${L.map((_, j) => `<i class="${j < d.i ? "dolu" : j === d.i ? "simdi" : ""}"></i>`).join("")}</div><button class="hk-sol" aria-label="Önceki" data-a="${act(() => git(-1))}"></button><button class="hk-sag" aria-label="Sonraki" data-a="${act(() => git(1))}"></button><div class="hk-kim">${ov(x.av, 38)}<span><b>${esc(x.ad)}</b><small>${esc(x.alt || "bugün")}</small></span>${oDug("x", "Kapat", sayfaGeri)}</div><p class="${x.arka ? "altta" : ""}">${esc(x.m)}</p>${x.kalp ? `<button class="hk-kalp${x.k() ? " on" : ""}" data-a="${act(x.kalp)}" ${x.k() ? 'aria-disabled="true"' : ""}>${oik("kalp", x.k())}<span>${x.k() ? "Kalp gönderdin" : "Kalp gönder"}</span></button>` : ""}</div>`,
    bagla: (el) => { const k = el.querySelector(".hk"); if (!sakinHareket()) setTimeout(() => { if (k.isConnected && !kuyruk.length) git(1); }, 5000); } }; });
}
const durumKart = (x) => { const p = kisi(x.p); return { ad: p.ad, av: kisiAvatar(p), m: x.m, renk: `linear-gradient(160deg,${DURUM_RENK[x.r]})`, ac: () => { x.g = 1; }, k: () => x.k, kalp: () => { if (x.k) return; x.k = 1; cepEylem(() => { yakin(p, 1); if (p.gonul && p.gonul.his) p.gonul.kim = kis(p.gonul.kim + 1); }); } }; };
function durumListe() {
  const D = durumHazir(), L = D.L.filter((x) => kisi(x.p) && kisi(x.p).canli), ben = { ad: "Durumun", av: avatar(S.gor, S.yas, S.cins), m: D.ben, renk: `linear-gradient(160deg,${DURUM_RENK[1]})` };
  const yazDurum = () => sor({ b: "Durum paylaş", m: "Yakınların bunu görecek.", s: DURUM_YAZ.map((x) => ({ a: x.a, d: `"${x.m}"`, direkt: true, f: () => { if (D.ben) return; D.ben = x.m; cepEylem(x.f); } })).concat([{ a: "Vazgeç", direkt: true, f: () => {} }]) });
  return `<button class="sr" data-a="${act(() => (D.ben ? hikaye([ben], 0) : yazDurum()))}"><span class="hal${D.ben ? " dolu" : " arti"}">${ov(ben.av, 50)}</span><span class="sr-m"><b>Durumun</b><small>${D.ben ? esc(D.ben) : "Durum eklemek için dokun"}</small></span></button><h3>Son güncellemeler</h3>${L.map((x, i) => { const p = kisi(x.p); return `<button class="sr" data-a="${act(() => hikaye(L.map(durumKart), i))}"><span class="hal${x.g ? " gor" : " dolu"}">${ov(kisiAvatar(p), 50)}</span><span class="sr-m"><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>bugün ${saatYaz(500 + Math.floor(cepTohum(x.p + S.yas) * 800))}</small></span></button>`; }).join("") || `<p class="dip">Kimse durum paylaşmamış.</p>`}`;
}

/* ================= Karecik ================= */
let kareKalp = null;
function hikayeHazir() {
  const c = cepHazir();
  if (!c.hik || c.hik.y !== S.yas) c.hik = { y: S.yas, L: cepKisiler().filter((p) => p.yas >= 13).sort(() => Math.random() - 0.5).slice(0, 7).map((p) => { const k = sec(KARE_POST.filter((x) => x[2](p))); return { p: p.id, s: k[0], m: sec(k[1]) }; }) };
  return c.hik.L.filter((x) => kisi(x.p) && kisi(x.p).canli);
}
function kesfetHazir() {
  const c = cepHazir();
  if (!c.kes || c.kes.y !== S.yas) { const H = Object.keys(KAREM).filter((k) => k !== "yuz" && k !== "mezun"); c.kes = { y: S.yas, L: [0, 1].flatMap(() => H.slice().sort(() => Math.random() - 0.5)).filter((s, i, A) => s !== A[i - 1]).slice(0, 15).map((s) => { const y = sec(KARE_SAYFA.filter((k) => k[1] === s)) || sec(KARE_SAYFA); return { ad: y[1] === s ? y[0] : sec(["Günün Karesi", "Uzak Yakın", "Küçük Şeyler", "Pencere Önü"]), s: s === "araba" ? otoKareAd() : s, m: sec((KARE_POST.find((k) => k[0] === s) || [0, ["Bir an"]])[1]), n: rnd(2, 900) * 100 }; }) }; }
  return c.kes.L;
}
const kareBen = () => ({ gor: S.gor, yas: S.yas, cins: S.cins });
const kareKim = (s) => { const es = canli("es")[0] || canli("sevgili")[0], uf = canli("cocuk").find((q) => q.yas <= 12), b = kareBen(); return s === "yuz" ? [b] : s === "cift" ? [b, es].filter(Boolean) : s === "cocuk" ? [b, uf].filter(Boolean) : null; };
function kareGonderi(x) {
  const ben = x.gon, p = !ben && x.p && kisi(x.p);
  if (!ben && x.p && (!p || !p.canli)) return "";
  const ad = ben ? `${S.ad} ${S.soyad}` : p ? `${p.ad} ${p.soyad}` : x.ad, begen = () => { kareKalp = x; kareBegen(x); };
  const Y = ben ? (x.yor || []).map((q) => [kisi(q.p) ? kisi(q.p).ad : "Biri", q.m]) : x.y ? [["Sen", x.y]] : [];
  const patla = kareKalp === x; if (patla) kareKalp = null;
  return `<article class="kp"><div class="kp-ust">${ben ? ov(avatar(S.gor, S.yas, S.cins), 36) : p ? ov(kisiAvatar(p), 36) : `<span class="ov harfli" style="--b:36px">${esc(x.ad[0])}</span>`}<button class="kp-kim" ${p ? `data-a="${act(() => sayfaAc(() => kisiSayfasi(p)))}"` : "disabled"}><b>${esc(ad)}</b><small>${ben ? `${x.y0} yaş` : p ? esc(iliskiAd(p)) : "Önerilen sayfa"}</small></button></div>
    <div class="kp-foto" ${ben ? "" : `data-cift="${act(begen)}"`}>${karemSvg(x.s, ben ? kareKim(x.s) : p && x.s === "yuz" ? [p] : null)}${patla ? `<i class="patla">${oik("kalp", 1)}</i>` : ""}</div>
    <div class="kp-alt">${ben ? `<span class="kp-b on">${oik("kalp", 1)}</span>` : `<button class="kp-b${x.b ? " on" : ""}" aria-label="Beğen" aria-pressed="${!!x.b}" data-a="${act(begen)}">${oik("kalp", x.b)}</button>`}${p ? `<button class="kp-b" aria-label="Yorum yap" ${x.y ? 'aria-disabled="true"' : ""} data-a="${act(() => kareYorum(x))}">${oik("yorum")}</button><button class="kp-b" aria-label="${esc(p.ad)} ile sohbet et" data-a="${act(() => sayfaAc(() => sohbetSayfasi("p" + p.id)))}">${oik("gonder")}</button>` : ""}</div>
    <div class="kp-m"><b>${binlik(x.n)} beğenme</b>${x.m ? `<p><b>${esc(ad.split(" ")[0])}</b> ${esc(x.m)}</p>` : ""}${Y.map(([a, m]) => `<p class="soluk"><b>${esc(a)}</b> ${esc(m)}</p>`).join("")}</div></article>`;
}
const benimGon = (g) => ({ gon: 1, s: g.s, n: g.n, y0: g.y, yor: g.yor });
/* çift dokunuş: beğen */
const ciftBagla = (el) => el.querySelectorAll("[data-cift]").forEach((k) => { let t = 0; k.addEventListener("click", () => { const s = Date.now(); if (s - t < 340 && ACTS[k.dataset.cift]) ACTS[k.dataset.cift](); t = s; }); });
function karecikSayfasi() {
  if (S.yas < 13) return { b: "Karecik", h: `<p class="not">Karecik 13 yaşında açılır.</p>` };
  const sk = cepSekme.karecik = cepSekme.karecik || "akis", c = cepHazir();
  const paylas = () => karePaylas(), alt = altBar("karecik", [["akis", "Akış", "ev"], ["kesfet", "Keşfet", "pusula"], ["yeni", "Paylaş", "kare", 0, paylas], ["bildirim", "Bildirimler", "kalp"], ["profil", "Profilin", "kisi"]]);
  if (sk === "kesfet") return uyg("karecik", ustBar({ b: "Keşfet" }), `<div class="kz">${kesfetHazir().map((x, i) => `<button class="${i % 9 === 0 ? "genis" : ""}" aria-label="${esc(x.ad)}: ${esc(x.m)}" data-a="${act(() => sayfaAc(() => uyg("karecik", ustBar({ b: x.ad }), kareGonderi(x), "", ciftBagla)))}">${karemSvg(x.s)}</button>`).join("")}</div>`, alt);
  if (sk === "bildirim") {
    const L = c.gon.slice(-5).reverse(), kim = (g) => (g.yor || []).map((q) => kisi(q.p)).filter(Boolean);
    const sat = (av, h, g) => `<button class="sr" data-a="${act(() => sayfaAc(() => uyg("karecik", ustBar({ b: "Gönderin" }), kareGonderi(benimGon(g)), "")))}">${av}<span class="sr-m"><p>${h}</p></span><span class="kucuk-k">${karemSvg(g.s, kareKim(g.s))}</span></button>`;
    return uyg("karecik", ustBar({ b: "Bildirimler" }), L.map((g) => { const K = kim(g); return sat(ov(K[0] ? kisiAvatar(K[0]) : avatar(S.gor, S.yas, S.cins), 44), `<b>${esc(K[0] ? K[0].ad : "Takipçilerin")}</b> ve ${binlik(Math.max(1, g.n - 1))} kişi fotoğrafını beğendi. <small>${g.y} yaş</small>`, g) + (g.yor || []).map((q) => { const p = kisi(q.p); return p ? sat(ov(kisiAvatar(p), 44), `<b>${esc(p.ad)}</b> yorum yaptı: ${esc(q.m)}`, g) : ""; }).join(""); }).join("") || `<div class="bos-u">${oik("kalp")}<b>Henüz bildirim yok</b><p>Bir fotoğraf paylaşınca beğeni ve yorumlar burada görünür.</p></div>`, alt);
  }
  if (sk === "profil") {
    const G = c.gon.slice().reverse(), i = icerikBul();
    return uyg("karecik", ustBar({ b: `${S.ad} ${S.soyad}${sm().tik ? " ✓" : ""}` }), `<div class="kr-prof"><span class="hal dolu">${ov(avatar(S.gor, S.yas, S.cins), 82)}</span><div class="kr-say"><span><b>${c.gon.length}</b>gönderi</span><span><b>${binlik(S.takipci)}</b>takipçi</span><span><b>${cepKisiler().length + 5}</b>takip</span></div></div><div class="kr-bio"><b>${esc(sohretAd())}</b><p>${esc(S.is ? `${S.is.unvan} · ${S.sehir}` : S.sehir)}${i ? ` · ${esc(i.ad)}` : ""}</p></div>
      <div class="kr-dug"><button data-a="${act(paylas)}">Fotoğraf paylaş</button><button data-a="${act(() => sayfaAc(sosyalSayfasi))}">Kanalını yönet</button></div>${G.length ? `<div class="kz duz">${G.map((g) => `<button aria-label="${g.y} yaş, ${g.n} beğeni" data-a="${act(() => sayfaAc(() => uyg("karecik", ustBar({ b: "Gönderin" }), kareGonderi(benimGon(g)), "")))}">${karemSvg(g.s, kareKim(g.s))}<em>${oik("kalp", 1)}${binlik(g.n)}</em></button>`).join("")}</div>` : `<div class="bos-u">${oik("kare")}<b>İlk fotoğrafını paylaş</b></div>`}`, alt);
  }
  const H = hikayeHazir(), kart = (x) => { const p = kisi(x.p); return { ad: `${p.ad} ${p.soyad}`, av: kisiAvatar(p), arka: karemSvg(x.s, x.s === "yuz" ? [p] : null), m: x.m, ac: () => { x.g = 1; }, k: () => x.k, kalp: () => { if (x.k) return; x.k = 1; cepEylem(() => { yakin(p, 1); if (p.gonul && p.gonul.his) p.gonul.kim = kis(p.gonul.kim + 2); }); } }; };
  const hs = `<div class="hks yatay"><button data-a="${act(paylas)}"><span class="hal arti">${ov(avatar(S.gor, S.yas, S.cins), 60)}</span><small>Paylaş</small></button>${H.map((x, i) => `<button data-a="${act(() => hikaye(H.map(kart), i))}"><span class="hal${x.g ? " gor" : " dolu"}">${ov(kisiAvatar(kisi(x.p)), 60)}</span><small>${esc(kisi(x.p).ad)}</small></button>`).join("")}</div>`;
  const son = c.gon[c.gon.length - 1];
  return uyg("karecik", ustBar({ bas: `<div class="uy-bas buyuk"><h2 class="imza">karecik</h2></div>`, sag: oDug("kalp", "Bildirimler", () => { cepSekme.karecik = "bildirim"; sayfaCiz(); }) }), hs + (son && son.y === S.yas ? kareGonderi(benimGon(son)) : "") + akisHazir().map(kareGonderi).join("") + `<p class="dip">Hepsini gördün. Yeni gönderiler seneye.</p>`, alt, ciftBagla);
}

/* ================= Meydan ================= */
const meyHesap = (ad) => "@" + ad.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]/g, "").replace(/[çğıöşü]/g, (x) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" })[x]);
function meyGonderi(x) {
  const n = [...x.m].reduce((t, k) => t + k.charCodeAt(0), 0), dk = n % 55 + 2, b = (ikon, ad, sayi, on, f, kapali) => `<button class="${on ? "on " + ikon : ""}" aria-label="${ad}" ${kapali ? 'aria-disabled="true"' : `data-a="${act(f)}"`}>${oik(ikon, on && ikon === "kalp")}<span>${sayi}</span></button>`;
  return `<article class="mey">${x.ben ? ov(avatar(S.gor, S.yas, S.cins), 42) : `<span class="ov harfli" style="--b:42px;background:linear-gradient(150deg,${DURUM_RENK[x.r]})">${esc(x.ad[0])}</span>`}<div><div class="mey-ad"><b>${esc(x.ad)}</b><small>${esc(meyHesap(x.ad))} · ${x.ben ? "şimdi" : dk + " dk"}</small></div><p>${esc(x.m)}</p>${x.c ? `<div class="mey-c"><b>Sen</b> ${esc(x.c)}</div>` : ""}
    <div class="mey-b">${b("yorum", "Cevapla", (n % 40) + (x.c ? 1 : 0), x.c, () => meydanCevap(x), x.ben || x.c)}${b("tekrar", "Yeniden paylaş", (n % 90) + (x.t ? 1 : 0), x.t, () => { x.t = !x.t; cepKullan(); kaydet(); sayfaYenile(); }, x.ben)}${b("kalp", "Beğen", binlik(x.n), x.b, () => { if (x.b) return; x.b = 1; x.n++; cepKullan(); kaydet(); sayfaYenile(); }, x.ben)}<span>${oik("goz")}${binlik(x.n * 17 + n)}</span></div></div></article>`;
}
function meydanSayfasi() {
  if (S.yas < 13) return { b: "Meydan", h: `<p class="not">Meydan 13 yaşında açılır.</p>` };
  const sk = cepSekme.meydan = cepSekme.meydan || "akis", L = meydanHazir();
  const alt = altBar("meydan", [["akis", "Meydan", "ev"], ["gundem", "Gündem", "kivrim"], ["ben", "Yazdıkların", "kisi"]]) + `<button class="fab" aria-label="Bir şey yaz" data-a="${act(() => sayfaAc(meydanYazma))}">${oik("kalem")}</button>`;
  if (sk === "gundem") {
    const u = S.ulke || {}, T = [u.salgin ? ["Sağlık", "Maske ve mesafe"] : u.durum === "kriz" ? ["Ekonomi", "Ay sonu gelmiyor"] : u.durum === "buyume" ? ["Ekonomi", "Yeni dükkânlar"] : ["Ekonomi", "Çeyiz mi, kira mı?"], [`${S.sehir} gündemi`, ["Trafik", "Yağmur", "Yeni park", "Köprü çalışması"][S.yas % 4]], ["Spor", ["Son dakika golü", "Hakem kararı", "Derbi haftası"][S.yas % 3]], ["Televizyon", ["O final sahnesi", "Yeni dizi", "Kim elendi?"][(S.yas + 1) % 3]], ["Yaşam", ["Çay mı, kahve mi?", "Pazartesi sendromu", "Kedi videoları"][(S.yas + 2) % 3]]];
    const H = (u.tarih || []).slice(-3).reverse();
    return uyg("meydan", ustBar({ b: "Gündem" }), T.map(([a, b], i) => `<button class="gn" data-a="${act(() => { cepSekme.meydan = "akis"; sayfaCiz(); })}"><small>${i + 1} · ${esc(a)}</small><b>${esc(b)}</b><small>${binlik(Math.round((6 - i) * 3100 + cepTohum(S.yas + i) * 4000))} yazı</small></button>`).join("") + (H.length ? `<h3>Ülkede konuşulanlar</h3>${H.map((x) => `<div class="gn"><small>${x.yil}</small><b>${esc(x.m)}</b></div>`).join("")}` : ""), alt);
  }
  if (sk === "ben") { const B = L.filter((x) => x.ben); return uyg("meydan", ustBar({ b: `${S.ad} ${S.soyad}`, alt: `${binlik(S.takipci)} takipçi` }), B.map(meyGonderi).join("") || `<div class="bos-u">${oik("mega")}<b>Bu yıl henüz yazmadın</b><p>Kaleme dokun ve meydana seslen.</p></div>`, alt); }
  return uyg("meydan", ustBar({ bas: `<div class="uy-bas buyuk"><h2>Meydan</h2></div>` }), L.map(meyGonderi).join("") + `<p class="dip">Meydan bu yıllık bu kadar.</p>`, alt);
}
function meydanYazma() {
  const hak = meydanHak(), at = (x, m) => { yigin.pop(); cepSekme.meydan = "akis"; cepSon = yigin.length; meydanYaz(x, m); };
  /* serbest yazının türünü kelimelerinden anla */
  const tur = (m) => { const t = m.toLocaleLowerCase("tr"); return MEY_YAZ[/kargo|bekliyorum|şikâyet|şikayet|rezalet|bozuk|gelmedi|çalışmıyor|lamba|iade/.test(t) ? 2 : /haha|şaka|asd|:\)|ama işte|yazıldım/.test(t) ? 1 : /yanlış|saçma|kimse söylemiyor|utan|bence|hükûmet|hükümet|karşıyım/.test(t) ? 3 : 0]; };
  return uyg("meydan", ustBar({ b: "Yeni yazı", alt: hak > 0 ? `Bu yıl ${hak} yazı hakkın var` : "Bu yıl yeterince yazdın" }), `<form class="yz-f my-f">${ov(avatar(S.gor, S.yas, S.cins), 42)}<input type="text" maxlength="140" autocomplete="off" enterkeyhint="send" aria-label="Yazını yaz" placeholder="Aklında ne var, ${esc(S.ad)}?" ${hak > 0 ? "" : "disabled"}><button type="submit" aria-label="Paylaş" ${hak > 0 ? "" : "disabled"}>${oik("gonder", 1)}</button></form><h3>Ya da hazır bir cümle</h3>${MEY_YAZ.map((x) => x.m.map((m) => `<button class="my-t${x.cls ? " tehlike" : ""}" ${hak <= 0 ? 'aria-disabled="true"' : ""} data-a="${act(() => at(x, m))}"><small>${esc(x.a)} · ${esc(x.d)}</small><p>${esc(m)}</p></button>`).join("")).join("")}`, "", (el) => el.querySelector(".my-f").addEventListener("submit", (e) => { e.preventDefault(); const m = e.target.querySelector("input").value.trim(); if (m) at(tur(m), m); }));
}

/* ================= Kalp Kalbe ================= */
let kkUcus = false, kkEslesen = null;
const kkArka = (c) => ["deniz", "gunbatimi", "kahve", "kitap", "konser"][(c.uid.charCodeAt(0) + c.uid.charCodeAt(1)) % 5];
const kkFoto = (c) => `<span class="kk-foto">${karemSvg(kkArka(c))}<span class="kk-av">${avatar(c.gor, c.yas, c.cins, { mutluluk: 85, bg: false, kirp: false })}</span></span>`;
function kkUygulama() {
  const u = askD().uyg;
  if (S.yas < 18) return uygSayfasi();
  if (!u) return { b: "", tam: 1, h: `<div class="uy uy-kalp kk-giris"><div class="uy-ust">${oDug("geri", "Geri", sayfaGeri)}</div><div class="kk-logo">${uygIk(cepUyg("kalp"))}<b>${UYG_AD}</b><p>Sağa kaydır, eşleş, konuş, buluş. Fotoğraflar her zaman gerçeği göstermez.</p></div><button class="kk-ana" data-a="${act(() => { askD().uyg = { premium: false, prof: kis(S.st.gorunus * 0.5 + rnd(10, 30)), es: [] }; uygKart = null; kaydet(); sayfaCiz(); })}">Profil oluştur</button><small>Ücretsiz. Premium isteğe bağlı.</small></div>` };
  const sk = cepSekme.kalp = cepSekme.kalp || "kesfet";
  const alt = altBar("kalp", [["kesfet", "Keşfet", "yildiz"], ["es", "Eşleşmeler", "sohbet", u.es.filter((c) => !c.soh && !c.yak).length], ["ben", "Profilin", "kisi"]]);
  if (kkEslesen && u.es.includes(kkEslesen)) { const c = kkEslesen; return { b: "", tam: 1, h: `<div class="kk-es"><div class="kk-es-k">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * 0.12}s">${oik("kalp", 1)}</i>`).join("")}</div><h2>Eşleştiniz!</h2><p>${esc(c.ad)} de seni beğendi.</p><div class="kk-es-a">${ov(avatar(S.gor, S.yas, S.cins, { mutluluk: 95 }), 128)}${ov(avatar(c.gor, c.yas, c.cins, { mutluluk: 95 }), 128)}</div><button class="kk-ana" data-a="${act(() => { kkEslesen = null; sayfaAc(() => kkSohbet(c)); })}">Mesaj gönder</button><button class="kk-iki" data-a="${act(() => { kkEslesen = null; sayfaCiz(); })}">Kaydırmaya devam et</button></div>` }; }
  if (sk === "es") {
    const Y = u.es.filter((c) => !c.soh && !c.yak), K = u.es.filter((c) => c.soh || c.yak);
    return uyg("kalp", ustBar({ b: "Eşleşmeler" }), (u.es.length ? clKart() : "") + (u.es.length ? (Y.length ? `<h3>Yeni eşleşmeler</h3><div class="hks yatay">${Y.map((c) => `<button data-a="${act(() => sayfaAc(() => kkSohbet(c)))}"><span class="hal dolu">${ov(avatar(c.gor, c.yas, c.cins), 64)}</span><small>${esc(c.ad)}</small></button>`).join("")}</div>` : "") + (K.length ? `<h3>Mesajlar</h3>${K.map((c) => { const s = c.soh && c.soh[c.soh.length - 1]; return `<button class="sr" data-a="${act(() => sayfaAc(() => kkSohbet(c)))}">${ov(avatar(c.gor, c.yas, c.cins), 54)}<span class="sr-m"><b>${esc(c.ad)}, ${c.yas}</b><small>${cepBek("k" + c.uid) ? "yazıyor…" : s ? (s.ben ? tikIk(1) : "") + esc(s.m.split("\n").pop()) : "Yazışmaya devam et"}</small></span><span class="kk-yak" aria-label="Çekim ${Math.round(c.yak)}">${oik("kalp", 1)}${Math.round(c.yak)}</span></button>`; }).join("")}` : "") : `<div class="bos-u">${oik("kalp")}<b>Henüz eşleşme yok</b><p>Keşfet'te birini beğen; o da seni beğenirse burada görünür.</p></div>`), alt);
  }
  if (sk === "ben") return uyg("kalp", ustBar({ b: "Profilin" }), `<div class="kk-ben"><span class="kk-hal" style="--y:${Math.round(u.prof)}">${ov(avatar(S.gor, S.yas, S.cins, { mutluluk: 85 }), 112)}</span><b>${esc(S.ad)}, ${S.yas}</b><small>Profil gücün ${Math.round(u.prof)}/100${u.premium ? " · Premium" : ""}</small></div><div class="liste">${uygProfilSatir()}</div>`, alt);
  if (!uygKart || uygKart.sahip !== S.id + "-" + S.yas) { uygKart = uygAday(); uygKart.sahip = S.id + "-" + S.yas; }
  const a = uygKart, kalan = uygHak() - (S.bu.kaydir || 0), sup = (u.premium ? 3 : 1) - (S.bu.super || 0);
  const ic = kalan > 0 ? `<div class="kk-deste"><div class="kk-alt-kart"></div><div class="kk-kart">${kkFoto(a)}<b class="dam evet">BEĞENDİM</b><b class="dam hayir">GEÇ</b><div class="kk-bilgi"><h3>${esc(a.ad)} <span>${a.yas}</span></h3><p>${esc(a.meslek)} · ${a.km} km uzakta</p><p class="bio">${esc(a.bio)}</p><div>${a.ilgi.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div></div></div>
    <div class="kk-tus"><button class="gec" aria-label="Geç" data-a="${act(() => kkKaydir(false))}">${oik("x")}</button><button class="sup" aria-label="Süper beğeni, ${Math.max(0, sup)} hak" data-a="${act(() => kkKaydir("super"))}" ${sup <= 0 ? 'aria-disabled="true"' : ""}>${oik("yildiz", 1)}</button><button class="beg" aria-label="Beğen" data-a="${act(() => kkKaydir(true))}">${oik("kalp", 1)}</button></div>`
    : `<div class="bos-u">${oik("kum")}<b>Çevrende yeni kimse kalmadı</b><p>Bu yılki kaydırma hakkın bitti.${u.premium ? "" : " Premium ile üç kat fazla kişi görürsün."}</p></div>`;
  return { b: "", tam: 1, h: `<div class="uy uy-kalp kesif">${ustBar({ bas: `<div class="uy-bas buyuk"><h2 class="kk-ad">${uygIk(cepUyg("kalp"))}${UYG_AD}</h2></div>`, sag: `<small class="kk-hak">${Math.max(0, kalan)} kaldı</small>` })}<div class="kk-govde">${ic}</div>${alt}</div>`, bagla: kkBagla };
}
function kkKaydir(b) {
  const k = document.querySelector(".kk-kart"), u = askD().uyg;
  if (kkUcus || !u) return;
  const bitir = () => { kkUcus = false; const n = new Set(u.es); uygKaydir(b); const y = u.es.find((x) => !n.has(x)); if (y) { kkEslesen = y; $("tostlar").innerHTML = ""; ses("iyi"); sayfaCiz(); } kaydet(); };
  if (!k || sakinHareket()) return bitir();
  kkUcus = true; cepKullan(); k.style.transition = "transform .3s ease-in, opacity .3s";
  k.style.transform = b === "super" ? "translateY(-120%)" : `translateX(${b ? 140 : -140}%) rotate(${b ? 24 : -24}deg)`; k.style.setProperty("--e", b ? 1 : 0); k.style.setProperty("--h", b ? 0 : 1);
  setTimeout(bitir, 290);
}
function kkBagla(el) {
  const k = el.querySelector(".kk-kart"); if (!k) return;
  let x0 = null, dx = 0;
  k.addEventListener("pointerdown", (e) => { if (kkUcus) return; x0 = e.clientX; dx = 0; k.setPointerCapture(e.pointerId); k.style.transition = "none"; });
  k.addEventListener("pointermove", (e) => { if (x0 == null) return; dx = e.clientX - x0; k.style.transform = `translateX(${dx}px) rotate(${dx / 16}deg)`; k.style.setProperty("--e", Math.max(0, Math.min(1, dx / 90))); k.style.setProperty("--h", Math.max(0, Math.min(1, -dx / 90))); });
  const son = () => { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 95) return kkKaydir(dx > 0); k.style.transition = "transform .25s"; k.style.transform = ""; k.style.setProperty("--e", 0); k.style.setProperty("--h", 0); };
  k.addEventListener("pointerup", son); k.addEventListener("pointercancel", son);
}
function kkSohbet(c) {
  const u = askD().uyg, k = "k" + c.uid;
  if (!u || !u.es.includes(c)) return kkUygulama();
  const hak = kkHak(c), bekle = cepBek(k);
  if (hak > 0) kkSor(c);
  const t0 = 1080 + Math.floor(cepTohum(c.uid.charCodeAt(2)) * 200), B = [{ tarih: "Eşleştiniz" }, ...(c.soh || []).flatMap((m, i, A) => [...(m.y != null && i && A[i - 1].y != null && A[i - 1].y !== m.y ? [{ tarih: `${m.y} yaş · ${S.dogum + m.y}` }] : []), ...m.m.split("\n").map((x) => ({ ben: m.ben, m: x, saat: saatYaz(t0 + i * 2) }))])];
  const bul = c.yak >= 20 && !S.bu["ak-e" + c.uid + "b"];
  const cevap = (m) => {
    if (cepMesgul(k)) return; const g = clAcik() ? c.soh.slice(-14).flatMap((x) => x.m.split("\n").map((q) => ({ ben: x.ben, m: q }))) : null; ses("tik"); const a = kkCevap(c, m); if (!u.es.includes(c)) return; const h = c.soh[c.soh.length - 1], n = h.m.split("\n").length, K = shAday(c);
    if (g && a && clUygun(K, a)) clYaz(k, n, { K, metin: m, gec: g, not: clNot(K, a, { son: kkHak(c) <= 0 }) }, K.H, (b) => { h.m = b.join("\n"); }); else yaziyor(k, n); sayfaYenile();
  };
  const alt = hak > 0 ? yazma(bekle ? [] : shCipler(shAday(c)).map((x) => [x, () => cevap(x)]), true, "Mesaj yaz") : yazma([], false, "Bu yıl yeterince yazıştınız");
  return uyg("kalp sohbet", sohbetUst(ov(avatar(c.gor, c.yas, c.cins), 40), `${c.ad}, ${c.yas}`, bekle ? "yazıyor…" : c.yak >= 20 ? KK_TARZ[kkTarz(c)] : `${c.meslek}`, () => sayfaAc(() => eslesmeSayfasi(c)), bul ? `<button class="kk-bul" data-a="${act(() => buluşmaSor(c))}">Buluş</button>` : "") + `<div class="kk-cek" aria-label="Aranızdaki çekim"><i style="width:${kis(c.yak)}%"></i></div>`, balonDiz(B, k), alt, yazmaBagla((m) => cevap(m)));
}

/* ================= Banka ve Borsa ================= */
let bkGizli = false;
function cepBanka() {
  const g = (n) => (bkGizli ? "₺ ••••" : tl(n)), no = String(1000 + Math.floor(cepTohum(7) * 8999));
  const H = S.log.filter((l) => l.t === "para" && typeof l.m === "string").slice(-8).reverse();
  const hiz = (ikon, ad, f) => `<button data-a="${act(f)}"><i>${oik(ikon)}</i>${ad}</button>`, hes = (ikon, ad, alt, n, renk) => `<button class="sr" data-a="${act(() => sayfaAc(bankaSayfasi))}"><i class="yuv" style="--c:${renk}">${oik(ikon)}</i><span class="sr-m"><b>${ad}</b><small>${alt}</small></span><b class="tut">${g(n)}</b></button>`;
  return uyg("banka", ustBar({ b: `Merhaba, ${S.ad}`, sag: oDug(bkGizli ? "gozkapali" : "goz", bkGizli ? "Tutarları göster" : "Tutarları gizle", () => { bkGizli = !bkGizli; sayfaCiz(true); }) }), `<div class="bk-kart"><span class="bk-cip"></span><small>Kullanılabilir bakiye</small><b>${g(S.para)}</b><div><span>•••• •••• •••• ${no}</span><span>${esc(S.ad)} ${esc(S.soyad)}</span></div></div>
    <div class="bk-hiz">${hiz("para", "Gönder", paraGonder)}${hiz("kumbara", "Yatır", () => sayfaAc(bankaSayfasi))}${hiz("kivrim", "Borsa", () => sayfaAc(cepBorsa))}${hiz("takvim", "Kredi", () => sayfaAc(bankaSayfasi))}</div>
    <h3>Hesapların</h3>${hes("kumbara", "Vadeli mevduat", "Yılda %4 faiz", S.mevduat || 0, "#34d399")}${hes("kivrim", "Borsa fonu", "Değişken getiri", S.fon || 0, "#60a5fa")}${krediBorcu() ? hes("takvim", "Kredi borcu", `Yılda ${tl(krediTaksit())} taksit`, -krediBorcu(), "#ff5c7a") : ""}
    ${gdBanka()}
    <h3>Son hareketler</h3>${H.map((l) => { const art = !/ödedin|aldın|gider|kaybet|zarar|gönderdin|yatırdın/.test(l.m); return `<div class="sr"><i class="yuv" style="--c:${art ? "#34d399" : "#98a0bd"}">${oik("para")}</i><span class="sr-m"><p>${esc(l.m)}</p><small>${S.dogum + l.y}</small></span></div>`; }).join("") || `<p class="dip">Henüz hesap hareketi yok.</p>`}`);
}
function paraGonder() {
  const K = cepKisiler().filter((p) => p.tip !== "eski").sort((a, b) => b.yakinlik - a.yakinlik).slice(0, 7);
  if (!K.length) return tost("Para gönderecek kimsen yok", "sade");
  sor({ b: "Para gönder", m: "Kime göndereceksin?", s: K.map((p) => ({ a: `${p.ad} ${p.soyad}`, d: iliskiAd(p), direkt: true, f: () => sor({ b: `${ek(p.ad, "e")} gönder`, m: `Bakiyen ${tl(S.para)}`, s: [[1000, 2, "Bir kahve parası"], [10000, 5, "İhtiyacı olabilir"], [100000, 9, "Büyük bir destek"]].map(([n, y, d]) => ({ a: tl(fx(n)), d, kapali: S.para < fx(n) ? "Bakiyen yetmiyor" : null, f: () => { const f = azal("pg" + p.id); para(-fx(n)); yakin(p, Math.round(y * f)); if (n >= 10000) S.karma = (S.karma || 0) + 1; return { m: `${ek(p.ad, "e")} ${tl(fx(n))} gönderdin. ${sec(["Hemen yazdı: \"Ne gerek vardı ama çok sağ ol.\"", "Üç kalp gönderdi.", "\"Bunu unutmayacağım\" dedi."])}`, t: "para" }; } })).concat([{ a: "Vazgeç" }]) }) })).concat([{ a: "Vazgeç", direkt: true, f: () => {} }]) });
}
const hisseGecmis = (id) => { const L = ((cepHazir().hb || {})[id] || []).slice(-14), f = hisseFiyat(id), d = S.borsa.d[id]; if (L.length < 2) L.unshift(f / (1 + (d || 0.0001))); return L.concat(f); };
/* küçük fiyat eğrisi: en son nokta bugünün fiyatı */
function egri(L, w, h, dolgu) {
  const a = Math.min(...L), b = Math.max(...L), r = b - a || 1, N = L.map((v, i) => `${(i / (L.length - 1) * w).toFixed(1)},${(h - 4 - (v - a) / r * (h - 8)).toFixed(1)}`), art = L[L.length - 1] >= L[0], c = art ? "#34d399" : "#ff5c7a", id = "eg" + Math.random().toString(36).slice(2, 7);
  return `<svg class="egri" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${dolgu ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><polygon points="0,${h} ${N.join(" ")} ${w},${h}" fill="url(#${id})"/>` : ""}<polyline points="${N.join(" ")}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
function cepBorsa() {
  const d = borsaDeger(), m = HISSELER.reduce((t, h) => t + (S.borsa.a[h.id] ? S.borsa.m[h.id] : 0), 0), kz = Math.round(d - m), yz = (x) => `<em class="${x >= 0 ? "art" : "eks"}">${yuzde(x)}</em>`;
  const sat = (x) => { const a = S.borsa.a[x.id] || 0; return `<button class="sr" data-a="${act(() => sayfaAc(() => cepHisse(x)))}"><span class="bs-k">${esc(x.id.slice(0, 2))}</span><span class="sr-m"><b>${esc(x.id)}</b><small>${esc(a ? `${NF.format(a)} adet` : x.ad)}</small></span>${egri(hisseGecmis(x.id), 60, 28)}<span class="bs-f"><b>${tl(hisseFiyat(x.id))}</b>${yz(S.borsa.d[x.id] || 0)}</span></button>`; };
  const E = HISSELER.filter((x) => S.borsa.a[x.id]), D = HISSELER.filter((x) => !S.borsa.a[x.id]);
  return uyg("borsa", ustBar({ b: "Borsa" }), `<div class="bs-ust"><small>Portföyün</small><b>${tl(d)}</b>${m && !kz ? "<small>Alış fiyatınla aynı</small>" : m ? `<em class="${kz >= 0 ? "art" : "eks"}">${kz >= 0 ? "+" : "−"}${tl(Math.abs(kz))} (${yuzde(kz / m)})</em>` : "<small>Henüz hissen yok. Aşağıdan bir şirket seç.</small>"}</div>${E.length ? `<h3>Elindekiler</h3>${E.map(sat).join("")}` : ""}<h3>Piyasa</h3>${D.map(sat).join("")}<p class="dip">Şirketler kurgudur. Fiyatlar yılda bir değişir.</p>`);
}
function cepHisse(x) {
  const h = hisseSayfasi(x).h, i = h.indexOf("<h3>");
  return uyg("borsa", ustBar({ b: x.id, alt: x.ad }), `<div class="bs-ust"><small>${esc(x.sektor)}</small><b>${tl(hisseFiyat(x.id))}</b><em class="${(S.borsa.d[x.id] || 0) >= 0 ? "art" : "eks"}">${yuzde(S.borsa.d[x.id])} geçen yıl</em></div><div class="bs-g">${egri(hisseGecmis(x.id), 340, 150, 1)}</div>${S.borsa.a[x.id] ? `<div class="bs-e"><span>Elinde<b>${NF.format(S.borsa.a[x.id])} adet</b></span><span>Değeri<b>${tl(S.borsa.a[x.id] * hisseFiyat(x.id))}</b></span></div>` : ""}${h.slice(i)}`);
}

/* ================= Haberler, İş, Sağlık, Galeri, Oyunlar ================= */
function cepHaber() {
  const u = ulke(), T = u.tarih.slice().reverse(), R = { kotu: "#ff5c7a,#5b1230", iyi: "#34d399,#0b4a3b" }, kat = (x) => (/deprem|(^|\s)sel(\s|$)|yangın|fırtına/i.test(x.m) ? "Afet" : /salgın|maske|aşı/i.test(x.m) ? "Sağlık" : /ekonomi|kriz|büyüme|işsiz|fiyat|yatırım|durgunluk|robot|yapay/i.test(x.m) ? "Ekonomi" : /takım|kupa|maç|şampiyon|madalya/i.test(x.m) ? "Spor" : "Gündem"), HS = { Afet: "uyari", "Sağlık": "saglik", Ekonomi: "grafik", Spor: "top", "Gündem": "bayrak" };
  const gor = (x, b) => `<span class="hb-g ${b || ""}" style="background:linear-gradient(150deg,${R[x.tur] || "#6b8cff,#1d2b63"})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[HS[kat(x)]]}</svg></span>`, il = T[0];
  return uyg("haber", ustBar({ bas: `<div class="uy-bas buyuk"><h2 class="hb-ad">Haberler</h2><small>${S.dogum + S.yas} · ${esc(S.sehir)}</small></div>` }), (il ? `<article class="hb-man">${gor(il, "buyuk")}<small>${kat(il)} · ${il.yil}</small><h3>${esc(il.m)}</h3></article>` : `<div class="bos-u">${oik("mega")}<b>Bugün sakin bir gün</b><p>Ülkede önemli bir gelişme olunca burada okursun.</p></div>`) + T.slice(1, 20).map((x) => `<article class="hb-s"><div><small>${kat(x)} · ${x.yil}</small><b>${esc(x.m)}</b></div>${gor(x)}</article>`).join("") + `<button class="genis-d" data-a="${act(() => sayfaAc(gundemSayfasi))}">Ülke durumu ve afet hazırlığı</button>`);
}
function cepIs() {
  const r = kariyerSayfasi();
  return { b: "", tam: 1, bagla: r.bagla, h: `<div class="uy uy-is">${ustBar({ b: "İş Bul" })}<div class="gov"><div class="is-p">${ov(avatar(S.gor, S.yas, S.cins), 58)}<span><b>${esc(S.ad)} ${esc(S.soyad)}</b><small>${esc(S.is ? `${S.is.unvan} · ${S.is.kurum}` : S.okul ? `Öğrenci · ${S.okul.ad}` : "İş arıyor")}</small></span></div>${r.h}</div></div>` };
}
function cepSaglik() {
  const uy = S.beden ? S.beden.uyku : 60, L = [["Sağlık", S.st.saglik, "#ff4d6d", 52], ["Mutluluk", S.st.mutluluk, "#fbbf24", 40], ["Uyku", uy, "#38bdf8", 28]];
  const hal = L.map(([, v, c, r]) => { const cev = 2 * Math.PI * r; return `<circle cx="64" cy="64" r="${r}" stroke="${c}" stroke-opacity=".2"/><circle cx="64" cy="64" r="${r}" stroke="${c}" stroke-dasharray="${(cev * kis(v) / 100).toFixed(1)} ${cev.toFixed(1)}" transform="rotate(-90 64 64)"/>`; }).join("");
  return uyg("saglik", ustBar({ b: "Sağlık", alt: "Bu yılın özeti" }), `<div class="sg"><svg viewBox="0 0 128 128" fill="none" stroke-width="10" stroke-linecap="round" aria-hidden="true">${hal}</svg><div>${L.map(([a, v, c]) => `<span style="color:${c}">${a}<b>${Math.round(v)}</b></span>`).join("")}</div></div>${bedenSayfasi().h}`);
}
function galeriSayfasi() {
  const S0 = [[/düğün|evlen|nikâh|nikah/i, "cift"], [/mezun|diploma/i, "mezun"], [/araba|otomobil/i, "araba"], [/konser|sahne/i, "konser"], [/maç|gol|takım|spor/i, "spor"], [/tatil|deniz|yaz/i, "deniz"], [/kedi/i, "kedi"], [/kitap|okul|üniversite/i, "kitap"]];
  const A = onemliAnlar(30).map((x) => ({ y: x.y, m: x.m, s: (S0.find(([r]) => r.test(x.m)) || [])[1], t: x.t })).concat(cepHazir().gon.map((g) => ({ y: g.y, m: `Karecik'te paylaştın · ${binlik(g.n)} beğeni`, s: g.s }))).sort((a, b) => b.y - a.y);
  const R = { iyi: "#34d399,#0b4a3b", kotu: "#7a869f,#2a3146", para: "#fbbf24,#7a4b06" }, gor = (x) => (x.s ? karemSvg(x.s, kareKim(x.s)) : `<span class="kare simge" style="background:linear-gradient(155deg,${R[x.t] || "#8b5cf6,#312a6b"})">${olaySimgesi(x.m, x.t)}</span>`);
  const kart = (x) => ({ ad: `${x.y} yaş`, alt: String(S.dogum + x.y), av: avatar(S.gor, x.y, S.cins), arka: gor(x), m: x.m });
  let on = null, h = "";
  A.forEach((x, i) => { const d = Math.floor(x.y / 10); if (d !== on) { if (on != null) h += "</div>"; on = d; h += `<h3>${d ? `${d * 10}'l${["i", "u", "i", "u", "ı", "i", "ı", "i", "i", "ı"][d] || "i"} yaşlar` : "Çocukluk"}</h3><div class="kz duz">`; } h += `<button aria-label="${esc(x.m)}" data-a="${act(() => hikaye(A.map(kart), i))}">${gor(x)}<em>${x.y} yaş</em></button>`; });
  return uyg("galeri", ustBar({ b: "Galeri", alt: `${A.length} anı` }), A.length ? h + "</div>" : `<div class="bos-u">${oik("kare")}<b>Galerin boş</b><p>Hayatının önemli anları burada birikecek.</p></div>`);
}
function cepOyunSayfasi() {
  const o = (ad, d, renk, simge, f, kapali) => `<div class="oy"><span class="oy-i" style="background:linear-gradient(150deg,${renk})">${simge}</span><span class="sr-m"><b>${ad}</b><small>${kapali || d}</small></span><button ${kapali ? 'aria-disabled="true"' : ""} data-a="${act(f)}">Oyna</button></div>`, sim = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[k]}</svg>`;
  const tas = () => yap(() => { const f = azal("cepoyun"); S.bu.ekran = (S.bu.ekran || 0) + 4; if (!f) { st("mutluluk", -1); return "Gözlerin yandı, parmağın ağrıdı. Bölüm 412'de kaldın."; } st("mutluluk", Math.round(3 * f)); return `Bir bakmışsın iki saat geçmiş. Bölüm ${rnd(20, 400)} geçildi.`; });
  return uyg("oyun", ustBar({ bas: `<div class="uy-bas buyuk"><h2>Oyunlar</h2></div>` }), `<button class="oy-man" data-a="${act(tas)}"><span class="taslar">${Array.from({ length: 40 }, (_, i) => `<i style="--c:${["#ff5c7a", "#fbbf24", "#34d399", "#60a5fa", "#c084fc"][(i * 7 + S.yas) % 5]}"></i>`).join("")}</span><small>Günün oyunu</small><b>Renkli Taş</b></button><h3>Yüklü oyunlar</h3>${o("Tavla", "Yakınlarınla, istersen bahisli", "#a0673a,#4a2813", sim("zar"), () => tavlaBasla())}${o("Penaltı", "Beş şut, beş kurtarış", "#4ade80,#0f7a3c", sim("top"), () => penaltiBasla(), S.bu.penalti ? "Bu yıl oynadın" : null)}${o("Renkli Taş", "Beş dakika diye başlar", "#ff8fb1,#8b3fd6", sim("elmas"), tas)}`);
}

/* ================= Ayarlar ================= */
function cepAyarSayfasi() {
  const c = cepHazir(), m = cepModel(), sa = String(cepSaat()).replace(".", ",");
  const s = (ikon, renk, a, sag, f, o = {}) => `<button class="ay-s" ${o.rol ? `role="switch" aria-checked="${!!o.on}"` : ""} ${o.kapali ? 'aria-disabled="true"' : ""} data-a="${act(f)}"><i style="--c:${renk}">${oik(ikon, 0)}</i><span>${esc(a)}${o.d ? `<small>${esc(o.d)}</small>` : ""}</span>${o.rol ? `<span class="anh${o.on ? " on" : ""}"></span>` : `<em>${esc(sag || "")}</em>`}</button>`;
  const grup = (...L) => `<div class="ay-g">${L.filter(Boolean).join("")}</div>`;
  return uyg("ayar", ustBar({ bas: `<div class="uy-bas buyuk"><h2>Ayarlar</h2></div>` }), `<div class="ay-g"><div class="ay-ben">${ov(avatar(S.gor, S.yas, S.cins), 60)}<span><b>${esc(S.ad)} ${esc(S.soyad)}</b><small>${esc(m.ad)} · ${c.kirik ? "ekranı çatlak" : "sorunsuz"}</small></span></div></div>`
    + grup(s("ay", "#6366f1", "Rahatsız etme", "", () => { c.sessiz = !c.sessiz; kaydet(); ciz(); sayfaYenile(); }, { rol: 1, on: c.sessiz, d: "Rozetler ve bildirimler görünmez" }), s("palet", "#0ea5e9", "Duvar kâğıdı", CEP_DUVAR[c.duvar][0], () => sayfaAc(cepDuvarSayfasi)), s("kum", "#8b5cf6", "Ekran süresi", `${sa} sa`, () => sayfaAc(cepSureSayfasi)), clVar() && s("sohbet", "#d97757", "Akıllı cevaplar", "", () => clDegis(cl.ac !== 1), { rol: 1, on: cl.ac === 1, d: "Karşındakilerin cevaplarını Claude yazar, senin Claude kullanımından harcar" }))
    + grup(s("simsek", "#22c55e", "Pil", `%${cepPil()}`, () => { S.bu.sarj = S.bu.ekran || 0; ses("tik"); kaydet(); sayfaYenile(); tost("Telefon şarj oldu", "sade"); }, { d: "Şarj etmek için dokun" }), c.kirik && s("anahtar", "#ef4444", "Ekranı tamir ettir", tl(fx(4000)), () => yap(() => { para(-fx(4000)); c.kirik = 0; return "Telefoncu ekranı yirmi dakikada değiştirdi ve sana bir kılıf daha sattı."; }), { kapali: S.para < fx(4000), d: S.para < fx(4000) ? "Paran yetmiyor" : "" }), s("yaprak", "#14b8a6", "Dijital detoks", S.bu.detoks ? "Bu yıl yaptın" : "", () => yap(() => { S.bu.detoks = 1; S.bu.ekran = 0; S.bu.uyg = {}; S.bu.sarj = 0; st("mutluluk", 4); st("saglik", 1); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 8); return "Telefonu bir hafta çekmecede tuttun. İlk gün elin boşluğa gitti; son gün pencereden kuşları tanıyordun."; }), { kapali: S.bu.detoks, d: "Telefonu bir hafta çekmeceye koy" }))
    + `<h3>Yeni telefon</h3><div class="mg yatay">${CEP_MODEL.filter((x) => x.n && x.id !== c.model).map((x) => `<div class="mg-k"><span class="mg-t m-${x.id}"><i></i></span><b>${x.ad}</b><small>${x.d}</small><button ${S.para < fx(x.n) ? 'aria-disabled="true"' : ""} data-a="${act(() => yap(() => { para(-fx(x.n)); c.model = x.id; c.kirik = 0; st("mutluluk", x.kam > 1.2 ? 5 : 3); return `${x.ad} aldın. Koruyucu filmi hava kabarcığı bırakmadan yapıştırmayı başardın.`; }))}">${tl(fx(x.n))}</button></div>`).join("")}</div>`);
}
function cepDuvarSayfasi() {
  const c = cepHazir();
  return uyg("ayar", ustBar({ b: "Duvar kâğıdı" }), `<div class="dv">${Object.entries(CEP_DUVAR).map(([k, x]) => `<button class="${c.duvar === k ? "on" : ""}" aria-pressed="${c.duvar === k}" data-a="${act(() => { c.duvar = k; kaydet(); sayfaYenile(); })}"><i style="background:${x[1]}"></i>${x[0]}</button>`).join("")}</div>`);
}
function cepSureSayfasi() {
  const U = Object.entries(S.bu.uyg || {}).sort((a, b) => b[1] - a[1]), t = U.reduce((x, y) => x + y[1], 0) || 1, sure = cepSaat() * 60;
  return uyg("ayar", ustBar({ b: "Ekran süresi" }), `<div class="es"><small>Günlük ortalama</small><b>${Math.floor(sure / 60)} sa ${Math.round(sure % 60)} dk</b><div class="es-c">${U.map(([id, n]) => `<i style="flex:${n};background:${cepUyg(id).r[cepUyg(id).id === "saglik" ? 1 : 0]}"></i>`).join("")}</div></div>${U.map(([id, n]) => `<div class="sr">${uygIk(cepUyg(id))}<span class="sr-m"><b>${cepUyg(id).ad}</b><span class="es-b"><i style="width:${Math.round(n / U[0][1] * 100)}%"></i></span></span><small>${Math.max(1, Math.round(sure * n / t))} dk</small></div>`).join("") || `<p class="dip">Bu yıl henüz bir uygulama açmadın.</p>`}<p class="dip">Günde yedi saati geçen yıllarda mutluluğun düşer, stresin artar.</p>`);
}
