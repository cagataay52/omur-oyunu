/* Ömür — ev ve eşyalar: eşya alımı, dekorasyon teması, temizlik, tadilat, ev görseli, ev kazaları,
   taşınma günü; araba bakımı, kasko, arıza ve trafik kazaları.
   Durum S.evim = { anahtar, esya: { id: { q, d } }, tema, temiz }; ev varlıklarında v.tad[], v.vid;
   araba varlıklarında v.bakim, v.km, v.kasko, v.lastik. */

const ESYA = [
  { id: "koltuk", ad: "Koltuk takımı", k: [8000, 35000, 140000], p: [6, 10, 15] },
  { id: "yatak", ad: "Yatak ve baza", k: [5000, 20000, 80000], p: [6, 10, 14], oda: 1 },
  { id: "masa", ad: "Yemek masası", k: [4000, 18000, 70000], p: [3, 6, 9] },
  { id: "tv", ad: "Televizyon", k: [9000, 30000, 110000], p: [4, 7, 10] },
  { id: "beyaz", ad: "Beyaz eşya takımı", k: [30000, 75000, 200000], p: [8, 12, 16] },
  { id: "klima", ad: "Klima", k: [18000, 32000, 60000], p: [5, 7, 9] },
  { id: "kitaplik", ad: "Kitaplık", k: [2500, 9000, 35000], p: [2, 4, 6], oda: 1 },
  { id: "hali", ad: "Halı", k: [3000, 15000, 90000], p: [2, 4, 7] },
  { id: "perde", ad: "Perdeler", k: [2000, 7000, 25000], p: [2, 3, 5] },
  { id: "bitki", ad: "Saksı bitkileri", k: [800, 3000, 10000], p: [2, 3, 4], oda: 1 },
  { id: "tablo", ad: "Tablo ve çerçeveler", k: [1000, 6000, 60000], p: [1, 3, 5], oda: 1 },
  { id: "konsol", ad: "Oyun konsolu", k: [12000, 22000, 35000], p: [2, 3, 4], oda: 1 },
  { id: "lamba", ad: "Lambader ve aydınlatma", k: [1500, 6000, 25000], p: [1, 3, 4] },
  { id: "akilli", ad: "Akıllı ev ve alarm sistemi", k: [15000, 40000, 120000], p: [2, 4, 6] },
];
const KALITE = ["Uygun fiyatlı", "Orta segment", "Lüks"];
const TEMALAR = [
  { id: "minimal", ad: "Minimalist", duvar: "#e9e6df", zemin: "#b9a389" },
  { id: "bohem", ad: "Bohem", duvar: "#d9a877", zemin: "#8a5a3b" },
  { id: "iskandinav", ad: "İskandinav", duvar: "#dfe7ea", zemin: "#d6c3a3" },
  { id: "klasik", ad: "Klasik Türk evi", duvar: "#c9b38f", zemin: "#7a4b2d" },
  { id: "endustriyel", ad: "Endüstriyel", duvar: "#6b6f75", zemin: "#4b4440" },
  { id: "kir", ad: "Kır evi", duvar: "#cfdcc3", zemin: "#9c7a54" },
];
const TADILAT = [
  { id: "boya", ad: "Boya badana", n: 25000, p: 3, deger: 0.01, kira: 1 },
  { id: "mutfak", ad: "Mutfak yenileme", n: 180000, p: 8, deger: 0.05 },
  { id: "banyo", ad: "Banyo yenileme", n: 120000, p: 6, deger: 0.04 },
  { id: "parke", ad: "Parke değişimi", n: 90000, p: 5, deger: 0.03 },
  { id: "camb", ad: "Cam balkon", n: 70000, p: 4, deger: 0.02 },
  { id: "isi", ad: "Isı yalıtımı ve yeni pencereler", n: 150000, p: 6, deger: 0.04 },
  { id: "teras", ad: "Bahçe ve teras düzenlemesi", n: 200000, p: 7, deger: 0.05, bahce: 1 },
];
const EV_TABAN = { "1+1": 10, "2+1": 15, "3+1": 20, mustakil: 28, villa: 40 };

/* üniversitede öğrenci evinde kalıyor mu? */
const uniEvde = () => !!(S.okul && S.okul.un && S.okul.un.kal === "ev");

function evinV() {
  if (S.evde) return null;
  const L = S.varlik.filter((v) => v.tip === "ev");
  const bos = (v) => !(v.kir && v.kir.ad); // kiracılı eve oturulmaz
  return L.find((v) => v.sehir === S.sehir && bos(v)) || L.find(bos) || L[0] || null;
}
function evAnahtar() {
  if (S.hapis) return "hapis";
  if (S.evde) return "aile";
  const v = evinV();
  if (v) { if (!v.vid) v.vid = Math.random().toString(36).slice(2, 8); return "ev:" + v.vid; }
  if (S.okul && S.okul.tur === "uni") return uniEvde() ? "kira:uni" : "yurt";
  return "kira:" + S.sehir + ":" + (S._kiraNo || 0);
}
function evimHazir() {
  if (!S.evim) S.evim = { anahtar: evAnahtar(), esya: {}, tema: null, temiz: 70 };
  return S.evim;
}
const evTur = () => (S.evde ? "aile" : evinV() ? "sahip" : S.okul && S.okul.tur === "uni" && !uniEvde() ? "yurt" : "kira");
const esyaGor = (x) => evTur() === "sahip" || evTur() === "kira" || x.oda;
function evKonfor() {
  const E = evimHazir(), t = evTur(), v = evinV();
  let k = t === "aile" ? 22 : t === "yurt" ? 12 : v ? EV_TABAN[v.tur] || 15 : S.kiraEv ? (EV_TABAN[S.kiraEv.tur] || 15) - 1 + (S.kiraEv.esyali ? 10 : 0) : 12;
  for (const x of ESYA) { const e = E.esya[x.id]; if (e && esyaGor(x)) k += x.p[e.q] * (0.4 + 0.6 * e.d / 100); }
  if (v && v.tad) for (const id of v.tad) { const t2 = TADILAT.find((y) => y.id === id); if (t2) k += t2.p; }
  if (E.tema && t !== "aile" && t !== "yurt") k += 4;
  if (E.ek && typeof EV3_EK !== "undefined") k += Math.min(18, E.ek.reduce((t2, e) => t2 + ((EV3_EK.find((y) => y.t === e.t) || {}).p || 0), 0));
  k += (E.temiz - 50) / 8;
  return Math.round(kis(k));
}
const konforAd = (k) => (k >= 80 ? "Saray gibi" : k >= 60 ? "Çok rahat" : k >= 40 ? "Rahat" : k >= 25 ? "İdare eder" : "Bomboş ve soğuk");

/* ---------- ev görseli ---------- */
function evGorseli() {
  const E = evimHazir(), t = evTur();
  const tm = TEMALAR.find((x) => x.id === E.tema) || { duvar: t === "yurt" ? "#c7ccd4" : "#d8d2c6", zemin: "#a08468" };
  const has = (id) => { const e = E.esya[id], x = ESYA.find((y) => y.id === id); return e && esyaGor(x) ? e : null; };
  const q = (id) => (has(id) ? has(id).q : -1);
  const v = evinV(), tad = (v && v.tad) || [];
  const parke = tad.includes("parke") || tm.id === "iskandinav";
  let s = `<svg viewBox="0 0 360 220" class="ev-svg" role="img" aria-label="Evinin içi"><defs><linearGradient id="evg-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#d8ecff"/></linearGradient></defs>`;
  s += `<rect width="360" height="160" fill="${tm.duvar}"/><rect y="158" width="360" height="62" fill="${tm.zemin}"/>`;
  if (parke) for (let i = 0; i < 12; i++) s += `<line x1="${i * 34 - 10}" y1="160" x2="${i * 34 - 40}" y2="220" stroke="rgba(0,0,0,.12)"/>`;
  s += `<rect y="152" width="360" height="8" fill="rgba(0,0,0,.12)"/>`;
  if (tad.includes("boya")) s += `<rect width="360" height="152" fill="rgba(255,255,255,.08)"/>`;
  if (E.temiz < 30) s += `<path d="M40 20 l12 22 l-6 10 M300 120 l-8 14" stroke="rgba(0,0,0,.25)" fill="none"/>`;
  // pencere
  s += `<rect x="224" y="22" width="96" height="74" rx="3" fill="url(#evg-gok)" stroke="#f7f3ea" stroke-width="5"/><line x1="272" y1="22" x2="272" y2="96" stroke="#f7f3ea" stroke-width="4"/>`;
  if (tad.includes("camb")) s += `<rect x="224" y="22" width="96" height="74" fill="rgba(255,255,255,.18)"/>`;
  if (q("perde") >= 0) { const pc = ["#e0d6c2", "#9fb4c7", "#8c2f39"][q("perde")]; s += `<path d="M214 16 h22 q-6 42 2 86 h-24z" fill="${pc}"/><path d="M330 16 h-22 q6 42 -2 86 h24z" fill="${pc}"/><rect x="208" y="12" width="128" height="5" rx="2" fill="#5b4636"/>`; }
  if (q("klima") >= 0) s += `<rect x="40" y="18" width="70" height="20" rx="5" fill="#f5f6f8" stroke="#cfd4da"/><line x1="48" y1="32" x2="102" y2="32" stroke="#cfd4da"/>`;
  if (q("tablo") >= 0) { const fc = ["#7b5b3a", "#2d2d2d", "#c9a23a"][q("tablo")]; s += `<rect x="70" y="50" width="62" height="42" fill="${fc}"/><rect x="75" y="55" width="52" height="32" fill="#5d8aa8"/><path d="M75 87 l16 -14 l10 8 l12 -12 l14 18z" fill="#3f6b4f"/><circle cx="117" cy="63" r="4" fill="#f4d35e"/>`; }
  if (q("kitaplik") >= 0) { s += `<rect x="8" y="58" width="40" height="100" fill="#6d4c33"/>`; const kc = ["#c0392b", "#2980b9", "#27ae60", "#f39c12", "#8e44ad", "#16a085"]; for (let r = 0; r < 3; r++) { s += `<rect x="10" y="${88 + r * 24}" width="36" height="3" fill="#4a3322"/>`; for (let b = 0; b < 4 + q("kitaplik"); b++) s += `<rect x="${12 + b * 6}" y="${70 + r * 24}" width="5" height="18" fill="${kc[(r * 3 + b) % 6]}"/>`; } }
  if (q("lamba") >= 0) s += `<line x1="172" y1="96" x2="172" y2="158" stroke="#333" stroke-width="3"/><path d="M160 96 h24 l-6 -18 h-12z" fill="${q("lamba") === 2 ? "#f6e7b0" : "#efe9dc"}"/><ellipse cx="172" cy="158" rx="10" ry="3" fill="#333"/><circle cx="172" cy="104" r="26" fill="rgba(255,236,170,.18)"/>`;
  if (q("hali") >= 0) { const hc = ["#9c6b4e", "#3d5a80", "#8b1e3f"][q("hali")]; s += `<ellipse cx="130" cy="192" rx="92" ry="18" fill="${hc}"/><ellipse cx="130" cy="192" rx="76" ry="12" fill="none" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/>`; }
  if (q("koltuk") >= 0) { const kc = ["#8d8d8d", "#4a6fa5", "#5b2a86"][q("koltuk")]; s += `<rect x="62" y="118" width="134" height="36" rx="10" fill="${kc}"/><rect x="56" y="106" width="20" height="50" rx="8" fill="${kc}"/><rect x="182" y="106" width="20" height="50" rx="8" fill="${kc}"/><rect x="72" y="100" width="114" height="26" rx="8" fill="${kc}" opacity=".85"/><rect x="70" y="154" width="6" height="8" fill="#333"/><rect x="182" y="154" width="6" height="8" fill="#333"/>`; if (q("koltuk") === 2) s += `<circle cx="92" cy="116" r="7" fill="#f4d35e"/><circle cx="166" cy="116" r="7" fill="#f4d35e"/>`; }
  else if (q("yatak") >= 0 && t === "aile") s += `<rect x="62" y="124" width="134" height="30" rx="6" fill="#f0f0f0"/><rect x="62" y="134" width="134" height="20" fill="#6c8ebf"/><rect x="58" y="108" width="10" height="48" fill="#6d4c33"/><rect x="70" y="118" width="34" height="12" rx="5" fill="#fff"/>`;
  if (q("masa") >= 0) s += `<rect x="96" y="168" width="70" height="8" rx="3" fill="#6d4c33"/><rect x="104" y="176" width="5" height="16" fill="#4a3322"/><rect x="153" y="176" width="5" height="16" fill="#4a3322"/>`;
  if (q("tv") >= 0) { const w = [56, 68, 84][q("tv")]; s += `<rect x="236" y="134" width="96" height="22" rx="3" fill="#3b2f2a"/><rect x="${284 - w / 2}" y="${130 - w * 0.56}" width="${w}" height="${w * 0.56}" rx="3" fill="#111"/><rect x="${286 - w / 2}" y="${132 - w * 0.56}" width="${w - 4}" height="${w * 0.56 - 4}" fill="#1f3b5a"/><path d="M${284 - w / 3} ${128} l${w / 3} -${w * 0.3} l${w / 3} ${w * 0.3}z" fill="rgba(255,255,255,.08)"/>`; }
  if (q("konsol") >= 0) s += `<rect x="256" y="140" width="22" height="10" rx="2" fill="#e8e8e8"/><circle cx="273" cy="145" r="2" fill="#4caf50"/>`;
  if (q("bitki") >= 0) { const n = q("bitki") + 1; for (let i = 0; i < n; i++) { const x = [206, 346, 226][i], y = 0; s += `<path d="M${x - 9} ${158 + y} h18 l-3 -16 h-12z" fill="#c26a3d"/><path d="M${x} ${142 + y} q-14 -10 -10 -30 q8 10 10 30 q2 -26 12 -34 q2 18 -12 34" fill="#3c8d4f"/>`; } }
  if (q("akilli") >= 0) s += `<rect x="200" y="54" width="12" height="18" rx="2" fill="#20232a"/><circle cx="206" cy="60" r="2.4" fill="#36d399"/>`;
  if (E.temiz < 35) s += `<circle cx="226" cy="200" r="5" fill="#d9d2c1"/><rect x="40" y="194" width="16" height="6" rx="2" fill="#5b7db1"/><circle cx="300" cy="186" r="4" fill="#c94f4f"/>`;
  if (!Object.keys(E.esya).some((id) => esyaGor(ESYA.find((x) => x.id === id)))) s += `<rect x="90" y="132" width="44" height="28" fill="#c9a26b"/><rect x="140" y="140" width="34" height="20" fill="#b88f5a"/><line x1="90" y1="140" x2="134" y2="140" stroke="#a37c45"/><text x="112" y="152" font-size="7" text-anchor="middle" fill="#6b4d27">KOLİ</text>`;
  return s + `</svg>`;
}

/* ---------- sayfalar ---------- */
function evimSayfasi() {
  const E = evimHazir(), t = evTur(), v = evinV(), k = konforAd(evKonfor());
  const yerAd = t === "aile" ? "Ailenin evindeki odan" : t === "yurt" ? "Yurt odan" : v ? `${v.ad} · ${v.sehir}` : `${ek(S.sehir, "de")} kiralık daire`;
  let h = `<div class="ev-kart">${typeof ev3Kapak === "function" ? ev3Kapak() : evGorseli()}<div class="ev-alt"><span class="etiket">${esc(yerAd)}</span><b>${k}</b>
    <div class="mk-iki"><div><span>Konfor</span><b>${evKonfor()}</b></div><div><span>Temizlik</span><b class="${E.temiz < 35 ? "eks" : ""}">${Math.round(E.temiz)}</b></div>
    <div><span>Tarz</span><b>${E.tema && t !== "aile" ? TEMALAR.find((x) => x.id === E.tema).ad : "Henüz yok"}</b></div><div><span>${v ? "Değeri" : "Eşya"}</span><b>${v ? kisaTL(v.deger * S.fiyat) : Object.keys(E.esya).length + " parça"}</b></div></div></div></div>`;
  if (S.yas < 14) return { b: "Evin", h: h + `<p class="not">Odanı düzenlemek için biraz büyümelisin. Şimdilik annenle baban karar veriyor.</p>` };
  if (t === "aile") h += `<p class="not">Ailenle yaşadığın için yalnızca odan için eşya alabilirsin. Kendi evine çıktığında eşyaların seninle gelir.</p>`;
  const L = ESYA.filter(esyaGor).map((x) => { const e = E.esya[x.id]; return satir({ a: x.ad, d: e ? `${KALITE[e.q]} · durumu ${Math.round(e.d)}${e.d < 35 ? " · yıpranmış" : ""}` : "Yok", r: e ? "" : "", f: () => esyaSor(x) }); });
  h += bolum("Eşyaların", L.join(""));
  const B = [
    satir({ a: "Evi temizle", d: "Bedava ama yorucu", kapali: S.bu["ev-tem"] ? "Bu yıl yeterince temizledin" : null, f: () => yap(() => { S.bu["ev-tem"] = 1; E.temiz = kis(E.temiz + 40); st("mutluluk", -1); st("saglik", 1); return sec(["Bütün gün çamaşır suyu kokusu içinde temizlik yaptın. Akşam bir oturdun, kalkamadın.", "Perdeleri yıkadın, camları sildin, dolapları düzenledin. Kaybolan şarj aletini buldun.", "Müzik açıp temizlik yaptın; yarısında dans etmeye başladın."]); }) }),
    t !== "aile" && t !== "yurt" ? satir({ a: "Temizlik görevlisi çağır", d: tl(fx(1800)), kapali: S.bu["ev-tem2"] ? "Bu yıl çağırdın" : S.para < fx(1800) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu["ev-tem2"] = 1; para(-fx(1800)); E.temiz = kis(E.temiz + 60); return "Temizlik görevlisi evi pırıl pırıl yaptı; sen de bir kafede kitap okudun."; }) }) : "",
    t !== "aile" && t !== "yurt" ? satir({ a: "Dekorasyon tarzını değiştir", d: `İç mimar · ${tl(fx(20000))}`, kapali: S.para < fx(20000) ? "Paran yetmiyor" : null, f: () => sor({ b: "Evin tarzı", m: "İç mimar hangi tarzda çalışsın?", s: TEMALAR.map((x) => ({ a: x.ad, f: () => { para(-fx(20000)); E.tema = x.id; st("mutluluk", 4); return `Evin ${x.ad.toLocaleLowerCase("tr")} tarzda yeniden düzenlendi. ${sec(["Misafirlerin \"Dergi gibi olmuş\" dedi.", "Annen \"Biraz boş olmamış mı?\" dedi.", "Duvar rengi için üç kez fikir değiştirdin."])}`; } })) }) }) : "",
  ];
  h += bolum("Bakım ve dekorasyon", B.join(""));
  if (t === "sahip" && v) {
    v.tad = v.tad || [];
    const T = TADILAT.filter((x) => !x.bahce || ["mustakil", "villa"].includes(v.tur)).map((x) => satir({ a: x.ad, d: v.tad.includes(x.id) ? "Yapıldı" : `${tl(fx(x.n))} · ev değerine katkı %${Math.round(x.deger * 100)}`, kapali: v.tad.includes(x.id) ? true : S.bu["ev-tad"] ? "Bu yıl zaten tadilat yaptın" : S.para < fx(x.n) ? "Paran yetmiyor" : null, f: () => yap(() => tadilatYap(v, x)) }));
    h += bolum("Tadilat", T.join(""));
  } else if (t === "kira") {
    h += bolum("Tadilat", satir({ a: "Boya badana yap", d: `${tl(fx(25000))} · ev sahibine sormadan`, kapali: S.bu["ev-tad"] ? "Bu yıl yaptın" : S.para < fx(25000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu["ev-tad"] = 1; para(-fx(25000)); E.temiz = kis(E.temiz + 20); st("mutluluk", 3); return sans(0.3) ? "Duvarları açık yeşile boyadın. Ev sahibi görünce \"Çıkarken eski hâline getirirsin\" dedi." : "Evi boyadın; kiralık ev ilk kez senin evin gibi oldu."; }) }));
  }
  return { b: "Evin", h };
}
function esyaAl(x, q) {
  para(-fx(x.k[q]));
  evimHazir().esya[x.id] = { q, d: 100 };
  st("mutluluk", 1 + q * 2);
  return `${x.ad} aldın: ${KALITE[q].toLocaleLowerCase("tr")}. ${q === 2 ? "Montajcı \"Bunu ilk kez görüyorum\" dedi." : q === 1 ? "Kargo iki hafta gecikti ama değdi." : "Kutudan çıkan vidaların üçü fazla geldi."}`;
}
function esyaSor(x) {
  const E = evimHazir(), e = E.esya[x.id];
  const s = KALITE.map((ad, q) => ({ a: `${ad}${e && e.q === q ? " (yenile)" : ""}`, d: tl(fx(x.k[q])), kapali: S.para < fx(x.k[q]) || S.yas < 18 && q > 0, f: () => {
    return esyaAl(x, q);
  } }));
  if (e) s.push({ a: "Elden çıkar", f: () => { const n = Math.round(fx(x.k[e.q]) * 0.25 * e.d / 100); para(n); delete E.esya[x.id]; return n ? `${ek(x.ad, "i")} ikinci el sitesinden ${tl(n)} karşılığında sattın.` : `${ek(x.ad, "i")} çöpe çıkardın.`; } });
  s.push({ a: "Vazgeç" });
  sor({ b: x.ad, m: e ? `Şu an ${KALITE[e.q].toLocaleLowerCase("tr")} bir ${x.ad.toLocaleLowerCase("tr")} var; durumu ${Math.round(e.d)}.` : `Hangisini alacaksın?`, s });
}
function tadilatYap(v, x) {
  S.bu["ev-tad"] = 1;
  let n = fx(x.n);
  const r = Math.random();
  let m;
  if (r < 0.2) { n = Math.round(n * 1.3); st("mutluluk", -3); m = `Usta "iki haftada biter" demişti; üç ay sürdü ve bütçe %30 aştı. Ama ${x.ad.toLocaleLowerCase("tr")} sonunda bitti.`; }
  else if (r < 0.35) { st("mutluluk", -1); m = `${x.ad} sırasında komşular gürültüden şikâyet etti; bir de su borusu patladı. Yine de iş çıktı.`; if (S.mah && S.mah.komsu) for (const c of S.mah.komsu) c.il = kis(c.il - 4); }
  else { st("mutluluk", 4); m = `${x.ad} tam zamanında ve tertemiz bitti. Usta çayını içip "Güle güle kullanın" dedi.`; }
  para(-n);
  v.tad.push(x.id);
  v.deger *= 1 + x.deger;
  return m;
}

/* ---------- araba ---------- */
const arabaHazir = (v) => { if (v.bakim == null) v.bakim = 85; if (v.km == null) v.km = v.tur === "eski" ? 180000 : v.tur === "hatch" ? 90000 : 0; if (v.lastik == null) v.lastik = 0; return v; };
const arabalar = () => S.varlik.filter((v) => v.tip === "araba").map(arabaHazir);
const kaskoUcret = (v) => Math.max(6000, v.deger * 0.025);
function arabaSvg(v) {
  const renk = v.renk || (v.renk = sec(["#c0392b", "#2c3e50", "#ecf0f1", "#7f8c8d", "#1f6feb", "#0b6e4f", "#f1c40f"]));
  const spor = v.tur === "spor", suv = v.tur === "suv" || v.tur === "elektrik";
  const govde = spor ? "M40 92 q10 -22 50 -26 l40 -14 q40 -6 80 6 l40 14 q30 4 40 20 v10 h-250z" : suv ? "M40 96 v-16 q4 -8 20 -10 l26 -24 q8 -6 30 -6 h90 q18 0 28 12 l18 18 q22 2 28 14 v12z" : "M40 96 v-12 q6 -10 26 -12 l30 -22 q10 -6 30 -6 h70 q16 0 28 10 l22 18 q24 2 30 12 v12z";
  return `<svg viewBox="0 0 320 130" class="araba-svg" role="img" aria-label="${esc(v.ad)}"><ellipse cx="160" cy="112" rx="130" ry="8" fill="rgba(0,0,0,.25)"/><path d="${govde}" fill="${renk}"/><path d="${spor ? "M118 56 l20 -8 q30 -4 56 4 l20 10z" : suv ? "M96 72 l22 -22 q6 -4 18 -4 h40 v26z M184 72 v-26 h26 q10 0 18 8 l16 18z" : "M104 70 l24 -18 q6 -4 16 -4 h30 v22z M182 70 v-22 h20 q10 0 18 8 l14 14z"}" fill="rgba(180,220,255,.75)"/><circle cx="92" cy="100" r="17" fill="#222"/><circle cx="92" cy="100" r="8" fill="#9aa"/><circle cx="236" cy="100" r="17" fill="#222"/><circle cx="236" cy="100" r="8" fill="#9aa"/><rect x="278" y="84" width="10" height="6" rx="2" fill="#ffd166"/><rect x="40" y="84" width="8" height="6" rx="2" fill="#e63946"/>${v.bakim < 35 ? `<path d="M150 64 l8 10 l-6 6 M210 72 l-6 12" stroke="#222" stroke-width="2" fill="none"/>` : ""}${v.bakim < 25 ? `<circle cx="290" cy="70" r="7" fill="rgba(140,140,140,.5)"/><circle cx="300" cy="60" r="9" fill="rgba(140,140,140,.35)"/>` : ""}</svg>`;
}
function arabamSayfasi(v) {
  if (!S.varlik.includes(v)) return varlikSayfasi();
  arabaHazir(v);
  const k = "ev-a" + (v.vid || (v.vid = Math.random().toString(36).slice(2, 8)));
  const bakimUcret = fx(Math.max(6000, (ARABALAR.find((a) => a.id === v.tur) || { fiyat: 900000 }).fiyat * 0.008));
  let h = `<div class="ev-kart">${arabaSvg(v)}<div class="ev-alt"><span class="etiket">${esc(v.ad)} · ${v.yil} yılında alındı</span><b>${v.bakim >= 75 ? "Bakımlı" : v.bakim >= 45 ? "İdare eder" : v.bakim >= 25 ? "Bakım istiyor" : "Her an yolda bırakabilir"}</b>
    <div class="mk-iki"><div><span>Kilometre</span><b>${binlik(Math.round(v.km))}</b></div><div><span>Bakım</span><b class="${v.bakim < 40 ? "eks" : ""}">${Math.round(v.bakim)}</b></div>
    <div><span>Kasko</span><b>${v.kasko ? "Var" : "Yok"}</b></div><div><span>Değeri</span><b>${kisaTL(v.deger * S.fiyat)}</b></div></div></div></div>`;
  const L = [
    satir({ a: "Periyodik bakıma götür", d: `${tl(bakimUcret)} · yağ, filtre, fren`, kapali: S.bu[k + "b"] ? "Bu yıl bakım yaptırdın" : S.para < bakimUcret ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "b"] = 1; para(-bakimUcret); const eski = v.bakim; v.bakim = 100; return eski < 40 ? `Usta kaputu açınca ıslık çaldı: "Bu araba nasıl yürüyordu?" Balataları, triger kayışını ve yağı değiştirdi.` : "Yağı, filtreleri ve balataları değiştirildi. Araba kedi gibi çalışıyor."; }) }),
    satir({ a: "Lastikleri yenile", d: `${tl(fx(16000))} · kışa hazırlık`, kapali: S.bu[k + "l"] ? "Bu yıl değiştirdin" : S.para < fx(16000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "l"] = 1; para(-fx(16000)); v.lastik = 0; return "Dört yeni lastik taktırdın. Yağmurda yol tutuşu bambaşka."; }) }),
    v.kasko
      ? satir({ a: "Kaskoyu iptal et", d: `Yılda ${tl(kaskoUcret(v) * S.fiyat)}`, f: () => yap(() => { v.kasko = false; return "Kasko poliçeni yenilemedin. Artık daha dikkatli sürmen gerek."; }) })
      : satir({ a: "Kasko yaptır", d: `Yılda ${tl(kaskoUcret(v) * S.fiyat)}`, f: () => yap(() => { v.kasko = true; return "Kasko poliçen başladı. Sigortacı \"Allah korusun\" dedi; sen de tahtaya vurdun."; }) }),
    satir({ a: "Oto yıkamaya götür", d: tl(fx(400)), kapali: S.bu[k + "y"] ? "Bu yıl yıkattın" : null, f: () => yap(() => { S.bu[k + "y"] = 1; para(-fx(400)); st("mutluluk", 1); return "Araban pırıl pırıl oldu. Ertesi gün yağmur yağdı."; }) }),
    satir({ a: "Uzun yola çık", d: "Bir hafta sonu, açık yol", kapali: S.bu[k + "u"] ? "Bu yıl gittin" : S.para < fx(6000) ? "Paran yetmiyor" : null, f: () => yap(() => { S.bu[k + "u"] = 1; para(-fx(6000)); v.km += rnd(800, 2000); v.bakim = kis(v.bakim - 5); st("mutluluk", 6); const es = canli("es")[0] || canli("sevgili")[0]; if (es) yakin(es, 6); return `${sec(["Ege kıyısı boyunca", "Karadeniz sahil yolunda", "Kapadokya'ya doğru", "Toroslar'ın arasından"])} ${es ? es.ad + " ile " : ""}direksiyon salladın. Camı açtın, müziği sonuna kadar açtın.`; }) }),
  ];
  h += bolum("Ne yapmak istersin?", L.join(""));
  return { b: v.ad, h };
}

/* ---------- varlık sayfasına bağlantı ---------- */
const _varlikEv = varlikSayfasi;
varlikSayfasi = function () {
  const r = _varlikEv();
  if (S.hapis) return r;
  const rows = [satir({ a: evTur() === "aile" ? "Odan" : "Evin", d: `${konforAd(evKonfor())} · konfor ${evKonfor()}`, f: () => sayfaAc(evimSayfasi) })];
  for (const v of arabalar()) rows.push(satir({ a: v.ad, d: `${binlik(Math.round(v.km))} km · bakım ${Math.round(v.bakim)}${v.kasko ? " · kaskolu" : ""}`, f: () => sayfaAc(() => arabamSayfasi(v)) }));
  const row = bolum("Evin ve araçların", rows.join(""));
  const i = r.h.indexOf("<h3>Sahip oldukların</h3>");
  r.h = i >= 0 ? r.h.slice(0, i) + row + r.h.slice(i) : r.h + row;
  return r;
};

/* ---------- yıl akışı ---------- */
GIDER_KANCA.push(() => arabalar().filter((v) => v.kasko).reduce((t, v) => t + kaskoUcret(v), 0));
YIL_KANCA.push(() => {
  const E = evimHazir();
  const a = evAnahtar();
  if (a !== E.anahtar) {
    const eski = E.anahtar; E.anahtar = a;
    if (eski && eski !== "hapis" && a !== "hapis" && a !== "aile" && S.yas >= 18) S._evTasin = { ilk: eski === "aile", yurt: a === "yurt" };
    if (a !== "aile") E.tema = null;
  }
  // eşyalar yıpranır, ev kirlenir
  for (const id of Object.keys(E.esya)) { const e = E.esya[id]; e.d = kis(e.d - rnd(3, 8) + e.q); }
  E.temiz = kis(E.temiz - rnd(18, 30) + (S.evde ? 15 : 0) + (canli("es").length ? 6 : 0));
  // konfor mutluluğu etkiler
  const k = evKonfor();
  if (S.yas >= 18 && !S.hapis) st("mutluluk", Math.round((k - 40) / 22));
  if (S.ruh && S.yas >= 18) S.ruh.stres = kis(S.ruh.stres + (k < 25 ? 3 : k >= 65 ? -2 : 0));
  // ev kazaları
  if (S.yas >= 18 && !S.evde && !S.hapis && sans(0.12 + (E.temiz < 25 ? 0.06 : 0) + (S.yas >= 75 ? 0.08 : 0))) S._evKaza = 1;
  if (!S.evde && sans(0.05) && Object.keys(E.esya).some((id) => ["tv", "konsol"].includes(id)) && !E.esya.akilli) S._evHirsiz = 1;
  // arabalar
  for (const v of arabalar()) {
    v.km += rnd(7000, 18000);
    v.bakim = kis(v.bakim - rnd(12, 22));
    v.lastik++;
    if (v.bakim < 30 && sans(0.4)) S._evAriza = v.vid || (v.vid = Math.random().toString(36).slice(2, 8));
    else if (sans(0.035 + (v.bakim < 40 ? 0.04 : 0) + (v.lastik >= 5 ? 0.025 : 0) + (S.yas < 25 ? 0.02 : 0) + (S.yas >= 75 ? 0.03 : 0))) S._evTrafik = v.vid || (v.vid = Math.random().toString(36).slice(2, 8));
    if (S.yas % 2 === 0 && v.bakim < 35 && sans(0.6)) { const n = fx(rnd(8, 25) * 1000); para(-n); v.bakim = kis(v.bakim + 30); kayit(`${v.ad} muayeneden kaldı. Fren ve egzoz onarımı ${tl(n)} tuttu.`, "kotu"); }
  }
});

/* ---------- olaylar ---------- */
const arabaBul = (vid) => S.varlik.find((v) => v.tip === "araba" && v.vid === vid);
OLAYLAR.push(
  { id: "ev-tasinma", w: 40, k: () => !!S._evTasin && !S.hapis, b: "Taşınma günü", m: () => S._evTasin.ilk ? "Kendi evine taşınıyorsun! Odandaki eşyalar koliler hâlinde kapıda bekliyor; gerisini sıfırdan alacaksın." : "Taşınma günü geldi. Bütün hayatın kolilere sığdı; şimdi onları yeni eve götürmek kaldı.", s: [
    { a: "Nakliyat firması tut", d: tl(fx(18000)), f: () => { S._evTasin = null; para(-fx(18000)); st("mutluluk", 3); const E = evimHazir(); if (sans(0.2)) { const id = sec(Object.keys(E.esya)); if (id) { E.esya[id].d = kis(E.esya[id].d - 40); return `Nakliyeciler her şeyi bir günde taşıdı; yalnızca ${ESYA.find((x) => x.id === id).ad.toLocaleLowerCase("tr")} merdivende çizildi.`; } } return "Nakliyeciler koliyi koliye dizdi, sabah başlayıp akşam bitirdiler. Sana yalnızca çay demlemek kaldı."; } },
    { a: "Arkadaşlarınla taşı", f: () => { S._evTasin = null; const E = evimHazir(); for (const p of canli("arkadas").slice(0, 3)) yakin(p, 6); st("saglik", -2); st("mutluluk", 2); if (sans(0.4)) { const id = sec(Object.keys(E.esya)); if (id) { E.esya[id].d = kis(E.esya[id].d - 50); return `Arkadaşlarınla pizza karşılığında taşındınız. ${ESYA.find((x) => x.id === id).ad} merdiven boşluğuna sığmadı; biraz zorlayınca sığdı, biraz da kırıldı.`; } } return "Arkadaşlarınla pizza karşılığında taşındınız. Sırtın bir hafta ağrıdı; ama yeni evdeki ilk akşam yemeği unutulmazdı."; } },
    { a: "Eşyaların bir kısmını sat, hafif taşın", f: () => { S._evTasin = null; const E = evimHazir(); let n = 0; for (const id of Object.keys(E.esya)) if (E.esya[id].d < 50) { n += Math.round(fx(ESYA.find((x) => x.id === id).k[E.esya[id].q]) * 0.2); delete E.esya[id]; } para(n); return n ? `Eski eşyaları ikinci el sitesinde ${tl(n)} karşılığında sattın. Yeni eve iki bavul ve birkaç koliyle girdin.` : "Atacak bir şey bulamadın; her şeyin bir anısı vardı. Sonunda her şeyi taşıdın."; } },
  ] },
  { id: "ev-kaza", w: 30, k: () => !!S._evKaza && !S.hapis && !S.evde, b: "Evde bir kaza", m: () => { S._evKaza = 0; const r = Math.random(); S._evKz = r < 0.25 ? "kombi" : r < 0.45 ? "yangin" : r < 0.62 ? "dusme" : r < 0.8 ? "elektrik" : "kuf"; return { kombi: "Kışın ortasında kombi arıza verdi; ev buz gibi.", yangin: "Ocakta unuttuğun tava alev aldı! Mutfak dumanla doldu.", dusme: "Banyoda ayağın kaydı; yere sert düştün.", elektrik: "Sigortalar attı ve prizden kıvılcım çıktı; bir yanık kokusu var.", kuf: "Yatak odasının köşesinde siyah lekeler belirdi: küf." }[S._evKz]; }, s: [
    { a: "Hemen usta çağır / müdahale et", f: () => { const z = S._evKz || "kombi", E = evimHazir(); const n = fx({ kombi: 9000, yangin: 25000, dusme: 0, elektrik: 6000, kuf: 12000 }[z]); para(-n); if (z === "dusme") { st("saglik", -rnd(3, 8)); return "Acile gittin; neyse ki kırık yok. Banyoya kaydırmaz paspas aldın."; } if (z === "yangin") { st("saglik", -2); if (E.esya.beyaz) E.esya.beyaz.d = kis(E.esya.beyaz.d - 30); return `Islak bir havluyla alevi boğdun; itfaiyeye gerek kalmadı. Mutfak dolapları ve davlumbazın yenilenmesi ${tl(n)} tuttu.`; } if (z === "kuf") { E.temiz = kis(E.temiz + 15); return `Duvar izolasyonu yapıldı ve küflü alan temizlendi. ${tl(n)} tuttu.`; } return `Usta geldi, ${z === "kombi" ? "kombinin kartını" : "kaçak akım rölesini"} değiştirdi. ${tl(n)} tuttu.`; } },
    { a: "Kendin halletmeye çalış", f: () => { const z = S._evKz || "kombi", E = evimHazir(); if (z === "dusme") { st("saglik", -rnd(6, 14)); return "Doktora gitmedin; bileğin üç hafta şiş kaldı."; } if (sans(0.45)) { st("mutluluk", 3); return "İnternetteki bir videoyu izleyip sorunu kendin çözdün. Kendinle gurur duydun."; } const n = fx({ kombi: 14000, yangin: 60000, dusme: 0, elektrik: 15000, kuf: 18000 }[z]); para(-n); if (z === "yangin") for (const id of ["koltuk", "perde"]) if (E.esya[id]) E.esya[id].d = kis(E.esya[id].d - 50); st("mutluluk", -5); return { m: `Durumu daha da kötüleştirdin; sonunda usta çağırmak zorunda kaldın. Toplam ${tl(n)} tuttu.`, t: "kotu" }; } },
  ] },
  { id: "ev-hirsiz", w: 25, k: () => !!S._evHirsiz && !S.hapis && !S.evde, b: "Hırsız girdi", m: () => { S._evHirsiz = 0; return "Akşam eve döndüğünde kapı aralıktı. İçerisi dağınık; televizyon ve konsol yerinde yok."; }, s: [
    { a: "Polise bildir", f: () => { const E = evimHazir(); const g = ["tv", "konsol"].filter((id) => E.esya[id]); for (const id of g) delete E.esya[id]; st("mutluluk", -6); if (S.ruh) S.ruh.stres = kis(S.ruh.stres + 6); if (sans(0.25)) return "Polis parmak izi aldı; iki hafta sonra eşyaların bir kısmı bir depoda bulundu. Televizyon geri geldi ama kumandası yok."; return `Tutanak tutuldu; çalınan ${g.map((id) => ESYA.find((x) => x.id === id).ad.toLocaleLowerCase("tr")).join(" ve ")} bulunamadı. Artık geceleri kapıyı iki kez kilitliyorsun.`; } },
    { a: "Alarm sistemi taktır", d: tl(fx(15000)), f: () => { const E = evimHazir(); for (const id of ["tv", "konsol"]) delete E.esya[id]; para(-fx(15000)); E.esya.akilli = { q: 0, d: 100 }; st("mutluluk", -4); return "Eşyalar gitti ama kapına kamera ve alarm taktırdın. İçin biraz rahatladı."; } },
  ] },
  { id: "ev-ariza", w: 30, k: () => !!S._evAriza && !!arabaBul(S._evAriza), b: "Yolda kaldın", m: () => { const v = arabaBul(S._evAriza); return `${v.ad} otoyolda tıkırdamaya başladı ve sonunda emniyet şeridinde durdu. Kaputtan duman çıkıyor.`; }, s: [
    { a: "Çekici çağır, servise götür", f: () => { const v = arabaBul(S._evAriza); S._evAriza = 0; const n = fx(rnd(12, 45) * 1000); para(-n); v.bakim = 80; return `Çekici bir saatte geldi. Serviste ${sec(["conta", "debriyaj", "radyatör", "triger kayışı"])} değişti: ${tl(n)}. Usta "Bakımını zamanında yaptırsaydın" dedi.`; } },
    { a: "Sanayide bir tanıdığa yaptır", f: () => { const v = arabaBul(S._evAriza); S._evAriza = 0; const n = fx(rnd(5, 18) * 1000); para(-n); v.bakim = sans(0.6) ? 60 : 30; return v.bakim >= 60 ? `Sanayideki usta yarı fiyatına halletti: ${tl(n)}. Çayını da ikram etti.` : `Sanayide ${tl(n)} verdin; araba çalıştı ama sesi hâlâ tuhaf.`; } },
    { a: "Arabayı olduğu gibi sat", f: () => { const v = arabaBul(S._evAriza); S._evAriza = 0; const n = Math.round(v.deger * S.fiyat * 0.45); para(n); S.varlik = S.varlik.filter((x) => x !== v); return `Arabayı \"arızalı\" ilanıyla ${tl(n)} karşılığında sattın.`; } },
  ] },
  { id: "ev-trafik", w: 30, k: () => !!S._evTrafik && !!arabaBul(S._evTrafik) && !S.hapis, b: "Trafik kazası", m: () => { const v = arabaBul(S._evTrafik); const r = Math.random(); S._evTk = r < 0.55 ? "hafif" : r < 0.88 ? "orta" : "agir"; return S._evTk === "hafif" ? `Kırmızı ışıkta beklerken biri arkadan çarptı. ${v.ad} için tampon göçtü.` : S._evTk === "orta" ? `Kavşakta sağdan gelen bir araçla çarpıştın. ${v.ad} hasarlı; iki sürücü de dışarıda bağırıyor.` : `Islak yolda kontrolü kaybettin; ${v.ad} bariyerlere çarptı.`; }, s: [
    { a: "Kaza tespit tutanağı tut", f: () => evTrafikSonuc("tutanak") },
    { a: "Karşı tarafla nakit anlaş", f: () => evTrafikSonuc("nakit") },
    { a: "Karşı tarafla kavga et", f: () => evTrafikSonuc("kavga") },
  ] },
  { id: "ev-ceza", w: 1, k: (s) => arabalar().length > 0 && s.ehliyet && !s.hapis, b: "Trafik cezası", m: () => sec(["Telefonuna bir hız ihlali cezası geldi: şehir içinde 82 km/s.", "Arabanı kaldırıma park ettiğin için ceza yazılmış.", "Kemer takmadığın için trafik polisi seni durdurdu."]), s: [
    { a: "Cezayı erken öde", f: () => { const n = fx(rnd(15, 40) * 100); para(-n); return `Cezayı on beş gün içinde ödediğin için indirimli ödedin: ${tl(n)}.`; } },
    { a: "İtiraz et", f: () => { if (sans(0.25)) return "Sulh ceza hâkimliği itirazını kabul etti; ceza iptal oldu."; const n = fx(rnd(25, 60) * 100); para(-n); return `İtirazın reddedildi; ceza indirimsiz ödendi: ${tl(n)}.`; } },
  ] },
  { id: "ev-komsu-gurultu-tadilat", w: 0.8, k: (s) => !s.evde && s.yas >= 18 && !s.hapis, b: "Komşunun tadilatı", m: () => "Üst kat komşusu tadilata başladı. Her sabah sekizde matkap sesiyle uyanıyorsun.", s: [
    { a: "Kapısını çal", f: () => sans(0.6) ? "Komşu özür diledi ve saati onda başlattı. Bir de börek gönderdi." : "Komşu \"İki hafta sürer\" dedi. İki ay sürdü." },
    { a: "Sabret", f: () => { st("mutluluk", -2); return "Kulak tıkacı aldın. Matkap sesi rüyalarına girdi."; } },
  ] },
);
function evTrafikSonuc(yol) {
  const v = arabaBul(S._evTrafik), tur = S._evTk;
  S._evTrafik = 0;
  if (!v) return "Kaza unutuldu.";
  const hasar = { hafif: 0.06, orta: 0.18, agir: 0.6 }[tur];
  let tutar = Math.round(v.deger * S.fiyat * hasar);
  const kusur = tur === "hafif" ? 0 : sans(0.5) ? 1 : 0;
  let m = "";
  if (tur === "agir") {
    st("saglik", -rnd(8, 22));
    if (sans(0.35)) { const n = Math.round(v.deger * S.fiyat * (v.kasko ? 0.85 : 0)); para(n); S.varlik = S.varlik.filter((x) => x !== v); st("mutluluk", -8); return { m: `Araba pert oldu. Sen hastanede birkaç gün yattın.${v.kasko ? ` Kasko ${tl(n)} ödedi.` : " Kaskon olmadığı için hiçbir şey alamadın."}`, t: "kotu" }; }
  }
  if (yol === "kavga") {
    st("mutluluk", -4);
    if (sans(0.3)) { para(-fx(5000)); m = "Kavga yumruklaşmaya döndü; polis geldi ve ikinize de ceza kesti. "; if (S.sabika != null && sans(0.2)) S.sabika++; }
    else m = "Biraz bağırıştınız, sonra sakinleşip tutanak tuttunuz. ";
  }
  if (yol === "nakit") {
    if (kusur) { tutar = Math.round(tutar * 0.9); para(-tutar); v.deger *= 1 - hasar * 0.5; return `Sigortaya gitmeden karşı tarafla ${tl(tutar)} karşılığında anlaştınız. Kendi arabanın göçüğü hatıra kaldı.`; }
    if (sans(0.3)) { para(-Math.round(tutar * 0.5)); return `Karşı taraf "Nakit verirsen hallederiz" dedi; ${tl(Math.round(tutar * 0.5))} verdin. Sonradan kusurun olmadığını öğrendin.`; }
    v.deger *= 1 - hasar * 0.3; return "Karşı taraf hasarını kendisi karşılamayı kabul etti; tampon için usta buldun.";
  }
  if (kusur && !v.kasko) { para(-tutar); v.deger *= 1 - hasar * 0.4; m += `Kusurlu bulundun; kaskon olmadığı için ${tl(tutar)} onarım masrafını kendin ödedin. Trafik sigortan karşı tarafın hasarını karşıladı.`; }
  else if (kusur && v.kasko) { v.deger *= 1 - hasar * 0.2; m += "Kusurlu bulundun ama kasko onarımı karşıladı; gelecek yıl primin artacak."; }
  else { v.deger *= 1 - hasar * 0.2; m += "Kusur karşı taraftaydı; onların sigortası aracını yaptırdı. Değer kaybı için dava açabileceğini öğrendin."; }
  v.bakim = kis(v.bakim - 10);
  st("mutluluk", -3);
  return m;
}
