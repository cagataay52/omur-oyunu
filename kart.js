/* Ömür — paylaşılabilir ömür kartı: portre, ömür başlığı, puan, rakamlar ve önemli anlarla
   1080×1350 bir PNG. Ölüm ekranından ve ömür raporundan paylaşılır ya da indirilir. */

const KART_FONT = '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
function svgResim(svg) {
  return new Promise((ok, hata) => {
    let s = svg.replace(/^<svg(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"');
    s = s.replace(/<svg([^>]*?)class="[^"]*"/, "<svg$1");
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = hata;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  });
}
function kartSatir(c, metin, x, y, maxW, satirH, maxSatir) {
  const kelime = String(metin).split(/\s+/);
  let s = "", n = 0;
  for (let i = 0; i < kelime.length; i++) {
    const dene = s ? s + " " + kelime[i] : kelime[i];
    if (c.measureText(dene).width > maxW && s) {
      if (n === maxSatir - 1) { let t = s; while (c.measureText(t + "…").width > maxW && t.length) t = t.slice(0, -1); c.fillText(t + "…", x, y + n * satirH); return n + 1; }
      c.fillText(s, x, y + n * satirH); n++; s = kelime[i];
    } else s = dene;
  }
  if (s) { c.fillText(s, x, y + n * satirH); n++; }
  return n;
}
function yuvarlak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

async function omurKartiCiz() {
  const W = 1080, H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
  const o = typeof omurPuani === "function" ? omurPuani() : { puan: 0, ortM: S.st.mutluluk, servetEn: netServet() };
  const baslik = typeof omurBasligi === "function" ? omurBasligi(o) : "Bir ömür";
  const olu = !!S.olu;
  // zemin
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#151a33"); g.addColorStop(0.55, "#0e1326"); g.addColorStop(1, "#1b1036"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const p1 = c.createRadialGradient(860, 160, 10, 860, 160, 520); p1.addColorStop(0, "rgba(139,92,246,.35)"); p1.addColorStop(1, "rgba(139,92,246,0)"); c.fillStyle = p1; c.fillRect(0, 0, W, H);
  const p2 = c.createRadialGradient(140, 1200, 10, 140, 1200, 560); p2.addColorStop(0, "rgba(34,211,238,.22)"); p2.addColorStop(1, "rgba(34,211,238,0)"); c.fillStyle = p2; c.fillRect(0, 0, W, H);
  // üst yazı
  c.fillStyle = "rgba(255,255,255,.55)"; c.font = `700 30px ${KART_FONT}`; c.textAlign = "left";
  c.fillText("ÖMÜR · BİR HAYATIN KARTI", 80, 108);
  c.textAlign = "right"; c.fillText(`${S.nesil || 1}. KUŞAK`, W - 80, 108);
  // portre
  const cx = 300, cy = 360, r = 190;
  const ring = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); ring.addColorStop(0, "#8b5cf6"); ring.addColorStop(1, "#22d3ee");
  c.beginPath(); c.arc(cx, cy, r + 14, 0, Math.PI * 2); c.fillStyle = ring; c.fill();
  c.beginPath(); c.arc(cx, cy, r + 4, 0, Math.PI * 2); c.fillStyle = "#0e1326"; c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip(); c.fillStyle = "#2a3146"; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  try { const img = await svgResim(await b3SvgHazir(() => avatar(S.gor, S.yas, S.cins, { bg: "#2a3146" }))); c.drawImage(img, cx - r, cy - r, r * 2, r * 2); } catch (e) {}
  c.restore();
  // puan
  const px = 790, py = 330;
  c.beginPath(); c.arc(px, py, 150, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.06)"; c.fill();
  c.lineWidth = 22; c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(px, py, 128, 0, Math.PI * 2); c.stroke();
  const pg = c.createLinearGradient(px - 130, py, px + 130, py); pg.addColorStop(0, "#8b5cf6"); pg.addColorStop(1, "#22d3ee");
  c.strokeStyle = pg; c.lineCap = "round"; c.beginPath(); c.arc(px, py, 128, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, o.puan / 100)); c.stroke();
  c.textAlign = "center"; c.fillStyle = "#fff"; c.font = `800 104px ${KART_FONT}`; c.fillText(String(o.puan), px, py + 30);
  c.fillStyle = "rgba(255,255,255,.6)"; c.font = `700 26px ${KART_FONT}`; c.fillText("ÖMÜR PUANI", px, py + 78);
  // ad, yıllar, başlık
  c.textAlign = "left"; c.fillStyle = "#fff";
  let ad = `${S.ad} ${S.soyad}`, fs = 78;
  c.font = `800 ${fs}px ${KART_FONT}`;
  while (c.measureText(ad).width > W - 160 && fs > 52) { fs -= 2; c.font = `800 ${fs}px ${KART_FONT}`; }
  if (c.measureText(ad).width > W - 160) { while (c.measureText(ad + "…").width > W - 160 && ad.length > 4) ad = ad.slice(0, -1); ad += "…"; }
  c.fillText(ad, 80, 662);
  c.fillStyle = "rgba(255,255,255,.62)"; c.font = `600 36px ${KART_FONT}`;
  c.fillText(`${S.dogum} – ${olu ? S.olumYil : "…"} · ${S.yas} yıl${S.sehir ? " · " + S.sehir : ""}`, 80, 714);
  const bg = c.createLinearGradient(80, 0, 700, 0); bg.addColorStop(0, "#c4b5fd"); bg.addColorStop(1, "#67e8f9");
  c.fillStyle = bg; c.font = `italic 700 46px ${KART_FONT}`; c.fillText(`“${baslik}”`, 80, 782);
  // rakamlar
  const es = S.kisiler.filter((p) => p.tip === "es" || p.eskiEs).length;
  const cocuk = S.kisiler.filter((p) => p.tip === "cocuk").length;
  const kutu = [
    ["Meslek", (typeof sonMeslek === "function" && sonMeslek() !== "—" && sonMeslek()) || (S.gecmis && S.gecmis.length ? S.gecmis[S.gecmis.length - 1].ad : S.yas < 18 ? "Öğrenciydi" : "Hiç çalışmadı")],
    ["En yüksek servet", kisaTL(o.servetEn)],
    ["Eğitim", S.okul && { ilk: 1, orta: 1, lise: 1, uni: 1 }[S.okul.tur] ? `${{ ilk: "İlkokul", orta: "Ortaokul", lise: "Lise", uni: "Üniversite" }[S.okul.tur]} öğrencisi` : EGITIM_AD[S.egitim] || "—"],
    ["Aile", cocuk ? `${cocuk} çocuk${S.torun ? ` · ${S.torun} torun` : ""}` : es ? "Evlendi" : S.yas < 18 ? "Ailesinin yanındaydı" : "Yalnız yaşadı"],
  ];
  kutu.forEach(([a, b], i) => {
    const x = 80 + (i % 2) * 470, y = 830 + Math.floor(i / 2) * 140;
    yuvarlak(c, x, y, 450, 122, 28); c.fillStyle = "rgba(255,255,255,.06)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "rgba(255,255,255,.55)"; c.font = `700 24px ${KART_FONT}`; c.fillText(a.toLocaleUpperCase("tr"), x + 30, y + 44);
    c.fillStyle = "#fff"; c.font = `800 38px ${KART_FONT}`; let t = String(b); while (c.measureText(t).width > 400 && t.length > 3) t = t.slice(0, -2) + "…"; c.fillText(t.replace(/……$/, "…"), x + 30, y + 94);
  });
  // önemli anlar
  let anlar = typeof onemliAnlar === "function" ? onemliAnlar(12).filter((l) => l.y > 0) : [];
  const kendi = anlar.filter((l) => !/hayatını kaybetti|vefat/.test(l.m));
  if (kendi.length >= 2) anlar = kendi;
  anlar = anlar.sort((a, b) => b.p - a.p).slice(0, 3).sort((a, b) => a.i - b.i);
  let y = 1170;
  if (anlar.length) {
    c.fillStyle = "rgba(255,255,255,.55)"; c.font = `700 24px ${KART_FONT}`; c.fillText("UNUTULMAZ ANLAR", 80, y - 20);
    for (const l of anlar) {
      c.fillStyle = "#67e8f9"; c.font = `800 28px ${KART_FONT}`; c.fillText(`${l.y}`, 80, y + 22);
      c.fillStyle = "rgba(255,255,255,.85)"; c.font = `600 28px ${KART_FONT}`;
      kartSatir(c, l.m, 140, y + 22, W - 220, 34, 1);
      y += 46;
    }
  }
  // alt bilgi
  c.fillStyle = "rgba(255,255,255,.35)"; c.font = `600 22px ${KART_FONT}`; c.textAlign = "center";
  c.fillText("Ömür — kendi hayatını yaşa", W / 2, H - 22);
  return cv;
}

async function omurKartiAc() {
  let cv;
  try { cv = await omurKartiCiz(); } catch (e) { tost("Kart hazırlanamadı"); return; }
  const url = cv.toDataURL("image/png");
  const dosyaAd = `omur-${(S.ad + "-" + S.soyad).toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü-]+/g, "-")}.png`;
  const indir = () => { const a = document.createElement("a"); a.href = url; a.download = dosyaAd; document.body.appendChild(a); a.click(); a.remove(); };
  const paylas = async () => {
    try {
      const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
      const f = new File([blob], dosyaAd, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: `${S.ad} ${S.soyad} · Ömür`, text: `${S.ad} ${S.soyad} hayatını ${S.yas} yılda tamamladı.` }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    indir();
  };
  const s = [];
  if (navigator.share) s.push({ a: "Paylaş", ana: true, direkt: true, f: () => { paylas(); } });
  s.push({ a: "Resmi indir", ana: !navigator.share, direkt: true, f: indir });
  s.push({ a: "Kapat", direkt: true, f: () => {} });
  dlgEkle({ cls: "kart-dlg", b: "Ömür kartın", h: `<img class="kart-onizle" src="${url}" alt="Ömür kartı">`, s }, true);
}

const _olumKart = olumEkrani;
olumEkrani = function () {
  _olumKart();
  const t = $("olum").querySelector(".tuslar");
  if (t && !t.querySelector(".kart-btn")) t.insertAdjacentHTML("afterbegin", `<button class="btn kart-btn" data-a="${act(() => omurKartiAc())}">Ömür kartını paylaş</button>`);
};
if (typeof raporEkrani === "function") {
  const _raporKart = raporEkrani;
  raporEkrani = function () {
    _raporKart();
    const t = $("olum").querySelector(".rapor > .tuslar");
    if (t && !t.querySelector(".kart-btn")) t.insertAdjacentHTML("afterbegin", `<button class="btn ana kart-btn" data-a="${act(() => omurKartiAc())}">Ömür kartını paylaş</button>`);
  };
}
