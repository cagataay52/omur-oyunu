/* Ömür: çevrimdışı çalışma için servis çalışanı.
   Oyun dosyaları önbelleğe alınır; internet yokken önbellekten açılır.
   Dosya eklenince veya değişince SURUM değerini artır. */
const SURUM = "omur-v21";
const DOSYALAR = [
    "./",
    "index.html",
    "hayat.css", "cep.css", "mekan.css", "salon.css", "khsalon.css", "fkulup.css", "otel.css", "yayin.css", "insan.css",
    "manifest.json",
    "ikon/ikon.svg",
    "ikon/ikon-192.png",
    "ikon/ikon-512.png",
    "ikon/ikon-maskable-512.png",
    "ikon/apple-touch-icon.png",
    "veri.js",
    "olaylar.js",
    "oyun.js",
    "gorsel.js",
    "portre.js",
    "ozellik.js",
    "yasam.js",
    "devlet.js",
    "gercek.js",
    "meslek.js",
    "sohbetsoz.js",
    "sohbetgun.js",
    "sohbetkonu.js",
    "sohbet.js",
    "telefon.js",
    "beden.js",
    "cocuk.js",
    "sirket.js",
    "ruh.js",
    "rapor.js",
    "suc.js",
    "hayvan.js",
    "sohret.js",
    "kumar.js",
    "ag.js",
    "gundem.js",
    "hedef.js",
    "emekli.js",
    "yuva.js",
    "soy.js",
    "borc.js",
    "spor.js",
    "sanat.js",
    "okul.js",
    "ask.js",
    "mahalle.js",
    "ev.js",
    "kart.js",
    "pwa.js",
    "gonul.js",
    "cep.js",
    "duzen.js",
    "cepos.js", "cizim.js", "otoveri.js", "otofoto.js", "mekan.js", "otoilan.js", "piyasa.js", "pazar.js", "asker.js", "dava.js",
    "stil.js",
    "hastane.js",
    "miras.js",
    "ehliyet.js",
    "lokanta.js",
    "album.js",
    "uni.js",
    "hukumet.js",
    "salon.js", "sekercizim.js", "seker.js", "simsekcizim.js", "simsek.js", "masa.js", "rulet.js", "makine.js", "lobi.js", "khcizim.js", "khveri.js", "khsahne.js", "khekran.js", "khgece.js", "fkcizim.js", "fkveri.js", "fkmac.js", "fkekran.js", "otcizim.js", "otveri.js", "otsahne.js", "otekran.js", "otgun.js",
    "yvcizim.js",
    "yvveri.js",
    "yvoyun.js",
    "yvsohbet.js",
    "yvyayin.js",
    "yves.js",
    "yvekran.js",
    "b3motor.js", "b3insan.js", "b3giydir.js", "b3aks.js", "b3kisi.js", "b3portre.js", "b3sahne.js", "yarat.js",
    "b3esya.js", "b3durus.js", "b3mekan.js", "b3oda.js", "ev3b.js", "ev3ekran.js", "canli.js", "canliset.js", "canlioyun.js", "mh3esya.js", "mh3arac.js", "mh3b.js", "mh3soz.js", "mh3ekran.js",
    "sohbetyuz.js",
    "sohbetcan.js",
    "ekler.js"
];
const YAZI_TIPI = "omur-yazi-tipi";
/* 3B insan modelleri büyük; bir kez iner ve sürüm değişse de yerinde kalır. Modeller değişirse adı artır. */
const MODEL = "omur-insan-1";
/* arabaların gerçek fotoğrafları: bakılan modelinki iner, sonra yerinde kalır. Fotoğraflar değişirse adı artır. */
const OTO = "omur-oto-1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM && a !== YAZI_TIPI && a !== MODEL && a !== OTO).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);

  // Google yazı tipleri: önce önbellek, yoksa ağdan alıp sakla.
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.open(YAZI_TIPI).then((c) =>
        c.match(r).then((v) => v || fetch(r).then((y) => { if (y.ok || y.type === "opaque") c.put(r, y.clone()); return y; }).catch(() => v))
      )
    );
    return;
  }
  if (u.origin !== self.location.origin) return;

  // 3B modeller ve araba fotoğrafları: ilk görüldüğünde iner, sonra hep önbellekten.
  const buyuk = u.pathname.includes("/insan/") ? MODEL : u.pathname.includes("/oto/") ? OTO : null;
  if (buyuk) {
    e.respondWith(caches.open(buyuk).then((c) => c.match(r, { ignoreSearch: true }).then((v) => v || fetch(r).then((y) => { if (y.ok) c.put(r, y.clone()); return y; }))));
    return;
  }

  // Oyun dosyaları: önbellekten hemen aç, arkada ağdan tazele.
  e.respondWith(
    caches.open(SURUM).then((c) =>
      c.match(r, { ignoreSearch: true }).then((v) => {
        const ag = fetch(r).then((y) => { if (y.ok) c.put(r, y.clone()); return y; }).catch(() => v || c.match("index.html"));
        return v || ag;
      })
    )
  );
});
