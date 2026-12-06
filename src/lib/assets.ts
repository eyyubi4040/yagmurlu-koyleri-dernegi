// Google Cloud Storage (eycodex bucket) CDN Asset URLs
const GCS_BASE = "https://storage.googleapis.com/eycodex/yagmurlu-koyleri-dernegi/images";

export const ASSETS = {
  // Netleştirilmiş Logo
  logoRestored: `${GCS_BASE}/logo-restored.jpg`,
  logoSvg: `${GCS_BASE}/logo.svg`,

  // Gerçek Dernek & Yağmurlu Havzası Fotoğrafları (Facebook Arşivi)
  heroHavza: `${GCS_BASE}/real/havza-koy-panorama.jpg`,
  havzaVadiBahar: `${GCS_BASE}/real/havza-vadi-bahar.jpg`,
  havzaYaylaYolu: `${GCS_BASE}/real/havza-yayla-yolu.jpg`,
  havzaCicekKoy: `${GCS_BASE}/real/havza-cicek-koy.jpg`,
  gobekkayaSenlik: `${GCS_BASE}/real/senlik-kalabalik.jpg`,
  senlikSahneEkip: `${GCS_BASE}/real/senlik-sahne-ekip.jpg`,
  dernekMerkeziDis: `${GCS_BASE}/real/dernek-merkezi-dis.jpg`,
  dernekOdasiSohbet: `${GCS_BASE}/real/dernek-odasi-sohbet.jpg`,
  valilikZiyaret: `${GCS_BASE}/real/valilik-ziyaret.jpg`,

  // Yeni Havadan Drone Köy & Havza Fotoğrafları
  droneBuyukobaVadi: `${GCS_BASE}/real/drone-buyukoba-vadi.jpg`,
  droneKaleTepe: `${GCS_BASE}/real/drone-kale-tepe.jpg`,
  droneHavzaGenisPanorama: `${GCS_BASE}/real/drone-havza-genis-panorama.jpg`,
  droneSayobasiOba: `${GCS_BASE}/real/drone-sayobasi-oba.jpg`,
  droneArmutluBahceler: `${GCS_BASE}/real/drone-armutlu-bahceler.jpg`,
  droneSariusagiKayalik: `${GCS_BASE}/real/drone-sariusagi-kayalik.jpg`,
  droneYaylaKavsak: `${GCS_BASE}/real/drone-yayla-kavsak.jpg`,
  droneYaylaYerlesim: `${GCS_BASE}/real/drone-yayla-yerlesim.jpg`,
  droneSehitlikBayrak: `${GCS_BASE}/real/drone-sehitlik-bayrak.jpg`,

  // Eğitim destek görseli
  egitimDayanisma: `${GCS_BASE}/egitim-dayanisma.jpg`,
} as const;

export const VILLAGE_PHOTOS: Record<string, string> = {
  buyukoba: ASSETS.droneBuyukobaVadi,
  kale: ASSETS.droneKaleTepe,
  yeniyapan: ASSETS.droneHavzaGenisPanorama,
  sayobasi: ASSETS.droneSayobasiOba,
  armutlu: ASSETS.droneArmutluBahceler,
  sariusagi: ASSETS.droneSariusagiKayalik,
};

export const ANNOUNCEMENT_PHOTOS: Record<string, string> = {
  "ann-01": ASSETS.egitimDayanisma,
  "ann-02": ASSETS.senlikSahneEkip,
  "ann-03": ASSETS.dernekMerkeziDis,
  "ann-04": ASSETS.dernekOdasiSohbet,
  "ann-05": ASSETS.valilikZiyaret,
};

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  location: string;
  category: "Şenlik & Etkinlik" | "Dernek & Ziyaretler" | "Havza & Köylerimiz";
  caption: string;
  featured?: boolean;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "senlik-kalabalik",
    src: ASSETS.gobekkayaSenlik,
    title: "Binlerce Hemşehrimizle Geleneksel Yağmurlu Köyleri Şenliği",
    location: "Göbekkaya Yaylası — Kırşehir",
    category: "Şenlik & Etkinlik",
    caption:
      "Gurbetten ve sıladan gelen hemşehrilerimizin sarı-beyaz kareli Yağmurlu poşularıyla bozkır tepelerinde bir araya geldiği unutulmaz şenlik coşkusu.",
    featured: true,
  },
  {
    id: "dernek-merkezi-dis",
    src: ASSETS.dernekMerkeziDis,
    title: "Yağmurlu Köyleri Derneği Merkezi Önünde Birlik Fotoğrafı",
    location: "Kırşehir Dernek Merkezi",
    category: "Dernek & Ziyaretler",
    caption:
      "Yönetim kurulumuz, köy temsilcilerimiz ve hemşehrilerimiz dernek merkezimizin önünde bir araya gelerek yeni dönem dayanışma çalışmalarını değerlendirdi.",
    featured: true,
  },
  {
    id: "drone-havza-genis-panorama",
    src: ASSETS.droneHavzaGenisPanorama,
    title: "Havadan Yağmurlu Havzası’nın Geniş Panoraması",
    location: "Yağmurlu Havzası — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Yemyeşil ekin tarlaları, cami minaresi, sırtlara yaslanan köy evleri ve ufuktaki bozkır tepeleriyle Yağmurlu Havzası’nın gökyüzünden eşsiz görünümü.",
    featured: true,
  },
  {
    id: "drone-kale-tepe",
    src: ASSETS.droneKaleTepe,
    title: "Gün Batımında Kayalık Zirve ve Köy Silueti",
    location: "Yağmurlu Kale — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Bozkırın hâkim kayalık sırtlarının eteğinde kurulu köy yerleşimimiz ve kıvrımlı yayla yollarının altın saat ışığındaki havadan görünümü.",
  },
  {
    id: "drone-buyukoba-vadi",
    src: ASSETS.droneBuyukobaVadi,
    title: "Bahar Yeşili Vadide Yağmurlu Köyü Yerleşimi",
    location: "Yağmurlu Büyükoba — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Bereketli tarlalar, yeşil yamaçlar ve köyün kalbine uzanan kıvrımlı yol boyunca uzanan huzurlu köy manzaramız.",
  },
  {
    id: "drone-sariusagi-kayalik",
    src: ASSETS.droneSariusagiKayalik,
    title: "Kayalık Sırtlar ve Kavak Ağaçlarıyla Köyümüz",
    location: "Yağmurlu Sarıuşağı — Kaman",
    category: "Havza & Köylerimiz",
    caption:
      "Doğal kaya oluşumları, kiremit çatılı taş evler ve yemyeşil bahçeleriyle havzamızın karakteristik dokusu.",
  },
  {
    id: "drone-armutlu-bahceler",
    src: ASSETS.droneArmutluBahceler,
    title: "Geniş Bozkır Ufkuna Bakan Bahçeli Köy Evleri",
    location: "Yağmurlu Armutlu — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Bağ ve bahçelerle çevrili kırmızı çatılı evlerimizden Kırşehir ovasına uzanan bereketli panoramik görünüm.",
  },
  {
    id: "drone-sayobasi-oba",
    src: ASSETS.droneSayobasiOba,
    title: "Yüksek Bozkır Düzlüğünde Kadim Oba Yerleşimi",
    location: "Yağmurlu Sayobası — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Sürülmüş tarım arazileri, dere yatağı boyunca sıralanan ağaçlar ve geniş yayla sırtlarıyla kadim oba yerleşimimiz.",
  },
  {
    id: "drone-sehitlik-bayrak",
    src: ASSETS.droneSehitlikBayrak,
    title: "Şehit Er Kemal Akça Kabri ve Köy Şehitliğimiz",
    location: "Yağmurlu Havzası — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Ay yıldızlı al bayrağımızın gölgesinde yatan kahraman şehidimiz Kemal Akça ve tüm geçmişlerimizi rahmet ve minnetle anıyoruz.",
  },
  {
    id: "drone-yayla-yerlesim",
    src: ASSETS.droneYaylaYerlesim,
    title: "Yamaçlar Arasında Huzurlu Yayla Yerleşimi",
    location: "Kanere & Göbekkaya Hattı",
    category: "Havza & Köylerimiz",
    caption:
      "Yüksek yayla sırtlarının kucağında yer alan geleneksel yayla evleri ve hayvancılık kültürümüzün yaşayan izleri.",
  },
  {
    id: "drone-yayla-kavsak",
    src: ASSETS.droneYaylaKavsak,
    title: "Köylerimizi Birbirine Bağlayan Yayla Kavşağı",
    location: "Yağmurlu Havzası — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Altı kardeş köyümüzü ve yaylalarımızı birbirine bağlayan bozkır yolları ve tarihî köy çeşmesi hattı.",
  },
  {
    id: "havza-koy-panorama",
    src: ASSETS.heroHavza,
    title: "Yağmurlu Havzası’nın Bahar Yeşili ve Kadim Köy Yerleşimi",
    location: "Yağmurlu Havzası — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Kayalık sırtlar, yemyeşil bozkır tepeleri ve geleneksel köy evleriyle Yağmurlu Havzası’nın özgün coğrafi silueti.",
  },
  {
    id: "dernek-odasi-sohbet",
    src: ASSETS.dernekOdasiSohbet,
    title: "Dernek Odamızda Bozlak, Kilim ve Çay Eşliğinde İstişare",
    location: "Dernek Kültür Odası — Kırşehir",
    category: "Dernek & Ziyaretler",
    caption:
      "Duvarlarında bağlama ve yöresel kilimlerin yer aldığı dernek odamızda büyüklerimiz ve hemşehrilerimizle samimi köy odası sohbetleri.",
  },
  {
    id: "senlik-sahne-ekip",
    src: ASSETS.senlikSahneEkip,
    title: "Yağmurlu Köyleri Şenliği Organizasyon ve Gönüllü Ekibi",
    location: "Şenlik Sahnesi — Göbekkaya Yaylası",
    category: "Şenlik & Etkinlik",
    caption:
      "Geleneksel şenliğimize emek veren şenlik ağalarımız, komite üyelerimiz ve altı köyümüzün temsilcileri sahnede hep birlikte.",
  },
  {
    id: "valilik-ziyaret",
    src: ASSETS.valilikZiyaret,
    title: "Kırşehir Resmî Protokol Ziyareti ve Yağmurlu Poşusu Takdimi",
    location: "Kırşehir Valiliği",
    category: "Dernek & Ziyaretler",
    caption:
      "Dernek heyetimiz, Yağmurlu Köyleri amblemli geleneksel sarı-beyaz poşumuzu Kırşehir protokolüne takdim ederek köylerimizin projelerini paylaştı.",
  },
  {
    id: "havza-vadi-bahar",
    src: ASSETS.havzaVadiBahar,
    title: "Bahar Yağmurları Sonrası Bereketli Havza Vadisi",
    location: "Yağmurlu Havzası",
    category: "Havza & Köylerimiz",
    caption:
      "Adını bereketli yağmurlarından alan vadimiz, bahar aylarında yemyeşil tarlaları ve geniş ufkuyla göz kamaştırıyor.",
  },
  {
    id: "havza-yayla-yolu",
    src: ASSETS.havzaYaylaYolu,
    title: "Yaylalarımıza Uzanan Kıvrımlı Bozkır Yolları",
    location: "Kanere & Göbekkaya Hattı",
    category: "Havza & Köylerimiz",
    caption:
      "Altı kardeş köyümüzü birbirine ve yaylalarımıza bağlayan kadim bozkır yolları.",
  },
  {
    id: "havza-cicek-koy",
    src: ASSETS.havzaCicekKoy,
    title: "Bozkır Çiçekleri Arasından Köyümüze Bakış",
    location: "Yağmurlu Köyleri — Kırşehir",
    category: "Havza & Köylerimiz",
    caption:
      "Bahar çiçekleri ve masmavi Kırşehir göğü altında huzurlu köy manzaramız.",
  },
];
