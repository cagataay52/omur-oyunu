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
  kamera: '<path d="M4 7.5h3.2L9 5h6l1.800 2.500H20a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.800"/>',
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
  ["agac", "yesil", ["çimlerde otur"]], ["nota", "nar", ["bahar şenliği"]], ["kitap", "mavi", ["hoca'nın odasına", "ders notlarını sat"]], ["sohbet", "altin", ["annenle babanla akşam"]], ["liste", "mor", ["temizlik listesi"]], ["simsek", "turk", ["bulaşıkları yıka"]], ["ev", "turk", ["taşın"]],
  ["liste", "altin", ["miras"]],
  ["kamera", "mavi", ["fotoğraf", "gülümse"]],
  ["araba", "mavi", ["sürücü kurs", "ehliyet", "direksiyon", "yazılı sınav", "yazılıyı geç"]],
  ["kalp", "nar", ["nakil merkezi", "organ bağış"]],
  ["saglik", "nar", ["ameliyatı", "kan bağışı", "hastane oda", "diz protezi"]],
  ["makas", "mor", ["kuaför", "saç ekimi", "saçını"]],
  ["aski", "kahve", ["gardırop", "giyim mağazası", "kıyafet"]],
  ["telefon", "mavi", ["telefona kur", "uygulama kurulu", "telefonun", "duvar kâğıdı", "bildirimleri", "detoks", "ekranı tamir"]],
  ["kupa", "altin", ["devlet nişanı", "madalya"]],
  ["yildiz", "mor", ["tiyatro", "oyunculuk", "seçme", "sahnele"]],
  ["sohbet", "mavi", ["selamlaş", "hatır sor"]],
  ["ev", "turk", ["apartman", "yönetici", "aidat"]],
  ["hediye", "mor", ["aşure", "tatlısı", "hıdırellez", "iftar"]],
  ["para", "nar", ["ihale"]],
  ["cikis", "nar", ["bitir", "ana menü", "bırak", "istifa", "ayrıl", "boşan", "dondur", "terk"]],
  ["bayrak", "nar", ["başkan", "başbakan", "aday ol", "siyaset"]],
  ["ucak", "mavi", ["work and travel", "yurt dışı"]],
  ["parmaklik", "gri", ["hapis", "kefalet", "avukat", "suç"]],
  ["kalp", "nar", ["kalp kalbe", "duygularını", "hoşlan", "geceyi birlikte", "baş başa", "adını koyun", "aranızdaki şey", "evlen", "flört", "sevgili", "aşk", "sarıl", "öp", "randevu", "barış"]],
  ["yuzuk", "altin", ["teklif et", "nişan", "yüzük"]],
  ["bebek", "turk", ["çocuk", "evlat", "bebek"]],
  ["hediye", "mor", ["hediye", "harçlık"]],
  ["simsek", "nar", ["tartış", "kavga", "dövüş", "hakaret"]],
  ["sohbet", "mavi", ["sohbet", "konuş", "vakit geçir", "kaynaş", "psikolo", "davet"]],
  ["yuru", "turk", ["yürü", "gez", "mahalle"]],
  ["spor", "nar", ["spor", "salon", "koş", "antrenman", "maraton"]],
  ["kep", "mavi", ["erasmus", "üniversite", "lise", "doktoraya", "yüksek lisans", "okul", "açıköğretim", "kaydol", "mezun"]],
  ["kitap", "mavi", ["kitap", "kütüphane", "oku"]],
  ["lotus", "mor", ["meditasyon", "yoga", "dinlen"]],
  ["elma", "yesil", ["diyet", "beslen", "bitki çayı", "aktar"]],
  ["dil", "mavi", ["dil kurs", "yabancı dil"]],
  ["hap", "nar", ["estetik", "ilaç", "tedavi"]],
  ["saglik", "nar", ["doktor", "hastane", "check-up", "sağlık", "ameliyat"]],
  ["kalem", "mavi", ["deneme", "sınav", "yks", "lgs", "kpss", "ales", "ders", "dershane", "öğretmen", "çalış"]],
  ["kupa", "altin", ["hedef", "rozet", "terfi", "zam iste"]],
  ["nota", "mor", ["müzik", "şarkı", "enstrüman", "gitar", "konser"]],
  ["palet", "mor", ["hobi", "resim", "atölye", "sanat", "yazı"]],
  ["tencere", "altin", ["yemek", "aşçı", "mutfak"]],
  ["zar", "kahve", ["tavla", "kumar", "zar", "satranç"]],
  ["kalkan", "turk", ["velayet", "dava", "sözleşme", "birliğine", "tahliye"]],
  ["bebek", "yesil", ["hafta sonunu"]],
  ["ev", "altin", ["emlakçı", "kiracı"]],
  ["grafik", "yesil", ["zam yap", "hızlı satılsın", "piyasa fiyatı", "biraz yüksek", "hayal fiyatı"]],
  ["bilet", "altin", ["iddaa", "piyango", "loto", "bilet"]],
  ["top", "yesil", ["penaltı", "futbol", "maç", "top"]],
  ["pati", "altin", ["veteriner", "köpek", "kedi", "hayvan", "sahiplen", "oyna"]],
  ["telefon", "mor", ["sosyal medya", "paylaş", "video", "reklam", "takipçi", "fotoğraf", "kampanya", "gündem"]],
  ["bayrak", "nar", ["siyaset", "parti", "aday", "miting", "seçim", "bakan", "başkan", "belediye"]],
  ["grafik", "yesil", ["ekonomi", "borsa", "hisse", "fon", "portföy"]],
  ["banka", "mavi", ["banka", "mevduat", "kredi", "taksit"]],
  ["ev", "altin", ["ev ", "ev,", "kira", "konut", "daire", "evden"]],
  ["araba", "mavi", ["araba", "otomobil", "ehliyet"]],
  ["para", "altin", ["altın", "gram", "sat", "al ", "yatır", "çek", "maaş", "emekli", "para"]],
  ["elmas", "mor", ["lüks", "mücevher", "saat", "çanta", " yat ", " jet ", "tekne", "tablo"]],
  ["ucak", "mavi", ["yurt dışı", "work and travel", "kaçamağ", "tatil", "seyahat", " tur", "pasaport", "göç", "yurt dışı", "ekspres"]],
  ["dunya", "mavi", ["dünya", "ülke", "zirve", "resmî ziyaret", "lider"]],
  ["konum", "turk", ["taşın", "şehir", "dön", "ziyaret"]],
  ["canta", "turk", ["iş", "başvur", "kariyer", "meslek", "kendi işini", "yarı zamanlı", "askerlik"]],
  ["agac", "turk", ["soy ağacı", "aile"]],
  ["ses", "gri", ["ses"]],
  ["grafik", "turk", ["grafiğ"]],
  ["liste", "turk", ["özet", "hayat"]],
  ["kalkan", "yesil", ["sigorta", "bedelli"]],
];
const SIMGE_RENK = { turk: "#2dd4bf", nar: "#ff5c7a", altin: "#fbbf24", mavi: "#60a5fa", mor: "#a78bfa", yesil: "#4ade80", kahve: "#fb923c", gri: "#94a3b8" };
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

/* ================= Günlük ve diyalog simgeleri ================= */
Object.assign(SIMGE, {
  gulen: '<circle cx="12" cy="12" r="8.6"/><path d="M8.5 14c1.9 2.2 5.1 2.2 7 0M9.2 9.6h.01M14.8 9.6h.01"/>',
  uyari: '<path d="M12 4L2.8 19.5h18.4z"/><path d="M12 10v4.2M12 17h.01"/>',
  bilgi: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5M12 7.8h.01"/>',
  kivilcim: '<path d="M12 3.5l1.6 5.4 5.4 1.6-5.4 1.6L12 17.5l-1.6-5.4L5 10.5l5.4-1.6zM18.5 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  aski: '<path d="M12 9.5V8a2.2 2.2 0 1 0-2.2-2.2M12 9.5l8.6 6.1a1.3 1.3 0 0 1-.8 2.4H4.200a1.300 1.300 0 0 1-.8-2.400z"/>',
  ay: '<path d="M19.5 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
  makas: '<circle cx="6.500" cy="6.500" r="2.700"/><circle cx="6.500" cy="17.500" r="2.700"/><path d="M8.800 8l11 8.500M8.800 16l11-8.500"/>',
  lale: '<path d="M12 21v-8.5M12 12.5c-3 0-5-2.2-5-6.2l2.6 1.6L12 4.5l2.4 3.4L17 6.3c0 4-2 6.2-5 6.2zM12 17.5c-1.8 0-3.6-.9-4.4-2.6M12 17.5c1.8 0 3.6-.9 4.4-2.6"/>',
});
/* sözcük başıyla eşleşen kurallar; "=" ile biten sözcük tam eşleşir, boşluklu olanlar metinde aranır */
const OLAY_KURAL = [
  ["kupa", "altin", ["devlet nişan", "madalya"]],
  ["bayrak", "nar", ["cumhurbaşkan", "başbakan", "köşk", "kabine", "mazbata"]],
  ["lale", "gri", ["vefat", "hayatını kaybetti", "öldü", "cenaze", "mezar", "taziye"]],
  ["parmaklik", "gri", ["hapis", "cezaev", "polis", "mahkeme", "tutukla", "hırsız", "gözaltı", "sabıka", "kefalet"]],
  ["saglik", "nar", ["hasta", "doktor", "hastane", "ameliyat", "teşhis", "grip", "ağrı", "kırıl", "ilaç", "kalp krizi", "bronşit", "suçiçeği", "migren", "depresyon", "tedavi", "kazada", "kazası", "kazayı", "kaza=", "ateş", "check-up", "diş"]],
  ["kalp", "nar", ["sevgili", "evlen", "düğün", "nişan", "aşk", "öptü", "flört", "randevu", "âşık", "balayı", "boşan", "ayrıldınız"]],
  ["bebek", "turk", ["bebe", "kardeş", "çocuğ", "çocuk", "hamile", "evlat", "torun", "doğdu"]],
  ["kalem", "mavi", ["sınav", "lgs", "yks", "kpss", "ales", "deneme", "puan"]],
  ["kep", "mavi", ["erasmus", "okul", "üniversite", "lise", "mezun", "diploma", "karne", "sınıf", "öğretmen", "ders", "ödev", "yurd", "bölüm"]],
  ["pati", "altin", ["kedi", "köpe", "hayvan", "veteriner", "yavru"]],
  ["grafik", "yesil", ["borsa", "hisse", "fon", "fonu", "kripto", "coin", "portföy"]],
  ["bayrak", "nar", ["seçim", "belediye", "miting", "bakan", "milletvekil", "aday", "partin"]],
  ["telefon", "mor", ["telefon", "takipçi", "video", "paylaşım", "sosyal", "viral", "fenomen", "sponsor"]],
  ["canta", "turk", ["iş=", "işe", "işi", "işin", "işte=", "işten", "terfi", "maaş", "zamm", "patron", "müdür", "mesai", "kovul", "istifa", "mülakat", "emekli", "staj", "askerlik", "asker"]],
  ["ucak", "mavi", ["tatil", "uçak", "seyahat", "yurt dışı", "gezi", "pasaport", "vize", "gurbet", "göç"]],
  ["ev", "altin", ["ev=", "eve", "evi", "evin", "evde", "kira", "taşın", "daire", "komşu", "tadilat"]],
  ["araba", "mavi", ["araba", "trafik", "ehliyet", "otobüs", "otomobil"]],
  ["top", "yesil", ["futbol", "maç", "gol", "penaltı", "takım"]],
  ["nota", "mor", ["şarkı", "müzik", "konser", "gitar", "halay", "dans", "bağlama"]],
  ["kitap", "mavi", ["kitap", "kütüphane", "şiir", "roman", "okudun"]],
  ["tencere", "altin", ["yemek", "börek", "iftar", "sofra", "pide", "kahvaltı", "mangal", "çay"]],
  ["hediye", "mor", ["hediye", "bayram", "doğum günü", "harçlık", "sürpriz"]],
  ["spor", "nar", ["spor", "koş", "maraton", "yüzme", "salon"]],
  ["simsek", "nar", ["kavga", "tartış", "küs", "bağır", "dövüş", "hakaret"]],
  ["zar", "kahve", ["tavla", "kumar", "satranç", "iddaa", "piyango"]],
  ["dunya", "mavi", ["ülke", "dünya", "dil"]],
  ["sohbet", "mavi", ["arkadaş", "sohbet", "dost", "aile"]],
  ["kupa", "altin", ["rozet", "ödül", "birinci", "şampiyon", "başardın", "hedef"]],
  ["para", "altin", ["para", "borç", "kredi", "banka", "miras", "ikramiye", "₺"]],
];
const TIP_SIMGE = { iyi: ["gulen", "yesil"], kotu: ["uyari", "nar"], para: ["para", "altin"], sistem: ["bilgi", "mavi"], rozet: ["kupa", "mor"], olay: ["kivilcim", "gri"] };
const olayOnbellek = new Map();
function olaySimgeAd(metin) {
  if (olayOnbellek.has(metin)) return olayOnbellek.get(metin);
  const t = String(metin || "").toLocaleLowerCase("tr");
  const sozler = t.split(/[^a-zçğıöşüâîû0-9₺]+/).filter(Boolean);
  let bulunan = null;
  for (const [ad, renk, ks] of OLAY_KURAL) {
    if (ks.some((k) => (k === "₺" ? t.includes("₺") : k.includes(" ") ? t.includes(k) : k.endsWith("=") ? sozler.includes(k.slice(0, -1)) : sozler.some((w) => w.startsWith(k))))) { bulunan = [ad, renk]; break; }
  }
  if (olayOnbellek.size > 3000) olayOnbellek.clear();
  olayOnbellek.set(metin, bulunan);
  return bulunan;
}
function simgeKutu(ad, renk, cls) {
  return `<i class="${cls}" style="--c:${SIMGE_RENK[renk] || renk}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SIMGE[ad]}</svg></i>`;
}
/* günlük satırı: konudan simge, türden renk (iyi yeşil, kötü kırmızı) */
function olaySimgesi(metin, tip) {
  const k = olaySimgeAd(metin);
  const v = TIP_SIMGE[tip] || TIP_SIMGE.olay;
  const ad = tip === "rozet" || tip === "para" ? v[0] : k ? k[0] : v[0];
  const renk = tip === "iyi" || tip === "kotu" || tip === "rozet" || tip === "sistem" || tip === "para" ? v[1] : k ? k[1] : v[1];
  return simgeKutu(ad, renk, "ol-i");
}
/* bildirim kartının üstündeki küçük kategori etiketi */
const KATEGORI = { kupa: "Başarı", bayrak: "Siyaset", ucak: "Seyahat", dunya: "Dünya", parmaklik: "Adalet", hapis: "Adalet", kalp: "İlişki", sevgili: "İlişki", bebek: "Aile", saglik: "Sağlık", hasta: "Sağlık", para: "Finans", borsa: "Yatırım", ev: "Ev", araba: "Araç", kep: "Eğitim", kitap: "Eğitim", kalem: "Eğitim", canta: "İş", top: "Spor", spor: "Spor", nota: "Sanat", telefon: "Sosyal medya", pati: "Evcil hayvan", hediye: "Kutlama", lale: "Anma", simsek: "Olay", uyari: "Uyarı", tencere: "Ev hayatı", zar: "Eğlence", tavla: "Eğlence", sohbet: "Sohbet", grafik: "Ekonomi", gulen: "Güzel haber", bilgi: "Bilgi", kivilcim: "Olay" };
function olayKategori(metin, tip) {
  if (tip === "rozet") return "Rozet";
  if (tip === "para") return "Finans";
  if (tip === "sistem") return "Sistem";
  const k = olaySimgeAd(metin);
  if (k && KATEGORI[k[0]]) return KATEGORI[k[0]];
  return tip === "iyi" ? "Güzel haber" : tip === "kotu" ? "Kötü haber" : "Gelişme";
}
function diyalogSimgesi(baslik, metin) {
  const k = olaySimgeAd(`${baslik || ""} ${metin || ""}`) || ["kivilcim", "#7c5cff"];
  return simgeKutu(k[0], k[1], "dlg-i");
}

/* ================= Yükselen/düşen değer göstergesi ================= */
let sonDurum = null;
function farkIsaretle() {
  if (!S) return;
  const eski = sonDurum && sonDurum.ref === S ? sonDurum : null;
  // önceki işaretler silinir; yoksa her para değişiminde birikirler
  for (const e of document.querySelectorAll("#statlar .fark, .kutu.cuzdan .fark")) e.remove();
  for (const e of document.querySelectorAll("#statlar .yukseldi, #statlar .dustu")) e.classList.remove("yukseldi", "dustu");
  if (eski) {
    for (const k of Object.keys(STATAD)) {
      const d = S.st[k] - eski.st[k];
      const el = document.querySelector(`#statlar .stat.${k}`);
      if (d && el) { el.insertAdjacentHTML("beforeend", `<em class="fark ${d > 0 ? "art" : "eks"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</em>`); el.classList.add(d > 0 ? "yukseldi" : "dustu"); }
    }
    const dp = S.para - eski.para;
    const c = document.querySelector(".kutu.cuzdan");
    if (dp && c && Math.abs(dp) >= 1) c.insertAdjacentHTML("beforeend", `<em class="fark ${dp > 0 ? "art" : "eks"}">${dp > 0 ? "+" : "−"}${tl(Math.abs(dp)).replace("−", "")}</em>`);
  }
  sonDurum = { ref: S, st: { ...S.st }, para: S.para };
}

/* ================= Yaş geçişi ================= */
function yasGecisi() {
  if (!S || S.olu || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".yasflas")?.remove();
  const el = document.createElement("div");
  el.className = "yasflas";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<b>${S.yas}</b><span>${S.dogum + S.yas}</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

/* ================= Hayat grafiği ================= */
function tarihceKaydet() {
  if (!S || !S.tarihce) return;
  const son = S.tarihce[S.tarihce.length - 1];
  const kayit = { y: S.yas, s: S.st.saglik, m: S.st.mutluluk, z: S.st.zeka, g: S.st.gorunus, n: Math.round(netServet()) };
  if (son && son.y === S.yas) S.tarihce[S.tarihce.length - 1] = kayit; else S.tarihce.push(kayit);
  if (S.tarihce.length > 140) S.tarihce.splice(0, S.tarihce.length - 140);
}
function kisaTL(n) {
  const a = Math.abs(n), neg = n < 0 ? "−" : "";
  if (a >= 1e9) return neg + "₺" + NF1.format(a / 1e9) + " mr";
  if (a >= 1e6) return neg + "₺" + NF1.format(a / 1e6) + " mn";
  if (a >= 1e3) return neg + "₺" + NF.format(a / 1e3) + " bin";
  return neg + "₺" + NF.format(a);
}
/* tek seriyi çizen küçük çizgi grafik; G: 320x120 iç alan */
function cizgiGrafik(veri, anahtar, renk, opt = {}) {
  const W = 320, H = opt.h || 110, P = { l: 4, r: 4, t: 10, b: 18 };
  const xs = veri.map((d) => d.y), ys = veri.map((d) => d[anahtar]);
  const x0 = xs[0], x1 = xs[xs.length - 1] === x0 ? x0 + 1 : xs[xs.length - 1];
  let y0 = opt.min ?? Math.min(0, ...ys), y1 = opt.max ?? Math.max(...ys);
  if (y1 === y0) y1 = y0 + 1;
  const X = (v) => P.l + ((v - x0) / (x1 - x0)) * (W - P.l - P.r);
  const Y = (v) => P.t + (1 - (v - y0) / (y1 - y0)) * (H - P.t - P.b);
  const nok = veri.map((d) => [X(d.y), Y(d[anahtar])]);
  const yol = nok.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
  const taban = Y(Math.max(y0, Math.min(0, y1)));
  const alan = `${yol}L${nok[nok.length - 1][0].toFixed(1)},${taban.toFixed(1)}L${nok[0][0].toFixed(1)},${taban.toFixed(1)}Z`;
  const gid = "gr" + Math.random().toString(36).slice(2, 7);
  const izgara = (opt.izgara || []).map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="izgara"/>`).join("");
  const sifir = y0 < 0 && y1 > 0 ? `<line x1="${P.l}" x2="${W - P.r}" y1="${taban.toFixed(1)}" y2="${taban.toFixed(1)}" class="sifir"/>` : "";
  const son = nok[nok.length - 1];
  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(opt.ad || "")}: ${veri.length} yıllık değişim"
    data-x="${xs.join(",")}" data-v="${ys.join(",")}" data-px="${nok.map((p) => p[0].toFixed(1)).join(",")}" data-py="${nok.map((p) => p[1].toFixed(1)).join(",")}">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${renk}" stop-opacity=".32"/><stop offset="1" stop-color="${renk}" stop-opacity="0"/></linearGradient></defs>
    ${izgara}${sifir}<path d="${alan}" fill="url(#${gid})"/><path d="${yol}" fill="none" stroke="${renk}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <line class="imlec" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" style="opacity:0"/>
    </svg><span class="nokta son" style="left:${((son[0] / W) * 100).toFixed(2)}%;top:${((son[1] / H) * 100).toFixed(2)}%;--c:${renk}"></span><span class="nokta imlec-n" style="--c:${renk};opacity:0"></span>
    <div class="eksen"><span>${xs[0]} yaş</span><span>${xs[xs.length - 1]} yaş</span></div>`;
}
const GRAFIK_STAT = [["saglik", "s"], ["mutluluk", "m"], ["zeka", "z"], ["gorunus", "g"]];
const STAT_RENK = { saglik: "#ff5c7a", mutluluk: "#fbbf24", zeka: "#60a5fa", gorunus: "#c084fc" };
function grafikSayfasi() {
  const v = (S.tarihce || []).slice();
  if (v.length < 2) return { b: "Hayat grafiği", h: `<p class="not">Grafik, birkaç yıl yaşadıkça dolacak. Şimdilik ${v.length} yıllık kayıt var.</p>` };
  const n = v.map((d) => d.n), enCok = Math.max(...n), son = v[v.length - 1];
  let h = `<div class="gr-kart genis" data-bicim="tl"><div class="gr-bas"><span>Net servet</span><b data-son="${esc(kisaTL(son.n))}">${esc(kisaTL(son.n))}</b></div><div class="gr-alan">${cizgiGrafik(v, "n", "#22d3ee", { h: 130, ad: "Net servet", izgara: enCok > 0 ? [enCok] : [] })}</div><small class="gr-not">En yüksek: ${esc(kisaTL(enCok))}</small></div>`;
  h += `<div class="gr-izgara">${GRAFIK_STAT.map(([k, a]) => `<div class="gr-kart" data-bicim="sayi"><div class="gr-bas"><span>${STAT_IK[k]}${STATAD[k]}</span><b data-son="${son[a]}">${son[a]}</b></div><div class="gr-alan">${cizgiGrafik(v, a, STAT_RENK[k], { min: 0, max: 100, ad: STATAD[k], izgara: [50] })}</div></div>`).join("")}</div>`;
  h += `<details class="tablo"><summary>Tablo olarak gör</summary><div class="tablo-ic"><table><thead><tr><th>Yaş</th><th>Sağlık</th><th>Mutluluk</th><th>Zekâ</th><th>Görünüş</th><th>Net servet</th></tr></thead><tbody>${v.slice().reverse().map((d) => `<tr><td>${d.y}</td><td>${d.s}</td><td>${d.m}</td><td>${d.z}</td><td>${d.g}</td><td>${esc(kisaTL(d.n))}</td></tr>`).join("")}</tbody></table></div></details>`;
  return { b: "Hayat grafiği", h, bagla: grafikBagla };
}
/* üzerine gelince dikey imleç, nokta ve başlıkta o yılın değeri */
function grafikBagla(kok) {
  kok.querySelectorAll(".gr-kart").forEach((kart) => {
    const alan = kart.querySelector(".gr-alan"), svg = alan.querySelector("svg");
    const xs = svg.dataset.x.split(",").map(Number), vs = svg.dataset.v.split(",").map(Number);
    const px = svg.dataset.px.split(",").map(Number), py = svg.dataset.py.split(",").map(Number);
    const W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height;
    const b = kart.querySelector(".gr-bas b"), cizgi = svg.querySelector(".imlec"), n = alan.querySelector(".imlec-n");
    const bicim = (x) => (kart.dataset.bicim === "tl" ? kisaTL(x) : String(x));
    const goster = (e) => {
      const r = svg.getBoundingClientRect();
      const fx = ((e.clientX - r.left) / r.width) * W;
      let i = 0; for (let j = 1; j < px.length; j++) if (Math.abs(px[j] - fx) < Math.abs(px[i] - fx)) i = j;
      cizgi.setAttribute("x1", px[i]); cizgi.setAttribute("x2", px[i]); cizgi.style.opacity = 1;
      n.style.left = (px[i] / W) * 100 + "%"; n.style.top = (py[i] / H) * 100 + "%"; n.style.opacity = 1;
      b.textContent = `${xs[i]} yaş · ${bicim(vs[i])}`;
      kart.classList.add("uzerinde");
    };
    const gizle = () => { cizgi.style.opacity = 0; n.style.opacity = 0; b.textContent = b.dataset.son; kart.classList.remove("uzerinde"); };
    alan.addEventListener("pointermove", goster);
    alan.addEventListener("pointerdown", goster);
    alan.addEventListener("pointerleave", gizle);
  });
}
