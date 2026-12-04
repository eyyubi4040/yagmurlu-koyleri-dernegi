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

export interface BankInfo {
  accountHolder: string;
  bankName: string;
  iban: string;
  note: string;
  founded: number;
  city: string;
  address: string;
  mapsUrl?: string;
  phone: string;
  whatsappPhone?: string;
  email: string;
}

export interface LiveStats {
  totalSubmissions: number;
  membershipCount: number;
  activeScholarships: number;
  scholarshipFundPercent: number;
}

export interface SpecialDayPost {
  id: string;
  category: "vefat" | "dugun" | "mevlid";
  status: "pending" | "approved";
  title: string;
  village: string;
  eventDate: string;
  eventTime: string;
  location: string;
  description: string;
  contactPhone?: string;
  imageUrl?: string;
  createdAt: string;
  expiresAt?: string;
}

export interface SiteDataResponse {
  villages: Village[];
  announcements: Announcement[];
  metrics: TransparencyMetric[];
  board: BoardMember[];
  faq: FaqItem[];
  bankInfo: BankInfo;
  sponsors: SponsorItem[];
  adPackages: AdPackage[];
  specialDays: SpecialDayPost[];
  liveStats: LiveStats;
}
