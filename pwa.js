/* Ömür: telefona kurulabilirlik (PWA).
   Servis çalışanını kaydeder, "Ana ekrana ekle" isteğini yakalar ve
   menüye bir "Telefona kur" satırı ekler. file:// üzerinde ya da servis
   çalışanı desteklenmeyen yerlerde sessizce devre dışı kalır. */

/* sw.js içindeki SURUM ile aynı sayı; menüde ve sorun kodunda görünür */
const OMUR_SURUM = 24;
let pwaIstek = null;
let pwaKuruldu = false;

function pwaBagimsiz() {
  try {
    return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  } catch (e) { return false; }
}
function pwaIos() {
  const u = navigator.userAgent || "";
  return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
}
function pwaDestek() {
  return "serviceWorker" in navigator && /^https?:$/.test(location.protocol);
}

if (pwaDestek()) {
  window.addEventListener("load", () => {
    const sc = navigator.serviceWorker, vardi = !!sc.controller; let yen = 0, son = Date.now(), t = 0;
    /* yeni sürüm devralınca sayfa bir kez yenilenir */
    sc.addEventListener("controllerchange", () => { if (vardi && !yen) { yen = 1; location.reload(); } });
    sc.register("sw.js").then((r) => {
      /* inen sürüme giriş ekranında hemen geçilir; hayat açıksa oyuncu ana menüye dönünce */
      const gec = () => { if (!r.waiting || !vardi) return; const o = document.getElementById("oyun"); if (o && o.hidden) { clearInterval(t); t = 0; r.waiting.postMessage("gec"); } else if (!t) { t = setInterval(gec, 4000); if (typeof tost === "function") tost("Yeni sürüm hazır, ana menüye dönünce açılır"); } };
      gec(); r.addEventListener("updatefound", () => { const y = r.installing; if (y) y.addEventListener("statechange", () => { if (y.state === "installed") gec(); }); });
      document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - son > 18e5) { son = Date.now(); r.update().catch(() => {}); } });
    }).catch(() => {});
  });
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  pwaIstek = e;
});
window.addEventListener("appinstalled", () => {
  pwaKuruldu = true;
  pwaIstek = null;
  if (typeof tost === "function") tost("Ömür ana ekrana eklendi");
});
window.addEventListener("offline", () => { if (typeof tost === "function") tost("İnternet gitti; oyun çevrimdışı sürüyor"); });

function pwaKur() {
  if (pwaIstek) {
    const i = pwaIstek;
    pwaIstek = null;
    i.prompt();
    (i.userChoice || Promise.resolve({})).then((c) => {
      if (c && c.outcome === "accepted") pwaKuruldu = true;
      if (typeof sayfaYenile === "function") sayfaYenile();
    }).catch(() => {});
    return;
  }
  const ios = pwaIos();
  sor({
    b: "Telefona kur",
    m: ios
      ? "Safari'de alttaki Paylaş düğmesine dokun, sonra \"Ana Ekrana Ekle\"yi seç. Ömür ana ekranında bir uygulama gibi açılır ve internet olmadan da çalışır."
      : pwaDestek()
        ? "Tarayıcının menüsünü aç (⋮) ve \"Ana ekrana ekle\" ya da \"Uygulamayı yükle\"yi seç. Ömür kendi penceresinde açılır ve internet olmadan da çalışır."
        : "Bu sayfa şu an kurulabilir bir adresten açılmadı. Oyunu bir web adresinden (https) açınca tarayıcının menüsünden ana ekrana ekleyebilirsin.",
    s: [{ a: "Tamam" }],
  });
}

const pwaEskiMenu = menuSayfasi;
menuSayfasi = function () {
  const s = pwaEskiMenu.apply(this, arguments);
  const kurulu = pwaKuruldu || pwaBagimsiz();
  const sat = satir({
    a: kurulu ? "Uygulama kurulu" : "Telefona kur",
    d: kurulu ? "Ana ekrandan açılıyor; internetsiz de çalışır" : "Ana ekrana ekle, internetsiz de oyna",
    r: kurulu ? "✓" : "",
    kapali: kurulu,
    f: pwaKur,
  });
  const i = s.h.indexOf("Ses efektleri");
  const bas = i < 0 ? -1 : s.h.lastIndexOf("<button", i);
  if (bas >= 0) s.h = s.h.slice(0, bas) + sat + s.h.slice(bas);
  return s;
};
