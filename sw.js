/* Ömür: çevrimdışı çalışma için servis çalışanı.
   Oyun dosyaları önbelleğe alınır; internet yokken önbellekten açılır.
   Bir sürüm hep bütün hâlde açılır: dosyalar tek tek tazelenmez, yenisi eksiksiz inince topluca geçilir.
   Dosya eklenince veya değişince SURUM değerini (ve pwa.js içindeki OMUR_SURUM sayısını) artır. */
const SURUM = "omur-v33";
const DOSYALAR = [
    "./",
    "index.html",
    "hayat.css", "cep.css", "mekan.css", "salon.css", "khsalon.css", "fkulup.css", "otel.css", "yayin.css", "insan.css", "carsi.css",
    "gider.css", "sahne.css", "aile.css",
    "yazi/onest-latin.woff2", "yazi/onest-latin-ext.woff2",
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
    "gider.js",
    "kart.js",
    "pwa.js",
    "gonul.js",
    "cep.js",
    "duzen.js",
    "cepos.js", "cizim.js", "otoveri.js", "otofoto.js", "mekan.js", "otoilan.js", "piyasa.js", "pazar.js", "asker.js", "dava.js",
    "marka.js",
    "stil.js",
    "carsi.js", "ayna.js",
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
    "b3motor.js", "b3insan.js", "b3giydir.js", "b3marka.js", "b3aks.js", "dovme.js", "b3ten.js", "b3kisi.js", "b3portre.js", "b3sahne.js", "yarat.js",
    "b3esya.js", "b3durus.js", "b3mekan.js", "b3oda.js", "ev3b.js", "ev3ekran.js", "canli.js", "canliset.js", "canlioyun.js", "mh3esya.js", "mh3arac.js", "oto3b.js", "mh3b.js", "mh3soz.js", "mh3ekran.js",
    "sohbetyuz.js",
    "sohbetcan.js",
    "sahne.js", "sahneui.js", "sahnesf.js", "aile.js", "aisir.js", "gece.js",
    "ekler.js"
];
const YAZI_TIPI = "omur-yazi-tipi";
/* 3B insan modelleri büyük; bir kez iner ve sürüm değişse de yerinde kalır. Modeller değişirse adı artır. */
const MODEL = "omur-insan-3";
/* arabaların gerçek fotoğrafları: bakılan modelinki iner, sonra yerinde kalır. Fotoğraflar değişirse adı artır. */
const OTO = "omur-oto-1";
/* 3B arabaların gövdesi ve fotoğraf dokusu: görünen modelinki iner, sonra yerinde kalır. Değişirse adı artır. */
const OTO3 = "omur-oto3-1";
/* ana ekranın ve sayfaların arka planları: kurulurken eksik olanlar iner, sürüm değişse de kalır. Resimler değişirse adı artır. */
const SAHNE = "omur-sahne-2", SAHNELER = "arac atolye cocuk gece genc genc-gece giris hastane hucre kafe kafe-on kampus kogus mezar mutfak ofis park-guz park-ilkbahar park-kis park-yaz saha sahil salon1 salon1-gece salon2 salon2-gece salon3 salon3-gece sinif sirket sokak sokak-gece studyo".split(" ").map((a) => `sahne/${a}.webp`);
const sahneIndir = () => caches.open(SAHNE).then((c) => Promise.all(SAHNELER.map((u) => c.match(u).then((v) => v || c.add(u))))).catch(() => {});

self.addEventListener("install", (e) => {
  // "reload": tarayıcının ara belleğindeki eski dosyalar yeni sürüme karışmasın
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR.map((u) => new Request(u, { cache: "reload" })))).then(sahneIndir).then(eskiVar).then((v) => (v ? self.skipWaiting() : null)));
});
// v22 ve öncesi yeni sürümü kendisi isteyemez: o sayfalar burada yenilenir
const eskiVar = () => caches.keys().then((L) => L.some((a) => /^omur-v\d+$/.test(a) && +a.slice(6) < 23));
self.addEventListener("message", (e) => { if (e.data === "gec") self.skipWaiting(); });

self.addEventListener("activate", (e) => {
  e.waitUntil(eskiVar().then((eski) =>
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM && a !== YAZI_TIPI && a !== MODEL && a !== OTO && a !== OTO3 && a !== SAHNE).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
      // yenileme beklenmez: beklenirse açılan sayfa bu çalışanı, çalışan da sayfayı bekler
      .then(() => { if (eski) setTimeout(() => self.clients.matchAll({ type: "window" }).then((L) => L.forEach((c) => { if (c.navigate) c.navigate(c.url).catch(() => {}); })), 50); })
  ));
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
  const buyuk = u.pathname.includes("/insan/") || u.pathname.includes("/marka/") ? MODEL : u.pathname.includes("/oto/") ? OTO : u.pathname.includes("/oto3/") ? OTO3 : u.pathname.includes("/sahne/") ? SAHNE : null;
  if (buyuk) {
    e.respondWith(caches.open(buyuk).then((c) => c.match(r, { ignoreSearch: true }).then((v) => v || fetch(r).then((y) => { if (y.ok) c.put(r, y.clone()); return y; }))));
    return;
  }

  // Oyun dosyaları: kurulu sürümün önbelleğinden; yalnız orada olmayan dosya ağdan gelir.
  e.respondWith(
    caches.open(SURUM).then((c) =>
      c.match(r, { ignoreSearch: true }).then((v) => {
        return v || fetch(r).catch(() => c.match("index.html"));
      })
    )
  );
});
