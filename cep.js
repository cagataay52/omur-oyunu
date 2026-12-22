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
const cepKullan = () => { S.bu.ekran = (S.bu.ekran || 0) + 1; };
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
const cepSekme = {};
function cepSekmeler(uyg, L) {
  const s = L.some((x) => x[0] === cepSekme[uyg]) ? cepSekme[uyg] : L[0][0];
  cepSekme[uyg] = s;
  return `<div class="sekmeler" role="tablist">${L.map(([id, ad]) => `<button class="sekme${id === s ? " on" : ""}" role="tab" aria-selected="${id === s}" data-a="${act(() => { cepSekme[uyg] = id; sayfaCiz(); })}">${esc(ad)}</button>`).join("")}</div>`;
}

/* ================= Ana ekran ================= */
const CEP_UYG = [
  { id: "laklak", ad: "Laklak", ik: "sohbet", r: ["#2fd6a3", "#0b8f7a"], yas: 12, dok: 1, f: () => telefonSayfasi, n: () => okunmamis() + grupOkunmamis() },
  { id: "karecik", ad: "Karecik", ik: "kare", r: ["#b79bff", "#6a3fd6"], yas: 13, dok: 1, f: () => karecikSayfasi, n: () => 0 },
  { id: "kalp", ad: "Kalp Kalbe", ik: "kalp", r: ["#ff6f91", "#c2255c"], yas: 18, dok: 1, f: () => uygSayfasi, n: () => (S.ask && S.ask.uyg ? S.ask.uyg.es.filter((c) => !c.soh && !c.yak).length : 0) },
  { id: "meydan", ad: "Meydan", ik: "megafon", r: ["#6f8cff", "#3446c4"], yas: 13, dok: 1, f: () => meydanSayfasi, n: () => 0 },
  { id: "banka", ad: "Banka", ik: "banka", r: ["#f2c14e", "#b97a10"], yas: 18, f: () => bankaSayfasi },
  { id: "borsa", ad: "Borsa", ik: "grafik", r: ["#4ade80", "#15803d"], yas: 18, f: () => borsaSayfasi },
  { id: "haber", ad: "Haberler", ik: "liste", r: ["#94a3b8", "#475569"], yas: 12, f: () => gundemSayfasi },
  { id: "is", ad: "İş Bul", ik: "canta", r: ["#38bdf8", "#0369a1"], yas: 15, f: () => { SEKME.kariyer = "ilan"; return kariyerSayfasi; } },
  { id: "saglik", ad: "Sağlık", ik: "nabiz", r: ["#fb7185", "#be123c"], yas: 12, f: () => bedenSayfasi },
  { id: "galeri", ad: "Galeri", ik: "resim", r: ["#4fd8e8", "#0e7490"], yas: 12, f: () => galeriSayfasi },
  { id: "oyun", ad: "Oyunlar", ik: "zar", r: ["#fbbf24", "#d97706"], yas: 12, f: () => cepOyunSayfasi },
  { id: "ayar", ad: "Ayarlar", ik: "disli", r: ["#a1a1aa", "#52525b"], yas: 12, f: () => cepAyarSayfasi },
];
Object.assign(SIMGE, {
  megafon: '<path d="M4 10v4h3.5l8 4.5v-13L7.5 10zM18.5 9.5a4 4 0 0 1 0 5M8 14.5l1.4 5h2.4l-1-4"/>',
  kare: '<rect x="4" y="4" width="9.4" height="9.4" rx="2"/><rect x="16.2" y="4" width="3.8" height="9.4" rx="1.5"/><rect x="4" y="16.2" width="9.4" height="3.8" rx="1.5"/><rect x="16.2" y="16.2" width="3.8" height="3.8" rx="1.5" fill="currentColor"/>',
  nabiz: '<path d="M3.5 12.5h4l2-5 4 10 2.4-5h4.6"/>',
  resim: '<rect x="3.8" y="4.8" width="16.4" height="14.4" rx="3"/><path d="M4.5 16.5l4.6-4.6 3.6 3.6 2.6-2.4 4.4 4"/><circle cx="15.4" cy="9" r="1.4"/>',
  disli: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.8v2.6M12 17.6v2.6M3.8 12h2.6M17.6 12h2.6M6.2 6.2l1.9 1.9M15.9 15.9l1.9 1.9M17.8 6.2l-1.9 1.9M8.1 15.9l-1.9 1.9"/>',
});
const cepIk = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad] || SIMGE.yildiz}</svg>`;
function cepUygAc(u) {
  if (S.yas < u.yas) { tost(`${u.ad} ${u.yas} yaşında açılır`, "sade"); return; }
  cepKullan(); sayfaAc(u.f());
}
function cepDugme(u) {
  const kilit = S.yas < u.yas, n = !kilit && u.n && !cepHazir().sessiz ? u.n() : 0;
  return `<button class="cep-uyg${kilit ? " kilit" : ""}" data-a="${act(() => cepUygAc(u))}" aria-label="${esc(u.ad)}${n ? `, ${n} yeni` : ""}"><i style="background:linear-gradient(150deg,${u.r[0]},${u.r[1]})">${cepIk(u.ik)}${n ? `<em>${n > 9 ? "9+" : n}</em>` : ""}</i><span>${esc(u.ad)}</span></button>`;
}
function telefonAna() {
  const c = cepHazir(), B = [];
  if (!c.sessiz) {
    const gor = new Set();
    for (const m of S.tel.m.filter((x) => !x.ok).reverse()) { const k = sohbetAnahtar(m); if (gor.has(k) || B.length >= 3) continue; gor.add(k); const b = sohbetBaslik(k); B.push([b.ad, m.m, "laklak", () => { sayfaAc(telefonSayfasi); sayfaAc(() => sohbetSayfasi(k)); }]); }
    for (const g of ["aile", "ark"]) if (B.length < 3 && c.gr[g] && c.gr[g].yeni) B.push([GRUP_AD[g], c.gr[g].L.slice(-1)[0].m, "laklak", () => { sayfaAc(telefonSayfasi); sayfaAc(() => grupSohbet(g)); }]);
  }
  const renk = (id) => { const u = CEP_UYG.find((x) => x.id === id); return `linear-gradient(150deg,${u.r[0]},${u.r[1]})`; };
  const h = `<div class="cep-ekran${c.kirik ? " kirik" : ""}" style="background:${CEP_DUVAR[c.duvar][1]}">
    <div class="cep-durum"><span>${S.dogum + S.yas}</span><span class="cep-pil" aria-hidden="true"><i style="width:${c.model === "eski" ? 24 : 78}%"></i></span></div>
    <div class="cep-saat"><b>${S.yas} yaş</b><span>${esc(S.sehir)} · ekran süren günde ${String(cepSaat()).replace(".", ",")} saat</span></div>
    <div class="cep-bild">${B.length ? B.map(([a, m, u, f]) => `<button class="cep-b" data-a="${act(f)}"><i style="background:${renk(u)}">${cepIk("sohbet")}</i><span><b>${esc(a)}</b><small>${esc(m)}</small></span></button>`).join("") : `<p>${c.sessiz ? "Bildirimler sessizde" : "Yeni bildirim yok"}</p>`}</div>
    <div class="cep-izgara">${CEP_UYG.filter((u) => !u.dok).map(cepDugme).join("")}</div>
    <div class="cep-dok">${CEP_UYG.filter((u) => u.dok).map(cepDugme).join("")}</div>
  </div>${c.kirik ? `<p class="not">Ekranın çatlak. Ayarlar'dan tamir ettirebilirsin.</p>` : ""}`;
  return { b: "Telefonun", h, cls: "cep" };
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
function grupSohbet(g) {
  const G = cepHazir().gr[g];
  if (!G) return telefonSayfasi();
  G.yeni = false;
  let h = `<div class="sohbet-bas"><span class="grup-av">${grupUye(g).slice(0, 3).map((p) => `<span class="mini">${kisiAvatar(p)}</span>`).join("")}</span><div><b>${GRUP_AD[g]}</b><small>${esc(grupUye(g).map((p) => p.ad).join(", "))} ve sen</small></div></div><div class="balonlar">`, y = null;
  for (const m of G.L) {
    if (m.y !== y) { y = m.y; h += `<div class="tarih-ayr"><span>${y} yaş · ${S.dogum + y}</span></div>`; }
    const p = m.k && kisi(m.k);
    h += m.not ? `<div class="balon-not">${esc(m.m)}</div>` : `<div class="balon ${m.ben ? "giden" : "gelen"}">${m.ben ? "" : `<b class="kimden">${esc(p ? p.ad : "Eski üye")}</b>`}${esc(m.m)}</div>`;
  }
  h += "</div>";
  const k = !G.c && GRUP_KONU.find((x) => x.id === G.konu);
  const u = (G.u || []).map(kisi);
  if (k && !S.olu && telefonVar() && u.every((p) => p && p.canli)) h += `<div class="cevaplar">${k.s.map((s) => `<button class="cevap" data-a="${act(() => { if (G.c) return; G.c = true; cepEylem(() => { G.L.push({ y: S.yas, ben: 1, m: s.a }); for (const [i, m] of s.f(u)) G.L.push({ y: S.yas, k: G.u[i], m }); }); })}">${esc(s.a)}</button>`).join("")}</div>`;
  telRozet();
  return { b: "Grup", h, cls: "laklak", bagla: altaKay };
}
const altaKay = (el) => { const g = el.querySelector(".gov"); if (g) g.scrollTop = g.scrollHeight; };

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
const yazHakki = (p) => 2 - (S.bu["tly" + p.id] || 0);
function yazmaya(p, y) {
  if (yazHakki(p) <= 0) return;
  S.bu["tly" + p.id] = (S.bu["tly" + p.id] || 0) + 1;
  cepEylem(() => { const d = y.f(p); S.tel.m.push({ id: ++S.tel.nid, sab: "", kim: p.id, y: S.yas, m: "", ben: y.a, ok: true, c: null, d: d || null, sessiz: !d, bitti: true }); if (S.tel.m.length > 300) S.tel.m.shift(); });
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
const cepYazi = (m) => `${m.ben ? `<div class="balon giden">${esc(m.ben)}</div>` : ""}${m.not ? `<div class="tarih-ayr"><span>${esc(m.not)}</span></div>` : ""}${m.m ? `<div class="balon gelen">${esc(m.m)}</div>` : ""}${m.c != null && m.sec ? `<div class="balon giden">${esc(m.sec[m.c])}</div>` : ""}${m.d ? `<div class="balon gelen">${esc(m.d)}</div>` : ""}${m.sessiz ? `<div class="balon-not">Görüldü</div>` : ""}${m.c == null && m.sec && m.bitti ? `<div class="balon-not">Cevap vermedin</div>` : ""}`;

telefonSayfasi = function () {
  const c = cepHazir();
  let h = cepSekmeler("laklak", [["sohbet", "Sohbetler"], ["durum", "Durum"], ["kisi", "Kişiler"]]);
  const sk = cepSekme.laklak;
  if (sk === "durum") return { b: "Laklak", h: h + durumIc(), cls: "laklak" };
  if (sk === "kisi") {
    const L = cepKisiler().sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
    h += L.length ? `<div class="liste">${L.map((p) => satir({ sol: `<span class="mini">${kisiAvatar(p)}</span>`, a: `${p.ad} ${p.soyad}`, d: iliskiAd(p), ek: bar(p.yakinlik, "yak"), f: () => sayfaAc(() => sohbetSayfasi("p" + p.id)) })).join("")}</div>` : `<p class="not">Rehberin boş.</p>`;
    return { b: "Laklak", h, cls: "laklak" };
  }
  const gr = new Map();
  for (const m of S.tel.m) { const k = sohbetAnahtar(m); if (!gr.has(k)) gr.set(k, []); gr.get(k).push(m); }
  const sira = [...gr.entries()].sort((a, b) => b[1][b[1].length - 1].id - a[1][a[1].length - 1].id);
  const G = ["aile", "ark"].filter((g) => c.gr[g] && grupVar(g));
  if (!sira.length && !G.length) return { b: "Laklak", h: h + `<p class="not">Henüz mesaj yok. Kişiler sekmesinden birine sen yazabilirsin.</p>`, cls: "laklak" };
  h += `<p class="not">Cevapsız bıraktığın mesajlar seneye kırgınlık olarak döner.</p><div class="liste sohbetler">${G.map((g) => { const x = c.gr[g], s = x.L[x.L.length - 1], p = s.k && kisi(s.k); return satir({ sol: `<span class="grup-av">${grupUye(g).slice(0, 2).map((q) => `<span class="mini">${kisiAvatar(q)}</span>`).join("")}</span>`, ik: false, a: GRUP_AD[g], d: `${s.ben ? "Sen: " : p ? p.ad + ": " : ""}${s.m}`, r: x.yeni ? "1" : "Grup", cls: `sohbet${x.yeni ? " yeni" : ""}`, f: () => sayfaAc(() => grupSohbet(g)) }); }).join("")}${sira.map(([k, ms]) => {
    const b = sohbetBaslik(k), son = ms[ms.length - 1], yeni = ms.filter((m) => !m.ok).length, bekl = ms.some((m) => !m.bitti && m.c == null && m.sec);
    return satir({ sol: b.av, ik: false, a: b.ad, d: sonMetin(son), r: yeni ? String(yeni) : `${son.y} yaş`, cls: `sohbet${yeni ? " yeni" : ""}${bekl ? " bekliyor" : ""}`, f: () => sayfaAc(() => sohbetSayfasi(k)) });
  }).join("")}</div>`;
  return { b: "Laklak", h, cls: "laklak" };
};
sohbetSayfasi = function (k) {
  const ms = S.tel.m.filter((m) => sohbetAnahtar(m) === k);
  ms.forEach((m) => (m.ok = true));
  const b = sohbetBaslik(k), p = b.p, yaz = p && p.canli && cepKisiler().includes(p) && telefonVar();
  let h = `<div class="sohbet-bas">${b.av}<div><b>${esc(b.ad)}</b><small>${esc(b.alt)}</small></div>${yaz ? `<button class="btn kucuk ara" data-a="${act(() => sesliAra(p))}" ${S.bu["tla" + p.id] ? 'aria-disabled="true"' : ""}>${S.bu["tla" + p.id] ? "Arandı" : "Ara"}</button>` : ""}</div><div class="balonlar">`;
  let y = null;
  for (const m of ms) { if (m.y !== y) { y = m.y; h += `<div class="tarih-ayr"><span>${y} yaş · ${S.dogum + y}</span></div>`; } h += cepYazi(m); }
  if (!ms.length) h += `<p class="not">Henüz yazışmadınız.</p>`;
  h += "</div>";
  const acik = ms.find((m) => !m.bitti && m.c == null && m.sec);
  if (acik && !S.olu) h += `<div class="cevaplar">${acik.sec.map((a, i) => `<button class="cevap" data-a="${act(() => { cepKullan(); cevapla(acik, i); })}">${esc(a)}</button>`).join("")}</div>`;
  else if (yaz) h += yazHakki(p) > 0 ? `<div class="cevaplar yaz">${YAZ.filter((x) => safe(() => x.k(p))).slice(0, 6).map((x) => `<button class="cevap" data-a="${act(() => yazmaya(p, x))}">${esc(x.a)}</button>`).join("")}</div>` : `<p class="not">Bu yıl ${esc(p.ad)} ile yeterince yazıştınız.</p>`;
  kaydet(); ciz();
  return { b: "Laklak", h, cls: "laklak", bagla: altaKay };
};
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
function durumIc() {
  const D = durumHazir();
  const kart = (av, ad, m, r, dug) => `<div class="durum" style="background:linear-gradient(150deg,${DURUM_RENK[r]})"><div class="durum-kim"><span class="mini">${av}</span><b>${esc(ad)}</b></div><p>${esc(m)}</p>${dug}</div>`;
  let h = D.ben ? kart(avatar(S.gor, S.yas, S.cins), "Senin durumun", D.ben, 1, "") : bolum("Durum paylaş", DURUM_YAZ.map((x) => satir({ a: x.a, d: `"${x.m}"`, ik: false, f: () => { if (D.ben) return; D.ben = x.m; cepEylem(x.f); } })).join(""));
  h += `<h3>Son durumlar</h3>` + (D.L.map((x) => { const p = kisi(x.p); return p && p.canli ? kart(kisiAvatar(p), p.ad, x.m, x.r, `<button class="btn kucuk" data-a="${act(() => { if (x.k) return; x.k = 1; cepEylem(() => { yakin(p, 1); if (p.gonul && p.gonul.his) p.gonul.kim = kis(p.gonul.kim + 1); }); })}" ${x.k ? 'aria-disabled="true"' : ""}>${x.k ? "Kalp gönderdin" : "Kalp gönder"}</button>`) : ""; }).join("") || `<p class="not">Kimse durum paylaşmamış.</p>`);
  return h;
}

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
    c.gon.push({ y: S.yas, s: id, n: beg }); if (c.gon.length > 24) c.gon.shift();
    if (id === "cift") { yakin(es, 4); canli("eski").slice(0, 2).forEach((p) => yakin(p, -2)); return `${es.ad} ile fotoğrafınız ${binlik(beg)} beğeni aldı. ${es.ad} onu hemen profil resmi yaptı.`; }
    if (id === "cocuk") { yakin(ufak, 2); return `${ek(ufak.ad, "in")} fotoğrafı ${binlik(beg)} beğeni aldı. Bütün akrabalar "Kime benziyor?" tartışmasına girdi.`; }
    return `${a} fotoğrafın ${binlik(beg)} beğeni aldı; +${binlik(n)} takipçi.`;
  } })).concat([{ a: "Vazgeç" }]) });
}
function karecikSayfasi() {
  if (S.yas < 13) return { b: "Karecik", h: `<p class="not">Karecik 13 yaşında açılır.</p>` };
  let h = cepSekmeler("karecik", [["akis", "Akış"], ["profil", "Profilin"]]);
  h += `<button class="btn ana kare-ekle" data-a="${act(karePaylas)}">Fotoğraf paylaş</button>`;
  if (cepSekme.karecik === "akis") h += akisHazir().map((x) => {
    const p = x.p && kisi(x.p);
    if (x.p && (!p || !p.canli)) return "";
    return `<article class="kp"><header>${p ? `<button class="kp-kim" data-a="${act(() => sayfaAc(() => kisiSayfasi(p)))}"><span class="mini">${kisiAvatar(p)}</span><span><b>${esc(p.ad)} ${esc(p.soyad)}</b><small>${esc(iliskiAd(p))}</small></span></button>` : `<div class="kp-kim"><span class="kp-sayfa">${esc(x.ad[0])}</span><span><b>${esc(x.ad)}</b><small>Takip ettiğin sayfa</small></span></div>`}</header>${karemSvg(x.s, p && x.s === "yuz" ? [p] : null)}
      <div class="kp-alt"><button class="kp-beg${x.b ? " on" : ""}" aria-pressed="${!!x.b}" data-a="${act(() => kareBegen(x))}">${cepIk("kalp")}<span>${binlik(x.n)}</span></button>${p ? `<button class="kp-beg" ${x.y ? 'aria-disabled="true"' : ""} data-a="${act(() => kareYorum(x))}">${cepIk("sohbet")}<span>${x.y ? "Yorum yaptın" : "Yorum yap"}</span></button>` : ""}</div>
      <p>${esc(x.m)}</p>${x.y ? `<p class="kp-y"><b>Sen</b> ${esc(x.y)}</p>` : ""}</article>`;
  }).join("");
  else {
    const c = cepHazir(), es = canli("es")[0] || canli("sevgili")[0], uf = canli("cocuk").find((q) => q.yas <= 12), ben = { gor: S.gor, yas: S.yas, cins: S.cins };
    const kimle = (s) => s === "yuz" ? [ben] : s === "cift" ? [ben, es].filter(Boolean) : s === "cocuk" ? [ben, uf].filter(Boolean) : null;
    h += `<div class="kr-prof"><span class="buyuk">${avatar(S.gor, S.yas, S.cins)}</span><div><b>${esc(S.ad)} ${esc(S.soyad)}${sm().tik ? " ✓" : ""}</b><small>${esc(sohretAd())}</small><div class="kr-say"><span><b>${c.gon.length}</b>gönderi</span><span><b>${binlik(S.takipci)}</b>takipçi</span></div></div></div>`;
    h += c.gon.length ? `<div class="kr-iz">${c.gon.slice().reverse().map((g) => `<div>${karemSvg(g.s, kimle(g.s))}<small>${g.y} yaş · ${binlik(g.n)}</small></div>`).join("")}</div>` : `<p class="not">Henüz bir şey paylaşmadın.</p>`;
    h += bolum("Hesabın", satir({ a: "Kanalını yönet", d: "Videolar, canlı yayın, reklam, menajer", f: () => sayfaAc(sosyalSayfasi) }));
  }
  return { b: "Karecik", h, cls: "karecik" };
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
function meydanSayfasi() {
  if (S.yas < 13) return { b: "Meydan", h: `<p class="not">Meydan 13 yaşında açılır.</p>` };
  const L = meydanHazir(), hak = 3 - (S.bu.mey || 0);
  let h = bolum("Bir şey yaz", MEY_YAZ.map((x) => satir({ a: x.a, d: x.d, ik: false, cls: x.cls, kapali: hak <= 0 ? "Bu yıl yeterince yazdın" : null, f: () => { S.bu.mey = (S.bu.mey || 0) + 1; const m = sec(x.m); yap(() => { cepKullan(); sm().paylas++; const r = x.f([1, 0.6, 0.3][S.bu.mey - 1] || 0.2); L.unshift({ ad: `${S.ad} ${S.soyad}`, m, n: rnd(5, 60) + Math.round(S.takipci * 0.02), r: 1, ben: 1 }); return r; }); } })).join(""));
  h += `<h3>Meydanda konuşulanlar</h3>` + L.map((x) => `<article class="mey"><span class="mey-av" style="background:linear-gradient(150deg,${DURUM_RENK[x.r]})">${esc(x.ad[0])}</span><div><b>${esc(x.ad)}</b><p>${esc(x.m)}</p>${x.c ? `<p class="kp-y"><b>Sen</b> ${esc(x.c)}</p>` : ""}<div class="kp-alt"><button class="kp-beg${x.b ? " on" : ""}" aria-pressed="${!!x.b}" ${x.ben ? 'aria-disabled="true"' : ""} data-a="${act(() => { if (x.b) return; x.b = 1; x.n++; cepKullan(); kaydet(); sayfaYenile(); })}">${cepIk("kalp")}<span>${binlik(x.n)}</span></button>${x.ben ? "" : `<button class="kp-beg" ${x.c ? 'aria-disabled="true"' : ""} data-a="${act(() => meydanCevap(x))}">${cepIk("sohbet")}<span>${x.c ? "Cevapladın" : "Cevapla"}</span></button>`}</div></div></article>`).join("");
  return { b: "Meydan", h, cls: "meydan" };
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
function kkCevap(c, i) {
  if (kkHak(c) <= 0 || c.q == null) return;
  const u = askD().uyg, q = KK_SORU[c.q], t = ["samimi", "esprili", "cesur"][i - 1];
  S.bu["kk" + c.uid] = (S.bu["kk" + c.uid] || 0) + 1;
  cepEylem(() => {
    c.soh.push({ ben: 1, m: q[i] }); c.q = null;
    if (!c.dolan && !c.catfish && c.yak < 25 && sans(0.05)) { u.es = u.es.filter((x) => x !== c); sayfaGeri(); return `${c.ad} eşleşmeyi kaldırdı`; }
    const iyi = t === kkTarz(c) || c.dolan || sans(0.2);
    c.yak = kis(c.yak + (iyi ? rnd(9, 14) : rnd(-2, 4)));
    c.soh.push({ m: c.dolan && c.yak >= 25 ? "Bu arada sana çok kazandıran bir şey göstereyim mi?" : sec(iyi ? KK_IYI : KK_KOTU) });
    if (c.soh.length > 24) c.soh.splice(0, c.soh.length - 24);
    if (c.dolan && c.yak >= 30) S._akDolan = c.uid;
  });
}
function kkSohbet(c) {
  const u = askD().uyg;
  if (!u || !u.es.includes(c)) return uygSayfasi();
  if (kkHak(c) > 0) kkSor(c);
  let h = `<div class="sohbet-bas"><span class="mini">${avatar(c.gor, c.yas, c.cins)}</span><div><b>${esc(c.ad)}, ${c.yas}</b><small>${c.yak >= 20 ? KK_TARZ[kkTarz(c)] : "Nasıl biri olduğunu henüz bilmiyorsun"}</small></div></div>${bar(c.yak, "yak")}<div class="balonlar">${(c.soh || []).map((m) => `<div class="balon ${m.ben ? "giden" : "gelen"}">${esc(m.m)}</div>`).join("")}</div>`;
  if (kkHak(c) > 0 && c.q != null) h += `<div class="cevaplar">${[1, 2, 3].map((i) => `<button class="cevap" data-a="${act(() => kkCevap(c, i))}">${esc(KK_SORU[c.q][i])}</button>`).join("")}</div>`;
  else h += `<p class="not">Bu yıl yeterince yazıştınız.${c.yak >= 20 ? " Buluşma teklif edebilirsin." : ""}</p>` + (c.yak >= 20 && !S.bu["ak-e" + c.uid + "b"] ? `<button class="btn ana kare-ekle" data-a="${act(() => buluşmaSor(c))}">Buluşma teklif et</button>` : "");
  return { b: UYG_AD, h, cls: "kalp", bagla: altaKay };
}

/* ================= Galeri, oyunlar, ayarlar ================= */
function galeriSayfasi() {
  const A = onemliAnlar(12);
  const h = A.length ? `<div class="galeri">${A.map((x) => `<figure><span>${olaySimgesi(x.m, x.t)}</span><figcaption><b>${x.y} yaş · ${S.dogum + x.y}</b>${esc(x.m)}</figcaption></figure>`).join("")}</div>` : `<p class="not">Galerin boş. Hayatının önemli anları burada birikecek.</p>`;
  return { b: "Galeri", h };
}
function cepOyunSayfasi() {
  return { b: "Oyunlar", h: bolum("Yüklü oyunlar", satir({ a: "Tavla oyna", d: "Zarlar konuşsun", f: () => tavlaBasla() }) + satir({ a: "Penaltı atışları", d: "Beş şut, beş kurtarış", kapali: S.bu.penalti ? "Bu yıl oynadın" : null, f: () => penaltiBasla() }) + satir({ a: "Renkli taş patlat", d: "Beş dakika diye başlar", f: () => yap(() => { const f = azal("cepoyun"); S.bu.ekran = (S.bu.ekran || 0) + 4; if (!f) { st("mutluluk", -1); return "Gözlerin yandı, parmağın ağrıdı. Bölüm 412'de kaldın."; } st("mutluluk", Math.round(3 * f)); return `Bir bakmışsın iki saat geçmiş. Bölüm ${rnd(20, 400)} geçildi.`; }) })) };
}
function cepAyarSayfasi() {
  const c = cepHazir(), m = cepModel();
  let h = `<div class="mk"><span class="etiket">Telefonun</span><b>${m.ad}</b><div class="mk-iki"><div><span>Ekran süresi</span><b>${String(cepSaat()).replace(".", ",")} saat</b></div><div><span>Ekran</span><b>${c.kirik ? "Çatlak" : "Sağlam"}</b></div></div><small>${m.d}</small></div>`;
  h += bolum("Telefon", [
    c.kirik ? satir({ a: "Ekranı tamir ettir", d: tl(fx(4000)), kapali: S.para < fx(4000) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(4000)); c.kirik = 0; return "Telefoncu ekranı yirmi dakikada değiştirdi ve sana bir kılıf daha sattı."; }) }) : "",
    satir({ a: "Duvar kâğıdını değiştir", d: CEP_DUVAR[c.duvar][0], r: "", f: () => sor({ b: "Duvar kâğıdı", m: "Ana ekranında ne olsun?", s: Object.entries(CEP_DUVAR).map(([k, x]) => ({ a: x[0], direkt: true, f: () => { c.duvar = k; kaydet(); sayfaYenile(); } })) }) }),
    satir({ a: "Bildirimleri sessize al", d: "Rozetler ve bildirimler görünmez", r: c.sessiz ? "Sessiz" : "Açık", ok: false, f: () => { c.sessiz = !c.sessiz; kaydet(); ciz(); sayfaYenile(); } }),
    satir({ a: "Dijital detoks yap", d: "Telefonu bir hafta çekmeceye koy", kapali: S.bu.detoks ? "Bu yıl yaptın" : null, f: () => yap(() => { S.bu.detoks = 1; S.bu.ekran = 0; st("mutluluk", 4); st("saglik", 1); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 8); return "Telefonu bir hafta çekmecede tuttun. İlk gün elin boşluğa gitti; son gün pencereden kuşları tanıyordun."; }) }),
  ].join(""));
  h += bolum("Yeni telefon", CEP_MODEL.filter((x) => x.n && x.id !== c.model).map((x) => satir({ a: x.ad, d: x.d, ik: false, r: tl(fx(x.n)), kapali: S.para < fx(x.n) ? "Paran yetmiyor" : null, f: () => yap(() => { para(-fx(x.n)); c.model = x.id; c.kirik = 0; st("mutluluk", x.kam > 1.2 ? 5 : 3); return `${x.ad} aldın. Koruyucu filmi hava kabarcığı bırakmadan yapıştırmayı başardın.`; }) })).join(""));
  return { b: "Ayarlar", h };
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
  if (telefonVar()) r.h += bolum("Çevren", satir({ a: "Telefonun", d: `Laklak, Karecik, Meydan${S.yas >= 18 ? `, ${UYG_AD}` : ""}`, f: () => sayfaAc(telefonAna) }));
  return r;
};
YIL_KANCA.push(() => {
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
