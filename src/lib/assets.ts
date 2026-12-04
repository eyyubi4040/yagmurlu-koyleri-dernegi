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

  // Eğitim destek görseli
  egitimDayanisma: `${GCS_BASE}/egitim-dayanisma.jpg`,
} as const;

export const VILLAGE_PHOTOS: Record<string, string> = {
  buyukoba: ASSETS.heroHavza,
  kale: ASSETS.havzaVadiBahar,
  yeniyapan: ASSETS.gobekkayaSenlik,
  sayobasi: ASSETS.havzaCicekKoy,
  armutlu: ASSETS.havzaYaylaYolu,
  sariusagi: ASSETS.dernekMerkeziDis,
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
