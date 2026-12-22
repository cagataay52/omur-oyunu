"use strict";
/* Telefon ekranı ve uygulamaları. Bütün uygulama adları kurgusaldır.
   Laklak (mesaj, gruplar, durum), Kalp Kalbe (tanışma; ask.js), Karecik (fotoğraf akışı), Meydan (kısa yazılar),
   banka, borsa, haberler, iş, sağlık, galeri, oyunlar ve ayarlar.
   Durum S.cep = { model, duvar, kirik, sessiz, akis, mey, dur, gr, gon }. */

const CEP_MODEL = [
  { id: "eski", ad: "Kiraz Mini", n: 0, kam: 0.9, d: "İkinci el, pili çabuk bitiyor" },
  { id: "orta", ad: "Kiraz 7", n: 18000, kam: 1.05, d: "Günlük kullanım için yeterli" },
  { id: "iyi", ad: "Kiraz 7 Kamera", n: 45000, kam: 1.25, d: "Fotoğrafların daha çok beğenilir" },
  { id: "ust", ad: "Kiraz Zirve", n: 95000, kam: 1.45, d: "En iyi kamera, en pahalı kılıf" },
];
const CEP_DUVAR = { gece: ["Gece", "linear-gradient(160deg,#1b1f4b,#0c1024 60%,#3b1d5a)"], gunbatimi: ["Gün batımı", "linear-gradient(170deg,#ff8a5c,#c2416b 45%,#2b1a4f)"], orman: ["Orman", "linear-gradient(165deg,#1f6f5c,#0d3a3a 55%,#0a1b24)"], deniz: ["Deniz", "linear-gradient(170deg,#4fb3e8,#1f5fa8 50%,#0d2147)"], seker: ["Pamuk şeker", "linear-gradient(165deg,#f3a6d0,#9a7be0 50%,#4a3f9e)"], kahve: ["Kahve", "linear-gradient(165deg,#a9744f,#55342b 55%,#1f1417)"] };
function cepHazir() {
  if (!S.cep) S.cep = { model: S.sinif === "varlikli" ? "iyi" : S.sinif === "dar" ? "eski" : "orta", duvar: "gece", kirik: 0, sessiz: false, akis: null, mey: null, dur: null, gr: {}, gon: [] };
  return S.cep;
}
const cepModel = () => CEP_MODEL.find((x) => x.id === cepHazir().model) || CEP_MODEL[1];
let cepAktif = null;
const cepKullan = () => { S.bu.ekran = (S.bu.ekran || 0) + 1; if (cepAktif) { const u = S.bu.uyg = S.bu.uyg || {}; u[cepAktif] = (u[cepAktif] || 0) + 1; } };
const cepSaat = () => Math.min(11, Math.round((1.5 + (S.bu.ekran || 0) * 0.18) * 10) / 10);
/* telefondaki küçük eylemler: günlüğe yazmaz, değişimi kısa bildirimle gösterir */
function cepEylem(fn) {
  const once = anlik(), yk = new Map(S.kisiler.map((p) => [p.id, p.yakinlik]));
  cepKullan();
  const mesaj = fn();
  const fark = [];
  for (const p of S.kisiler) if (yk.has(p.id) && yk.get(p.id) !== p.yakinlik && fark.length < 2) { const d = Math.round(p.yakinlik - yk.get(p.id)); if (d) fark.push(`${p.ad} ${d > 0 ? "+" : "−"}${Math.abs(d)}`); }
  for (const k of Object.keys(STATAD)) { const d = S.st[k] - once[k]; if (d) fark.push(`${STATAD[k]} ${d > 0 ? "+" : "−"}${Math.abs(d)}`); }
  if (mesaj || fark.length) tost([mesaj, fark.join(" · ")].filter(Boolean).join(" · "), "sade");
  kaydet(); ciz(); sayfaYenile();
}
/* ================= Laklak ================= */
const GRUP_AD = { aile: "Bizim Aile", ark: "Tayfa" };
const grupUye = (g) => g === "aile" ? S.kisiler.filter((p) => p.canli && ["anne", "baba", "es", "kardes", "cocuk"].includes(p.tip) && p.yas >= 12) : canli("arkadas").filter((p) => p.yas >= 12).sort((a, b) => b.yakinlik - a.yakinlik).slice(0, 6);
const grupVar = (g) => grupUye(g).length >= (g === "aile" ? 2 : 3);
const grupOkunmamis = () => (S.cep && S.cep.gr ? ["aile", "ark"].filter((g) => S.cep.gr[g] && S.cep.gr[g].yeni && grupVar(g)).length : 0);
/* sat: [[üye sırası, metin]]; s: [{ a, f(üyeler) → [[sıra, metin]] }] */
const GRUP_KONU = [
  { id: "foto", g: "aile", sat: () => [[0, "Bakın eski albümü buldum, şu hâlinize bakın"], [1, "Silin şunu, rezillik"]], s: [
    { a: "O saç modeli kimin fikriydi?", f: (u) => { u.forEach((p) => yakin(p, 3)); st("mutluluk", 2); return [[0, "Benim, ve hâlâ savunuyorum"]]; } },
    { a: "Çerçeveletelim bunu", f: (u) => { u.forEach((p) => yakin(p, 4)); return [[1, "Olur, salona asarız"]]; } } ] },
  { id: "bayram", g: "aile", sat: () => [[0, "Bayramda kim nerede? Liste yapıyorum"], [1, "Ben tatlıyı alırım"]], s: [
    { a: "Ben geliyorum, içecekler benden", f: (u) => { u.forEach((p) => yakin(p, 4)); para(-fx(800)); return [[0, "Seni listenin başına yazdım"]]; } },
    { a: "Bu bayram gelemem", f: (u) => { u.forEach((p) => yakin(p, -4)); return [[0, "Yine mi?"], [1, "Görüntülü ararız artık"]]; } } ] },
  { id: "zincir", g: "aile", sat: () => [[0, "BU MESAJI ON KİŞİYE GÖNDERMEYENİN TELEFONU ÜCRETLİ OLUYORMUŞ"], [1, "Gerçek mi bu?"]], s: [
    { a: "Bu bir aldatmaca, silin", f: (u) => { yakin(u[0], -1); st("zeka", 1); return [[0, "Komşu gönderdi, o yalan söylemez"]]; } },
    { a: "On kişiye gönder", f: () => { st("mutluluk", 1); return [[1, "Bana üç kere geldi"]]; } } ] },
  { id: "tartisma", g: "aile", sat: () => [[0, "Yazlığı bu yıl kim kullanacak, konuşalım"], [1, "Geçen yıl da siz kullandınız"], [0, "Onun hesabını burada yapmayalım"]], s: [
    { a: "Sırayla kullanalım", f: (u) => { u.forEach((p) => yakin(p, 3)); return [[1, "Tamam, mantıklı"], [0, "Bir takvim yapalım"]]; } },
    { a: "Ben haklıyım, bu yıl bende", f: (u) => { u.slice(0, 2).forEach((p) => yakin(p, -6)); return [[0, "Çok ayıp"], [1, "Gruptan çıkıyorum"]]; } } ] },
  { id: "tarif", g: "aile", sat: () => [[0, "Mercimek köftesi yaptım, tarifi yazayım mı?"]], s: [
    { a: "Yaz, deneyeceğim", f: (u) => { yakin(u[0], 5); if (S.hobi) S.hobi.yemek = kis((S.hobi.yemek || 0) + 2); return [[0, "Göz kararı bulgur, alabildiğine su. Kolay gelsin."]]; } },
    { a: "Tarif değil köfte istiyorum", f: (u) => { yakin(u[0], 4); st("mutluluk", 2); return [[0, "Gel al, kapıda bekliyor"]]; } } ] },
  { id: "plan", g: "ark", sat: () => [[0, "Bu hafta sonu buluşuyor muyuz?"], [1, "Ben varım"], [2, "Bana uyar ama geç gelirim"]], s: [
    { a: "Cumartesi, saat yedi, geç kalan ısmarlar", f: (u) => { u.forEach((p) => yakin(p, 5)); para(-fx(600)); st("mutluluk", 4); return [[2, "O zaman ben ısmarlıyorum"], [0, "Ekran görüntüsünü aldım"]]; } },
    { a: "Haftaya bakalım", f: (u) => { u.forEach((p) => yakin(p, -2)); return [[0, "Üç aydır haftaya bakıyoruz"]]; } } ] },
  { id: "hesap", g: "ark", sat: () => [[0, "Geçen akşamın hesabını atmayan var"], [1, "Kim o?"], [0, "Kendini biliyor"]], s: [
    { a: "Benim, hemen atıyorum", f: (u) => { para(-fx(900)); yakin(u[0], 5); return [[0, "Şereflisin"]]; } },
    { a: "Ben attım, dekont var", f: (u) => { yakin(u[0], sans(0.5) ? 1 : -2); return [[1, "O zaman ben miyim?"], [0, "Sensin"]]; } } ] },
  { id: "capkin", g: "ark", sat: () => [[0, "Ekranı görüyor musunuz, bana ne yazmış"], [1, "Cevap verme"], [2, "Kesin cevap ver"]], s: [
    { a: "Bekle, iki saat sonra yaz", f: (u) => { yakin(u[0], 4); return [[0, "Dokuz dakika dayanabildim"]]; } },
    { a: "Olduğun gibi yaz", f: (u) => { yakin(u[0], 6); S.karma = (S.karma || 0) + 1; return [[0, "Yazdım. Güldü. Teşekkürler."]]; } } ] },
  { id: "caps", g: "ark", sat: (u) => [[0, `${S.ad} ortaokul fotoğrafını buldum`], [1, "AT AT AT"], [2, "Bunu profil yapalım"]], s: [
    { a: "Atarsan sizinkileri de atarım", f: (u) => { u.forEach((p) => yakin(p, 3)); st("mutluluk", 3); return [[1, "Karşılıklı imha anlaşması"]]; } },
    { a: "Hiç komik değil", f: (u) => { yakin(u[0], -5); return [[0, "Tamam sildim, kızma"]]; } } ] },
  { id: "tatil", g: "ark", sat: () => [[0, "Yazın hep birlikte bir yere gidelim"], [1, "Bütçe?"], [2, "Bütçe deme hevesim kaçıyor"]], s: [
    { a: "Ben araştırıp liste yaparım", f: (u) => { u.forEach((p) => yakin(p, 4)); return [[1, "Lider bulundu"], [2, "Tablo yapmazsan sevinirim"]]; } },
    { a: "Bu konuşma her yıl oluyor", f: () => { st("mutluluk", 1); return [[0, "Ve her yıl güzel"]]; } } ] },
];
function grupYili() {
  const c = cepHazir();
  for (const g of ["aile", "ark"]) {
    if (!grupVar(g)) continue;
    const G = c.gr[g] = c.gr[g] || { L: [], son: null };
    if (G.konu && !G.c) G.L.push({ y: S.yas, not: 1, m: "Görüldü, cevap vermedin" });
    const u = grupUye(g), k = sec(GRUP_KONU.filter((x) => x.g === g && x.id !== G.son));
    G.son = G.konu = k.id; G.c = false; G.yeni = true; G.u = [u[0], u[1], u[2] || u[0]].map((p) => p.id);
    for (const [i, m] of k.sat(u)) G.L.push({ y: S.yas, k: G.u[i], m });
    if (G.L.length > 40) G.L.splice(0, G.L.length - 40);
  }
}
/* sohbeti sen başlat: { a, k(p), f(p) → cevap metni } */
const YAZ = [
  { a: "Nasılsın, iyi misin?", k: (p) => p.tip !== "eski", f: (p) => { yakin(p, rnd(2, 4)); return sec(["İyiyim, sen nasılsın? Sesin soluğun çıkmıyordu.", "Şimdi yazdın daha iyi oldum.", "Yoğunum ama iyiyim. Sen?", "İdare ediyoruz işte."]); } },
  { a: "Seni özledim", k: (p) => ["anne", "baba", "kardes", "cocuk", "es", "sevgili", "arkadas"].includes(p.tip), f: (p) => { yakin(p, rnd(3, 6)); st("mutluluk", 1); if (p.gonul && p.gonul.his) p.gonul.kim = kis(p.gonul.kim + 3); return ["anne", "baba"].includes(p.tip) ? sec(["Kapımız hep açık, biliyorsun.", "Ben de seni. Yemek yapayım mı?"]) : sec(["Ben de seni!", "Bu hafta görüşelim o zaman.", "Ne oldu, iyi misin? Ben de özledim."]); } },
  { a: "Şuna bak, çok güldüm", k: (p) => p.tip !== "eski", f: (p) => { if (sans(0.75)) { yakin(p, rnd(2, 5)); st("mutluluk", 1); return sec(["Hahaha bunu herkese attım", "Toplantıdayım, güldürme beni", "Bu tam sen olmuşsun"]); } return sec(["Anlamadım, bu ne?", "Bunu geçen yıl ben atmıştım sana"]); } },
  { a: "Bu hafta görüşelim mi?", k: (p) => !["eski"].includes(p.tip) && S.yas >= 13, f: (p) => { if (sans(0.3 + p.yakinlik / 140)) { yakin(p, rnd(5, 9)); st("mutluluk", 3); return sec(["Olur! Cumartesi bizim oralarda?", "Bunu bekliyordum. Yer söyle.", "Geliyorum, çay senden."]); } yakin(p, -1); return sec(["Bu hafta çok dolu ya, haftaya?", "Keşke, ama söz verdim başka yere."]); } },
  { a: "Seni seviyorum", k: (p) => ["es", "sevgili"].includes(p.tip), f: (p) => { yakin(p, rnd(4, 7)); st("mutluluk", 2); return sec(["Ben de seni, hem de çok.", "Ekrana bakıp gülümsüyorum şu an.", "Bir şey mi kırdın? Ben de seni seviyorum."]); } },
  { a: "Uyudun mu? Aklıma geldin", k: (p) => p.gonul && p.gonul.his && gnUygun(p), f: (p) => { const g = p.gonul; if (sans(0.35 + g.kim / 160)) { g.kim = kis(g.kim + rnd(5, 10)); yakin(p, 3); st("mutluluk", 3); return sec(["Uyumadım. Ben de sana yazacaktım.", "Şimdi uyuyamam işte."]); } g.kim = kis(g.kim - 3); return sec(["Uyuyordum :)", "Yarın konuşalım mı?"]); } },
  { a: "Uzun zaman oldu. Nasılsın?", k: (p) => p.tip === "eski", f: (p) => { const es = canli("es")[0] || canli("sevgili")[0]; if (es && sans(0.3)) yakin(es, -8); if (sans(0.4 + p.yakinlik / 200)) { yakin(p, rnd(5, 10)); return sec(["Şaşırdım. İyiyim, sen?", "Ben de seni düşünüyordum geçen gün."]); } yakin(p, -2); return ""; } },
  { a: "Ne zaman geleceksin?", k: (p) => p.tip === "cocuk" && p.yas >= 18, f: (p) => { yakin(p, rnd(-1, 4)); return sec(["Bayramda oradayım, söz.", "Bu ay zor, ama görüntülü arayayım mı?"]); } },
];
/* yılda beş mesaj; ikinciden sonrası sohbeti sürdürür ama kazandırmaz */
const yazHakki = (p) => 5 - (S.bu["tly" + p.id] || 0);
function yazmaya(p, y) {
  if (yazHakki(p) <= 0) return;
  S.bu["tly" + p.id] = (S.bu["tly" + p.id] || 0) + 1;
  const doygun = S.bu["tly" + p.id] > 2;
  cepEylem(() => { const y0 = p.yakinlik, m0 = S.st.mutluluk, g0 = p.gonul && p.gonul.kim; const d = y.f(p); if (doygun) { p.yakinlik = Math.min(p.yakinlik, y0 + 1); S.st.mutluluk = Math.min(S.st.mutluluk, m0); if (g0 != null) p.gonul.kim = Math.min(p.gonul.kim, g0 + 1); } S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: p.id, y: S.yas, m: "", ben: y.a, ok: true, c: null, d: d || null, sessiz: !d, bitti: true }); if (S.tel.m.length > 300) S.tel.m.shift(); });
}
function sesliAra(p) {
  S.bu["tla" + p.id] = 1;
  cepEylem(() => {
    if (sans(0.12)) { S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: p.id, y: S.yas, m: "", not: "Cevapsız arama", ok: true, bitti: true, c: null }); return `${p.ad} açmadı`; }
    const dk = rnd(4, 95); yakin(p, dk > 40 ? rnd(6, 9) : rnd(3, 6)); st("mutluluk", 2); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 2);
    S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: p.id, y: S.yas, m: "", not: `Sesli arama · ${dk} dakika`, ok: true, bitti: true, c: null });
  });
}
const cepKisiler = () => S.kisiler.filter((p) => p.canli && p.yas >= 7 && ["anne", "baba", "kardes", "es", "sevgili", "cocuk", "arkadas", "eski"].includes(p.tip));
const sonMetin = (m) => m.not || m.d || (m.ben ? `Sen: ${m.ben}` : m.c != null && m.sec ? `Sen: ${m.sec[m.c]}` : m.m);
/* durumlar: bir yıl görünür */
const DURUM_RENK = ["#7c3aed,#db2777", "#0ea5e9,#2563eb", "#f59e0b,#dc2626", "#10b981,#0f766e", "#475569,#1e293b"];
const DURUM_SOZ = {
  anne: ["Allah evlatlarımızı korusun", "Hayırlı cumalar", "Turşular kuruldu"], baba: ["Eski bir türkü paylaştı", "Bugün de böyle geçti", "Balık vardı, tuttuk"],
  genel: ["Yağmur, kahve ve sessizlik", "Yeni bir sayfa açıyorum", "Kimse kimseyi tanımıyor aslında", "Pazartesi, seni sevmiyorum", "En güzel gün, sıradan gün", "Bir şarkıya takıldım kaldım"],
  is: ["Sunum bitti, ben de bittim", "Bugün de çay molası kadar güzeldik"], eski: ["Bazı şeyler geç anlaşılır", "Mutluyum. Gerçekten."],
};
function durumHazir() {
  const c = cepHazir();
  if (c.dur && c.dur.y === S.yas) return c.dur;
  const L = cepKisiler().filter((p) => p.yas >= 12).sort(() => Math.random() - 0.5).slice(0, 5), var_ = new Set();
  const soz = (p) => { const H = [...(DURUM_SOZ[p.tip] || []), ...(p.yas >= 23 ? DURUM_SOZ.is : []), ...(["anne", "baba"].includes(p.tip) ? [] : DURUM_SOZ.genel)].filter((x) => !var_.has(x)), m = sec(H); var_.add(m); return m; };
  c.dur = { y: S.yas, ben: null, L: L.map((p) => ({ p: p.id, m: soz(p), r: rnd(0, 4), k: 0 })) };
  return c.dur;
}
const DURUM_YAZ = [
  { a: "Bir şarkı sözü", m: "Gitme dedi şarkı, ben de öyle", f: () => { st("mutluluk", 1); const p = sec(canli("arkadas").filter((x) => x.gonul && x.gonul.his)); if (p && sans(0.5)) { p.gonul.kim = kis(p.gonul.kim + 6); return `${p.ad} durumuna iki kez baktı`; } return "Yedi kişi gördü"; } },
  { a: "Güzel bir haber", m: "Bugün çok mutluyum", f: () => { st("mutluluk", 2); const L = cepKisiler().filter((x) => ["anne", "baba", "arkadas"].includes(x.tip)).slice(0, 2); L.forEach((p) => yakin(p, 2)); return "Herkes ne olduğunu soruyor"; } },
  { a: "Birine laf çarp", m: "Herkes kendini biliyor", f: () => { const L = canli("arkadas"), p = L.length && sec(L); const d = canli("dusman")[0]; if (d) d.kin = kis(d.kin + 4); if (p && sans(0.45)) { yakin(p, -6); return `${p.ad} üstüne alındı`; } st("mutluluk", 2); return "On iki kişi \"Bana mı?\" diye sordu"; } },
];
/* ================= Karecik ================= */
const KAREM = {
  deniz: ["#5cc8f0,#1d6fb8", '<circle cx="250" cy="55" r="26" fill="#ffe9a8"/><path d="M0 150q40-14 80 0t80 0 80 0 80 0v90H0z" fill="#0f4f8a"/><path d="M0 178q40-12 80 0t80 0 80 0 80 0v62H0z" fill="#0b3a69"/><path d="M118 146l34-62v62z" fill="#fff"/><path d="M104 150h70l-12 16h-44z" fill="#c2413b"/>'],
  gunbatimi: ["#ffb26b,#c2416b", '<circle cx="160" cy="138" r="46" fill="#ffe3a0"/><path d="M0 150l60-44 50 34 64-62 70 60 76-36v138H0z" fill="#4a1f4d"/>'],
  kahve: ["#d9b38c,#8a5a3c", '<ellipse cx="160" cy="196" rx="92" ry="14" fill="#5c3826"/><path d="M104 100h112l-12 78q-3 14-18 14h-52q-15 0-18-14z" fill="#fff"/><path d="M212 116h16q18 0 14 24t-34 22" fill="none" stroke="#fff" stroke-width="11"/><ellipse cx="160" cy="102" rx="52" ry="11" fill="#6b3f26"/><path d="M140 78q-9-14 2-28M168 78q-9-14 2-28" stroke="#fff" stroke-opacity=".6" stroke-width="6" fill="none" stroke-linecap="round"/>'],
  yemek: ["#f6d38b,#c9772b", '<circle cx="160" cy="124" r="86" fill="#fff"/><circle cx="160" cy="124" r="62" fill="#f1ede4"/><path d="M112 128q48-46 96 0-8 40-48 40t-48-40z" fill="#b8502e"/><circle cx="140" cy="118" r="11" fill="#e8c04a"/><circle cx="176" cy="114" r="12" fill="#5fa34a"/>'],
  konser: ["#2a1452,#0b0a1e", '<path d="M40 0l50 190H20zM160 0l40 190h-80zM280 0l20 190h-70z" fill="#c26bff" opacity=".35"/><rect x="60" y="150" width="200" height="22" fill="#15102b"/><g fill="#05040d"><circle cx="40" cy="206" r="20"/><circle cx="92" cy="214" r="22"/><circle cx="150" cy="206" r="21"/><circle cx="206" cy="214" r="22"/><circle cx="264" cy="206" r="21"/><rect y="214" width="320" height="30"/></g><path d="M112 200l-12-46M224 204l14-44" stroke="#05040d" stroke-width="10" stroke-linecap="round"/>'],
  kedi: ["#ffd5a8,#e8935a", '<path d="M96 232q-6-96 26-116l-8-44 34 26h28l34-26-8 44q32 20 26 116z" fill="#6b4a3a"/><circle cx="140" cy="130" r="8" fill="#ffe08a"/><circle cx="182" cy="130" r="8" fill="#ffe08a"/><path d="M155 146h12l-6 8z" fill="#ffb0a0"/>'],
  spor: ["#9be08a,#2f8f5b", '<path d="M0 170h320v70H0z" fill="#1f6b43"/><rect x="70" y="84" width="180" height="92" fill="none" stroke="#fff" stroke-width="8"/><circle cx="160" cy="196" r="22" fill="#fff"/><path d="M160 184l11 8-4 13h-14l-4-13z" fill="#222"/>'],
  kitap: ["#c7d2fe,#6675c9", '<path d="M56 78q52-18 104 12v104q-52-28-104-12zM264 78q-52-18-104 12v104q52-28 104-12z" fill="#fff"/><path d="M76 104q34-8 66 8M76 128q34-8 66 8M244 104q-34-8-66 8M244 128q-34-8-66 8" stroke="#9aa5d8" stroke-width="5" fill="none"/>'],
  araba: ["#b8c6e0,#55688f", '<path d="M0 176h320v64H0z" fill="#38445e"/><path d="M44 172v-34q0-8 10-10l40-6 34-34h72l38 36 34 8q10 3 10 14v26z" fill="#d6423c"/><path d="M134 98h26v24h-50zM170 98h26l24 24h-50z" fill="#cfe6ff"/><circle cx="98" cy="176" r="21" fill="#161a24"/><circle cx="228" cy="176" r="21" fill="#161a24"/>'],
  mezun: ["#a5b4fc,#4338ca", '<path d="M160 62l108 44-108 44-108-44z" fill="#15172b"/><path d="M102 134v44q58 32 116 0v-44l-58 24z" fill="#23264a"/><path d="M252 112v52" stroke="#f5c542" stroke-width="6"/><circle cx="252" cy="170" r="9" fill="#f5c542"/>'],
  yuz: ["#8b9cf5,#c26bb8", ""],
};
function karemSvg(s, p) {
  const [r, ic] = KAREM[s] || KAREM.yuz, [a, b] = r.split(",");
  return `<span class="kare" style="background:linear-gradient(165deg,${a},${b})">${ic ? `<svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ic}</svg>` : ""}${p ? `<span class="kare-av">${p.map((x) => avatar(x.gor, x.yas, x.cins, { mutluluk: 90, bg: false, kirp: false })).join("")}</span>` : ""}</span>`;
}
const KARE_POST = [
  ["yuz", ["Bugün iyi hissettim", "Yeni saçım nasıl?", "Filtresiz"], () => 1], ["kahve", ["Günün üçüncüsü", "Sessizlik ve kahve"], (p) => p.yas >= 15], ["yemek", ["Kendim yaptım, inanmayan gelsin", "Diyet pazartesi"], () => 1],
  ["deniz", ["Buradan dönmem", "Mavi iyi geliyor"], () => 1], ["gunbatimi", ["Günün en güzel dakikası", "Balkondan"], () => 1], ["kitap", ["Bu gece uyku yok", "Son sayfayı çevirmek istemedim"], (p) => p.zeka >= 50],
  ["konser", ["Sesim kısıldı", "En önden"], (p) => p.yas >= 16 && p.yas <= 45], ["spor", ["Üç sayı attım, ikisi kendi kaleme", "Terledik"], (p) => p.yas <= 50], ["kedi", ["Evin asıl sahibi", "Bugün beni sevdi"], () => 1], ["araba", ["Yeni göz bebeğim", "Yollardayız"], (p) => p.yas >= 20],
];
const KARE_SAYFA = [["Sokak Lezzetleri", "yemek", "Kuyruğa değer mi? Değer."], ["Miyav Günlüğü", "kedi", "Bu bakış neyi anlatıyor?"], ["Bavulsuz Gezgin", "deniz", "Bilet alırken iki kez düşünme"], ["Gece Sahnesi", "konser", "Bu geceden bir kare"], ["Raf Arası", "kitap", "Yılın en çok ağlatanı"]];
function akisHazir() {
  const c = cepHazir();
  if (c.akis && c.akis.y === S.yas) return c.akis.L;
  const kim = cepKisiler().filter((p) => p.yas >= 13).concat(canli("dusman").filter((p) => p.yas >= 13)).sort(() => Math.random() - 0.5).slice(0, 7);
  const var_ = new Set();
  const L = kim.map((p) => { const U = KARE_POST.filter((x) => x[2](p)), k = sec(U.filter((x) => !var_.has(x))) || sec(U); var_.add(k); return { p: p.id, s: k[0], m: sec(k[1]), n: rnd(8, 240) }; });
  for (const x of KARE_SAYFA.slice().sort(() => Math.random() - 0.5).slice(0, 2)) L.splice(rnd(0, L.length), 0, { ad: x[0], s: x[1], m: x[2], n: rnd(2, 90) * 1000 });
  c.akis = { y: S.yas, L };
  return L;
}
function kareBegen(x) {
  if (x.b) return;
  x.b = 1; x.n++;
  cepEylem(() => {
    const p = x.p && kisi(x.p);
    if (!p) return void (S.bu.kareb = (S.bu.kareb || 0) + 1);
    if (p.tip === "dusman") { p.kin = kis(p.kin - 3); return `${p.ad} bildirimi görünce şaşırmıştır`; }
    yakin(p, 1);
    if (p.gonul && p.gonul.his) p.gonul.kim = kis(p.gonul.kim + 2);
    const es = canli("es")[0] || canli("sevgili")[0];
    if (p.tip === "eski" && es && sans(0.4)) { yakin(es, -5); return `${es.ad} bu beğeniyi gördü`; }
  });
}
function kareYorum(x) {
  const p = kisi(x.p);
  sor({ b: `${p.ad} için yorum`, m: `"${x.m}"`, s: [
    ["Harika görünüyor!", () => { yakin(p, 4); return `${p.ad} yorumunu kalpledi.`; }],
    ["Bunu bensiz mi yaptın?", () => { if (sans(0.75)) { yakin(p, 5); return `${p.ad}: "Bir dahakine birlikteyiz!"`; } yakin(p, -2); return `${p.ad} yorumunu görmezden geldi.`; }],
    ["Pek olmamış sanki", () => { yakin(p, -7); if (p.tip === "dusman") p.kin = kis(p.kin + 8); st("mutluluk", 1); return `${p.ad} yorumunu sildi. Ortak tanıdıklar çoktan görmüştü.`; }],
  ].map(([a, f]) => ({ a, f: () => { x.y = a; cepKullan(); return f(); } })).concat([{ a: "Vazgeç" }]) });
}
const KARE_YORUM = { iyi: ["Çok iyi çıkmışsın!", "Bu nerede, ben de geliyorum", "Işık şahane", "Bunu çerçevelet"], aile: ["Maşallah kuzuma", "Üşümüyor musun orada?", "Çok güzel, babana da gösterdim"], es: ["Fotoğrafçıya teşekkür yok mu?", "Benim favorim bu"], eski: ["Güzel kare", "Seni böyle görmek iyi"], dusman: ["Filtre çok çalışmış", "Kalabalıkta daha iyiydin"] };
function kareYorumUret() {
  const tur = (p) => ["anne", "baba"].includes(p.tip) ? "aile" : ["es", "sevgili"].includes(p.tip) ? "es" : p.tip === "eski" ? "eski" : p.tip === "dusman" ? "dusman" : "iyi";
  const var_ = new Set();
  return cepKisiler().concat(canli("dusman")).filter((p) => p.yas >= 13).sort(() => Math.random() - 0.5).slice(0, 3).map((p) => { const m = sec(KARE_YORUM[tur(p)].filter((x) => !var_.has(x))) || "Harika"; var_.add(m); return { p: p.id, m }; });
}
function karePaylas() {
  const es = canli("es")[0] || canli("sevgili")[0], ufak = canli("cocuk").find((c) => c.yas <= 12);
  const S2 = [["yuz", "Özçekim"], es && ["cift", `${es.ad} ile bir fotoğraf`], ufak && ["cocuk", `${ufak.ad} ile bir fotoğraf`], ["deniz", "Deniz kenarı"], ["kahve", "Kahve molası"], ["yemek", "Sofra"], S.varlik.some((v) => v.tip === "araba") && ["araba", "Araban"]].filter(Boolean);
  sor({ b: "Ne paylaşacaksın?", m: `Kameran: ${cepModel().ad}`, s: S2.map(([id, a]) => ({ a, f: () => {
    const f = azal("sm-foto"); cepKullan();
    if (!f) return "Bu yıl herkes fotoğraflarına doydu; biraz ara ver.";
    const s = sm(), c = cepHazir();
    const n = Math.round(((40 + S.st.gorunus * (id === "yuz" || id === "cift" ? 4.5 : 3)) * (1 + Math.log10(1 + S.takipci) / 1.5) * f * rnd(6, 14)) / 10 * cepModel().kam * (c.kirik ? 0.7 : 1) + (S.takipci * rnd(4, 10) * f) / 100);
    const beg = Math.round(12 + n * 1.4 + S.takipci * 0.06 + cepKisiler().length * 2);
    s.paylas++; takipciEkle(n); st("mutluluk", 2);
    c.gon.push({ y: S.yas, s: id, n: beg, yor: kareYorumUret(id) }); if (c.gon.length > 24) c.gon.shift();
    if (id === "cift") { yakin(es, 4); canli("eski").slice(0, 2).forEach((p) => yakin(p, -2)); return `${es.ad} ile fotoğrafınız ${binlik(beg)} beğeni aldı. ${es.ad} onu hemen profil resmi yaptı.`; }
    if (id === "cocuk") { yakin(ufak, 2); return `${ek(ufak.ad, "in")} fotoğrafı ${binlik(beg)} beğeni aldı. Bütün akrabalar "Kime benziyor?" tartışmasına girdi.`; }
    return `${a} fotoğrafın ${binlik(beg)} beğeni aldı; +${binlik(n)} takipçi.`;
  } })).concat([{ a: "Vazgeç" }]) });
}
/* ================= Meydan ================= */
const MEY_AD = ["Emekli Öğretmen", "Gececi", "Çaycı Kemal", "Metrobüs Şairi", "Bir Garip Memur", "Balkondaki Teyze", "Haftalık Hayal", "Sıradan Biri", "Kedi Hukuku", "Köşe Başı"];
const MEY_YAZI = {
  kriz: ["Markette aynı sepet geçen aya göre iki katı. Sepet mi büyüdü ben mi küçüldüm?", "Maaş yattı. Kalktı.", "İndirim yazmışlar, eski fiyatı üstüne ben hatırlıyorum."],
  buyume: ["Bizim sokağa üç yeni dükkân açıldı, üçü de kahveci.", "İlk kez ay sonu geldi ve hâlâ param var. Bir yanlışlık mı oldu?"],
  salgin: ["Evden çalışıyorum, pijama artık iş kıyafetim.", "Maske takınca kimse gülümsediğimi görmüyor, yine de gülümsüyorum."],
  genel: ["Asansörde \"Kaçıncı kat?\" sorusu dışında kimse kimseyle konuşmuyor.", "Çay demlenirken dünya biraz daha iyi bir yer.", "Komşum üç aydır aynı şarkıyı çalıyor. Artık ben de seviyorum.", "Toplantı bir e-posta olabilirdi. E-posta da hiç olmayabilirdi.", "Annem \"Bir şey yapmadım\" deyip altı çeşit yemek çıkardı.", "Otobüste yer verdim, \"Yaşlı mıyım ben?\" dedi. Ayakta beraber gittik.", "Bugün kimse beni aramadı. Ne güzel gün.", "Kedim beni sabah beşte uyandırıp kendi uyudu."],
};
function meydanHazir() {
  const c = cepHazir();
  if (c.mey && c.mey.y === S.yas) return c.mey.L;
  const u = S.ulke || {}, tur = u.salgin ? "salgin" : MEY_YAZI[u.durum] ? u.durum : null;
  const H = (tur ? MEY_YAZI[tur].slice() : []).concat(MEY_YAZI.genel.slice().sort(() => Math.random() - 0.5)).slice(0, 6), A = MEY_AD.slice().sort(() => Math.random() - 0.5);
  c.mey = { y: S.yas, L: H.sort(() => Math.random() - 0.5).map((m, i) => ({ ad: A[i], m, n: rnd(3, 900), r: rnd(0, 4) })) };
  return c.mey.L;
}
const MEY_YAZ = [
  { a: "Günlük bir gözlem", d: "Sakin ve güvenli", m: ["Durakta herkes telefona bakıyor, ben onlara bakıyorum.", "Simit hâlâ en iyi öğle yemeği."], f: (z) => { const n = Math.round((20 + S.st.zeka) * z); takipciEkle(n); st("mutluluk", 1); return `Yazın ${binlik(n * 6)} kez okundu; +${binlik(n)} takipçi.`; } },
  { a: "Bir espri", d: "Zekân yüksekse tutar", m: ["Spor salonuna yazıldım. Yazıldım o kadar.", "Hayat kısa, kargo süresi uzun."], f: (z) => { if (sans(0.15 + S.st.zeka / 170)) { const v = sans(0.12), n = Math.round((v ? 4000 : 90) * z * (1 + Math.log10(1 + S.takipci) / 2)); takipciEkle(n); st("mutluluk", v ? 8 : 3); return { m: v ? `Esprin ülkenin diline dolandı! Herkes paylaşıyor; +${binlik(n)} takipçi.` : `Esprin tuttu; +${binlik(n)} takipçi.`, t: v ? "iyi" : "olay" }; } st("mutluluk", -2); return "Esprine yalnızca bir kişi güldü. O da kendini güldürmek için kurduğun ikinci hesaptı."; } },
  { a: "Bir şikâyet", d: "Bazen gerçekten işe yarar", m: ["Üç haftadır kargo bekliyorum.", "Sokağımızın lambası altı aydır yanmıyor."], f: () => { if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 3); if (sans(0.3)) { const n = fx(rnd(3, 15) * 100); para(n); return `Şikâyetin yayılınca şirket seni aradı, özür diledi ve ${tl(n)} iade etti.`; } return "Altına yetmiş kişi \"Bende de aynısı oldu\" yazdı. Yalnız değilmişsin."; } },
  { a: "Sert bir görüş", d: "Alkış ya da linç", cls: "tehlike", m: ["Bunu kimse söylemiyor ama ben söyleyeceğim."], f: () => { const r = paylasim("tartisma"); if (r && r.t === "kotu") sm().skandal = kis(sm().skandal + 12); return r; } },
];
const meydanHak = () => 3 - (S.bu.mey || 0);
function meydanYaz(x, m) {
  if (meydanHak() <= 0) return;
  S.bu.mey = (S.bu.mey || 0) + 1;
  const L = meydanHazir(), z = [1, 0.6, 0.3][S.bu.mey - 1];
  yap(() => { cepKullan(); sm().paylas++; const r = x.f(z); L.unshift({ ad: `${S.ad} ${S.soyad}`, m, n: rnd(5, 60) + Math.round(S.takipci * 0.02), r: 1, ben: 1 }); return r; });
}
function meydanCevap(x) {
  sor({ b: `${ek(x.ad, "e")} cevap`, m: x.m, s: [
    ["Aynen öyle", () => { st("mutluluk", 1); return "Cevabın üç beğeni aldı. Küçük ama sıcak bir an."; }],
    ["Bence yanılıyorsun", () => { if (sans(0.45)) { st("mutluluk", -4); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 5); return "Gece ikiye kadar tanımadığın dört kişiyle tartıştın. Kimse fikrini değiştirmedi."; } takipciEkle(rnd(10, 60)); st("zeka", 1); return "Medeni bir tartışma oldu. İnternette nadir görülen bir olay."; }],
    ["Tanışalım mı? Çok iyi yazıyorsun", () => { if (S.yas >= 18 && !S.bu.meyark && sans(0.35)) { S.bu.meyark = 1; const p = arkadasEkle(); p.yas = Math.max(18, p.yas); p.cevre = "sosyal"; return `Yazışmaya başladınız. Asıl adı ${p.ad}; artık arkadaşsınız.`; } return S.yas < 18 ? "Annen omzunun üstünden baktı: \"Tanımadığın insanlarla yazışma.\" Sildin." : "Kibarca teşekkür etti ve konu kapandı."; }],
  ].map(([a, f]) => ({ a, f: () => { x.c = a; cepKullan(); return f(); } })).concat([{ a: "Vazgeç" }]) });
}

/* ================= Kalp Kalbe sohbeti ================= */
const KK_TARZ = { samimi: "İçten konuşanları seviyor", esprili: "Güldürenlere dayanamıyor", cesur: "Lafı dolandırmayanlardan hoşlanıyor" };
const kkTarz = (c) => Object.keys(KK_TARZ)[[...c.uid].reduce((t, x) => t + x.charCodeAt(0), 0) % 3];
const KK_SORU = [
  ["Selam! Profilindeki fotoğraf nerede çekildi?", "Ailemle en sevdiğim yerde", "Fotoğrafçının sabrının bittiği yerde", "Gel, seni oraya götüreyim"],
  ["Pazar günün nasıl geçer?", "Uzun kahvaltı, uzun sohbet", "Yatakla ilişkimi ciddiye alıyorum", "Bu pazar seninle geçsin mesela"],
  ["Burada ne arıyorsun?", "Gerçek bir şey, acelesiz", "Şarj aletimi. Bir de seni bulmuşum", "Seni. Buldum galiba"],
  ["Son izlediğin film neydi?", "Ağladığım bir filmdi, utanmıyorum", "Yarısında uyudum ama çok beğendim", "Birlikte izleyeceğimiz film daha iyi olacak"],
  ["Kötü bir huyunu söyle", "İçime atarım, sonra konuşurum", "Mükemmelim, tek kusurum tevazu", "Beğendiğimi hemen söylerim. Seni beğendim"],
  ["Kedi mi köpek mi?", "İkisi de, yer olsa hepsi", "Akvaryumdaki balığım alınmasın", "Hangisini seversen onu sahiplenelim"],
  ["Mesaj mı, arama mı?", "Ses duymak iyi geliyor bana", "Güvercin yolluyorum, pencereni aç", "Yüz yüze. Ne zaman?"],
  ["Hayalindeki tatil?", "Sessiz bir köy, iyi bir kitap", "Uçağı kaçırmadığım herhangi biri", "Senin gitmek istediğin yer"],
  ["Bugün nasılsın, gerçekten?", "Biraz yorgunum ama yazman iyi geldi", "Pilim yüzde on, ruhum yüzde dokuz", "Sen yazınca iyi oldum, saklamayacağım"],
];
const KK_IYI = ["Şu an ekrana sırıtıyorum", "Bunu beklemiyordum, sevdim", "Tamam, seni merak etmeye başladım", "Cevapların çok güzel"], KK_KOTU = ["Hmm, anladım", "Peki :)", "Bunu herkese mi yazıyorsun?", "Olabilir"];
const kkHak = (c) => 3 - (S.bu["kk" + c.uid] || 0);
function kkSor(c) {
  c.soh = c.soh || [];
  if (c.q == null) { const g = new Set(c.sorulan || []), i = sec(KK_SORU.map((_, j) => j).filter((j) => !g.has(j))); c.q = i == null ? rnd(0, KK_SORU.length - 1) : i; c.sorulan = [...g, c.q].slice(-8); c.soh.push({ m: KK_SORU[c.q][0] }); }
}
function kkCevap(c, i, metin) {
  if (kkHak(c) <= 0 || c.q == null) return;
  const u = askD().uyg, q = KK_SORU[c.q], t = ["samimi", "esprili", "cesur"][i - 1];
  S.bu["kk" + c.uid] = (S.bu["kk" + c.uid] || 0) + 1;
  cepEylem(() => {
    c.soh.push({ ben: 1, m: metin || q[i] }); c.q = null;
    if (!c.dolan && !c.catfish && c.yak < 25 && sans(0.05)) { u.es = u.es.filter((x) => x !== c); sayfaGeri(); return `${c.ad} eşleşmeyi kaldırdı`; }
    const iyi = t === kkTarz(c) || c.dolan || sans(0.2);
    c.yak = kis(c.yak + (iyi ? rnd(9, 14) : rnd(-2, 4)));
    c.soh.push({ m: c.dolan && c.yak >= 25 ? "Bu arada sana çok kazandıran bir şey göstereyim mi?" : sec(iyi ? KK_IYI : KK_KOTU) });
    if (c.soh.length > 24) c.soh.splice(0, c.soh.length - 24);
    if (c.dolan && c.yak >= 30) S._akDolan = c.uid;
  });
}
/* ================= Bağlantılar, yıl akışı, olaylar ================= */
telRozet = function () {
  const b = $("telBtn");
  if (!b) return;
  const n = S && !S.olu && S.tel && !(S.cep && S.cep.sessiz) ? okunmamis() + grupOkunmamis() : 0;
  b.hidden = !S || S.yas < 12 || !!S.hapis;
  const r = b.querySelector(".sayi");
  r.textContent = n > 9 ? "9+" : n; r.hidden = !n;
};
const _etkinlikCep = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkinlikCep();
  if (telefonVar()) r.h += bolum("Çevren", satir({ a: "Telefonun", d: `Laklak, Karecik, Meydan${S.yas >= 18 ? `, ${UYG_AD}` : ""}`, f: () => cepAc() }));
  return r;
};
YIL_KANCA.push(() => {
  if (S.borsa && S.yas >= 17) { const c = cepHazir(); c.hb = c.hb || {}; for (const h of HISSELER) { const L = c.hb[h.id] = c.hb[h.id] || []; L.push(Math.round(hisseFiyat(h.id) * 100) / 100); if (L.length > 24) L.shift(); } }
  if (!telefonVar()) return;
  const c = cepHazir(), saat = cepSaat();
  grupYili();
  if (saat >= 7) { st("mutluluk", -2); st("zeka", -1); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 4); if (sans(0.6)) kayit(`Telefonun bu yıl ekran süreni bildirdi: günde ${String(saat).replace(".", ",")} saat. Gözlerin de bunu biliyordu.`, "kotu"); }
  if (c.model !== "eski" && sans(0.06)) { c.model = c.model === "ust" ? "iyi" : c.model === "iyi" ? "orta" : "eski"; kayit("Telefonun artık yeni güncellemeleri almıyor; yanındaki modeller seni geçti."); }
});
const tlP = () => kisi(S._tlP);
OLAYLAR.push(
  { id: "tl-ilk", w: 60, k: (s) => telefonVar() && s.yas <= 13 && !s._tlIlk, b: "İlk telefonun", m: () => { S._tlIlk = 1; cepHazir(); return `Sonunda oldu: ailen sana ilk telefonunu aldı, ${cepModel().ad}. "Derslerini aksatırsan geri alırız" dediler.`; }, s: [
    { a: "Hemen Laklak'ı kur", f: () => { st("mutluluk", 6); canli("arkadas").slice(0, 2).forEach((p) => yakin(p, 4)); return "İlk mesajın \"asdfgh\" oldu. Arkadaşların cevap verdi: \"Hoş geldin!\""; } },
    { a: "Annene ve babana teşekkür mesajı at", f: () => { [...canli("anne"), ...canli("baba")].forEach((p) => yakin(p, 7)); st("mutluluk", 5); return "Yan odadan bir gülme sesi geldi. Mesajını hâlâ saklıyorlar."; } },
    { a: "Bütün oyunları indir", f: () => { st("mutluluk", 7); if (S.okul && S.okul.notu) S.okul.notu = kis(S.okul.notu - 4); return "Hafıza ilk gün doldu. Matematik sınavı ertesi gündü."; } },
  ] },
  { id: "tl-dustu", w: 1.4, k: () => telefonVar() && S.cep && !S.cep.kirik, b: "Telefonun düştü", m: "Telefon elinden kaydı ve ekranının üstüne düştü. Yerden kaldırmadan önce bir an bekledin.", s: [
    { a: "Çevir ve bak", f: () => { if (sans(0.6)) { S.cep.kirik = 1; st("mutluluk", -4); return { m: "Ekran örümcek ağı gibi çatlamış. Yine de çalışıyor.", t: "kotu" }; } st("mutluluk", 3); return "Tek bir çizik bile yok! O gün her şey yolunda gitti."; } },
    { a: "Bakmadan telefoncuya götür", d: "Ücretli", f: () => { para(-fx(1500)); return "Telefoncu \"Bir şeyi yok\" dedi ve muayene ücreti aldı."; } },
  ] },
  { id: "tl-gasp", w: 0.7, k: (s) => telefonVar() && s.yas >= 14 && s.cep && s.cep.model !== "eski", b: "Telefonun çalındı", m: "Kalabalık otobüsten indin. Cebin boş. Telefonun yok.", s: [
    { a: "Uzaktan kilitle ve polise git", f: () => { S.bu.gasp = 1; if (sans(0.35)) return { m: "Polis iki gün sonra telefonunu bir pazarda buldu. Kılıfı değiştirmişler, o kadar.", t: "iyi" }; S.cep.model = "eski"; st("mutluluk", -5); return "Telefon bulunamadı. Çekmecedeki eski telefona döndün."; } },
    { a: "Numaranı ara", f: () => { if (sans(0.25)) { st("mutluluk", 5); S.karma = (S.karma || 0) + 1; return { m: "Bir teyze açtı: \"Evladım, koltukta kalmış.\" Çalınmamış, düşürmüşsün.", t: "iyi" }; } S.cep.model = "eski"; st("mutluluk", -6); return "Bir kez çaldı, sonra kapandı. Çekmecedeki eski telefona döndün."; } },
  ] },
  { id: "tl-yanlis", w: 1.8, k: (s) => telefonVar() && s.yas >= 15 && grupVar("aile") && canli("arkadas").length, b: "Yanlış grup", m: () => { const p = sec(canli("arkadas")); S._tlP = p.id; return `${ek(p.ad, "e")} yazdığın şikâyet dolu mesajı yanlışlıkla "${GRUP_AD.aile}" grubuna attın: "Bizimkiler yine üstüme geliyor, bunaldım."`; }, s: [
    { a: "Hemen sil", f: () => { if (sans(0.5)) return "Sildin. \"Bu mesaj silindi\" yazısı kaldı ama kimse sormadı."; const u = grupUye("aile")[0]; yakin(u, -6); return `${u.ad} çoktan okumuştu: "Üstüne mi geliyormuşuz?"`; } },
    { a: "Açık açık konuş", f: () => { const u = grupUye("aile"); if (sans(0.6)) { u.forEach((p) => yakin(p, 5)); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 6); return "O akşam uzun bir konuşma oldu. Bazı kazalar iyi ki olur."; } u.forEach((p) => yakin(p, -4)); return "Grupta üç saat süren sessizliği kimse bozmadı."; } },
    { a: "\"Dizi repliği o\" de", f: () => { st("mutluluk", 1); return "Kimse inanmadı ama herkes inanmış gibi yaptı."; } },
  ] },
  { id: "tl-eski-begen", w: 1.6, k: (s) => telefonVar() && s.yas >= 16 && canli("eski").length, b: "Gece üçte", m: () => { const p = sec(canli("eski")); S._tlP = p.id; return `Uyku tutmadı; ${ek(p.ad, "in")} Karecik profilinde yıllar öncesine indin. Parmağın kaydı ve üç yıllık bir fotoğrafı beğendin.`; }, s: [
    { a: "Beğeniyi geri çek, telefonu fırlat", f: () => { const p = tlP(); if (sans(0.5)) { yakin(p, 2); return `Sabah bir mesaj: "Uykun mu kaçtı?" ${p.ad} görmüş.`; } return "Kalbin ağzında uyudun. Sabah hiçbir bildirim yoktu."; } },
    { a: "Bir mesaj da at", f: () => { const p = tlP(), es = canli("es")[0] || canli("sevgili")[0]; yakin(p, 9); if (es && sans(0.45)) { yakin(es, -14); return { m: `${p.ad} ile sabaha kadar yazıştınız. ${es.ad} ekranın ışığına uyandı.`, t: "kotu" }; } return `${p.ad} ile eski günleri konuştunuz. İkiniz de "Keşke" demediniz ama ikiniz de düşündünüz.`; } },
  ] },
  { id: "tl-sizdi", w: 1.2, k: (s) => telefonVar() && s.yas >= 14 && canli("arkadas").length >= 2, b: "Ekran görüntüsü", m: () => { const L = canli("arkadas").slice().sort(() => Math.random() - 0.5); S._tlP = L[0].id; S._tlQ = L[1].id; return `${L[1].ad}, senin ${L[0].ad} hakkında yazdıklarının ekran görüntüsünü ona göndermiş. ${L[0].ad} şimdi "Yazıyor…"`; }, s: [
    { a: "Özür dile", f: () => { const p = tlP(), q = kisi(S._tlQ); yakin(q, -12); if (sans(0.6)) { yakin(p, 3); return `${p.ad} "Yüzüme söyleseydin keşke" dedi. Söyledin. Aranız düzeldi.`; } yakin(p, -12); return `${p.ad} okudu ama cevap vermedi.`; } },
    { a: "\"Montaj o\" de", f: () => { const p = tlP(); if (sans(0.35)) return `${p.ad} inanmak istedi ve inandı.`; yakin(p, -18); return { m: `${p.ad} sana kendi telefonundaki aslını gösterdi. Rezil oldun.`, t: "kotu" }; } },
    { a: "Gönderenle hesaplaş", f: () => { const q = kisi(S._tlQ); yakin(q, -20); if (q.yakinlik < 20 && sans(0.4)) dusmanYap(q, "ekran görüntüsü yüzünden kavga ettiniz"); return `${q.ad} "Bilmesi gerekiyordu" dedi. Belki de haklıydı.`; } },
  ] },
  { id: "tl-uyudun-mu", w: 1.4, k: (s) => telefonVar() && s.yas >= 18 && canli("eski").some((p) => p.yas >= 18), b: "\"Uyudun mu?\"", m: () => { const p = sec(canli("eski").filter((x) => x.yas >= 18)); S._tlP = p.id; return `Saat gece bir buçuk. Laklak'ta ${ek(p.ad, "den")} bir mesaj: "Uyudun mu?"`; }, s: [
    { a: "Cevap yazma", f: () => { st("mutluluk", 1); return "Ekranı ters çevirdin. Sabah mesaj silinmişti."; } },
    { a: "\"Uyumadım\" yaz", f: () => { const p = tlP(), es = canli("es")[0] || canli("sevgili")[0]; yakin(p, 12); if (es) { yakin(es, -4); return `${p.ad} ile yarım saat yazıştınız. Sonra ${es.ad} aklına geldi ve telefonu kapattın.`; } st("mutluluk", 3); return `${p.ad}: "Seni düşünüyordum." Belki de bitmemiştir. Kişi sayfasından barışmayı deneyebilirsin.`; } },
    { a: "Engelle", f: () => { const p = tlP(); yakin(p, -20); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 3); return `${ek(p.ad, "i")} engelledin. Tuhaf bir hafiflik geldi.`; } },
  ] },
);
