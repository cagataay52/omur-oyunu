"use strict";
/* Görsel yardımcılar: liste satırlarına başlığa göre renkli simge koyar. */

const SIMGE = {
  yuru: '<circle cx="13" cy="4.5" r="2"/><path d="M10.5 21l2.2-6-3-3 1.3-4 3.6 3 3.4 1M9.7 12l-3 3.4"/>',
  spor: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  kitap: '<path d="M4 5.5c3-1.2 6-1 8 .8V20c-2-1.8-5-2-8-.8zM20 5.5c-3-1.2-6-1-8 .8V20c2-1.8 5-2 8-.8z"/>',
  palet: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-.9 1.9-1.8 0-1-.9-1.4-.9-2.4s.9-1.4 1.9-1.4h1.9a3.7 3.7 0 0 0 3.7-3.7C20.5 7 16.7 3.5 12 3.5z"/><circle cx="7.6" cy="11" r="1.1" fill="currentColor"/><circle cx="10" cy="7.2" r="1.1" fill="currentColor"/><circle cx="14.6" cy="7.4" r="1.1" fill="currentColor"/>',
  lotus: '<path d="M12 19.5c-4.6 0-7.8-2.6-8-5.8 2.9 0 5.8 1.2 8 4 2.2-2.8 5.1-4 8-4-.2 3.2-3.4 5.8-8 5.8zM12 17.5c-2-2.8-2-7.4 0-11.5 2 4.1 2 8.7 0 11.5z"/>',
  elma: '<path d="M12 7.5c-2.8-1.8-7.5-1-7.5 4.8 0 4.6 2.7 8.7 4.8 8.7.9 0 1.8-.5 2.7-.5s1.8.5 2.7.5c2.1 0 4.8-4.1 4.8-8.7 0-5.8-4.7-6.6-7.5-4.8zM12 7.5c0-2 .9-3.6 2.8-4"/>',
  dil: '<path d="M4 5h16v11H10l-4.5 3.8V16H4z"/><path d="M8 9h8M8 12.2h5"/>',
  saglik: '<path d="M12 20.5s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.8-8 10.6-8 10.6z"/><path d="M12 10v5M9.5 12.5h5"/>',
  sohbet: '<path d="M4 5.5h16v10h-7.5L8 19.5v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
  ucak: '<path d="M3 12.5l18-7.5-6.8 16-2.7-6.2z"/><path d="M11.5 14.8L21 5"/>',
  dunya: '<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c3 3 3 14.2 0 17.2M12 3.4c-3 3-3 14.2 0 17.2"/>',
  zar: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.8" cy="8.8" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="15.2" cy="15.2" r="1.2" fill="currentColor"/>',
  top: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6l3.8 2.8-1.4 4.4H9.6l-1.4-4.4zM12 3.4v4.2M15.8 10.4l4.2-1.4M14.4 14.8l2.6 3.6M9.6 14.8L7 18.4M8.2 10.4L4 9"/>',
  telefon: '<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M10.5 17.8h3"/>',
  bayrak: '<path d="M5.5 21V4M5.5 4.5h12l-2.4 4.3 2.4 4.3h-12"/>',
  banka: '<path d="M3 9.8L12 4l9 5.8M5.5 10.5v7.5M9.8 10.5v7.5M14.2 10.5v7.5M18.5 10.5v7.5M3.5 20.5h17"/>',
  grafik: '<path d="M4 18.5l5-6 4 3 7-8.5M15 7h5v5"/>',
  para: '<circle cx="12" cy="12" r="8.6"/><path d="M10 7.5v9c2.8 0 5-1.6 5-4.5M8 11.4l6-2M8 14l6-2"/>',
  elmas: '<path d="M6.5 4.5h11l3.5 5-9 10.5L3 9.5z"/><path d="M3 9.5h18M9.5 4.5L12 20l2.5-15.5"/>',
  ev: '<path d="M4 11l8-6.5 8 6.5M6 9.6V20h12V9.6"/><path d="M10 20v-5.5h4V20"/>',
  araba: '<path d="M3.5 16.5v-4l2.2-5h12.6l2.2 5v4z"/><path d="M3.5 12.5h17"/><circle cx="7.8" cy="16.6" r="1.9"/><circle cx="16.2" cy="16.6" r="1.9"/>',
  canta: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.4"/><path d="M9 7.5V5.2h6v2.3M3.5 12.5h17"/>',
  kep: '<path d="M2.5 9.5L12 4.5l9.5 5-9.5 5z"/><path d="M6.5 11.6v4.6c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.6M21.5 9.5v5.5"/>',
  kalem: '<path d="M4.5 19.5l1-4.6L16 4.4l3.6 3.6L9.1 18.5z"/><path d="M13.6 6.8l3.6 3.6"/>',
  kalp: '<path d="M12 20.5s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.8-8 10.6-8 10.6z"/>',
  yuzuk: '<circle cx="12" cy="14.5" r="6"/><path d="M9 4.5h6l-1.6 3.6h-2.8z"/>',
  bebek: '<circle cx="12" cy="11" r="7"/><path d="M9.6 10.6h.01M14.4 10.6h.01M10 14c1.1 1 2.9 1 4 0M12 4c-1.6 0-2.4 1.4-1.4 2.6"/>',
  hediye: '<rect x="4" y="9" width="16" height="11" rx="1.8"/><path d="M3.5 9h17M12 9v11M12 9c-1.6-3.6-5.6-4-5.6-1.6C6.4 9 12 9 12 9zM12 9c1.6-3.6 5.6-4 5.6-1.6C17.6 9 12 9 12 9z"/>',
  simsek: '<path d="M13.5 3L5.5 13.5h6l-1 7.5 8-10.5h-6z"/>',
  bilet: '<path d="M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4z"/><path d="M14.5 7v10" stroke-dasharray="2 2"/>',
  konum: '<path d="M12 21s-7-6.2-7-11.4a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.5"/>',
  kupa: '<path d="M8 4h8v5.4a4 4 0 0 1-8 0zM8 6H4.8a3.2 3.2 0 0 0 3.4 4.2M16 6h3.2a3.2 3.2 0 0 1-3.4 4.2M12 13.4v3.6M8 20.5h8M9.5 17h5v3.5h-5z"/>',
  nota: '<path d="M9 18V5.5l11-2.2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  tencere: '<path d="M4 10h16v6.5a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5zM2 10h20M10 6.5h4M12 6.5V10"/>',
  pati: '<circle cx="7" cy="9.5" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7" r="1.8"/><circle cx="18" cy="11" r="1.8"/><path d="M12 12.5c-3 0-5.5 3.6-5.5 5.5 0 1.6 1.6 2 3 1.6 1-.3 1.6-.6 2.5-.6s1.5.3 2.5.6c1.4.4 3-.1 3-1.6 0-1.9-2.5-5.5-5.5-5.5z"/>',
  parmaklik: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M9.3 3.5v17M14.7 3.5v17"/>',
  cikis: '<path d="M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h9"/>',
  kalkan: '<path d="M12 3l7.5 3v5.4c0 4.6-3.2 8-7.5 9.6-4.3-1.6-7.5-5-7.5-9.6V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>',
  agac: '<circle cx="12" cy="5.5" r="2.4"/><circle cx="6" cy="17.5" r="2.4"/><circle cx="18" cy="17.5" r="2.4"/><path d="M12 8v4.5M6 15v-2.5h12V15"/>',
  ses: '<path d="M4.5 9.5h3.5l5-4v13l-5-4H4.5z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  liste: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.4"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
  kum: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 5 9 5 9 8.5s-9 3.5-9 8.5M16.5 3.5c0 5-9 5-9 8.5s9 3.5 9 8.5"/>',
  yildiz: '<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  hap: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="M9.5 9.2l5 5.6"/>',
  okul: '<path d="M3.5 20.5h17M5.5 20.5v-9l6.5-5 6.5 5v9"/><path d="M10 20.5v-5h4v5M12 6.5V3.5l3 1.2-3 1.2"/>',
};

/* [simge, renk, anahtar kelimeler] — ilk eşleşen kazanır */
const SIMGE_KURAL = [
  ["cikis", "nar", ["bitir", "ana menü", "bırak", "istifa", "ayrıl", "boşan", "dondur", "terk"]],
  ["parmaklik", "gri", ["hapis", "kefalet", "avukat", "suç"]],
  ["kalp", "nar", ["evlen", "flört", "sevgili", "aşk", "sarıl", "öp", "randevu", "barış"]],
  ["yuzuk", "altin", ["teklif et", "nişan", "yüzük"]],
  ["bebek", "turk", ["çocuk", "evlat", "bebek"]],
  ["hediye", "mor", ["hediye", "harçlık"]],
  ["simsek", "nar", ["tartış", "kavga", "dövüş", "hakaret"]],
  ["sohbet", "mavi", ["sohbet", "konuş", "vakit geçir", "kaynaş", "psikolo", "davet"]],
  ["yuru", "turk", ["yürü", "gez", "mahalle"]],
  ["spor", "nar", ["spor", "salon", "koş", "antrenman", "maraton"]],
  ["kep", "mavi", ["üniversite", "lise", "doktoraya", "yüksek lisans", "okul", "açıköğretim", "kaydol", "mezun"]],
  ["kitap", "mavi", ["kitap", "kütüphane", "oku"]],
  ["lotus", "mor", ["meditasyon", "yoga", "dinlen"]],
  ["elma", "yesil", ["diyet", "beslen", "bitki çayı", "aktar"]],
  ["dil", "mavi", ["dil kurs", "yabancı dil"]],
  ["hap", "nar", ["estetik", "ilaç", "tedavi"]],
  ["saglik", "nar", ["doktor", "hastane", "check-up", "sağlık", "ameliyat"]],
  ["kalem", "mavi", ["deneme", "sınav", "yks", "lgs", "kpss", "ales", "ders", "dershane", "öğretmen", "çalış"]],
  ["kupa", "altin", ["hedef", "rozet", "terfi", "zam"]],
  ["nota", "mor", ["müzik", "şarkı", "enstrüman", "gitar", "konser"]],
  ["palet", "mor", ["hobi", "resim", "atölye", "sanat", "yazı"]],
  ["tencere", "altin", ["yemek", "aşçı", "mutfak"]],
  ["zar", "kahve", ["tavla", "kumar", "zar", "satranç"]],
  ["bilet", "altin", ["iddaa", "piyango", "loto", "bilet"]],
  ["top", "yesil", ["penaltı", "futbol", "maç", "top"]],
  ["pati", "altin", ["veteriner", "köpek", "kedi", "hayvan", "sahiplen", "oyna"]],
  ["telefon", "mor", ["sosyal medya", "paylaş", "video", "reklam", "takipçi", "fotoğraf", "kampanya", "gündem"]],
  ["bayrak", "nar", ["siyaset", "parti", "aday", "miting", "seçim", "bakan", "başkan", "belediye"]],
  ["grafik", "yesil", ["borsa", "hisse", "fon", "portföy"]],
  ["banka", "mavi", ["banka", "mevduat", "kredi", "taksit"]],
  ["ev", "altin", ["ev ", "ev,", "kira", "konut", "daire", "evden"]],
  ["araba", "mavi", ["araba", "otomobil", "ehliyet"]],
  ["para", "altin", ["altın", "gram", "sat", "al ", "yatır", "çek", "maaş", "emekli", "para"]],
  ["elmas", "mor", ["lüks", "mücevher", "saat", "çanta", " yat ", " jet ", "tekne", "tablo"]],
  ["ucak", "mavi", ["tatil", "seyahat", " tur", "pasaport", "göç", "yurt dışı", "ekspres"]],
  ["dunya", "mavi", ["dünya", "ülke"]],
  ["konum", "turk", ["taşın", "şehir", "dön", "ziyaret"]],
  ["canta", "turk", ["iş", "başvur", "kariyer", "meslek", "kendi işini", "yarı zamanlı", "askerlik"]],
  ["agac", "turk", ["soy ağacı", "aile"]],
  ["ses", "gri", ["ses"]],
  ["liste", "turk", ["özet", "hayat"]],
  ["kalkan", "yesil", ["sigorta", "bedelli"]],
];
const SIMGE_RENK = { turk: "#12a198", nar: "#ec3d57", altin: "#d99208", mavi: "#2f86e0", mor: "#a25ad9", yesil: "#2c9b5d", kahve: "#a0632b", gri: "#6b7a7d" };
const SIMGE_YEDEK = ["turk", "mavi", "mor", "altin", "yesil", "nar"];

function satirSimgesi(baslik) {
  const t = " " + String(baslik || "").toLocaleLowerCase("tr") + " ";
  let k = SIMGE_KURAL.find(([, , ks]) => ks.some((w) => t.includes(w)));
  let ad, renk;
  if (k) { ad = k[0]; renk = k[1]; }
  else {
    let h = 0;
    for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    ad = "yildiz"; renk = SIMGE_YEDEK[h % SIMGE_YEDEK.length];
  }
  return `<i class="st-i" style="--c:${SIMGE_RENK[renk]}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SIMGE[ad]}</svg></i>`;
}

/* pencere boyutu değişince sahnenin görünüm kutusunu yeniden hesapla */
let sahneZaman = 0;
addEventListener("resize", () => {
  clearTimeout(sahneZaman);
  sahneZaman = setTimeout(() => { if (typeof S !== "undefined" && S && !$("oyun").hidden) sahneCiz(); }, 120);
});
