"use strict";
/* ÖMÜR — borç sarmalını durduran mekanizmalar: borç yapılandırması (taksitli, faizi düşük), kemer sıkma,
   sosyal yardım, aileden yardım, icra takibi, aciz belgesi (faiz durur, borç donar; yeni mal edinince tahsil edilir,
   20 yılda zamanaşımı), icra kaydı varken kredi çıkmaz. Durum S.borc = { yil, icra, aciz, acizYil, kemer, yardim, aileYil }. */

const brc = () => S.borc || (S.borc = { yil: 0 });
/* nakit borcun yıllık faiz çarpanı: büyük borçta yasal sınıra yaklaşır, icra takibinde yasal faiz işler */
function borcFaizi() {
  const b = brc(), d = -S.para / S.fiyat;
  if (b.icra) return 1.05;
  return d > 2e6 ? 1.06 : 1.08;
}
const yardimHakki = () => S.yas >= 18 && !S.hapis && !S.is && (!S.emekli || S.emekli.aylik) && netServet() < fx(400000) && !S.varlik.some((v) => v.tip === "ev" || v.tip === "isletme");

/* ekonomi yılından sonra: icra, aciz, tahsil, zamanaşımı */
const _ekonomiYiliBorc = ekonomiYili;
ekonomiYili = function () {
  _ekonomiYiliBorc();
  borcSonrasi();
};
function borcSonrasi() {
  const b = brc();
  if (S.para < 0) b.yil = (b.yil || 0) + 1; else b.yil = 0;
  const borc = -S.para;
  if (!b.icra && S.para < -fx(60000) && b.yil >= 2) {
    b.icra = S.yas;
    kayit("Alacaklı bankalar icra takibi başlattı. Kapına tebligat geldi; maaşın varsa dörtte biri haczedilebilir.", "kotu");
    st("mutluluk", -5);
  }
  const gelir = yillikGelir();
  if (b.aciz > 0 && S.para < 0 && !S.varlik.length && !S.altin) {
    b.aciz += borc / S.fiyat; S.para = 0;
    kayit(`Ödeyemediğin ${tl(borc)} da icra dosyana eklendi.`, "para");
  } else if (b.icra && S.para < 0 && !S.varlik.length && !S.altin && borc > Math.max(fx(250000), gelir * 2.5)) {
    b.aciz = (b.aciz || 0) + borc / S.fiyat; b.acizYil = S.yas; S.para = 0;
    st("mutluluk", -6);
    kayit(`İcra memuru haczedilecek bir malın olmadığını tutanağa geçirdi; alacaklılara aciz belgesi verildi. ${tl(borc)} borcun dondu: faiz işlemiyor ama silinmedi. Yeni mal edinirsen alacaklılar yeniden gelir.`, "kotu");
  }
  if (b.aciz > 0) {
    const kalan = b.aciz * S.fiyat;
    if (S.para > fx(150000)) {
      const n = Math.min(kalan, Math.round((S.para - fx(100000)) * 0.5));
      para(-n); b.aciz -= n / S.fiyat;
      kayit(b.aciz <= 1 ? `Aciz belgeli borcunun son kuruşu da tahsil edildi. Sicilin temizlendi.` : `Alacaklılar yeni paranı fark etti; aciz belgesiyle ${tl(n)} tahsil ettiler. Kalan: ${tl(b.aciz * S.fiyat)}.`, b.aciz <= 1 ? "iyi" : "kotu");
      if (b.aciz <= 1) b.aciz = 0;
    } else if (S.yas - b.acizYil >= 20) {
      kayit(`Aciz belgesinin üzerinden yirmi yıl geçti; ${tl(kalan)} borcun zamanaşımına uğradı.`, "iyi");
      b.aciz = 0;
    }
  }
  if (b.icra && S.para >= 0 && !b.aciz) {
    b.icra = null;
    kayit("İcra dosyan kapandı. Bankaların kara listesinden çıkman birkaç yıl sürecek ama artık rahat uyuyorsun.", "iyi");
    b.sicil = S.yas;
  }
  if (b.kemer && S.para > fx(100000) && !(S.krediler || []).some((k) => k.tur === "yapilandirma")) { b.kemer = 0; kayit("Borçların bitti; kemer sıkmayı bıraktın. İlk iş kendine bir dondurma aldın.", "iyi"); }
  if (b.yardim && !yardimHakki()) { b.yardim = 0; kayit("Artık sosyal yardım koşullarını taşımadığın için yardımın kesildi.", "olay"); }
}
GIDER_KANCA.push(() => {
  const b = S.borc; if (!b || !b.kemer || S.hapis) return 0;
  return -GIDER.yasam * 12 * 0.25 * (canli("es").length ? 1.6 : 1);
});
GELIR_KANCA.push(() => {
  const b = S.borc; if (!b || !b.yardim) return null;
  const n = fx(4500) * 12;
  return { n, not: `Sosyal yardımlaşma vakfından ${tl(n)} yardım aldın.` };
});
YIL_KANCA.push(() => { const b = S.borc; if (b && b.kemer) st("mutluluk", -2); });
/* donmuş borç net servetten düşülür */
const _netServetBorc = netServet;
netServet = function () { return _netServetBorc() - (S && S.borc && S.borc.aciz ? S.borc.aciz * S.fiyat : 0); };
const _krediUygunBorc = krediUygun;
krediUygun = function (taksit) {
  const b = S.borc;
  if (b && (b.icra || b.aciz)) return "İcra kaydın var; bankalar kredi vermiyor";
  if (b && b.sicil != null && S.yas - b.sicil < 3) return "Sicilin yeni temizlendi; birkaç yıl beklemelisin";
  return _krediUygunBorc(taksit);
};
const _stresBorc = stresKaynaklari;
stresKaynaklari = function () {
  const L = _stresBorc(), b = S.borc;
  if (b) { if (b.icra) L.push(["İcra takibi", 8]); if (b.aciz) L.push(["Aciz belgeli borç", 5]); if (b.kemer) L.push(["Kemer sıkma", 3]); }
  return L;
};

/* ---------- borçlar sayfası ---------- */
function borcVar() { const b = S.borc; return S.para < 0 || (b && (b.aciz || b.icra || b.kemer || b.yardim)) || (S.krediler || []).some((k) => k.tur === "yapilandirma"); }
function borcSayfasi() {
  const b = brc(), borc = Math.max(0, -S.para), gelir = yillikGelir();
  const yap1 = (S.krediler || []).find((k) => k.tur === "yapilandirma");
  let h = `<div class="mk"><span class="etiket">${b.icra ? "İcra takibindesin" : borc ? "Nakit borcun" : "Borç durumu"}</span><b class="${borc || b.aciz ? "kotu" : "iyi"}">${borc ? tl(-borc) : b.aciz ? "Donmuş borç" : "Borcun yok"}</b>
    <div class="mk-iki"><div><span>Yıllık faiz</span><b>${borc ? "%" + Math.round((borcFaizi() - 1) * 100) : "—"}</b></div><div><span>Yıllık gelirin</span><b>${tl(gelir)}</b></div>
    <div><span>Aciz belgeli borç</span><b class="${b.aciz ? "eks" : ""}">${b.aciz ? tl(b.aciz * S.fiyat) : "Yok"}</b></div><div><span>Yapılandırma</span><b>${yap1 ? `${yap1.n} yıl · ${kisaTL(yap1.taksit * S.fiyat)}/yıl` : "Yok"}</b></div></div>
    <small>${b.aciz ? `Zamanaşımına ${Math.max(0, 20 - (S.yas - b.acizYil))} yıl kaldı. 150 binin üstündeki nakdin yarısı alacaklılara gider.` : b.icra ? "Alacaklılar mallarına haciz koyabilir. Haczedilecek malın kalmazsa aciz belgesi çıkar ve faiz durur." : "Nakit borç her yıl faiz yer; iki yıl ödenmezse icraya düşer."}</small></div>`;
  const L = [];
  if (borc >= fx(10000)) {
    const r = 0.12;
    const secenek = [3, 5, 8].map((n) => ({ n, t: annuite(borc / S.fiyat, r, n) * S.fiyat }));
    L.push(satir({ a: "Borcu yapılandır", d: `%12 faizle taksitlendir · ${secenek.map((x) => `${x.n} yıl ${kisaTL(x.t)}`).join(", ")}`, kapali: yap1 ? "Zaten bir yapılandırman var" : b.aciz ? "Aciz belgeli borç yapılandırılmaz" : !gelir ? "Düzenli bir gelirin olmalı" : null, f: () => sor({ b: "Borç yapılandırması", m: `${tl(borc)} nakit borcun yıllık %12 faizle taksitlendirilecek. Taksitler ödendikçe icra takibi de durur.`, s: secenek.map((x) => ({ a: `${x.n} yıl`, d: `Yılda ${tl(x.t)}${x.t > gelir * 0.6 ? " · gelirini zorlar" : ""}`, f: () => {
      S.krediler.push({ tur: "yapilandirma", ad: "Borç yapılandırması", taksit: x.t / S.fiyat, n: x.n, r, ilk: borc / S.fiyat });
      S.para = 0; b.yil = 0; if (b.icra) { b.icra = null; b.sicil = S.yas; }
      st("mutluluk", 4);
      return { m: `Bankayla anlaştın: borcun ${x.n} yıla yayıldı. İlk kez ekstreye bakarken elin titremedi.`, t: "iyi" };
    } })).concat([{ a: "Vazgeç" }]) }) }));
  }
  L.push(satir({ a: b.kemer ? "Kemer sıkmayı bırak" : "Kemer sık", d: b.kemer ? "Harcamalar normale döner" : "Yaşam giderin %25 azalır; mutluluk her yıl biraz düşer", f: () => yap(() => { b.kemer = b.kemer ? 0 : 1; return b.kemer ? "Kahveyi evde içmeye, pazara kapanışta gitmeye başladın. Abonelikleri tek tek iptal ettin." : "Kemer sıkmayı bıraktın."; }) }));
  if (!b.yardim) L.push(satir({ a: "Sosyal yardıma başvur", d: "Sosyal yardımlaşma vakfı · ayda " + tl(fx(4500)), kapali: !yardimHakki() ? (S.is ? "Çalışıyorsun" : S.emekli && !S.emekli.aylik ? "Emekli maaşın var" : "Malvarlığın koşulları aşıyor") : null, f: () => yap(() => { b.yardim = 1; st("mutluluk", -1); return "Muhtarlıktan belge alıp vakfa başvurdun. Komşu teyze sırada \"Bizim de zor\" dedi; başvurun kabul edildi."; }) }));
  const ebeveyn = [...canli("anne"), ...canli("baba")];
  if (borc && ebeveyn.length && S.yas >= 18) L.push(satir({ a: "Ailenden yardım iste", d: "Utandırıcı ama işe yarayabilir", kapali: b.aileYil != null && S.yas - b.aileYil < 3 ? "Yakın zamanda istedin" : null, f: () => yap(() => {
    b.aileYil = S.yas; const p = sec(ebeveyn); const sinif = AILE_SINIF.find((x) => x.id === S.sinif) || { destek: 1 };
    const n = Math.min(borc, Math.round(fx(rnd(30, 120) * 1000) * (sinif.destek || 1) + (S.aileServet > 0 ? S.aileServet * S.fiyat * 0.15 : 0)));
    if (sans(0.75)) { para(n); yakin(p, -4); st("mutluluk", -2); return `${p.ad} sesini çıkarmadan ${tl(n)} gönderdi. Telefonu kapatırken "Bir daha olmasın" dedi.`; }
    yakin(p, -6); return `${p.ad}: "Bizim de elimiz dar evladım." Yardım edemedi.`;
  }) }));
  const cocuk = canli("cocuk").filter((c) => c.yas >= 25 && (c.isId || c.isletme));
  if (borc && cocuk.length) L.push(satir({ a: "Çocuğundan yardım iste", kapali: b.cocukYil != null && S.yas - b.cocukYil < 3 ? "Yakın zamanda istedin" : null, f: () => yap(() => {
    b.cocukYil = S.yas; const c = sec(cocuk); const n = Math.min(borc, fx(rnd(40, 200) * 1000));
    if (c.yakinlik >= 45 && sans(0.7)) { para(n); yakin(c, -2); return `${c.ad} hiç düşünmeden ${tl(n)} gönderdi. "Sen bana yıllarca baktın" dedi.`; }
    yakin(c, -5); return `${c.ad} "Benim de kredi kartlarım dolu" dedi.`;
  }) }));
  if (S.yas >= 65 && !S.emekli && !S.is) L.push(satir({ a: "Emeklilik ya da 65 yaş aylığı", d: "Kariyer sayfasından başvurabilirsin", f: () => sayfaAc(kariyerSayfasi) }));
  if (!S.is && S.yas >= 18 && S.yas < 65 && !S.okul && !S.hapis) L.push(satir({ a: "İş ara", d: "Düzenli gelir borcun tek gerçek ilacı", f: () => sayfaAc(kariyerSayfasi) }));
  h += bolum("Ne yapabilirsin?", L.join(""));
  return { b: "Borçlar", h };
}
const _varlikSayfasiBorc = varlikSayfasi;
varlikSayfasi = function () {
  const r = _varlikSayfasiBorc();
  if (S.yas >= 18 && borcVar()) {
    const b = brc();
    const s = satir({ a: "Borçların", d: b.icra ? "İcra takibindesin" : b.aciz ? "Aciz belgeli borcun var" : S.para < 0 ? `Nakit borç ${tl(S.para)} · yıllık %${Math.round((borcFaizi() - 1) * 100)} faiz` : "Yapılandırma ve yardım", cls: S.para < 0 || b.icra ? "tehlike" : "", f: () => sayfaAc(borcSayfasi) });
    const i = r.h.indexOf("</span></div>");
    r.h = i >= 0 ? r.h.slice(0, i + 13) + bolum("Borç", s) + r.h.slice(i + 13) : bolum("Borç", s) + r.h;
  }
  return r;
};
OLAYLAR.push(
  { id: "br-tahsilat", w: 2, k: (s) => s.yas >= 18 && s.para < -fx(30000) && !S.hapis && !(S.borc && S.borc.icra), b: "Arayan avukatlık bürosu", m: "Bir avukatlık bürosu arıyor: \"Kart borcunuz için son uyarı. Bu hafta ödeme yapmazsanız icra başlatılacak.\"", s: [
    { a: "Borcu yapılandırmayı sor", f: () => { setTimeout(() => sayfaAc(borcSayfasi), 0); return "Büro seni bankanın yapılandırma birimine yönlendirdi."; } },
    { a: "Telefonu kapat", f: () => { st("mutluluk", -2); return "Telefonu kapattın. Ertesi gün aynı numara yine aradı."; } },
  ] },
  { id: "br-aciz-hayat", w: 1.2, k: (s) => S.borc && S.borc.aciz > 0 && s.yas >= 20, f: () => { st("mutluluk", -2); return sec(["Bankada hesap açmak istedin; ekranda icra kaydını görünce görevlinin yüzü değişti.", "Kiralık ev bakarken ev sahibi findeks raporu istedi. Bakmak bile istemedin.", "Maaşını elden almak için patronunla konuştun; aciz belgeli borç peşini bırakmıyor."]); } },
);
