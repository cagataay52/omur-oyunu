"use strict";
/* Gerçek arabalar: marka, model, motor, ölçü ve yaklaşık Türkiye fiyatı (2026, TL).
   Marka ve model adları sahiplerine aittir; oyun hiçbir markayla bağlantılı değildir.
   b: marka, a: model, n: nesil, k: kasa, t: oyundaki sınıf, y: [ilk yıl, son yıl; 0 = hâlâ üretiliyor],
   f: fiyat (üretimi bitenlerde ikinci el), o: [boy, en, yükseklik, dingil] mm,
   m: [motor, beygir, yakıt, vites, 0-100 sn, son hız, tüketim, adı, fiyat çarpanı], s: ek alırken okunuşu, d: tanıtım cümlesi */
const OTO_M = [
  /* klasikler */
  { id: "sahin", b: "Tofaş", a: "Şahin", k: "Sedan", t: "klasik", y: [1988, 2002], f: 290000, o: [4264, 1651, 1401, 2490], m: [["1.6", 75, "Benzin ve LPG", "Düz", 14.5, 155, "9,5 L"]], d: "Arkadan itişli, tamiri kolay, sesi üç sokak öteden tanınır." },
  { id: "toros", b: "Renault", a: "12 Toros", k: "Sedan", t: "klasik", y: [1989, 2000], f: 235000, o: [4340, 1636, 1435, 2441], m: [["1.4", 60, "Benzin ve LPG", "Düz", 17, 140, "8,6 L"]], s: "toros", d: "Köy yolunun, yayla dönüşünün, bagaja sığan buzdolabının arabası." },
  { id: "murat124", b: "Tofaş", a: "Murat 124", k: "Sedan", t: "klasik", y: [1971, 1976], f: 320000, o: [4032, 1611, 1420, 2420], m: [["1.2", 60, "Benzin", "Düz", 17, 145, "8,8 L"]], s: "dört", d: "Halk arasında Hacı Murat. Krom tamponu parlatmadan yola çıkılmaz." },
  { id: "vosvos", b: "Volkswagen", a: "Beetle", n: "Vosvos", k: "Klasik", t: "klasik", y: [1965, 1978], f: 560000, o: [4080, 1550, 1500, 2400], m: [["1.3", 44, "Benzin", "Düz", 23, 125, "8,5 L"]], s: "bitıl", d: "Motoru arkada, bagajı önde, hayranı her yaşta." },
  { id: "w124", b: "Mercedes-Benz", a: "E Serisi", n: "W124", k: "Sedan", t: "klasik", y: [1985, 1995], f: 780000, o: [4740, 1740, 1431, 2800], m: [["2.0", 118, "Benzin ve LPG", "Düz", 12.4, 195, "9,2 L", "E 200"], ["3.0", 109, "Dizel", "Otomatik", 14.2, 185, "7,9 L", "300 D", 1.1]], s: "yüz", d: "Milyon kilometreyi devirenleri var. Kapısının kapanma sesi ayrı bir konudur." },
  { id: "e46", b: "BMW", a: "3 Serisi", n: "E46", k: "Sedan", t: "klasik", y: [1998, 2005], f: 920000, o: [4471, 1739, 1415, 2725], m: [["2.0", 143, "Benzin", "Düz", 9.3, 218, "7,9 L", "318i"], ["2.2", 170, "Benzin", "Otomatik", 8.2, 226, "8,9 L", "320i", 1.12], ["2.0 Dizel", 150, "Dizel", "Düz", 8.9, 221, "5,7 L", "320d", 1.18]], s: "i", d: "Sıralı altı silindirin sesini duyan bir daha radyoyu açmaz." },
  /* ikinci elin gözdeleri */
  { id: "golf4", b: "Volkswagen", a: "Golf", n: "4. nesil", k: "Hatchback", t: "eski", y: [1997, 2004], f: 610000, o: [4149, 1735, 1439, 2511], m: [["1.6", 105, "Benzin", "Düz", 10.9, 192, "7,0 L"], ["1.9 TDI", 101, "Dizel", "Düz", 11.3, 188, "5,2 L", "", 1.12]], s: "golf", d: "Kapı kolu hâlâ sağlam, konsolu hâlâ gıcırdamaz." },
  { id: "fd6", b: "Honda", a: "Civic", n: "FD6", k: "Sedan", t: "eski", y: [2006, 2011], f: 890000, o: [4540, 1750, 1450, 2700], m: [["1.6 i-VTEC", 125, "Benzin ve LPG", "Düz", 10.2, 195, "6,7 L"], ["1.6 i-VTEC", 125, "Benzin", "Otomatik", 11.8, 190, "7,1 L", "", 1.08]], s: "sivik", d: "Çift katlı göstergesiyle uzay gemisi gibi; ilanı açılır açılmaz telefonu susmaz." },
  { id: "focus2", b: "Ford", a: "Focus", n: "2. nesil", k: "Hatchback", t: "eski", y: [2005, 2011], f: 690000, o: [4342, 1840, 1497, 2640], m: [["1.6", 100, "Benzin ve LPG", "Düz", 11.9, 180, "6,7 L"], ["1.6 TDCi", 109, "Dizel", "Düz", 10.9, 188, "4,5 L", "", 1.1]], s: "fokus", d: "Virajı seven aile arabası." },
  { id: "astrah", b: "Opel", a: "Astra", n: "H", k: "Hatchback", t: "eski", y: [2004, 2010], f: 640000, o: [4249, 1753, 1460, 2614], m: [["1.6", 115, "Benzin ve LPG", "Düz", 11.7, 191, "6,6 L"], ["1.3 CDTI", 90, "Dizel", "Düz", 13.6, 172, "4,8 L", "", 1.06]], d: "Yedek parçası her sanayide, ustası her köşede." },
  { id: "corolla10", b: "Toyota", a: "Corolla", n: "E150", k: "Sedan", t: "eski", y: [2007, 2013], f: 870000, o: [4540, 1760, 1470, 2600], m: [["1.6", 132, "Benzin ve LPG", "Düz", 10, 195, "6,6 L"], ["1.4 D-4D", 90, "Dizel", "Düz", 12.8, 175, "4,9 L", "", 1.06]], d: "Arıza lambası dekor diye konmuş sanırsın." },
  { id: "linea", b: "Fiat", a: "Linea", k: "Sedan", t: "eski", y: [2007, 2016], f: 560000, o: [4560, 1730, 1494, 2603], m: [["1.3 Multijet", 95, "Dizel", "Düz", 13.8, 175, "4,9 L"], ["1.4", 77, "Benzin ve LPG", "Düz", 14.7, 165, "6,3 L", "", 0.92]], d: "Bursa doğumlu. Bir depoyla memlekete gider gelir." },
  { id: "megane2", b: "Renault", a: "Mégane Sedan", n: "2. nesil", k: "Sedan", t: "eski", y: [2003, 2009], f: 520000, o: [4498, 1777, 1460, 2686], m: [["1.5 dCi", 105, "Dizel", "Düz", 11.2, 187, "4,8 L"], ["1.6 16V", 112, "Benzin ve LPG", "Düz", 10.9, 195, "6,9 L", "", 0.94]], s: "megan sedan", d: "Anahtarı kart, bagajı kocaman." },
  { id: "accent", b: "Hyundai", a: "Accent Blue", k: "Sedan", t: "eski", y: [2011, 2018], f: 690000, o: [4370, 1700, 1450, 2570], m: [["1.6 CRDi", 136, "Dizel", "Düz", 10.2, 190, "4,5 L"], ["1.4", 100, "Benzin ve LPG", "Düz", 12.2, 183, "5,9 L", "", 0.93]], d: "Ticari taksilikten emeklisi çoktur, motoru yorulmak bilmez." },
  { id: "passatb7", b: "Volkswagen", a: "Passat", n: "B7", k: "Sedan", t: "eski", y: [2010, 2014], f: 1240000, o: [4769, 1820, 1470, 2712], m: [["1.6 TDI", 105, "Dizel", "Otomatik", 12.2, 195, "4,6 L"], ["1.4 TSI", 122, "Benzin", "Otomatik", 10.5, 200, "6,2 L", "", 0.98]], d: "Uzun yolun beyefendisi; arka koltuğu makam gibidir." },
  { id: "passatb8", b: "Volkswagen", a: "Passat", n: "B8", k: "Sedan", t: "eski", y: [2015, 2023], f: 2250000, o: [4775, 1832, 1483, 2786], m: [["1.5 TSI", 150, "Benzin", "Otomatik", 8.7, 220, "5,3 L"], ["1.6 TDI", 120, "Dizel", "Otomatik", 11, 206, "4,3 L", "", 1.02]], d: "Şirket arabalarının ağabeyi, ikinci elde altın gibi." },
  { id: "doblo", b: "Fiat", a: "Doblò", n: "2. nesil", k: "Hafif ticari", t: "eski", y: [2010, 2022], f: 830000, o: [4390, 1832, 1845, 2755], m: [["1.3 Multijet", 90, "Dizel", "Düz", 15.4, 158, "5,1 L"], ["1.6 Multijet", 105, "Dizel", "Düz", 13.4, 164, "5,2 L", "", 1.1]], s: "doblo", d: "Hafta içi dükkâna, hafta sonu pikniğe. Yedi kişi, bir mangal, iki karpuz." },
  { id: "duster2", b: "Dacia", a: "Duster", n: "2. nesil", k: "SUV", t: "eski", y: [2018, 2024], f: 1380000, o: [4341, 1804, 1682, 2674], m: [["1.5 dCi", 115, "Dizel", "Düz", 10.5, 183, "4,7 L"], ["1.3 TCe", 150, "Benzin", "Otomatik", 9.7, 200, "6,1 L", "", 1.05]], s: "dastır", d: "Yaylaya çıkar, kasise gülümser." },
  /* bugünün yaygın modelleri */
  { id: "ami", b: "Citroën", a: "Ami", k: "Elektrikli mini", t: "sehir", y: [2020, 0], f: 575000, o: [2410, 1390, 1525, 1728], m: [["6 kW", 8, "Elektrik", "Otomatik", null, 45, "7 kWh"]], d: "Türkiye'nin en ucuz sıfır arabası. İki kişi, bir çanta, saatte 45 kilometre." },
  { id: "egea", b: "Fiat", a: "Egea", k: "Sedan", t: "yeni", y: [2015, 0], f: 1390000, o: [4532, 1792, 1497, 2638], m: [["1.4 Fire", 95, "Benzin", "Düz", 12.1, 185, "6,3 L"], ["1.6 Multijet", 130, "Dizel", "Otomatik", 9.8, 207, "4,6 L", "", 1.26]], d: "Memleketin en çok satanı; her sokakta bir tane, her sanayide parçası var." },
  { id: "fiat500", b: "Fiat", a: "500", k: "Hatchback", t: "sehir", y: [2007, 2024], f: 980000, o: [3571, 1627, 1488, 2300], m: [["1.2", 69, "Benzin", "Otomatik", 12.9, 160, "5,0 L"], ["1.0 Hybrid", 70, "Hibrit", "Düz", 13.8, 167, "4,0 L", "", 1.15]], s: "yüz", d: "Her park yerine sığar, her fotoğrafta güzel çıkar." },
  { id: "i20", b: "Hyundai", a: "i20", k: "Hatchback", t: "yeni", y: [2020, 0], f: 1582000, o: [4040, 1775, 1450, 2580], m: [["1.2 MPI", 84, "Benzin", "Düz", 13.1, 171, "5,2 L"], ["1.0 T-GDI", 100, "Benzin", "Otomatik", 11.4, 188, "5,3 L", "", 1.14]], s: "yirmi", d: "İzmit'te üretilir. Küçük dursa da bagajı bavul yutar." },
  { id: "corsa", b: "Opel", a: "Corsa", k: "Hatchback", t: "yeni", y: [2019, 0], f: 1690000, o: [4060, 1765, 1433, 2538], m: [["1.2 Turbo", 100, "Benzin", "Otomatik", 10.2, 192, "5,4 L"], ["1.2", 75, "Benzin", "Düz", 13.2, 174, "5,3 L", "", 0.9]], d: "Şehrin dar sokakları için çizilmiş gibi." },
  { id: "p208", b: "Peugeot", a: "208", k: "Hatchback", t: "yeni", y: [2019, 0], f: 1780000, o: [4055, 1745, 1430, 2540], m: [["1.2 PureTech", 100, "Benzin", "Otomatik", 10.8, 188, "5,3 L"]], s: "sekiz", d: "Üç pençeli farı aynada görünce yol verirsin." },
  { id: "clio", b: "Renault", a: "Clio", k: "Hatchback", t: "yeni", y: [2019, 0], f: 1830000, o: [4053, 1798, 1440, 2583], m: [["1.0 TCe", 90, "Benzin", "Otomatik", 12.2, 180, "5,3 L"], ["1.0 TCe", 90, "Benzin", "Düz", 12.2, 180, "5,1 L", "", 0.93]], d: "İlk arabaların vazgeçilmezi." },
  { id: "megane4", b: "Renault", a: "Megane Sedan", k: "Sedan", t: "yeni", y: [2016, 0], f: 1841000, o: [4632, 1814, 1443, 2711], m: [["1.3 TCe", 140, "Benzin", "Otomatik", 9.4, 205, "5,6 L"], ["1.5 Blue dCi", 115, "Dizel", "Otomatik", 11.1, 190, "4,3 L", "", 1.05]], s: "megan sedan", d: "Bursa'dan çıkar, düğün konvoyunun önünde gider." },
  { id: "corolla", b: "Toyota", a: "Corolla", k: "Sedan", t: "yeni", y: [2019, 0], f: 1890000, o: [4630, 1780, 1435, 2700], m: [["1.5", 125, "Benzin", "Otomatik", 12.1, 190, "5,7 L"], ["1.8 Hybrid", 140, "Hibrit", "Otomatik", 9.1, 180, "4,4 L", "", 1.22]], d: "Sakarya'da doğar, elli yıl yaşar." },
  { id: "civic", b: "Honda", a: "Civic", k: "Sedan", t: "yeni", y: [2021, 0], f: 2290000, o: [4674, 1802, 1415, 2735], m: [["1.5 VTEC Turbo", 129, "Benzin ve LPG", "Otomatik", 10.9, 200, "6,2 L"], ["2.0 e:HEV", 184, "Hibrit", "Otomatik", 7.8, 180, "4,7 L", "", 1.2]], s: "sivik", d: "Genci de alır, emeklisi de; ikisi de haklıdır." },
  { id: "polo", b: "Volkswagen", a: "Polo", k: "Hatchback", t: "yeni", y: [2017, 0], f: 2292000, o: [4074, 1751, 1451, 2552], m: [["1.0 TSI", 95, "Benzin", "Otomatik", 10.8, 187, "5,3 L"]], d: "Küçük Golf derler, kızmaz." },
  { id: "golf8", b: "Volkswagen", a: "Golf", k: "Hatchback", t: "yeni", y: [2019, 0], f: 2950000, o: [4284, 1789, 1491, 2620], m: [["1.5 eTSI", 150, "Hibrit", "Otomatik", 8.7, 224, "5,2 L"], ["2.0 TSI", 265, "Benzin", "Otomatik", 5.9, 250, "7,1 L", "Golf GTI", 2.01]], s: "golf", d: "Hatchback denince akla gelen ilk şekil." },
  { id: "octavia", b: "Škoda", a: "Octavia", k: "Sedan", t: "yeni", y: [2020, 0], f: 2640000, o: [4689, 1829, 1470, 2686], m: [["1.5 TSI", 150, "Hibrit", "Otomatik", 8.5, 229, "5,0 L"]], d: "600 litre bagaj. Kapağında buz kazıyıcısı bile var." },
  { id: "mini", b: "MINI", a: "Cooper", k: "Hatchback", t: "sehir", y: [2014, 0], f: 2890000, o: [3821, 1727, 1414, 2495], m: [["1.5", 136, "Benzin", "Otomatik", 7.8, 210, "5,6 L"], ["2.0", 192, "Benzin", "Otomatik", 6.7, 235, "6,1 L", "Cooper S", 1.2]], s: "kupır", d: "Go-kart gibi döner, vitrin gibi durur." },
  /* elektrikliler */
  { id: "t10x", b: "Togg", a: "T10X", k: "SUV", t: "elektrik", y: [2023, 0], f: 1886000, o: [4599, 1886, 1676, 2890], m: [["160 kW", 218, "Elektrik", "Otomatik", 7.8, 185, "16,9 kWh"], ["320 kW 4x4", 435, "Elektrik", "Otomatik", 4.8, 185, "19,1 kWh", "", 1.6]], s: "iks", d: "Gemlik'ten çıkan ilk yerli elektrikli. Kırmızı ışıkta yan araçtan mutlaka soru gelir." },
  { id: "t10f", b: "Togg", a: "T10F", k: "Fastback", t: "elektrik", y: [2025, 0], f: 1980000, o: [4830, 1885, 1560, 2890], m: [["160 kW", 218, "Elektrik", "Otomatik", 7.2, 185, "15,3 kWh"], ["160 kW Uzun Menzil", 218, "Elektrik", "Otomatik", 7.5, 185, "16,0 kWh", "", 1.24]], s: "efe", d: "T10X'in alçak ve uzun kardeşi." },
  { id: "modely", b: "Tesla", a: "Model Y", k: "SUV", t: "elektrik", y: [2020, 0], f: 2475000, o: [4790, 1920, 1624, 2890], m: [["220 kW", 299, "Elektrik", "Otomatik", 5.9, 201, "13,9 kWh"], ["Uzun Menzil 4x4", 378, "Elektrik", "Otomatik", 4.8, 201, "14,8 kWh", "", 1.4]], s: "vay", d: "Ön panelde tek ekran, bagajda iki bagaj." },
  { id: "seal", b: "BYD", a: "Seal", k: "Sedan", t: "elektrik", y: [2023, 0], f: 2690000, o: [4800, 1875, 1460, 2920], m: [["230 kW", 313, "Elektrik", "Otomatik", 5.9, 180, "16,6 kWh"], ["390 kW 4x4", 530, "Elektrik", "Otomatik", 3.8, 180, "18,2 kWh", "", 1.5]], s: "sil", d: "Adı fok demek; kaput çizgisi de onu andırır." },
  { id: "taycan", b: "Porsche", a: "Taycan", k: "Spor sedan", t: "elektrik", y: [2019, 0], f: 14900000, o: [4963, 1966, 1379, 2900], m: [["4S", 544, "Elektrik", "Otomatik", 3.7, 250, "19,6 kWh", "Taycan 4S"]], s: "esi", d: "Sessizce fırlar; arkanda bıraktıkların ne olduğunu anlamaz." },
  /* SUV */
  { id: "qashqai", b: "Nissan", a: "Qashqai", k: "SUV", t: "suv", y: [2021, 0], f: 2269000, o: [4425, 1835, 1625, 2665], m: [["1.3 DIG-T", 158, "Hibrit", "Otomatik", 9.2, 199, "6,3 L"], ["1.5 e-POWER", 190, "Hibrit", "Otomatik", 7.9, 170, "5,1 L", "", 1.26]], s: "kaşkay", d: "Adını Kaşkay Türklerinden alır." },
  { id: "tucson", b: "Hyundai", a: "Tucson", k: "SUV", t: "suv", y: [2020, 0], f: 2553000, o: [4510, 1865, 1650, 2680], m: [["1.6 T-GDI", 160, "Benzin", "Otomatik", 9.6, 201, "6,9 L"], ["1.6 T-GDI Hybrid", 215, "Hibrit", "Otomatik", 8, 193, "5,6 L", "", 1.24]], s: "tuson", d: "Farı kapalıyken ızgara sanırsın, açınca kanat olur." },
  { id: "p3008", b: "Peugeot", a: "3008", k: "SUV", t: "suv", y: [2024, 0], f: 2670000, o: [4542, 1895, 1641, 2739], m: [["1.2 Hybrid", 145, "Hibrit", "Otomatik", 10.2, 201, "5,5 L"]], s: "sekiz", d: "Arkası coupe, içi salon." },
  { id: "tiguan", b: "Volkswagen", a: "Tiguan", k: "SUV", t: "suv", y: [2024, 0], f: 3690000, o: [4539, 1842, 1639, 2676], m: [["1.5 eTSI", 150, "Hibrit", "Otomatik", 9.1, 210, "6,2 L"], ["2.0 TDI 4MOTION", 193, "Dizel", "Otomatik", 7.7, 220, "6,1 L", "", 1.9]], s: "tiguan", d: "Okul önünde bir, kayak merkezinde bir tane mutlaka vardır." },
  /* lüks */
  { id: "a3", b: "Audi", a: "A3 Sedan", k: "Sedan", t: "luks", y: [2020, 0], f: 3720000, o: [4495, 1816, 1425, 2636], m: [["35 TFSI", 150, "Hibrit", "Otomatik", 8.4, 232, "5,2 L"]], d: "Dört halkanın en küçük takım elbisesi." },
  { id: "bmw3", b: "BMW", a: "3 Serisi", n: "G20", k: "Sedan", t: "luks", y: [2019, 0], f: 5886300, o: [4713, 1827, 1440, 2851], m: [["1.6", 170, "Benzin", "Otomatik", 8.1, 230, "6,3 L", "320i"], ["3.0", 374, "Benzin", "Otomatik", 4.4, 250, "7,7 L", "M340i", 1.95]], s: "i", d: "Plazaların, viraj sevenlerin, bir de lastikçilerin gözdesi." },
  { id: "mercc", b: "Mercedes-Benz", a: "C Serisi", n: "W206", k: "Sedan", t: "luks", y: [2021, 0], f: 6358000, o: [4751, 1820, 1437, 2865], m: [["1.5 4MATIC", 204, "Hibrit", "Otomatik", 7.1, 241, "6,6 L", "C 200"]], s: "yüz", d: "Gece içindeki ışıkları görmek için bile binilir." },
  { id: "x5", b: "BMW", a: "X5", k: "SUV", t: "luks", y: [2018, 0], f: 19255800, o: [4935, 2004, 1765, 2975], m: [["xDrive30d", 298, "Dizel", "Otomatik", 6.1, 233, "7,0 L"], ["xDrive50e", 489, "Hibrit", "Otomatik", 4.8, 250, "1,0 L", "", 1.06]], s: "beş", d: "Valeler anahtarını iki eliyle alır." },
  { id: "xc90", b: "Volvo", a: "XC90", k: "SUV", t: "luks", y: [2015, 0], f: 14800000, o: [4953, 1923, 1776, 2984], m: [["T8 AWD", 455, "Hibrit", "Otomatik", 5.3, 180, "1,2 L"]], s: "doksan", d: "Yedi koltuk, yedi hava yastığı, sıfır telaş." },
  { id: "cayenne", b: "Porsche", a: "Cayenne", k: "SUV", t: "luks", y: [2017, 0], f: 19312700, o: [4930, 1983, 1698, 2895], m: [["3.0 V6", 353, "Benzin", "Otomatik", 6, 248, "10,8 L"]], s: "kayen", d: "Çocukları okula bırakır, dönüşte pist süresi tutar." },
  { id: "range", b: "Land Rover", a: "Range Rover", k: "SUV", t: "luks", y: [2022, 0], f: 28900000, o: [5052, 2003, 1870, 2997], m: [["3.0 D350", 350, "Dizel", "Otomatik", 6.1, 234, "7,7 L"]], s: "rovır", d: "Saraydan çiftliğe aynı ayakkabıyla gidenlerin arabası." },
  { id: "gclass", b: "Mercedes-Benz", a: "G Serisi", k: "SUV", t: "luks", y: [2018, 0], f: 38500000, o: [4873, 1984, 1969, 2890], m: [["4.0 V8", 585, "Benzin", "Otomatik", 4.4, 220, "14,7 L", "AMG G 63"]], s: "üç", d: "Köşeli, gürültülü, umurunda değil." },
  { id: "ghost", b: "Rolls-Royce", a: "Ghost", k: "Sedan", t: "luks", y: [2020, 0], f: 78000000, o: [5546, 1978, 1571, 3295], m: [["6.75 V12", 571, "Benzin", "Otomatik", 4.8, 250, "15,2 L"]], s: "gost", d: "İçinde duyulan en yüksek ses, saatin tıkırtısı." },
  /* spor */
  { id: "mustang", b: "Ford", a: "Mustang GT", k: "Coupe", t: "spor", y: [2015, 0], f: 13900000, o: [4810, 1915, 1397, 2720], m: [["5.0 V8", 446, "Benzin", "Otomatik", 4.9, 250, "11,9 L"]], s: "te", d: "Çalıştırınca mahalle balkona çıkar." },
  { id: "supra", b: "Toyota", a: "GR Supra", k: "Coupe", t: "spor", y: [2019, 2026], f: 11800000, o: [4379, 1854, 1292, 2470], m: [["3.0", 340, "Benzin", "Otomatik", 4.3, 250, "7,5 L"]], d: "Filmlerden tanıdığın adın yeni yüzü." },
  { id: "gtr", b: "Nissan", a: "GT-R", n: "R35", k: "Coupe", t: "spor", y: [2007, 2025], f: 16500000, o: [4710, 1895, 1370, 2780], m: [["3.8 V6", 570, "Benzin", "Otomatik", 2.8, 315, "14,0 L"]], s: "tier", d: "Lakabı Godzilla. Kendisi de aynı fikirde." },
  { id: "m4", b: "BMW", a: "M4", k: "Coupe", t: "spor", y: [2021, 0], f: 20900000, o: [4794, 1887, 1393, 2857], m: [["3.0", 510, "Benzin", "Otomatik", 3.9, 290, "10,0 L", "M4 Competition"]], s: "competişın", d: "Burnu tartışılır, arkadan görünüşü tartışılmaz." },
  { id: "r8", b: "Audi", a: "R8", k: "Coupe", t: "spor", y: [2015, 2024], f: 23500000, o: [4429, 1940, 1240, 2650], m: [["5.2 V10", 620, "Benzin", "Otomatik", 3.1, 331, "13,1 L"]], s: "sekiz", d: "On silindir koltuğun hemen arkasında çalışır." },
  { id: "p911", b: "Porsche", a: "911", k: "Coupe", t: "spor", y: [2019, 0], f: 32909700, o: [4519, 1852, 1298, 2450], m: [["3.0", 480, "Benzin", "Otomatik", 3.5, 308, "10,3 L", "911 Carrera S"]], s: "es", d: "Altmış yıldır aynı siluet; kimse de değişsin istemiyor." },
  { id: "huracan", b: "Lamborghini", a: "Huracán", k: "Coupe", t: "spor", y: [2014, 2024], f: 41000000, o: [4520, 1933, 1165, 2620], m: [["5.2 V10", 640, "Benzin", "Otomatik", 2.9, 325, "13,7 L"]], s: "urakan", d: "Kasislerle arası hiç iyi olmadı." },
  { id: "f296", b: "Ferrari", a: "296 GTB", k: "Coupe", t: "spor", y: [2022, 0], f: 64000000, o: [4565, 1958, 1187, 2600], m: [["3.0 V6", 830, "Hibrit", "Otomatik", 2.9, 330, "6,4 L"]], s: "be", d: "Maranello'dan kapına. Komşular seni artık başka selamlıyor." },
  { id: "chiron", b: "Bugatti", a: "Chiron", k: "Coupe", t: "spor", y: [2016, 2024], f: 335000000, o: [4544, 2038, 1212, 2711], m: [["8.0 W16", 1500, "Benzin", "Otomatik", 2.4, 420, "22,5 L"]], s: "şiron", d: "On altı silindir, dört turbo. Deposu dokuz dakikada biter." },
  /* yalnız olayla gelir */
  { id: "mt07", b: "Yamaha", a: "MT-07", k: "Motosiklet", t: "motor", y: [2014, 0], f: 450000, o: [2085, 745, 1090, 1400], m: [["689 cc", 73, "Benzin", "Düz", 3.9, 205, "4,2 L"]], s: "yedi", d: "İki silindir, bir de rüzgâr." },
];
const OTO_ID = Object.fromEntries(OTO_M.map((q) => [q.id, q]));
const OTO_SINIF = { klasik: "Klasik", eski: "İkinci el", sehir: "Şehir arabası", yeni: "Yeni nesil", elektrik: "Elektrikli", suv: "SUV", luks: "Lüks", spor: "Spor", motor: "Motosiklet" };
const OTO_KEYIF = { klasik: 3, eski: 3, sehir: 4, yeni: 5, elektrik: 7, suv: 6, luks: 9, spor: 12, motor: 8 };
/* eski sınıf adları: eski kayıtlardaki araçlar bu listelerden bir modele bağlanır */
const OTO_ESKI = { eski: ["golf4", "focus2", "corolla10", "linea", "megane2", "accent", "astrah", "fd6"], hatch: ["i20", "corsa", "clio", "p208"], yeni: ["egea", "megane4", "corolla", "civic"], elektrik: ["t10x"], suv: ["x5", "xc90", "cayenne"], spor: ["mustang", "supra", "gtr", "m4", "p911"], motor: ["mt07"] };
const OTO_ESKIAD = /^(\d+ yıllık sedan|İkinci el hatchback|Sıfır kilometre sedan|Yerli elektrikli SUV|Lüks SUV|İthal spor araba|Motosiklet)$/;

const otoMt = (q, i) => q.m[i] || q.m[0];
/* "BMW 320i", "Honda Civic" */
const otoAd = (q, i = 0) => `${q.b} ${otoMt(q, i)[7] || q.a}`;
const otoElk = (q, i = 0) => otoMt(q, i)[2] === "Elektrik";
/* satılan her modelin bugünkü üretim yılı aralığı; üretimi süren modeller oyun yılıyla ilerler */
const otoYilAra = (q) => [q.y[0], q.y[1] || Infinity];

/* S.varlik içindeki araç → model. Eski kayıttaki adsız araç ilk bakışta bir gerçek modele bağlanır. */
function otoTani(v) {
  if (v.mod && OTO_ID[v.mod]) return OTO_ID[v.mod];
  const L = OTO_ESKI[v.tur] || OTO_ESKI.yeni, r = tohum(`${v.ad}${v.yil}${v.vid || ""}${S.ad}oto`), rk = (x) => { const n = parseInt(String(x || "#888888").slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, c = rk(v.renk);
  const uz = (id) => Math.min(...otoSetler(id).map((s) => rk(s.r[1]).reduce((t, x, i) => t + Math.abs(x - c[i]), 0)));
  const id = v.renk ? [...L].sort((a, b) => uz(a) - uz(b))[0] : r.sec(L), q = OTO_ID[id];
  if (!v.plaka && typeof yrPlaka === "function") v.plaka = yrPlaka(v);
  v.mod = id; v.mt = 0; v.set = v.renk ? otoSetler(id).map((s, i) => [rk(s.r[1]).reduce((t, x, j) => t + Math.abs(x - c[j]), 0), i]).sort((a, b) => a[0] - b[0])[0][1] : 0; v.renk = otoSetler(id)[v.set].r[1];
  if (OTO_ESKIAD.test(v.ad)) v.ad = otoAd(q);
  if (v.my == null) v.my = q.y[1] ? Math.min(q.y[1], Math.max(q.y[0], v.yil - 15)) : v.tur === "hatch" ? Math.max(q.y[0], v.yil - 6) : v.yil;
  return q;
}
/* "Peugeot 208'i", "BMW 320i'yi": ek, adın okunuşuna göre gelir */
function otoEk(v, t) { const q = otoTani(v), s = q.s || q.a, e = ek(s, t); return v.ad + e.slice(s.length); }

/* ================= fotoğraflar ================= */
/* OTO_FOTO (otofoto.js): { model: [{ r: [renk adı, renk], k: { on, arka, ic … : [kimin, lisans, başlık] } }] }
   oto/kucuk.js bütün küçük resimleri, oto/<model>.js o modelin büyük resimlerini taşır; ikisi de gerekince iner. */
const OTO_URL = {}, OTO_YUK = {}, OTO_BLOB = new Map();
const otoSetler = (id) => (typeof OTO_FOTO !== "undefined" && OTO_FOTO[id]) || [{ r: otoVarsay(id), k: {} }];
const otoVarsay = (id) => { const r = tohum(id + "renk"); return r.sec(typeof ARABA_RENK !== "undefined" ? ARABA_RENK : [["Gri", "#7f8994"]]); };
const otoKareler = (id, set = 0) => Object.keys((otoSetler(id)[set] || otoSetler(id)[0]).k);
function otoPaket(ad, R) { for (const [k, b] of Object.entries(R)) { const s = atob(b), v = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) v[i] = s.charCodeAt(i); const B = new Blob([v], { type: "image/webp" }), u = URL.createObjectURL(B); OTO_BLOB.set(u, B); OTO_URL[ad === "kucuk" ? "k." + k : `${ad}.${k}`] = u; } }
function otoYukle(ad) {
  if (OTO_YUK[ad]) return OTO_YUK[ad];
  return (OTO_YUK[ad] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = `oto/${ad}.js`; s.async = true; s.onload = () => { s.remove(); otoDoldur(); ok(); }; s.onerror = () => { s.remove(); delete OTO_YUK[ad]; otoDoldur(ad); no(new Error(ad)); }; document.head.append(s); }));
}
function otoDoldur(yok) {
  for (const e of document.querySelectorAll("[data-oto]")) {
    const a = e.getAttribute("data-oto"), u = OTO_URL[a];
    if (u) { e.removeAttribute("data-oto"); e.setAttribute(e.tagName.toLowerCase() === "image" ? "href" : "src", u); e.classList.add("var"); }
    else if (yok && (yok === "kucuk" ? a.startsWith("k.") : a.startsWith(yok + "."))) e.classList.add("yok");
  }
}
/* kare: "k" küçük resim, yoksa on | arka | ic. Fotoğrafı olmayan model çizimle gösterilir. */
function otoAnahtar(id, set, kare) { const b = kare === "k"; return [b ? `k.${id}.${set}` : `${id}.${set}.${kare}`, b ? "kucuk" : id]; }
function otoImg(id, set, kare = "k", alt = "") {
  const s = otoSetler(id)[set] ? set : 0, q = OTO_ID[id], K = otoSetler(id)[s];
  if (!Object.keys(K.k).length) return `<span class="ot-y">${arabaFoto(q.t, K.r[1], 2)}</span>`;
  const [a, p] = otoAnahtar(id, s, kare), u = OTO_URL[a]; if (!u) otoYukle(p).catch(() => {});
  return `<img class="ot-f${u ? " var" : ""}" ${u ? `src="${u}"` : `data-oto="${a}"`} alt="${esc(alt || `${K.r[0]} ${otoAd(q)}`)}" decoding="async" draggable="false">`;
}
/* SVG içine gömülen fotoğraf (albüm, Karecik) */
function otoSvg(id, set, kare, x, y, w, h) {
  const s = otoSetler(id)[set] ? set : 0, K = otoSetler(id)[s]; if (!Object.keys(K.k).length) return "";
  const [a, p] = otoAnahtar(id, s, kare), u = OTO_URL[a]; if (!u) otoYukle(p).catch(() => {});
  return `<image ${u ? `href="${u}"` : `data-oto="${a}"`} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
}
/* resme çevrilecek SVG: fotoğraflar inene kadar bekler, sonra adresleri dosyanın içine gömer */
async function otoGom(uret) {
  let s = uret(); const P = new Set([...s.matchAll(/data-oto="([^"]+)"/g)].map((m) => (m[1].startsWith("k.") ? "kucuk" : m[1].split(".")[0]))); if (P.size) { await Promise.all([...P].map((p) => otoYukle(p).catch(() => {}))); s = uret(); }
  for (const u of new Set([...s.matchAll(/href="(blob:[^"]+)"/g)].map((m) => m[1]))) { const B = OTO_BLOB.get(u); if (!B) continue; const d = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(B); }); s = s.split(u).join(d); }
  return s;
}
/* Karecik'te görünen araba: "araba:model.takım" */
const otoKareAd = (r = Math.random) => { const L = ["egea", "clio", "corolla", "megane4", "civic", "golf8", "t10x", "tucson", "bmw3", "a3", "focus2", "p208"]; return "araba:" + L[Math.floor(r() * L.length)] + ".0"; };
const otoKunye = (id, set, kare) => { const K = otoSetler(id)[set] || otoSetler(id)[0], b = K.k[kare]; return b ? `Fotoğraf: ${b[0]}, ${b[1]}` : ""; };
