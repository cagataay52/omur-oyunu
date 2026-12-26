"use strict";
/* Gardırop ve kuaför: saç, sakal, boya, kıyafet, gözlük ve aksesuar. Seçimler portreye işlenir (portre.js).
   Durum: S.stil = { dolap: [{ t, r, y, m }], aks: [], uz, boyaY, duzenli, gunluk, asOnce }, görünüm S.gor içinde:
   tip, boya, ekim, bicim, gz, giy: { t, r } (üst ya da tek parça), alt: { t, r }, ayk: { t, r }, aks */

const stil = () => S.stil || (S.stil = { dolap: [], aks: [], uz: 0 });
/* [tip, ad, saç uzunluğu 0-3] */
const KESIM = {
  E: [[0, "Yandan ayrık", 0], [1, "Klasik", 0], [7, "Geriye taranmış", 1], [2, "Kıvırcık", 1], [3, "Üç numara", 0], [6, "Kazıtılmış", 0], [5, "Topuz", 2], [4, "Uzun", 3], [8, "Perçemli", 1], [9, "Omuz boyu", 2],
    [10, "Fade", 0], [12, "French crop", 0], [11, "Pompadour", 1], [13, "Dik, jöleli", 0], [16, "Ortadan ayrık", 1], [17, "Kıvırcık fade", 1], [15, "Mullet", 2], [18, "Samuray topuzu", 2], [14, "Mohikan", 1], [19, "Afro", 2], [20, "Rasta", 3], [21, "Sıra örgü", 2]],
  K: [[0, "Uzun düz", 3], [6, "Kâküllü uzun", 3], [2, "Küt", 1], [3, "Kıvırcık", 2], [1, "Topuz", 2], [4, "At kuyruğu", 3], [5, "İki örgü", 3], [7, "Kısacık", 0], [8, "İpek düz", 3], [9, "Asimetrik", 1], [10, "Yana perçem", 1],
    [11, "Su dalgası", 2], [12, "Maşalı bukle", 3], [15, "Perde kâkül", 3], [16, "Katlı kesim", 2], [14, "Kâküllü bob", 1], [17, "Pixie", 0], [13, "Bele kadar", 3], [18, "Sıkı at kuyruğu", 3], [19, "Yarım toplu", 3], [21, "Ense topuzu", 2], [23, "Taç örgü", 2], [24, "Arka örgü", 3], [20, "İki topuz", 2], [22, "İki kuyruk", 3], [25, "Afro", 2], [26, "Afrika örgüsü", 3], [27, "Sıra örgü", 2]],
};
const BOYALAR = [["#17120f", "Siyah"], ["#4a2c1c", "Kestane"], ["#7d4a26", "Karamel"], ["#a8452a", "Bakır"], ["#c79a55", "Bal köpüğü"], ["#e3cf9f", "Platin"], ["#7a2338", "Vişne"], ["#3c5fa8", "Mavi"], ["#c6527f", "Pembe"], ["#5e4397", "Mor"], ["#2f7d62", "Yeşil"]];
const SAKALLAR = [["yok", "Sinekkaydı"], ["kirli", "Kirli sakal"], ["tam", "Kısa sakal"], ["kutu", "Düzgün hatlı"], ["uzun", "Uzun sakal"], ["keci", "Keçi sakalı"], ["sivri", "Sivri sakal"], ["balbo", "Balbo"], ["capa", "Çapa"], ["cene", "Çene sakalı"], ["serit", "Şerit sakal"], ["dudak", "Dudak altı"], ["favori", "Uzun favori"], ["favbiyik", "Favori ve bıyık"], ["biyik", "Bıyık"], ["kalem", "Kalem bıyık"], ["badem", "Badem bıyık"], ["pos", "Pos bıyık"], ["pala", "Pala bıyık"], ["burma", "Burma bıyık"], ["nal", "At nalı bıyık"], ["dervis", "Derviş sakalı"], ["viking", "Örgülü sakal"]];
const ORTULER = [[null, "Kendi örtün"], ["#2f5f63", "Petrol"], ["#6e2c38", "Bordo"], ["#2d4466", "Lacivert"], ["#a37c35", "Hardal"], ["#4b3a66", "Mor"], ["#c7a6ae", "Gül kurusu"], ["#e2dccf", "Krem"], ["#20232b", "Siyah"]];
/* t: çizim adı, is/bulus/gece: o ortama uygunluk (-3..3) */
const GIYIM = [
  { t: "tisort", ad: "Düz tişört", n: 700, is: -1, bulus: 0, gece: 0, r: ["#f0eee9", "#26282e", "#3f6f8f", "#a33b45", "#6b7f4c"] },
  { t: "baskili", ad: "Baskılı tişört", n: 900, is: -2, bulus: 0, gece: 1, r: ["#3d4248", "#f0eee9", "#2f5a45", "#6a4a86"] },
  { t: "polo", ad: "Polo tişört", n: 1100, is: 1, bulus: 1, gece: 0, r: ["#2d4466", "#f0eee9", "#2f5a45", "#6e2c38", "#26282e"] },
  { t: "gomlek", ad: "Gömlek", n: 1800, is: 2, bulus: 2, gece: 1, r: ["#e9edf2", "#8fb0d0", "#2d4466", "#d9b8b0", "#33363d"] },
  { t: "kapson", ad: "Kapüşonlu", n: 1900, is: -2, bulus: -1, gece: 0, r: ["#6b7078", "#26282e", "#7a2f3a", "#2f5a7a", "#c98a2e"] },
  { t: "sweat", ad: "Sweatshirt", n: 1600, is: -1, bulus: 0, gece: 0, r: ["#8f939b", "#26282e", "#d8cdb8", "#2d4466", "#5c6248"] },
  { t: "triko", ad: "Balıkçı yaka", n: 2400, is: 1, bulus: 2, gece: 1, r: ["#26282e", "#d8cdb8", "#7a4a32", "#2f4f53", "#6e2c38"] },
  { t: "kazak", ad: "Desenli kazak", n: 2600, is: 0, bulus: 1, gece: -1, r: ["#7a2f3a", "#2d4466", "#2f5a45"] },
  { t: "kot", ad: "Kot ceket", n: 3400, is: -1, bulus: 1, gece: 2, r: ["#4a6d94", "#2b3c55", "#8ba3bd"] },
  { t: "puf", ad: "Şişme mont", n: 4800, is: -1, bulus: 0, gece: 1, r: ["#26282e", "#4a5a3c", "#2d4466", "#8f2f3f"] },
  { t: "spor", ad: "Eşofman takımı", n: 2800, is: -2, bulus: -2, gece: -2, r: ["#26282e", "#2d6a5a", "#28407a", "#8f2f3f"] },
  { t: "blazer", ad: "Blazer ceket", n: 6500, is: 3, bulus: 2, gece: 2, r: ["#34557a", "#33363d", "#8a7a5e", "#5b2f45"] },
  { t: "deri", ad: "Deri ceket", n: 9500, is: -1, bulus: 2, gece: 3, r: ["#26262b", "#5b3826", "#6e2430"] },
  { t: "takim", ad: "Takım elbise", n: 12000, is: 3, bulus: 1, gece: 1, r: ["#22283a", "#3b3f47", "#4a3a30", "#2b4a5c"] },
  { t: "elbise", ad: "Desenli elbise", n: 4200, cins: "K", is: 1, bulus: 3, gece: 2, r: ["#2f6f62", "#a33b45", "#d08a3a", "#33467a"] },
  { t: "abiye", ad: "Abiye", n: 14000, cins: "K", is: -2, bulus: 2, gece: 3, r: ["#7b1e3a", "#1d1f2b", "#1f5a52", "#54307a"] },
  { t: "tunik", yer: "tek", ad: "Düz elbise", n: 3200, cins: "K", is: 2, bulus: 2, gece: 1, r: ["#2f6f62", "#26282e", "#6e2c38", "#2d4466", "#b98a3c"] },
  { t: "yazlik", yer: "tek", ad: "Çiçekli yazlık elbise", n: 4600, cins: "K", is: 0, bulus: 3, gece: 1, r: ["#f0dcd6", "#b9d2ea", "#dfe3a8"] },
  { t: "kokteyl", yer: "tek", ad: "Kokteyl elbisesi", n: 7800, cins: "K", yas: 18, is: -1, bulus: 3, gece: 3, r: ["#1d1f2b", "#6e1f33", "#23504a", "#3a3f6b"] },
  { t: "salopet", yer: "tek", ad: "Kot salopet", n: 3900, is: -2, bulus: 1, gece: 0, r: ["#4a6d94", "#2b3c55", "#33363d"] },
  { t: "sabahlik", yer: "tek", ad: "Sabahlık", n: 1600, cins: "K", is: -3, bulus: -3, gece: -3, r: ["#d9b8b0", "#e9e4da", "#8fb0d0"] },
  /* kadın: üst */
  { t: "crop", ad: "Crop tişört", n: 850, cins: "K", yas: 18, is: -3, bulus: 1, gece: 1, r: ["#f0eee9", "#26282e", "#e6b8c2", "#a9b99a", "#ecd9a0"] },
  { t: "kolsuz", ad: "Halter yaka crop", n: 950, cins: "K", yas: 18, is: -3, bulus: 1, gece: 2, r: ["#7b2e3a", "#26282e", "#f0eee9", "#2f6f62", "#c98a2e"] },
  { t: "cropU", ad: "Uzun kollu crop", n: 1250, cins: "K", yas: 18, is: -2, bulus: 1, gece: 1, r: ["#d8cdb8", "#26282e", "#8a5a6a", "#5c7a8a"] },
  { t: "cropS", ad: "Crop sweatshirt", n: 1500, cins: "K", yas: 18, is: -3, bulus: 0, gece: 0, r: ["#c9b7d8", "#8f939b", "#f0eee9", "#9fb7a2"] },
  { t: "atlet", ad: "Fitilli atlet", n: 650, cins: "K", yas: 18, is: -2, bulus: 0, gece: 0, r: ["#f0eee9", "#26282e", "#2d3a55", "#7d8a5c", "#a33b45"] },
  { t: "askiliB", ad: "İp askılı bluz", n: 1350, cins: "K", yas: 18, is: -2, bulus: 2, gece: 3, r: ["#1d1f2b", "#e3cfc0", "#7b2e3a", "#2f6f62"] },
  { t: "omuz", ad: "Omzu açık fırfırlı bluz", n: 1750, cins: "K", yas: 18, is: -2, bulus: 3, gece: 2, r: ["#f0eee9", "#e58ab0", "#7fa3c9", "#a33b45"] },
  { t: "bluz", ad: "Balon kollu bluz", n: 1900, cins: "K", is: 2, bulus: 2, gece: 1, r: ["#f2efe6", "#e6c3c9", "#a9c2de", "#26282e", "#8a9a72"] },
  /* kadın: elbise ve tulum */
  { t: "askiliE", yer: "tek", ad: "Askılı mini elbise", n: 2900, cins: "K", yas: 18, is: -2, bulus: 3, gece: 2, r: ["#d9695f", "#33467a", "#e8d9b8", "#5f7f5a"] },
  { t: "omuzE", yer: "tek", ad: "Omzu açık elbise", n: 3600, cins: "K", yas: 18, is: -2, bulus: 3, gece: 2, r: ["#d9695f", "#f0eee9", "#2f6f8f", "#c98a2e"] },
  { t: "cicekE", yer: "tek", ad: "Fırfırlı yaz elbisesi", n: 4300, cins: "K", yas: 18, is: -2, bulus: 3, gece: 2, r: ["#d9695f", "#7fa3c9", "#e0b1c4"] },
  { t: "midiE", yer: "tek", ad: "Askılı midi elbise", n: 3900, cins: "K", yas: 18, is: 0, bulus: 3, gece: 2, r: ["#9fb7a2", "#26282e", "#c7a6ae", "#b5763f"] },
  { t: "trikoE", yer: "tek", ad: "Triko elbise", n: 3400, cins: "K", yas: 18, is: 1, bulus: 3, gece: 2, r: ["#8a7a6a", "#26282e", "#7b2e3a", "#5c6248"] },
  { t: "puantE", yer: "tek", ad: "Puantiyeli elbise", n: 3300, cins: "K", is: 1, bulus: 3, gece: 1, r: ["#2d3a55", "#a33b45", "#26282e", "#2f6f62"] },
  { t: "tulum", yer: "tek", ad: "Halter yaka tulum", n: 4200, cins: "K", yas: 18, is: 0, bulus: 2, gece: 3, r: ["#26282e", "#2d4466", "#7b2e3a", "#8a7a5e"] },
  /* kadın: alt */
  { t: "kotSort", yer: "alt", ad: "Yüksek bel kot şort", n: 1450, cins: "K", yas: 18, is: -3, bulus: 1, gece: 0, r: ["#7f9cbd", "#3b5a80", "#26282e", "#e9e6df"] },
  { t: "belSort", yer: "alt", ad: "Kumaş şort", n: 1650, cins: "K", yas: 18, is: -1, bulus: 1, gece: 1, r: ["#d8cdb8", "#26282e", "#8a5a3a", "#5c6248"] },
  { t: "kotEtek", yer: "alt", ad: "Düğmeli kot etek", n: 1750, cins: "K", yas: 18, is: -2, bulus: 2, gece: 1, r: ["#3b5a80", "#7f9cbd", "#26282e"] },
  { t: "pileli", yer: "alt", ad: "Pileli mini etek", n: 1850, cins: "K", yas: 18, is: -2, bulus: 2, gece: 2, r: ["#26282e", "#f0eee9", "#8f939b", "#7b2e3a"] },
  { t: "ekoseE", yer: "alt", ad: "Ekose mini etek", n: 1950, cins: "K", yas: 18, is: -2, bulus: 2, gece: 1, r: ["#7b2e3a", "#2d4466", "#5c6248", "#8a7a5e"] },
  { t: "midi", yer: "alt", ad: "Pileli midi etek", n: 2350, cins: "K", is: 2, bulus: 2, gece: 1, r: ["#8a5a6a", "#d8cdb8", "#2f4f53", "#26282e"] },
  { t: "satenE", yer: "alt", ad: "Saten midi etek", n: 2650, cins: "K", yas: 18, is: 1, bulus: 3, gece: 3, r: ["#2f6f62", "#b98a5a", "#26282e", "#d9c7b0"] },
  { t: "bolKot", yer: "alt", ad: "Bol paça kot", n: 2500, cins: "K", is: 0, bulus: 1, gece: 1, r: ["#7f9cbd", "#3b5a80", "#26282e", "#e9e6df"] },
  { t: "ispanyol", yer: "alt", ad: "İspanyol paça kot", n: 2450, cins: "K", is: 0, bulus: 2, gece: 2, r: ["#3b5a80", "#26282e", "#2b3c55"] },
  { t: "palazzo", yer: "alt", ad: "Palazzo pantolon", n: 2750, cins: "K", is: 2, bulus: 2, gece: 2, r: ["#d8cdb8", "#26282e", "#5c6248", "#8a5a3a"] },
  { t: "pantolonKot", yer: "alt", ad: "Kot pantolon", n: 2200, is: 0, bulus: 1, gece: 1, r: ["#3b5a80", "#2b3c55", "#7f9cbc", "#26282e"] },
  { t: "kumas", yer: "alt", ad: "Kumaş pantolon", n: 2900, is: 2, bulus: 1, gece: 1, r: ["#33363d", "#22283a", "#5c5346", "#8b8f97", "#3f4a3c"] },
  { t: "esofman", yer: "alt", ad: "Eşofman altı", n: 1300, is: -3, bulus: -2, gece: -2, r: ["#3a3e46", "#26282e", "#28407a", "#6b7078"] },
  { t: "etek", yer: "alt", ad: "Kalem etek", n: 2400, cins: "K", is: 2, bulus: 2, gece: 1, r: ["#33363d", "#6e2c38", "#2d4466", "#8a7a5e"] },
  { t: "tayt", yer: "alt", ad: "Tayt", n: 900, cins: "K", yas: 18, is: -2, bulus: 0, gece: 0, r: ["#26282e", "#3a3e46", "#2d3a55"] },
  { t: "sort", yer: "alt", ad: "Bermuda şort", n: 1200, is: -3, bulus: 0, gece: -1, r: ["#8a7a5e", "#2d4466", "#33363d", "#7d8a5c"] },
  { t: "sporA", yer: "ayak", ad: "Spor ayakkabı", n: 3600, is: 0, bulus: 0, gece: 0, r: ["#f0f0ee", "#2b2e35", "#7a2f3a", "#2f5a7a", "#c98a2e"] },
  { t: "klasik", yer: "ayak", ad: "Bağcıklı klasik", n: 5200, is: 2, bulus: 1, gece: 2, r: ["#1c1a1a", "#4a2c1e", "#7a4a32"] },
  { t: "loafer", yer: "ayak", ad: "Deri loafer", n: 4800, is: 2, bulus: 2, gece: 1, r: ["#3a2419", "#1c1a1a", "#6b3a2e", "#b08a5a"] },
  { t: "bot", yer: "ayak", ad: "Deri bot", n: 5600, is: 0, bulus: 1, gece: 2, r: ["#4a3224", "#1d1d20", "#7a5636"] },
  { t: "babet", yer: "ayak", ad: "Fiyonklu babet", n: 2600, cins: "K", yas: 14, is: 2, bulus: 2, gece: 0, r: ["#1c1a1a", "#e8dccb", "#7a2f3a", "#b08a5a"] },
  { t: "cizme", yer: "ayak", ad: "Topuklu bot", n: 5400, cins: "K", yas: 14, is: 1, bulus: 2, gece: 2, r: ["#1c1a1a", "#4a3224", "#7a4a32", "#7b2e3a", "#d9cdbb"] },
  { t: "sandalet", yer: "ayak", ad: "Bilekten bağlı sandalet", n: 1900, cins: "K", yas: 14, is: -2, bulus: 1, gece: 0, r: ["#8a5a3a", "#1c1a1a", "#d9c7a8", "#c9a04c"] },
  { t: "topuklu", yer: "ayak", ad: "Topuklu ayakkabı", n: 4400, cins: "K", yas: 18, is: 1, bulus: 3, gece: 3, r: ["#1c1a1a", "#c9a68a", "#7b1e3a", "#c9c4bd"] },
  /* erkek: üst */
  { t: "genisT", ad: "Oversize tişört", n: 950, cins: "E", yas: 14, is: -2, bulus: 1, gece: 1, r: ["#f0eee9", "#26282e", "#7a8b6a", "#b08a6a", "#5c7a8a"] },
  { t: "genisB", ad: "Baskılı oversize tişört", n: 1150, cins: "E", yas: 14, is: -3, bulus: 0, gece: 1, r: ["#26282e", "#f0eee9", "#3d4a5c", "#6e2c38"] },
  { t: "atletE", ad: "Atlet", n: 550, cins: "E", yas: 18, is: -3, bulus: -1, gece: -1, r: ["#f0eee9", "#26282e", "#8f939b", "#2d3a55"] },
  { t: "gomE", ad: "Rahat kesim gömlek", n: 1950, cins: "E", yas: 14, is: 1, bulus: 2, gece: 1, r: ["#e9edf2", "#8fb0d0", "#26282e", "#d8cdb8", "#7d8a5c"] },
  { t: "ekoseG", ad: "Oduncu gömleği", n: 1850, cins: "E", yas: 14, is: -1, bulus: 1, gece: 0, r: ["#7a2f3a", "#2d4466", "#2f5a45", "#8a5a3a"] },
  { t: "yazG", ad: "Keten gömlek", n: 2100, cins: "E", yas: 14, is: 0, bulus: 3, gece: 2, r: ["#f2efe6", "#a9c2de", "#d8c9a8", "#9fb7a2", "#c98a6a"] },
  { t: "tatilG", ad: "Çiçekli tatil gömleği", n: 1700, cins: "E", yas: 14, is: -3, bulus: 1, gece: 1, r: ["#2f6f8f", "#26282e", "#2f5a45", "#a33b45"] },
  { t: "hirkaD", ad: "Düğmeli hırka", n: 2700, cins: "E", yas: 14, is: 1, bulus: 2, gece: 0, r: ["#8a7a6a", "#2d3a55", "#5c6248", "#6e2c38", "#8f939b"] },
  { t: "bomber", ad: "Bomber ceket", n: 4300, cins: "E", yas: 14, is: -1, bulus: 2, gece: 3, r: ["#3f4a35", "#26282e", "#2d3a55", "#6e2430"] },
  { t: "yelekli", ad: "Yelek, gömlek ve kravat", n: 6200, cins: "E", yas: 14, is: 3, bulus: 2, gece: 1, r: ["#3a3d45", "#6a5a48", "#22283a", "#2f4f53"] },
  { t: "kaban", ad: "Yün kaban", n: 8800, cins: "E", yas: 14, is: 2, bulus: 3, gece: 2, r: ["#2a2c33", "#8a6d4c", "#2d3a55", "#5c5f66"] },
  { t: "kruvaze", ad: "Kruvaze takım elbise", n: 15500, cins: "E", yas: 14, is: 3, bulus: 2, gece: 3, r: ["#22283a", "#3b3f47", "#5a4534", "#1f3a34"] },
  { t: "smokin", ad: "Smokin", n: 18500, cins: "E", yas: 14, is: -1, bulus: 1, gece: 4, r: ["#15171d", "#1c2540", "#f0ede4", "#5a1a28"] },
  /* erkek: alt */
  { t: "bolKotE", yer: "alt", ad: "Bol kot", n: 2500, cins: "E", yas: 14, is: -1, bulus: 1, gece: 1, r: ["#7f9cbd", "#3b5a80", "#26282e", "#e9e6df"] },
  { t: "kargo", yer: "alt", ad: "Kargo pantolon", n: 2350, cins: "E", yas: 14, is: -2, bulus: 0, gece: 1, r: ["#5c6248", "#26282e", "#a5967c", "#4a4e57"] },
  { t: "ketenP", yer: "alt", ad: "Keten pantolon", n: 2600, cins: "E", yas: 14, is: 1, bulus: 2, gece: 1, r: ["#d8c9a8", "#f0ede4", "#7d8a5c", "#2d3a55"] },
  { t: "pileP", yer: "alt", ad: "Pileli kumaş pantolon", n: 3300, cins: "E", yas: 14, is: 2, bulus: 2, gece: 2, r: ["#33363d", "#6a5a48", "#22283a", "#8b8f97"] },
  { t: "kotSortE", yer: "alt", ad: "Kot şort", n: 1500, cins: "E", yas: 14, is: -3, bulus: 0, gece: 0, r: ["#7f9cbd", "#3b5a80", "#26282e"] },
  { t: "sortB", yer: "alt", ad: "Basketbol şortu", n: 1100, cins: "E", yas: 14, is: -3, bulus: -2, gece: -2, r: ["#26282e", "#2356a8", "#a3182a", "#f0eee9"] },
  /* erkek: ayakkabı */
  { t: "chelsea", yer: "ayak", ad: "Chelsea bot", n: 5900, cins: "E", yas: 14, is: 1, bulus: 2, gece: 3, r: ["#1c1a1a", "#5a3a22", "#8a6a4a"] },
  { t: "terlik", yer: "ayak", ad: "Terlik", n: 850, cins: "E", yas: 14, is: -3, bulus: -2, gece: -3, r: ["#1c1c1e", "#f0f0ee", "#2d3a55", "#5c6248"] },
];
/* hazır kombinler: mağazada bir dokunuşla kabine gelir. [ad, açıklama, parçalar] */
const KOMBIN = [
  ["Yaz günü", "Sahil, güneş, dondurma", [["crop", "#f0eee9"], ["kotSort", "#7f9cbd"], ["sandalet", "#8a5a3a"]]],
  ["Kampüs", "Dersten sonra çimlere", [["cropS", "#c9b7d8"], ["bolKot", "#7f9cbd"], ["sporA", "#f0f0ee"]]],
  ["Hafta sonu", "Kahve ve vitrin gezmesi", [["kolsuz", "#7b2e3a"], ["kotEtek", "#3b5a80"], ["sporA", "#f0f0ee"]]],
  ["Akşam yemeği", "İyi bir masa ayırtıldı", [["askiliB", "#1d1f2b"], ["satenE", "#2f6f62"], ["topuklu", "#1c1a1a"]]],
  ["Ofis", "Toplantıdan toplantıya", [["bluz", "#f2efe6"], ["palazzo", "#26282e"], ["topuklu", "#c9a68a"]]],
  ["Bahçe daveti", "Çiçekli, hafif, rahat", [["askiliE", "#d9695f"], ["sandalet", "#d9c7a8"]]],
  ["Müze gezisi", "Sade ve şık", [["gomlek", "#8fb0d0"], ["midi", "#8a5a6a"], ["babet", "#1c1a1a"]]],
  ["Konser", "En ön sıra", [["cropU", "#26282e"], ["ekoseE", "#7b2e3a"], ["cizme", "#1c1a1a"]]],
  ["Tatil akşamı", "Omuzlar güneş görsün", [["omuz", "#f0eee9"], ["belSort", "#8a5a3a"], ["sandalet", "#c9a04c"]]],
  ["Sonbahar", "Yapraklar düşerken", [["trikoE", "#8a7a6a"], ["cizme", "#4a3224"]]],
  ["Kokteyl", "Gece uzun sürecek", [["tulum", "#26282e"], ["topuklu", "#c9c4bd"]]],
  ["Pazar kahvaltısı", "Puantiye hiç eskimez", [["puantE", "#2d3a55"], ["babet", "#7a2f3a"]]],
];
/* erkek kombinleri */
const KOMBIN_E = [
  ["Yaz günü", "Gölge bul, limonata söyle", [["yazG", "#f2efe6"], ["sort", "#8a7a5e"], ["terlik", "#1c1c1e"]]],
  ["Kampüs", "İlk derse yetişmeden", [["kapson", "#6b7078"], ["bolKotE", "#7f9cbd"], ["sporA", "#f0f0ee"]]],
  ["Sokak", "Köşede arkadaşlar bekliyor", [["genisB", "#26282e"], ["kargo", "#5c6248"], ["sporA", "#f0f0ee"]]],
  ["Hafta sonu", "Kahve ve plakçı gezmesi", [["genisT", "#f0eee9"], ["bolKotE", "#3b5a80"], ["sporA", "#f0f0ee"]]],
  ["Ofis", "Toplantıdan toplantıya", [["gomlek", "#8fb0d0"], ["pileP", "#33363d"], ["loafer", "#3a2419"]]],
  ["Akşam yemeği", "İyi bir masa ayırtıldı", [["gomE", "#26282e"], ["pileP", "#6a5a48"], ["chelsea", "#5a3a22"]]],
  ["Gece dışarı", "Kapıda isim listesi var", [["deri", "#26262b"], ["pantolonKot", "#26282e"], ["chelsea", "#1c1a1a"]]],
  ["Sahil akşamı", "Rüzgâr serin, müzik hafif", [["tatilG", "#2f6f8f"], ["ketenP", "#f0ede4"], ["loafer", "#b08a5a"]]],
  ["Sonbahar", "Yapraklar düşerken", [["kaban", "#8a6d4c"], ["pantolonKot", "#2b3c55"], ["chelsea", "#5a3a22"]]],
  ["Dağ evi", "Soba yanıyor, kar yağıyor", [["ekoseG", "#7a2f3a"], ["kargo", "#26282e"], ["bot", "#4a3224"]]],
  ["Düğün", "Halaya ön sıradan gir", [["kruvaze", "#22283a"], ["kumas", "#22283a"], ["klasik", "#1c1a1a"]]],
  ["Davet", "Kırmızı halıya bir adım", [["smokin", "#15171d"], ["kumas", "#15171d"], ["klasik", "#1c1a1a"]]],
];
for (const g of GIYIM) if (!g.yer) g.yer = ["elbise", "abiye"].includes(g.t) ? "tek" : "ust";
/* mağaza: [ad, açıklama, fiyat çarpanı, dayanma yılı, şıklık eki] */
const MAGAZA = [["Salı Pazarı", "Ucuz, iki yılda eskir", 0.3, 2, -1], ["Dolap Dolusu", "Her yerde şubesi var", 1, 5, 0], ["Maison Lâl", "Özel dikim, yıllarca giyilir", 5, 10, 1], ["Çarşı", "Gerçek markalar", 1, 6, 0]];
const AKSESUAR = [["kolye", "Kolye", 5500], ["kupe", "Küpe", 1800], ["atki", "Atkı", 900], ["bere", "Bere", 500], ["kasket", "Kasket", 800], ["gz-kemik", "Kemik çerçeve gözlük", 3200], ["gz-yuvarlak", "Yuvarlak gözlük", 3800], ["gz-gunes", "Güneş gözlüğü", 4500]];

/* bu listedeki ilk ve son kadın kalıbı arası ile erkek kalıpları yeni sezondur, reyonda önde durur */
{ const i = GIYIM.findIndex((g) => g.t === "crop"), j = GIYIM.findIndex((g) => g.t === "palazzo"); GIYIM.forEach((g, k) => { if ((k >= i && k <= j) || g.cins === "E") g.ye = 1; }); }
const giyimBul = (t) => GIYIM.find((x) => x.t === t);
/* giysinin bedendeki yeri: üst ve tek parçalar S.gor.giy, altlar .alt, ayakkabılar .ayk içinde durur */
const giyYuva = (t) => ({ alt: "alt", ayak: "ayk" })[(giyimBul(t) || {}).yer] || "giy";
/* markalı parçalar ürün koduyla (u) tanınır (marka.js) */
const ayniP = (a, b) => !!a && !!b && a.t === b.t && a.r === b.r && (a.u || "") === (b.u || "");
const prc = (x) => (x && x.u && URUNLER[x.u]) || null;
const yalinP = (x) => ({ t: x.t, r: x.r, ...(x.u ? { u: x.u } : {}) });
const parcaAd = (x) => { const p = prc(x); return p ? `${x.c ? "Çakma " : ""}${MARKA[p.m].ad} ${p.ad}` : giyimBul(x.t).ad; };
const parcaAdK = (x) => (prc(x) ? parcaAd(x) : giyimBul(x.t).ad.toLocaleLowerCase("tr"));
const parcaYer = (x) => { const p = prc(x); return p ? MARKA[p.m].ad : MAGAZA[x.m][0]; };
const parcaEk = (x) => { const p = prc(x); return p ? (x.c ? -2 : MARKA[p.m].e || 0) : MAGAZA[x.m][4]; };
const parcaOmur = (x) => (x.c ? 2 : MAGAZA[x.m][3]);
const giyili = (x) => ayniP(S.gor[giyYuva(x.t)], x);
const yuvaDolap = (k) => { const g = S.gor[k]; return g ? stil().dolap.find((x) => ayniP(x, g)) : null; };
const giyimUygun = (g) => (!g.cins || g.cins === S.cins) && (!g.yas || S.yas >= g.yas);
const dolapUst = () => yuvaDolap("giy");
const eskidi = (x) => S.yas - x.y >= parcaOmur(x);
/* üstündeki kıyafetin bir ortama uygunluğu: is, bulus, gece */
function stilEt(k) {
  const x = S && S.gor && dolapUst(); if (!x) return 0;
  /* çok uygun ya da çok aykırı alt ve ayakkabı puanı bir oynatır */
  const ek_ = [giyimBul(x.t).yer === "tek" ? null : yuvaDolap("alt"), yuvaDolap("ayk")].reduce((a, y) => { if (!y) return a; const v = giyimBul(y.t)[k] + (prc(y) ? parcaEk(y) : 0) - (eskidi(y) ? 2 : 0); return a + (v >= 2 ? 1 : v <= -2 ? -1 : 0); }, 0);
  return kis(giyimBul(x.t)[k] + parcaEk(x) - (eskidi(x) ? 2 : 0) + ek_ + esyaEk(k), -3, 4);
}
const stilAd = (v) => (v >= 3 ? "çok uygun" : v >= 1 ? "uygun" : v >= 0 ? "idare eder" : "uygunsuz");
const stilPortre = (g, o = {}) => avatar(g, S.yas, S.cins, { mutluluk: 68, kirp: false, vb: "8 12 84 89", bg: "#3a3148", ...o });
const askida = (t, r, u) => (u && URUNLER[u] ? urunRes(u, r) : typeof b3Var === "function" && b3Var() ? b3Askida(t, r, S.cins) : giyimCiz(t, r) || avatar({ ten: 2, sac: 0, tip: 1, goz: 0, renk: 0, giy: { t, r } }, 26, ["elbise", "abiye"].includes(t) ? "K" : "E", { askida: 1 }));
/* 3B çalışmayan aygıtta yeni parçaların düz çizimi */
const GIYIM_DUZ = (() => {
  const D = {}, yol = (d) => (r, k) => `<path d="${d}" fill="${r}"/><path d="${d}" fill="none" stroke="${k}" stroke-width="1"/>`, etek = (uz, gen, ek = "") => (r, k, a) => `<path d="M29 9h22l${gen} ${uz}H${29 - gen}z" fill="${r}"/><path d="M29 9h22v4H29z" fill="${k}"/>${ek === "pile" ? [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${31 + i * 3.6} 13L${29 - gen + 3 + i * ((22 + gen * 2 - 6) / 5)} ${9 + uz}" stroke="${k}"/>`).join("") : ek === "dugme" ? [18, 24, 30].map((y) => `<circle cx="40" cy="${y}" r="1.200" fill="${a}"/>`).join("") : ek === "ekose" ? [18, 25, 32].map((y) => `<path d="M${29 - gen * ((y - 9) / uz)} ${y}h${22 + 2 * gen * ((y - 9) / uz)}" stroke="${a}"/>`).join("") + '<path d="M36 13v22M44 13v22" stroke="' + a + '"/>' : ""}`, bol = (g) => (r, k, a) => `<path d="M29 7h22l${g} 47H43l-3-34-3 34H${29 - g}z" fill="${r}"/><path d="M29 7h22v4H29z" fill="${k}"/><path d="M31 12q1 5 6 5M49 12q-1 5-6 5" stroke="${a}" fill="none"/>`, sort = (r, k, a) => `<path d="M28 12h24l4 24H42l-2-10-2 10H24z" fill="${r}"/><path d="M28 12h24v4H28z" fill="${k}"/><path d="M30 17q1 5 6 5M50 17q-1 5-6 5" stroke="${a}" fill="none"/>`;
  D.crop = yol("M31 10q9 7 18 0l12 7-5 9-5-3v15H29V23l-5 3-5-9z"); D.kolsuz = yol("M33 8q7 15 14 0l3 1q1 10 3 13v16H27V22q2-3 3-13z"); D.cropU = yol("M31 9q9 7 18 0l11 6 5 28-7 1-5-20v14H27V24l-5 20-7-1 5-28z"); D.cropS = D.cropU; D.atlet = yol("M33 6q7 16 14 0l3 1q1 10 3 13v32H27V20q2-3 3-13z");
  D.askiliB = (r, k) => `<path d="M33 5v12M47 5v12" stroke="${k}" stroke-width="1.500"/><path d="M28 18q6-5 12 1 6-6 12-1v32H28z" fill="${r}"/>`; D.omuz = (r, k) => `<path d="M29 20h22v28H29z" fill="${r}"/><path d="M20 14q20-7 40 0l3 12q-4-4-6 0-4-4-7 0-4-4-7 0-4-4-7 0-4-4-7 0-3-4-7 0-3-4-7 0-2-4-5 0z" fill="${r}" stroke="${k}"/>`; D.bluz = yol("M30 8h4v7h12V8h4l10 5q8 8 2 15l-8-2v26H26V26l-8 2q-6-7 2-15z");
  D.kotSort = sort; D.belSort = sort; D.kotEtek = etek(26, 6, "dugme"); D.pileli = etek(25, 10, "pile"); D.ekoseE = etek(25, 9, "ekose"); D.midi = etek(44, 9, "pile"); D.satenE = etek(43, 4); D.bolKot = bol(4); D.ispanyol = bol(5); D.palazzo = bol(7);
  const elb = (ust, uz, gen, ek = "") => (r, k, a) => `${ust === "aski" ? `<path d="M35 4v9M45 4v9" stroke="${k}" stroke-width="1.500"/><path d="M31 13q4-4 9 1 5-5 9-1l-1 12 ${gen} ${uz}H${32 - gen}l${gen}-${uz}z" fill="${r}"/>` : ust === "omuz" ? `<path d="M32 16h16v9l${gen} ${uz}H${32 - gen}l${gen}-${uz}z" fill="${r}"/><path d="M23 9q17-6 34 0l2 10q-6-4-9 0-5-4-10 0-5-4-10 0-4-4-9 0z" fill="${r}" stroke="${k}"/>` : `<path d="M33 5q7 9 14 0l9 5${ust === "uzun" ? " 4 24-5 1-5-15v5" : "-4 9-5-2v8"}l${gen} ${uz}H${33 - gen}l${gen}-${uz}${ust === "uzun" ? "v-5l-5 15-5-1 4-24" : "v-8l-5 2-4-9"}z" fill="${r}"/>`}<path d="M32 25h16" stroke="${k}"/>${ek === "nokta" ? [[36, 15], [44, 18], [35, 32], [45, 34], [40, 42], [31, 44], [49, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="#fff"/>`).join("") : ek === "cicek" ? [[36, 17], [45, 20], [35, 33], [46, 34], [40, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${a}"/>`).join("") : ""}`;
  D.askiliE = elb("aski", 20, 8, "cicek"); D.omuzE = elb("omuz", 26, 8); D.cicekE = elb("aski", 19, 10, "cicek"); D.midiE = elb("aski", 31, 8); D.trikoE = elb("uzun", 26, 2); D.puantE = elb("kisa", 28, 8, "nokta"); D.tulum = (r, k) => `<path d="M34 4q6 10 12 0l3 1q0 9 2 12v9l4 30H42l-2-22-2 22H25l4-30v-9q2-3 2-12z" fill="${r}"/><path d="M29 25h22" stroke="${k}" stroke-width="2"/>`;
  const cift = (f) => (r, k, a) => `<g>${f(r, k, a)}</g><g transform="translate(38 0)">${f(r, k, a)}</g>`; D.babet = cift((r, k, a) => `<path d="M4 33q7 9 15 5 10-1 17 9v3H4z" fill="${r}"/><path d="M4 49h32v2H4z" fill="${k}"/><path d="M20 37l5-2v5zM30 37l-5-2v5z" fill="${a}"/>`); D.topuklu = cift((r, k) => `<path d="M4 22q6 13 14 14 11 2 18 13v2h-9Q15 41 8 37l-1 14H4z" fill="${r}"/><path d="M4 51h3" stroke="${k}"/>`); D.cizme = cift((r, k) => `<path d="M5 12h13l2 20q12 6 16 15v2h-9Q17 44 13 40l-1 11H5z" fill="${r}"/><path d="M5 51h7M27 50h9" stroke="${k}" stroke-width="2"/>`); D.sandalet = cift((r, k) => `<path d="M4 47h32v4H4z" fill="${k}"/><path d="M5 47V26h10M24 47q0-9 8-8" stroke="${r}" stroke-width="3" fill="none"/>`);
  return D;
})();
/* erkek kalıpları düz çizimde en yakın parçayla gösterilir */
const GIYIM_AYNI = { genisT: "tisort", genisB: "baskili", atletE: "atlet", gomE: "gomlek", ekoseG: "gomlek", yazG: "polo", tatilG: "polo", hirkaD: "sweat", bomber: "sweat", yelekli: "takim", kaban: "blazer", kruvaze: "takim", smokin: "takim", bolKotE: "bolKot", kargo: "kumas", ketenP: "kumas", pileP: "kumas", kotSortE: "kotSort", sortB: "sort", chelsea: "bot", terlik: "sandalet" };
function giyimCiz(t, r) {
  t = GIYIM_AYNI[t] || t;
  const k = renkKat(r, "#0b0d14", 0.3), a = renkKat(r, "#ffffff", 0.3), sv = (h) => `<svg viewBox="0 0 80 60" class="av" aria-hidden="true">${h}</svg>`, bas = (uz, gen) => `<path d="M24 8h32l${gen} ${uz}H42l-2-${uz - 12}-2 ${uz - 12}H${24 - gen}z" fill="${r}"/><path d="M24 8h32v4H24z" fill="${k}"/><path d="M40 12v10" stroke="${k}"/>`;
  if (GIYIM_DUZ[t]) return sv(GIYIM_DUZ[t](r, k, a));
  if (["polo", "sweat", "puf"].includes(t)) return sv(`<path d="M29 7q11 7 22 0l16 9${t === "polo" ? " 3 13-9 3-3-5v26H22V27l-3 5-9-3 3-13z" : " 4 34-8 1-5-20v24H20V28l-5 20-8-1 4-34z"}" fill="${r}"/>${t === "polo" ? `<path d="M31 6l9 9 9-9" stroke="${a}" stroke-width="3" fill="none"/>` : t === "puf" ? [20, 29, 38, 46].map((y) => `<path d="M20 ${y}h40" stroke="${k}" stroke-width="1.500"/>`).join("") + `<path d="M40 11v42" stroke="${k}"/>` : `<path d="M31 8q9 6 18 0" stroke="${k}" stroke-width="2" fill="none"/>`}`);
  if (["pantolonKot", "kumas", "esofman", "tayt"].includes(t)) return sv(bas(46, t === "tayt" ? -2 : 3) + (t === "pantolonKot" ? `<path d="M27 13q1 6 7 6M53 13q-1 6-7 6" stroke="${a}" fill="none"/>` : t === "esofman" ? `<path d="M38 12v7M42 12v7" stroke="${a}"/>` : ""));
  if (t === "sort") return sv(bas(26, 4)); if (t === "etek") return sv(`<path d="M27 8h26l5 40H22z" fill="${r}"/><path d="M27 8h26v4H27z" fill="${k}"/><path d="M44 12l3 36" stroke="${k}"/>`);
  if (["sporA", "klasik", "loafer", "bot"].includes(t)) { const ay = (x) => `<g transform="translate(${x} 0)"><path d="M4 ${t === "bot" ? 14 : 27}h12l3 11q12 2 14 8v2H4z" fill="${r}"/><path d="M3 46h31v4H3z" fill="${t === "sporA" ? "#f4f4f2" : k}"/>${t === "loafer" ? `<path d="M17 36l7 3" stroke="${a}" stroke-width="2"/>` : `<path d="M16 32l6 2M18 36l6 2" stroke="${a}" stroke-width="1.500"/>`}</g>`; return sv(ay(3) + ay(41)); }
  if (t === "salopet") return sv(`<path d="M30 4l3 14M50 4l-3 14" stroke="${k}" stroke-width="3"/><path d="M31 16h18l3 14 2 26H42l-2-18-2 18H26l2-26z" fill="${r}"/><path d="M35 20h10v7H35z" fill="${k}"/>`);
  if (["tunik", "yazlik", "kokteyl", "sabahlik"].includes(t)) return sv(`<path d="M32 5q8 6 16 0l${t === "kokteyl" ? "2 6-3 12" : "10 7-4 8-6-3v9"} 9 26H22l9-26${t === "kokteyl" ? "-3-12" : "v-9l-6 3-4-8"}z" fill="${r}"/>${t === "yazlik" ? [[34, 20], [44, 28], [32, 38], [48, 42], [40, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#c4527a"/>`).join("") : ""}${t === "sabahlik" ? `<path d="M31 29h18" stroke="${k}" stroke-width="3"/>` : ""}`);
  return "";
}

/* iş üniforması yalnız "iş kıyafeti" seçiliyken görünür */
const _kiyafetStil = kiyafetTuru;
kiyafetTuru = function () { const t = _kiyafetStil(); return S && S.stil && S.stil.gunluk && S.gor.giy ? null : t; };

/* ================= Kuaför ================= */
let kfT = null, kfSalon = 0, kfSek = "kesim";
const kfTaslak = () => (kfT && kfT.sahip === S.id + "-" + S.yas ? kfT : (kfT = { sahip: S.id + "-" + S.yas, tip: S.gor.tip, boya: S.gor.boya || null, bicim: S.gor.sakal ? S.gor.bicim || "tam" : "yok", ekim: 0, ortu: !!S.gor.ortu, ortuR: S.gor.ortuR || null, acik: 0 }));
const kesimUz = (t) => (KESIM[S.cins].find((x) => x[0] === t) || [0, "", 0])[2];
const kfGor = (T) => { const g = { ...S.gor, ks: 1, tip: T.tip, boya: T.boya || undefined, sakal: T.bicim !== "yok", bicim: T.bicim, ortu: T.acik ? false : T.ortu, ortuR: T.ortuR || undefined }; if (T.ekim) g.ekim = 1; return g; };
function kfHesap(T) {
  const L = [], e = S.cins === "E", x = [1, 4][kfSalon], g = S.gor;
  if (T.tip !== g.tip) { L.push([`Kesim: ${KESIM[S.cins].find((k) => k[0] === T.tip)[1]}`, (e ? 600 : 1100) * x]); if (kesimUz(T.tip) > Math.max(kesimUz(g.tip), stil().uz) + 1) L.push(["Kaynak saç", 14000]); }
  if ((T.boya || null) !== (g.boya || null)) L.push([T.boya ? `Boya: ${BOYALAR.find((b) => b[0] === T.boya)[1]}` : "Kendi rengine dönüş", 2600 * x]);
  if (e && T.bicim !== (g.sakal ? g.bicim || "tam" : "yok")) L.push([`Sakal: ${SAKALLAR.find((s) => s[0] === T.bicim)[1]}`, 250 * x]);
  if (T.ekim) L.push(["Saç ekimi", 95000]);
  return { L: L.map(([a, n]) => [a, fx(n)]), n: L.reduce((t, k) => t + fx(k[1]), 0), degis: L.length > 0 };
}
function kfUygula() {
  const T = kfTaslak(), H = kfHesap(T), g = S.gor, D = stil(); if (!H.degis) return "Aynaya baktın ve hiçbir şeyi değiştirmemeye karar verdin.";
  if (S.para < H.n) return "Bunun için paran yetmiyor.";
  para(-H.n);
  const kesim = T.tip !== g.tip, boya = (T.boya || null) !== (g.boya || null), facia = !kfSalon && (kesim || boya) && sans(0.12), m = [];
  Object.assign(g, kfGor({ ...T, acik: 0 })); if (!T.boya) delete g.boya; if (!T.ortuR) delete g.ortuR;
  if (kesim) { D.uz = kesimUz(T.tip); m.push(`Yeni saç kesimin: ${KESIM[S.cins].find((k) => k[0] === T.tip)[1].toLocaleLowerCase("tr")}.`); }
  if (T.boya && boya) { D.boyaY = S.yas; m.push(`Saçını ${BOYALAR.find((b) => b[0] === T.boya)[1].toLocaleLowerCase("tr")} rengine boyattın.`); } else if (boya) m.push("Saçın kendi rengine döndü.");
  if (T.ekim) { S.bayrak.sacEkim = 1; m.push("Saç ekimi altı saat sürdü. İlk ay başında bandajla gezdin, sonra saçların çıkmaya başladı."); }
  if (!kesim && !boya && !T.ekim) m.push(T.bicim === "yok" ? "Sakalını tamamen kestirdin; yüzün üşüdü." : `Artık ${SAKALLAR.find((s) => s[0] === T.bicim)[1].toLocaleLowerCase("tr")} bırakıyorsun.`);
  kfT = null;
  if (facia) {
    g.tip = S.cins === "E" ? 6 : 7; D.uz = 0; if (boya && T.boya) g.boya = "#2f7d62";
    st("gorunus", -4); st("mutluluk", -5);
    return { b: "Saç faciası", m: `${sec(["Kalfa telefona dalınca makine saçının ortasından geçti.", "\"Bir santim al\" dedin, bir santim bıraktı."])} Düzeltmek için hepsini kısalttılar${boya && T.boya ? " ve boya yeşile döndü" : ""}. Paranı da almışlardı.`, t: "kotu" };
  }
  const ilk = !S.bu.kuafor; S.bu.kuafor = 1;
  if (ilk) { st("gorunus", kfSalon ? 3 : 2); st("mutluluk", kfSalon ? 4 : 3); }
  if (T.ekim) st("gorunus", 6);
  return { b: "Aynadaki sen", m: m.join(" "), t: "iyi" };
}
function kuaforSayfasi() {
  const T = kfTaslak(), H = kfHesap(T), e = S.cins === "E", kr = (o) => act(() => { Object.assign(T, o); ses("tik"); sayfaCiz(true); }), mini = (o) => avatar(kfGor({ ...T, ...o }), S.yas, S.cins, { mutluluk: 60, bg: "#4a4058" });
  const SEK = [["kesim", "Kesim"], ["boya", "Renk"], ...(e ? [["sakal", "Sakal"]] : [["ortu", "Başörtüsü"]])]; if (!SEK.some((s) => s[0] === kfSek)) kfSek = "kesim";
  const kart = (on, a, r, ad, alt) => `<button class="kf-k${on ? " on" : ""}" aria-pressed="${on}" data-a="${a}"><span>${r}</span><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</button>`;
  const kel = e && ((S.gor.tip === 0 && S.yas >= 48) || S.yas >= 72) && !S.gor.ekim;
  const ic = kfSek === "kesim" ? `<div class="kf-g">${KESIM[S.cins].map(([t, ad, u]) => kart(T.tip === t, kr({ tip: t, acik: 1 }), mini({ tip: t, acik: 1 }), ad, t === S.gor.tip ? "Şimdiki" : u > Math.max(kesimUz(S.gor.tip), stil().uz) + 1 ? "Kaynak ister" : "")).join("")}</div>${kel ? `<div class="dv-l kf-ek"><button class="satir yr-b" aria-pressed="${!!T.ekim}" data-a="${kr({ ekim: T.ekim ? 0 : 1 })}"><span class="st-m"><b>${T.ekim ? "Saç ekiminden vazgeç" : "Saç ekimi yaptır"}</b><small>Dökülen saçların yerine kalıcı saç</small></span><strong>${tl(fx(95000))}</strong></button></div>` : ""}`
    : kfSek === "boya" ? `<div class="kf-r">${[[null, "Kendi rengin"], ...BOYALAR].map(([r, ad]) => `<button class="${T.boya === r ? "on" : ""}" aria-pressed="${T.boya === r}" data-a="${kr({ boya: r, acik: 1 })}"><i style="background:${r || SACLAR[S.gor.sac]}"></i><span>${ad}</span></button>`).join("")}</div><p class="not">Boya iki yılda akar. ${S.yas >= 38 ? "Beyazlarını da kapatır." : ""}</p>${S.gor.boya ? `<div class="dv-l"><button class="satir yr-b" aria-pressed="${!!stil().duzenli}" data-a="${act(() => { stil().duzenli = stil().duzenli ? 0 : 1; kaydet(); sayfaCiz(true); })}"><span class="st-m"><b>Düzenli boyat: ${stil().duzenli ? "açık" : "kapalı"}</b><small>Yılda ${tl(fx(7800))}, rengin hiç akmaz</small></span></button></div>` : ""}`
    : kfSek === "sakal" ? `<div class="kf-g">${SAKALLAR.map(([b, ad]) => kart(T.bicim === b, kr({ bicim: b }), mini({ bicim: b }), ad)).join("")}</div>${S.yas < 20 ? '<p class="not">Sakalın henüz tam çıkmıyor; 20 yaşından sonra gürleşir.</p>' : ""}`
    : `<div class="kf-r">${[[false, null, "Açık"], ...ORTULER.map(([r, ad]) => [true, r, ad])].map(([o, r, ad]) => { const on = T.ortu === o && (!o || T.ortuR === r); return `<button class="${on ? "on" : ""}" aria-pressed="${on}" data-a="${kr({ ortu: o, ortuR: r, acik: 0 })}"><i style="background:${o ? r || KIYAFET_SADE[(S.gor.renk + 3) % KIYAFET_SADE.length] : "transparent"}"></i><span>${ad}</span></button>`; }).join("")}</div><p class="not">Bu senin tercihin. Ücretsizdir ve oyunda başka bir şeyi etkilemez.</p>`;
  const ortuDegis = T.ortu !== !!S.gor.ortu || (T.ortu && (T.ortuR || null) !== (S.gor.ortuR || null));
  const bit = act(() => { if (ortuDegis && !H.degis) { S.gor.ortu = T.ortu; if (T.ortuR) S.gor.ortuR = T.ortuR; else delete S.gor.ortuR; kfT = null; kayit(T.ortu ? "Aynanın karşısında örtünü bağladın." : "Saçlarını açık bırakmaya karar verdin."); kaydet(); ciz(); sayfaYenile(); return; } yap(kfUygula); });
  const h = `${b3SahneYa("kuafor", { gor: kfGor(T), yas: S.yas, cins: S.cins, kad: "yuz", dekor: "salon", et: "Aynadaki görüntün", yedek: `<div class="kf-ayna"><div>${stilPortre(kfGor(T))}</div></div>` })}
    <div class="kf-salon" role="group" aria-label="Kuaför seç">${[["Mahalle " + (e ? "berberi" : "kuaförü"), "Uygun fiyat, risk var"], ["Makas Sanat", "4 kat fiyat, hata yapmaz"]].map(([a, d], i) => `<button class="${kfSalon === i ? "on" : ""}" aria-pressed="${kfSalon === i}" data-a="${act(() => { kfSalon = i; sayfaCiz(true); })}"><b>${a}</b><small>${d}</small></button>`).join("")}</div>
    <div class="kf-sek" role="tablist">${SEK.map(([k, ad]) => `<button role="tab" aria-selected="${kfSek === k}" class="${kfSek === k ? "on" : ""}" data-a="${act(() => { kfSek = k; sayfaCiz(true); })}">${ad}</button>`).join("")}</div>${ic}
    <div class="kf-fis">${H.L.length ? H.L.map(([a, n]) => `<div><span>${a}</span><b>${tl(n)}</b></div>`).join("") : `<p>${ortuDegis ? "Örtü tercihin değişecek." : "Bir model seç, aynada kendini gör."}</p>`}<button class="kf-tamam" data-a="${bit}"${(!H.degis && !ortuDegis) || S.para < H.n ? ' aria-disabled="true"' : ""}>${S.para < H.n ? `Paran yetmiyor (${tl(H.n)})` : H.degis ? `Koltuğa otur · ${tl(H.n)}` : ortuDegis ? "Böyle olsun" : "Seçim yap"}</button></div>`;
  return { b: "Kuaför", cls: "yr yr-kuafor", tabela: [kfSalon ? "Makas Sanat" : e ? "Berber Salonu" : "Kuaför Salonu", "Koltuk boş, buyurun", "makas"], h };
}

/* ================= Gardırop ================= */
const b3SahneYa = (ad, o) => (typeof b3Sahne === "function" ? b3Sahne(ad, o) : o.yedek);
/* takım elbise ve eşofman takımı kendi pantolonuyla gelir */
function giy(x) { const k = giyYuva(x.t); S.gor[k] = yalinP(x); if (["takim", "spor"].includes(x.t)) delete S.gor.alt; stil().gunluk = 1; }
let gdSuz = "hep", gdSec = null;
const GD_SUZ = [["hep", "Hepsi"], ["ust", "Üst"], ["tek", "Elbise ve tulum"], ["alt", "Alt"], ["ayak", "Ayakkabı"]];
const gdPuan = (v) => `<div class="gd-puan">${[["is", "İş görüşmesi"], ["bulus", "Buluşma"], ["gece", "Gece"]].map(([k, ad]) => { const n = v(k); return `<div class="${n >= 1 ? "iy" : n < 0 ? "kt" : ""}"><small>${ad}</small><b>${stilAd(n)}</b></div>`; }).join("")}</div>`;
const gdSuzgec = (L, on, f) => `<div class="gd-sz" role="group" aria-label="Parça türü">${L.map(([k, ad]) => `<button class="${on === k ? "on" : ""}" aria-pressed="${on === k}" data-a="${act(() => { f(k); ses("tik"); sayfaCiz(true); })}">${ad}</button>`).join("")}</div>`;
function gardiropSayfasi() {
  const aksM = (stil().aksM || []).filter((x) => URUNLER[x.u]);
  const D = stil(), u = dolapUst(), is = _kiyafetStil(), yen = (f) => act(() => { f(); ses("tik"); kaydet(); ciz(); sayfaYenile(); });
  const isGor = is && !(D.gunluk && S.gor.giy), aksAd = (k) => AKSESUAR.find((a) => a[0] === k)[1], takili = (k, x) => (k.startsWith("gz-") ? S.gor.gz === k.slice(3) : (S.gor.aks || []).includes(k)) && aksEs((S.gor.aksU || {})[k], x);
  const tak = (k, x) => yen(() => { const v = takili(k, x), U = S.gor.aksU || (S.gor.aksU = {}); if (x && !v) U[k] = [x.u, x.r]; else delete U[k]; if (k.startsWith("gz-")) S.gor.gz = v ? "yok" : k.slice(3); else { let A = S.gor.aks || []; if (v) A = A.filter((x) => x !== k); else if (A.includes(k)) A = A.slice(); else { if (["bere", "kasket"].includes(k)) A = A.filter((x) => !["bere", "kasket"].includes(x)); A = A.concat(k); } S.gor.aks = A; } });
  const ad = isGor ? "İş kıyafetin" : u ? parcaAd(u) : "Her zamanki kıyafetin", var3 = typeof b3Var === "function" && b3Var(), suz = GD_SUZ.filter(([k]) => k === "hep" || D.dolap.some((x) => giyimBul(x.t).yer === k)); if (!suz.some(([k]) => k === gdSuz)) gdSuz = "hep"; const G = D.dolap.filter((x) => gdSuz === "hep" || giyimBul(x.t).yer === gdSuz); if (!D.dolap.includes(gdSec)) gdSec = null;
  const eski = `<div class="gd-boy"><div class="gd-p">${var3 ? "" : stilPortre(S.gor, { kiyafet: isGor ? is : null })}</div><div class="gd-y"><b>${ad}</b>${u && !isGor ? `<small>${parcaYer(u)}${eskidi(u) ? ", eskidi" : ""}</small>` : ""}${u ? [["is", "İş görüşmesi"], ["bulus", "Buluşma"], ["gece", "Gece"]].map(([k, a]) => { const v = stilEt(k); return `<span class="${v >= 1 ? "iy" : v < 0 ? "kt" : ""}">${a}<em>${stilAd(v)}</em></span>`; }).join("") : "<small>Dolabından bir şey giyince iş görüşmelerinde ve buluşmalarda etkisi olur.</small>"}</div></div>`;
  const h = `${b3SahneYa("dolap", { gor: S.gor, yas: S.yas, cins: S.cins, av: { kiyafet: isGor ? is : null, ...(typeof bedenPortre === "function" ? bedenPortre() : {}), mutluluk: 68 }, kad: "boy", dekor: "dolap", doner: 1, et: "Üzerindekiler", ust: `<div class="b3-et"><b>${prc(u) && !isGor ? prc(u).ad : ad}</b>${u && !isGor ? `<small>${parcaYer(u)}${eskidi(u) ? ", eskidi" : ""}</small>` : ""}</div>`, yedek: eski })}${var3 ? (u && !isGor ? gdPuan(stilEt) : '<p class="not">Dolabından bir şey giyince iş görüşmelerinde ve buluşmalarda etkisi olur.</p>') : ""}
    ${is && S.gor.giy ? `<div class="kf-salon" role="group" aria-label="Ana ekranda görünen">${[[0, "İş kıyafeti"], [1, "Kendi kıyafetin"]].map(([v, a]) => `<button class="${(D.gunluk ? 1 : 0) === v ? "on" : ""}" aria-pressed="${(D.gunluk ? 1 : 0) === v}" data-a="${yen(() => { D.gunluk = v; })}"><b>${a}</b></button>`).join("")}</div>` : ""}
    <h3>Dolabın</h3>${D.dolap.length ? `${suz.length > 2 ? gdSuzgec(suz, gdSuz, (k) => { gdSuz = k; }) : ""}<div class="gd-g">${G.map((x) => { const on = giyili(x); return `<button class="gd-a${on ? " on" : ""}" aria-pressed="${on}" data-a="${var3 ? yen(() => { gdSec = x; if (on) delete S.gor[giyYuva(x.t)]; else giy(x); }) : act(() => sayfaAc(() => parcaSayfasi(x)))}"><span${x.u ? ' class="crs-z"' : ""}>${askida(x.t, x.r, x.u)}</span><b>${prc(x) ? prc(x).ad : giyimBul(x.t).ad}</b><small>${on ? "Üzerinde" : eskidi(x) ? "Eskidi" : parcaYer(x)}</small></button>`; }).join("")}</div>${gdSec ? `<div class="gd-sc"><span><b>${parcaAd(gdSec)}</b><small>${eskidi(gdSec) ? "Eskidi, eskisi kadar iyi durmuyor" : `Yaklaşık ${parcaOmur(gdSec) - (S.yas - gdSec.y)} yıl daha giyilir`}</small></span><button data-a="${act(() => sayfaAc(((x) => () => parcaSayfasi(x))(gdSec)))}">Ayrıntı</button></div>` : ""}` : '<p class="gd-bos">Askılar boş. İlk parçanı mağazadan seç.</p>'}
    ${D.aks.length || aksM.length ? `<h3>Aksesuarların</h3>${D.aks.length ? `<div class="kf-r gd-aks">${D.aks.map((k) => `<button class="${takili(k) ? "on" : ""}" aria-pressed="${takili(k)}" data-a="${tak(k)}"><span>${aksAd(k)}</span></button>`).join("")}</div>` : ""}${aksM.length ? `<div class="gd-g crs-ak">${aksM.map((x) => { const p = URUNLER[x.u], on = takili(p.a, x); return `<button class="gd-a${on ? " on" : ""}" aria-pressed="${on}" data-a="${tak(p.a, x)}"><span class="crs-z">${urunRes(x.u, x.r)}</span><b>${p.ad}</b><small>${on ? "Takılı" : MARKA[p.m].ad}</small></button>`; }).join("")}</div>` : ""}` : ""}
    ${esyaBolumu()}
    <div class="yr-karar">${S.gor.giy || S.gor.alt || S.gor.ayk ? `<button class="satir yr-b yr-iki" data-a="${yen(() => { delete S.gor.giy; delete S.gor.alt; delete S.gor.ayk; })}"><span class="st-m"><b>Eski kıyafetine dön</b></span></button>` : ""}<button class="satir yr-b yr-ana" data-a="${act(() => sayfaAc(magazaSayfasi))}"><span class="st-m"><b>Mağazaya git</b><small>${S.para < fx(300) ? "Cebinde çok az para var" : "Gerçek markalar, ayakkabı ve aksesuar"}</small></span></button></div>`;
  return { b: "Gardırop", cls: "yr yr-gardirop", tabela: ["Gardırop", `${D.dolap.length} parça kıyafet`, "aski"], h };
}
function parcaSayfasi(x) {
  const D = stil(); if (!D.dolap.includes(x)) return gardiropSayfasi();
  const g = giyimBul(x.t), k = giyYuva(x.t), on = giyili(x), son = (f) => act(() => { f(); kaydet(); ciz(); sayfaGeri(); }), v = (q) => kis(g[q] + parcaEk(x) - (eskidi(x) ? 2 : 0), -3, 4), gr = { ...S.gor, [k]: yalinP(x) }, ad = parcaAd(x), sf = prc(x) ? ikinciEl(x) : 0; if (["takim", "spor"].includes(x.t)) delete gr.alt;
  return { b: ad, cls: "yr yr-gardirop", tabela: [prc(x) ? prc(x).ad : ad, parcaYer(x), "aski"], h: `${b3SahneYa("dolap", { gor: gr, yas: S.yas, cins: S.cins, kad: k === "ayk" ? "ayak" : "boy", ayak: 1, dekor: "dolap", et: ad, yedek: `<div class="gd-dene">${stilPortre(gr)}</div>` })}${gdPuan(v)}<p class="not">${S.dogum + x.y} yılında aldın. ${eskidi(x) ? "Artık eskidi, eskisi kadar iyi durmuyor." : `Yaklaşık ${parcaOmur(x) - (S.yas - x.y)} yıl daha giyilir.`}${x.c ? " Yakından bakan taklit olduğunu anlar." : ""}</p>
    <div class="yr-karar">${sf ? `<button class="satir yr-b yr-iki" data-a="${act(() => yap(() => { D.dolap = D.dolap.filter((q) => q !== x); if (on) delete S.gor[k]; para(sf); sayfaGeri(); return `${ad} için ilanı akşam koydun, sabaha satıldı. ${tl(sf)} hesabına geçti.`; }))}"><span class="st-m"><b>İkinci el sat</b><small>${tl(sf)} eder</small></span></button>` : ""}<button class="satir yr-b yr-iki" data-a="${act(() => yap(() => { D.dolap = D.dolap.filter((q) => q !== x); if (on) delete S.gor[k]; S.karma += 1; sayfaGeri(); return `${ad} parçasını yıkayıp giysi kumbarasına bıraktın.`; }))}"><span class="st-m"><b>Kumbaraya bırak</b><small>Bir başkası giysin</small></span></button><button class="satir yr-b yr-ana" data-a="${son(() => (on ? delete S.gor[k] : giy(x)))}"><span class="st-m"><b>${on ? "Çıkar" : "Giy"}</b></span></button></div>` };
}
/* ================= Mağaza ve deneme kabini =================
   mgD: kabinde üstünde duranlar. Satın alınana kadar S.gor'a dokunulmaz. */
let mgSec = 1, mgKat = null, mgD = null;
const MG_DOLAP = 40, MG_KAT = [["ust", "Üst"], ["tek", "Elbise ve tulum"], ["alt", "Alt"], ["ayak", "Ayakkabı"], ["aks", "Aksesuar"]];
const mgKatlar = () => (S.cins === "K" ? MG_KAT : MG_KAT.map(([k, a]) => [k, k === "tek" ? "Tulum" : a]));
const mgIndirim = (t) => tohum(`${t}${yrYil()}ind`)() < 0.2;
const mgFiyat = (g, m) => fx(g.n * MAGAZA[m][2] * (mgIndirim(g.t) ? 0.6 : 1));
const mgTas = () => { const k = `${S.id}-${S.yas}`; if (!mgD || mgD.sahip !== k) { const g = S.gor; mgD = { sahip: k, giy: g.giy || null, alt: g.alt || null, ayk: g.ayk || null, aks: (g.aks || []).slice(), aksU: { ...(g.aksU || {}) }, gz: g.gz, sec: null }; } return mgD; };
const mgVar = (x) => stil().dolap.some((y) => ayniP(y, x) && !y.c);
const mgGor = (D) => { const g = { ...S.gor, aks: D.aks, aksU: D.aksU, gz: D.gz }; for (const k of ["giy", "alt", "ayk"]) if (D[k]) g[k] = yalinP(D[k]); else delete g[k]; if (!D.gz) delete g.gz; return g; };
/* kabinde olup henüz alınmamış parçalar */
const mgSepet = (D) => [...["giy", "alt", "ayk"].filter((k) => D[k] && D[k].yeni && !mgVar(D[k])).map((k) => ({ k, x: D[k], ad: parcaAd(D[k]), f: D[k].u ? urunFiyat(prc(D[k])) : mgFiyat(giyimBul(D[k].t), D[k].m), at: () => { D[k] = S.gor[k] || null; if (k === "giy" && !D.alt) D.alt = S.gor.alt || null; } })), ...AKSESUAR.filter(([k]) => (D.aksU[k] ? !aksVar(D.aksU[k]) : !stil().aks.includes(k)) && (k.startsWith("gz-") ? D.gz === k.slice(3) : D.aks.includes(k))).map(([k, ad, n]) => ({ k: "aks", x: k, mu: D.aksU[k] || null, ad: D.aksU[k] ? parcaAd({ u: D.aksU[k][0] }) : ad, f: D.aksU[k] ? urunFiyat(URUNLER[D.aksU[k][0]]) : fx(n), at: () => { delete D.aksU[k]; if (k.startsWith("gz-")) D.gz = S.gor.gz; else D.aks = D.aks.filter((y) => y !== k); } }))];
const mgGiy = (D, t, r, u) => { D[giyYuva(t)] = { t, r, m: u ? 3 : mgSec, yeni: 1, ...(u ? { u } : {}) }; if (["takim", "spor"].includes(t)) D.alt = null; D.sec = { t, r, ...(u ? { u } : {}) }; };
const mgTak = (D, k) => { delete D.aksU[k]; if (k.startsWith("gz-")) D.gz = D.gz === k.slice(3) ? "yok" : k.slice(3); else if (D.aks.includes(k)) D.aks = D.aks.filter((y) => y !== k); else D.aks = D.aks.filter((y) => !(["bere", "kasket"].includes(k) && ["bere", "kasket"].includes(y))).concat(k); D.sec = { aks: k }; };
/* kadın reyonunda kadın kalıpları önde durur */
const mgListe = (kat) => { const L = GIYIM.filter((g) => g.yer === kat && giyimUygun(g)); return [...L.filter((g) => g.ye), ...L.filter((g) => g.cins && !g.ye), ...L.filter((g) => !g.cins)]; };
const mgKombin = () => (S.cins === "K" ? KOMBIN : KOMBIN_E).filter((k) => k[2].every(([t]) => giyimUygun(giyimBul(t))));
const mgKombinGiy = (T, P) => { for (const [t, r] of P) mgGiy(T, t, r); const [t, r] = P[0]; T.sec = { t, r }; };
const mgIlkRenk = (g) => g.r[tohum(g.t + yrYil() + mgSec).ara(0, g.r.length - 1)];
const aksCizim = (k) => `<svg viewBox="0 0 80 60" class="av" aria-hidden="true" fill="none" stroke-linecap="round">${{ kolye: '<path d="M18 8q2 34 22 36 20-2 22-36" stroke="#e5bd63" stroke-width="2.500"/><circle cx="40" cy="49" r="5" fill="#e5bd63"/><circle cx="38.500" cy="47.500" r="1.500" fill="#fff"/>', kupe: '<circle cx="26" cy="34" r="12" stroke="#e5bd63" stroke-width="3"/><circle cx="54" cy="34" r="12" stroke="#e5bd63" stroke-width="3"/><circle cx="26" cy="20" r="3" fill="#f5dc9c"/><circle cx="54" cy="20" r="3" fill="#f5dc9c"/>', atki: '<path d="M16 18q24-14 48 0-4 16-24 16T16 18z" fill="#b5474a"/><path d="M40 32l14-3 4 24H44z" fill="#9c383c"/><path d="M45 53v4M49 53v4M53 53v4M57 53v4" stroke="#b5474a" stroke-width="1.500"/>', bere: '<path d="M18 40q0-30 22-30t22 30z" fill="#46566e"/><rect x="15" y="37" width="50" height="11" rx="5" fill="#5b6d88"/><path d="M24 39v7M31 39v7M38 39v7M45 39v7M52 39v7M58 39v7" stroke="#46566e"/>', kasket: '<path d="M16 36q0-24 24-24 20 0 22 24z" fill="#3e5a4a"/><path d="M44 35q22-2 28 8-14-3-30-2z" fill="#2c4236"/><circle cx="40" cy="12" r="2" fill="#2c4236"/>', "gz-kemik": '<rect x="10" y="22" width="25" height="19" rx="6" stroke="#2a2422" stroke-width="4"/><rect x="45" y="22" width="25" height="19" rx="6" stroke="#2a2422" stroke-width="4"/><path d="M35 28h10" stroke="#2a2422" stroke-width="4"/>', "gz-yuvarlak": '<circle cx="24" cy="32" r="12" stroke="#d2ac5b" stroke-width="2.500"/><circle cx="56" cy="32" r="12" stroke="#d2ac5b" stroke-width="2.500"/><path d="M36 30q4-3 8 0" stroke="#d2ac5b" stroke-width="2.500"/>', "gz-gunes": '<path d="M9 23h27q1 20-13 20T9 23zM44 23h27q0 20-14 20T44 23z" fill="#15171c" stroke="#0a0b0e" stroke-width="2.500"/><path d="M36 25h8" stroke="#0a0b0e" stroke-width="3"/><path d="M14 27l8 10M49 27l8 10" stroke="#3b4150" stroke-width="2"/>' }[k] || ""}</svg>`;
function magazaSayfasi() {
  if (mgSec > 2) mgSec = 1; const D = stil(), kom = mgKombin(), KT = [...(kom.length > 3 ? [["kom", "Kombinler"]] : []), ...mgKatlar()], kat = KT.some(([k]) => k === mgKat) ? mgKat : KT[0][0], kabin = (f) => act(() => { mgD = null; f(mgTas()); sayfaAc(deneSayfasi); });
  const h = `${carsiSerit()}<div class="kf-sek" role="tablist">${MAGAZA.slice(0, 3).map(([ad], i) => `<button role="tab" aria-selected="${mgSec === i}" class="${mgSec === i ? "on" : ""}" data-a="${act(() => { mgSec = i; sayfaCiz(true); })}">${ad}</button>`).join("")}</div><p class="gd-ack">${MAGAZA[mgSec][1]}. Cebinde ${tl(S.para)} var.</p>${gdSuzgec(KT, kat, (k) => { mgKat = k; })}
    <div class="gd-g${kat === "kom" ? " gd-kom" : ""}">${kat === "kom" ? kom.map(([ad, ac, P]) => { const f = P.reduce((a, [t, r]) => a + (mgVar({ t, r }) ? 0 : mgFiyat(giyimBul(t), mgSec)), 0); return `<button class="gd-a" data-a="${kabin((T) => mgKombinGiy(T, P))}"><span class="gd-uc n${P.length}">${P.map(([t, r]) => `<i${t === "cizme" ? ' class="ct"' : ""}>${askida(t, r)}</i>`).join("")}</span><b>${ad}</b><em class="gd-ac">${ac}</em><small${S.para < f ? ' class="neden"' : ""}>${f ? tl(f) : "Hepsi dolabında"}</small></button>`; }).join("") : kat === "aks" ? AKSESUAR.map(([k, ad, n]) => { const f = fx(n), v = D.aks.includes(k); return `<button class="gd-a" data-a="${kabin((T) => { if (k.startsWith("gz-")) T.gz = null; else T.aks = T.aks.filter((y) => y !== k); mgTak(T, k); })}"><span>${aksCizim(k)}</span><b>${ad}</b><small${!v && S.para < f ? ' class="neden"' : ""}>${v ? "Dolabında var" : tl(f)}</small></button>`; }).join("") : mgListe(kat).map((g) => { const f = mgFiyat(g, mgSec), i = mgIndirim(g.t), rk = mgIlkRenk(g); return `<button class="gd-a" data-a="${kabin((T) => mgGiy(T, g.t, rk))}">${i ? "<em>İndirim</em>" : ""}<span>${askida(g.t, rk)}</span><b>${g.ad}</b><small${S.para < f ? ' class="neden"' : ""}>${tl(f)}</small></button>`; }).join("")}</div>
    <p class="not">Beğendiğine dokun, deneme kabininde üstünde gör. İstediğin kadar parçayı birlikte deneyebilirsin.</p>`;
  return { b: "Giyim mağazası", cls: "yr yr-gardirop", tabela: [MAGAZA[mgSec][0], "Yeni sezon askılarda", "aski"], h };
}
function mgAl(D) {
  const P = mgSepet(D), n = P.reduce((a, p) => a + p.f, 0), K = stil(); if (!P.length || S.para < n) return null; para(-n);
  for (const p of P) { if (p.k === "aks") { if (p.mu) (K.aksM || (K.aksM = [])).push({ u: p.mu[0], r: p.mu[1], y: S.yas }); else K.aks.push(p.x); continue; } K.dolap.push({ ...yalinP(p.x), y: S.yas, m: p.x.m }); }
  for (const k of ["giy", "alt", "ayk"]) if (D[k]) S.gor[k] = yalinP(D[k]); else delete S.gor[k]; const vr = (k) => (D.aksU[k] ? aksVar(D.aksU[k]) : K.aks.includes(k)); S.gor.aks = D.aks.filter(vr); if (D.gz && (D.gz === "yok" || vr("gz-" + D.gz))) S.gor.gz = D.gz; S.gor.aksU = Object.fromEntries(Object.entries(D.aksU).filter(([, v]) => aksVar(v))); if (P.some((p) => p.k !== "aks")) K.gunluk = 1;
  if (!S.bu.giysi) { S.bu.giysi = 1; const l = P.some((p) => p.x.m === 2 || (p.k !== "aks" && p.x.u && MARKA[prc(p.x).m].e > 0)); st("mutluluk", l ? 5 : 3); if (l) st("gorunus", 1); }
  mgD = null; sayfaGeri(); return P.length === 1 ? `${P[0].ad} aldın ve üstünden çıkarmadan mağazadan ayrıldın.` : `${P.slice(0, -1).map((p) => p.ad).join(", ")} ve ${P[P.length - 1].k !== "aks" && !P[P.length - 1].x.u ? P[P.length - 1].ad.toLocaleLowerCase("tr") : P[P.length - 1].ad} aldın. Elinde torbalarla mağazadan ayrıldın.`;
}
function deneSayfasi() {
  if (!mgD || !mgD.sec || mgD.sahip !== `${S.id}-${S.yas}`) return magazaSayfasi();
  if (mgD.sec.u) return urunKabini(mgD);
  const D = mgTas(), sc = D.sec, g = sc.t && giyimBul(sc.t), ax = sc.aks && AKSESUAR.find((a) => a[0] === sc.aks), P = mgSepet(D), top = P.reduce((a, p) => a + p.f, 0), dolu = stil().dolap.length + P.filter((p) => p.k !== "aks").length > MG_DOLAP, yn = (f) => act(() => { f(); ses("tik"); sayfaCiz(true); });
  const kat = g ? g.yer : "aks", v = (k) => kis(g[k] + MAGAZA[mgSec][4], -3, 4), f = g ? mgFiyat(g, mgSec) : fx(ax[2]), vr = g ? mgVar(sc) : stil().aks.includes(sc.aks), tkl = ax && !D.aksU[sc.aks] && (sc.aks.startsWith("gz-") ? D.gz === sc.aks.slice(3) : D.aks.includes(sc.aks));
  const serit = kat === "aks" ? AKSESUAR.map(([k, ad]) => { const on = !D.aksU[k] && (k.startsWith("gz-") ? D.gz === k.slice(3) : D.aks.includes(k)); return `<button class="${on ? "on" : ""}" aria-pressed="${on}" data-a="${yn(() => mgTak(D, k))}"><span>${aksCizim(k)}</span><small>${ad}</small></button>`; }) : mgListe(kat).map((x) => { const y = D[giyYuva(x.t)], on = !!y && y.t === x.t && !y.u; return `<button class="${on ? "on" : ""}" aria-pressed="${on}" data-a="${yn(() => { const e = S.gor[giyYuva(x.t)]; if (on && y.yeni) { D[giyYuva(x.t)] = e && e.t !== x.t ? e : null; } else mgGiy(D, x.t, mgIlkRenk(x)); D.sec = { t: x.t, r: (D[giyYuva(x.t)] && D[giyYuva(x.t)].t === x.t && !D[giyYuva(x.t)].u ? D[giyYuva(x.t)].r : mgIlkRenk(x)) }; })}"><span>${askida(x.t, on ? y.r : mgIlkRenk(x))}</span><small>${x.ad}</small></button>`; });
  const kad = kat === "aks" ? "yuz" : "boy"; if (D.kad !== kad) { D.kad = kad; D.kadY = 1; }
  const gor = mgGor(D), o = { gor, yas: S.yas, cins: S.cins, av: { ...(typeof bedenPortre === "function" ? bedenPortre() : {}), mutluluk: 72 }, kad, dekor: "kabin", doner: 1, et: "Aynadaki sen", yedek: `<div class="gd-dene">${stilPortre(gor)}</div>` }; if (D.kadY) { o.kadH = kad; D.kadY = 0; }
  const git = (k) => { const L = mgListe(k), x = D[k === "alt" ? "alt" : k === "ayak" ? "ayk" : "giy"]; if (k === "aks") D.sec = { aks: D.gz && D.gz !== "yok" ? "gz-" + D.gz : D.aks[0] || AKSESUAR[0][0] }; else { const y = x && !x.u && L.find((q) => q.t === x.t); D.sec = y ? { t: x.t, r: x.r } : { t: L[0].t, r: mgIlkRenk(L[0]) }; } };
  return { b: "Deneme kabini", cls: "yr yr-gardirop yr-kabin", tabela: [MAGAZA[mgSec][0], "Deneme kabini", "aski"], h: `${b3SahneYa("kabin", o)}
    ${gdSuzgec(mgKatlar(), kat, git)}<div class="gd-serit" role="group" aria-label="Askıdakiler">${serit.join("")}</div>
    <div class="gd-ad"><b>${g ? g.ad : ax[1]}</b><strong>${vr ? "Dolabında var" : tl(f)}</strong></div>${g ? `<div class="gd-renk" role="group" aria-label="Renk">${g.r.map((r) => `<button class="${sc.r === r ? "on" : ""}" aria-pressed="${sc.r === r}" aria-label="Renk seçeneği" style="background:${r}" data-a="${yn(() => mgGiy(D, sc.t, r))}"></button>`).join("")}</div>${gdPuan(v)}` : `<p class="not">${tkl ? "Üstünde duruyor." : "Şu an takılı değil."} Aynada yakından bakabilirsin.</p>`}
    ${P.length ? `<div class="gd-sp"><h4>Alacakların</h4>${P.map((p) => `<div>${p.k === "aks" ? "" : `<i style="background:${p.x.r}"></i>`}<span>${p.ad}</span><b>${tl(p.f)}</b><button aria-label="${esc(p.ad)} vazgeç" data-a="${yn(() => { p.at(); })}">×</button></div>`).join("")}</div>` : ""}
    <div class="yr-karar"><button class="satir yr-b yr-ana" data-a="${act(() => yap(() => mgAl(D)))}"${!P.length || dolu || S.para < top ? ' aria-disabled="true"' : ""}><span class="st-m"><b>${!P.length ? "Üstündekilerin hepsi zaten senin" : dolu ? "Dolabında yer kalmadı" : S.para < top ? `Paran yetmiyor, ${tl(top)}` : `Satın al ve giy · ${tl(top)}`}</b></span></button></div>` };
}

/* ---------- menü ve yıllık işleyiş ---------- */
const _etkStil = etkinlikSayfasi;
etkinlikSayfasi = function () {
  const r = _etkStil();
  if (S.yas >= 13 && !S.hapis && !S.asker) r.h += bolum("Bakım ve giyim", [satir({ a: "Kuaför", d: S.cins === "E" ? "Saç, sakal ve boya" : "Saç, boya ve başörtüsü", f: () => { kfT = null; sayfaAc(kuaforSayfasi); } }), satir({ a: "Gardırop", d: dolapUst() ? `Üzerinde ${parcaAdK(dolapUst())} var` : "Kıyafetlerin ve aksesuarların", f: () => sayfaAc(gardiropSayfasi) }), satir({ a: "Markalar çarşısı", d: "Nike, adidas, Levi's ve 26 marka daha", f: () => sayfaAc(carsiSayfasi) }), satir({ a: "Giyim mağazası", d: "Üç mağaza, her yıl yeni indirim", f: () => sayfaAc(magazaSayfasi) })].join(""));
  return r;
};
const _askBaslaStil = askereBasla;
askereBasla = function () { const g = S.gor; stil().asOnce = { tip: g.tip, sakal: g.sakal, bicim: g.bicim, boya: g.boya }; Object.assign(g, { tip: 3, sakal: false }); delete g.boya; return _askBaslaStil.apply(this, arguments); };
YIL_KANCA.push(() => {
  const D = S.stil; if (!D) return; D.uz = Math.min(3, (D.uz || 0) + 1);
  if (D.asOnce && !S.asker) { const o = D.asOnce; if (S.gor.tip === 3) S.gor.tip = o.tip; S.gor.sakal = o.sakal; if (o.bicim) S.gor.bicim = o.bicim; delete D.asOnce; }
  if (S.gor.boya && !D.duzenli && S.yas - (D.boyaY == null ? S.yas : D.boyaY) >= 2) { delete S.gor.boya; kayit("Saçının boyası aktı, dipten kendi rengin çıktı."); }
  if (D.duzenli && !S.gor.boya) D.duzenli = 0;
  const u = dolapUst(); if (u && S.yas - u.y === parcaOmur(u)) kayit(`${parcaAd(u)} eskidi; dirsekleri parladı, rengi soldu.`);
});
giderKanca(() => (S.stil && S.stil.duzenli && S.gor.boya && !S.hapis ? 7800 : 0), "yasam", "Kuaför");

const stU = (...t) => { const u = S.gor && S.stil && dolapUst(); return u && (!t.length || t.includes(u.t)); };
OLAYLAR.push(
  { id: "st-cep", w: 1.2, k: (s) => !s.hapis && s.yas >= 14 && s.stil && s.stil.dolap.length >= 3, f: () => { const n = fx(sec([200, 500, 1000])); para(n); return `Dolabın dibindeki eski bir ceketin cebinden ${tl(n)} çıktı.`; } },
  { id: "st-okul", w: 5, k: (s) => s.yas >= 14 && s.yas < 18 && !s.hapis && !!s.gor.boya, b: "Müdür kapıda", m: "Müdür yardımcısı bahçe kapısında saçına uzun uzun baktı: \"Bu renk ne evladım?\"", s: [
    { a: "Özür dile, boyat", f: () => { delete S.gor.boya; st("mutluluk", -4); return "Ertesi gün saçın eski rengindeydi. Arkadaşların bir hafta yas tuttu."; } },
    { a: "\"Doğal rengim\" de", f: () => { if (sans(0.3)) { st("mutluluk", 5); return "Müdür yardımcısı güldü ve seni içeri aldı. Koridorda alkış koptu."; } st("mutluluk", -2); return "Velin okula çağrıldı. Akşam yemeği çok sessiz geçti."; } },
  ] },
  { id: "st-aile", w: 4, k: (s) => s.yas < 25 && !s.hapis && canli("anne").length > 0 && (!!s.gor.boya || (s.cins === "E" && [4, 5].includes(s.gor.tip))), b: "Annen saçını gördü", m: () => `Annen seni kapıda görünce elindeki tabağı bıraktı: "${S.cins === "E" && [4, 5].includes(S.gor.tip) ? "Bu saç kesilecek" : "Komşulara ne diyeceğiz"}."`, s: [
    { a: "Şakaya vur", f: () => { yakin(canli("anne")[0], 5); st("mutluluk", 3); return "\"Sana da aynısından yaptıralım\" dedin. Annen gülmemeye çalıştı ama başaramadı."; } },
    { a: "\"Benim saçım\" de", f: () => { yakin(canli("anne")[0], -7); return "Kapıyı biraz sert kapattın. Annen iki gün seninle az konuştu."; } },
  ] },
  { id: "st-isyeri", w: 4, k: (s) => !!s.is && !s.is.yarim && !s.hapis && stilEt("is") <= -2 && !!s.stil.gunluk && !_kiyafetStil(), b: "Kıyafet uyarısı", m: () => `Müdürün seni kenara çekti: "Yarın müşteri geliyor, üstündeki ${parcaAdK(dolapUst())} pek olmaz."`, s: [
    { a: "Yarın düzgün giyin", f: () => { const L = S.stil.dolap.filter((x) => ["ust", "tek"].includes(giyimBul(x.t).yer) && giyimBul(x.t).is >= 2 && !eskidi(x)); if (L.length) { giy(L[0]); perf(6); return `Ertesi gün ${giyimBul(L[0].t).ad.toLocaleLowerCase("tr")} ile geldin. Müdürün başparmağını kaldırdı.`; } para(-fx(1500)); perf(3); return "Akşam alelacele bir gömlek aldın. Etiketi gün boyu ensene battı."; } },
    { a: "Rahatına bak", f: () => { perf(-7); st("mutluluk", 3); return "Ertesi gün aynı kıyafetle geldin. Toplantıya seni çağırmadılar."; } },
  ] },
  { id: "st-iltifat", w: 2, k: (s) => !s.hapis && s.yas >= 15 && stU() && stilEt("bulus") >= 2, f: () => { st("mutluluk", 3); const p = sec(canli("arkadas").concat(canli("es"), canli("sevgili"))); if (p) yakin(p, 3); return p ? `${p.ad} seni görünce durdu: "Bu sana çok yakışmış."` : "Yolda tanımadığın biri kıyafetini nereden aldığını sordu."; } },
  { id: "st-ayni", w: 2, k: (s) => !s.hapis && s.yas >= 18 && stU("elbise", "abiye", "takim", "blazer", "kazak", "tunik", "yazlik", "kokteyl", "askiliE", "omuzE", "cicekE", "midiE", "trikoE", "puantE", "tulum"), b: "Aynı kıyafet", m: () => `Bir davette kapıdan girer girmez aynı ${parcaAdK(dolapUst())} ile birini gördün. O da seni gördü.`, s: [
    { a: "Yanına gidip fotoğraf çektir", f: () => { st("mutluluk", 6); if (sans(0.45)) { const p = arkadasEkle(); return `Bütün gece "ikizler" diye anıldınız. ${p.ad} artık arkadaşın.`; } return "Fotoğraf gecenin en çok beğenilen karesi oldu."; } },
    { a: "Bütün gece ondan kaç", f: () => { st("mutluluk", -3); return "Gece boyunca sütunların arkasında durdun. Yine de aynı karede çıktınız."; } },
  ] },
  { id: "st-berber", w: 1.6, k: (s) => !s.hapis && s.yas >= 18 && !!s.bu.kuafor, f: () => { st("mutluluk", 2); return sec([`${S.cins === "E" ? "Berber" : "Kuaför"} saçını keserken mahallede kim evlenmiş, kim taşınmış hepsini öğrendin.`, `${S.cins === "E" ? "Berber" : "Kuaför"} aynayı ensene tuttu. Her zamanki gibi "çok güzel" dedin.`]); } },
);
