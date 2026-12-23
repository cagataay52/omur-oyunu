/* ÖMÜR: kendi kumarhanende gala gecesi. Yılda dört gece salonu canlı yönetirsin: müşteriler gelir, makineler bozulur,
   içki dökülür, arada karar isteyen olaylar çıkar. Gecenin kasası o an ödenir; memnuniyet yılın geri kalanını etkiler. */

const KH_SURE = 78; // saniye; 20.00 ile 04.00 arası
const khPara = (n) => (n < 0 ? "−" : "+") + khTL(Math.abs(n));

/* ---------- Karar isteyen olaylar. k: koşul, m: metin, s: [düğme, sonuç(m, v, E)]; sonuç { t, p: kasa, h: hava, i: itibar } döner ---------- */
const khAd1 = (m, kad) => { const c = kad == null ? sec(["E", "K"]) : kad ? "K" : "E"; return adSec(c); };
const khP = (v, rol) => { const L = v.ekip.filter((p) => p.rol === rol); return L.length ? sec(L) : null; };
const KH_OLAY = [
  { id: "hileci", b: "İşaretli kart", k: (m) => [...m.acikMasa].some((e) => e.t === "blackjack" || e.t === "poker"), m: () => `Bir müşteri kartların köşesini tırnağıyla çiziyor olabilir. Altı eldir de kazanıyor.`, s: [
    ["Kameradan izlet", (m, v, E) => (m.H.D.guvenlik > 45 ? { t: "Kayıtlar her şeyi gösterdi. Adam gömleğinin içindeki aynayla birlikte kapıya kadar geçirildi.", p: E * 0.05, i: 1, h: 2 } : { t: "Güvenlik kaydı bulamadı, kamera iki aydır tavanı çekiyormuş.", p: -E * 0.05, h: -2 })],
    ["Hemen dışarı çıkar", (m) => (sans(0.62) ? { t: "Cebinden iki as düştü. Salon alkışladı.", h: 4, i: 1 } : { t: "Adam masumdu, yalnızca tırnak yiyordu. Bütün masa kalkıp gitti.", h: -9, i: -2 })],
    ["Görmezden gel", (m, v, E) => ({ t: "Sabaha kadar oynadı. Çıkarken size göz kırptı.", p: -E * 0.11 })]] },
  { id: "buyuk", b: "Büyük vurgun", k: (m) => m.H.kol > 3, m: (m) => `Emekli öğretmen ${khAd1(m, true)} Hanım ${KH_ESYA[(m.v.esya.find((e) => KH_ESYA[e.t].tur === "makine") || { t: "yedi" }).t].ad} makinesinde bahsinin 380 katını tutturdu. Makine ötüyor, herkes ayakta.`, s: [
    ["Şampanya patlat, tabelaya yaz", (m, v, E) => ({ t: "Fotoğrafı duvara asıldı. Gelen herkes o makineyi soruyor.", p: -E * 0.13, h: 10, i: 3, yag: 1 })],
    ["Parasını öde, geceye devam", (m, v, E) => ({ t: "Çeki imzaladın. Teşekkür etti, taksiye bindi.", p: -E * 0.1, h: 3 })],
    ["\"Makine arızalıydı\" de", () => { S.karma -= 5; return { t: "Kadın sustu, sonra telefonunu çıkardı. Video sabaha yarım milyon izlendi.", h: -14, i: -8 }; }]] },
  { id: "kira", b: "Titreyen eller", k: () => true, m: (m) => `${khAd1(m, false)}, yirmili yaşlarında. "Kira paramdı" diyor. Bir fiş daha istiyor, veresiye.`, s: [
    ["Oyunu bitir, taksi çağır", (m, v, E) => { S.karma += 4; return { t: "Hesabını kapattın, danışma hattının numarasını verdin, yol parasını da. Kapıda bir an durdu, sonra gitti.", p: -E * 0.02, h: 1, i: 2 }; }],
    ["Veresiye aç", (m, v, E) => { S.karma -= 7; return { t: "Bir saat sürdü. Senet cebinde, gözleri yerde çıktı.", p: E * 0.07, h: -3, i: -4 }; }],
    ["Garsona sen ilgilen de", () => { S.karma -= 2; return { t: "Garson ne diyeceğini bilemedi, su getirdi.", h: -2 }; }]] },
  { id: "denetim", b: "Müfettiş kapıda", k: () => true, m: () => "İki müfettiş geldi. Biri makinelere, öbürü kapıdaki kimlik defterine bakmak istiyor.", s: [
    ["Buyurun, her yer açık", (m, v, E) => { const s = []; if (v.ay.rtp < 87) s.push("ödeme oranı düşük"); if (!v.ay.sorumlu) s.push("sorumlu oyun önlemi yok"); if (m.H.D.guvenlik < 40) s.push("kapıda kimlik soran yok"); return s.length ? { t: `Tutanak tuttular: ${s.join(", ")}.`, p: -E * (0.12 + s.length * 0.08), i: -4 } : { t: "Defteri kapattılar, çayı içtiler. \"Keşke hepsi böyle olsa\" dediler.", i: 5, h: 2 }; }],
    ["Yarın gelin", () => ({ t: "Yarın gelecekler, hem de dört kişi. Bu akşam müşteriler huzursuz oldu.", i: -3, h: -4 })],
    ["Zarf uzat", (m, v, E) => { S.karma -= 8; return sans(0.4) ? { t: "Zarfı açmadan masaya bıraktılar, tutanağa bir satır daha eklediler.", p: -E * 0.55, i: -10 } : { t: "Zarf gitti, müfettişler de. İçin rahat değil.", p: -E * 0.1, i: -1 }; }]] },
  { id: "unlu", b: "Kapıda flaşlar", k: () => true, m: (m) => `Dizi oyuncusu ${khAd1(m)} ${sec(SOYADLAR)} üç arabayla geldi. Köşede sessiz bir yer istiyor.`, s: [
    ["VIP köşesini aç", (m, v, E) => (khSay(v, "vip") ? { t: "Gece boyu kaldı. Salonun adı iki magazin sitesinde geçti.", p: E * 0.12, i: 5, h: 4 } : { t: "VIP köşen yok. Palmiyenin arkasına bir sandalye koydunuz, on dakika oturdu.", h: -2, i: -1 })],
    ["Salonda gezdir, fotoğraf çektir", () => ({ t: "Kuyruk oldu, herkes fotoğraf çektirdi. Makineler yarım saat boş kaldı ama yüzler güldü.", h: 8, i: 2 })],
    ["Herkes gibi sıraya", () => (sans(0.5) ? { t: "Güldü ve sıraya girdi. İnsanlar buna bayıldı.", h: 6, i: 3 } : { t: "Arabaya geri bindi. \"Soğuk mekân\" diye yazdı.", i: -3 })]] },
  { id: "kavga", b: "Aynı makine", k: (m) => m.H.kol > 2, m: () => "İki müşteri aynı makineye oturmuş. Biri \"Isıtan benim\" diyor, öbürü \"Soğutan sensin\".", s: [
    ["Güvenliği gönder", (m) => (m.H.D.guvenlik > 45 ? { t: "İki dakikada ayrıldılar. Biri özür bile diledi.", h: 1 } : { t: "Güvenlik gelene kadar bir tabure uçtu.", h: -7, i: -1 })],
    ["İkisine de fiş ver", (m, v, E) => ({ t: "Yan yana iki makineye oturdular. Şimdi birbirlerine tavsiye veriyorlar.", p: -E * 0.02, h: 5 })],
    ["Yazı tura at", () => ({ t: "Para havaya kalktı, salon sustu. Kaybeden bile güldü.", h: sans(0.7) ? 6 : -2 })]] },
  { id: "elektrik", b: "Işıklar gitti", k: () => true, m: () => "Mahallenin elektriği kesildi. Makineler karardı, yalnız acil çıkış ışığı yanıyor.", s: [
    ["Jeneratörü çalıştır", (m, v, E) => ({ t: "Kırk saniyede geldi. Mazot kokusu bir saat kaldı.", p: -E * 0.05, h: 1 })],
    ["Mumlarla blackjack", (m) => (khP(m.v, "krupiye") ? { t: "Krupiyen el fenerinin ışığında kart dağıttı. Gecenin en güzel yarım saati oldu.", h: 9, i: 2, p: 0 } : { t: "Mum var, krupiye yok. Karanlıkta oturdunuz.", h: -6 })],
    ["Bekleyelim gelir", (m, v, E) => ({ t: "Geldi, kırk dakika sonra. Salonun üçte biri gitmişti.", p: -E * 0.14, h: -8 })]] },
  { id: "balina", b: "Büyük fiş", k: (m, v) => v.itibar >= 40, m: (m, v, E) => `Koyu takımlı biri masaya ${khTL(E * 0.6)} değerinde tek fiş koydu. "Tek el" diyor, "sonra giderim".`, s: [
    ["Kabul et", (m, v, E) => (sans(0.53) ? { t: "Kart açıldı, kasa aldı. Adam başını salladı ve çıktı.", p: E * 0.6, h: 2 } : { t: "Kart açıldı, adam aldı. Fişleri cebine koyarken parmakları titremedi bile.", p: -E * 0.6, h: 4, i: 1 })],
    ["Sınır koy, küçük fişle oynasın", (m, v, E) => ({ t: "Omuz silkti, bir saat küçük küçük oynadı.", p: E * 0.06 })],
    ["Kibarca geri çevir", () => ({ t: "Kartını bıraktı. Üstünde yalnızca bir telefon numarası var.", i: 1 })]] },
  { id: "veda", b: "On dört kişilik masa", k: () => true, m: () => "Bekârlığa veda grubu geldi. On dört kişi, on üçü şarkı söylüyor, biri uyuyor.", s: [
    ["Hepsini içeri al", (m, v, E) => (v.ay.ikram >= 2 ? { t: "Bar boşaldı, kasa doldu. Damat rulette kırmızıya oynayıp ağladı.", p: E * 0.1, h: 3 } : { t: "İçki yok denince şarkı ağıta döndü. Yine de oynadılar.", p: E * 0.05, h: -4 })],
    ["Yarısı bugün, yarısı yarın", () => ({ t: "Kura çektiler. Damat dışarıda kaldı.", h: -1, p: 0 })],
    ["Sahneye çıkar", (m, v) => (khSay(v, "sahne") ? { t: "Üç şarkı söylediler, dördüncüsünü bütün salon söyledi.", h: 9, i: 2 } : { t: "Sahne yok, masanın üstüne çıktılar. Masa dayandı, krupiye dayanamadı.", h: -5 })]] },
  { id: "yayin", b: "Canlı yayın", k: () => true, m: (m) => `${khAd1(m)} adında biri telefonunu kaldırmış, makineleri ve oturanları canlı yayınlıyor. Dört bin kişi izliyor.`, s: [
    ["Müşterilerin yüzü çıkmasın de", () => ({ t: "Kamerayı kendine çevirdi, salonu övdü. Oturanlar rahatladı.", h: 5, i: 3 })],
    ["Bırak çeksin", () => (sans(0.5) ? { t: "Yayın patladı, kapıda sıra oldu.", i: 6, h: 1 } : { t: "Görüntüde bir müşteri vardı, işyerinde sandığı eşi de izliyordu.", i: -4, h: -7 })],
    ["Telefonu kapattır", () => ({ t: "Yayın \"kapatıyorlar beni\" diye bitti.", i: -2 })]] },
  { id: "tepsi", b: "Kırk bardak", k: (m, v) => !!khP(v, "garson"), m: (m, v) => { m.kisiO = khP(v, "garson"); return `${m.kisiO.ad} kırk bardaklık tepsiyi salonun tam ortasında düşürdü. Müzik bile durdu.`; }, s: [
    ["Yanına git, birlikte toplayın", (m) => { m.kisiO.moral = kis(m.kisiO.moral + 14); return { t: `Patron yere çömelince iki müşteri de yardıma geldi. ${m.kisiO.ad} bunu unutmaz.`, h: 6 }; }],
    ["Alkış iste", (m) => ({ t: `Salon alkışladı, ${m.kisiO.ad} reverans yaptı.`, h: 7 })],
    ["Maaşından kes", (m) => { m.kisiO.moral = kis(m.kisiO.moral - 22); return { t: `${m.kisiO.ad} başını eğdi. Öbür garsonlar da tepsileri yavaş taşımaya başladı.`, h: -4 }; }]] },
  { id: "fazla", b: "Fazla ödeme", k: (m, v) => !!khP(v, "krupiye"), m: (m, v, E) => { m.kisiO = khP(v, "krupiye"); return `Krupiye ${m.kisiO.ad} bir müşteriye ${khTL(E * 0.06)} fazla ödedi. Fark ettiğinde müşteri montunu giyiyordu.`; }, s: [
    ["Helal olsun, kapat", (m, v, E) => { m.kisiO.moral = kis(m.kisiO.moral + 10); return { t: `${m.kisiO.ad} derin bir nefes aldı. O geceden sonra iki kez sayıyor.`, p: -E * 0.06, h: 2 }; }],
    ["Müşteriden kibarca iste", (m, v, E) => (sans(0.55) ? { t: "\"Ben de fazla geldi demiştim\" dedi, geri verdi. Kahvesi salondan.", h: 4, i: 2 } : { t: "\"Kasa hata yapmaz\" dedi ve çıktı. Haklıydı da.", p: -E * 0.06, h: -3 })],
    ["Krupiyeye ödet", (m) => { m.kisiO.moral = kis(m.kisiO.moral - 28); return { t: `${m.kisiO.ad} sustu. Molada telefonla birine iş sordu.`, h: -1 }; }]] },
  { id: "yuzuk", b: "Fıskiyede bir yüzük", k: (m, v) => khSay(v, "fiskiye") > 0, m: () => "Temizlik görevlisi fıskiyeden tek taş bir yüzük çıkardı. İçinde bir isim yazıyor.", s: [
    ["Anons yaptır", () => { S.karma += 2; return { t: "Sahibi koşarak geldi. Oraya bilerek atmış, sonra pişman olmuş.", h: 8, i: 2 }; }],
    ["Kayıp eşyaya koy", () => ({ t: "Kutuda bir yüzük, üç şemsiye, bir takma diş var.", h: 0 })],
    ["Cebine at", (m, v, E) => { S.karma -= 6; return { t: "Kimse görmedi. Kamera gördü.", p: E * 0.05, i: sans(0.4) ? -7 : 0 }; }]] },
  { id: "marti", b: "Rulette bir martı", k: (m) => [...m.acikMasa].some((e) => e.t === "rulet"), m: () => "Pencereden giren martı rulet örtüsüne kondu. Tam 9'un üstünde duruyor ve kıpırdamıyor.", s: [
    ["Bahsini kabul et", (m, v, E) => (sans(0.2) ? { t: "9 geldi. Martıya bir simit verildi, salon ayakta alkışladı.", p: -E * 0.03, h: 14, i: 5, yag: 1 } : { t: `${rnd(10, 36)} geldi. Martı örtüye bakıp gitti, o da herkes gibi.`, h: 7, i: 1 })],
    ["Simitle dışarı al", () => ({ t: "Simidi aldı, gitmedi. Yarım saat sonra kendi canı istedi.", h: 5 })],
    ["Masayı kapat", (m, v, E) => ({ t: "Masa bir saat kapalı kaldı. Martı değil, oyuncular gitti.", p: -E * 0.05, h: -4 })]] },
];

/* ---------- Gecenin başı ---------- */
function khGeceBasla(m) {
  const v = m.v, g = khGece(v); if (g.n >= 4 || S.hapis || m.canli) return; const G = KH_GECE[g.n]; g.n++; khDuzen(m); const H = m.H;

  Object.assign(m, { canli: 1, E: Math.max(20000, H.gece * G[1] * 2.4), gz: 0, kasa: 0, ek: 0, hava: Math.round(v.mem * 0.45 + H.hedef * 0.55), gorev: [], musteri: 0, ayrilan: 0, mutlu: 0, oyunK: {}, itb: 0, hz: 1, gad: G[0], ol: [], olT: [0.2 + Math.random() * 0.07, 0.45 + Math.random() * 0.08, 0.7 + Math.random() * 0.1], son: 0, gT: 3, N: Math.round(H.N * G[1]), yorum: [] });
  const L = KH_OLAY.filter((o) => o.k(m, v)).sort(() => Math.random() - 0.5), es = v.sonO || []; m.ol = [...L.filter((o) => !es.includes(o.id)), ...L.filter((o) => es.includes(o.id))].slice(0, 3); v.sonO = m.ol.map((o) => o.id);
  m.hv0 = m.hava; v.acik = { kasa: 0, hava: m.hava, ad: G[0], itb: 0 }; m.K = m.K.filter((k) => k.uni); for (const s of m.kol) s.dolu = null; kaydet();
  m.sahne.classList.add("canli"); m.q("#kh-yag").style.display = ""; m.sahne.style.setProperty("--g", G[2]); if (m.R.yak > 1) { m.R.yak = 1; } kzSes("buyuk"); khSoyle(m, `${G[0]} başladı. Kapılar açık!`); m.uniIs = {}; khHud(m);
  m.giden = (k) => { if (k.uni) return; m.ayrilan++; const s = kis(k.mut); m.mutT = (m.mutT || 0) + s; if (s >= 60) m.mutlu++; m.hava = kis(m.hava + (s - m.hava) * 0.035); if (Math.random() < 0.4 && m.yorum.length < 5) m.yorum.push(khYorum(v, H, m.gad)); };
  m.gorevCiz = (c) => khGorevCiz(m, c);
}
function khHud(m) {
  const v = m.v; m.q("#kh-ust").innerHTML = `<div class="kh-ch"><span><b id="kh-saat">20.00</b><small>${m.gad}</small></span></div><div class="kh-ch"><span><b id="kh-kasa">₺0</b><small>Kasa</small></span></div><div class="kh-ch"><span><b id="kh-mus">0</b><small>Müşteri</small></span></div><div class="kh-ch m" id="kh-hava"></div>`;
  m.q("#kh-alt").innerHTML = `<div class="kh-hiz"><button data-k="hiz" data-v="1" aria-pressed="true">1×</button><button data-k="hiz" data-v="2" aria-pressed="false">2×</button><button data-k="kapat">Erken kapat</button></div><p class="kh-ip" id="kh-ip">Baloncuklara dokun: tamir et, sil, içki götür</p>`; khHudYaz(m);
}
function khHudYaz(m) {
  const t = 20 * 60 + Math.min(1, m.gz / KH_SURE) * 480, s = Math.floor(t / 60) % 24, d = Math.floor(t % 60 / 10) * 10; m.q("#kh-saat").textContent = `${String(s).padStart(2, "0")}.${String(d).padStart(2, "0")}`;
  const k = m.q("#kh-kasa"); k.textContent = (m.kasa < 0 ? "−" : "") + khTL(Math.abs(m.kasa)); k.className = m.kasa >= 0 ? "iyi" : "kt"; m.q("#kh-mus").textContent = NF.format(m.musteri); const h = Math.round(m.hava); if (m.hvY !== h) { m.hvY = h; m.q("#kh-hava").innerHTML = `${khYuz(h)}<span><b>${h}</b><small>Hava</small></span>`; }
}

/* oynayan müşterinin bir eli: kasa hedef eğriyi izler, tek tek eller sallanır */
function khTik(m, k) {
  const oyn = Math.max(1, m.K.filter((q) => q.is === "otur" && q.ne === "oyna").length), u = Math.min(1, m.gz / KH_SURE), hedef = m.E * u * u * (3 - 2 * u), fark = hedef - (m.kasa - m.ek), w = (KH_ESYA[k.it.t].kz * khLv(k.it)) / KH_ESYA[k.it.t].k / 9000, bir = Math.max(m.E * 0.0011, fark / oyn) * kis(w, 0.4, 2.6);
  const kay = Math.random() < 0.3, n = kay ? -bir * (0.7 + Math.random() * 1.9) : bir * (0.8 + Math.random() * 1.7), tr = KH_ESYA[k.it.t].ad; m.kasa += n; m.oyunK[tr] = (m.oyunK[tr] || 0) + n; k.mut += kay ? 3.2 + Math.random() * 3 : -(1.5 + Math.max(0, 92 - m.v.ay.rtp) * 0.25); if (kay && Math.random() < 0.5) khDuy(k, "iyi");
  if (Math.random() < 0.26 && !sakinHareket()) m.yz.push({ a: khPara(n), x: k.x, y: k.y, t: 0, ms: 950, r: n > 0 ? "#6bf0a0" : "#ff8a7a", b: Math.abs(n) > m.E * 0.012 ? 15 : 12 }); if (Math.random() < 0.05) kzSes(kay ? "para" : "fis");
}

/* ---------- Gecenin akışı ---------- */
function khGeceAdim(m, dt) {
  const v = m.v, H = m.H; m.gz += dt; const u = m.gz / KH_SURE, oyn = m.kol.filter((s) => s.tur === "makine" || s.tur === "masa").length;
  // geliş: 21.00'den sonra dolar, 03.00'te boşalır
  const egri = u < 0.12 ? u / 0.12 : u > 0.82 ? Math.max(0, (1 - u) / 0.18) : 1, h = Math.min(56, Math.round((oyn * Math.min(1.15, H.dol * KH_GECE[Math.max(0, khGece(v).n - 1)][1]) * 1.12 + 2) * egri)), n = m.K.filter((k) => !k.uni && !k.gidiyor).length;
  m.dg = (m.dg || 0) - dt; if (n < h && m.dg <= 0 && u < 0.9) { m.dg = (0.2 + Math.random() * 0.4) / (1 + v.boy * 0.45); const k = khYeniKisi(m, { mut: kis(m.hv0 * 0.6 + m.hava * 0.4 + rnd(-14, 14)), hiz: 2.4 + v.boy * 0.15 + Math.random() * 0.5 }); k.vip = Math.random() < 0.05; }
  m.musteri = Math.max(m.musteri, Math.round(m.N * Math.min(1, u * 1.12)));
  if (u > 0.93) for (const k of m.K) if (!k.uni && !k.gidiyor && Math.random() < dt * 1.6) khCik(m, k);
  // iş çıkar: arıza, dökülen içki, içki isteyen
  m.gT -= dt; if (m.gT <= 0 && u < 0.88) { m.gT = Math.max(2.1, 5.6 - v.boy * 0.8) * (0.7 + Math.random() * 0.7); khGorevAc(m); }
  for (const g of m.gorev) khGorevAdim(m, g, dt); m.gorev = m.gorev.filter((g) => !g.bitti);
  // karar
  if (m.ol.length && u >= m.olT[3 - m.ol.length]) khOlayAc(m, m.ol.shift());
  m.son -= dt; if (m.son <= 0) { m.son = 0.25; khHudYaz(m); Object.assign(v.acik, { kasa: m.kasa, hava: m.hava, itb: m.itb, oran: Math.min(1, u) }); }
  if (u >= 1 && !m.K.some((k) => !k.uni) || u > 1.12) khGeceBitir(m);
}

/* ---------- Küçük işler ---------- */
const KH_IS = { ariza: ["teknisyen", "tek", "Makine arızalandı", 1.9, "#ff9d4a"], dok: ["temizlik", "tem", "İçki döküldü", 1.5, "#6fd0ff"], icki: ["garson", "gar", "Müşteri içki istiyor", 0.7, "#ffd23d"] };
function khGorevAc(m) {
  const D = m.H.D, L = [["icki", 3 + (m.v.ay.ikram >= 2 ? 1.5 : 0)], ["dok", 2.2 * (1.3 - D.temizlik / 160)], ["ariza", 1.7 * (1.4 - m.v.esya.reduce((a, e) => a + e.dur, 0) / m.v.esya.length / 130)]]; let r = Math.random() * L.reduce((a, x) => a + x[1], 0); const tip = (L.find((x) => (r -= x[1]) <= 0) || L[0])[0], g = { tip, t: 0 };
  if (tip === "ariza") { const M = m.v.esya.filter((e) => KH_ESYA[e.t].tur === "makine" && !e.ariza && khOn(e).some(([a, b]) => `${a},${b}` in m.Y)); if (!M.length) return; const e = sec(M); g.e = e; e.ariza = 1; g.x = e.x + 0.5; g.y = e.y + 0.5; g.kare = khOn(e).find(([a, b]) => `${a},${b}` in m.Y); g.z = 88; for (const k of m.K) if (k.it === e) { k.mut -= 7; khDuy(k, "kotu", 2); k.t = Math.min(k.t, 0.6); } kzSes("kop"); }
  else if (tip === "dok") { const Y = Object.keys(m.Y).map((q) => q.split(",").map(Number)), [a, b] = sec(Y); if (m.gorev.some((q) => q.tip === "dok" && q.kare[0] === a && q.kare[1] === b)) return; g.kare = [a, b]; g.x = a + 0.5; g.y = b + 0.5; g.z = 16; kzSes("pat", 1); }
  else { const K = m.K.filter((k) => !k.uni && k.is === "otur" && !k.ister && k.t > 3); if (!K.length) return; const k = sec(K); k.ister = 1; g.k = k; g.x = k.x; g.y = k.y; g.kare = k.kol.g; g.z = 58; }
  m.gorev.push(g);
}
function khGorevBit(m, g, iyi) {
  g.bitti = 1; const el = g.el && iyi; if (g.e) delete g.e.ariza; if (g.k) { g.k.ister = 0; if (iyi) { g.k.mut += 9; khDuy(g.k, "iyi", 2); } else { g.k.mut -= 11; khDuy(g.k, "kotu", 2); } }
  if (iyi) { m.hava = kis(m.hava + (el ? 1.7 : 0.3)); if (el) { const c = m.E * 0.0045; m.kasa += c; m.ek += c; } m.yapilan = (m.yapilan || 0) + 1; kzSes(g.tip === "icki" ? "bilye" : "horoz", 1); m.yz.push({ a: el ? `✓ ${khPara(m.E * 0.0045)}` : "✓", x: g.x, y: g.y, t: 0, ms: 1000, r: "#6bf0a0", b: 16 }); } else m.hava = kis(m.hava - 1);
}
/* elemanı yolla; yoksa işi sen yaparsın, kasadan biraz gider */
function khGorevYolla(m, g, el) {
  if (el) g.el = 1;
  if (g.at) { g.at.kos = 2.4; return; } const [rol, u, , sure] = KH_IS[g.tip], bos = m.K.filter((k) => k.uni === u && !k.mesgul).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
  if (!bos) { if (!el) return; if (m.K.some((k) => k.uni === u)) return khSoyle(m, `${KH_ROL[rol].ad} meşgul, birazdan bakar.`); const c = m.E * 0.006; m.kasa -= c; m.ek -= c; khSoyle(m, `${KH_ROL[rol].ad} yok, işi kendin yaptın.`); g.ben = 1.6; return; }
  if (!khGit(m, bos, g.kare, () => { bos.is = "bek"; bos.poz = 1; bos.t = sure * (1.35 - bos.p.yet / 170); bos.sonra2 = () => { bos.mesgul = 0; bos.kos = 1; if (!g.bitti) khGorevBit(m, g, true); }; })) return; bos.mesgul = 1; bos.kos = el ? 2.4 : 1.6; g.at = bos;
}
function khGorevAdim(m, g, dt) {
  g.t += dt; if (g.k && (g.k.sil || g.k.is !== "otur") && !g.bitti) { if (g.at) { g.at.mesgul = 0; g.at.kos = 1; } g.bitti = 1; g.k.ister = 0; return; }
  if (g.ben) { g.ben -= dt; if (g.ben <= 0) khGorevBit(m, g, true); return; }
  if (!g.at) { const D = m.H.D[KH_IS[g.tip][0]]; if (g.t > 9.5 - D * 0.065) khGorevYolla(m, g, false); }
  const son = g.tip === "icki" ? 11 : 17; if (g.t > son && !g.at) { if (g.tip === "icki") khGorevBit(m, g, false); else m.hava = kis(m.hava - dt * 0.35); }
  if (g.tip === "dok" && !g.at) for (const k of m.K) if (!k.uni && Math.hypot(k.x - g.x, k.y - g.y) < 0.6 && !k.basti) { k.basti = 1; k.mut -= 6; khDuy(k, "kotu"); }
}
const KH_BLN = { ariza: "M-5 5L2-2M2-2a4 4 0 0 1 5-5L4-4l1 2 2 1 3-3a4 4 0 0 1-5 5L-2 8z", dok: "M0-8q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11z", icki: "M-6-7H6L1 0V6H4V8H-4V6H-1V0z" };
function khGorevCiz(m, c) {
  const R = m.R;
  for (const g of m.gorev) { if (g.tip === "dok") { const [X, Y] = R.ek(g.x, g.y); c.globalAlpha = 0.8; c.fillStyle = "#c98a2b"; c.beginPath(); c.ellipse(X, Y, 15 * R.s, 7 * R.s, 0, 0, 7); c.ellipse(X + 12 * R.s, Y + 4 * R.s, 6 * R.s, 3 * R.s, 0, 0, 7); c.fill(); c.globalAlpha = 1; } }
  for (const g of m.gorev) {
    const [X, Y0] = R.ek(g.x, g.y, g.z), z = Math.sin(m.t / 190 + g.x) * 2.4, r = 14.5, Y = Y0 - 15 + z, ac = g.t > 7 && !g.at; c.fillStyle = g.at || g.ben ? "#dfe6f0" : ac ? "#ff6b5e" : "#ffffff"; c.strokeStyle = "rgba(20,8,40,.9)"; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, r, 0.35 * Math.PI, 2.65 * Math.PI); c.lineTo(X, Y + r + 8); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(X, Y); const p = new Path2D(KH_BLN[g.tip]); if (g.tip === "ariza") { c.strokeStyle = ac ? "#fff" : "#c05a10"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(-5, 6); c.lineTo(2, -1); c.stroke(); c.beginPath(); c.arc(4.5, -3.5, 4, 0.2, 4.5); c.stroke(); } else { c.fillStyle = ac ? "#fff" : g.tip === "dok" ? "#2b8fd8" : "#b3203a"; c.fill(p); } c.restore();
  }
}
function khGeceDokun(m, X, Y) {
  let en = null, u = 34; for (const g of m.gorev) { const [a, b] = m.R.ek(g.x, g.y, g.z), d = Math.min(Math.hypot(X - a, Y - b + 15), Math.hypot(X - a, Y - b - g.z * m.R.s * 0.5) + 6); if (d < u) { u = d; en = g; } } if (en) { kzSes("tik"); return khGorevYolla(m, en, true); }
  // müşteriye dokun: halini gör
  let k = null; u = 24; for (const q of m.K) { if (q.uni) continue; const [a, b] = m.R.ek(q.x, q.y, 26), d = Math.hypot(X - a, Y - b); if (d < u) { u = d; k = q; } } if (k) khDuy(k, k.mut >= 62 ? "iyi" : k.mut >= 42 ? "orta" : "kotu", 2.2);
}

/* ---------- Karar kartı ---------- */
function khOlayAc(m, o) {
  if (!o) return; const v = m.v; m.dur = 1; kzSes("gerilim"); m.kisiO = null; const mt = o.m(m, v, m.E);
  const e = document.createElement("div"); e.className = "kz-pano kh-olay"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", o.b); e.innerHTML = `<div class="kz-pn"><b class="kz-pb">${esc(o.b)}</b><div class="kz-pi"><p>${esc(mt)}</p></div><div class="kh-se">${o.s.map(([a], i) => `<button data-i="${i}">${esc(a)}</button>`).join("")}</div></div>`; m.sahne.append(e);
  e.addEventListener("click", (x) => {
    const b = x.target.closest("[data-i]"); if (!b || e.bitti) return; e.bitti = 1; const r = o.s[+b.dataset.i][1](m, v, m.E) || {}; if (r.p) { m.kasa += r.p; m.ek += r.p; } if (r.h) m.hava = kis(m.hava + r.h); if (r.i) m.itb += r.i;
    const L = []; if (r.p) L.push(`<span class="${r.p > 0 ? "iyi" : "kt"}">Kasa ${khPara(r.p)}</span>`); if (r.h) L.push(`<span class="${r.h > 0 ? "iyi" : "kt"}">Hava ${r.h > 0 ? "+" : "−"}${Math.abs(r.h)}</span>`); if (r.i) L.push(`<span class="${r.i > 0 ? "iyi" : "kt"}">İtibar ${r.i > 0 ? "+" : "−"}${Math.abs(r.i)}</span>`);
    kzSes((r.p || 0) + (r.h || 0) * m.E * 0.01 + (r.i || 0) * m.E * 0.01 >= 0 ? "horoz" : "yok", 3); if (r.yag && !sakinHareket()) kzYagmur(m, m.q("#kh-yag"), [], 2600, 50); const c = m.sahne; Object.assign(v.acik, { kasa: m.kasa, hava: m.hava, itb: m.itb });
    e.querySelector(".kz-pi").innerHTML = `<p>${esc(r.t || "")}</p>${L.length ? `<div class="kh-et">${L.join("")}</div>` : ""}`; e.querySelector(".kh-se").innerHTML = '<button data-d>Geceye dön</button>'; const d = e.querySelector("[data-d]"); d.focus({ preventScroll: true }); d.addEventListener("click", () => { e.remove(); m.dur = 0; });
  });
  const b = e.querySelector("[data-i]"); if (b) b.focus({ preventScroll: true });
}
function khGeceTus(m, k, d, b) {
  if (k === "hiz") { m.hz = +d; m.q("#kh-alt").querySelectorAll('[data-k="hiz"]').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === d)); return kzSes("tik"); }
  if (k === "kapat") { m.dur = 1; const p = kzPano(m.sahne, "Erken kapat", "<p>Işıkları yakarsan içerideki müşteri bozulur, kasa da olduğu yerde kalır.</p>", [["Devam et", () => { m.dur = 0; }], ["Kapat", () => { m.dur = 0; m.hava = kis(m.hava - 6 * (1 - Math.min(1, m.gz / KH_SURE))); khGeceBitir(m); }, "ana"]]); p.addEventListener("click", (e) => { if (e.target === p) m.dur = 0; }); }
}

/* ---------- Kapanış ---------- */
/* kasayı öder, memnuniyeti ve itibarı işler; yarıda kalan gece de buradan geçer */
function khGeceOde(v, g) {
  const H = khHesap(v), oran = g.oran == null ? 0 : g.oran, gid = H.geceGider * Math.max(0.35, oran), brut = g.kasa, dev = Math.max(0, brut) * KH_DEVLET, net = (brut - dev - gid) * (v.ortak ? 1 - v.ortak.pay : 1), once = v.mem, i0 = v.itibar;
  para(Math.round(net * S.fiyat)); v.mem = kis(Math.round(v.mem + kis((g.hava - v.mem) * 0.42, -8, 9))); v.itibar = kis(v.itibar + kis(Math.round((g.itb || 0) + (g.hava - 55) * 0.04), -12, 9)); st("mutluluk", net > 0 ? 3 : -2);
  if (S.para < 0) S.para = Math.round(S.para);
  kayit(`${v.ad}, ${g.ad.toLocaleLowerCase("tr")}: kasa ${khTL(Math.abs(brut))}${brut < 0 ? " eksi" : ""}, eline ${net >= 0 ? "" : "eksi "}${khTL(Math.abs(net))} geçti.`, net >= 0 ? "para" : "kotu"); return { net, dev, gid, brut, dm: v.mem - once, di: v.itibar - i0 };
}
function khGeceBitir(m) {
  const v = m.v; if (!m.canli) return; m.canli = 0; m.dur = 0; for (const e of v.esya) delete e.ariza; m.gorev = []; m.gorevCiz = null; m.giden = null; const g = { ...v.acik, kasa: m.kasa, hava: m.hava, itb: m.itb, oran: Math.min(1, m.gz / KH_SURE), ad: m.gad }; v.acik = null;
  const r = khGeceOde(v, g), en = Object.entries(m.oyunK).sort((a, b) => b[1] - a[1])[0]; while (m.yorum.length < 3) m.yorum.push(khYorum(v, m.H, m.gad)); v.yorum = [...m.yorum.slice(0, 3), ...v.yorum].slice(0, 18); v.esya.forEach((e) => { if (KH_ESYA[e.t].tur === "makine") e.dur = kis(e.dur - 1, 5, 100); });
  rozetVer("gala"); if (g.hava >= 85 && g.oran >= 1) rozetVer("unutulmaz"); kaydet(); ciz(true); kzSes(r.net >= 0 ? "buyuk" : "yok"); if (r.net > 0 && !sakinHareket()) kzYagmur(m, m.q("#kh-yag"), [], 3200, 60);
  const sat = (a, n) => `<div><span>${a}</span><b class="${n < 0 ? "kt" : ""}">${n < 0 ? "−" : ""}${khTL(Math.abs(n))}</b></div>`, dg = (n, a) => (n ? `<span class="${n > 0 ? "iyi" : "kt"}">${a} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>` : "");
  const e = document.createElement("div"); e.className = "kz-pano kh-son"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", "Gecenin karnesi"); e.innerHTML = `<div class="kz-pn"><div class="kh-sb">${khYuz(g.hava)}<b>${g.hava >= 80 ? "Unutulmaz bir gece" : g.hava >= 62 ? "Güzel geceydi" : g.hava >= 45 ? "İdare eder" : "Zor bir gece"}</b><small>${esc(g.ad)}, ${esc(v.ad)}</small></div><div class="kz-pi"><strong class="${r.net >= 0 ? "iyi" : "kt"}">${r.net >= 0 ? "+" : "−"}${khTL(Math.abs(r.net))}</strong><div class="kh-et">${dg(r.dm, "Memnuniyet")}${dg(r.di, "İtibar")}<span>${NF.format(m.musteri)} müşteri</span></div>
    <div class="kh-df">${sat("Kasa", r.brut)}${sat("Devlet payı", -r.dev)}${sat("Gecenin gideri", -r.gid)}${v.ortak ? sat("Ortağın payı", -(r.brut - r.dev - r.gid) / 2) : ""}${en ? `<div><span>En çok bırakan</span><b>${en[0]}</b></div>` : ""}</div>${m.yorum.slice(0, 3).map(khYorumH).join("")}</div><div class="kz-pd"><button data-d class="ana">Salona dön</button></div></div>`; m.sahne.append(e);
  e.querySelector("[data-d]").addEventListener("click", () => { e.remove(); m.sahne.classList.remove("canli"); m.q("#kh-yag").style.display = "none"; m.K = m.K.filter((k) => k.uni); m.K.forEach((k) => { k.mesgul = 0; k.kos = 1; k.sonra2 = null; }); for (const s of m.kol) s.dolu = null; m.R.cw = 0; khDuzen(m); khDoldur(m); khUstYaz(m); khSekYaz(m); khAltYaz(m); });
}
ROZETLER.push({ id: "gala", ad: "Kapılar açık", acik: "Kumarhanende bir gala gecesi yönet" }, { id: "unutulmaz", ad: "Unutulmaz gece", acik: "Gala gecesini 85 ve üstü havayla kapat" });

/* pencere kapanırsa açık gece o anki kasayla kapanır */
const _khSayfaKapat = sayfaKapat; sayfaKapat = function () { _khSayfaKapat(); if (S && S.varlik) khYarim(khVar()); };
const _khSayfaGeri = sayfaGeri; sayfaGeri = function () { _khSayfaGeri(); if (S && S.varlik && !document.querySelector("#sheet .kh-sahne")) khYarim(khVar()); };
ONCE_KANCA.unshift(() => khYarim(khVar()));

/* ---------- Kumarhane sahibinin yılı ---------- */
const khO = () => khVar() || { ad: "Kumarhanen", ekip: [], esya: [], mem: 0, itibar: 0 }, khOE = (d) => { const v = khO(); v.itibar = kis(v.itibar + (d.i || 0)); v.mem = kis(v.mem + (d.m || 0)); if (d.p) para(Math.round(fx(d.p))); };
const khOK = (rol) => { const v = khO(), L = v.ekip.filter((p) => !rol || p.rol === rol); return L[(S.yas * 7) % Math.max(1, L.length)] || { ad: "Çalışanın", soyad: "" }; };
const khAcik = () => !!khVar() && !S.hapis;
OLAYLAR.push(
  { id: "kh-telefon", w: 2.4, k: khAcik, b: "Gece yarısı telefon", m: () => `"Kocam her akşam sizde. Emekli maaşı üç günde bitiyor. Lütfen onu içeri almayın." ${ek(khO().ad, "in")} kapısındaki defterde adı var.`, s: [
    { a: "Kapıya fotoğrafını as, alınmasın", f: () => { khOE({ i: 2 }); S.karma += 5; return "Adam iki akşam kapıdan döndü, sana ağır sözler söyledi. Bir ay sonra karısı bir kavanoz reçel yolladı."; } },
    { a: "Günlük sınır koy", f: () => { khOE({ i: 1 }); S.karma += 2; return "Sınırı dolunca krupiye kartını kapattı. Yarım bir çözüm, ama bir çözüm."; } },
    { a: "Müşterinin işine karışamayız", f: () => { khOE({ p: 45e3, i: -2 }); S.karma -= 6; st("mutluluk", -3); return { m: "Adam oynamaya devam etti. Telefon bir daha çalmadı.", t: "kotu" }; } },
  ] },
  { id: "kh-harac", w: 1.8, k: khAcik, b: "İki ağır palto", m: () => `İki adam ${ek(khO().ad, "e")} geldi, hiç oynamadı. "Buranın camları çok güzel" dediler. "Yazık olmasın."`, s: [
    { a: "Polise git", f: () => { if (khO().ekip.some((p) => p.rol === "guvenlik") || sans(0.5)) { khOE({ i: 4 }); return "Kamera kaydını verdin. Adamlar üç gün sonra başka bir işten alındı."; } khOE({ i: -1, p: -260e3 }); return { m: "Şikâyetin dosyaya girdi. O gece iki cam indi.", t: "kotu" }; } },
    { a: "İstediklerini ver", f: () => { khOE({ p: -420e3 }); S.karma -= 3; return { m: `${tl(fx(420e3))} gitti. Paltolular "seneye görüşürüz" dedi.`, t: "kotu" }; } },
    { a: "Çay ısmarla, oyuna davet et", f: () => (sans(0.45) ? (khOE({ p: 180e3, i: 1 }), "İkisi de rulete oturdu, ikisi de kaybetti. Bir daha paltosuz geldiler.") : (khOE({ p: -200e3, i: -2 }), { m: "Çayı içtiler, bardakları da kırdılar.", t: "kotu" })) },
  ] },
  { id: "kh-rakip", w: 2, k: khAcik, b: "Karşıya yeni tabela", m: () => `${ek(khO().ad, "in")} tam karşısına yeni bir salon açılıyor. Tabelası seninkinden iki metre uzun.`, s: [
    { a: "Müşterilerine jest yap", f: () => { khOE({ p: -350e3, m: 6, i: 2 }); return "Eski müşterilere adı yazılı fişler hazırlattın. Açılış gecesi karşıya bakıp yine sana girdiler."; } },
    { a: "Açılışına çiçek gönder", f: () => { khOE({ i: 3, m: -2 }); return "Sahibi teşekküre geldi, kahve içtiniz. Rakip oldunuz ama düşman olmadınız."; } },
    { a: "Daha uzun tabela yaptır", f: () => { khOE({ p: -500e3, i: sans(0.6) ? 4 : -1 }); return "Tabela şimdi limandan görünüyor. Uyuyamayan komşular da görüyor."; } },
  ] },
  { id: "kh-dugun", w: 1.8, k: (s) => khAcik() && khO().ekip.length > 4, b: "Salonda düğün", m: () => `${ek(khOK().ad, "in")} düğünü var. ${ek(khO().ad, "i")} bir öğleden sonralığına istiyor.`, s: [
    { a: "Salon senin, pasta benden", f: () => { khOE({ p: -90e3, m: 3 }); khO().ekip.forEach((p) => { p.moral = kis(p.moral + 14); }); st("mutluluk", 5); return "Gelin buketi rulet masasına attı. Kırmızı 7'ye düştü."; } },
    { a: "Olur, ama mesaiden sonra", f: () => { khO().ekip.forEach((p) => { p.moral = kis(p.moral + 4); }); return "Nikâh gece üçte kıyıldı. Şahitler esniyordu."; } },
    { a: "Burası düğün salonu değil", f: () => { khO().ekip.forEach((p) => { p.moral = kis(p.moral - 12); }); return { m: "Düğün otoparkta oldu. Müziği bütün gece salondan duyuldu.", t: "kotu" }; } },
  ] },
  { id: "kh-sel", w: 1.5, k: khAcik, b: "Liman taştı", m: () => `Gece fırtınasında deniz ${ek(khO().ad, "in")} kapısına kadar geldi. Halı ıslak, makineler tütüyor.`, s: [
    { a: "Hepsini hemen tamir ettir", f: () => { khOE({ p: -650e3, i: 1 }); return "Üç gün üç gece kurutma makineleri çalıştı. Salon açıldığında kimse bir şey fark etmedi."; } },
    { a: "Silip açalım", f: () => { khO().esya.forEach((e) => { e.dur = kis(e.dur - rnd(18, 34), 5, 100); }); khOE({ m: -4 }); return { m: "Açtınız. Salon bir ay deniz koktu, bir makineden yengeç çıktı.", t: "kotu" }; } },
  ] },
  { id: "kh-film", w: 1.6, k: (s) => khAcik() && khO().itibar >= 45, b: "Film ekibi", m: () => `Bir yönetmen soygun filmini ${ek(khO().ad, "de")} çekmek istiyor. Bir hafta, hep gece.`, s: [
    { a: "Kapat, çeksinler", f: () => { khOE({ p: 420e3, i: 6, m: -3 }); return "Film vizyona girdi. Turistler şimdi \"kasanın patladığı yeri\" soruyor."; } },
    { a: "Bana da bir rol", f: () => { khOE({ p: 250e3, i: 5 }); st("mutluluk", 6); return "Dört saniye göründün: \"Kimse kıpırdamasın\" denince kıpırdamayan adam sensin."; } },
    { a: "Müşterim rahatsız olur", f: () => { khOE({ m: 2 }); return "Yönetmen karşı salona gitti. Senin müşterilerin sessizliği sevdi."; } },
  ] },
  { id: "kh-teklif", w: 1.4, k: (s) => khAcik() && !khO().ortak && khO().mem >= 60 && khO().gecmis.length >= 2, b: "Zincir otelden teklif", m: () => `Bir otel zinciri ${khO().ad} için ${tl(fx(khO().deger * 1.3))} veriyor. Adı kalacak, sen kalmayacaksın.`, s: [
    { a: "Sat", f: () => { const v = khVar(); if (!v) return "Teklif geri çekildi."; const n = fx(v.deger * 1.3); S.varlik = S.varlik.filter((x) => x !== v); para(n); return `İmzayı attın, ${tl(n)} hesabında. Çıkarken bir makineye son bir kez elini sürdün.`; } },
    { a: "Burası benim", f: () => { st("mutluluk", 4); khOE({ i: 2 }); return "Teklifi çerçeveletip ofisine astın."; } },
  ] },
  { id: "kh-kedi", w: 1.6, k: khAcik, b: "Salonun kedisi", m: () => `Sarı bir kedi ${ek(khO().ad, "in")} poker köşesine yerleşmiş. Kimin yanına otursa o kazanıyor diyorlar.`, s: [
    { a: "Adını Joker koy, kalsın", f: () => { khOE({ m: 5, i: 1 }); st("mutluluk", 4); return "Joker'in mama kabı artık veznenin yanında. Uğur falan getirmiyor, istatistiğe baktın. Ama kimseye söylemedin."; } },
    { a: "Eve götür", f: () => { khOE({ m: 1 }); st("mutluluk", 3); return "İki gün evde kaldı, üçüncü akşam yürüyerek salona döndü."; } },
    { a: "Tüy alerjisi olan var, çıkar", f: () => { khOE({ m: -4 }); return { m: "Kedi karşı kaldırıma oturdu ve bütün kış sana baktı.", t: "kotu" }; } },
  ] },
  { id: "kh-genc", w: 1.8, k: khAcik, b: "Sahte kimlik", m: () => `Kapıda on yedi yaşında bir çocuk, elinde abisinin kimliği. ${ek(khOK("guvenlik").ad, "in")} gözü sende.`, s: [
    { a: "Ailesini ara, eve yolla", f: () => { khOE({ i: 3 }); S.karma += 4; return "Babası yirmi dakikada geldi. Çocuk giderken \"beş yıl sonra gelirim\" dedi. \"Gelme\" dedin."; } },
    { a: "Geri çevir", f: () => { khOE({ i: 1 }); return "Söylene söylene gitti. Ertesi gün bıyık takıp yine denedi."; } },
    { a: "Bir kereden bir şey olmaz", f: () => { S.karma -= 9; if (sans(0.6)) { khOE({ p: -900e3, i: -12 }); return { m: "Denetime denk geldi. Ağır ceza kestiler, haber olmak da cabası.", t: "kotu" }; } khOE({ i: -3 }); return { m: "Bir saat oynadı. Sen bütün gece kapıya baktın.", t: "kotu" }; } },
  ] },
);
