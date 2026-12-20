/* ÖMÜR — hedefler: hedeflerde ilerleme çubukları, tamamlanınca yeni hedefler, gençlikte seçilen büyük "hayal"
   ve oyun içinden rozetler sayfası. Hayal S.hayal = { id, yas, tamam } olarak tutulur. */

const lg = (x, a, b) => kis(Math.round(((Math.log10(Math.max(1, x)) - a) / (b - a)) * 100));
const HEDEF_ILERLEME = {
  cocuk3: () => (aile("cocuk").length / 3) * 100,
  servet: () => lg(netServet() / S.fiyat, 4, Math.log10(5e6)),
  yas85: () => (S.yas / 85) * 100,
  gezgin: () => ((S.ulkeler || []).length / 5) * 100,
  fenomen: () => lg(S.takipci, 2, 5),
  portfoy: () => lg(borsaDeger() / S.fiyat, 4, Math.log10(5e6)),
  usta: () => Math.max(0, ...Object.values(S.hobi || {})) / 0.8,
  dost: () => (canli("arkadas").filter((p) => p.yakinlik >= 60).length / 5) * 100,
  yonetici: () => (S.is ? ((S.is.sv || 0) + 1) / 3 : 0) * 100,
  uni: () => (S.egitim / 5) * 100,
};
HEDEFLER.push(
  { id: "kanka20", ad: "Yirmi yıllık bir dostun olsun", k: () => canli("arkadas").some((p) => typeof tanisYil === "function" && tanisYil(p) >= 20 && p.yakinlik >= 60) },
  { id: "barinak", ad: "Barınaktan bir hayvana yuva ol", k: () => S.bayrak.barinak >= 1 },
  { id: "deprem", ad: "Evini depreme hazırla", k: () => S.ulke && S.ulke.dask && S.ulke.canta },
  { id: "kitapyaz", ad: "Bir kitap yaz ya da yayımla", k: () => !!S.bayrak.roman || !!S.bayrak.anilar || (S.sm && S.sm.kitap > 0) },
  { id: "gonullu", ad: "Bir afet bölgesinde gönüllü ol", k: () => !!S.bayrak.gonullu },
  { id: "torun", ad: "Torun sev", k: () => torunSayisi() > 0 },
);
HEDEF_ILERLEME.kanka20 = () => Math.max(0, ...canli("arkadas").map((p) => (typeof tanisYil === "function" ? tanisYil(p) : 0))) * 5;

/* ---------- Hayaller ---------- */
const HAYALLER = [
  { id: "dunya", ad: "Dünyayı gezmek", acik: "15 farklı ülke gör", p: () => ((S.ulkeler || []).length / 15) * 100 },
  { id: "zengin", ad: "Çok zengin olmak", acik: "50 milyon TL servet yap", p: () => lg(netServet() / S.fiyat, 5, Math.log10(5e7)) },
  { id: "aile", ad: "Kalabalık bir aile kurmak", acik: "Evlen, üç çocuğun ve iki torunun olsun", p: () => (Math.min(1, aile("es").length + aile("eski").filter((p) => p.eskiEs).length) * 25 + Math.min(3, aile("cocuk").length) * 15 + Math.min(2, torunSayisi()) * 15) },
  { id: "unlu", ad: "Ünlü olmak", acik: "1 milyon takipçiye ulaş", p: () => lg(S.takipci, 2, 6) },
  { id: "patron", ad: "Kendi şirketimin patronu olmak", acik: "Üç şubeli bir işletmen olsun", p: () => { const v = S.varlik.filter((x) => x.tip === "isletme"); return v.length ? 30 + Math.min(70, (Math.max(...v.map((x) => x.sube || 1)) - 1) * 35) : 0; } },
  { id: "lider", ad: "Ülkeyi yönetmek", acik: "Başbakan ya da cumhurbaşkanı ol", p: () => ((S.bayrak.makam || 0) / 7) * 100 },
  { id: "hekim", ad: "İnsanları iyileştirmek", acik: "Doktor ol ve uzmanlaş", p: () => (S.is && S.is.id === "doktor" ? 50 + (S.is.sv || 0) * 20 : S.bolum === "tip" ? 35 : 0) },
  { id: "sanat", ad: "Büyük bir sanatçı olmak", acik: "Bir sanatta ustalaş (90+)", p: () => (Math.max(0, ...["muzik", "resim", "yazi", "yemek"].map((k) => (S.hobi || {})[k] || 0)) / 90) * 100 },
  { id: "uzun", ad: "Uzun ve sağlıklı yaşamak", acik: "90 yaşını sağlıklı gör", p: () => (S.yas / 90) * 100 * (S.st.saglik >= 40 || S.yas < 90 ? 1 : 0.9) },
  { id: "iyi", ad: "İyi bir insan olmak", acik: "Karman 60'a ulaşsın", p: () => (Math.max(0, S.karma) / 60) * 100 },
  { id: "bilim", ad: "Bilim insanı olmak", acik: "Doktora yap ve akademisyen ol", p: () => (S.egitim >= 7 && S.is && S.is.id === "akademisyen" ? 100 : (S.egitim / 7) * 85) },
  { id: "dost", ad: "Hayvanlara yuva olmak", acik: "Barınaktan üç hayvan sahiplen", p: () => ((S.bayrak.barinak || 0) / 3) * 100 },
];
function torunSayisi() { return S.kisiler.filter((p) => p.tip === "cocuk").reduce((a, c) => a + (c.torunlar ? c.torunlar.length : 0), 0); }
const hayalBul = () => S.hayal && HAYALLER.find((x) => x.id === S.hayal.id);
const hayalIlerleme = () => { const h = hayalBul(); return h ? kis(Math.round(safe(h.p) || 0)) : 0; };

function hayalKontrol() {
  if (!S || !S.hayal || S.hayal.tamam || S.olu) return;
  if (hayalIlerleme() >= 100) {
    S.hayal.tamam = S.yas;
    const h = hayalBul();
    st("mutluluk", 20);
    kayit(`Çocukluk hayalini gerçekleştirdin: ${h.ad.toLocaleLowerCase("tr")}. ${S.hayal.yas} yaşındaki sen bunu duysa ne derdi?`, "rozet");
    tost(`Hayal gerçek oldu: ${h.ad}`);
    rozetVer("hayal");
    if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 15);
  }
}
const _hedefKontrolEski = hedefKontrol;
hedefKontrol = function () {
  _hedefKontrolEski();
  hayalKontrol();
};

/* ---------- Sayfa ---------- */
hedefSayfasi = function () {
  let h = "";
  const hy = hayalBul();
  if (hy) {
    const p = hayalIlerleme();
    h += `<div class="mk"><span class="etiket">Hayalin · ${S.hayal.yas} yaşında seçtin</span><b class="${S.hayal.tamam ? "iyi" : ""}">${esc(hy.ad)}</b>${bar(p, "yak")}<small>${S.hayal.tamam ? `${S.hayal.tamam} yaşında gerçekleştirdin.` : `${esc(hy.acik)} · %${p}`}</small></div>`;
  } else if (S.yas < 16) h += '<p class="not">16 yaşına geldiğinde hayatını neye adamak istediğini seçeceksin.</p>';
  else h += bolum("Hayalin", satir({ a: "Bir hayal seç", d: "Hayatını neye adamak istiyorsun?", f: () => hayalSor() }));
  const l = S.hedefler.map((x) => {
    const d = HEDEFLER.find((y) => y.id === x.id) || { ad: x.id };
    const pf = HEDEF_ILERLEME[x.id];
    const p = x.tamam ? 100 : pf ? kis(Math.round(safe(pf) || 0)) : null;
    return `<div class="satir duz"><span class="hedef ${x.tamam ? "tamam" : ""}" aria-hidden="true">${x.tamam ? "✓" : ""}</span><span class="st-m"><b>${esc(d.ad)}</b><small>${x.tamam ? `${x.tamam} yaşında tamamlandı` : p != null ? `%${p}` : "Henüz tamamlanmadı"}</small>${!x.tamam && p != null ? bar(p, "yak") : ""}</span></div>`;
  });
  const hepsi = S.hedefler.length && S.hedefler.every((x) => x.tamam);
  const acik = S.hedefler.filter((x) => !x.tamam).length;
  h += `<p class="not">Her hayat üç hedefle başlar. Hepsini tamamlarsan bir rozet kazanırsın${hepsi ? "; yenilerini de seçebilirsin" : ""}.</p>` + bolum("Hedefler", l.join(""));
  if (hepsi || (acik === 0 && S.hedefler.length)) h += bolum("Sırada ne var?", satir({ a: "Yeni hedefler belirle", d: "Üç yeni hedef", f: () => yap(() => { const eski = new Set(S.hedefler.map((x) => x.id)); const yeni = HEDEFLER.filter((x) => !eski.has(x.id) && !safe(x.k)).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => ({ id: x.id, tamam: false })); if (!yeni.length) return "Yapılacak hedef kalmadı. Ne hayat ama!"; S.hedefler.push(...yeni); return `Yeni hedeflerin: ${yeni.map((x) => HEDEFLER.find((y) => y.id === x.id).ad.toLocaleLowerCase("tr")).join(", ")}.`; }) }));
  return { b: "Hedefler ve hayaller", h };
};
function hayalSor() {
  const l = [...HAYALLER].sort(() => Math.random() - 0.5).slice(0, 4);
  sor({ b: "Hayalin ne?", m: "Gece yatağında tavana bakarken düşündün: Hayatta en çok ne istiyorsun?", s: l.map((x) => ({ a: x.ad, d: x.acik, f: () => { S.hayal = { id: x.id, yas: S.yas, tamam: null }; return `Hayalini bir kâğıda yazıp çekmecene sakladın: "${x.ad}."`; } })) });
}
function rozetSayfasi() {
  const r = yukle(ROZET, []);
  return { b: "Rozetler", h: `<p class="not">${r.length} / ${ROZETLER.length} rozet açıldı. Rozetler bütün hayatların boyunca birikir.</p><div class="rozetler">${ROZETLER.map((z) => `<div class="rozet ${r.includes(z.id) ? "acik" : ""}"><i>${r.includes(z.id) ? "★" : "☆"}</i><b>${esc(z.ad)}</b><small>${esc(z.acik)}</small></div>`).join("")}</div>` };
}
ROZETLER.push(
  { id: "hayal", ad: "Hayalperest", acik: "Gençlikte seçtiğin hayali gerçekleştir" },
  { id: "beraat", ad: "Masum", acik: "Mahkemeden beraat et" },
  { id: "yuva", ad: "Sıcak yuva", acik: "Barınaktan üç hayvan sahiplen" },
  { id: "kanka", ad: "Can dostu", acik: "Kırk yıllık bir dostun olsun" },
  { id: "jackpot", ad: "Jackpot", acik: "Slot makinesinde büyük ikramiyeyi vur" },
  { id: "gonullu", ad: "Gönüllü", acik: "Bir afet bölgesinde gönüllü çalış" },
  { id: "onayli", ad: "Onaylı hesap", acik: "Sosyal medyada mavi tik al" },
);

/* yeni modüllere rozet ve hedef bağlantıları */
const _mahkemeEski = mahkeme;
mahkeme = function () { const r = _mahkemeEski.apply(this, arguments); if (r && r.t === "iyi") rozetVer("beraat"); return r; };
const _hayvanEkleEski = hayvanEkle;
hayvanEkle = function (tur, irk, ad, yas, o) { const p = _hayvanEkleEski(tur, irk, ad, yas, o); if (/Sokak|melez/.test(irk || "") || (o && o.yak >= 70)) { S.bayrak.barinak = (S.bayrak.barinak || 0) + 1; if (S.bayrak.barinak >= 3) rozetVer("yuva"); } return p; };
const _slotEski = slot;
slot = function () { const r = _slotEski(); if (r && r.b === "JACKPOT!") rozetVer("jackpot"); return r; };
YIL_KANCA.push(() => {
  if (canli("arkadas").some((p) => typeof tanisYil === "function" && tanisYil(p) >= 40 && p.yakinlik >= 50)) rozetVer("kanka");
  if (S.sm && S.sm.tik) rozetVer("onayli");
});
const _gdYardim = OLAYLAR.find((o) => o.id === "gd-yardim");
if (_gdYardim) { const s0 = _gdYardim.s[0]; const f0 = s0.f; s0.f = () => { S.bayrak.gonullu = 1; rozetVer("gonullu"); return f0(); }; }

OLAYLAR.push(
  { id: "hd-hayal", w: 30, k: (s) => !s.hayal && s.yas >= 16 && s.yas <= 19, b: "Hayalin ne?", m: "Gece yatağında tavana bakarken düşündün: Hayatta en çok ne istiyorsun?", s: [] },
  { id: "hd-hayal-hatirla", w: 1.2, k: (s) => s.hayal && !s.hayal.tamam && s.yas - s.hayal.yas >= 15 && hayalIlerleme() < 60, f: () => { const h = hayalBul(); st("mutluluk", -2); return `Eski bir çekmecede ${S.hayal.yas} yaşında yazdığın kâğıdı buldun: "${h.ad}." Hâlâ geç değil mi?`; } },
  { id: "hd-hayal-yakin", w: 1.5, k: (s) => s.hayal && !s.hayal.tamam && hayalIlerleme() >= 75, f: () => { st("mutluluk", 3); return `Hayaline hiç bu kadar yaklaşmamıştın. ${hayalBul().ad} artık bir hayal değil, bir plan.`; } },
);
/* hayal olayının seçenekleri her seferinde rastgele dört hayal olur */
Object.defineProperty(OLAYLAR.find((o) => o.id === "hd-hayal"), "s", { get() { return [...HAYALLER].sort(() => Math.random() - 0.5).slice(0, 4).map((x) => ({ a: x.ad, d: x.acik, f: () => { S.hayal = { id: x.id, yas: S.yas, tamam: null }; return `Hayalini bir kâğıda yazıp çekmecene sakladın: "${x.ad}."`; } })); } });

/* ömür raporu: hayal gerçekleşti mi? */
const _iyiKararEski = iyiKararAdayi;
iyiKararAdayi = function () { if (S.hayal && S.hayal.tamam) return `${S.hayal.yas} yaşında kurduğun "${hayalBul().ad.toLocaleLowerCase("tr")}" hayalini ${S.hayal.tamam} yaşında gerçekleştirdin.`; return _iyiKararEski(); };
const _pismanlikEski = pismanlikAdayi;
pismanlikAdayi = function () { const r = _pismanlikEski(); if (r) return r; if (S.hayal && !S.hayal.tamam && hayalBul()) return `${S.hayal.yas} yaşında "${hayalBul().ad.toLocaleLowerCase("tr")}" diye bir hayal kurmuştun; %${hayalIlerleme()} yolunda kaldı.`; return null; };
