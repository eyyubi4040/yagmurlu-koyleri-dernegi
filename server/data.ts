export interface Village {
  id: string;
  name: string;
  officialName: string;
  district: "Merkez" | "Kaman";
  distanceKm: number;
  elevationM: number;
  coordinates: {
    x: number;
    y: number;
    latNum: number;
    lngNum: number;
    lat: string;
    lng: string;
  };
  highlight: string;
  summary: string;
  heritage: string[];
  landmark: string;
}

export interface Announcement {
  id: string;
  slug: string;
  category: "Etkinlik" | "Burs" | "Duyuru" | "Taziye";
  title: string;
  date: string;
  village: string;
  excerpt: string;
  content: string[];
  imageUrl?: string;
  featured?: boolean;
}

export interface TransparencyMetric {
  label: string;
  value: number;
  suffix: string;
  description: string;
}

export interface BoardMember {
  name: string;
  role: string;
  village: string;
  focus: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SponsorItem {
  id: string;
  name: string;
  shortMark: string;
  sector: string;
  city: string;
  tier: "platin" | "altin" | "rehber";
  tagline: string;
  accentFrom: string;
  accentTo: string;
  logoDark?: string;
  logoLight?: string;
  phone?: string;
  website?: string;
  available?: boolean;
  slotCode?: string;
}

export interface AdPackage {
  id: "rehber" | "altin" | "platin";
  name: string;
  badge: string;
  monthlyPrice: number;
  yearlyPrice: number;
  highlighted?: boolean;
  placement: string;
  quota: string;
  features: string[];
}

export const VILLAGES: Village[] = [
  {
    id: "buyukoba",
    name: "Yağmurlu Büyükoba",
    officialName: "Yağmurlubüyükoba Köyü",
    district: "Merkez",
    distanceKm: 34,
    elevationM: 1185,
    coordinates: {
      x: 46,
      y: 40,
      latNum: 39.206978,
      lngNum: 33.961834,
      lat: "39°12'25\"K",
      lng: "33°57'43\"D",
    },
    highlight: "Kanere Yaylası & Tarihî Havza Merkezi",
    summary:
      "Tarihî kayıtlarda 'Büyük Yağmurlu' adıyla anılan, köklü Karacakurt Türkmen yerleşimi. Kanere Yaylası ve bozkırın bereketli tarım arazileriyle havzanın öncü yerleşimlerinden biridir.",
    heritage: ["Kanere Yaylası Geleneği", "TRT Arşivlerine Konu Olan Türkmen Kültürü", "Tarihî Köy Çeşmeleri"],
    landmark: "Kanere Yaylası",
  },
  {
    id: "kale",
    name: "Yağmurlu Kale",
    officialName: "Yağmurlukale (Kaleköy)",
    district: "Merkez",
    distanceKm: 37,
    elevationM: 1240,
    coordinates: {
      x: 64,
      y: 34,
      latNum: 39.18159,
      lngNum: 33.964095,
      lat: "39°10'54\"K",
      lng: "33°57'51\"D",
    },
    highlight: "Göbekkaya Yaylası & Bozkırın Hâkim Tepeleri",
    summary:
      "Göbekkaya Yaylası’nın doğal güzellikleri, yüksek yayla havası ve köklü Türkmen yerleşim geleneğiyle öne çıkan kardeş köyümüz.",
    heritage: ["Göbekkaya Yaylası", "Bozkırın Hâkim Tepeleri", "Yaylak-Kışlak Mirası"],
    landmark: "Göbekkaya Yaylası",
  },
  {
    id: "yeniyapan",
    name: "Yağmurlu Yeniyapan",
    officialName: "Kurtbeli Yeniyapan Köyü",
    district: "Merkez",
    distanceKm: 32,
    elevationM: 1160,
    coordinates: {
      x: 35,
      y: 56,
      latNum: 39.258212,
      lngNum: 34.000196,
      lat: "39°15'30\"K",
      lng: "34°00'01\"D",
    },
    highlight: "1 Ağustos 2027 Şenlik Ev Sahibi • Kurtbeli",
    summary:
      "Yörede Kurtbeli Yeniyapan adıyla bilinen, 1 Ağustos 2027 Geleneksel Yağmurlu Köyleri Şenliği’ne ev sahipliği yapacak, misafirperverliği ve güçlü imece ruhuyla öne çıkan kardeş köyümüz.",
    heritage: [
      "1 Ağustos 2027 Yağmurlu Köyleri Şenliği Ev Sahibi",
      "Kurtbeli Kültürel Mirası",
      "Yöresel Ağız ve Bozlak Kültürü",
    ],
    landmark: "Kurtbeli Yeniyapan",
  },
  {
    id: "sayobasi",
    name: "Yağmurlu Sayobası",
    officialName: "Yağmurlusayobası Köyü",
    district: "Merkez",
    distanceKm: 36,
    elevationM: 1150,
    coordinates: {
      x: 58,
      y: 60,
      latNum: 39.238857,
      lngNum: 33.919159,
      lat: "39°14'20\"K",
      lng: "33°55'09\"D",
    },
    highlight: "Bozkırın Huzurlu Obası & Tarım Bereketi",
    summary:
      "Kırşehir merkeze bağlı, kadim oba geleneğini günümüze taşıyan, tahıl ve hayvancılık kültürünün yanı sıra yüksek eğitim oranıyla dikkat çeken köyümüz.",
    heritage: ["Kadim Oba Yerleşimi", "Genç Nesil Eğitim Dayanışması", "Geleneksel Köy Odaları"],
    landmark: "Sayobası Düzlüğü",
  },
  {
    id: "armutlu",
    name: "Yağmurlu Armutlu",
    officialName: "Yağmurluarmutlu Köyü",
    district: "Merkez",
    distanceKm: 30,
    elevationM: 1135,
    coordinates: {
      x: 74,
      y: 50,
      latNum: 39.234979,
      lngNum: 33.963705,
      lat: "39°14'06\"K",
      lng: "33°57'49\"D",
    },
    highlight: "Merkeze En Yakın Kapı & Bereketli Bahçeler",
    summary:
      "Kırşehir merkeze yaklaşık 30 km mesafede bulunan, havzanın merkeze açılan kapısı konumundaki, bağcılık ve meyvecilik geleneğiyle bilinen köyümüz.",
    heritage: ["Havzanın Merkez Kapısı", "Geleneksel Bağ & Bahçe Kültürü", "Aktif Dernek Katılımı"],
    landmark: "Armutlu Pınarı",
  },
  {
    id: "sariusagi",
    name: "Yağmurlu Sarıuşağı",
    officialName: "Yağmurlusarıuşağı Köyü",
    district: "Kaman",
    distanceKm: 42,
    elevationM: 1195,
    coordinates: {
      x: 22,
      y: 38,
      latNum: 39.25667,
      lngNum: 33.909742,
      lat: "39°15'24\"K",
      lng: "33°54'35\"D",
    },
    highlight: "Kaman Hattındaki Gönül Köprüsü",
    summary:
      "İdari olarak Kaman ilçesine bağlı olmakla birlikte, aynı soy, tarih ve Karacakurt Türkmen kültürüyle Yağmurlu Havzası'nın ayrılmaz altıncı kardeş köyü.",
    heritage: ["Kaman-Merkez Gönül Köprüsü", "Karacakurt Aşiret Kökleri", "Ceviz ve Bozkır Bereketi"],
    landmark: "Sarıuşağı Sırtları",
  },
];

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-01",
    slug: "2026-2027-universite-ogrenci-burs-basvurulari",
    category: "Burs",
    title: "2026–2027 Eğitim Yılı Üniversite Öğrenci Burs Başvuruları Başladı",
    date: "2026-11-28",
    village: "Tüm Yağmurlu Köyleri",
    featured: true,
    excerpt:
      "Altı kardeş köyümüzden lisans ve ön lisans programlarına yerleşen ihtiyaç sahibi öğrencilerimiz için aylık düzenli burs fonumuz başvurulara açılmıştır.",
    content: [
      "Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği Eğitim Komisyonu tarafından yürütülen 2026–2027 Akademik Yılı Yükseköğrenim Burs Programı kapsamında başvurular çevrimiçi olarak alınmaya başlamıştır.",
      "Altı köyümüzün tamamından (Büyükoba, Kale, Yeniyapan, Sayobası, Armutlu, Sarıuşağı) devlet veya tam burslu vakıf üniversitelerinde öğrenim gören evlatlarımız başvuruda bulunabilirler.",
      "Tüm burs destekleri hayırsever hemşehrilerimizin şeffaf katkılarıyla, her ayın ilk haftası doğrudan öğrenci hesaplarına aktarılmaktadır.",
    ],
  },
  {
    id: "ann-02",
    slug: "2027-kurtbeli-yeniyapan-yagmurlu-koyleri-senligi",
    category: "Etkinlik",
    title: "2027 Yağmurlu Köyleri Şenliği 1 Ağustos’ta Kurtbeli Yeniyapan’da!",
    date: "2026-11-19",
    village: "Kurtbeli Yeniyapan",
    featured: true,
    excerpt:
      "1 Ağustos 2027 tarihinde Kurtbeli Yeniyapan köyümüzde gerçekleştireceğimiz geleneksel şenliğimizin organizasyon ve sanatçı programı için hazırlıklarımız başladı.",
    content: [
      "Her yıl gurbetteki ve sıladaki binlerce hemşehrimizi aynı sofrada ve bozlak ezgilerinde buluşturan Geleneksel Yağmurlu Köyleri Şenliği, 1 Ağustos 2027 Pazar günü Kurtbeli Yeniyapan köyümüzde gerçekleştirilecektir.",
      "Dernek merkezimizde yapılan istişare toplantılarında altı köyümüzün muhtarları, şenlik komitemiz, gençlik kollarımız ve gönüllülerimizle hazırlık takvimi belirlenmektedir.",
      "Ulaşım koordinasyonu, yöresel ikram organizasyonu, sanatçı sahne programı ve sponsorluk destekleri için tüm hemşehrilerimizi Kurtbeli Yeniyapan’daki büyük buluşmamıza bekliyoruz.",
    ],
  },
  {
    id: "ann-03",
    slug: "kis-destek-ve-yakacak-dayanisma-kampanyasi",
    category: "Duyuru",
    title: "Kış Öncesi İhtiyaç Sahibi Aileler İçin Dayanışma & Yakacak Destek Fonu",
    date: "2026-11-10",
    village: "Tüm Yağmurlu Köyleri",
    excerpt:
      "Bozkırın sert kış şartları öncesinde köylerimizde ve Kırşehir merkezde ikamet eden yaşlı ve ihtiyaç sahibi hanelerimize yakacak ve gıda desteği ulaştırıyoruz.",
    content: [
      "Geleneksel 'Komşusu Açken Tok Yatan Bizden Değildir' düsturuyla yürüttüğümüz Kış Dayanışma Kampanyası kapsamında altı köyümüzdeki muhtarlıklarımızla koordineli tespitler tamamlanmıştır.",
      "Yardımlarımız ailelerimizin mahremiyeti en üst düzeyde gözetilerek, rencide etmeden doğrudan evlerine teslim edilmektedir.",
      "Kampanyaya katkıda bulunmak isteyen hemşehrilerimiz derneğimizin resmi IBAN hesabı üzerinden açıklama kısmına 'Kış Desteği' yazarak destek olabilirler.",
    ],
  },
  {
    id: "ann-04",
    slug: "genclik-ve-kultur-meclisi-kirsehir-bulusmasi",
    category: "Etkinlik",
    title: "Yağmurlu Gençlik Meclisi: Bozkırın Sesi ve Kariyer Mentorluğu Buluşması",
    date: "2026-10-25",
    village: "Kırşehir Merkez",
    excerpt:
      "Farklı şehirlerde görev yapan akademisyen, hekim, mühendis ve girişimci hemşehrilerimizi üniversiteli gençlerimizle çevrimiçi ve yüz yüze mentorluk programında buluşturuyoruz.",
    content: [
      "Derneğimizin yeni dönem vizyon projelerinden biri olan Yağmurlu Kariyer ve Mentorluk Ağı, köylerimizden yetişen gençlerimizin mesleki gelişimine doğrudan rehberlik etmeyi amaçlıyor.",
      "Staj imkânları, yabancı dil destek grupları ve sektör buluşmaları için gençlik kollarımıza sitemiz üzerinden kayıt olabilirsiniz.",
    ],
  },
  {
    id: "ann-05",
    slug: "taziye-ve-basagligi-duyuru-sistemi",
    category: "Taziye",
    title: "Hemşehri Taziye & Cenaze Bilgilendirme Ağı Yenilendi",
    date: "2026-10-14",
    village: "Tüm Yağmurlu Köyleri",
    excerpt:
      "Acı günlerimizde birbirimize en hızlı şekilde ulaşabilmek ve taziye ziyaretlerini koordine edebilmek amacıyla dernek SMS ve WhatsApp bildirim hattımız güncellenmiştir.",
    content: [
      "Altı köyümüzden ve gurbetteki hemşehrilerimizden gelen taziye ve defin bilgilerinin doğru, teyitli ve hızlı biçimde paylaşılması için merkezi duyuru hattımız devreye alınmıştır.",
      "Taziye bildirimi iletmek veya bildirim listesine dâhil olmak için dernek iletişim hattımızdan sekreteryamıza ulaşabilirsiniz.",
    ],
  },
];

export const TRANSPARENCY_METRICS: TransparencyMetric[] = [
  {
    label: "Kardeş Köy Tek Çatıda",
    value: 6,
    suffix: "",
    description: "Büyükoba, Kale, Yeniyapan, Sayobası, Armutlu ve Sarıuşağı ortak iradesi",
  },
  {
    label: "Kesintisiz Dayanışma Yılı",
    value: 8,
    suffix: "+ Yıl",
    description: "2018'den bugüne Kırşehir merkezli kurumsal ve şeffaf sivil toplum hizmeti",
  },
  {
    label: "Desteklenen Üniversiteli",
    value: 148,
    suffix: "+",
    description: "Kuruluşumuzdan bu yana eğitim bursu ve mentorluk desteği alan öğrencimiz",
  },
  {
    label: "Ulaşılan Aile & Hane",
    value: 920,
    suffix: "+",
    description: "Ramazan, kış desteği ve acil sosyal yardım programlarıyla ulaşılan gönüller",
  },
];

export const BOARD_MEMBERS: BoardMember[] = [
  {
    name: "Yönetim Kurulu Başkanlığı",
    role: "Dernek Başkanı",
    village: "Yağmurlu Havzası Temsili",
    focus: "Kurumsal temsil, kamu iş birlikleri ve altı köy ortak vizyon koordinasyonu",
  },
  {
    name: "Eğitim ve Burs Komisyonu",
    role: "Başkan Yardımcısı",
    village: "Tüm Köyler Ortak Kurulu",
    focus: "Üniversite öğrenci burs fonu, şeffaf değerlendirme ve gençlik mentorluğu",
  },
  {
    name: "Sosyal Yardım ve Dayanışma",
    role: "Genel Sekreter",
    village: "Muhtarlıklar Koordinasyonu",
    focus: "Ramazan, kış destekleri, acil sağlık ve taziye organizasyonları",
  },
  {
    name: "Mali İşler ve Denetim",
    role: "Sayman & Mali Sorumlu",
    village: "Şeffaf Bütçe Komitesi",
    focus: "Aidat, bağış kayıtları, resmi banka hareketleri ve yıllık şeffaflık raporu",
  },
  {
    name: "Kültür, Sanat ve Şenlik",
    role: "Organizasyon Sorumlusu",
    village: "2027 Kurtbeli Yeniyapan Şenlik Komitesi",
    focus: "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği, Karacakurt Türkmen kültür arşivi ve bozlak geceleri",
  },
  {
    name: "Gençlik ve Kadın Kolları",
    role: "Topluluk Koordinatörü",
    village: "Kırşehir & Gurbet Ağı",
    focus: "Yeni nesil hemşehri buluşmaları, üretici kadın dayanışması ve dijital arşiv",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Derneğe kimler üye olabilir? Kırşehir dışında yaşayan hemşehrilerimiz başvurabilir mi?",
    answer:
      "Altı Yağmurlu köyümüzden (Büyükoba, Kale, Yeniyapan, Sayobası, Armutlu, Sarıuşağı) kökeni bulunan veya bu kültüre gönül vermiş, 18 yaşını doldurmuş tüm hemşehrilerimiz — ister Kırşehir'de ister Ankara, İstanbul ya da yurt dışında yaşasın — çevrimiçi üyelik ön başvuru formumuz üzerinden kolayca başvurabilirler.",
  },
  {
    question: "Öğrenci burs fonuna nasıl bağış yapabilirim ve şeffaflık nasıl sağlanıyor?",
    answer:
      "Burs fonu katkılarınız yalnızca derneğimizin resmi banka hesabına kabul edilir; elden kayıt dışı tahsilat yapılmaz. Her eğitim dönemi sonunda toplanan burs tutarı ve desteklenen öğrenci sayısı genel kurul ve şeffaflık bültenimizde düzenli olarak paylaşılır.",
  },
  {
    question: "Yıllık üyelik aidatı ne kadardır ve nerelerde kullanılır?",
    answer:
      "Üyelik aidatlarımız genel kurul kararıyla herkesin erişebileceği sembolik bir düzeyde belirlenir. Toplanan aidatlar dernek merkezinin giderleri, taziye ve dayanışma organizasyonları ile acil sosyal yardım bütçesine aktarılır.",
  },
  {
    question: "2027 Geleneksel Yağmurlu Köyleri Şenliği ne zaman ve nerede yapılacak?",
    answer:
      "2027 yılı Geleneksel Yağmurlu Köyleri Şenliğimiz, 1 Ağustos 2027 Pazar günü Kurtbeli Yeniyapan köyümüzde gerçekleştirilecektir. Program akışı, sanatçı listesi ve ulaşım duyuruları sitemizden paylaşılacaktır.",
  },
  {
    question: "Acil bir taziye veya ihtiyaç durumu olduğunda derneğe nasıl ulaşabiliriz?",
    answer:
      "İletişim sayfamızdaki 7/24 dernek koordinasyon hattımız veya hızlı iletişim formumuz üzerinden bize doğrudan ulaşabilirsiniz. Altı köyümüzün muhtarlıklarıyla kurulu koordinasyon ağımız sayesinde en hızlı şekilde harekete geçiyoruz.",
  },
];

export const SPONSORS: SponsorItem[] = [
  {
    id: "sp-kirsehir-web-design",
    name: "Kırşehir Web Design",
    shortMark: "KWD",
    sector: "Web Tasarım & Dijital Yazılım",
    city: "Kırşehir Merkez",
    tier: "platin",
    tagline:
      "Modern web tasarımı, kurumsal dijital kimlik ve son sistem yazılım altyapısıyla derneğimizin resmî dijital çözüm ortağı.",
    accentFrom: "#090D18",
    accentTo: "#182038",
    logoDark:
      "https://storage.googleapis.com/eycodex/yagmurlu-koyleri-dernegi/images/sponsors/kwd-logo-dark-crisp.png",
    logoLight:
      "https://storage.googleapis.com/eycodex/yagmurlu-koyleri-dernegi/images/sponsors/kwd-logo-light-crisp.png",
    website: "https://kirsehirwebdesign.com",
    slotCode: "BAN-01",
  },
  {
    id: "sp-oz-kirsehir",
    name: "Öz Kırşehir Ticaret & Rent A Car",
    shortMark: "ÖK",
    sector: "Otomotiv & Filo Kiralama",
    city: "Kırşehir Merkez",
    tier: "platin",
    tagline: "Yağmurlu Köyleri Şenliği ve dernek çalışmalarımızın güçlü destekçisi.",
    accentFrom: "#0C161F",
    accentTo: "#1E3A5F",
    phone: "0542 503 04 44",
    slotCode: "BAN-02",
  },
  {
    id: "sp-1071-vizyon",
    name: "1071 Vizyon Grup",
    shortMark: "1071",
    sector: "İnşaat & Kurumsal Yatırım",
    city: "Kırşehir & Ankara",
    tier: "altin",
    tagline: "Altı köyümüzün kültür ve eğitim dayanışmasına gönülden destek.",
    accentFrom: "#1E293B",
    accentTo: "#0F4C75",
  },
  {
    id: "sp-aydin-altin",
    name: "Aydın Altın & Kuyumculuk",
    shortMark: "AA",
    sector: "Kuyumculuk & Mücevherat",
    city: "Kırşehir Merkez",
    tier: "altin",
    tagline: "Güvenin ve zarafetin Kırşehir’deki köklü adresi.",
    accentFrom: "#78350F",
    accentTo: "#B45309",
  },
  {
    id: "sp-aga-usta",
    name: "Ağa Usta Catering",
    shortMark: "AU",
    sector: "Toplu Yemek & Organizasyon",
    city: "Kırşehir",
    tier: "altin",
    tagline: "Şenlik, düğün ve özel davetlerde geleneksel Anadolu lezzetleri.",
    accentFrom: "#0F766E",
    accentTo: "#0D9488",
  },
  {
    id: "sp-gamapak",
    name: "Gamapak Otomotiv",
    shortMark: "GP",
    sector: "Otomotiv & Servis",
    city: "Kırşehir",
    tier: "altin",
    tagline: "Güvenli sürüş, güçlü hizmet ve hemşehri dayanışması.",
    accentFrom: "#991B1B",
    accentTo: "#DC2626",
  },
  {
    id: "sp-ardicli",
    name: "Ardıçlı Düğün & Davet Salonu",
    shortMark: "AD",
    sector: "Düğün & Etkinlik Mekânı",
    city: "Kırşehir Merkez",
    tier: "altin",
    tagline: "En mutlu günlerinizde seçkin davet ve organizasyon hizmeti.",
    accentFrom: "#312E81",
    accentTo: "#4F46E5",
  },
  {
    id: "sp-open-banner",
    name: "Sizin İşletmeniz Burada",
    shortMark: "+",
    sector: "Yeni Destekçi & Reklam Alanı",
    city: "Kırşehir & Türkiye Geneli",
    tier: "rehber",
    tagline: "Logonuz ve görsel afişinizle hemşehrilerimize ulaşın, burs fonuna katkı sağlayın.",
    accentFrom: "#0284C7",
    accentTo: "#0369A1",
    available: true,
    slotCode: "BAN-03",
  },
];

export const AD_PACKAGES: AdPackage[] = [
  {
    id: "rehber",
    name: "Hemşehri Rehber İlanı",
    badge: "Başlangıç",
    monthlyPrice: 1500,
    yearlyPrice: 14400,
    placement: "Sponsorlar & İşletmeler Rehberi",
    quota: "Sınırsız Kontenjan",
    features: [
      "Sponsorlar sayfasında kurumsal firma kartı",
      "Sektör etiketi, adres ve tek tıkla arama butonu",
      "WhatsApp & web sitesi yönlendirme bağlantısı",
      "Yıllık Öğrenci Burs Fonu Destekçi Teşekkür Belgesi",
    ],
  },
  {
    id: "altin",
    name: "Altın Destekçi Vitrini",
    badge: "En Çok Tercih Edilen",
    monthlyPrice: 3500,
    yearlyPrice: 33600,
    highlighted: true,
    placement: "Ana Sayfa Vitrini + Duyuru İçi Alan",
    quota: "8 İşletme ile Sınırlı",
    features: [
      "Ana sayfa 'Destekçi İşletmeler' vitrininde öncelikli kart",
      "Duyurular ve Faaliyetler sayfalarında yatay reklam bandı",
      "Logo, slogan, telefon ve harita/web bağlantısı",
      "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği dijital teşekkür listesinde yer alma",
      "Aylık görüntülenme ve tıklama şeffaflık özeti",
    ],
  },
  {
    id: "platin",
    name: "Platin Ana Sponsor",
    badge: "Sınırlı 2 Alan",
    monthlyPrice: 7500,
    yearlyPrice: 72000,
    placement: "Ana Sayfa Üst Geniş Vitrin + Tüm Sayfalar",
    quota: "Yalnızca 2 Ana Sponsor",
    features: [
      "Ana sayfanın en yüksek görünürlüklü geniş üst vitrin alanı",
      "Tüm alt sayfalarda öncelikli kurumsal sponsor imzası",
      "Özel görsel, marka hikâyesi ve doğrudan aksiyon butonu",
      "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği protokol & sahne ana sponsor önceliği",
      "Dernek Yönetim Kurulu imzalı Platin Burs Destekçisi Plaketi",
    ],
  },
];

export const BANK_INFO = {
  accountHolder: "YAĞMURLU KÖYLERİ YARDIMLAŞMA VE DAYANIŞMA DERNEĞİ",
  bankName: "T.C. Ziraat Bankası — Kırşehir Şubesi",
  iban: "TR40 0001 0001 6684 2018 5001 01",
  note: "Açıklama kısmına 'Öğrenci Bursu', 'Aidat' veya 'Sosyal Dayanışma' yazmanız yeterlidir.",
  founded: 2018,
  city: "Kırşehir",
  address: "Kuşdilli, Çarşı Camii 3. Sk. No:8, 40100 Kırşehir Merkez/Kırşehir",
  mapsUrl:
    "https://www.google.com/maps/place//data=!4m2!3m1!1s0x14d5739c2ccd85af:0x176601e426f45c04",
  phone: "+90 (500) 000 00 00 (Demo)",
  whatsappPhone: "905000000000",
  email: "bilgi@yagmurlukoyleri.org",
};
