"use strict";
/* Ana ekran: o yılın fotoğrafı, sayaçlar, konuşma balonu, yılın olayları.
   Fotoğrafı sahne.js çeker; burada yerleştirilir, geçişi yapılır, yazılar kurulur. */

const SN_IK = {
  is: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  okul: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3.500 2.700 8.500 2.700 12 0v-5.500M22 9v6"/>',
  ev: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>', kalp: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.100 4.100 0 0 1 12 7.200a4.100 4.100 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/>',
  gul: '<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500a4.500 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01"/>', zeka: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.6.5.9 1.200.9 2V16h5.400v-.2c0-.8.3-1.500.9-2A6 6 0 0 0 12 3z"/>',
  yildiz: '<path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 17l-5.400 2.900 1.100-6.100-4.500-4.200 6.100-.8z"/>', ok: '<path d="M5 12h14M13 6l6 6-6 6"/>', sag: '<path d="M9 5l7 7-7 7"/>', geri: '<path d="M15 5l-7 7 7 7"/>',
  saat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cuzdan: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7a2 2 0 0 1 2-2h10v2M16 13.500h.01"/>', hediye: '<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C9 7.500 7 6.500 7 5s3-2 5 2.500C14 3 17 3.500 17 5s-2 2.500-5 2.500z"/>',
  ara: '<path d="M6.500 3.500l3 4-1.800 2.400a12 12 0 0 0 6.400 6.400l2.400-1.800 4 3c0 1.700-1.300 3-3 3C10.500 20.500 3.500 13.500 3.500 6.500c0-1.700 1.300-3 3-3z"/>',
};
const snIk = (ad, w = 20, k = 2) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SN_IK[ad] || SIMGE[ad] || ""}</svg>`;

/* ================= fotoğraf ================= */
const snD = { an: null, h: null, yer: null, P: null, b: null, img: null };
/* başlığın arkasındaki renk: yazı hep okunur */
const snKar = (a, b) => { const l = (h) => { const [r, g, k] = snRgb(h).map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * k; }, x = l(a), y = l(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function snRenk(P) {
  const o = $("oyun"), t = SN_YER[P.yer].t, koyu = P.yer.includes("gece") || snAcik(t) < 0.3, y = koyu ? "#ffffff" : "#20242e"; let z = t; for (let i = 0; i < 9 && snKar(z, y) < (koyu ? 7 : 9.5); i++) z = renkKat(z, koyu ? "#0e0f18" : "#ffffff", 0.2);
  o.style.setProperty("--sn-t", z); o.style.setProperty("--sn-f", t); o.classList.toggle("ust-koyu", koyu); o.classList.toggle("gece", !!P.gece);
  document.body.dataset.cag = o.dataset.cag = S.olu ? "olu" : P.gece ? "gece" : S.yas < 13 ? "cocuk" : S.yas >= 60 ? "yasli" : "orta"; const m = document.querySelector('meta[name="theme-color"]'); if (m && !o.hidden) m.content = z;
}
/* başlar başlığın altında, insanlar sayaçların solunda kalacak biçimde */
function snYerles() {
  const el = $("sahne"), k = $("kahraman"); if (!el || !k.children.length || $("oyun").hidden) return; const W = el.clientWidth, H = el.clientHeight, U = $("kimlik").offsetHeight; if (!W || !H) return;
  const b = Object.values(snD.b || {}), bt = b.length ? Math.min(...b.map((v) => v[2])) : 78, bx = b.length ? b.reduce((t, v) => t + v[0], 0) / b.length : 165, dar = W < 700; let s = W / 390, y = 0;
  for (let i = 0; i < 4; i++) { y = U + (H > 420 ? 10 : 4) - bt * s; y = Math.min(y, H * 0.2); s = Math.max(W / 390, (H - Math.max(0, y)) / 550); } y = Math.max(H - 550 * s, y);
  const x = Math.max(W - 390 * s, Math.min(0, (dar ? W - 58 : W) / 2 - bx * s)); for (const i of k.children) { if (i.classList.contains("sn-buyuk")) continue; i.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${(390 * s).toFixed(1)}px;height:${(550 * s).toFixed(1)}px`; i.classList.toggle("ustbos", y > 1); }
  const ben = snD.b && snD.b.ben; $("snBalon").style.setProperty("--ok", `${ben ? Math.max(22, Math.min(170, x + ben[0] * s - 24)).toFixed(0) : 52}px`);
}
/* yeni kare hazır olunca eskisinin üstünde belirir */
function snKatman(u, b, ani) {
  const k = $("kahraman"), i = new Image(), sira = (snD.sira = (snD.sira || 0) + 1); i.alt = ""; i.className = "sn-r"; i.decoding = "async"; i.draggable = false;
  const koy = () => { if (snD.sira !== sira) return; snD.b = b || snD.b; if (!k.children.length || ani) i.classList.add("var"); k.appendChild(i); snYerles(); const sil = () => { while (k.firstChild && k.firstChild !== i) k.firstChild.remove(); }; if (i.classList.contains("var")) return sil(); void i.offsetWidth; i.classList.add("var"); setTimeout(sil, 700); };
  i.onload = () => (i.decode ? i.decode().then(koy, koy) : koy()); i.onerror = () => {}; i.src = u; snD.img = u;
}
/* 3B kapalıyken: yerin resmi önünde eski çizim */
function snYedek(P) { const k = $("kahraman"); k.querySelector(".sn-buyuk")?.remove(); if (P.d === "mezar") return; const d = document.createElement("div"); d.className = "sn-buyuk"; d.innerHTML = avatar(S.gor, S.yas, S.cins, { mutluluk: S.st.mutluluk, bg: false, kirp: false, kiyafet: kiyafetTuru(), ...bedenPortre() }); k.appendChild(d); }
function snGoster() {
  const P = snPlan(); if (!P) return; let an; try { an = snAn(P); } catch (e) { an = P.yer + S.yas; } const h = snHayat() + "|" + S.yas; if (snD.an === an && snD.h === h) return;
  const yeni = snD.yer !== P.yer || snD.h !== h; Object.assign(snD, { an, h, yer: P.yer, P }); snRenk(P);
  const cek = () => { if (snD.an !== an || snD.h !== h) return; if (yeni) { snD.b = snTahmin(P); snKatman(snYol(P.yer)); } if (!P.K.length) return; if (!b3Var()) return void setTimeout(() => { if (snD.an === an) snYedek(P); }, yeni ? 380 : 0); snIste(P, an, h); };
  snDepo.al(h).then((k) => { if (snD.an !== an || snD.h !== h) return; if (k && k.k === an && k.u) snKatman(k.u, k.b); else cek(); }, cek);
}
/* fotoğraf çekilmeden önce başların yaklaşık yeri; kare gelince resim yerinden oynamasın */
function snTahmin(P) { const Y = SN_YER[P.yer].k, KM = snKam({ h: Y.slice(0, 3), en: Y[3], don: Y[4], eg: Y[5] }), kes = P.kes || [-1, -1, 1, 1], R = {}; for (const q of P.K) { const boy = (q.boy ? q.boy / 10 : q.yas < 13 ? 8.8 + q.yas * 0.62 : q.cins === "E" ? 17.6 : 16.5) * (q.poz === "otur" || q.poz === "masada" ? 0.76 : 1), [u, v] = KM.nok([q.x, boy, q.z]); R[q.id] = [((u - kes[0]) / (kes[2] - kes[0])) * 390, 0, (1 - (v - kes[1]) / (kes[3] - kes[1])) * 550]; } return R; }
function snIste(P, an, h) {
  const ad = "sn|" + an; if (B3Q.has(ad)) return; for (const [k, q] of B3Q) if (q.sn && k !== ad) B3Q.delete(k);
  B3Q.set(ad, { sn: 1, bek: [], ciz: () => snCek(P), canli: () => snD.an === an && !$("oyun").hidden, son: (r) => { if (r) snDepo.yaz(h, { k: an, u: r.u, b: r.b }); if (snD.an !== an) return; if (r) { snIste.n = 0; snKatman(r.u, r.b); } else { snYedek(P); /* bağlantı koptuysa biraz sonra yine dener */ if ((snIste.n = (snIste.n || 0) + 1) < 6) setTimeout(() => { if (snD.an === an && snD.h === h && b3Var()) snIste(P, an, h); }, 15500 + snIste.n * 2000); } } }); setTimeout(b3PIsle, 0);
}
/* 3B görünüm açılıp kapanınca yeniden kurulur */
const _snTazele = b3Tazele; b3Tazele = function () { snD.an = snD.h = snD.yer = null; return _snTazele.apply(this, arguments); };
{ let t = 0; const f = () => { cancelAnimationFrame(t); t = requestAnimationFrame(snYerles); }; addEventListener("resize", f); if (window.ResizeObserver) { const r = new ResizeObserver(f); r.observe($("sahne")); r.observe($("kimlik")); } }

/* ================= sayaçlar ================= */
const SN_SAY = { saglik: "kalp", mutluluk: "gul", zeka: "zeka", gorunus: "yildiz" }, SN_CEV = 2 * Math.PI * 24.5;
function snSayac(el) {
  if (!el.firstElementChild) el.innerHTML = Object.keys(STATAD).map((k) => `<div class="stat ${k}" role="meter" aria-label="${STATAD[k]}" aria-valuemin="0" aria-valuemax="100"><svg class="hlk" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24.5"/><circle class="d" cx="27" cy="27" r="24.5" transform="rotate(-90 27 27)"/></svg>${snIk(SN_SAY[k], 16)}<b></b></div>`).join("");
  let i = 0; for (const k of Object.keys(STATAD)) { const e = el.children[i++], v = Math.round(S.st[k]); if (e._v === v) continue; e._v = v; e.setAttribute("aria-valuenow", v); e.querySelector("b").textContent = v; e.classList.toggle("dusuk", v < 25); e.querySelector(".d").style.strokeDasharray = `${((SN_CEV * Math.max(v, 1)) / 100).toFixed(1)} ${SN_CEV.toFixed(1)}`; }
}

/* ================= yılın olayları ================= */
/* yazıda adı ya da yakınlığı geçen kişi */
const SN_YAKIN = [[/(^|[^\p{L}])annen(in|e|i|le|den|de)?(?![\p{L}])/iu, "anne"], [/(^|[^\p{L}])baban(ın|a|ı|la|dan|da)?(?![\p{L}])/iu, "baba"], [/(^|[^\p{L}])eşin(in|e|i|le|den|de)?(?![\p{L}])/iu, "es"], [/(^|[^\p{L}])sevgilin(in|e|i|le|den|de)?(?![\p{L}])/iu, "sevgili"], [/(^|[^\p{L}])(kardeşin|ablan|ağabeyin)(in|ın|e|a|i|ı|le|la|den|dan)?(?![\p{L}])/iu, "kardes"], [/(^|[^\p{L}])(oğlun|kızın|çocuğun)(un|ın|a|u|ı|la)?(?![\p{L}])/iu, "cocuk"]];
function snKim(m, olu) {
  const L = S.kisiler.filter((p) => p.gor && p.ad && p.ad !== S.ad && (p.canli || olu)); let en = null, yer = 1e9; for (const p of L) { const i = m.indexOf(p.ad); if (i < 0 || i >= yer) continue; const o = m[i - 1], s = m[i + p.ad.length]; if ((o && /\p{L}/u.test(o)) || (s && /\p{L}/u.test(s))) continue; en = p; yer = i; }
  if (en) return en; for (const [r, t] of SN_YAKIN) if (r.test(m)) { const p = L.filter((q) => q.tip === t); if (p.length === 1 || (p.length && ["anne", "baba", "es", "sevgili"].includes(t))) return p[0]; } return null;
}
const snYuz = (p, b = 36) => `<i class="sn-yuz" style="--b:${b}px">${p.tip === "pet" ? kisiAvatar(p) : avatar(p.gor, p.yas, p.cins, { olu: !p.canli, bg: "#e4ded2" })}</i>`;
const snSimge = (ad, tur) => `<i class="sn-sim ${tur || ""}">${snIk(ad, 19)}</i>`;
const SN_TUR = { para: "cuzdan", rozet: "kupa", sistem: "bilgi", iyi: "gulen", kotu: "uyari", olay: "saat" };
function gunlukSatir(e) {
  const p = e.t === "para" || e.t === "rozet" ? null : snKim(e.m, 1), k = e.t === "rozet" || e.t === "para" ? null : olaySimgeAd(e.m);
  return `<div class="sn-s ${e.t}">${p ? snYuz(p) : snSimge(k ? k[0] : SN_TUR[e.t] || "saat", e.t)}<p>${esc(e.m)}</p></div>`;
}
let cizilen = -1, gunS = null, gunY = -1;
const yilOlay = () => { const L = S.log; let i = L.length - 1; while (i >= 0 && L[i].t !== "baslik") i--; return L.slice(Math.max(i + 1, L.length - 60)); };
function gunlukCiz(g, kaydir) {
  const L = yilOlay(), h = L.map(gunlukSatir).join("") || `<div class="sn-s">${snSimge("saat")}<p>${S.yas === 0 ? "Yeni bir hayat başladı." : "Yıl yeni başladı, bakalım neler olacak."}</p></div>`, yeni = gunS !== S || gunY !== S.yas, art = cizilen !== S.log.length;
  if (yazDegis(g, h) || yeni) { if (yeni) g.scrollTop = 0; else if (art) { g.scrollTo({ top: g.scrollHeight, behavior: "smooth" }); const s = g.lastElementChild; if (s) s.classList.add("yeni"); } snTasma(g); }
  gunS = S; gunY = S.yas; cizilen = S.log.length;
}
/* listenin altında daha satır varsa kenarı solar */
const snTasma = (g) => { const f = () => { g.classList.toggle("alt", g.scrollHeight - g.scrollTop - g.clientHeight > 8); g.classList.toggle("us", g.scrollTop > 8); }; if (!g._t) { g._t = 1; g.addEventListener("scroll", f, { passive: true }); } requestAnimationFrame(f); };

/* ================= konuşma balonu ================= */
const SN_SOZ = {
  bebek: ["Agu.", "Bu eller benim mi?", "Mama saati geldi bence.", "Gece uyumadım, kimse uyumasın."],
  cocuk: ["Bugün parka gidelim mi?", "Karanlıktan korkmuyorum. Işık açık kalsın yeter.", "Büyüyünce dondurmacı olacağım.", "Dişim sallanıyor, bak!", "Ödevim yoktu. Yani vardı ama yoktu.", "Beş dakika daha oynayayım, söz.", "En hızlı ben koşuyorum. Sayılır.", "Bir köpeğimiz olsa adını ben koyarım."],
  genc: ["Odamın kapısını çalmadan girmeyin.", "Bu şarkıyı kırk kere dinledim, kırk bir olsun.", "Yarın erken kalkıp ders çalışacağım. Yarın.", "Saçım bugün güzel oldu, kimse görmeyecek.", "Kimse beni anlamıyor. Belki matematik hocası.", "Bir gün bu şehirden uzağa gideceğim."],
  uni: ["Sabah sekiz dersini kim koyduysa bulacağım.", "Bu hafta makarna. Geçen hafta da makarnaydı.", "Vizeye daha var. Üç gün.", "Kantinde çay içip dünyayı kurtardık.", "Not isteyen herkes şimdi en yakın arkadaşım."],
  is: ["Bu toplantı bir mesaj olabilirdi.", "Cuma gelsin, gerisi kolay.", "Öğle arasında on dakika yürümek iyi geldi.", "Zam konusunu bu yıl açacağım.", "Çayım soğudu, iş hâlâ sıcak."],
  issiz: ["Bu yıl bir iş bulsam rahatlayacağım.", "Özgeçmişe bir satır daha eklesem mi?"],
  orta: ["Bu yıl kendime de vakit ayıracağım.", "Bir hafta sonu deniz kenarına kaçsak ya.", "Evdeki o musluk hâlâ damlıyor.", "Zaman ne çabuk geçiyor.", "Eski fotoğraflara baktım, saçım güzelmiş.", "Komşunun kedisi bizi seçti galiba."],
  aile: ["Akşama ne pişirsek?", "Bu ev bazen kalabalık, iyi ki kalabalık.", "Hafta sonu hepimiz dışarı çıkalım."],
  yasli: ["Dizim hava durumunu benden iyi biliyor.", "Çayı ocakta unuttum mu ben?", "Bu parkta eskiden dut ağacı vardı.", "Torunlar gelsin, ev şenlensin.", "Acele edecek bir şey yok artık.", "Gözlüğüm nerede? Başımdaymış."],
  zor: ["Bugün kimseyle konuşasım yok.", "İçim daraldı, biraz hava alsam iyi olur.", "Bu da geçer. Geçer, değil mi?"],
  hasta: ["Kendimi hiç iyi hissetmiyorum.", "Bir doktora görünsem iyi olacak."],
  eksi: ["Kartın son ödeme günü bugün müydü?", "Ay sonu bu ay erken geldi."],
  hapis: ["Duvardaki çizgiler çoğaldı.", "Dışarıda ilk iş deniz görmek istiyorum."],
  asker: ["Şafak sayıyorum, sayılar küçülüyor.", "Mektup geldi mi bana?"],
};
let snSozNo = 0;
function snDusunce() {
  const y = S.yas, m = S.st.mutluluk, L = []; if (S.hapis) L.push("hapis"); else if (S.asker) L.push("asker"); else if (y < 3) L.push("bebek"); else if (m < 35 && y >= 6) L.push("zor"); else if (S.st.saglik < 32) L.push("hasta"); else if (S.para < 0 && y >= 18) L.push("eksi");
  else { if (y < 13) L.push("cocuk"); else if (y < 18) L.push("genc"); else if (y >= 60) L.push("yasli"); else L.push("orta"); if (S.okul && ["uni", "yl", "dr"].includes(S.okul.tur)) L.unshift("uni"); if (S.is && !S.is.yarim && y < 65) L.push("is"); if (y >= 19 && y < 60 && !S.is && !S.okul && !S.varlik.some((v) => v.tip === "isletme") && S.para < 1e6 * S.fiyat) L.push("issiz"); if (y >= 20 && canli("cocuk").some((p) => p.yas < 18)) L.push("aile"); }
  const H = L.flatMap((k) => SN_SOZ[k]); return H[(Math.floor(tohum(`soz${snHayat()}${y}`)() * H.length) + snSozNo) % H.length];
}
function snBalonCiz() {
  const b = $("snBalon"); if (!b) return; if (S.olu) { b.hidden = true; return; } let h, f; const M = S.yas >= 12 && S.tel ? S.tel.m.filter((m) => !m.ok) : [], son = M[M.length - 1];
  if (son) { const k = sohbetAnahtar(son), B = sohbetBaslik(k), m = String(son.m || "").replace(/\s+/g, " "); h = `${B.p ? snYuz(B.p, 34) : ""}<span><small>${esc(B.p ? B.p.ad : B.ad)} yazdı</small>${esc(m.length > 62 ? m.slice(0, 60).replace(/\s\S*$/, "") + "…" : m)}</span>`; f = "mesaj"; }
  else { h = `<span>${esc(snDusunce())}</span>`; f = "soz"; }
  b.hidden = false; if (yazDegis(b, h)) { b.classList.remove("cik"); void b.offsetWidth; b.classList.add("cik"); } b.dataset.tur = f; b.setAttribute("aria-label", b.textContent + (son ? ", mesajı aç" : ""));
}

/* ================= öneri ================= */
function snOneriBul() {
  if (S.olu || S.hapis || S.asker || S.yas < 10) return null;
  if (S.st.saglik < 32) return { m: "Sağlığın kötüye gidiyor. Bir doktora görün.", ik: "saglik", f: () => navAc($("nav-etkinlik"), doktorSayfasi) };
  if (S.st.mutluluk < 35) { const p = S.kisiler.filter((q) => q.canli && q.gor && q.yas >= 10 && ["anne", "baba", "kardes", "es", "sevgili", "arkadas", "cocuk"].includes(q.tip) && q.yakinlik >= 35).sort((a, b) => b.yakinlik - a.yakinlik)[0]; if (p) return { m: `Moralin düşük. ${ek(p.ad, "i")} ara, konuşmak iyi gelir.`, p, ik2: "ara", f: () => sayfaAc(() => kisiSayfasi(p), true) }; }
  if (S.para < 0 && S.yas >= 18) return { m: `Hesabın ${tl(-S.para)} ekside. Bankaya bir bak.`, ik: "cuzdan", f: () => navAc($("nav-varlik"), varlikSayfasi) };
  return null;
}
function snOneriCiz() { const e = $("snOneri"), o = snOneriBul(); snD.oneri = o; e.hidden = !o; if (o) yazDegis(e, `${o.p ? snYuz(o.p, 44) : snSimge(o.ik)}<span>${esc(o.m)}</span>${snIk(o.ik2 || "sag", 20)}`); }

/* ================= ekranı kurma ================= */
/* üst başlığın ikinci satırı: ne yapıyor, nerede */
function snDurum() {
  if (S.olu) return `${S.dogum}–${S.olumYil}, ${S.yas} yıl yaşadı`; let d; const ok = S.okul;
  if (S.hapis) return `Cezaevinde, ${S.hapis.kalan} yıl kaldı`; if (S.asker) return `Asker, ${S.asker.yer}`; if (S.is && !S.is.yarim) d = S.siyaset && S.siyaset.m >= 1 ? makamAd(S.siyaset.m) : S.is.unvan; else if (ok && ok.sinif && ["ilk", "orta", "lise"].includes(ok.tur)) d = `${ok.sinif}. sınıf`; else if (ok && ["uni", "yl", "dr"].includes(ok.tur)) d = `${ok.tur === "uni" ? bolumAd(ok.bolum) || ok.ad : ok.ad}, ${ok.sinif}. sınıf`; else d = durumMetni().split(" · ")[0];
  return `${d}, ${yerAd()}`;
}
function snCiz(kaydir) {
  sahneCiz(); const ad = S.olu ? `${S.ad} ${S.soyad}` : `${S.ad}, ${S.yas}`, h = $("ad"); metin(h, ad); h.dataset.u = ad.length > 17 ? 3 : ad.length > 12 ? 2 : ad.length > 9 ? 1 : 0; metin($("durum"), snDurum());
  metin($("snYil").querySelector("b"), S.olu ? S.olumYil : S.dogum + S.yas); $("snYil").setAttribute("aria-label", `${S.dogum + S.yas}, geçmiş yılları aç`); metin($("para"), tl(S.para)); $("para").classList.toggle("eksi", S.para < 0);
  snSayac($("statlar")); gunlukCiz($("gunluk"), kaydir); snOneriCiz(); snBalonCiz(); const b = $("btnYas"), y = S.olu ? "Mezar taşını göster" : `${S.yas + 1} yaşına gir`; metin(b.querySelector("span"), y); b.classList.toggle("olu", S.olu);
  const c = S.yas < 13, N = [["nav-okul", S.hapis ? "Cezaevi" : S.okul ? "Okul" : S.emekli ? "Emeklilik" : "Kariyer", S.hapis ? "is" : S.okul || S.yas < 6 ? "okul" : S.emekli ? "saat" : "is"], ["nav-varlik", c ? "Eşyalarım" : "Varlıklar", c ? "hediye" : "ev"], ["nav-iliski", c ? "Ailem" : "İlişkiler"], ["nav-etkinlik", c ? "Oyun" : "Etkinlik"]];
  for (const [id, t, i] of N) { const e = $(id); metin(e.querySelector("span"), t); if (i && e._i !== i) { e._i = i; e.querySelector("svg").innerHTML = SN_IK[i]; } }
  if (typeof telRozet === "function") telRozet(); farkIsaretle();
}
$("snBalon").addEventListener("click", () => { if (!S || S.olu) return; if ($("snBalon").dataset.tur === "mesaj") { const M = S.tel.m.filter((m) => !m.ok), k = M.length && sohbetAnahtar(M[M.length - 1]); cepAc("laklak"); if (k) sayfaAc(() => sohbetSayfasi(k)); ciz(); } else { snSozNo++; snBalonCiz(); } });
$("snOneri").addEventListener("click", () => { if (snD.oneri) snD.oneri.f(); });
$("snYil").addEventListener("click", () => { if (S) sayfaAc(yillarSayfasi, true); });

/* ================= karar ve sonuç pencereleri ================= */
let snOnce = null;
/* ana ekran görünmüyorsa (sayfa, telefon, mahalle açıkken) pencere sahnesiz çıkar */
const snOrtulu = () => !$("sheet").hidden || $("oyun").hidden || document.body.classList.contains("yt-acik");
const snYakAd = (p) => { const y = p.yakinlik || 0, L = p.tip === "arkadas" ? ["Tanıdık", "Arkadaş", "İyi arkadaş", "Yakın arkadaş", "En yakın arkadaş"] : ["Çok soğuk", "Mesafeli", "İyi", "Yakın", "Çok yakın"]; return L[y < 20 ? 0 : y < 42 ? 1 : y < 66 ? 2 : y < 88 ? 3 : 4]; };
const snDolu = (y) => Math.max(y > 0 ? 1 : 0, Math.min(5, Math.round(y / 20)));
const snYakBar = (y, o) => { const n = snDolu(y), e = o == null ? n : snDolu(o); return `<span class="sn-yb" role="img" aria-label="Yakınlık 100 üzerinden ${Math.round(y)}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < Math.min(n, e) ? "d" : i < n ? "d yeni" : i < e ? "git" : ""}"></i>`).join("")}</span>`; };
function snFarkAl(o) {
  const L = []; for (const k of Object.keys(STATAD)) if (S.st[k] !== o[k]) L.push({ k, o: o[k], y: S.st[k] });
  const K = []; if (o.yk) for (const p of S.kisiler) { const e = o.yk.get(p.id); if (p.canli && p.gor && p.tip !== "pet" && e != null && Math.abs(p.yakinlik - e) >= 2) K.push({ p, o: e, y: p.yakinlik }); } K.sort((a, b) => Math.abs(b.y - b.o) - Math.abs(a.y - a.o)); L.push(...K.slice(0, 2)); if (S.para !== o.para) L.push({ para: 1, o: o.para, y: S.para }); return L;
}
function snFarkCiz(L) {
  if (!L.length) return ""; return `<div class="sn-fk">${L.map((f) => {
    const sag = (a, b) => `<span class="s"><small>${a}</small>${snIk("ok", 15, 2.2)}<b>${b}</b></span>`; if (f.para) { const d = f.y - f.o; return `<div class="fs para"><span>${d > 0 ? "Hesabına giren" : "Hesabından çıkan"}</span><span class="s"><b class="${d > 0 ? "art" : "eks"}">${d > 0 ? "+" : ""}${tl(d)}</b></span></div>`; }
    if (f.p) return `<div class="fs"><span>${esc(ek(f.p.ad, "le"))} yakınlığınız</span><span class="s"><b>${snYakAd(f.p)}</b></span>${snYakBar(f.y, f.o)}</div>`;
    const a = Math.min(f.o, f.y), b = Math.abs(f.y - f.o); return `<div class="fs ${f.k}"><span>${STATAD[f.k]}</span>${sag(Math.round(f.o), Math.round(f.y))}<span class="cb" aria-hidden="true"><i style="width:${a}%"></i><i class="${f.y > f.o ? "yeni" : "git"}" style="width:${b}%"></i></span></div>`;
  }).join("")}</div>`;
}
/* penceredeki kişi yakın planda: bir kez çekilir, saklanır */
const snY = { id: null, an: null, u: null };
function snYakP(p, m = "") {
  const yer = snD.yer && SN_YER[snD.yer] && snD.yer !== "mezar" ? snD.yer : "salon2", kotu = /vefat|öldü|ağla|üzgün|hasta|ayrıl|kaza|kaybett/i.test(m), kizgin = p.tip === "dusman" || /kavga|kızgın|sinir|bağır|öfke|tartış/i.test(m), q = snKi(p, { x: 0, z: 0, a: SN_YER[yer].k[4] + 0.2, poz: p.yas >= 14 ? "onde" : "ayakta", yuz: kotu ? "uzgun" : kizgin ? "ciddi" : (p.yakinlik == null ? 60 : p.yakinlik) > 40 ? "sicak" : "normal", golsuz: 1, net: 1 }); if (yer === "park-kis") q.mont = 1;
  return { yer, K: [q], yakin: { en: p.yas < 13 ? 6 : 7.4 } };
}
/* resimler "hayat|y<kişi>" adıyla saklanır: kişi başına bir kare */
function snYakinPlan(p, m) {
  const P = snYakP(p, m), an = snAn(P), ad = `${snHayat()}|y${p.id}`, goster = (u) => { if (snY.an !== an) return; snY.u = u; const e = document.querySelector("#dlg .dlg-ys"); if (!e) return; const i = new Image(); i.alt = ""; i.onload = () => { if (!e.isConnected || snY.an !== an) return; e.replaceChildren(i); void i.offsetWidth; e.classList.add("var"); }; i.src = u; };
  if (snY.an === an) { if (snY.u) goster(snY.u); return; } Object.assign(snY, { id: p.id, an, u: null }); if (!b3Var()) return;
  snDepo.al(ad).then((k) => { if (snY.an !== an) return; if (k && k.k === an && k.u) return goster(k.u); for (const [a, x] of B3Q) if (x.yk) B3Q.delete(a); B3Q.set("yk|" + an, { yk: 1, bek: [], ciz: () => snCek(P), canli: () => snY.an === an && !$("dlg").hidden && !$("oyun").hidden, son: (r) => { if (r) { snDepo.yaz(ad, { k: an, u: r.u, b: r.b }); goster(r.u); } } }); setTimeout(b3PIsle, 0); }, () => {});
}
/* tırnak içindeki söz konuşma balonuna çıkar */
function snSozAyir(m) { const r = /[“"]([^“”"]{10,150})[”"]/.exec(m); if (!r) return null; const kal = (m.slice(0, r.index) + m.slice(r.index + r[0].length)).replace(/\s+/g, " ").replace(/\s+([.,!?])/g, "$1").trim().replace(/[:,;]\s*\.?$/, ".").replace(/:\s+(?=\p{Lu})/u, ". "); return { s: r[1].trim(), kal: kal.replace(/[^\p{L}]/gu, "").length > 5 ? kal : "" }; }
function snPencere(el, d, tuslar) {
  document.body.classList.toggle("dlg-ac", !!d); if (!d) { snY.an = snY.u = null; return; }
  const ort = snOrtulu(), m = String(d.m || ""), p = d.cls || d.h ? null : (() => { const q = snKim(`${d.b || ""} ${m}`); return q && q.canli && q.yas >= 1 ? q : null; })(), sz = p && !ort && d.s && p.yas >= 4 && b3Var() ? snSozAyir(m) : null, met = sz ? sz.kal : m, fk = d.ch && d.ch.fark ? snFarkCiz(d.ch.fark) : d.ch && d.ch.length ? `<div class="cips">${d.ch.join("")}</div>` : "";
  const kisi = p ? `<div class="d-kisi">${ort || !b3Var() || !d.s ? snYuz(p, 44) : ""}<b>${esc(p.ad)}</b><span>${esc(iliskiAd(p) || "")}</span>${p.yakinlik == null ? "" : snYakBar(p.yakinlik)}</div>` : "", sim = !p && !d.cls && !d.h ? (() => { const k = olaySimgeAd(`${d.b || ""} ${m}`); return snSimge(k ? k[0] : d.s ? "sohbet" : "saat"); })() : "";
  el.className = `dlg ${ort ? "orta" : "alt"}`; const kb = $("snKart").offsetHeight; if (!ort && kb) el.style.setProperty("--kb", kb + "px");
  el.innerHTML = `<div class="dlg-ys" aria-hidden="true"></div><div class="dlg-ic">${sz ? `<p class="dlg-soz" id="dlg-s">${esc(sz.s)}</p>` : ""}<div class="kart ${d.cls || ""}${d.h ? " koyu" : ""}${d.s ? "" : " sonuc"}" role="dialog" aria-modal="true" aria-labelledby="dlg-b"${sz ? ' aria-describedby="dlg-s"' : ""}>
    ${kisi}${d.b ? `<div class="d-bas">${sim}<h2 id="dlg-b">${esc(d.b)}</h2></div>${met ? `<p>${esc(met)}</p>` : ""}` : met ? `<div class="d-bas">${sim}<h2 id="dlg-b" class="uz${met.length > 90 ? " cok" : ""}">${esc(met)}</h2></div>` : ""}${d.h || ""}${fk}
    <div class="tuslar">${tuslar}</div></div></div>`;
  if (p && !ort && (d.s || snY.id === p.id)) snYakinPlan(p, m); else if (!ort) snY.an = null;
}

/* ================= yaş alma: takvim yaprağı ================= */
const SN_TAKVIM = "omur_takvim", snTakvimAcik = () => !window.snTakvimYok && yukle(SN_TAKVIM, true) !== false;
const SN_RAKAM = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], SN_ONLUK = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
/* sayıya ek: 64'ten, 73'e */
const snSayEk = (n, t) => { const k = Math.abs(Math.round(n)), w = k && k % 100 === 0 ? "yüz" : k % 10 ? SN_RAKAM[k % 10] : k ? SN_ONLUK[(k % 100) / 10] : "sıfır"; return n + ek(w, t).slice(w.length); };
/* biten yılın üç satırlık özeti */
function snYilOzet(o) {
  const L = [], e = (S.tarihce || []).find((q) => q.y === o.y), O = S.log.slice(0, o.i); let i = O.length - 1; while (i >= 0 && O[i].t !== "baslik") i--; const G = O.slice(i + 1).filter((q) => q.m && q.m.length < 120 && q.t !== "para" && q.t !== "sistem"), puan = (q) => (q.t === "rozet" ? 4 : q.t === "iyi" || q.t === "kotu" ? 3 : 1) + (snKim(q.m) ? 1.5 : 0) - q.m.length / 90; const sec_ = G.map((q, n) => ({ q, n, p: puan(q) })).sort((a, b) => b.p - a.p).slice(0, 2).sort((a, b) => a.n - b.n);
  for (const { q } of sec_) L.push(gunlukSatir(q)); if (e) {
    const D = [["mutluluk", "m", "Mutluluğun", "gul"], ["saglik", "s", "Sağlığın", "kalp"], ["zeka", "z", "Zekân", "zeka"], ["gorunus", "g", "Görünüşün", "yildiz"]].map(([k, a, ad, ik]) => ({ ad, ik, a: Math.round(e[a]), b: Math.round(o.st[k]) })).sort((x, y) => Math.abs(y.b - y.a) - Math.abs(x.b - x.a))[0], dn = o.n - e.n, satir_ = (ik, m) => `<div class="sn-s">${snSimge(ik)}<p>${esc(m)}</p></div>`, P = Math.abs(dn) >= Math.max(5000 * S.fiyat, Math.abs(e.n) * 0.03) && o.y >= 14 ? satir_("cuzdan", dn > 0 ? `Kenara ${kisaTL(dn)} koydun.` : `Birikimin ${kisaTL(-dn)} azaldı.`) : null, Q = Math.abs(D.b - D.a) >= 5 ? satir_(D.ik, `${D.ad} ${snSayEk(D.a, "den")} ${snSayEk(D.b, "e")} ${D.b > D.a ? "çıktı" : "düştü"}.`) : null; for (const x of [Q, P]) if (x && L.length < 3) L.push(x); }
  if (!L.length) L.push(`<div class="sn-s">${snSimge("saat")}<p>Sakin bir yıldı, kimse yaralanmadı.</p></div>`); return L.join("");
}
const snKutla = (y) => (y === 1 ? `İlk yaşın kutlu olsun ${S.ad}` : y === 18 ? `Artık reşitsin ${S.ad}` : y === 100 ? `Bir asır oldu ${S.ad}` : y % 10 === 0 ? `Yeni bir on yıl ${S.ad}` : `İyi ki doğdun ${S.ad}`);
/* gösterildiyse true döner; kapanınca bit() çağrılır */
function yasGecisi(bit) {
  if (!S || S.olu || !snOnce || !snTakvimAcik()) return false; const e = document.createElement("div"), y = S.yas; e.id = "takvim"; e.className = "tk"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-labelledby", "tk-b");
  e.innerHTML = `<div class="tk-y" aria-hidden="true"><div class="tk-s"><i class="k1"></i><i class="k2"></i><div class="tk-k"><div class="tk-r">${S.dogum + y}</div><p>${esc(snKutla(y))}</p><b class="${y > 99 ? "uc" : ""}">${y}</b></div><div class="tk-d"><b class="${y > 100 ? "uc" : ""}">${y - 1}</b></div></div></div>
    <div class="tk-o"><h2 id="tk-b">${y === 1 ? "İlk yılın böyle geçti" : `${y - 1} yaşın böyle geçti`}</h2><div class="tk-l">${snYilOzet(snOnce)}</div><button class="sn-dug"><span>Yeni yıla başla</span>${snIk("ok", 22, 2.6)}</button></div>`;
  let b = 0; const kapat = () => { if (b) return; b = 1; e.classList.add("git"); setTimeout(() => { e.remove(); }, sakinHareket() ? 0 : 260); if (bit) bit(); const f = $("dlg").hidden ? $("btnYas") : null; if (f) f.focus({ preventScroll: true }); };
  e.addEventListener("click", kapat); e.addEventListener("keydown", (k) => { if (["Escape", "Enter", " "].includes(k.key)) { k.preventDefault(); k.stopPropagation(); kapat(); } else if (k.key === "Tab") k.preventDefault(); }); document.body.append(e); e.querySelector("button").focus({ preventScroll: true }); return true;
}
