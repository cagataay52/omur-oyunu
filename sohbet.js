"use strict";
/* Konuşma motoru: yazılanı anlar, karşıdakinin kişiliğine göre cevap kurar, konuştuklarını hatırlar ve kendini tekrar etmez.
   Dağarcık sohbetsoz.js'te, konular sohbetkonu.js'te. İnternet gerekmez.
   shCevap(K, metin) → { b: [balonlar], id: anlaşılan şey, puan, tarz } · shCipler(K) → önerilen sözler
   K, shKisi(p) (Laklak) ya da shAday(c) (Kalp Kalbe) ile kurulur; hafıza p.sh / c.sh içindedir. */

const buyukBas = (s) => (s ? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) : s);
const kucukBas = (s) => (s ? s.charAt(0).toLocaleLowerCase("tr") + s.slice(1) : s);
const SH_UNLU = "aeıioöuü";
const shSonUnlu = (s) => [...s.toLocaleLowerCase("tr")].reverse().find((c) => SH_UNLU.includes(c)) || "e";
const shDort = (s) => ({ a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" })[shSonUnlu(s)];
const shIki = (s) => ("aıou".includes(shSonUnlu(s)) ? "a" : "e");
const shUnluBiter = (s) => SH_UNLU.includes(s.slice(-1).toLocaleLowerCase("tr"));
/* öğretmen → öğretmenim, işçi → işçiyim */
const shBen = (ad) => ad + (shUnluBiter(ad) ? "y" : "") + shDort(ad) + "m";
const shOz = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/* ================= Yazılanı sadeleştirme ================= */
const SH_KISALT = { slm: "selam", selm: "selam", sa: "selam", mrb: "merhaba", mrhb: "merhaba", nbr: "naber", nabr: "naber", nber: "naber", nslsn: "nasilsin", nasilsn: "nasilsin", nasilsinz: "nasilsin", iyimisin: "iyi misin", napiyon: "ne yapiyorsun", napiyorsun: "ne yapiyorsun", napiyosun: "ne yapiyorsun", napyon: "ne yapiyorsun", napyosun: "ne yapiyorsun", naapiyon: "ne yapiyorsun", napiyorsn: "ne yapiyorsun", npyrsn: "ne yapiyorsun", naptin: "ne yaptin", napcaz: "ne yapacagiz", napalim: "ne yapalim", tmm: "tamam", tm: "tamam", tamm: "tamam", okk: "ok", oke: "ok", tsk: "tesekkur", tskler: "tesekkur", tesekkurler: "tesekkur ederim", eyv: "eyvallah", eyw: "eyvallah", kib: "kendine iyi bak", aeo: "allaha emanet", bb: "bay bay", cnm: "canim", knk: "kanka", kanks: "kanka", askm: "askim", bi: "bir", bisey: "bir sey", bisi: "bir sey", bise: "bir sey", birsey: "bir sey", hicbisey: "hicbir sey", hicbi: "hicbir", deil: "degil", dimi: "degil mi", dmi: "degil mi", nerdesin: "neredesin", nerdsin: "neredesin", ozldm: "ozledim", syrm: "seviyorum", seviyom: "seviyorum", snni: "seni", bende: "ben de", herkez: "herkes", yanliz: "yalniz", insallah: "umarim", noldu: "ne oldu", nolur: "lutfen", nolcak: "ne olacak", niçin: "neden", hosbulduk: "selam", iyiyimm: "iyiyim", iyim: "iyiyim", sagol: "sag ol", gnydn: "gunaydin", iig: "iyi geceler", ii: "iyi", iiyim: "iyiyim", evt: "evet", hyr: "hayir", hayr: "hayir" };
const shKatla = (t) => t.replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[âá]/g, "a").replace(/î/g, "i").replace(/û/g, "u");
function shSade(m) {
  let t = String(m).toLocaleLowerCase("tr").replace(/i̇/g, "i");
  t = t.replace(/[\u{1F602}\u{1F923}\u{1F605}\u{1F606}\u{1F604}\u{1F601}]/gu, " haha ").replace(/[\u2764\u{1F495}\u{1F60D}\u{1F970}\u{1F618}\u{1F496}\u{1F497}]/gu, " kalpgonderdi ").replace(/[\u{1F622}\u{1F62D}\u{1F614}\u{1F61E}]/gu, " uzgunum ").replace(/\u{1F44D}/gu, " tamam ");
  t = shKatla(t).replace(/['’`´"“”]/g, "").replace(/(.)\1{2,}/g, "$1").replace(/[^a-z0-9?:)(%\s]/g, " ").replace(/\s+/g, " ").trim();
  t = t.split(" ").map((w) => { const s = w.replace(/[?]+$/, ""), k = SH_KISALT[s]; return k ? k + w.slice(s.length) : shDuzelt(s) + w.slice(s.length); }).join(" ");
  return t.replace(/([a-z]+[iu])yom\b/g, "$1yorum").replace(/([a-z]+[iu])yon\b/g, "$1yorsun").replace(/([a-z]+[iu])yo(sun|sunuz)\b/g, "$1yor$2").replace(/([a-z]+)iom\b/g, "$1iyorum").replace(/([a-z]{2,})(m[iu]s[iu]n)\b/g, (x, a, b) => (/(r|yor|cek|cak|li|gun|zir|lu)$/.test(a) ? `${a} ${b}` : x)).replace(/\s+\?/g, "?").trim();
}

/* bir harfi eksik, fazla ya da yanlış yazılmış sık sözler */
const SH_DOGRU = "nasilsin seviyorum ozledim tesekkur gorusuruz gunaydin yapiyorsun neredesin bulusalim gorusalim yorgunum hastayim uzgunum merhaba kusura uyuyamiyorum sikildim mutluyum geceler napiyorsun kovuldum ayrildim evleniyorum calisiyorum anlamadim".split(" ");
function shYakinYaz(a, b) { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return (a.slice(i) === b.slice(i + 1) && b[i] !== "m") || (a.slice(i + 1) === b.slice(i) && a[i] !== "m") || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); }
const shDuzelt = (w) => (w.length < 6 ? w : SH_DOGRU.includes(w) ? w : SH_DOGRU.find((d) => shYakinYaz(w, d) && w.slice(-1) === d.slice(-1)) || w);

/* ================= Anlama ================= */
const SH_POZ = /guzel|harika|super|sevin|mutlu|\biyi|muhtesem|keyif|eglen|basar|kazan|nefis|mukemmel|sansli|rahat|huzur|bayil|sever|seviyor|yolunda|duzel|gecti|bomba|fena degil|kotu degil|sukur|memnun/;
const SH_NEG = /kotu|berbat|\bzor|uzgun|uzul|agla|yorgun|yorul|yorucu|sikici|sikil|\bbikt|nefret|korku|hasta|agri|kavga|kaybet|bozu|mahvol|rezil|stres|yalniz|sinir|bunal|maalesef|yazik|hic sorma|sorma\b|hala ayni|yogun|iyi degil|guzel degil|mutlu degil|rezalet|zorlan|sikint|yetmiyor|sevmiyor|az\b/;
const shTat = (t) => (/fena degil|kotu degil|sikinti yok/.test(t) ? 1 : /(iyi|guzel|mutlu|yolunda|rahat|memnun) degil|iyi gitmiyor/.test(t) ? -1 : SH_NEG.test(t) ? -1 : SH_POZ.test(t) ? 1 : 0);
const shSoruMu = (t) => /\?/.test(t) || /\bm[iu]\b/.test(t) || (/\b(ne|neden|niye|nicin|nasil|kim|kimle|kiminle|kimi|kime|nere(de|ye|den|si|li)|nerde|hangi|hangisi|kac|kacta|kacinci)\b/.test(t) && !/\bne (guzel|cabuk|iyi|hos|tatli|kadar (guzel|iyi|tatli|cabuk)|olsun|olursa|de|desem|diyeyim|bileyim|yazik)|\b(her|hic|bir) ne\b/.test(t) && !/(yorum|d[iu]m|t[iu]m|r[iu]m|m[ae]m)$/.test(t)) || /\bm[iu](s[iu]n(iz)?|y[iu]m|y[iu]z|yd[iu]\w*)?\??$/.test(t) || /^(ne|neden|niye|nicin|nasil|kim|kimin|kiminle|nerede|nereye|nereden|hangi|kac|ne zaman)\b/.test(t) || /\b(ne zaman|nerede|nereye|kiminle|hangisi|kac tane|ne kadar|ne dersin|neresi)\b/.test(t);
/* tek cümlecik → anlamlar, önem sırasıyla */
const SH_OLAY = /^h_(istifa|kovuldu|kaza|ayrildim|evleniyor|evlendim|bebek|kavga|kumar|asik|borc|ceza|tasindim|zarar|soygun|asker)$/;
const SH_ONDE = ["kriz", "cinsel", "hakaret", "bot", "sacma"];
function shParca(t) {
  const L = SH_ANLA.filter((a) => a.re.test(t)); if (!L.length) return L;
  { const T = L.find((a) => a.tek && L.indexOf(a) <= L.findIndex((b) => !SH_ONDE.includes(b.id))); if (T) return [T]; }
  const soru = shSoruMu(t) || L.some((a) => a.t === "soru"); let R = L.filter((a) => !(soru && a.t === "haber" && L.some((b) => b.t === "soru")) && !(a.id[1] === "_" && a.id[0] === "g" && (soru || L.some((b) => b.id.startsWith("h_") && b.id !== "h_iyi"))));
  /* "istifa etmem", "kaza yapmadım": olmayan şeye haber gibi karşılık verme */
  R = R.map((a) => { if (a.t !== "haber" || !SH_OLAY.test(a.id)) return a; const m = a.re.exec(t), s = t.slice(m.index), u = s.slice(0, m[0].length) + (s.slice(m[0].length).match(/^\S*( \S+)?/) || [""])[0]; return /[a-z]m[ae](m|dim|dik|di|yacagim|yecegim|yacagiz|yecegiz|yiz)\b|m[iu]yor(um|uz)\b|\bdegil/.test(u) ? SH_ANLA.find((b) => b.id === (a.d > 0 ? "n_iyi" : "n_kotu")) : a; });
  const ilk = {}; R = R.filter((a) => { const s = a.t === "haber" ? "haber" : a.t === "soru" ? "soru" : a.id; if (ilk[s]) return false; ilk[s] = 1; return true; });
  if (R.some((a) => a.t !== "kisa")) R = R.filter((a) => a.t !== "kisa" || ["hayir", "evet", "yasen"].includes(a.id));
  return R;
}
function shOku(m) {
  const t = shSade(m), P = String(m).split(/(?<=[.?!…])\s+|\n+|,\s+|\s+ama\s+/).map((x) => ({ m: x, t: shSade(x) })).filter((x) => x.t);
  const L = [], gor = new Set(); let soru = null;
  for (const p of P) { p.L = shParca(p.t); p.soru = shSoruMu(p.t) || p.L.some((a) => a.t === "soru"); if (p.soru) soru = p; for (const a of p.L) if (!gor.has(a.id)) { gor.add(a.id); L.push(a); } }
  if (P.length > 1) for (const a of shParca(t)) if (!gor.has(a.id) && a.t !== "kisa" && (a.t !== "haber" || !L.some((b) => b.t === "haber"))) { gor.add(a.id); L.push(a); }
  const v = (id) => gor.has(id);
  const olumsuz = v("hayir") || /m[ae]d[iu](m|k)\b|m[iu]yor(um|uz)\b|\b(?!tamam\b|hamam\b|annem\b)[a-z]{2,}m[ae]m\b|degilim|m[ae]yac[ae][gk]|\bhic\b/.test(t), olumlu = v("evet") || v("onay") || v("tamam") || /^(biraz|azicik|cok|bazen|arada|her zaman|hep|herhalde|galiba|kesinlikle|sayilir)\b/.test(t) || /(d[iu]m|t[iu]m|yorum|[aeiu]r[iu]m|d[iu]k|t[iu]k)\b/.test(t);
  return { m, t, P, L, v, soru, tat: shTat(t), hayir: olumsuz && !v("evet"), evet: olumlu && !(olumsuz && !v("evet")), al: SH_ALAN.filter((a) => a.re.test(t)) };
}

/* ================= Kişilik ve hafıza ================= */
function shHafiza(o) {
  const H = o.sh || (o.sh = { u: [], ben: [], k: [], t: {}, sr: {}, n: 0, q: null, y: S.yas, ac: [], hb: null, ht: [], kz: 0, sz: 0 });
  if (H.y !== S.yas) { H.y = S.yas; H.kz = 0; H.ac = []; H.q = null; H.yeni = 1; H.sr = {}; H.n1 = 0; }
  return H;
}
function shKimlik(id, o) {
  const s = (ad, L) => L[shOz(id + ad) % L.length], h = {};
  for (const k of ["muzik", "film", "yemek", "tatli", "renk", "mevsim", "burc", "hayvan", "ev", "hayal", "korku", "huy"]) h[k] = s(k, SH_HAVUZ[k]);
  h.kardes = shOz(id + "kardes") % 4; h.gece = shOz(id + "gece") % 2; h.memleket = s("memleket", SEHIRLER).ad;
  const I = o.ilgi && o.ilgi.length ? o.ilgi.slice() : [], H = ILGILER.filter((x) => !I.includes(x)); while (I.length < 2) I.push(H.splice(shOz(id + "hobi" + I.length) % H.length, 1)[0]); h.hobi = I.map((x) => ({ kedi: "kedilerle uğraşmak", "köpek": "köpeklerle gezmek", oyun: "oyun oynamak", dizi: "dizi izlemek", kitap: "kitap okumak", kahve: "yeni kahveler denemek", kamp: "kamp yapmak", futbol: "futbol", seyahat: "gezmek", "fotoğraf": "fotoğraf çekmek", konser: "konsere gitmek", "dağcılık": "dağa tırmanmak", bisiklet: "bisiklete binmek", resim: "resim yapmak", dans: "dans etmek", tavla: "tavla oynamak" })[x] || x); h.ilgi = I;
  return h;
}
const SH_GRUP = { anne: ["aile"], baba: ["aile"], es: ["es", "ask"], sevgili: ["ask"], nisanli: ["ask"], cocuk: ["cocuk"], kardes: ["kardes"], arkadas: ["ark"], eski: ["eski"] };
function shKisi(p) {
  const K = { p, id: `${S.id}-${p.id}`, tip: p.tip, ad: p.ad, yas: p.yas, H: shHafiza(p), g: SH_GRUP[p.tip] || ["ark"], meslek: p.yas < 18 ? "öğrenci" : p.meslek || "" };
  K.konu = p.tip === "cocuk" ? (p.yas < 13 ? "kucuk" : "genc") : K.g[K.g.length - 1]; K.genc = S.yas < 18 || p.yas < 18;
  K.kim = shKimlik(K.id, p); const pet = canli("pet")[0], bizim = ["anne", "baba", "es", "cocuk"].includes(p.tip);
  if (bizim) { K.kim.hayvan = pet && (p.tip === "es" || p.tip === "cocuk" || S.evde) ? { t: pet.tur === "kopek" ? "köpek" : pet.tur === "kus" ? "kuş" : pet.tur === "kedi" ? "kedi" : pet.tur, ad: pet.ad } : null; K.kim.memleket = S.sehir; }
  if (p.tip === "cocuk") K.kim.kardes = Math.min(3, canli("cocuk").length - 1); if (p.tip === "es") K.kim.ev = "Bizim evde, nerede olacak"; else if (K.yas < 18) K.kim.ev = "Ailemle yaşıyorum, yemek bedava"; else if (p.tip === "kardes" && S.evde) K.kim.ev = "Aynı evdeyiz ya, yan odandayım";
  K.h = () => (p.tip === "anne" || p.tip === "baba" ? sec([hitap(), hitap(), "yavrum", p.tip === "baba" ? "evladım" : "canım"]) : p.tip === "cocuk" ? ebHitap().toLocaleLowerCase("tr") : p.tip === "es" || (K.g[0] === "ask" && !K.genc) ? esHitap() : "");
  return K;
}
function shAday(c) {
  const K = { c, id: `${S.id}-${c.uid}`, tip: "kk", ad: c.ad, yas: c.yas, H: shHafiza(c), g: ["kk"], konu: "kk", meslek: c.meslek || "", h: () => "" };
  K.kim = shKimlik(K.id, c); return K;
}
/* yaşı küçük olana ya da küçük oyuncuya söylenmeyecek sevgili sözleri; ebeveynin kendinden söz ederken yanlış düşen sözler */
const SH_YASLI = /yastı|sarıl|kokun|rüyanda|yanımda ol|saçınla|çorabını|her hâlini|ayakların|bana gelmek|evlen|sabah ilk|bulaşık|kucuk/i;
/* yüz yüzeyken söylenmeyecek telefon sözleri */
const SH_TELDE = /mesaj|yazış|yazıyor|yazdı|yazar(ım|sın)|yazacak|yazman|yazan|yazmış|yazıp|yazmay|sonra yaz|yine yaz|\byaz,|bana yaz|yaz bana|bitince yaz|yaz ama|yaz tamam|ekran|telefon|şarj|okuyunca|okudu|sesin|sesini|beni ara|ara beni|arayac|arasana|aradın|aramış|geliyorum|gelirim|yoldayım|gelsen|neredesin|bayramda oradayım|hoş geldin|emoji|kalp at|fotoğraf (at|gönder|yolla)|çevrimiçi|görüldü|kapatıyor|kapatmam|kapımız hep|rüzgâr attı|görüşmeyeli|çabuk dön|uzak|bildirim|klavye|parmağ|tuş|kopyala|yazınca|iyi ki görmü/i;
function shUygun(K, s) {
  if (K.yuz && SH_TELDE.test(s.replace(/#[a-z0-9]+$/, ""))) return false;
  if (K.genc && K.g.includes("ask") && SH_YASLI.test(s)) return false; if (K.genc && K.konu === "ark" && /kalbim hız|yavaş/i.test(s)) return false;
  if (K.tip === "baba" && /patik|örmeye|babana|babanın/i.test(s) && !canli("anne").length) return false; if (K.tip === "anne" && /[Bb]aban/.test(s) && !canli("baba").length) return false; if (K.tip === "baba" && /patik/i.test(s)) return false;
  if (K.tip === "sevgili" && /bulaşık bende|dışarıdan yemeyi keseriz|İlk otobüse/i.test(s)) return false; if (K.g.includes("aile") && S.evde && /İlk otobüse|gelsen ya|ne zaman geliyorsun|Kapımız hep|Kapı her çal|odan da olduğu/i.test(s)) return false; return true;
}
const shIz = (s) => shOz(s).toString(36);
/* daha önce söylenmemişi seç; hepsi söylendiyse en eskisini */
function shSecim(K, L) {
  const H = K.H, D = L.map((s) => (typeof s === "function" ? s(K) : s)).filter((s) => s && shUygun(K, s)); if (!D.length) return null;
  const anahtar = (s, i) => (s[0] === "@" ? s : typeof L[i] === "function" ? shIz(String(L[i])) : shIz(s)), Y = D.filter((s) => s[0] === "@" || !H.u.includes(shIz(s)));
  if (Y.length) return sec(Y); void anahtar;
  return D.reduce((a, b) => (H.u.indexOf(shIz(b)) < H.u.indexOf(shIz(a)) ? b : a));
}
function shHavuz(K, o) {
  if (!o) return null; const H = K.H, oz = K.g.concat(K.konu).filter((g, i, A) => o[g] && A.indexOf(g) === i).flatMap((g) => o[g]), gen = o["*"] || [];
  const coz = (L) => L.map((s) => (typeof s === "function" ? s(K) : s)).filter((s) => s && shUygun(K, s)), yeni = (L) => L.filter((s) => !H.u.includes(shIz(s)));
  const A = coz(oz), B = coz(gen), a = yeni(A); if (a.length) return sec(a); const b = yeni(B); if (b.length) return sec(b);
  const T = A.concat(B); return T.length ? shSecim(K, T) : null;
}
const shIsle = (K, s) => { const u = K.H.u, z = shIz(s), i = u.indexOf(z); if (i >= 0) u.splice(i, 1); u.push(z); if (u.length > 170) u.splice(0, u.length - 170); };

/* kendi günü, işi, o an yaptığı */
const shIsSoz = (K) => SH_MESLEK[K.meslek] || SH_MESLEK[(K.meslek || "").toLocaleLowerCase("tr")];
function shIs(K) {
  if (K.yas < 7) return "Benim işim oyun"; if (K.yas < 18 && !K.meslek) return sec(["Okul işte, teneffüsü güzel", "Ödevler bitmiyor", "Derslerden başka işim yok"]); if (/işsiz/.test(K.meslek || "")) return "Şu sıralar iş arıyorum, özgeçmişimi ezberledim";
  if (!K.meslek) return K.yas > 61 ? sec(["Emekliyim, işim bahçeyle televizyon", "Emekliyim ama günüm hiç boş geçmiyor"]) : sec(SH_MESLEK["*"]);
  const s = K.konu === "kucuk" ? sec(SH_GUN_KUCUK) : sec(shIsSoz(K) || SH_MESLEK["*"]); return K.tip === "kk" ? `${buyukBas(shBen(K.meslek))}. ${s}` : s;
}
const shGun = (K) => (K.konu === "kucuk" ? sec(SH_GUN_KUCUK) : sec((shIsSoz(K) || []).concat(SH_MESLEK["*"])));
const shSimdi = (K) => { const g = K.konu === "kucuk" ? ["Resim yapıyorum", "Lego kulesi yapıyorum, dokunma", "Çizgi film izliyorum"] : K.konu === "genc" ? SH_SIMDI.cocuk : SH_SIMDI[K.konu] || []; return shSecim(K, g.length ? g.concat(["kucuk", "genc"].includes(K.konu) ? [] : SH_SIMDI["*"]) : SH_SIMDI["*"]); };

/* ================= Türkçe: fiil çekme, yansıtma, nesne bulma ================= */
const SH_KOK = { gid: "git", ed: "et", tad: "tat", güd: "güt", ist: "iste", ok: "oku", uy: "uyu", yür: "yürü", yur: "yuru", taş: "taşı", tan: "tanı", y: "ye", d: "de", kork: "kork", sevin: "sevin", ağr: "ağrı", er: "eri", kazan: "kazan", yaş: "yaşa", oyn: "oyna", hatırl: "hatırla", ara: "ara", ar: "ara", den: "dene", yaz: "yaz", kalk: "kalk", unut: "unut" };
const shKok = (g) => SH_KOK[g] || (/[bcçdfgğhjkmnprsştvyz]l$/.test(g) || /[^aeıioöuü][lnr]$/.test(g) && g.length > 2 && !/(rn|nn)$/.test(g) && /[^aeıioöuü]{2}$/.test(g) ? g + shIki(g) : g);
/* "gelir misin" → { ev: "gelirim", ha: "gelmem" } */
function shFiil(w) {
  let m; const yum = (g) => ({ git: "gid", et: "ed", tat: "tad" })[g] || g;
  if ((m = w.match(/^(.+?[ea])bil[iı]yor$/))) return { ev: w + "um", ha: `${m[1]}mıyorum`.replace(/emı/, "emi"), k: m[1] };
  if ((m = w.match(/^(.+)yor$/))) { const g = shKok(m[1].replace(/[ıiuü]$/, "")); return { ev: w + "um", ha: `${g}m${shDort(g)}yorum`, k: g }; }
  if ((m = w.match(/^(.+?)y?([ea])b[iı]l[ie]r$/))) { const g = yum(shKok(m[1])), u = shIki(g); return { ev: w + "im", ha: `${g}${shUnluBiter(g) ? "y" : ""}${u}m${u}m`, k: g }; }
  if ((m = w.match(/^(.+?)y?(ecek|acak)$/))) { const g = shKok(m[1]), u = shIki(g); return { ev: w.slice(0, -1) + (u === "a" ? "ğım" : "ğim"), ha: `${g}m${u}yec${u === "a" ? "ağım" : "eğim"}`.replace(/ayecağım/, "ayacağım"), k: g }; }
  if ((m = w.match(/^(.+?)([dt])([ıiuü])n$/)) && m[1].length > 1) { const u = shIki(m[1]); return { ev: `${m[1]}${m[2]}${m[3]}m`, ha: `${m[1]}m${u}d${u === "a" ? "ı" : "i"}m`, k: m[1] }; }
  if ((m = w.match(/^(.{1,}?)([aeıiuü])?r$/)) && m[1].length > 0 && !/^(va|bi|hazı|sı|kesti|na)$/.test(m[1])) { const g = shKok(m[2] && !shUnluBiter(m[1]) ? m[1] : m[1]), u = shIki(g); return { ev: `${w}${shDort(w)}m`, ha: `${g}m${u}m`, k: g, gn: 1 }; }
  return null;
}
/* kök → "bırakıyorum" */
function shYorum(g) { const o = { git: "gidiyorum", et: "ediyorum", ye: "yiyorum", de: "diyorum", söyle: "söylüyorum", tat: "tadıyorum" }[g]; if (o) return o; if (/[ae]$/.test(g)) { const k = g.slice(0, -1); return k + shDort(k || g) + "yorum"; } return shUnluBiter(g) ? g + "yorum" : g + shDort(g) + "yorum"; }
const SH_EMIRKOK = "bırak topla gel git yap et anlat söyle al ver bak dinle çalış uyu kalk ye iç gönder yolla at yaz ara bekle sus dur otur gül düşün sor aç kapat hazırlan dinlen oku ağla ısmarla hallet ayarla sil süpür seç üzül kork kız unut güven inan dene başla bitir yürü giyin temizle yıka pişir getir götür göster kes çık dön gir uyan yat iste özle merak".split(" ");
/* cümle emir ya da ricaysa: { f } yapar, { n } yapmaz */
/* "tutayım mı" → tut; karşıdakine yapılan teklifler (geleyim, getireyim, alayım) hariç */
function shIstek(w) {
  if (/^(gel|getir|al|yap|ver|gönder|götür|yardım|bırak|anlat|öde|taşı|uğra|ara)/.test(w)) return ""; let k = w.replace(/y?[ae]y[ıi]m$/, ""); if (/^(ko|du|so|sa|gi|ya|u)$/.test(k)) k += "y"; k = { gid: "git", ed: "et" }[k] || k.replace(/(^|[ei])d$/, (x) => x); return k.length > 1 ? k : "";
}
function shEmir(m) {
  const W = String(m).toLocaleLowerCase("tr").replace(/[^\p{L}\s]/gu, " ").replace(/\s+/g, " ").trim().split(" ").filter((w) => !/^(artık|yeter|lütfen|hemen|hadi|bence|ya|be|şimdi|biraz|canım|aşkım|oğlum|kızım|anne|baba|kanka)$/.test(w)); if (!W.length || W.length > 7) return null; let w = W[W.length - 1], on = W[W.length - 2] || "";
  w = w.replace(/^(.+?)(sana|sene)$/, (x, a) => (SH_EMIRKOK.includes(a) ? a : x)); const duz = (x) => SH_EMIRKOK.find((k) => k === x || shKatla(k) === x); let k = duz(w), n = 0; if (!k && /m[ae]$/.test(w)) { k = duz(w.slice(0, -2)); n = 1; } if (!k || (W.length === 1 && ["bak", "dur", "at", "yaz", "et", "al", "sor", "ara"].includes(k) && !n && k !== "dur")) return null;
  const e = k === "et" && on ? on + " " : "", g = { git: "gid", et: "ed" }[k] || k; void g; return n ? { n: `${e}${k}m${shIki(k)}m`, k } : { f: e + shYorum(k), k };
}
const SH_IYE = ["anne", "baba", "kardeş", "abi", "abla", "dede", "nine", "teyze", "amca", "dayı", "hala", "kuzen", "eş", "sevgili", "oğl", "kız", "çocuk", "çocuğ", "bebeğ", "arkadaş", "patron", "müdür", "hoca", "öğretmen", "ev", "iş", "oda", "araba", "telefon", "bilgisayar", "kedi", "köpeğ", "kuş", "ders", "ödev", "sınav", "okul", "gün", "hafta", "hayat", "para", "maaş", "kira", "ayak", "ayağ", "baş", "el", "kol", "bacağ", "göz", "saç", "diş", "sırt", "bel", "karn", "kafa", "ayakkabı", "çanta", "cüzdan", "anahtar", "bahçe", "komşu", "köy", "aile", "adı", "ad", "yaş", "proje", "sunum", "müşteri", "kulak", "kulağ", "yemeğ", "çay", "kahve", "kitab", "defter", "doğum gün", "bisiklet", "motor", "nişanlı", "karı", "koca"];
const SH_MSON = /^(resim|film|isim|bilim|eğitim|yarım|adım|iklim|bölüm|ölüm|seçim|üzüm|kurum|durum|yorum|akım|yayım|dilim|çözüm|uyum|benim|kim|tüm|hepimiz|içim|mevsim|kesim|taksim|bakım|yatırım|üretim|yönetim|öğretim|yardım|tarım|kasım|salım|zulüm|hüküm|geçim|giyim|deyim|yağmurum)$/;
function shIyelik(w) {
  for (const k of SH_IYE) if (w.startsWith(k)) { const r = w.slice(k.length), m = r.match(/^([ıiuü]?)m([ıiuü]n|[ıiuü]|[ae]|[dt][ae]n?|l[ae])?$/); if (m) return `${k}${m[1]}n${(m[2] || "").replace(/^d/, "d")}`; const c = r.match(/^([ıiuü]?)m([ıiuü])z(.*)$/); if (c) return `${k}${c[1]}n${c[2]}z${c[3]}`; }
  return null;
}
/* "Dün annemle pazara gittim" → "dün annenle pazara gittin" */
function shYansit(m) {
  const t = String(m).toLocaleLowerCase("tr").replace(/[^\p{L}\d\s']/gu, " ").replace(/\s+/g, " ").trim(), W = t.split(" ").filter((w) => !/^(ya|işte|valla|yani|of|ah|evet|hayır|galiba|bence|aslında|kanka|canım|aşkım|anne|baba|abi|abla)$/.test(w)); if (!W.length || W.length > 9) return null;
  const s = W[W.length - 1]; let y = null, tur = "", x; if (/(acak|ecek)t[ıi][mk]$/.test(s)) return null;
  if ((x = s.match(/^(.{2,}[dt][ıiuü])m$/))) { y = x[1] + "n"; tur = "gecmis"; } else if ((x = s.match(/^(.{2,}[dt])([ıiuü])k$/)) && !/^(artık|yazık|sıkıntık|yırtık|satılık)$/.test(s)) { y = `${x[1]}${x[2]}n${x[2]}z`; tur = "gecmis"; }
  else if ((x = s.match(/^(.+yor)(um|uz)$/))) { y = x[1] + (x[2] === "um" ? "sun" : "sunuz"); tur = /^isti|^istemi/.test(s) && W.length > 1 ? "istek" : "simdi"; }
  else if ((x = s.match(/^(.+)(acağım|eceğim|acağız|eceğiz)$/))) { y = x[1] + { acağım: "acaksın", eceğim: "eceksin", acağız: "acaksınız", eceğiz: "eceksiniz" }[x[2]]; tur = "gelecek"; }
  else if ((x = s.match(/^(.+m)([ae])m$/)) && x[1].length > 3) { y = `${x[1]}${x[2]}zs${x[2] === "a" ? "ı" : "i"}n`; tur = "simdi"; } else if (/^.+[aeıiuü]r[ıiuü]m$/.test(s)) return null;
  else if ((x = s.match(/^(.+[aeıioöuü])y([ıiuü])m$/))) { y = `${x[1]}s${x[2]}n`; tur = "durum"; } else if (s === "değilim") { y = "değilsin"; tur = "durum"; } else if ((s === "var" || s === "yok") && W.length > 1) { const o = shIyelik(W[W.length - 2]); if (!o) return null; y = s; tur = "durum"; }
  if (!y) return null;
  const ZM = { ben: "sen", benim: "senin", bana: "sana", beni: "seni", benden: "senden", bende: "sende", benimle: "seninle", biz: "siz", bizim: "sizin", bize: "size", bizi: "sizi", kendimi: "kendini", kendime: "kendine", kendim: "kendin", sen: "ben", seni: "beni", sana: "bana", senin: "benim", senden: "benden", seninle: "benimle", bizimle: "sizinle" }, R = [];
  for (const w of W.slice(0, -1)) { if (ZM[w]) { R.push(ZM[w]); continue; } const i = shIyelik(w); if (i) { R.push(i); continue; } if (/^.{2,}[ıiuüae]m([ıiuü]n|[ıiuü]|[ae]|[dt][ae]n?|l[ae])?$/.test(w) && !SH_MSON.test(w) && !/(rım|tım|dım)$/.test(w) && !/(ama|hem|her|akşam|tamam|zam|program|sistem|problem|eylem|işlem|dönem|önem|kalem|gündem|ekle?m|hamam|bayram)/.test(w)) return null; if (/(dım|dim|dum|düm|tım|tim|yorum)$/.test(w) && !SH_MSON.test(w)) return null; R.push(w); }
  return { y: R.concat(y).join(" "), tur };
}
/* soruya verilen cevabın içindeki asıl şey: "Rock dinliyorum" → "rock" */
const SH_BOS = new Set("ben bence galiba sanırım en çok genelde tabii tabi ki ya valla vallahi hep bu bugün aralar sıralar şu bir şey işte mesela evet daha biraz aslında kesinlikle herhalde benim için de da ise olarak diye son zamanlarda sadece hani o şimdi yani ha olsun olur yeter yeterli var hepsi her zaman tek kelimeyle adı adını koydum en kolayı kolayı çoğunlukla genellikle bazen önce ama ve ile olabilir isterim istemem severim sevdiğim favorim tek of ah vay ok oha neyse şey yok peki pek hiç".split(" "));
function shNesne(m) {
  const p = String(m).split(/[.!?…\n]|,| ama | çünkü /)[0].replace(/[^\p{L}\d\s']/gu, " ").replace(/\s+/g, " ").trim(); if (!p) return null;
  let W = p.split(" "); const k = (w) => w.toLocaleLowerCase("tr"); while (W.length && SH_BOS.has(k(W[0]))) W.shift();
  const fiil = (w) => /(y[ıi]m|[aeıiuü]r[ıiuü]z|m[ıiuü]şt[ıiuü][nk]|yorsun|yorum|yoruz|yordum|[dt][ıiuü]m|[dt][ıiuü]k|[aeıiuü]r[ıiuü]m|acağım|eceğim|m[ae]m|mişti|yor|sever|izliyor)$/.test(k(w)) && k(w).length > 4; while (W.length && (SH_BOS.has(k(W[W.length - 1])) || fiil(W[W.length - 1]))) W.pop(); while (W.length && SH_BOS.has(k(W[0]))) W.shift();
  if (!W.length || W.length > 4 || W.some(fiil)) return null; let s = W.join(" "); if (s.length > 34 || s.length < 2 || /^(hiç|yok|hayır|bilmem|sen|siz|onu|bunu|pek)\b/i.test(s)) return null;
  s = s.replace(/^(.{4,}[aeıioöuü])y[ıiuü]$/u, "$1").replace(/^(.{3,}?)l[ıiuü]y[ıiuü]m$/u, "$1").replace(/'[ıiuü]$/, ""); return s;
}
const SH_OZEL = /^(kapadokya|paris|londra|roma|italya|yunanistan|japonya|karadeniz|ege|akdeniz|bodrum|antalya|izmir|istanbul|ankara|almanya|fransa|ispanya|amerika|köyceğiz|fethiye|kaş|datça|çeşme|van|kars|mardin|trabzon|rize)/i;
const shX = (x, tut) => (["hayvanad", "memleket", "burc"].includes(tut) || SH_OZEL.test(x) || SEHIRLER.some((s) => s.ad === x.split("'")[0]) ? x.split(" ").map(buyukBas).join(" ") : /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+(\s[a-zçğıöşü\d]+)*$/u.test(x) ? kucukBas(x) : x);

/* ================= Cevap kurma ================= */
const shKoy = (K, s, o = {}) => {
  let t = s; if (o.x) t = t.replace(/\{([xX])\} m[ıiuü](?!\p{L})/gu, (_, a) => `{${a}} m${shDort(o.x)}`);
  const h = /\{h\}/.test(t) && !(K.hs > 0) ? K.h() : ""; if (h) K.hs = (K.hs || 0) + 1; t = t.replace(/^\{h\}m /, () => `${ebHitap().toLocaleLowerCase("tr")}m `).replace(/^\{h\}(,?) ?/, h ? `${h}$1 ` : "").replace(/ ?\{h\}/g, h ? ` ${h}` : "").replace(/,\s*,/g, ",");
  for (const [k, v] of Object.entries(o)) if (typeof v === "string") t = t.split(`{${k}}`).join(v).split(`{${buyukBas(k)}}`).join(buyukBas(v));
  if (K.tip === "baba") t = t.replace(/\bBir de babana\b/, "Bir de annene").replace(/\bBaban da pazara/, "Annen de pazara").replace(/\bBabana söyledin/, "Annene söyledin");
  return buyukBas(t.trim()).replace(/([.?!]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toLocaleUpperCase("tr"));
};
/* son soruyu at: ikinci kez sorulmasın ya da cevabı zaten verilmişse */
const shKirp = (s) => { const C = s.split("|"), son = C[C.length - 1].split(/(?<=[.?!…])\s+/); if (son.length > 1) { if (/\?|Sen de\b/.test(son[son.length - 1])) son.pop(); C[C.length - 1] = son.join(" "); } else if (C.length > 1 && /\?/.test(son[0])) C.pop(); return C.join("|"); };
/* cevap satırı → { t, q } ; @konu, @davet, @ani burada açılır */
function shAc(K, s, o) {
  if (s == null) return null; let q = null; if (s === "@davet") return shDavet(K, o && o.M); if (s === "@ani") { const L = SH_ANI[K.konu === "kucuk" || K.konu === "genc" ? "cocuk" : K.konu] || SH_ANI.ark, a = shSecim(K, K.tip === "sevgili" ? L.slice(0, 3) : L); shIsle(K, a); return { t: a, q: null }; }
  if (s.includes("@konu") && shAgir(K)) s = shSecim(K, SH_AGIRSOZ);
  if (s.includes("@konu")) { const k = shKonuAc(K); if (!k) return s === "@konu" ? shAc(K, shHavuz(K, { "*": ["Neyse, sen anlat, ben dinliyorum#neoldu2", "Bugün seni ne güldürdü, onu söyle#guldurdu", "Şu an bir dilek tutsan ne olurdu?#hayal"] }), o) : { t: shKoy(K, s.replace(/,? ?@konu/, ""), o), q: null }; const on = s.replace(/,? ?@konu/, ""); return { t: (on ? shKoy(K, on, o) + "|" : "") + k.t, q: k.q, cip: k.cip, alan: k.alan }; }
  shIsle(K, s); const i = s.lastIndexOf("#"); if (i > 0 && /^[a-z0-9]+$/.test(s.slice(i + 1))) { q = s.slice(i + 1); s = s.slice(0, i); }
  const S0 = q && SH_SORU[q], H = K.H, son = H.sr[q]; if (q && ((son != null && H.n - son < 9) || (S0 && S0.tut && H.t[S0.tut]) || (["nasil", "isin", "gun", "yedin", "burc", "nereli", "kiminle", "kardes", "hobi", "film", "muzik", "huy", "hayal", "korku", "sevgilin", "ariyor", "nedenbekar", "tatil", "yemekn", "mevsim", "hayvan", "mac", "kitap", "eski"].includes(q) && son != null))) { s = shKirp(s); q = null; }
  return { t: s.split("|").map((x) => shKoy(K, x, o)).join("|"), q, cip: q === "genel" ? (o && o.cip) || null : null };
}
/* yeni bir konu aç: aynı kişiyle aynı konu bir daha açılmaz (hepsi bitince en eskiden başlar) */
const SH_YER_DIS = ["y-balkon", "y-kucukken", "y-usume", "y-dondurma", "y-yaris", "y-koku", "y-insan"], SH_YER_EV = ["y-ev", "y-eskiesya", "c-saklambac"], SH_KONU_TEL = /fotoğraf(ın|t)|aramad|aradı|kaç gündür|çaldı|mesaj|yazd|yazıyor|yazmış|geliyor musun|gelir misin|gelsen|neredesin/i;
const shYerUyar = (K, x) => !(SH_YER_DIS.includes(x[0]) && K.yer !== "dis") && !(SH_YER_EV.includes(x[0]) && K.yer !== "ev") && (x[6] === "y" || !SH_KONU_TEL.test(String(x[3])));
function shKonuSec(K, yuz) {
  const H = K.H, L = SH_KONU.filter(([id, g, k, , , , nerede]) => g.split(" ").includes(K.konu) && (!nerede || (nerede === "y") === !!yuz) && (!k || safe(() => k(K.p || K.c))) && (!yuz || shYerUyar(K, arguments.length && SH_KONU.find((q) => q[0] === id)))), Y = L.filter((x) => !H.k.includes(x[0]));
  if (K.p && K.p.yakinlik < 28) { const s = Y.filter((x) => x[0].startsWith("sg-")); if (s.length) return sec(s); }
  if (Y.length) return yuz && Y.some((x) => x[6] === "y") ? sec(Y.filter((x) => x[6] === "y")) : sec(Y); const kn = H.kn || {}, E = L.filter((x) => H.n - (kn[x[0]] || 0) > 110); return E.length ? E.reduce((a, b) => (H.k.indexOf(b[0]) < H.k.indexOf(a[0]) ? b : a)) : null;
}
const shKonuIsle = (K, x) => { const k = K.H.k, i = k.indexOf(x[0]); if (i >= 0) k.splice(i, 1); k.push(x[0]); (K.H.kn = K.H.kn || {})[x[0]] = K.H.n; };
/* konular bittiyse gündelik bir soru sor */
const SH_ALAN_YAS = { kucuk: ["kedi", "köpek", "deniz", "okul", "yemek", "oyun", "resim", "dans", "ruya"], genc: ["kedi", "köpek", "deniz", "yemek", "oyun", "resim", "dans", "ruya", "muzik", "dizi", "futbol", "seyahat", "teknoloji", "konser", "bisiklet", "kitap"] };
function shAlanAc(K) { const H = K.H, Y = SH_ALAN.filter((a) => a.q && SH_ALAN_CIP[a.id] && (!SH_ALAN_YAS[K.konu] || SH_ALAN_YAS[K.konu].includes(a.id)) && (K.konu !== "eski" || !["para", "aile", "alisveris"].includes(a.id)) && !H.u.includes(shIz(a.q))); if (!Y.length) return null; const a = sec(Y); shIsle(K, a.q); return { t: a.q, q: "genel", x: [], cip: SH_ALAN_CIP[a.id].map((c) => c[0]), alan: a.id }; }
function shKonuAc(K, asil) { const x = shKonuSec(K, !!K.yuz); if (!x) return asil ? null : shAlanAc(K); shKonuIsle(K, x); const m = typeof x[3] === "function" ? x[3](K.p || K.c) : x[3]; return { t: shKoy(K, m), q: "konu:" + x[0], x }; }
const shKonu = (id) => SH_KONU.find((x) => x[0] === id);

function shDavet(K, M) {
  const t = M ? M.t : "", H = K.H, yr = SH_YER.find((x) => x[0].test(t)), z = SH_ZAMAN.find((x) => x[0].test(t)), o = { yer: yr ? yr[1] : H.dv && H.dv.yer || "kahve", yerde: yr ? yr[2] : "her zamanki yerde", zaman: z ? z[1] : H.dv && H.dv.z || "hafta sonu" }, D = SH_DAVET, ver = (L) => { const a = shAc(K, shSecim(K, L), o); return { ...a, davet: 1 }; };
  if (K.c && K.yuz) return ver(D.kkyuz);
  if (K.c) { const c = K.c; if (c.dolan) return ver(D.dolan); if (c.yak >= 20) return { ...ver(D.kkok), bul: 1 }; return ver(c.yak >= 11 ? D.kkaz : D.kkerken); }
  const p = K.p; if (!p) return ver(K.genc ? ["Olur, ama önce evdekilere bir sor", "Bir gün hep beraber gideriz"] : ["Olur, bir gün kapını çalarım. Kahve köpüklü olsun ama", "Çok isterim. Bu hafta biraz dolu, haftaya bakalım", "Sen çağır, ben gelirim. Tatlısı benden"]); if (H.dv && H.dv.y === S.yas) return ver(H.dv.ok ? D.yine : D.yinehayir); const ok = p.tip === "eski" ? p.yakinlik >= 60 && sans(0.5) : ["anne", "baba", "es", "cocuk"].includes(p.tip) && p.yakinlik >= 35 ? sans(0.9) : sans(0.35 + p.yakinlik / 140); H.dv = { y: S.yas, ok, yer: o.yer, z: o.zaman }; if (ok) H.hb = { id: "davet", y: S.yas };
  return { ...ver(!ok ? (p.tip === "eski" ? D.eski : D.hayir) : p.tip === "eski" ? D.eskiok : K.konu === "kucuk" ? D.kucuk : K.g.includes("aile") ? D.aile : p.tip === "es" ? D.es : yr ? D.ok : D.okyer), oldu: ok ? 1 : -1 };
}
/* açık soruya verilen cevap */
const SH_SERBEST = /^(dert2?|neoldu2?|neyordu|sebep|genel|fikrin|konuneydi|takildi|sonuc|nasil2|nedediler|darildin|degissin|gun|isin|neyap|kimbitirdi|baristik|soyledin|biliyormu|askanlat|cokmugitti|kaca|nedensat)$/, SH_FIIL = /([dt][iu]([mkn]|lar|ler|n[iu]z)?|yor(um|uz|lar)?|[ae]c[ae](k|gim|giz)|m[iu]s(lar|ler)?|[aeiu]r[iu][mz]|[a-z]{2}m[ae]m|ild[iu]|sin|sun)$/;
function shSoruyaCevap(K, M) {
  const H = K.H, id = H.q; if (!id) return null; const kn = id.startsWith("konu:") ? shKonu(id.slice(5)) : null, Q = kn ? kn[5] || {} : SH_SORU[id]; if (!Q) return null;
  const cevap = (s, o) => ({ ...shAc(K, s, { ...o, M }), q0: id }); if (kn) {
    const T = M.t.replace(/[?!.]/g, ""), D = kn[4].map(([a, r, e], i) => ({ a: shSade(typeof a === "function" ? a() : a).replace(/[?!.]/g, ""), r, e: e == null ? 2 : e, i })); let b = D.find((x) => x.a === T);
    if (!b) { const kk = (s) => s.split(" ").filter((w) => w.length > 3).map((w) => w.slice(0, 5)), A = kk(T); if (A.length) { const P = D.map((x) => { const B = kk(x.a), o = A.filter((w) => B.includes(w)).length; return { x, p: o / Math.min(A.length, B.length || 1), o }; }).sort((x, y) => y.p - x.p); if (P[0].p >= 0.6 && P[0].o >= Math.min(2, A.length) && (!P[1] || P[1].p < P[0].p)) b = P[0].x; } }
    if (b) return { ...cevap(b.r), e: b.e, tarz: K.tip === "kk" ? b.i + 1 : 0 }; }
  if (!kn && Q.re) { const r = Q.re.find((x) => x[0].test(M.t)); if (r) return cevap(shSecim(K, r[1])); }
  if (id === "genel" && H.alan) { const T = M.t.replace(/[?!.]/g, ""), D = SH_ALAN_CIP[H.alan] || [], kk = (s) => s.split(" ").filter((w) => w.length > 2).map((w) => w.slice(0, 5)), A = kk(T), b = D.find((x) => shSade(x[0]).replace(/[?!.]/g, "") === T) || (A.length && A.length < 5 && D.find((x) => { const B = kk(shSade(x[0])); return B.length && B.filter((w) => A.includes(w)).length >= Math.max(1, B.length - 1); })); if (b) return cevap(b[1]); }
  if (!kn && /^(neyap|nasil|gun|isin|nereden|yedin|bolmuyor|keyifli|nezaman|gorusme)$/.test(id) && M.P.some((q) => { const w = q.t.split(" ").length, z = w > 1 && shYansit(q.m); return z && (z.tur === "gecmis" || z.tur === "gelecek") && !SH_POZ.test(q.t.split(" ").pop()) && (w > 2 || M.al.length); })) return null;
  const hb = M.L.find((a) => a.id.startsWith("h_") && a.id !== "h_iyi"), g0 = M.L.find((a) => a.id.startsWith("g_")), HAFIF = /^h_(uzgun|yorgun|stres|mutlu|sinirli)$/, tek = M.L.length ? M.L[0] : null;
  { const zh = M.L.find((a) => a.t === "haber" && a.id.startsWith("z_") && SH_SOZ[a.id]); if (zh && !kn) return { ...cevap(shHavuz(K, SH_SOZ[zh.id])), haber: zh.id }; }
  if (hb && !(H.hb && H.hb.id === hb.id && H.hb.y === S.yas) && !(HAFIF.test(hb.id) && /^(dert2?|neoldu2?|neyordu|dinlendin|takildi|kimsinir|nezamandir|hepboyle|heyecan|kafadagit|gectimi|tutan|ihmal|kimbitirdi|neyapacak|konuneydi)$/.test(id)) && !(kn && kn[5] && hb.d && HAFIF.test(hb.id))) return { ...cevap(shHavuz(K, SH_SOZ[hb.id])), haber: hb.id };
  if (g0 && (kn || /^(neyap|nerede|gun|genel|planvar|acil|bolmuyor|sebep|nereden)$/.test(id))) return cevap(shHavuz(K, SH_SOZ[g0.id]));
  if (kn && tek && ["gulme", "saskin"].includes(tek.id) && !/\b(evet|hayir|olur)\b/.test(M.t) && M.L.length === 1 && !H.gul) { H.gul = 1; return { t: shSecim(K, SH_KONU_GENEL.gul), q: id, q0: id }; } H.gul = 0;
  if (tek && M.L.length === 1 && ["tamam", "bosluk", "gulme", "saskin", "neden"].includes(tek.id) && !(Q.ev && tek.id === "tamam")) return cevap(shHavuz(K, SH_SOZ[tek.id]));
  if (!kn && /^(nezaman|nezamandir|kacgun|cokvar|siklik|kacta2)$/.test(id) && !/\d|ogle|erken|gec\b|gun|hafta|ay\b|yil|saat|dakika|yakin|sabah|aksam|yarin|bugun|dun|simdi|hemen|zaman|uzun|az|cok|bilm|belli|sonra|once|kere|hep|yeni/.test(M.t) && !M.L.some((a) => a.t === "kisa")) return null;
  if (!kn && !Q.tut && Q.di && Q.ev && !M.tat && !M.evet && !M.hayir && !M.L.some((a) => a.t === "kisa") && M.t.split(" ").length > 3 && !Q.cip.some((c) => shSade(c) === M.t) && !/^(dert2?|neoldu2?|sebep|neyordu|takildi|konuneydi|genel|fikrin|sonuc|gelirmisin|planvar|tamir|nereden)$/.test(id)) return null;
  /* çekimli fiille biten ve seçeneklere benzemeyen söz, sorunun cevabı değildir: kendi başına ele alınır */
  const sw = M.t.split(" ").length, sf = SH_FIIL.test(M.t) && !/^(hadi|kendi|simdi|kedi|tatli|yedi)$/.test(M.t.split(" ").pop());
  if ((!Q.tut || (sf && sw > 2)) && !(M.tat && (Q.poz || Q.neg)) && !M.L.some((a) => a.t === "kisa") && !SH_SERBEST.test(id) && (sf || (!kn && sw > 1))) {
    const kok = (s) => s.split(" ").filter((w) => w.length > 2 && !/^(dun|bugun|yarin|simdi|sonra|once|cok|biraz|daha|degil|gibi|ben|sen|bir|bile|yine|ama|icin|var|yok|evet|hayir)$/.test(w)).map((w) => w.slice(0, w.length < 5 ? 3 : 4)), A = kok(M.t), C = (kn ? kn[4].map(([a]) => (typeof a === "function" ? a() : a)) : (Q.cip || []).concat(H.ss ? String(H.ss).split(/(?<=[.!?…])\s+/).filter((c) => /\?/.test(c)).pop() || "" : "")).filter((c) => typeof c === "string").flatMap((c) => kok(shSade(c).replace(/[?!.,]/g, ""))); if (!A.some((w) => C.some((c) => c.slice(0, 3) === w.slice(0, 3)))) return null;
  }
  const kisaMi = M.L.some((a) => a.t === "kisa" && a.id !== "yasen"), x = kisaMi && !M.v("evet") ? null : shNesne(M.m), S0 = !kn && Q.tut, y = !M.tat && !kn && /^(dert|dert2|neoldu|neoldu2|sebep|genel|fikrin)$/.test(id) ? shYansit(M.P.length ? M.P[M.P.length - 1].m : M.m) : null; if (y && SH_YANSI[y.tur] && !kisaMi) return cevap(shSecim(K, SH_YANSI[y.tur]), { y: y.y }); if (x && S0 && !M.hayir) H.t[S0] = shX(x, S0);
  const g = kn && !kn[5] ? SH_KONU_GENEL : Q; let L = (Q.poz || Q.neg) && M.tat ? (M.tat > 0 ? Q.poz || Q.ev : Q.neg || Q.ha) : null;
  if (!L) L = M.v("hayir") && g.ha ? g.ha : M.v("evet") && g.ev ? g.ev : M.hayir && g.ha ? g.ha : M.evet && g.ev && (/^(yedin|doktor|calistin|sozver|kutla|kazaniyor|degdi|keyifli|gectimi|geciniyor|iyimi|memnun|haklimi|telafi|ates|kesin)$/.test(id) || /^(biraz|cok|hep|bazen|arada|her zaman|galiba|herhalde|kesinlikle)\b/.test(M.t)) && !(S0 && x) ? g.ev : null;
  if (!L && kn && M.al.length && !Q.di) L = shAlanSoz(K, M.al[0]); if (!L && kn && !Q.di) { if (M.L.length && !kisaMi) return null; const kw = M.t.split(" ").length, yy = kw > 1 && shYansit(M.m); if (yy && ["gecmis", "gelecek"].includes(yy.tur) && !kisaMi) return null; if (kw > 3 && !M.evet && !M.hayir && !kisaMi) return null; L = x && kw < 4 ? SH_KONU_GENEL.x : SH_KONU_GENEL.di; } if (!L) L = Q.di || Q.ev || SH_KONU_GENEL.di;
  if (!x || M.hayir) { const F = L.filter((s) => !/\{[xX]\}/.test(s)); L = F.length ? F : SH_KONU_GENEL.di; } else if (S0 && L.some((s) => /\{[xX]\}/.test(s))) L = L.filter((s) => /\{[xX]\}/.test(s));
  return cevap(shSecim(K, L), { x: x ? shX(x, S0) : "" });
}
const shAlanSoz = (K, a) => (a.u && a.id !== "is" && ILGILER.includes(a.id) && !K.kim.ilgi.includes(a.id) && shOz(K.id + a.id) % 3 ? a.u : a.s);
/* "ya sen?" */
function shBenCevap(K) {
  const H = K.H, Q = SH_SORU[H.q || H.sonq]; if (!Q || !Q.ben) return null; const s = shHavuz(K, SH_SOZ[Q.ben]); if (!s) return null; const r = shAc(K, s, {}); return { t: shKirp(r.t), q: null };
}
/* tanınmayan soru: fiilini çevir, seçenekliyse birini seç, olmazsa dürüst ol */
function shSoruCevap(K, P, M) {
  const H = K.H; let t = P.m.toLocaleLowerCase("tr").replace(/[^\p{L}\d\s]/gu, " ").replace(/\s+/g, " ").trim().replace(/(\S+(?:r|yor|cek|cak|[dt][ıiuü]n))(m[ıiuü](?:s[ıiuü]n)?)$/u, "$1 $2"); const al = M.al[0], ver = (L, o) => shAc(K, shSecim(K, L), { ...o, M });
  if ((t.match(/ m[ıiuü](?= |$)/gu) || []).length > 1) t = t.replace(/( m[ıiuü]) (?:sever|ister|içer|yer|dersin|tercih eder|alır)\S*(?: \S+s[ıiuü]n)?$/u, "$1");
  t = t.replace(/ (m[ıiuü]) \S+s[ıiuü]n (?=.+ m[ıiuü]$)/u, " $1 "); const yer = t.match(/^(.*\S) m[ıiuü] (\S+yorsun|\S+[aeıiuü]rs[ıiuü]n)$/u); if (yer) t = `${yer[1]} ${yer[2].replace(/s[ıiuü]n$/, "")} mu${yer[2].slice(-3)}`; const iki = t.match(/^(?:sence |peki |sen |en çok )*(.+?) m[ıiuü](?:s[ıiuü]n)?(?: yoksa)? (.+?) m[ıiuü](?:s[ıiuü]n)?$/u); if (iki && iki[1].split(" ").length < 4 && iki[2].split(" ").length < 4) { const A = [iki[1], iki[2]].map((x) => x.replace(/^(yoksa|bir) /, "")), i = shOz(K.id + A.slice().sort().join("")) % 2, a = A.slice().sort()[i], b = A.slice().sort()[1 - i]; return ver(["{a}, hiç düşünmeden. Sen?#genel", "{a} derim. {b} da fena değil ama {a} başka", "Zor soru… {a}. Peki sen hangisi?#genel", "{a}. Bunu tartışmam bile"], { a, b, cip: [buyukBas(iki[1]), buyukBas(iki[2]), "Karar veremem"] }); }
  if (/yaşıyor|oturuyor|orada|l[ıiuü] m[ıiuü]s/u.test(t)) { const s = SEHIRLER.find((x) => t.includes(x.ad.toLocaleLowerCase("tr"))); if (s) return s.ad === (/l[ıiuü] m[ıiuü]s/u.test(t) ? K.kim.memleket : S.sehir) ? ver(["Evet, buradayım işte. Sen ne taraftasın?#nereli", "Evet, yıllardır. Sen de buralısın değil mi?#genel"], {}) : ver([`Yok, ${/l[ıiuü] m[ıiuü]s/u.test(t) ? K.kim.memleket : S.sehir}. Ama orayı çok severim`, `Keşke. Ben ${S.sehir} tarafındayım`], {}); }
  { const r = t.match(/(?:^|\s)(\S+[^\s]r) m[ıi]s[ıi]n$/u), g = r && /^(getir|al|yap|gel|ver|yardım eder|bırakır|hazırla|gönder|bak|tut|taşı|öde|söyle|anlat|konuş|bekle|uğra|götür|sor|aç|kapat|topla|çalış|dinle|kal|yaz|ara)[ıiuüae]?r$/u.test(r[1]) && !/hangi|nere|kim|sigara|içki/.test(t) && shFiil(r[1]); if (g && t.split(" ").length < 7) return ver(K.g.includes("kk") && K.H.n < 12 ? ["{F}, neden olmasın", "Güzel istedin, {f}"] : ["{F} tabii, sen iste yeter", "{F}. Başka bir şey lazım mı?#nelazim", "Olur, {f}"], { f: g.ev, F: buyukBas(g.ev) }); }
  { const r = t.match(/(?:^|\s)(kendin|sen) mi (\S+[dt][ıiuü])n$/u), g = r && shFiil(r[2] + "n"); if (g) return ver(["{F}, evet. Belli oluyor mu?", "Evet, kendim {f}. Biraz uğraştırdı ama değdi"], { f: g.ev, F: buyukBas(g.ev) }); }
  { const r = t.match(/^(\S{3,}l[ıiuü]) m[ıiuü]$/u); if (r) return ver(["{F} olsun, evet", "{F} güzel olur", "Fark etmez ama {f} daha iyi"], { f: r[1], F: buyukBas(r[1]) }); }
  let f = null; const e = t.match(/(\S+) m([ıiuü])(s[ıiuü]n(?:[ıiuü]z)?|y[ıiuü]m|y[ıiuü]z|yd[ıiuü].*|)(?: (?:peki|ya|acaba|hiç|sence|bugün|yarın))?$/u);
  if (e) {
    const w = e[1], evet = /^(beğen|unutma|sev[dt]|hatırla|geç[dt]i|var[dt]ı)/u.test(w) || shOz(K.id + w.slice(0, 5) + (al ? al.id : "")) % 100 < 64 || (al && K.kim.ilgi.includes(al.id)); f = (e[3].startsWith("s") || /[dt][ıiuü]n$/.test(w)) && shFiil(w);
    if (f) { const a = al && ILGILER.includes(al.id) ? sec(evet ? al.s : al.u || al.s) : null; const g = { f: f.ev, n: f.ha }; if (a && !H.u.includes(shIz(a))) { shIsle(K, a); return { t: `${buyukBas(evet ? f.ev : (f.gn ? "pek " : "") + f.ha)}. ${a}`, q: null }; } return ver(evet ? (f.gn ? ["{f}, hem de çok. Sen?#genel", "{f} tabii", "Evet, {f}. Niye sordun?#nereden", "{f}, neden olmasın"] : ["{f}, evet. Neden sordun?#nereden", "Evet, {f}", "{f} tabii"]) : f.gn ? ["Pek {n} açıkçası. Sen?#genel", "Yok, {n}. Denemişliğim var ama", "Dürüst olayım, {n}"] : ["Yok, {n}", "Hayır, {n} daha. Sen?#genel", "{n} maalesef. Bir gün belki"], { ...g, cip: f.gn ? [buyukBas(/^ben/.test(f.ev) ? f.ev : "ben de " + f.ev), "Ben pek " + f.ha, "Arada bir"] : null }); }
    if (e[3].startsWith("s") && w.length > 2) { const n = shBen(w); return ver(evet ? ["{n} aslında. Belli mi oluyor?", "Evet, {n}. Sen?#genel", "Biraz {w}, evet"] : ["Yok, {w} değilim. Niye öyle düşündün?#nereden", "Değilim ya, öyle görünüyorum sadece"], { n, w }); }
    if (/^(var|yok)$/.test(w)) return ver(evet ? ["Var, evet. Sende?#genel", "Var tabii. Lazım mı?"] : ["Yok maalesef", "Yok, bir ara edineceğim"], {});
    if (/^yd/.test(e[3])) return ver(["Aynen öyleydim, bir eksiğim yoktu", "Ben daha beterdim, inan", "Biraz öyleydim, evet. Zamanla geçti"], {});
    if (e[3].startsWith("y")) return ver(["Bence evet, içine sinen neyse o", "Yap derim. Pişman olursan ben buradayım", "Biraz bekle derim, acelesi yok"], {});
    if (/[ae]y[ıi]m$/.test(w)) { const k = shIstek(w); return k ? ver(["Bence {k}. İçin rahat eder", "{K} tabii, neden olmasın", "{K} derim. Pişman olursan suçu bana atarsın", "Bir gece düşün, sabah hâlâ istiyorsan {k}"], { k, K: buyukBas(k) }) : ver(SH_BILMEM.teklif, {}); } if (/[ae]l[ıi]m$/.test(w)) return ver(SH_BILMEM.hadi, { w }); if (/^(uygun|iyi|olur|uyar|güzel)$/.test(w) && H.dv && !H.dv.ok && H.dv.y === S.yas) return ver(["Bu ara gerçekten zor, haftaya tekrar konuşalım", "Keşke. O gün de doluyum"], {}); if (/^(uygun|iyi|olur|güzel)$/.test(w) && /\bsaat|\d/.test(t)) return ver(["Uygun, tam saatinde orada olurum", "Olur, yarım saat pay bırak ama bana"], {}); if (/^(olur|uyar)$/.test(w)) return ver(["Olur, bana uyar", "Uygun. Bir gün önceden hatırlat yeter", "Olur tabii, anlaştık"], {}); if (!/^(değil|öyle)$/.test(w) && w.length > 2) return ver(evet ? ["Bence {w}, evet", "{w} tabii. Sence?#genel"] : ["Pek {w} değil bence", "Hmm, {w} mı emin değilim. Sen ne dersin?#genel"], { w }); return ver(["Aynen öyle", "Öyle valla", "Tam da dediğin gibi"], {});
  }
  if (al) { const a = shSecim(K, shAlanSoz(K, al)); if (!H.u.includes(shIz(a))) return ver([a], {}); }
  const tk = P.t.replace(/\?/g, "").trim(), son = tk.split(" ").pop(), gec = /(d[iu]n|t[iu]n|d[iu]n[iu]z|yordun|m[iu]st[iu]n)$/.test(son), kisi2 = gec || /(yorsun|cek?sin|caks[iu]n|rs[iu]n)$/.test(son), B = SH_BILMEM, ck = K.konu === "kucuk" || K.konu === "genc";
  const L = /(c[ae][gk][iu]z)$/.test(son) && !/ne zaman|kacta/.test(tk) ? B.biz : /\b(neden|niye|nicin)\b/.test(tk) ? (/m[ae]d[iu]n$|m[iu]yorsun$/.test(son) ? B.nedenyok : kisi2 ? B.nedenben : B.neden) : /ne zaman|\bkacta|hangi gun/.test(tk) ? (gec ? B.nezamangecmis : B.nezaman) : /nere(de|ye|den|si)|\bnerde/.test(tk) ? (gec ? B.neredegecmis : B.nerede) : /\bkim(in)?le\b/.test(tk) ? (ck ? B.kiminlecocuk : K.g.includes("ask") ? B.kiminleask : B.kiminle) : /\bkim(i|in|den|e)?\b/.test(tk) ? B.kim : /\bkac\b|ne kadar/.test(tk) ? B.kac : /\bnasil\b/.test(tk) ? (kisi2 ? B.nasil : B.nasilad) : /(c[ae][gk][iu]z|s[ae]k|[ae]l[iu]m)$/.test(son) ? B.biz : gec ? B.negecmis : /ister/.test(son) ? B.neister : B.ne;
  return ver(L, {});
}
/* tanınmayan söz: konusu belliyse ondan söz et, değilse cümleyi ona çevirip ilgilen */
/* tanınmayan sözün türü */
function shTur(t) {
  t = t.replace(/( (belki|galiba|ya|artik|bence|valla|lan|be|iste|insallah|hadi|mutlaka|kesin))+$/, "").replace(/^(hadi|tamam|peki|belki|bir gun|evet) /, ""); if (/[a-z]{2}[ae]y[iu]m$/.test(t) && !/(rada|evde|yolda|iste|okulda|hastanede|odada|yatakta|nda|nde|sokakta|carsida|markette)yim$/.test(t)) return "teklif"; if (/ olsun$/.test(t)) return "plan";
  if (/(men|man) (lazim|gerek)|(meli|mali)sin$/.test(t)) return "gerek"; if (/(m[iu]st[iu]n|m[iu]st[iu]k|rd[iu]n|rd[iu]k|yordu[nk])$/.test(t)) return "ani";
  if (/[ae]bilirim$/.test(t)) return "belki"; if (/(inca|ince|unca|irken|arken|erken|orken|diye|icin)$/.test(t) && t.split(" ").length < 5 && !/(^| )erken$/.test(t)) return "yarim"; if (/(yorsun|[a-z]{2}[aeiu]rs[iu]n|birisin|insansin|gibisin|degilsin)$/.test(t)) return "sana"; const n = t.split(" ").length; if (n > 1 && /([a-z][aeiu]r[iu]z|[a-z][ae]l[iu]m)$/.test(t)) return "plan"; if (n > 1 && /[a-z]{2,}[aeiu]r[iu]m$/.test(t) && !/(kadar|zar|karar|numar|bayr)[iu]m$/.test(t)) return "yaparim"; if (n > 1 && /m[ae]d[iu]m$/.test(t)) return "yapmadim"; if (n > 1 && /(yor|yorlar)$/.test(t)) return "o_simdi"; if (n > 1 && /[ae]c[ae]k(lar|ler)?$/.test(t)) return "o_gelecek"; if (n > 1 && /[a-z]{2}([dt][iu]|m[iu]s)(lar|ler)?$/.test(t) && !/ (simdi|hadi|kendi|kedi|yedi)$/.test(t)) return "o_gecmis"; if (n > 1 && /(im|um|si|imiz|umuz|leri|lari) var$/.test(t)) return "varim"; return "";
}
function shSozCevap(K, M) {
  const H = K.H, al = M.al[0], ver = (L, o) => shAc(K, shSecim(K, L), { ...o, M }), y = shYansit(M.P.length ? M.P[M.P.length - 1].m : M.m) || shYansit(M.m);
  const em = shEmir(M.P.length ? M.P[M.P.length - 1].m : M.m); if (em) return ver(em.n ? SH_EMIR.yok : (SH_EMIR[K.g[K.g.length - 1]] || []).concat(K.g.includes("cocuk") ? [] : SH_EMIR["*"]), { f: em.f || "", n: em.n || "" });
  { const w = M.m.toLocaleLowerCase("tr").replace(/[^\p{L}\s]/gu, " ").replace(/ (o zaman|artık|bir gün|belki|ya)\s*$/u, "").trim().split(/\s+/).pop(), z = w.match(/^(.+(?:[aeıiuü]r|ecek|acak))s[ıiuü]n$/u), f = z && shFiil(z[1]); if (f) return ver(SH_SOZVER, { f: f.ev }); }
  if (/^(neredeyse |tam |yaklasik )?(\d+|bir|iki|uc|dort|bes|alti|on|yirmi|yarim) ?(bucuk )?(yil|ay|hafta|gun|sene|saat)(dir|dan beri)?( (oldu|olmustu|olacak|once|var|gecti|surdu|kaldi|sonra))?( bile)?$/.test(M.t)) return ver(["Az zaman değil bu. İnsan alışıyor", "O kadar oldu mu? Zaman nasıl geçiyor", "Vay. Dile kolay"], {});
  if (shAgir(K) && !shEmir(M.m) && shTur(M.t) !== "plan" && M.tat <= 0) return ver(SH_AGIRTEPKI, {});
  { const u = shTur(M.P.length ? M.P[M.P.length - 1].t : M.t); if (u && !(al && (u === "yaparim" || (/^(o_|varim)/.test(u) && M.t.split(" ").length < 3)))) return shAc(K, shHavuz(K, SH_TUR[u]), { M }); }
  if (al && (M.t.split(" ").length < 4 || /sev(er|iy|mi|me)|bayil|nefret|hobi|merakl|favori|hastasiy/.test(M.t)) && !(y && y.tur === "gecmis" && sans(0.45))) { const L = shAlanSoz(K, al).filter((s) => !H.u.includes(shIz(s))); if (L.length) { const s = sec(L); shIsle(K, s); const sor = !H.u.includes(shIz(al.q)) && sans(0.6); if (sor) shIsle(K, al.q); return { t: shKoy(K, s) + (sor ? "|" + al.q : ""), q: sor ? "genel" : null, cip: sor ? SH_ALAN_CIP[al.id].map((c) => c[0]) : null, alan: sor ? al.id : null }; } }
  if (M.tat && (!y || sans(0.35))) return ver(SH_YANSI[M.tat > 0 ? "iyi" : "kotu"], {}); if (/\bbence\b|kanimca|bana gore/.test(M.t)) return ver(SH_YANSI.gorus, {}); if (y && SH_YANSI[y.tur]) { const L = SH_YANSI[y.tur]; return ver(L, { y: y.y }); }
  if (M.tat) return ver(SH_YANSI[M.tat > 0 ? "iyi" : "kotu"], {}); { const a = String(M.m).trim().replace(/[.!?…]+$/, ""), k = a.split(/\s+/).length; return ver(k <= 5 && a.length > 2 && a.length < 42 ? SH_YANSI.duz : SH_YANSI.duz.filter((s) => !s.includes("{a}")), { a: kucukBas(a) }); }
}
/* üslup: 1 içten, 2 esprili, 3 açık sözlü */
const shTarz = (M) => (M.v("gulme") || /haha|:\)|saka|sjsj|xd\b/.test(M.t) ? 2 : ["begeniyorum", "iltifat", "davet", "seviyorum", "s_begendin", "ozledim"].some(M.v) || /kalpgonderdi/.test(M.t) ? 3 : M.t.length > 14 ? 1 : 0);
const SH_ETKI = { hakaret: -12, sogudu: -10, cinsel: -5, sacma: 0, tesekkur: 2, ozur: 3, iltifat: 3, gurur: 4, seviyorum: 4, ozledim: 4, begeniyorum: 3, dogumgunu: 3, bayram: 3, gece: 2, gunaydin: 2, veda: 1, selam: 1, s_para: -2, darildi: 1, s_foto: 0, bot: 0, tamam: 0, evet: 0, hayir: 0, bilmem: 0, bosluk: 0, gulme: 1, s_kiskanc: 0 };
/* ================= Ana giriş ================= */
function shCevap(K, m) {
  const H = K.H, M = shOku(m), R = [], v = M.v, ekle = (x) => { if (x && x.t) R.push(x); return x; }; let id = "", haber = null, e = null, tarz = 0, bul = 0, oldu = 0; H.n++; H.n1 = (H.n1 || 0) + 1; K.hs = 0;
  const son = H.ben.indexOf(M.t), tekrar = M.t.length > 3 && H.ben.slice(-6).includes(M.t) && !M.L.some((a) => a.t === "kisa" || ["selam", "sacma", "tesekkur", "ozur"].includes(a.id)); void son; H.ben.push(M.t); if (H.ben.length > 10) H.ben.shift();
  if (v("kriz")) return shBitirCevap(K, M, { id: "kriz", R: [{ t: SH_SOZ.kriz["*"][0].split("|").join("|"), q: null }], e: 0 });
  if (tekrar) { const s = shSecim(K, K.yuz ? SH_TEKRAR_YUZ : SH_TEKRAR[M.soru ? "soru" : "ayni"]); shIsle(K, s); return shBitirCevap(K, M, { id: "tekrar", R: [{ t: s, q: H.q }], e: -1, sabit: 1 }); }
  const once = ["cinsel", "hakaret", "sogudu", "bot", "sacma"].find(v); if (once) { ekle(shAc(K, shHavuz(K, SH_SOZ[once]), { M })); H.q = null; return shBitirCevap(K, M, { id: once, R, sabit: 1 }); }
  if (M.L.some((a) => a.id === "anlamadim") && M.P.length < 2 && H.ss && !/m[iu]yor|istedin/.test(M.t)) { const s = H.ss, q = H.q; H.ss = null; ekle({ t: `${sec(["Diyorum ki", "Şunu diyordum", "Tekrar edeyim"])}: ${s}`, q }); return shBitirCevap(K, M, { id: "anlamadim", R, sabit: 1 }); }
  { const h = shHesap(K.ham || m); if (h) { ekle({ t: h, q: null }); H.q = null; return shBitirCevap(K, M, { id: "hesap", R, sabit: 1 }); } }
  const sorular = M.L.filter((a) => a.t === "soru"), acik = H.q; let cevaplandi = false;
  /* 1. açık soruya cevap */
  if (acik) {
    const guclu = M.P.length < 2 && M.L.some((a) => a.id === "darildi" || (a.tek && a.t !== "kisa" && !/^z_(harf|rica|kalp|oderim|takma|karisik|anlastik|sus|isimvar)$|^h_ates$/.test(a.id))) || M.L.some((a) => ["veda", "gece", "seviyorum", "ozledim", "begeniyorum", "iltifat", "gurur", "ozur", "tesekkur", "darildi", "dogumgunu", "bayram", "gunaydin", "z_hitap", "z_soz", "z_giy", "z_yapbana", "z_uzuldum", "z_inan", "z_umursa", "z_beklettin"].includes(a.id) && !(a.id === "tesekkur" && v("h_iyi"))) && (v("iltifat") || !/^(uyumadin|neyap|kiskanc|barisik)$/.test(acik)) && M.P.length < 2, bagimsiz = guclu || v("veda") || v("gece") || sorular.length && !M.P.some((p) => !p.soru && p.t.length > 1) && !(acik === "planvar" || acik === "genel" && false), kn = acik.startsWith("konu:") && shKonu(acik.slice(5)), tam = kn && kn[4].some(([a]) => shSade(typeof a === "function" ? a() : a) === M.t) || !kn && SH_SORU[acik] && (SH_SORU[acik].cip || []).some((c) => typeof c === "string" && !c.includes("?") && shSade(c) === M.t);
    if (acik === "planvar" && v("davet")) { /* aşağıda karşılanır */ } else if (tam || (!bagimsiz && !(M.P.length === 1 && M.soru && !v("yasen")) && !["veda", "gece", "tesekkur", "ozur", "anlamadim"].some((x) => M.L.length === 1 && v(x)) && !(v("yasen") && M.P.length === 1 && M.t.split(" ").length < 3))) {
      const r = !tam && !M.L.length && M.P.length === 1 && (/^(sana|ani|gerek|plan)$/.test(shTur(M.t)) || M.t.includes(" ") && shEmir(M.m)) && !/^(nelazim|butce|degissin|negotur|yerler|kacta2)$/.test(acik) ? null : shSoruyaCevap(K, tam ? M : { ...M }); if (r) { cevaplandi = true; H.sonq = acik; if (r.haber) haber = r.haber; if (r.e != null) e = r.e; tarz = r.tarz || 0; if (r.davet) { bul = r.bul; oldu = r.oldu; } ekle(r); id = r.haber || "cevap"; if (tam) return shBitirCevap(K, M, { id, R, e, tarz, haber, bul, oldu }); }
    }
    if (!cevaplandi) H.sonq = acik;
  }
  /* 2. ya sen? */
  if (v("yasen") && R.length < 2 && !sorular.some((a) => a.id !== "s_nasil")) { const b = shBenCevap(K); if (b) { if (R.length) R[0].t = shKirp(R[0].t), R[0].q = null; ekle(b); id = id || "yasen"; } else if (!R.length) { ekle(shAc(K, shHavuz(K, SH_SOZ.yasen), { M })); id = "yasen"; } }
  { const ad = v("h_hayvanim") && M.m.match(/ad[ıi]\s+(\p{L}{2,})/iu); if (ad && !R.length) { H.t.hayvanad = buyukBas(ad[1]); ekle(shAc(K, shSecim(K, SH_SORU.hayvanad.di), { x: buyukBas(ad[1]) })); H.sonq = "hayvan"; return shBitirCevap(K, M, { id: "h_hayvanim", R }); } }
  /* 3. sorduğu, söylediği */
  let L = M.L.filter((a) => a.id !== "yasen" && !(cevaplandi && (a.t === "kisa" || a.t === "haber" || (a.t === "sosyal" && !["tesekkur", "ozur", "seviyorum", "ozledim", "begeniyorum", "iltifat", "gurur"].includes(a.id))))); const hafif = (a) => ["selam", "gunaydin", "bosluk"].includes(a.id); if (L.some((a) => !hafif(a)) || R.length) { const s = L.find(hafif); L = L.filter((a) => !hafif(a)); if (s && !R.length) H.sel = s.id; } if (L.some((a) => a.t !== "kisa")) L = L.filter((a) => a.t !== "kisa");
  if (L.some((a) => a.t === "soru") || R.length) L = L.filter((a) => a.id !== "tesekkur" && a.id !== "h_iyi" || L.length === 1 && !R.length); L = L.sort((a, b) => (a.t === "soru") - (b.t === "soru")).slice(0, R.length ? 1 : 2);
  for (const a of L) {
    let r = null; if (a.id === "davet") { r = shDavet(K, M); bul = r.bul; oldu = r.oldu || 0; } else if (a.id === "begeniyorum" && K.p && K.p.gonul && K.p.gonul.his && !K.genc) r = shAc(K, shSecim(K, SH_GONUL[K.p.gonul.kim >= 55 ? "ok" : K.p.gonul.kim >= 30 ? "orta" : "yok"]), {}); else if (a.id === "begeniyorum" && K.konu === "ark" && K.genc) r = shAc(K, "Şaka mı bu? Ne diyeceğimi bilemedim", {});
    else r = shAc(K, shHavuz(K, SH_SOZ[a.id]), { M }); if (!r) continue; if (a.id === "h_iyi" && acik !== "nasil") r.q = r.q || null; if (R.length) { R[R.length - 1].t = shKirp(R[R.length - 1].t); R[R.length - 1].q = null; } ekle(r); if (!id || id === "cevap" || a.t === "soru") id = a.id; if (a.t === "haber" && a.id.startsWith("h_")) haber = a.id;
  }
  /* 4. tanınmayan soru ya da söz */
  if (M.soru && !sorular.length && !v("yasen") && !(R.length && M.P.length < 2 && M.L.some((a) => a.t === "sosyal" && !["selam", "gunaydin", "bosluk"].includes(a.id))) && !["anlamadim", "neden", "saskin", "davet"].some(v)) { const r = shSoruCevap(K, M.soru, M); if (r) { if (R.length) { R[0].t = shKirp(R[0].t); R[0].q = null; } ekle(r); id = "soru"; } }
  if (!R.length) { ekle(shSozCevap(K, M)); id = "soz"; }
  return shBitirCevap(K, M, { id, R, e, tarz, haber, bul, oldu });
}
/* balonları topla, soru sayısını bire indir, konuşma tıkanıyorsa konu aç, geçmişi hatırla */
/* az önce kötü bir haber verdiyse araya alakasız konu girmez */
const shAgir = (K) => K.H.agn != null && K.H.n - K.H.agn >= 0 && K.H.n - K.H.agn < 9;
function shBitirCevap(K, M, o) {
  const H = K.H, R = o.R.slice(0, 2); R.forEach((r, i) => { if (i < R.length - 1 && r.q) { r.t = shKirp(r.t); r.q = null; } }); let q = R.length ? R[R.length - 1].q : null, B = R.flatMap((r) => r.t.split("|")).filter(Boolean);
  if (H.sel && B.length) { const s = H.sel; delete H.sel; if (!/^(selam|merhaba|günaydın|hoş|oo)/i.test(B[0])) B[0] = (s === "gunaydin" ? "Günaydın! " : sec(["Selam! ", "Merhaba! ", "Selam, "])).replace(/, $/, ", ") + (B[0]); B[0] = B[0].replace(/^(Selam, )(\p{Lu})(?=\p{Ll}*yim|\p{Ll})/u, (_, a, b) => a + b.toLocaleLowerCase("tr")); } delete H.sel;
  const biter = ["veda", "gece", "hakaret", "sogudu", "cinsel", "kriz", "tekrar"].includes(o.id), soru = q || /\?$/.test(B[B.length - 1] || "");
  if (!biter && H.yeni && ["selam", "gunaydin", "s_nasil", "ozledim", "s_neyap", "s_bugun", "yasen", "s_ozledin"].includes(o.id)) { const h = shHatirla(K); if (h) { if (q) { B[B.length - 1] = shKirp(B[B.length - 1]); } B.push(h); q = "sonuc"; H.yeni = 0; } }
  if (K.ek && !biter) { q = null; B[B.length - 1] = shKirp(B[B.length - 1]) || B[B.length - 1]; B.push(K.ek); }
  const agir = K.konusuz || o.davet || ["davet", "s_para", "ozur", "s_danis", "darildi", "anlamadim", "seviyorum", "ozledim", "s_seviyor", "s_ozledin", "tesekkur", "hesap"].includes(o.id) || /^z_(?!harf)/.test(o.id) || (o.haber && o.haber !== "h_iyi"), duzcevap = ["evet", "hayir", "tamam", "bilmem", "onay", "gulme", "saskin", "bosluk", "z_harf", "cevap"].includes(o.id); if (!biter && !o.sabit && !q && !soru && agir) H.sz++; else if (!biter && !o.sabit && !q && !soru && shAgir(K)) H.sz = 0; else if (!biter && !o.sabit && !q && !soru) { H.sz++; const bos = duzcevap && M.t.split(" ").length < 4; if (H.sz >= (bos ? 1 : K.tip === "kk" ? 3 : 4) && sans(bos ? 0.6 : 0.5) || H.sz >= (bos ? 3 : 6)) { const k = shKonuAc(K); if (k) { const by = ["Bu arada", "Aklıma gelmişken", ...(/^[^.!…]*\?$/.test(k.t) ? ["Merak ettim", "Sana bir şey soracağım"] : ["Bak ne diyeceğim"])].filter((x) => x !== H.bag); B.push((!k.x || typeof k.x[3] === "string") && !/^(Sana bir şey|Bu arada|Bak|Dinle|Biliyor)/.test(k.t) && sans(duzcevap ? 0.35 : 0.75) ? `${(H.bag = sec(by))}, ${kucukBas(k.t)}` : k.t); q = k.q; if (k.cip && R.length) R[R.length - 1].cip = k.cip, R[R.length - 1].alan = k.alan; } H.sz = 0; } } else H.sz = 0;
  if (!o.sabit || o.id !== "tekrar") { if (q !== H.q || !o.sabit) H.q = q; } { const s = q === "genel" && R.length ? R[R.length - 1] : {}; H.cip = s.cip || null; H.alan = s.alan || null; } if (q) H.sr[q] = H.n; if (o.haber && o.haber !== "h_iyi") { H.hb = { id: o.haber, y: S.yas }; const a = SH_ANLA.find((x) => x.id === o.haber); if (a && a.d < 0) H.agn = H.n; }
  if (!K.yuz) B = B.map((x) => x.replace(/(?<!\.)\.$/, ""));
  if (o.id !== "anlamadim") { const s = B.filter((x) => !/^(Diyorum ki|Şunu diyordum)/.test(x)).join(" "); H.ss = s.length < 110 ? s : B[B.length - 1]; }
  const E = SH_ETKI[o.id], e = o.e != null ? o.e : o.oldu ? (o.oldu > 0 ? rnd(5, 9) : -1) : E != null ? E : /^s_|^h_/.test(o.id) ? 2 : 1;
  return { b: B.slice(0, 4), id: o.id, e, tarz: o.tarz || shTarz(M), bul: o.bul, oldu: o.oldu, M };
}
/* geçen yıldan kalan */
function shHatirla(K) {
  const H = K.H, ver = (k, x) => { const L = SH_HATIRLA[k]; if (!L || H.ht.includes(k + (x || ""))) return null; H.ht.push(k + (x || "")); if (H.ht.length > 30) H.ht.shift(); return shKoy(K, sec(L), { x: x || "" }); };
  if (H.hb && H.hb.y < S.yas) { const h = H.hb; H.hb = null; const r = ver(h.id); if (r) return r; } for (const k of Object.keys(H.t).sort(() => Math.random() - 0.5)) if (SH_HATIRLA[k]) { const r = ver(k, H.t[k]); if (r) return r; } return null;
}
/* karşıdaki ilk yazsın */
function shBasla(K) { const k = shKonuAc(K); if (k) { K.H.q = k.q; K.H.cip = k.cip || null; K.H.alan = k.alan || null; K.H.sr[k.q] = K.H.n; } return k; }
/* önerilen cevaplar ya da söze başlama cümleleri */
function shCipler(K) {
  const H = K.H; if (H.q) { const kn = H.q.startsWith("konu:") ? shKonu(H.q.slice(5)) : null; if (kn) return kn[4].map(([a]) => (typeof a === "function" ? a() : a)); if (H.q === "genel" && H.cip) return H.cip; if (SH_SORU[H.q]) return SH_SORU[H.q].cip.slice(0, 4); }
  const L = SH_ACILIS[K.konu] || SH_ACILIS.ark, Y = L.filter((a) => !H.ac.includes(a) && (K.konu !== "ask" || !K.genc || !/sinema|yoruldum/.test(a) || true)), D = (Y.length > 2 ? Y : Y.concat(L.filter((a) => H.ac.includes(a) && H.ac.indexOf(a) < H.ac.length - 6))).slice(), n = (H.n1 || 0) + shOz(K.id) % 7, C = []; if (K.c && K.c.yak >= 20 && !H.ac.includes("Buluşalım mı?")) C.push("Buluşalım mı?");
  while (C.length < 4 && D.length) C.push(D.splice(n % D.length, 1)[0]); return C;
}
const shCipIsle = (K, a) => { if (!K.H.ac.includes(a)) K.H.ac.push(a); };
const shKapanis = (K) => { const s = shHavuz(K, K.yuz ? SH_BITIR_YUZ : SH_BITIR); shIsle(K, s); K.H.q = null; return shKoy(K, s); };
