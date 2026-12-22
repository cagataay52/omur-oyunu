/* ÖMÜR — arkadaş ağı ve düşmanlar: çevreler (okul, iş, mahalle...), en yakın arkadaş, arkadaşların kendi hayatı,
   dedikodu ve kıskançlık, düşmanlar, barışma ve intikam. Düşmanlar S.kisiler içinde tip "dusman" olarak tutulur. */

const CEVRE_AD = { okul: "Okuldan", uni: "Üniversiteden", is: "İşten", mahalle: "Mahalleden", kogus: "Cezaevinden", sosyal: "İnternetten", gurbet: "Gurbetten" };
function cevreSimdi() {
  if (S.hapis) return "kogus";
  if (S.gurbet) return "gurbet";
  if (S.okul && ["uni", "yl", "dr"].includes(S.okul.tur)) return "uni";
  if (S.okul) return "okul";
  if (S.is && !S.is.yarim) return "is";
  return "mahalle";
}
function agHazirla(p) {
  if (p.cevre == null) p.cevre = p.kogus ? "kogus" : p.meslek === "İçerik üreticisi" ? "sosyal" : cevreSimdi();
  if (p.tanis == null) p.tanis = S.yas;
  return p;
}
const _arkadasEkleEski = arkadasEkle;
arkadasEkle = function () { const p = _arkadasEkleEski(); return agHazirla(p); };
const tanisYil = (p) => S.yas - (agHazirla(p).tanis ?? S.yas);
const kankaMi = (p) => p.tip === "arkadas" && p.canli && p.kanka;
const dusmanlar = () => canli("dusman");

const _iliskiAdAg = iliskiAd;
iliskiAd = function (p) {
  if (p && p.tip === "dusman") return p.rakip ? "Ezeli rakibin" : "Düşmanın";
  if (p && p.tip === "arkadas" && p.kanka) return "En yakın arkadaşın";
  if (p && p.tip === "arkadas") return `${CEVRE_AD[agHazirla(p).cevre] || ""} arkadaşın`.trim().replace(/^./, (c) => c.toLocaleUpperCase("tr"));
  return _iliskiAdAg(p);
};

function dusmanYap(p, neden) {
  if (!p) return null;
  p.tip = "dusman"; p.canli = true; p.neden = neden; p.kin = rnd(55, 85); p.kanka = false;
  p.yakinlik = Math.min(p.yakinlik, 10);
  kayit(`${p.ad} ${p.soyad} artık düşmanın: ${neden}.`, "kotu");
  return p;
}
function yeniDusman(neden, o = {}) {
  const p = kisiEkle({ tip: "dusman", yas: Math.max(8, S.yas + rnd(-4, 6)), yakinlik: rnd(2, 10), ...o });
  p.neden = neden; p.kin = rnd(50, 80);
  agHazirla(p);
  return p;
}

/* ---------- İlişkiler sayfası: kanka ve düşmanlarla ---------- */
iliskiSayfasi = function () {
  const grup = (b, ps) => bolum(b, ps.map((p) => satir({ sol: `<span class="mini">${kisiAvatar(p)}</span>`, a: `${p.ad}${p.tip === "pet" ? "" : " " + p.soyad}${p.kanka ? " ★" : ""}${p.tip === "arkadas" && p.gonul && (p.gonul.his || p.gonul.fwb) ? " ♥" : ""}`, d: `${iliskiAd(p)} · ${p.canli ? (p.yas ? p.yas + " yaşında" : "birkaç aylık") : "vefat etti"}`, ek: p.canli ? bar(p.tip === "dusman" ? p.kin : p.yakinlik, p.tip === "dusman" ? "stres" : "yak") : "", cls: p.canli ? "" : "soluk", f: () => sayfaAc(() => kisiSayfasi(p)) })).join(""));
  const ps = S.kisiler;
  let h = "";
  h += grup("Ailen", ps.filter((p) => ["anne", "baba", "kardes"].includes(p.tip)));
  h += grup("Aşk", ps.filter((p) => ["sevgili", "es"].includes(p.tip) && p.canli).concat(ps.filter((p) => p.tip === "es" && !p.canli)));
  h += grup("Çocukların", ps.filter((p) => p.tip === "cocuk"));
  const ark = ps.filter((p) => p.tip === "arkadas").map(agHazirla).sort((a, b) => (b.kanka ? 1 : 0) - (a.kanka ? 1 : 0) || (b.canli ? 1 : 0) - (a.canli ? 1 : 0) || b.yakinlik - a.yakinlik);
  if (ark.filter((p) => p.canli).length >= 2) h += bolum("Arkadaş grubun", satir({ a: "Arkadaşlarını bir araya topla", d: `${ark.filter((p) => p.canli).length} arkadaş · yemek, doğum günü, tatil`, f: () => sayfaAc(grupSayfasi) }));
  h += grup("Arkadaşların", ark);
  h += grup("Düşmanların", dusmanlar());
  h += grup("Evcil hayvanların", ps.filter((p) => p.tip === "pet"));
  h += grup("Eskiler", ps.filter((p) => p.tip === "eski" && p.canli).slice(-6));
  if (!h) h = '<p class="not">Kimse yok.</p>';
  return { b: "İlişkiler", h };
};

/* ---------- Kişi sayfası: arkadaş ve düşman eylemleri ---------- */
const _kisiSayfasiAg = kisiSayfasi;
kisiSayfasi = function (p) {
  if (p && p.tip === "dusman" && S.kisiler.includes(p)) return dusmanSayfasi(p);
  const r = _kisiSayfasiAg(p);
  if (!p || p.tip !== "arkadas" || !p.canli || !S.kisiler.includes(p)) return r;
  agHazirla(p);
  const k = "ag" + p.id;
  const E = [];
  if (S.yas >= 14) E.push(satir({ a: "Sırrını anlat", d: "Güven ister", kapali: S.bu[k + "sr"] ? "Bu yıl anlattın" : null, f: () => yap(() => { S.bu[k + "sr"] = 1; if (sans(0.15 + (100 - p.yakinlik) / 250)) { yakin(p, -10); st("mutluluk", -6); p.sirdas = false; p.dedikodu = (p.dedikodu || 0) + 1; return { m: `Anlattığın şeyi bir hafta sonra ortak bir tanıdıktan duydun. ${p.ad} sırrını tutmamış.`, t: "kotu" }; } yakin(p, 9); p.sirdas = true; if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 5); return `${ek(p.ad, "e")} kimseye anlatmadığın bir şeyi anlattın. Dinledi, yargılamadı.`; }) }));
  if (S.yas >= 18 && p.yas >= 18) E.push(satir({ a: "Borç iste", d: tl(fx(20000)), kapali: S.bu[k + "br"] ? "Bu yıl istedin" : null, f: () => yap(() => { S.bu[k + "br"] = 1; if (sans(0.2 + p.yakinlik / 160)) { para(fx(20000)); p.alacak = (p.alacak || 0) + fx(20000); yakin(p, -3); return `${p.ad} hiç düşünmeden ${tl(fx(20000))} gönderdi: "Ne zaman olursa."`; } yakin(p, -5); return `${p.ad} \"Şu an ben de sıkışığım\" dedi.`; }) }));
  if (p.alacak) E.push(satir({ a: "Borcunu öde", d: tl(p.alacak), kapali: S.para < p.alacak ? "Paran yetmiyor" : null, f: () => yap(() => { para(-p.alacak); p.alacak = 0; yakin(p, 6); return `${ek(p.ad, "e")} borcunu ödedin; bir de tatlı götürdün.`; }) }));
  if (S.yas >= 16) E.push(satir({ a: "Birlikte bir hafta sonu kaçamağı", d: tl(fx(8000)), kapali: S.para < fx(8000) ? "Paran yetmiyor" : S.bu[k + "hk"] ? "Bu yıl gittiniz" : null, f: () => yap(() => { S.bu[k + "hk"] = 1; para(-fx(8000)); yakin(p, 12); st("mutluluk", 5); return `${p.ad} ile ${sec(["Kapadokya'ya", "Şirince'ye", "Bozcaada'ya", "Sapanca'ya", "Kaş'a"])} gittiniz. ${sec(["Sabaha kadar konuştunuz.", "Arabada aynı şarkıları bağıra bağıra söylediniz.", "Yolda kaybolup bir köyde misafir kaldınız."])}`; }) }));
  if (!p.kanka && p.yakinlik >= 80 && tanisYil(p) >= 4 && !canli("arkadas").some((x) => x.kanka)) E.push(satir({ a: "En yakın arkadaşın olsun", d: "Kankanı ilan et", f: () => yap(() => { p.kanka = true; yakin(p, 8); st("mutluluk", 4); return `${ek(p.ad, "e")} "Sen benim kardeşimsin" dedin. Gözleri doldu.`; }) }));
  if (!E.length) return r;
  return { b: r.b, h: r.h + bolum("Arkadaşlık", E.join("")) + (p.sirdas || tanisYil(p) ? `<p class="not">${tanisYil(p) ? `${tanisYil(p)} yıldır tanışıyorsunuz. ` : ""}${p.sirdas ? "Sırlarını biliyor." : ""}</p>` : "") };
};
function dusmanSayfasi(p) {
  const k = "dm" + p.id;
  const E = [];
  E.push(satir({ a: "Barışmayı dene", d: p.kin >= 70 ? "Zor görünüyor" : "Belki artık zamanı geldi", kapali: S.bu[k + "bar"] ? "Bu yıl denedin" : null, f: () => yap(() => { S.bu[k + "bar"] = 1; if (sans(0.12 + (100 - p.kin) / 160 + S.karma / 400)) { p.tip = "arkadas"; p.yakinlik = rnd(35, 50); p.kin = 0; p.eskiDusman = true; S.karma += 3; st("mutluluk", 8); return { m: `${p.ad} ile oturup konuştunuz. "İkimiz de çok gençtik" dedi. El sıkıştınız; artık arkadaşsınız.`, t: "iyi" }; } p.kin = kis(p.kin + 5); return `${p.ad} uzattığın eli sıkmadı. "Unutmadım" dedi.`; }) }));
  E.push(satir({ a: "Yüzleş", d: "Ne düşündüğünü yüzüne söyle", kapali: S.bu[k + "yz"] ? "Bu yıl yüzleştin" : null, f: () => yap(() => { S.bu[k + "yz"] = 1; if (sans(0.5)) { p.kin = kis(p.kin - 15); st("mutluluk", 3); return `${ek(p.ad, "e")} yıllardır içinde tuttuklarını söyledin. Bir şey çözülmedi ama hafifledin.`; } p.kin = kis(p.kin + 10); st("mutluluk", -3); return `Konuşma bağırışmaya döndü; çevredekiler sizi ayırdı.`; }) }));
  E.push(satir({ a: "Görmezden gel", d: "Kin zamanla azalır", f: () => yap(() => { p.kin = kis(p.kin - 6); S.karma += 1; return `${ek(p.ad, "i")} sokakta görünce karşı kaldırıma geçtin. İçinden "Değmez" dedin.`; }) }));
  E.push(satir({ a: "Hakkında dedikodu yay", cls: "tehlike", f: () => yap(() => { S.karma -= 3; p.kin = kis(p.kin + 12); if (sans(0.4)) { st("mutluluk", -4); canli("arkadas").slice(0, 2).forEach((x) => yakin(x, -4)); return { m: `Yaydığın dedikodunun kaynağı ortaya çıktı; ${p.ad} değil sen rezil oldun.`, t: "kotu" }; } st("mutluluk", 3); return `${p.ad} hakkında anlattıkların kısa sürede bütün çevreye yayıldı.`; }) }));
  if (S.yas >= 16) E.push(satir({ a: "Arabasının lastiklerini patlat", cls: "tehlike", f: () => yap(() => { S.karma -= 4; p.kin = kis(p.kin + 15); if (sans(0.3)) { S.sabika++; para(-fx(25000)); return { m: "Güvenlik kamerası seni çekmiş. Mala zarar vermekten ceza yedin ve tazminat ödedin.", t: "kotu" }; } st("mutluluk", 4); return `Gece yarısı ${ek(p.ad, "in")} arabasının dört lastiğini de patlattın. Sabah küfrettiğini duydun.`; }) }));
  if (S.yas >= 18) E.push(satir({ a: "Avukatla dava aç", d: `${tl(fx(40000))} · elinde delil olmalı`, kapali: S.para < fx(40000) ? "Paran yetmiyor" : S.bu[k + "dv"] ? "Davan sürüyor" : null, f: () => yap(() => { S.bu[k + "dv"] = 1; para(-fx(40000)); if (sans(0.4)) { const n = fx(rnd(50, 200) * 1000); para(n); p.kin = kis(p.kin + 10); return { m: `Mahkeme haklı buldu; ${p.ad} sana ${tl(n)} tazminat ödeyecek.`, t: "iyi" }; } return "Dava düştü. Avukatın \"Delil yetersiz\" dedi."; }) }));
  const h = `<div class="kisi"><span class="buyuk">${kisiAvatar(p)}</span><div><b>${esc(p.ad)} ${esc(p.soyad)}</b><span>${esc(iliskiAd(p))}</span><small>${p.yas} yaşında${p.neden ? ` · ${esc(p.neden)}` : ""}</small><span class="etiket">Sana duyduğu kin</span>${bar(p.kin, "stres")}</div></div>` + bolum("Ne yapacaksın?", E.join(""));
  return { b: p.ad, h };
}

/* ---------- Arkadaş grubu ---------- */
function grupSayfasi() {
  const ark = canli("arkadas").map(agHazirla);
  const cevreler = [...new Set(ark.map((p) => p.cevre))];
  const L = [];
  const ortak = (ps, d, msg, n) => yap(() => { if (n) para(-n); ps.forEach((p) => yakin(p, d + rnd(-2, 3))); st("mutluluk", 4 + Math.min(4, ps.length)); if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 5); return msg(ps); });
  const ad = (ps) => ps.length <= 3 ? ps.map((p) => p.ad).join(", ").replace(/, ([^,]*)$/, " ve $1") : `${ps.slice(0, 2).map((p) => p.ad).join(", ")} ve ${ps.length - 2} kişi daha`;
  for (const c of cevreler) {
    const ps = ark.filter((p) => p.cevre === c);
    if (ps.length < 2) continue;
    L.push(satir({ a: `${CEVRE_AD[c] || "Eski"} arkadaşlarınla buluş`, d: ad(ps), kapali: S.bu["grp" + c] ? "Bu yıl buluştunuz" : null, f: () => { S.bu["grp" + c] = 1; ortak(ps, 7, (l) => `${ad(l)} ile ${sec(["bir meyhanede eski günleri andınız", "bir kahvaltıda saatlerce güldünüz", "halı sahada maç yapıp sonra çay içtiniz", "birinin evinde oyun gecesi yaptınız"])}.`); } }));
  }
  if (ark.length >= 3) L.push(satir({ a: "Doğum günü partisi ver", d: `${tl(fx(15000))} · herkes gelir`, kapali: S.bu.dgp ? "Bu yıl verdin" : S.para < fx(15000) ? "Paran yetmiyor" : null, f: () => { S.bu.dgp = 1; const gelen = ark.filter((p) => sans(0.35 + p.yakinlik / 140)); if (!gelen.length) { yap(() => { para(-fx(15000)); st("mutluluk", -10); return { m: "Pastayı aldın, balonları şişirdin. Kimse gelmedi.", t: "kotu" }; }); return; } ortak(gelen, 6, (l) => `${S.yas}. yaş günün için ${l.length} arkadaşın geldi. ${l.length >= ark.length - 1 ? "Kimse eksik değildi." : `${ark.length - l.length} kişi son anda mazeret bildirdi.`}`, fx(15000)); } }));
  if (ark.length >= 2 && S.yas >= 18) L.push(satir({ a: "Arkadaşlarla tatile çık", d: `${tl(fx(40000))} · bir hafta`, kapali: S.bu.grt ? "Bu yıl gittiniz" : S.para < fx(40000) ? "Paran yetmiyor" : null, f: () => { S.bu.grt = 1; const ps = ark.filter((p) => p.yakinlik >= 40).slice(0, 5); if (!ps.length) return yap(() => "Kimse tatile gelmek istemedi."); if (ps.length >= 3 && sans(0.25)) { const [a, b] = ps; yakin(a, -15); yakin(b, -15); return yap(() => { para(-fx(40000)); return { m: `Tatilin üçüncü günü ${a.ad} ile ${b.ad} oda paylaşımı yüzünden kavga etti; geri kalan günler buz gibi geçti.`, t: "kotu" }; }); } ortak(ps, 10, (l) => `${ad(l)} ile ${sec(["Fethiye'de bir villa kiraladınız", "Ege'de tekne turuna çıktınız", "Karadeniz yaylalarında kamp yaptınız", "Prag'a gittiniz"])}. Yıllarca anlatacağınız bir hafta oldu.`, fx(40000)); } }));
  return { b: "Arkadaş grubun", h: '<p class="not">Aynı çevreden arkadaşların birbirini tanır. Birlikte vakit geçirmek hepsiyle bağını güçlendirir; ama gruplar kendi dramalarını da getirir.</p>' + bolum("Bir araya gelin", L.join("") || '<p class="not">Aynı çevreden en az iki arkadaşın olmalı.</p>') };
}

/* ---------- Yıllık akış ---------- */
YIL_KANCA.push(() => {
  for (const p of canli("arkadas")) {
    agHazirla(p);
    if (p.yas === 23 && !p.meslek) p.meslek = sec(EBEVEYN_MESLEK.filter((m) => m !== "emekli"));
    if (p.kanka) { if (p.yakinlik < 50) { p.kanka = false; kayit(`${p.ad} ile eskisi kadar yakın değilsiniz.`, "kotu"); } else if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 2); }
    if (p.yas >= 24 && !p.evli && p.yas <= 40 && sans(0.07)) p.evli = S.yas;
    if (p.uzak) yakin(p, -2);
  }
  for (const p of dusmanlar()) {
    p.kin = kis(p.kin - rnd(2, 6));
    if (p.kin <= 8) { p.tip = "eskiark"; p.canli = false; p.unutuldu = true; kayit(`${p.ad} ile aranızdaki husumet yıllar içinde söndü; artık birbirinizi hatırlamıyorsunuz bile.`); }
  }
});
const _stresKaynaklariAg = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresKaynaklariAg();
  if (dusmanlar().some((p) => p.kin >= 50)) L.push(["Düşmanların", 3 + dusmanlar().length]);
  if (canli("arkadas").some((p) => p.kanka)) L.push(["En yakın arkadaşın", -4]);
  return L;
};

const ag2 = (cevre) => { const g = {}; canli("arkadas").map(agHazirla).forEach((p) => (g[p.cevre] = g[p.cevre] || []).push(p)); return Object.values(g).filter((l) => l.length >= 2); };
OLAYLAR.push(
  { id: "ag-dedikodu", w: 2, k: (s) => s.yas >= 10 && ag2().length, b: "Dedikodu", m: () => { const l = sec(ag2()); const [a, b] = [...l].sort(() => Math.random() - 0.5); S._ag = [a.id, b.id]; return `${a.ad} sana ${ek(b.ad, "in")} arkasından konuştuğunu söyledi: "${sec(["Herkese senin hakkında yalan söylüyor", "Seni sadece işi düştüğünde arıyor", "Senin parana göz dikmiş"])}."`; }, s: [
    { a: "Arkadaşına inan", f: () => { const [a, b] = S._ag.map(kisi); yakin(a, 6); yakin(b, -18); if (b.yakinlik < 15 && sans(0.5)) { dusmanYap(b, "aranızı dedikodu bozdu"); return { m: `${ek(b.ad, "e")} soğuk davranmaya başladın. Bir süre sonra o da her şeyi öğrendi ve kapıları kapattı.`, t: "kotu" }; } return `${b.ad} ile arana mesafe koydun.`; } },
    { a: `Doğrudan sor`, f: () => { const [a, b] = S._ag.map(kisi); if (sans(0.55)) { yakin(a, -15); yakin(b, 8); return `${b.ad} şaşkınlıkla güldü: "Ben öyle bir şey demedim." Asıl dedikoducunun ${a.ad} olduğu ortaya çıktı.`; } yakin(b, -8); return `${b.ad} önce inkâr etti, sonra "Evet, biraz ileri gittim" diye özür diledi.`; } },
    { a: "Duymamış gibi yap", f: () => { const [a] = S._ag.map(kisi); yakin(a, -3); return "Konuyu değiştirdin. Dedikodunun bir kulağından girip ötekinden çıkmasına izin verdin."; } },
  ] },
  { id: "ag-kiskanclik", w: 1.5, k: (s) => s.yas >= 16 && canli("arkadas").length && (s.para > fx(1e6) || (s.is && s.is.sv >= 2) || s.takipci >= 1e5), b: "Kıskançlık", m: () => { const p = sec(canli("arkadas")); S._ag = [p.id]; return `${p.ad} son zamanlarda başarılarına dair her konuşmada iğneleyici şakalar yapıyor: "Tabii, sen artık büyük adamsın."`; }, s: [
    { a: "Onu da yanına çek", f: () => { const p = kisi(S._ag[0]); yakin(p, 10); S.karma += 2; return `${ek(p.ad, "e")} bir iş fırsatında yardım ettin. İğnelemeler bitti.`; } },
    { a: "Arayı aç", f: () => { const p = kisi(S._ag[0]); yakin(p, -15); return `${p.ad} ile eskisi kadar görüşmüyorsunuz.`; } },
    { a: "Sen de ona laf sok", cls: "tehlike", f: () => { const p = kisi(S._ag[0]); yakin(p, -30); if (p.yakinlik < 20) { dusmanYap(p, "kıskançlık büyüyüp kine döndü"); return { m: `Sözlerin onu çok yaraladı. ${p.ad} artık seninle konuşmuyor; arkandan da konuşuyormuş.`, t: "kotu" }; } return "Masada buz gibi bir sessizlik oldu."; } },
  ] },
  { id: "ag-dugun", w: 2, k: (s) => canli("arkadas").some((p) => p.evli === s.yas), b: "Düğün davetiyesi", m: () => { const p = canli("arkadas").find((x) => x.evli === S.yas); S._ag = [p.id]; return `${p.ad} evleniyor! ${p.kanka || p.yakinlik >= 80 ? "Senden sağdıcı olmanı istiyor." : "Davetiyen geldi."}`; }, s: [
    { a: "Git, sabaha kadar oyna", d: "Takı götür", f: () => { const p = kisi(S._ag[0]); const n = fx(p.kanka ? 8000 : 3500); para(-n); yakin(p, p.kanka ? 12 : 8); st("mutluluk", 5); return `${ek(p.ad, "in")} düğününde ${p.kanka ? "sağdıçlık yaptın, damat ayakkabısını sakladın" : "halay başı çektin"}. ${tl(n)} değerinde takı taktın.`; } },
    { a: "İşim var, gelemem", f: () => { const p = kisi(S._ag[0]); yakin(p, p.kanka ? -25 : -10); return `${p.ad} \"Anlıyorum\" dedi ama sesinden kırıldığı belliydi.`; } },
  ] },
  { id: "ag-uzaga", w: 1.2, k: (s) => canli("arkadas").some((p) => !p.uzak && p.yas >= 20 && p.yakinlik >= 40), b: "Arkadaşın taşınıyor", m: () => { const p = sec(canli("arkadas").filter((x) => !x.uzak && x.yas >= 20 && x.yakinlik >= 40)); S._ag = [p.id]; p.uzak = sec(["Almanya", "Kanada", "İzmir", "Antalya", "Hollanda", "Ankara"]); return `${p.ad} ${ek(p.uzak, "e")} taşınıyor. Veda yemeğinde "Asla kopmayacağız" dediniz.`; }, s: [
    { a: "Her hafta görüntülü ara", f: () => { const p = kisi(S._ag[0]); yakin(p, 6); p.uzakSadik = true; return `${p.ad} ile her pazar akşamı görüntülü konuşmaya söz verdiniz.`; } },
    { a: "Hayat devam ediyor", f: () => { const p = kisi(S._ag[0]); yakin(p, -8); return `${p.ad} gittikten sonra mesajlar seyreldi.`; } },
  ] },
  { id: "ag-yardim", w: 1.5, k: (s) => s.yas >= 18 && (s.para < 0 || (s.hastalik && s.hastalik.some((h) => h.bilinen)) || (s.ruh && s.ruh.stres >= 65)) && canli("arkadas").some((p) => p.yakinlik >= 70), f: () => { const p = canli("arkadas").filter((x) => x.yakinlik >= 70).sort((a, b) => b.yakinlik - a.yakinlik)[0]; yakin(p, 5); if (S.para < 0) { const n = Math.min(-S.para, fx(rnd(20, 80) * 1000)); para(n); return { m: `Zor günlerinden haberdar olan ${p.ad} hiçbir şey sormadan hesabına ${tl(n)} yatırdı. "Ne zaman olursa" yazmış.`, t: "iyi" }; } if (S.ruh) S.ruh.stres = kis(S.ruh.stres - 10); st("mutluluk", 5); return { m: `${p.ad} kapında elinde poşetlerle belirdi: "Bu akşam ben yemek yapıyorum, sen sadece otur."`, t: "iyi" }; } },
  { id: "ag-ihanet", w: 0.5, k: (s) => { const e = canli("es")[0] || canli("sevgili")[0]; return s.yas >= 20 && e && canli("arkadas").some((p) => p.cins !== e.cins && p.yas >= 18); }, b: "İhanet", m: () => { const e = canli("es")[0] || canli("sevgili")[0]; const p = sec(canli("arkadas").filter((x) => x.cins !== e.cins && x.yas >= 18)); S._ag = [p.id, e.id]; return `${ek(e.ad, "in")} telefonunda ${p.ad} ile yazışmalarını gördün. Arkadaşın ve ${e.tip === "es" ? "eşin" : "sevgilin"} aylardır gizlice görüşüyormuş.`; }, s: [
    { a: "İkisiyle de bağını kopar", f: () => { const [p, e] = S._ag.map(kisi); dusmanYap(p, "sevdiğinle arkandan iş çevirdi"); if (e.tip === "es") bosan(e); else { ayril(e); kayit(`${e.ad} ile ayrıldınız.`, "kotu"); } st("mutluluk", -15); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 20); return null; } },
    { a: "Affet, ilişkini kurtarmayı dene", f: () => { const [p, e] = S._ag.map(kisi); dusmanYap(p, "sevdiğinle arkandan iş çevirdi"); yakin(e, -30); st("mutluluk", -10); return `${e.ad} ile sabaha kadar konuştunuz. Belki zamanla güven geri gelir.`; } },
  ] },
  { id: "ag-zorba", w: 1.5, k: (s) => s.yas >= 9 && s.yas <= 16 && s.okul && !dusmanlar().length, b: "Okulun zorbası", m: () => { const p = yeniDusman("okulda seni kendine hedef seçti", { yas: S.yas + rnd(0, 2), cins: sec(["E", "K"]) }); S._ag = [p.id]; return `${p.ad} ${p.soyad} teneffüslerde seninle uğraşıyor; çantanı karıştırıp herkesin önünde dalga geçiyor.`; }, s: [
    { a: "Öğretmene söyle", f: () => { const p = kisi(S._ag[0]); if (sans(0.6)) { p.kin = kis(p.kin - 20); return `Öğretmen ${ek(p.ad, "i")} müdüre götürdü; bir süredir sana yaklaşmıyor.`; } p.kin = kis(p.kin + 10); st("mutluluk", -4); return "Öğretmen \"Çocuklar arasında olur böyle şeyler\" dedi. Ertesi gün daha kötüsü oldu."; } },
    { a: "Karşılık ver", cls: "tehlike", f: () => { const p = kisi(S._ag[0]); if (sans(0.45 + (S.st.saglik - 60) / 200)) { p.kin = kis(p.kin + 10); p.rakip = true; st("mutluluk", 6); return "Bir gün karşılık verdin; bütün sınıf gördü. Artık seninle eskisi gibi uğraşamıyor."; } st("saglik", -6); st("mutluluk", -6); return { m: "Kavgada burnun kanadı ve ikiniz de uzaklaştırma aldınız.", t: "kotu" }; } },
    { a: "Görmezden gel", f: () => { const p = kisi(S._ag[0]); st("mutluluk", -5); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6); p.kin = kis(p.kin - 5); return "Başını önüne eğip geçtin. Eve dönünce odana kapandın."; } },
  ] },
  { id: "ag-rakip-is", w: 1.2, k: (s) => s.is && !s.is.yarim && s.yas >= 23 && dusmanlar().length < 2, b: "İş yerinde rakip", m: () => { const p = yeniDusman("aynı terfi için yarışıyorsunuz", { yas: S.yas + rnd(-3, 4) }); p.rakip = true; p.cevre = "is"; S._ag = [p.id]; return `Yeni gelen ${p.ad} ${p.soyad} toplantılarda senin fikirlerini kendi fikriymiş gibi anlatıyor.`; }, s: [
    { a: "Yöneticine e-postaları göster", f: () => { const p = kisi(S._ag[0]); if (S.is) S.is.perf = kis(S.is.perf + 6); p.kin = kis(p.kin + 15); return `Yöneticin kimin ne yaptığını gördü. ${p.ad} artık sana selam vermiyor.`; } },
    { a: "Daha çok çalışarak cevap ver", f: () => { if (S.is) S.is.perf = kis(S.is.perf + 4); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6); return "Akşamları geç saatlere kadar kaldın. Sonuçlar ortada olacak."; } },
    { a: "Onunla öğle yemeğine çık", f: () => { const p = kisi(S._ag[0]); if (sans(0.4)) { p.tip = "arkadas"; p.yakinlik = 45; p.kin = 0; p.cevre = "is"; return { m: `Yemekte ${p.ad} aslında işini kaybetmekten ne kadar korktuğunu anlattı. Rakip değil, müttefik oldunuz.`, t: "iyi" }; } p.kin = kis(p.kin - 5); return "Yemek kibar ama soğuk geçti."; } },
  ] },
  { id: "ag-dusman-hamle", w: 2, k: (s) => dusmanlar().some((p) => p.kin >= 50), f: () => { const p = sec(dusmanlar().filter((x) => x.kin >= 50)); p.kin = kis(p.kin - 3); const r = Math.random(); if (r < 0.3 && S.is) { S.is.perf = kis(S.is.perf - 8); return { m: `${p.ad} iş yerinde senin hakkında asılsız bir şikâyette bulundu; müdürün seni odasına çağırdı.`, t: "kotu" }; } if (r < 0.55 && S.takipci >= 1000) { takipciEkle(-S.takipci * 0.05); return { m: `${p.ad} sosyal medyada sahte bir hesapla seni karalıyor. Yorumların altı karıştı.`, t: "kotu" }; } if (r < 0.75) { canli("arkadas").forEach((x) => { if (sans(0.4)) yakin(x, -4); }); return { m: `${p.ad} ortak tanıdıklarınıza hakkında dedikodu yayıyor. Bazı arkadaşların sana tuhaf bakıyor.`, t: "kotu" }; } st("mutluluk", -3); return `${ek(p.ad, "i")} bir düğünde gördün; bütün gece birbirinize baktınız ve kimse yaklaşmadı.`; } },
  { id: "ag-eski-dost", w: 1, k: (s) => s.yas >= 35 && S.kisiler.some((p) => p.tip === "eskiark" && p.kayip), f: () => { const p = sec(S.kisiler.filter((x) => x.tip === "eskiark" && x.kayip)); p.tip = "arkadas"; p.canli = true; p.yakinlik = rnd(35, 55); p.yas = Math.max(p.yas, S.yas - 3); st("mutluluk", 6); return { m: `Yıllar sonra ${p.ad} bir mesaj attı: "Seni hep merak ettim." Bir kahvede buluştunuz; sanki dün ayrılmışsınız gibi.`, t: "iyi" }; } },
);
