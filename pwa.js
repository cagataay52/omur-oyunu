/* Ömür: telefona kurulabilirlik (PWA).
   Servis çalışanını kaydeder, "Ana ekrana ekle" isteğini yakalar ve
   menüye bir "Telefona kur" satırı ekler. file:// üzerinde ya da servis
   çalışanı desteklenmeyen yerlerde sessizce devre dışı kalır. */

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
    navigator.serviceWorker.register("sw.js").catch(() => {});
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
