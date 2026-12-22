"use strict";
/* Askerlik hayatı: acemi birliği, usta birliği, koğuş arkadaşları, nöbet, çarşı izni, komutan ve tezkere.
   Ayrıca astsubaylık ve subaylık mesleği.
   Durum S.asker = { safak, top, tur, yer, rol, disiplin, moral, guc, kom, kogus[], olay, not, ceza, carsi, kul } */

const ASK_TUR = 9;
const ASK_KOMUTAN = [["sert ama adil", 0], ["babacan", 6], ["titiz", -4], ["şakacı", 4], ["az konuşan", -2]];
const ASK_HUY = [["Espri ustası", 4], ["Uykucu", 0], ["Tamirci", 2], ["Bağlama çalar", 5], ["Sohbeti bol", 2], ["Düzen hastası", 0], ["Nişanlısını özler", 1], ["Gizli aşçı", 4]];
const ASK_RUTBE = (A) => (A.rol === "yedek" ? "Asteğmen" : A.tur >= 6 && A.disiplin >= 72 ? "Çavuş" : A.tur >= 4 && A.disiplin >= 58 ? "Onbaşı" : "Er");
const askDonem = (A) => (A.tur < 2 ? "Acemi birliği" : A.tur < 7 ? "Usta birliği" : "Terhise az kaldı");

/* üç numara saç, sakalsız yüz */
const askYuz = () => ({ ...gorunusUret("E"), tip: 3, sakal: false });
function askereBasla(rol) {
  const huy = ASK_HUY.slice().sort(() => Math.random() - 0.5), m = SEHIRLER.filter((c) => c.ad !== S.sehir), [kt, ka] = sec(ASK_KOMUTAN), top = rol === "yedek" ? 360 : 180;
  S.asker = { safak: top, top, tur: 0, yer: sec(ASKER_SEHIR), rol, disiplin: kis(42 + Math.round((S.st.saglik - 50) / 6) + rnd(-4, 6)), moral: 60, guc: Math.round(S.st.saglik), ceza: 0, not: "Sırt çantanı koğuşun en arka ranzasına bıraktın. Saçların üç numara.",
    kom: { ad: `${adSec("E")} ${sec(SOYADLAR)}`, rutbe: rol === "yedek" ? "Yüzbaşı" : sec(["Üsteğmen", "Başçavuş", "Yüzbaşı"]), huy: kt, il: 45 + ka, gor: askYuz(), yas: rnd(30, 44) },
    kogus: huy.slice(0, 5).map(([h, e]) => ({ ad: adSec("E"), soyad: sec(SOYADLAR), huy: h, e, il: rnd(25, 45), gor: askYuz(), yas: rnd(20, 26), mem: sec(m).ad, dev: sans(0.3) })) };
  kayit(`${ek(S.asker.yer, "e")} askere gittin${rol === "yedek" ? ". Asteğmen olarak bir takımdan sen sorumlusun" : ""}. Otogarda davul zurna çaldı, omuzlarda uğurlandın.`, "sistem");
  if (S.is) S.is.perf = kis(S.is.perf - 10);
}
const askKi = (A, f) => { const L = A.kogus.slice().sort((a, b) => b.il - a.il); return f === "en" ? L[0] : f === "son" ? L[L.length - 1] : sec(A.kogus); };
const askEtki = (A, o) => { for (const k of ["disiplin", "moral", "guc"]) if (o[k]) A[k] = kis(A[k] + o[k]); if (o.kom) A.kom.il = kis(A.kom.il + o.kom); if (o.kog) A.kogus.forEach((p) => { p.il = kis(p.il + o.kog); }); };

/* 20 günde bir yapılan seçim. Dönen metin günlüğe değil, birlik sayfasına yazılır. */
const ASK_EYLEM = [
  { id: "egitim", ad: "Eğitimde kendini ver", d: "Disiplin ve güç artar", ik: "spor", f: (A) => { askEtki(A, { disiplin: 9, guc: 4, moral: -4, kom: 3 }); return sec(["Sabah koşusunda birinci geldin. Komutan adını sordu.", "Atış poligonunda on atışın dokuzu hedefteydi.", "Yanaşık düzende hiç adım şaşırmadın."]); } },
  { id: "kogus", ad: "Koğuşla vakit geçir", d: "Arkadaşlık ve moral artar", ik: "sohbet", f: (A) => { const p = askKi(A); p.il = kis(p.il + 16); askEtki(A, { moral: 7, kog: 5, disiplin: -2 }); return sec([`${p.mem} doğumlu ${p.ad} ile sabaha kadar memleketlerinizi anlattınız.`, `${ek(p.ad, "in")} annesinin gönderdiği kurabiyeler yarım dakikada bitti.`, `Kantinde okey masası kuruldu. ${p.ad} ile üst üste kazandınız.`]); } },
  { id: "gonullu", ad: "Angaryaya gönüllü ol", d: "Komutan görür", ik: "tencere", f: (A) => { askEtki(A, { kom: 12, disiplin: 4, moral: -5 }); return sec(["Üç çuval patates soydun. Komutan yemeği övdü.", "Garajı baştan boyadın. Komutan \"Eline sağlık\" dedi.", "Sabah beşte bütün garnizonun karını kürediniz. Komutan sana çay gönderdi."]); } },
  { id: "ev", ad: "Evi ara", d: "Moral ve aile yakınlığı", ik: "telefon", f: (A) => { const y = ["es", "sevgili", "anne", "baba", "kardes"].flatMap(canli)[0]; askEtki(A, { moral: 9 }); if (!y) return "Ankesörlü telefonun başında durdun ama arayacak kimsen yoktu. Koğuşa dönüp ranzana uzandın."; yakin(y, 6); return `${y.ad} sesini duyunca ağladı. "Üşüyor musun, yemekler nasıl?" diye sordu.`; } },
  { id: "carsi", ad: "Çarşı iznine çık", d: "Moral çok artar", ik: "yuru", k: (A) => (A.tur < 2 ? "Acemi birliğinde çarşı izni yok" : A.ceza ? "Cezan var, izin yok" : A.disiplin < 45 ? "Disiplinin 45 olmadan izin çıkmaz" : null), f: (A) => { const p = askKi(A, "en"); para(-fx(1500)); p.il = kis(p.il + 10); askEtki(A, { moral: 17 }); if (sans(0.12)) { askEtki(A, { disiplin: -10, kom: -8 }); A.ceza = 1; return `${p.ad} ile çarşıda saati unuttunuz. Nizamiyeden yarım saat geç girdiniz ve ceza yediniz.`; } return `${p.ad} ile çarşıda iskender yediniz, fotoğraf çektirip eve gönderdiniz.`; } },
  { id: "kaytar", ad: "Kaytar", d: "Yakalanabilirsin", ik: "yildiz", f: (A) => { if (sans(0.4)) { askEtki(A, { disiplin: -14, kom: -10, moral: -4 }); A.ceza = 1; return "Depoda uyurken yakalandın. Bir hafta fazladan nöbet yazıldı."; } askEtki(A, { moral: 11, disiplin: -4 }); return "Kazan dairesinde üç saat uyudun. Kimse fark etmedi."; } },
];
/* birlik olayları: k koşul, s seçenekler */
const ASK_OLAY = [
  { id: "nobet", b: "02.00 nöbeti", m: () => "Kar dizine geliyor. Nöbet kulübesinde tek başınasın ve gözlerin kapanıyor.", s: [["Dimdik ayakta kal", (A) => { askEtki(A, { disiplin: 8, moral: -3, kom: 5 }); return "Nöbetçi subay kontrole geldi. Seni uyanık bulunca omzuna vurdu."; }], ["Beş dakika gözünü kapat", (A) => { if (sans(0.45)) { askEtki(A, { disiplin: -15, kom: -12 }); A.ceza = 1; return "Fenerin ışığıyla uyandın. Karşında nöbetçi subay vardı."; } askEtki(A, { moral: 4 }); return "On dakika uyumuşsun. Şans senden yanaydı."; }]] },
  { id: "ses", b: "Çalıların arasında bir ses", m: () => "Nöbetteyken karanlıkta bir şey kıpırdadı.", s: [["Parola sor", (A) => { askEtki(A, { disiplin: 6 }); return "\"Dur, parola!\" diye bağırdın. Karşından bir keçi meledi. Ertesi gün bütün koğuş sana meledi."; }], ["Telsizle haber ver", (A) => { askEtki(A, { kom: 6, disiplin: 4 }); return "Devriye geldi; sesin sahibi yolunu şaşırmış bir çobandı. Komutan dikkatini övdü."; }]] },
  { id: "kavga", b: "Koğuşta kavga", m: (A) => { A.a = askKi(A).ad; return `Yemek sırasında itişme çıktı. ${A.a} bir başkasıyla yumruk yumruğa gelmek üzere.`; }, s: [["Araya gir", (A) => { askEtki(A, { kog: 8, moral: 3 }); return sans(0.3) ? "Bir yumruk da sana geldi ama ortalık yatıştı. Akşam ikisi de sana çay ısmarladı." : "İkisini de sakinleştirdin. Olay komutana gitmeden kapandı."; }], ["Komutana bildir", (A) => { askEtki(A, { kom: 9, disiplin: 4, kog: -10 }); return "İkisi de ceza aldı. O akşam koğuşta seninle kimse konuşmadı."; }], ["Karışma", (A) => { askEtki(A, { moral: -2 }); return "Tepsini alıp köşeye çekildin."; }]] },
  { id: "tatbikat", b: "Gece tatbikatı", m: () => "Yirmi kilometrelik yürüyüş, sırtta tam teçhizat, üstelik yağmur başladı.", k: (A) => A.tur >= 2, s: [["Öne geç, tempo tut", (A) => { if (A.guc >= 55) { askEtki(A, { disiplin: 9, kom: 9, guc: 5 }); return "Takımı bitişe ilk sen getirdin. Komutan içtimada adını okudu."; } st("saglik", -4); askEtki(A, { guc: 4, moral: -6 }); return "Son beş kilometrede bileğini burktun; revirde iki gün yattın."; }], ["Geride kalanlara yardım et", (A) => { const p = askKi(A, "son"); p.il = kis(p.il + 25); askEtki(A, { kog: 8, guc: 3 }); return `${ek(p.ad, "in")} çantasını taşıdın. O günden sonra her akşam ranzanı o düzeltti.`; }]] },
  { id: "mektup", b: "Koğuştan ağlama sesi", m: (A) => { A.a = askKi(A).ad; return `Işıklar söndükten sonra ${ek(A.a, "in")} sessizce ağladığını duydun. Nişanlısı yüzüğü geri göndermiş.`; }, s: [["Yanına otur", (A) => { const p = A.kogus.find((x) => x.ad === A.a); p.il = kis(p.il + 30); askEtki(A, { moral: 2 }); return `Sabaha kadar konuştunuz. ${A.a} "Bunu unutmam kardeşim" dedi.`; }], ["Uyuyormuş gibi yap", (A) => { askEtki(A, { moral: -4 }); return "Yüzünü duvara döndün ama uyuyamadın."; }]] },
  { id: "yemek", b: "Yine kuru fasulye", m: () => "Karavanada üst üste dördüncü gün kuru fasulye var. Koğuş isyanda.", s: [["Mutfağa girip menemen yap", (A) => { if (sans(0.35)) { askEtki(A, { disiplin: -8, kom: -6, kog: 12 }); return "Yakalandın ama komutan tavadan bir lokma alınca cezayı yarıya indirdi."; } askEtki(A, { kog: 15, moral: 9 }); return "Kırk kişiye menemen yaptın. Adın artık Şef."; }], ["Afiyetle ye", (A) => { askEtki(A, { guc: 3, disiplin: 2 }); return "İki tabak yedin. Askerin yemeği seçilmez."; }]] },
  { id: "revir", b: "Ateşin çıktı", m: () => "Sabah içtimasında başın dönüyor, alnın yanıyor.", s: [["Revire git", (A) => { st("saglik", 2); askEtki(A, { moral: 5, guc: -2 }); return "Doktor üç gün istirahat yazdı. Revirin yatağı koğuştan yumuşaktı."; }], ["Belli etme", (A) => { st("saglik", -4); askEtki(A, { disiplin: 6, kom: 4 }); return "Ayakta geçirdin. Komutan yüzünü görünce seni kendisi revire götürdü."; }]] },
  { id: "deprem", b: "Yola devrilen kamyon", m: () => "Birliğin yakınında bir köy yolu heyelanla kapandı. Gönüllü isteniyor.", k: (A) => A.tur >= 2, s: [["İlk sen çık", (A) => { S.karma += 5; askEtki(A, { kom: 12, disiplin: 7, moral: 8 }); A.kahraman = 1; return "Üç gün kürek salladınız ve köye ilaç yetiştirdiniz. Bir nine hepinize yün çorap ördü."; }], ["Sırada bekle", (A) => { askEtki(A, { moral: -2 }); return "Yeterince gönüllü çıktı. Akşam dönenlerin anlattıklarını dinledin."; }]] },
  { id: "yemin", b: "Yemin töreni", tek: 1, m: () => "Acemi birliği bitiyor. Tören alanı ailelerle dolu, elin titriyor.", s: [["Gür sesle yemin et", (A) => { const y = canli("anne")[0] || canli("baba")[0]; if (y) yakin(y, 8); askEtki(A, { moral: 12, disiplin: 5 }); return y ? `${ek(y.ad, "in")} kalabalıkta mendil salladığını gördün. Törenden sonra dağıtım yerin okundu.` : "Sesin meydanda yankılandı. Törenden sonra dağıtım yerin okundu."; }]] },
  { id: "bot", b: "Botların kayıp", m: () => "İçtimaya beş dakika var ve botların yerinde yok.", s: [["Yan ranzadan ödünç al", (A) => { const p = askKi(A); p.il = kis(p.il - 8); askEtki(A, { disiplin: 2 }); return `${ek(p.ad, "in")} iki numara küçük botuyla koştun. Ayak parmakların bunu unutmadı.`; }], ["Terlikle içtimaya çık", (A) => { askEtki(A, { disiplin: -6, kog: 12, moral: 8 }); return A.kom.huy === "şakacı" ? "Komutan bir sana, bir terliklere baktı ve kahkahayı bastı." : "Komutan yirmi şınav verdirdi. Koğuş günlerce güldü."; }]] },
];
function askTur(e) {
  const A = S.asker; if (!A || A.olay) return;
  A.ceza = 0; A.not = e.f(A); A.tur++; A.safak = Math.max(0, A.top - Math.round(A.top / ASK_TUR) * A.tur); if (A.moral < 25) { askEtki(A, { disiplin: -3 }); st("mutluluk", -1); }
  A.kul = A.kul || [];
  if (A.tur >= ASK_TUR) return askTezkere();
  const uy = ASK_OLAY.filter((o) => !A.kul.includes(o.id) && !o.tek && (!o.k || o.k(A))), o = A.tur === 2 ? ASK_OLAY.find((x) => x.tek) : sans(0.8) ? sec(uy) : null;
  if (o) { A.olay = o.id; A.kul.push(o.id); A.olayM = o.m(A); }
}
function askSec(i) { const A = S.asker, o = A && ASK_OLAY.find((x) => x.id === A.olay); if (!o) return; A.olay = null; A.not = o.s[i][1](A); }
function askTezkere(hizli) {
  const A = S.asker; if (!A) return;
  S.asker = null; S.askerlik = "yapildi";
  st("saglik", Math.round(2 + (A.guc - 50) / 15)); st("mutluluk", A.moral >= 60 ? 8 : A.moral >= 35 ? 2 : -5);
  const dost = A.kogus.filter((p) => p.il >= 62).sort((a, b) => b.il - a.il).slice(0, 2);
  for (const p of dost) { const k = kisiEkle({ tip: "arkadas", cins: "E", ad: p.ad, soyad: p.soyad, yas: Math.max(20, S.yas + rnd(-2, 2)), yakinlik: kis(p.il + 5), gor: p.gor }); k.asker = A.yer; }
  if (A.rol === "yedek") para(fx(42000 * 12 * 0.6));
  const rut = ASK_RUTBE(A), takdir = A.disiplin >= 75 || A.kahraman; if (takdir) { S.bayrak.askTakdir = 1; S.karma += 2; }
  S.bayrak.askYer = A.yer;
  const m = `${ek(A.yer, "de")}ki askerliğin bitti. ${rut} olarak tezkereni aldın.${takdir ? " Komutan sana bir takdir belgesi verdi." : ""}${dost.length ? ` ${dost.map((p) => p.ad).join(" ve ")} artık asker arkadaşın.` : ""}`;
  kayit(m, "iyi");
  if (hizli) return;
  const s = [{ a: "Eve dön", ana: true, direkt: true, f: () => sayfaKapat() }];
  if (A.disiplin >= 62 && A.kom.il >= 50 && !S.sabika) s.unshift({ a: "Orduda kal", d: "Astsubay olarak göreve başla", direkt: true, f: () => { sayfaKapat(); if (S.is) isBirak(); askerIsi("astsubay"); kayit(`Komutanın referansıyla astsubay oldun. Yeni görev yerin: ${S.is.kurum}.`, "iyi"); } });
  sor({ b: "Şafak doğan güneş", m, s });
}
function askerIsi(id) { const m = meslekBul(id); S.is = { id, unvan: m.un[0], kurum: sec(m.kurum), sv: 0, maas: m.maas, perf: 58, yil: 0, yarim: false }; }

/* ---------- birlik sayfası ---------- */
function askerSayfasi() {
  const A = S.asker; if (!A) return etkinlikSayfasi();
  const b = (f) => act(() => { f(); kaydet(); ciz(); if (S.asker) sayfaYenile(); else if (yigin.length) sayfaKapat(); }), o = A.olay && ASK_OLAY.find((x) => x.id === A.olay), ol = (ad, v) => `<div><span>${ad}</span>${bar(v)}<b>${v}</b></div>`;
  const yuz = (g, y) => avatar(g, y, "E", { mutluluk: 50, bg: "#c9cfae", kiyafet: "asker" });
  const h = `<div class="as-ust"><div class="as-safak"><small>Şafak</small><b>${A.safak}</b></div><div class="as-ben"><b>${esc(ASK_RUTBE(A))} ${esc(S.soyad)}</b><small>${esc(A.yer)} · ${askDonem(A)}</small><div class="as-tak" aria-hidden="true">${Array.from({ length: ASK_TUR }, (_, i) => `<i class="${i < A.tur ? "g" : ""}"></i>`).join("")}</div></div></div>
    <div class="as-olc">${ol("Disiplin", A.disiplin)}${ol("Moral", A.moral)}${ol("Güç", A.guc)}</div>
    <p class="as-not" aria-live="polite">${esc(A.not)}</p>
    ${o ? `<div class="as-olay"><b>${esc(o.b)}</b><p>${esc(A.olayM)}</p>${o.s.map(([ad], i) => `<button data-a="${b(() => askSec(i))}">${esc(ad)}</button>`).join("")}</div>`
    : `<h3>Önündeki ${Math.round(A.top / ASK_TUR)} gün</h3><div class="as-ey">${ASK_EYLEM.map((e) => { const n = e.k ? e.k(A) : null; return `<button class="satir yr-b" data-a="${b(() => askTur(e))}"${n ? ' aria-disabled="true"' : ""}><i>${yrIk(e.ik)}</i><span class="st-m"><b>${esc(A.rol === "yedek" && e.id === "egitim" ? "Takımını eğit" : e.ad)}</b><small>${esc(n || e.d)}</small></span></button>`; }).join("")}</div>`}
    <h3>Komutanın</h3><div class="as-kom"><span>${yuz(A.kom.gor, A.kom.yas)}</span><div><b>${esc(A.kom.rutbe)} ${esc(A.kom.ad)}</b><small>${esc(A.kom.huy[0].toLocaleUpperCase("tr") + A.kom.huy.slice(1))} biri</small>${bar(A.kom.il, "yak")}</div></div>
    <h3>Koğuş</h3><div class="as-kog">${A.kogus.map((p) => `<div><span>${yuz(p.gor, p.yas)}</span><b>${esc(p.ad)}</b><small>${esc(p.mem)}</small><small>${esc(p.huy)}</small>${bar(p.il, "yak")}</div>`).join("")}</div>
    <p class="not">Yakınlığı 62'yi geçen koğuş arkadaşların tezkereden sonra da arkadaşın kalır.</p>
    <div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${act(() => sor({ b: "Kalan günleri geç", m: "Kalan günler olaysız geçsin ve tezkereni al.", s: [{ a: "Günleri geç", direkt: true, f: () => { sayfaKapat(); askGec(); askTezkere(); kaydet(); ciz(); } }, { a: "Vazgeç", direkt: true, f: () => {} }] }))}"><span class="st-m"><b>Kalan günleri geç</b><small>Seçim yapmadan tezkereni al</small></span></button></div>`;
  return { b: "Birlik", cls: "yr yr-asker", tabela: ["Birlik", `${A.yer} garnizonu`, "kalkan"], h };
}
function askGec() { const A = S.asker; if (!A) return; const n = ASK_TUR - A.tur; askEtki(A, { disiplin: n, moral: -n, kog: n * 2 }); A.tur = ASK_TUR; }
/* yıl ilerletilirse askerlik kendiliğinden biter */
ONCE_KANCA.push(() => { if (S.asker) { askGec(); askTezkere(true); } });
const _etkAsker = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkAsker();
  if (S.asker) r.h = bolum("Askerlik", satir({ a: "Birliğine dön", d: `Şafak ${S.asker.safak}, ${S.asker.yer}`, f: () => sayfaAc(askerSayfasi) })) + r.h;
  return r;
};

/* ================= Astsubay ve subay ================= */
MESLEKLER.push(
  { id: "astsubay", ad: "Astsubay", eg: 4, maas: 66000, un: ["Astsubay çavuş", "Üstçavuş", "Kıdemli başçavuş", "Astsubay kıdemli başçavuş"], kurum: ["Kara Kuvvetleri", "Deniz Kuvvetleri", "Hava Kuvvetleri", "Jandarma"], saglik: 60, sabikasiz: true, kpss: true, yasMax: 28 },
  { id: "subay", ad: "Subay", eg: 5, maas: 82000, un: ["Teğmen", "Yüzbaşı", "Binbaşı", "Albay", "Tuğgeneral"], kurum: ["Kara Kuvvetleri", "Deniz Kuvvetleri", "Hava Kuvvetleri", "Jandarma"], saglik: 65, zeka: 60, sabikasiz: true, kpss: true, yasMax: 32 },
);
STRESLI_ISLER.astsubay = 11; STRESLI_ISLER.subay = 12;
const _basvurAsker = basvur;
basvur = function (m) {
  const r = _basvurAsker(m);
  if (S.is && ["astsubay", "subay"].includes(S.is.id) && S.askerlik === "yok") { S.askerlik = "yapildi"; kayit("Muvazzaf olduğun için askerlik yükümlülüğün de tamamlanmış sayıldı."); }
  return r;
};
const _uygunAsker = uygunluk;
uygunluk = function (m) { return ["astsubay", "subay"].includes(m.id) && S.gurbet ? "Yurt dışında bu işe giremezsin" : _uygunAsker(m); };
const askM = (s) => meslek(s, "astsubay", "subay") && !s.hapis;
const askArk = () => canli("arkadas").filter((p) => p.asker);
OLAYLAR.push(
  { id: "m-as-tayin", w: 2.5, k: (s) => askM(s) && s.is.yil >= 2 && !s.gurbet, b: "Tayin emri", m: () => { S.bu.asT = sec(SEHIRLER.filter((c) => c.ad !== S.sehir)).ad; return `Yeni görev yerin belli oldu: ${S.bu.asT}. Bir ay içinde katılman gerekiyor.`; }, s: [
    { a: "Toparlan ve git", f: () => { S.sehir = S.bu.asT; perf(8); if (S.evde) S.evde = false; S._kiraNo = (S._kiraNo || 0) + 1; canli("es").forEach((p) => yakin(p, -4)); return `Kolileri yine açmadan ${ek(S.sehir, "e")} taşındın. Lojmandaki komşular ilk akşam çorba getirdi.`; } },
    { a: "Erteleme iste", f: () => { if (sans(0.5)) { perf(-3); return "Aile durumun kabul edildi, bir yıl daha buradasın."; } perf(-12); return "Dilekçen reddedildi. Komutanlık seni geçici görevle başka birliğe yazdı, yıl boyunca gidip geldin."; } },
  ] },
  { id: "m-as-sinir", w: 2, k: askM, b: "Sınır görevi", m: "Birliğin altı aylığına sınırdaki bir karakola gidiyor.", s: [
    { a: "Gönüllü ol", d: "Tazminat yüksek, risk var", f: () => { const n = fx(180000); para(n); perf(12); if (sans(0.12)) { st("saglik", -rnd(12, 25)); st("mutluluk", -6); return { m: `Gece devriyesinde araç devrildi ve yaralandın. Hastanede başucuna bir madalya bıraktılar. Tazminatın ${tl(n)}.`, t: "kotu" }; } st("mutluluk", -3); return { m: `Altı ay boyunca karakolda kaldın. Kar yolu kapattığında ekmeği siz pişirdiniz. Tazminatın ${tl(n)}.`, t: "iyi" }; } },
    { a: "Sıranı bekle", f: () => { perf(-3); return "Bu kez karargâhta kaldın. Gidenlerin ailelerini tek tek ziyaret ettin."; } },
  ] },
  { id: "m-as-er", w: 2, k: askM, b: "Koğuşta sessiz bir er", m: "Bölüğündeki bir er günlerdir yemek yemiyor ve kimseyle konuşmuyor.", s: [
    { a: "Odana çağır, çay ısmarla", f: () => { S.karma += 4; st("mutluluk", 4); perf(3); return "Babası ağır hastaymış ama söyleyememiş. İzin kâğıdını o akşam imzaladın."; } },
    { a: "Rehberlik merkezine yönlendir", f: () => { S.karma += 2; return "Psikolog ilgilendi. Bir ay sonra futbol takımının kaptanı oldu."; } },
    { a: "Asker adam dayanır", f: () => { S.karma -= 4; perf(-6); return "Er bir gece firar etti ve soruşturma sana da uzandı."; } },
  ] },
  { id: "m-as-denetim", w: 2, k: askM, b: "Ani denetleme", m: "Kolordu komutanı habersiz geldi. Nizamiyede ve garajda telaş var.", s: [
    { a: "Bölüğünün başına geç", f: () => { if (S.is.perf >= 45 || sans(0.4)) { perf(10); return { m: "Dolaplar tek hizadaydı, araçlar ilk marşta çalıştı. Komutan elini sıktı.", t: "iyi" }; } perf(-10); return { m: "Garajda çalışmayan üç araç çıktı. Rapor hoş değildi.", t: "kotu" }; } },
    { a: "Eksikleri baştan söyle", f: () => { perf(2); S.karma += 2; return "Eksikleri saklamadın. Komutan \"Dürüst subay az bulunur\" dedi ve parça gönderdi."; } },
  ] },
  { id: "m-as-toren", w: 1.5, k: askM, f: () => { st("mutluluk", 5); return sec(["30 Ağustos geçit töreninde bölüğünle meydandan geçtin. Kalabalıkta bir çocuk sana selam durdu.", "Yemin töreninde bir anne elini öpmek istedi, sen onunkini öptün.", "Deprem tatbikatında bölüğün en hızlı çadır kuran birlik seçildi."]); } },
  { id: "m-as-afet", w: 1.2, k: askM, b: "Sel bölgesi", m: "Birliğin sel basan ilçeye yardıma gönderildi. Çatılarda insanlar bekliyor.", s: [
    { a: "Botla en öne geç", f: () => { S.karma += 6; perf(8); st("mutluluk", 6); if (sans(0.2)) st("saglik", -5); return { m: "İki günde yirmi üç kişiyi çatılardan indirdiniz. En son bir kedi vardı.", t: "iyi" }; } },
    { a: "Koordinasyonu yönet", f: () => { perf(6); S.karma += 3; return "Haritanın başında kırk saat uyumadın. Hiçbir köy atlanmadı."; } },
  ] },
  { id: "as-dost", w: 1.6, k: (s) => askArk().length > 0 && !s.hapis && !s.asker, b: "Asker arkadaşın arıyor", m: () => { const p = sec(askArk()); S.bu.asD = p.id; return `${p.ad} yıllar sonra aradı: "Devrem, ${ek(S.sehir, "e")} geliyorum, bir çorba içer miyiz?"`; }, s: [
    { a: "Evde ağırla", f: () => { const p = kisi(S.bu.asD); yakin(p, 14); st("mutluluk", 6); return `${p.ad} ile ${ek(p.asker, "de")}ki koğuşu sabaha kadar andınız.`; } },
    { a: "Bu hafta çok yoğunum", f: () => { const p = kisi(S.bu.asD); yakin(p, -10); return `${p.ad} "Olsun devrem" dedi, sesi kırık çıktı.`; } },
  ] },
);
