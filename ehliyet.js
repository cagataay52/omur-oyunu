"use strict";
/* Sürücü kursu: levhalı yazılı sınav ve oynanan direksiyon sınavı (trafik sahneleri, yokuşta kalkış, paralel park).
   Durum: S.surucu = { yil, yazili: 0|1, not, hakY, hakD, ders, ilk }. Süren sınav bellekte tutulur, kaydedilmez. */

/* ================= Levhalar ================= */
const ucgen = (ic) => `<path d="M50 8L95 88H5z" fill="#d5202c" stroke="#d5202c" stroke-width="7" stroke-linejoin="round"/><path d="M50 25L81 80H19z" fill="#fff"/>${ic}`;
const yasakL = (ic) => `<circle cx="50" cy="50" r="46" fill="#d5202c"/><circle cx="50" cy="50" r="35" fill="#fff"/>${ic}`;
const mecbur = (ic) => `<circle cx="50" cy="50" r="46" fill="#1560bd"/><g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${ic}</g>`;
const bilgiL = (ic) => `<rect x="6" y="6" width="88" height="88" rx="9" fill="#1560bd"/>${ic}`;
const minikOto = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-11 9V0l3-8a3 3 0 0 1 3-2H5a3 3 0 0 1 3 2l3 8v9z"/><rect x="-10" y="8" width="5" height="5"/><rect x="5" y="8" width="5" height="5"/></g>`;
const adamL = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#1b1b1f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="0" cy="-19" r="3.600" fill="#1b1b1f"/><path d="M0-11V3M0-9l8 7M0-9l-8 6M0 3l7 14M0 3l-8 13"/></g>`;
const LEVHA = {
  dur: ["Dur", "Kavşakta tam dur, yol boşsa geç.", '<path d="M31 5h38l26 26v38L69 95H31L5 69V31z" fill="#d5202c" stroke="#fff" stroke-width="3"/><text x="50" y="62" font-size="33" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">DUR</text>'],
  yolver: ["Yol ver", "Diğer yoldaki araçların geçiş hakkı var.", '<path d="M50 92L95 12H5z" fill="#d5202c" stroke="#d5202c" stroke-width="7" stroke-linejoin="round"/><path d="M50 75L81 20H19z" fill="#fff"/>'],
  girilmez: ["Girişi olmayan yol", "Bu yönden giremezsin.", '<circle cx="50" cy="50" r="46" fill="#d5202c"/><rect x="20" y="41" width="60" height="18" rx="3" fill="#fff"/>'],
  sollama: ["Öndeki taşıtı geçmek yasak", "Sollama yasağı bitene kadar şeridinde kal.", yasakL(minikOto(37, 52, "#d5202c", 1.1) + minikOto(63, 52, "#1b1b1f", 1.1))],
  hiz: ["Azami hız sınırı", "Saatte 50 kilometreden hızlı gidemezsin.", yasakL('<text x="50" y="64" font-size="40" font-weight="800" text-anchor="middle" fill="#1b1b1f" font-family="Arial, sans-serif">50</text>')],
  park: ["Park etmek yasak", "Kısa süre durabilirsin ama park edemezsin.", '<circle cx="50" cy="50" r="46" fill="#d5202c"/><circle cx="50" cy="50" r="36" fill="#1560bd"/><path d="M24 24l52 52" stroke="#d5202c" stroke-width="10"/>'],
  saga: ["Sağa dönülmez", "Bu kavşakta sağa dönmek yasak.", yasakL('<path d="M42 72V50q0-8 8-8h12M55 32l12 10-12 10" fill="none" stroke="#1b1b1f" stroke-width="8" stroke-linejoin="round"/><path d="M26 26l48 48" stroke="#d5202c" stroke-width="8"/>')],
  yaya: ["Yaya geçidi yaklaşıyor", "Yavaşla, yayaya yol ver.", ucgen(adamL(50, 59, 0.88) + '<path d="M29 78h7M43 78h7M57 78h7" stroke="#1b1b1f" stroke-width="3"/>')],
  okul: ["Okul geçidi", "Çocuklar yola çıkabilir.", ucgen(adamL(42, 62, 0.75) + adamL(59, 66, 0.6))],
  kaygan: ["Kaygan yol", "Ani fren ve sert direksiyon yapma.", ucgen(minikOto(50, 48, "#1b1b1f", 1) + '<path d="M42 64q7 5 0 10M57 64q7 5 0 10" stroke="#1b1b1f" stroke-width="3.500" fill="none"/>')],
  isik: ["Işıklı işaret cihazı", "Az ileride trafik ışığı var.", ucgen('<rect x="42" y="37" width="16" height="38" rx="5" fill="#1b1b1f"/><circle cx="50" cy="44" r="4.500" fill="#e5383b"/><circle cx="50" cy="56" r="4.500" fill="#f5c518"/><circle cx="50" cy="68" r="4.500" fill="#2fb457"/>')],
  viraj: ["Sağa tehlikeli viraj", "Viraja girmeden yavaşla.", ucgen('<path d="M43 76V58q0-7 8-10l5-3M48 39l12 4-5 11" fill="none" stroke="#1b1b1f" stroke-width="6.500" stroke-linejoin="round"/>')],
  donel: ["Ada etrafından dönünüz", "Dönel kavşakta adanın çevresinden dolaş.", mecbur('<path d="M31 41a22 22 0 0 1 36-6M72 50a22 22 0 0 1-15 22M46 72a22 22 0 0 1-18-20"/><path d="M69 23v13H56M47 73l11-1 2-11M20 58l8-7 8 7" stroke-width="6"/>')],
  mecsag: ["İleri ve sağa mecburi yön", "Yalnızca düz gidebilir ya da sağa dönebilirsin.", mecbur('<path d="M40 77V25M29 36l11-12 11 12M40 60h29M59 49l12 11-12 11" stroke-width="7"/>')],
  tek: ["Tek yönlü yol", "Karşıdan araç gelmez.", bilgiL('<path d="M50 80V26M31 44l19-20 19 20" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>')],
  parkyeri: ["Park yeri", "Buraya park edebilirsin.", bilgiL('<text x="50" y="74" font-size="68" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">P</text>')],
  hastane: ["Hastane", "Yakında hastane var, korna çalma.", bilgiL('<rect x="22" y="22" width="56" height="56" rx="5" fill="#fff"/><path d="M36 33v34M64 33v34M36 50h28" stroke="#d5202c" stroke-width="9"/>')],
};
const levhaCiz = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${LEVHA[id][2]}</svg>`;

/* ================= Yazılı sınav ================= */
/* [soru, doğru, yanlışlar, açıklama] */
const EH_SORU = [
  ["Yerleşim yeri içinde otomobilin azami hızı, levha yoksa kaçtır?", "50 km/s", ["70 km/s", "90 km/s"], "Levha yoksa şehir içinde sınır 50."],
  ["Bölünmüş şehirler arası yolda otomobilin azami hızı kaçtır?", "110 km/s", ["90 km/s", "130 km/s"], "İki yönlü yolda 90, bölünmüş yolda 110."],
  ["Hususi otomobil sürücüsü için alkol sınırı kaçtır?", "0,50 promil", ["1,00 promil", "0,80 promil"], "Sınır 0,50. En doğrusu hiç içmemek."],
  ["Işığı ve levhası olmayan kavşakta ilk geçiş hakkı kimindir?", "Sağdan gelen aracın", ["Hızlı gelen aracın", "Büyük olan aracın"], "Kontrolsüz kavşakta sağdan gelen önce geçer."],
  ["Arkandan siren çalan bir ambulans geliyor. Ne yaparsın?", "Sağa yanaşıp yol veririm", ["Hızlanıp önünden giderim", "Olduğum yerde kalırım"], "Geçiş üstünlüğü olan araca yer açılır."],
  ["Dönel kavşağa girerken öncelik kimdedir?", "Kavşağın içindeki araçta", ["Kavşağa girende", "Korna çalanda"], "Önce içerideki araç çıkar, sonra sen girersin."],
  ["Saatte 90 kilometreyle giderken takip mesafesi en az kaç metre olmalı?", "45 metre", ["10 metre", "20 metre"], "Kural kolay: hızın yarısı kadar metre."],
  ["Yaya geçidinde bekleyen bir yaya var. Ne yaparsın?", "Durup yol veririm", ["Selektör yapıp geçerim", "Korna çalarım"], "Yaya geçidinde ilk hak yayanındır."],
  ["Yanıp sönen kırmızı ışık ne anlama gelir?", "Dur, yol boşsa geç", ["Hızlan, geç", "Işık bozuk"], "Dur levhasıyla aynı anlama gelir."],
  ["Emniyet kemerini kim takar?", "Araçtaki herkes", ["Yalnız sürücü", "Yalnız öndekiler"], "Arka koltukta da zorunlu."],
  ["Yoğun siste hangi farlar yakılır?", "Kısa far ve sis farı", ["Uzun far", "Yalnız park lambası"], "Uzun far sisten geri yansır, görüşü azaltır."],
  ["Seyir hâlinde yağ basıncı lambası yandı. Ne yaparsın?", "Güvenli yerde durup motoru kapatırım", ["Eve kadar devam ederim", "Hızı artırırım"], "Yağsız çalışan motor kısa sürede bozulur."],
  ["Motor hararet yaptı. Hangisi yanlıştır?", "Radyatör kapağını hemen açmak", ["Kenara çekip durmak", "Motorun soğumasını beklemek"], "Sıcak su fışkırır ve yakar."],
  ["Acil yardım için hangi numara aranır?", "112", ["155", "118"], "Bütün acil çağrılar 112'de toplandı."],
  ["Yetişkinde temel yaşam desteği nasıl uygulanır?", "30 bası, 2 solunum", ["5 bası, 5 solunum", "15 bası, 10 solunum"], "Dakikada 100 ila 120 bası yapılır."],
  ["Burnu kanayan birine ne yaparsın?", "Başını öne eğer, burun kanatlarını sıkarım", ["Başını arkaya yatırırım", "Sırtüstü yatırırım"], "Baş arkaya giderse kan boğaza akar."],
  ["Bilinci kapalı ama soluyan kişiye hangi pozisyon verilir?", "Yan yatış", ["Oturur pozisyon", "Yüzüstü"], "Yan yatışta dil ve kusmuk soluk yolunu kapatmaz."],
  ["Yanan ele ilk olarak ne yapılır?", "Akan suyun altına tutulur", ["Diş macunu sürülür", "Yoğurt sürülür"], "Macun ve yoğurt enfeksiyona yol açar."],
  ["Kavşağa yaklaşırken yeşil ışık sarıya döndü. Güvenle durabiliyorsan ne yaparsın?", "Dururum", ["Gaza basarım", "Kornaya basıp geçerim"], "Sarı, birazdan kırmızı yanacağını söyler."],
  ["Yağmur yeni başladı. Ne değişir?", "Fren mesafesi uzar", ["Fren mesafesi kısalır", "Hiçbir şey"], "Yol kayganlaşır, takip mesafesini artırmak gerekir."],
];
let ehS = null; // süren yazılı sınav
let ehD = null; // süren direksiyon sınavı ya da ders
const kurs = () => S.surucu;
const karis = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const ehHarc = () => fx(2000), ehDersF = () => fx(2500);
function ehSoruSec() {
  const ids = karis(Object.keys(LEVHA)), L = ids.slice(0, 5).map((id) => ({ s: "Bu levha ne anlatıyor?", l: id, d: LEVHA[id][0], y: ids.filter((x) => x !== id).slice(0, 2).map((x) => LEVHA[x][0]), n: LEVHA[id][1] }));
  const M = karis(EH_SORU).slice(0, 5).map(([s, d, y, n]) => ({ s, d, y, n }));
  return karis([...L, ...M]).map((q) => ({ ...q, sik: karis([q.d, ...q.y]) }));
}
function yaziliBasla() { S.bu.ehY = (S.bu.ehY || 0) + 1; if (kurs().hakY < 4) para(-ehHarc()); ehS = { no: S.dogum + S.ad, L: ehSoruSec(), i: 0, dogru: 0, sec: null }; kaydet(); ciz(); }
function yaziliBitti(n) {
  const K = kurs(); ehS = null;
  if (n >= 7) { K.yazili = 1; K.not = n * 10; st("mutluluk", 3); if (n === 10) st("zeka", 1); return { b: "Yazılıyı geçtin", m: `On sorudan ${n} tanesini doğru yaptın. Sırada direksiyon var.`, t: "iyi" }; }
  K.hakY--; st("mutluluk", -3); if (K.hakY <= 0) S.surucu = null;
  return { b: "Olmadı", m: `On sorudan ${n} tanesini doğru yaptın, geçmek için 7 gerekiyordu. ${K.hakY <= 0 ? "Sınav hakkın bitti; kursa yeniden yazılman gerekecek." : `${K.hakY} hakkın kaldı.`}`, t: "kotu" };
}
function yaziliSayfasi() {
  const E = ehS; if (!E) return kursSayfasi(); const q = E.L[E.i], c = E.sec;
  const cv = (f) => act(() => { f(); sayfaCiz(); });
  return { b: "Yazılı sınav", cls: "yr yr-kurs", tabela: ["Yazılı sınav", `Soru ${E.i + 1} / 10, geçme notu 70`, "kitap"], h: `<div class="eh-iz" aria-hidden="true">${E.L.map((x, i) => `<i class="${i < E.i || (i === E.i && c != null) ? (x.ok ? "ok" : "yok") : i === E.i ? "su" : ""}"></i>`).join("")}</div>
    <div class="eh-kagit"><p>${esc(q.s)}</p>${q.l ? `<div class="eh-lev">${levhaCiz(q.l)}</div>` : ""}<div class="eh-sik">${q.sik.map((x, i) => `<button class="${c == null ? "" : x === q.d ? "ok" : c === i ? "yok" : "s"}" data-a="${cv(() => { if (E.sec != null) return; E.sec = i; q.ok = x === q.d; if (q.ok) E.dogru++; ses(q.ok ? "iyi" : "kotu"); })}"${c != null ? ' aria-disabled="true"' : ""}><i>${"ABC"[i]}</i><span>${esc(x)}</span></button>`).join("")}</div>
    ${c != null ? `<div class="eh-ac ${q.ok ? "ok" : "yok"}" role="status"><b>${q.ok ? "Doğru" : "Yanlış"}</b>${esc(q.n)}</div>` : ""}</div>
    ${c != null ? `<div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (E.i < 9) { E.i++; E.sec = null; ses("tik"); sayfaCiz(); } else { if (yigin.length > 1) yigin.pop(); yap(() => yaziliBitti(E.dogru)); } })}"><span class="st-m"><b>${E.i < 9 ? "Sonraki soru" : "Sınavı bitir"}</b></span></button></div>` : ""}`, bagla: c != null ? (el) => { const g = el.querySelector(".gov"); g.scrollTop = g.scrollHeight; } : null };
}
const levhaSayfasi = () => ({ b: "Levhalar", cls: "yr yr-kurs", tabela: ["Trafik levhaları", "Sınavda beş soru buradan gelir", "kitap"], h: `<div class="eh-g">${Object.values(LEVHA).map(([a, d, s]) => `<div><svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg><b>${a}</b><small>${d}</small></div>`).join("")}</div>` });

/* ================= Direksiyon: trafik sahneleri ================= */
/* s: [seçenek, ceza puanı (99 = sınav biter), sonuç] */
const EH_SAHNE = [
  { id: "isik", ad: "Trafik ışığı", m: "Kavşağa yaklaşırken yeşil ışık sarıya döndü. Önünde rahatça duracak mesafe var.", s: [["Yavaşlayıp çizgide dur", 0, "Çizginin tam arkasında durdun. Sınav görevlisi bir şey yazmadı."], ["Gaza bas, yetişirsin", 99, "Kırmızıda geçtin. Görevli frene kendisi bastı."], ["Kavşağın ortasında dur", 20, "Yayalar arabanın etrafından dolaştı."]] },
  { id: "yaya", ad: "Yaya geçidi", m: "Yaya geçidinde elinde pazar arabasıyla biri bekliyor.", s: [["Dur ve yol ver", 0, "Karşıya geçen kişi sana el salladı."], ["Önünden hızlıca geç", 99, "Yayanın hakkını çiğnedin, sınav orada bitti."], ["Kornaya bas", 15, "Yaya irkildi. Görevli kaşlarını kaldırdı."]] },
  { id: "ambulans", ad: "Ambulans", m: "Dikiz aynasında tepe lambası yanan bir ambulans göründü.", s: [["Sinyal verip sağa yanaş", 0, "Ambulans hiç yavaşlamadan geçti."], ["Hızlan, önünü açma", 25, "Ambulans arkanda sıkıştı."], ["Bulunduğun şeritte dur", 15, "Ambulans seni zorlukla sollayabildi."]] },
  { id: "okul", ad: "Okul geçidi", m: "Okul geçidi levhasını gördün, kaldırımda çocuklar var.", s: [["Yavaşla, ayağın frende olsun", 0, "Bir çocuk topunun peşinden yola indi. Hazırlıklıydın, hemen durdun."], ["Aynı hızla devam et", 25, "Çocuklardan biri yola inince sert fren yaptın."], ["Selektör yap", 15, "Çocuklar bunu \"geç\" sandı ve yola çıktı."]] },
  { id: "top", ad: "Yola çıkan top", m: "Park etmiş arabaların arasından yola bir top yuvarlandı.", s: [["Hemen yavaşla ve dur", 0, "Topun arkasından bir çocuk çıktı. Çoktan durmuştun."], ["Topun üstünden geç", 99, "Topun peşinden gelen çocuk için görevli frene bastı."], ["Yan şeride kır", 20, "Karşıdan gelen araç kornaya bastı."]] },
  { id: "donel", ad: "Dönel kavşak", m: "Dönel kavşağa geldin. İçeride dönen bir araba var.", s: [["Ona yol ver, sonra gir", 0, "Kavşağa sakin girdin, sinyal verip çıktın."], ["Aynı anda gir", 25, "İçerideki araba durmak zorunda kaldı."], ["Adanın solundan dolaş", 99, "Ters yöne girdin. Sınav bitti."]] },
  { id: "kamyon", ad: "Kamyonu takip", m: "Önünde yavaş bir kamyon var. Yolun ortasındaki çizgi düz ve kesiksiz.", s: [["Arkasında bekle", 0, "İki dakika sonra çizgi kesildi ve kamyon sağa yanaştı."], ["Hemen solla", 99, "Kesiksiz çizgide sollamaya kalktın."], ["Kamyona iyice yaklaş", 15, "Takip mesafesi kalmadı."]] },
  { id: "bisiklet", ad: "Bisikletli", m: "Sağa döneceksin. Sağında bir bisikletli var.", s: [["Onun geçmesini bekle", 0, "Bisikletli geçti, sen de aynayı kontrol edip döndün."], ["Önüne kırıp dön", 99, "Bisikletli son anda fren yaptı."], ["Kornayla uyar ve dön", 20, "Bisikletli durmak zorunda kaldı."]] },
];
function yolCiz(id, sonuc) {
  const A = { isik: `<path d="M262 118V46" stroke="#4b5563" stroke-width="5"/><rect x="250" y="12" width="24" height="54" rx="7" fill="#1b1f27"/><circle cx="262" cy="22" r="6.500" fill="${sonuc ? "#ff4d4d" : "#4a2226"}"/><circle cx="262" cy="39" r="6.500" fill="${sonuc ? "#4d4420" : "#ffc933"}"/><circle cx="262" cy="56" r="6.500" fill="#1f3f2a"/><path d="M112 134h136" stroke="#fff" stroke-width="6"/>`,
    yaya: `<g fill="#fff">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${108 + i * 25} 126h14l3 16h-17z"/>`).join("")}</g><g transform="translate(272 100)"><circle cy="-23" r="7" fill="#c98e62"/><path d="M-8-15h16l3 25H-11z" fill="#b4483c"/><path d="M-5 10v17M5 10v17" stroke="#2b3a55" stroke-width="5"/><path d="M8-4l12 9" stroke="#b4483c" stroke-width="5"/><rect x="18" y="2" width="15" height="19" rx="2" fill="#4f7a57"/><circle cx="22" cy="25" r="4" fill="#222"/></g>`,
    ambulans: "", okul: `<g transform="translate(270 34) scale(.5)">${LEVHA.okul[2]}</g><path d="M295 82v44" stroke="#8a94a0" stroke-width="4"/>${[[296, 128, "#3a7bd5"], [316, 131, "#d9573f"], [335, 128, "#e0a020"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cy="-17" r="5.500" fill="#dca47c"/><path d="M-6-11h12l2 16H-8z" fill="${c}"/><path d="M-3 5v8M3 5v8" stroke="#28324a" stroke-width="3.500"/></g>`).join("")}`,
    top: `<g fill="#b6452f"><path d="M262 138l9-23h40l14 23v18h-63z"/></g><path d="M273 119h17v15h-24z" fill="#b9d9ea"/><circle cx="276" cy="157" r="7" fill="#14161c"/><circle cx="${sonuc ? 190 : 214}" cy="142" r="8.500" fill="#fff" stroke="#d5202c" stroke-width="4"/>${sonuc ? '<g transform="translate(238 128)"><circle cy="-15" r="6" fill="#dca47c"/><path d="M-6-9H7l2 17H-8z" fill="#3a7bd5"/><path d="M-3 8v9M4 8v9" stroke="#28324a" stroke-width="4"/></g>' : ""}`,
    donel: `<ellipse cx="180" cy="102" rx="66" ry="13" fill="#7b8694"/><ellipse cx="180" cy="99" rx="60" ry="11" fill="#57964e"/><path d="M168 96q12-26 24 0z" fill="#3c7a3d"/>${minikOto(96, 100, "#e8e9ec", 1.3)}<g transform="translate(250 38) scale(.42)">${LEVHA.donel[2]}</g><path d="M271 80v38" stroke="#8a94a0" stroke-width="4"/>`,
    kamyon: `<path d="M180 92v66" stroke="#fff" stroke-width="5"/><rect x="196" y="54" width="62" height="66" rx="4" fill="#d8dde3"/><rect x="202" y="60" width="50" height="46" fill="#c3cad2"/><path d="M227 60v46" stroke="#9aa4af" stroke-width="2"/><rect x="199" y="110" width="10" height="6" fill="#ff5a4d"/><rect x="245" y="110" width="10" height="6" fill="#ff5a4d"/><rect x="202" y="120" width="13" height="11" fill="#14161c"/><rect x="239" y="120" width="13" height="11" fill="#14161c"/>`,
    bisiklet: `<g transform="translate(262 124)" fill="none" stroke="#1b1f27" stroke-width="3.500"><circle cx="-13" cy="14" r="12"/><circle cx="18" cy="14" r="12"/><path d="M-13 14L-3-4h17l4 18M-3-4l7 18 10-18"/><circle cx="4" cy="-36" r="7" fill="#e8b21c" stroke="none"/><path d="M1-28l-6 21 11 6M2-24l13 11" stroke="#2f7f8f" stroke-width="7" stroke-linecap="round"/></g>`,
    yokus: "" }[id] || "";
  const ayna = id === "ambulans" ? '<rect x="3" y="3" width="98" height="30" rx="5" fill="#a9c8da"/><g transform="translate(52 18)"><rect x="-19" y="-9" width="38" height="22" rx="3" fill="#fff"/><path d="M-3-2h6M0-5v6" stroke="#d5202c" stroke-width="3"/><rect x="-13" y="-13" width="10" height="5" rx="2" fill="#2d6cff"/><rect x="3" y="-13" width="10" height="5" rx="2" fill="#ff3b3b"/></g>' : '<rect x="3" y="3" width="98" height="30" rx="5" fill="#8fb4c6"/><path d="M40 33l8-22h8l9 22z" fill="#5a626e"/>';
  const yokus = id === "yokus";
  return `<svg viewBox="0 0 360 214" aria-hidden="true"><rect width="360" height="214" fill="#a9d7ee"/><g fill="#fff" opacity=".85"><ellipse cx="64" cy="30" rx="26" ry="8"/><ellipse cx="318" cy="22" rx="22" ry="7"/></g>${yokus ? '<path d="M0 92L360 40v174H0z" fill="#86b06a"/><path d="M64 214L190 60h26l92 154z" fill="#5c6470"/><path d="M186 214l12-80M200 118l3-22M205 86l1-14" stroke="#fff" stroke-width="5"/>'
    : `<g fill="#8fa3b5">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 47 - 4}" y="${48 - (i * 13) % 27}" width="40" height="62"/>`).join("")}</g><rect y="92" width="360" height="122" fill="#86b06a"/><path d="M0 214L150 92h60l150 122z" fill="#5c6470"/><path d="M0 214L150 92M360 214L210 92" stroke="#d7dbe0" stroke-width="5"/>${["kamyon", "yaya", "donel"].includes(id) ? "" : '<path d="M180 94v9M180 112v14M180 138v22" stroke="#fff" stroke-width="4.500"/>'}`}${A}
    <path d="M0 214v-32q90-22 180-22t180 22v32z" fill="#20242d"/><path d="M0 184q90-22 180-22t180 22" stroke="#3a404d" stroke-width="4" fill="none"/><g fill="none" stroke="#0e1117" stroke-width="13"><path d="M52 214a62 62 0 0 1 124 0"/></g><path d="M52 214a62 62 0 0 1 124 0" fill="none" stroke="#343b49" stroke-width="3"/><circle cx="222" cy="194" r="15" fill="#0e1117"/><path d="M222 194l8-9" stroke="#ff7a45" stroke-width="2.500"/><circle cx="222" cy="194" r="13" fill="none" stroke="#c9d1dd" stroke-width="1.500" stroke-dasharray="2 5"/>
    <g transform="translate(128 8)">${ayna}<rect x="1.500" y="1.500" width="101" height="33" rx="6" fill="none" stroke="#20242d" stroke-width="5"/></g></svg>`;
}

/* ================= Paralel park ================= */
const PK = { w: 62, h: 28, yer: [88, 206], kaldirim: 178, ust: 58, engel: [[46, 158, 66, 30], [250, 158, 66, 30]], bas: { x: 250, y: 112, a: 0 } };
const pkKose = (x, y, a, w, h) => { const c = Math.cos(a), s = Math.sin(a); return [[w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2], [-w / 2, h / 2]].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c]); };
function pkCarpar(x, y, a) {
  const K = pkKose(x, y, a, PK.w, PK.h);
  if (K.some(([, q]) => q > PK.kaldirim)) return "Tekerlek kaldırıma çıktı.";
  if (K.some(([p, q]) => q < PK.ust || p < 4 || p > 336)) return "Karşı şeride taştın.";
  for (const [ex, ey, ew, eh] of PK.engel) { // ayıran eksen
    const E = pkKose(ex, ey, 0, ew, eh); let ayri = false;
    for (const [ux, uy] of [[1, 0], [0, 1], [Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]]) { const f = (L) => { const v = L.map(([p, q]) => p * ux + q * uy); return [Math.min(...v), Math.max(...v)]; }, [m1, M1] = f(K), [m2, M2] = f(E); if (M1 <= m2 || M2 <= m1) ayri = true; }
    if (!ayri) return "Yandaki arabaya değdin.";
  }
  return null;
}
/* dir: -1 sola, 0 düz, 1 sağa kırık; yon: 1 ileri, -1 geri. Ekranda y aşağı doğru arttığı için sağ = artı açı. */
function pkGit(P, dir, yon) {
  let { x, y, a } = P; const n = 6, d = (18 / n) * yon, k = Math.tan(0.62) / 38;
  for (let i = 0; i < n; i++) { a += d * k * dir; const e = pkCarpar(x + d * Math.cos(a), y + d * Math.sin(a), a); if (e) return { x, y, a: a - d * k * dir, hata: e }; x += d * Math.cos(a); y += d * Math.sin(a); }
  return { x, y, a };
}
function pkTamam(P) { const K = pkKose(P.x, P.y, P.a, PK.w, PK.h), dk = Math.abs(P.a) * 57.3; return K.every(([p, q]) => p > PK.yer[0] - 6 && p < PK.yer[1] + 8 && q > 136) && dk < 11; }
const otoUst = (c, cam = "#23303e") => `<rect x="-31" y="-14" width="62" height="28" rx="8" fill="${c}"/><path d="M8-11q7 11 0 22h7q6-11 0-22zM-17-11q-5 11 0 22h-6q-5-11 0-22z" fill="${cam}"/><path d="M-13-12H5M-13 12H5" stroke="${cam}" stroke-width="3"/><path d="M29-10v5M29 5v5" stroke="#fff3b0" stroke-width="3"/><path d="M-30-10v5M-30 5v5" stroke="#ff5a4d" stroke-width="3"/>`;
function parkCiz(D) {
  const P = D.P, t = D.dir * 26;
  return `<svg viewBox="0 0 340 214" class="eh-park" role="img" aria-label="Kuşbakışı park alanı"><rect width="340" height="214" fill="#6b7280"/><rect y="180" width="340" height="34" fill="#c9c2b4"/><path d="M0 180h340" stroke="#efe9dc" stroke-width="4"/><path d="M0 54h340" stroke="#fff" stroke-width="3" stroke-dasharray="20 14"/><rect width="340" height="50" fill="#5b626e"/><rect x="${PK.yer[0]}" y="138" width="${PK.yer[1] - PK.yer[0]}" height="38" fill="${D.oldu ? "#2fb45755" : "#ffffff1f"}" stroke="#ffe27a" stroke-width="2.500" stroke-dasharray="7 5"/>
    ${PK.engel.map(([x, y], i) => `<g transform="translate(${x} ${y})">${otoUst(["#8d99ab", "#a7694f"][i])}</g>`).join("")}<g transform="translate(24 30)" opacity=".85">${otoUst("#77839a")}</g>
    <g transform="translate(${n1(P.x)} ${n1(P.y)}) rotate(${n1(P.a * 57.3)})" class="eh-ben"><g fill="#111"><rect x="-6" y="-3.500" width="12" height="7" rx="2" transform="translate(19 -14) rotate(${t})"/><rect x="-6" y="-3.500" width="12" height="7" rx="2" transform="translate(19 14) rotate(${t})"/></g>${otoUst("#ffd23f")}</g></svg>`;
}

/* ================= Direksiyon sınavı ================= */
/* D: { ders, asama: "sahne"|"yokus"|"park"|"son", i, L, puan, sec, not, P, dir, hamle, hak, dene } */
const ehYesil = () => Math.min(30, 17 + (kurs() ? kurs().ders : 0) * 3);
const parkYeni = (D) => Object.assign(D, { P: { ...PK.bas }, dir: 0, hamle: 0, carp: 0, not: "Öndeki arabanın hizasındasın. Direksiyonu kır, sonra ileri ya da geri git.", oldu: false });
function direksiyonBasla() { const K = kurs(); S.bu.ehD = (S.bu.ehD || 0) + 1; if (K.hakD < 4) para(-ehHarc()); ehD = { asama: "sahne", i: 0, L: karis(EH_SAHNE).slice(0, 4), puan: 100, sec: null, notlar: [] }; kaydet(); ciz(); }
function dersBasla() { para(-ehDersF()); const K = kurs(); K.ders++; ehD = parkYeni({ ders: 1, asama: "park", puan: 100, notlar: [] }); kaydet(); ciz(); }
function direksiyonBitti(neden) {
  const D = ehD, K = kurs(); ehD = null; if (!K) return null;
  if (!neden && D.puan >= 70) {
    const ilk = K.hakD === 4 && K.hakY === 4; S.ehliyet = true; S.surucu = null; S.bayrak.ehYil = S.yas; st("mutluluk", 10); if (ilk) rozetVer("direksiyon");
    return { b: "Ehliyetini aldın", m: `Direksiyon sınavını ${D.puan} puanla geçtin. ${ilk ? "Hem yazılıyı hem direksiyonu ilk seferde verdin. " : ""}Kurs hocan arabanın anahtarını son kez uzattı: "Artık yol senin."`, t: "iyi" };
  }
  K.hakD--; st("mutluluk", -5); if (K.hakD <= 0) S.surucu = null;
  return { b: "Direksiyondan kaldın", m: `${neden || `Puanın ${D.puan}, geçmek için 70 gerekiyordu.`} ${K.hakD <= 0 ? "Sınav hakkın bitti; kursa yeniden yazılman gerekecek." : `${K.hakD} hakkın kaldı.`}`, t: "kotu" };
}
const ehCeza = (D, n, m) => { if (n) { D.puan = Math.max(0, D.puan - n); D.notlar.push([m, n]); } };
function direksiyonSayfasi() {
  const D = ehD; if (!D || !kurs()) return kursSayfasi();
  const cv = (f) => act(() => { f(); if (ehD || yigin.length) sayfaCiz(true); }), bit = (n) => { if (yigin.length > 1) yigin.pop(); yap(() => direksiyonBitti(n)); };
  const ust = D.ders ? "" : `<div class="eh-puan"><span>Puan</span><b class="${D.puan < 70 ? "kt" : ""}">${D.puan}</b><div class="eh-iz">${[0, 1, 2, 3, 4, 5].map((i) => { const s = D.asama === "sahne" ? D.i : D.asama === "yokus" ? 4 : D.asama === "park" ? 5 : 6; return `<i class="${i < s ? "ok" : i === s ? "su" : ""}"></i>`; }).join("")}</div></div>`;
  const iler = (ad, f, d) => `<div class="yr-karar"><button class="satir yr-b ${d ? "yr-iki" : "yr-ana"}" data-a="${f}"><span class="st-m"><b>${ad}</b>${d ? `<small>${d}</small>` : ""}</span></button></div>`;
  let h = "", bagla = null, alt = "";
  if (D.asama === "sahne") {
    const s = D.L[D.i], c = D.sec; alt = `Trafikte ${D.i + 1}. durum`;
    h = `<div class="eh-cam">${yolCiz(s.id, c != null)}</div><p class="eh-m">${c == null ? s.m : esc(s.s[c][2])}</p>${c == null ? `<div class="eh-sec">${(s.sira || (s.sira = karis([0, 1, 2]))).map((i) => `<button data-a="${cv(() => { D.sec = i; const n = s.s[i][1]; ses(n ? "kotu" : "iyi"); if (n < 99) ehCeza(D, n, s.ad); })}">${s.s[i][0]}</button>`).join("")}</div>`
      : `<p class="eh-son ${s.s[c][1] ? "yok" : "ok"}" role="status">${s.s[c][1] >= 99 ? "Ağır hata" : s.s[c][1] ? `${s.s[c][1]} puan gitti` : "Hatasız"}</p>${s.s[c][1] >= 99 ? iler("Arabadan in", act(() => bit(s.s[c][2]))) : iler("Devam et", cv(() => { D.sec = null; if (D.i < 3) D.i++; else { D.asama = "yokus"; D.dene = 0; D.not = null; } }))}`}`;
  } else if (D.asama === "yokus") {
    const w = ehYesil(), g0 = D.g0 || (D.g0 = rnd(38, 86 - w)); alt = "Yokuşta kalkış";
    h = `<div class="eh-cam">${yolCiz("yokus")}</div><p class="eh-m">${D.not || "Yokuşta durdun, arkanda araba var. Debriyajın kavradığı anda freni bırak."}</p>${D.bitti ? iler("Devam et", cv(() => { D.bitti = 0; D.asama = "park"; parkYeni(D); }))
      : `<div class="eh-kav" aria-hidden="true"><span style="left:${g0}%;width:${w}%"></span><i></i></div><small class="eh-ip">İbre yeşile gelince dokun</small>${iler("Freni bırak", act(() => {
        const el = document.querySelector(".eh-kav i"), x = el ? +el.dataset.x : 0; D.dene++;
        if (x >= g0 && x <= g0 + w) { D.not = "Araba hiç kaymadan yokuşu çıktı."; D.bitti = 1; ses("iyi"); }
        else { ehCeza(D, 10, x < g0 ? "Yokuşta geri kaydın" : "Motoru bağırttın"); D.not = x < g0 ? "Araba geri kaydı. Görevli el frenini çekti." : "Motor bağırdı, araba sıçradı."; ses("kotu"); if (D.dene >= 2) D.bitti = 1; else D.not += " Bir hakkın daha var."; }
        sayfaCiz(true);
      }))}`}`;
    bagla = (el) => { const i = el.querySelector(".eh-kav i"); if (!i) return; const t0 = performance.now(), T = typeof sakinHareket === "function" && sakinHareket() ? 5200 : 2600; const don = (t) => { if (!i.isConnected) return; const f = (((t - t0) / T) % 1 + 1) % 1, x = f < 0.5 ? f * 200 : 200 - f * 200; i.dataset.x = x; i.style.left = x + "%"; requestAnimationFrame(don); }; i.dataset.x = 0; requestAnimationFrame(don); };
  } else if (D.asama === "park") {
    const max = 20 + (kurs().ders || 0) * 2; alt = D.ders ? "Park dersi" : "Paralel park";
    const git = (yon) => cv(() => { if (D.oldu || D.hamle >= max) return; const r = pkGit(D.P, D.dir, yon); D.P = { x: r.x, y: r.y, a: r.a }; D.hamle++; D.not = r.hata || (pkTamam(D.P) ? "Yerine girdin. İstersen biraz daha düzelt." : ""); if (r.hata) { D.carp++; ses("kotu"); if (!D.ders) ehCeza(D, 10, r.hata); } else ses("tik"); });
    const tamam = pkTamam(D.P), bitti = !tamam && (D.hamle >= max || D.carp >= 3);
    h = `${parkCiz({ ...D, oldu: tamam })}<p class="eh-m" aria-live="polite">${D.not || `${max - D.hamle} hareketin kaldı.`}</p>
      <div class="eh-dir" role="group" aria-label="Direksiyon">${[[-1, "Sola kır"], [0, "Düz"], [1, "Sağa kır"]].map(([v, a]) => `<button class="${D.dir === v ? "on" : ""}" aria-pressed="${D.dir === v}" data-a="${cv(() => { D.dir = v; ses("tik"); })}">${a}</button>`).join("")}</div>
      <div class="eh-vites"><button data-a="${git(-1)}"${bitti ? ' aria-disabled="true"' : ""}><b>Geri</b></button><button data-a="${git(1)}"${bitti ? ' aria-disabled="true"' : ""}><b>İleri</b></button></div>
      ${D.ders ? `<div class="yr-karar"><button class="satir yr-b yr-iki" data-a="${cv(() => parkYeni(D))}"><span class="st-m"><b>Baştan dene</b></span></button><button class="satir yr-b yr-ana" data-a="${act(() => { ehD = null; sayfaGeri(); })}"><span class="st-m"><b>Dersi bitir</b></span></button></div>`
        : tamam ? iler("Park ettim", cv(() => { D.asama = "son"; ses("iyi"); })) : iler("Parkı bırak", cv(() => { ehCeza(D, 20, "Park tamamlanmadı"); D.asama = "son"; }), bitti ? "Hakkın bitti, 20 puan gider" : "20 puan gider")}`;
  } else {
    alt = "Sınav kâğıdın";
    h = `<div class="eh-kagit eh-form"><small>Direksiyon sınavı değerlendirme formu</small><p>${esc(yrAdS())}</p><dl>${D.notlar.length ? D.notlar.map(([m, n]) => `<div><dt>${esc(m)}</dt><dd>−${n}</dd></div>`).join("") : "<div><dt>Hatasız sürüş</dt><dd>0</dd></div>"}<div class="t"><dt>Puan</dt><dd>${D.puan}</dd></div></dl></div>${iler("Sonucu öğren", act(() => bit()))}`;
  }
  return { b: "Direksiyon", cls: "yr yr-kurs", tabela: [D.ders ? "Direksiyon dersi" : "Direksiyon sınavı", alt, "araba"], h: ust + h, bagla };
}

/* ================= Kurs sayfası ================= */
function kursSayfasi() {
  const K = kurs(), z = S.st.zeka;
  if (S.ehliyet) return { b: "Sürücü kursu", cls: "yr yr-kurs", tabela: ["Yeşil Işık Kursu", "Mezunumuz", "araba"], h: `<div class="yr-kim eh-kart" style="--c:#d0628a"><div class="yr-kim-b"><b>Sürücü belgesi</b><small>Ömür ülkesi</small></div><div class="yr-kim-g">${yrFoto()}${yrKunye([["1. Soyadı", S.soyad], ["2. Adı", S.ad], ["3. Doğum", S.dogum], ["9. Sınıf", "B"]])}</div>${yrImza(yrAdS())}</div><p class="not">Ehliyetin cebinde. Araba almak ve sürücülük isteyen işler artık sana açık.</p>` };
  if (!K) { const f = fx(32000); return { b: "Sürücü kursu", cls: "yr yr-kurs", tabela: ["Yeşil Işık Kursu", "B sınıfı ehliyet", "araba"], h: `<div class="eh-cam">${yolCiz("yaya")}</div><div class="eh-adim">${[["Yazılı sınav", "10 soru, 7 doğru yeter"], ["Direksiyon sınavı", "Trafik, yokuş ve paralel park"], ["Sürücü belgesi", "Araba alır, sürücülük işlerine başvurursun"]].map(([a, d], i) => `<div><i>${i + 1}</i><span><b>${a}</b><small>${d}</small></span></div>`).join("")}</div>
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => { if (S.para < f) return; yap(() => { para(-f); S.surucu = { yil: S.yas, yazili: 0, hakY: 4, hakD: 4, ders: 0 }; return { b: "Kursa yazıldın", m: "Yeşil Işık Sürücü Kursu sana bir levha kitapçığı ve bol şans verdi." }; }); })}"${S.para < f ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Kursa yazıl</b><small>${S.para < f ? "Paran yetmiyor, " : ""}${tl(f)}</small></span></button></div>` }; }
  const yDolu = (S.bu.ehY || 0) >= 2, dDolu = (S.bu.ehD || 0) >= 2, harcY = K.hakY < 4, harcD = K.hakD < 4, H = ehHarc(), dus = (h) => h && S.para < H;
  const sat = (a, d, f, n, r) => `<button class="satir yr-b" data-a="${act(f)}"${n ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${a}</b><small>${n || d}</small></span>${r ? `<strong>${r}</strong>` : ""}</button>`;
  const hizli = (p, f) => act(() => sor({ b: "Sınavı hızlı geç", m: `Sınavı oynamadan sonucu şansa bırakırsın. Geçme ihtimalin %${Math.round(p * 100)}.`, s: [{ a: "Sınava gir", ana: true, f }, { a: "Vazgeç", direkt: true, f: () => {} }] }));
  const pY = kis(0.35 + z / 180, 0, 0.95), pD = kis(0.4 + z / 300 + K.ders * 0.06, 0, 0.92);
  const harc = (d) => d ? `Tekrar harcı ${tl(H)}` : "";
  const h = `<div class="eh-ogr">${yrFoto()}<div><small>Kursiyer</small><b>${esc(yrAdS())}</b><span>${K.yazili ? `Yazılı notun ${K.not}` : "Yazılı sınavı bekliyor"}</span></div></div>
    <div class="eh-adim">${[["Yazılı sınav", K.yazili ? `Geçtin, notun ${K.not}` : `${K.hakY} hakkın var`, K.yazili], ["Direksiyon sınavı", K.yazili ? `${K.hakD} hakkın var` : "Önce yazılıyı geç", 0], ["Sürücü belgesi", "Az kaldı", 0]].map(([a, d, t], i) => `<div class="${t ? "ok" : ""}"><i>${t ? "✓" : i + 1}</i><span><b>${a}</b><small>${d}</small></span></div>`).join("")}</div>
    <h3>Çalış</h3><div class="dv-l">${sat("Levhaları incele", "Sınavda beş soru levhalardan", () => sayfaAc(levhaSayfasi))}${K.yazili ? sat("Direksiyon dersi al", "Park çalış, her ders sınavı kolaylaştırır", () => { dersBasla(); sayfaAc(direksiyonSayfasi); }, S.para < ehDersF() ? "Paran yetmiyor" : (K.ders >= 5 ? "Hocan artık hazır olduğunu söylüyor" : null), tl(ehDersF())) : ""}</div>
    <h3>${K.yazili ? "Direksiyon" : "Yazılı"}</h3><div class="dv-l">${K.yazili
      ? (ehD && !ehD.ders ? sat("Sınava dön", "Sınavın yarım kaldı", () => sayfaAc(direksiyonSayfasi)) : sat("Direksiyon sınavına gir", harc(harcD) || "Dört trafik durumu, yokuş ve park", () => { direksiyonBasla(); sayfaAc(direksiyonSayfasi); }, dDolu ? "Bu yıl iki kez girdin" : dus(harcD) ? "Harç için paran yetmiyor" : null) + `<button class="satir yr-b" data-a="${hizli(pD, () => { S.bu.ehD = (S.bu.ehD || 0) + 1; if (harcD) para(-H); ehD = { puan: sans(pD) ? rnd(70, 95) : rnd(35, 65), notlar: [] }; return direksiyonBitti(); })}"${dDolu || dus(harcD) ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Hızlı geç</b><small>Oynamadan, geçme ihtimalin %${Math.round(pD * 100)}</small></span></button>`)
      : (ehS ? sat("Sınava dön", `${ehS.i + 1}. soruda kaldın`, () => sayfaAc(yaziliSayfasi)) : sat("Yazılı sınava gir", harc(harcY) || "10 soru, süre yok", () => { yaziliBasla(); sayfaAc(yaziliSayfasi); }, yDolu ? "Bu yıl iki kez girdin" : dus(harcY) ? "Harç için paran yetmiyor" : null) + `<button class="satir yr-b" data-a="${hizli(pY, () => { S.bu.ehY = (S.bu.ehY || 0) + 1; if (harcY) para(-H); return yaziliBitti(sans(pY) ? rnd(7, 10) : rnd(3, 6)); })}"${yDolu || dus(harcY) ? ' aria-disabled="true"' : ""}><span class="st-m"><b>Hızlı geç</b><small>Oynamadan, geçme ihtimalin %${Math.round(pY * 100)}</small></span></button>`)}</div>`;
  return { b: "Sürücü kursu", cls: "yr yr-kurs", tabela: ["Yeşil Işık Kursu", "B sınıfı ehliyet", "araba"], h };
}
ONCE_KANCA.push(() => { ehS = null; ehD = null; });
KUR_KANCA.push(() => { ehS = null; ehD = null; });
if (!ROZETLER.some((r) => r.id === "direksiyon")) ROZETLER.push({ id: "direksiyon", ad: "Doğuştan şoför", acik: "Yazılıyı ve direksiyonu ilk seferde geç" });

/* ================= Olaylar ================= */
const ehAraba = () => S.varlik.some((v) => v.tip === "araba"), ehAnne = () => [...canli("baba"), ...canli("anne"), ...canli("kardes").filter((k) => k.yas >= 20)][0];
OLAYLAR.push(
  { id: "eh-ilk", w: 60, k: (s) => s.ehliyet && s.bayrak.ehYil && !s.bayrak.ehIlk && !s.hapis && !!ehAnne(), b: "İlk uzun yol", m: () => { S.bayrak.ehIlk = 1; const p = ehAnne(); return `${iliskiAd(p)} ${p.ad} arabanın anahtarını uzattı: "Hadi bakalım, bu yolu sen sür."`; }, s: [
    { a: "Direksiyona geç", f: () => { const p = ehAnne(); yakin(p, 9); st("mutluluk", 6); if (sans(0.25)) { para(-fx(9000)); return `Benzinlikte çıkarken direğe sürttün. ${p.ad} "Benim ilkim ağaçtı" dedi.`; } return `Üç saat boyunca ${p.ad} yan koltukta olmayan bir frene bastı. Vardığınızda omzuna vurdu: "Olmuş."`; } },
    { a: "Bugün sen sür", f: () => { yakin(ehAnne(), 2); return "Yan koltukta oturup navigasyona baktın. Anahtar cebinde ağır geldi."; } },
  ] },
  { id: "eh-radar", w: 1.6, k: (s) => s.ehliyet && !s.hapis && ehAraba(), b: "Radar", m: "Boş yolda biraz hızlanmışsın. Az ileride trafik polisi elini kaldırdı.", s: [
    { a: () => `Cezanı kabul et (${tl(fx(2700))})`, f: () => { para(-fx(2700)); return "Makbuzu torpidoya koydun. O yol artık sana elliyle gidilen bir yol."; } },
    { a: "\"Hastaneye yetişiyordum\" de", f: () => { if (sans(0.35)) { S.karma -= 1; return "Polis sana baktı, sonra yolu gösterdi. Yalan içine oturdu."; } para(-fx(5400)); return "Polis \"Eskort edelim\" deyince itiraf ettin. Ceza iki katına çıktı."; } },
    { a: "İtiraz dilekçesi yaz", f: () => { if (S.st.zeka >= 65 ? sans(0.5) : sans(0.2)) return { m: "Levhanın ağaç dalıyla kapandığını fotoğrafla gösterdin. Ceza silindi.", t: "iyi" }; para(-fx(3200)); return "İtirazın reddedildi, üstüne masraf eklendi."; } },
  ] },
  { id: "eh-yolda", w: 1.4, k: (s) => s.ehliyet && !s.hapis && ehAraba(), b: "Yolda kalan araba", m: "Gece yarısı ıssız bir yolda dörtlülerini yakmış bir araba gördün. Sürücüsü el sallıyor.", s: [
    { a: "Dur ve yardım et", f: () => { S.karma += 4; st("mutluluk", 4); if (sans(0.2)) { const p = arkadasEkle(); return `Lastiği birlikte değiştirdiniz. ${p.ad} ile numaralarınızı aldınız.`; } return "Akü bitmiş. Takviye kablosunu bağladın, bagajından bir kasa şeftali verdi."; } },
    { a: "Yavaşla, yol yardımı ara", f: () => { S.karma += 1; return "Camı aralayıp yerini öğrendin ve yol yardımına bildirdin."; } },
    { a: "Durma", f: () => { S.karma -= 2; return "Aynadan küçülen ışıklara baktın. Yol boyunca aklında kaldı."; } },
  ] },
);
