import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { formatTurkishDate } from "@/lib/api";
import { playNotificationChime, unlockNotificationAudio } from "@/lib/notificationSound";
import type { Announcement, SpecialDayPost, SponsorItem } from "@/lib/types";
import { BrandLogo } from "@/components/BrandLogo";
import { SpecialDayCard } from "@/components/SpecialDayCard";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

type SubmissionStatus = "yeni" | "inceleniyor" | "onaylandi" | "reddedildi";

interface AdminSubmission {
  id: string;
  referenceCode: string;
  type: "membership" | "scholarship" | "contact" | "pledge" | "sponsor";
  status?: SubmissionStatus;
  createdAt: string;
  updatedAt?: string;
  adminNote?: string;
  payload: Record<string, unknown>;
}

const STATUS_META: Record<
  SubmissionStatus,
  { label: string; badgeClass: string }
> = {
  yeni: {
    label: "Yeni Başvuru",
    badgeClass: "bg-amber-100 text-amber-900 border border-amber-300",
  },
  inceleniyor: {
    label: "İnceleniyor",
    badgeClass: "bg-sky-100 text-sky-900 border border-sky-300",
  },
  onaylandi: {
    label: "Onaylandı",
    badgeClass: "bg-emerald-100 text-emerald-900 border border-emerald-300",
  },
  reddedildi: {
    label: "Reddedildi",
    badgeClass: "bg-red-100 text-red-900 border border-red-200",
  },
};

const FUND_LABELS: Record<string, string> = {
  "ogrenci-bursu": "Öğrenci Bursu Fonu",
  "kis-dayanisma": "Kış & Sosyal Dayanışma",
  "senlik-kultur": "Şenlik & Kültür Mirası",
  "genel-dernek": "Genel Dernek Faaliyetleri",
};

function toWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D+/g, "");
  if (digits.startsWith("0") && digits.length === 11) return `9${digits}`;
  if (digits.length === 10 && digits.startsWith("5")) return `90${digits}`;
  return digits;
}

interface AdminOverview {
  sponsors: SponsorItem[];
  announcements: Announcement[];
  specialDays: SpecialDayPost[];
  memberships: AdminSubmission[];
  scholarships: AdminSubmission[];
  contacts: AdminSubmission[];
  pledges: AdminSubmission[];
  sponsorInquiries: AdminSubmission[];
  siteSettings?: { whatsappPhone: string; phoneDisplay: string; updatedAt?: string };
  storage: { mode: string; bucket: string | null; prefix: string; error?: string | null };
}

type AdminTab = "vefat-dugun" | "uyeler" | "burslar" | "sponsorlar" | "duyurular" | "basvurular";

const PIN_SESSION_KEY = "ykd_admin_pin";
const SOUND_PREF_KEY = "ykd_admin_sound_enabled";
const POLL_INTERVAL_MS = 12_000;

function collectTrackedNotificationIds(ov: AdminOverview): Set<string> {
  const ids = new Set<string>();
  for (const m of ov.memberships || []) ids.add(`mem:${m.id}`);
  for (const s of ov.specialDays || []) {
    if (s.status === "pending") ids.add(`sd:${s.id}`);
  }
  for (const sc of ov.scholarships || []) ids.add(`sch:${sc.id}`);
  for (const p of ov.pledges || []) ids.add(`plg:${p.id}`);
  for (const sp of ov.sponsorInquiries || []) ids.add(`spi:${sp.id}`);
  for (const c of ov.contacts || []) ids.add(`cnt:${c.id}`);
  return ids;
}

export function AdminPage() {
  const { data: siteData, refresh: refreshSiteData } = useSiteData();
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_SESSION_KEY) || "");
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("uyeler");
  const [toast, setToast] = useState("");

  // Direct Admin Special Day (Vefat / Düğün) Form
  const [showNewSdForm, setShowNewSdForm] = useState(false);
  const [sdCategory, setSdCategory] = useState<"vefat" | "dugun" | "mevlid">("vefat");
  const [sdTitle, setSdTitle] = useState("");
  const [sdVillage, setSdVillage] = useState("Yağmurlu Büyükoba");
  const [sdDate, setSdDate] = useState(new Date().toISOString().slice(0, 10));
  const [sdTime, setSdTime] = useState("");
  const [sdLocation, setSdLocation] = useState("");
  const [sdPhone, setSdPhone] = useState("");
  const [sdDesc, setSdDesc] = useState("");
  const [sdImage, setSdImage] = useState<File | null>(null);
  const [sdBusy, setSdBusy] = useState(false);

  // New Sponsor Form
  const [spName, setSpName] = useState("");
  const [spSector, setSpSector] = useState("");
  const [spCity, setSpCity] = useState("Kırşehir Merkez");
  const [spPhone, setSpPhone] = useState("");
  const [spWebsite, setSpWebsite] = useState("");
  const [spTier, setSpTier] = useState<"platin" | "altin">("altin");
  const [spTagline, setSpTagline] = useState("");
  const [spLogo, setSpLogo] = useState<File | null>(null);
  const [spBusy, setSpBusy] = useState(false);

  // New Announcement Form
  const [annCategory, setAnnCategory] = useState<"Duyuru" | "Etkinlik" | "Burs" | "Taziye">("Duyuru");
  const [annTitle, setAnnTitle] = useState("");
  const [annVillage, setAnnVillage] = useState("Tüm Yağmurlu Köyleri");
  const [annDate, setAnnDate] = useState(new Date().toISOString().slice(0, 10));
  const [annExcerpt, setAnnExcerpt] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annImage, setAnnImage] = useState<File | null>(null);
  const [annBusy, setAnnBusy] = useState(false);

  // WhatsApp & Contact Hotline Settings
  const [waPhoneInput, setWaPhoneInput] = useState("");
  const [waDisplayInput, setWaDisplayInput] = useState("");
  const [waBusy, setWaBusy] = useState(false);

  // Scholarship & Member filter / form state
  const [scholarshipFilter, setScholarshipFilter] = useState<"tumu" | SubmissionStatus>("tumu");
  const [memberFilter, setMemberFilter] = useState<"tumu" | SubmissionStatus>("tumu");
  const [memberVillageFilter, setMemberVillageFilter] = useState<string>("Tümü");
  const [memberSearch, setMemberSearch] = useState("");
  const [showNewMemberForm, setShowNewMemberForm] = useState(false);
  const [memName, setMemName] = useState("");
  const [memPhone, setMemPhone] = useState("");
  const [memVillage, setMemVillage] = useState("Yağmurlu Büyükoba");
  const [memCity, setMemCity] = useState("Kırşehir");
  const [memEmail, setMemEmail] = useState("");
  const [memRole, setMemRole] = useState("Dernek Üyesi");
  const [memBusy, setMemBusy] = useState(false);
  const [deleteMemberTarget, setDeleteMemberTarget] = useState<AdminSubmission | null>(null);
  const [deleteMemberPin, setDeleteMemberPin] = useState("");
  const [deleteMemberError, setDeleteMemberError] = useState("");
  const [deleteMemberBusy, setDeleteMemberBusy] = useState(false);
  const [subBusyId, setSubBusyId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_PREF_KEY);
      return saved === null ? true : saved === "1";
    } catch {
      return true;
    }
  });
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const knownNotifIdsRef = useRef<Set<string> | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string, durationMs = 4500) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), durationMs);
  };

  const toggleSound = () => {
    unlockNotificationAudio();
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_PREF_KEY, next ? "1" : "0");
      } catch {}
      if (next) {
        playNotificationChime();
        showToast("Bildirim sesi açıldı. Yeni kayıt geldiğinde anında sesli uyarı alacaksınız.");
      } else {
        showToast("Bildirim sesi sessize alındı.");
      }
      return next;
    });
  };

  const loadOverview = async (pinToUse: string, options?: { silent?: boolean }) => {
    const silent = Boolean(options?.silent);
    if (!silent) {
      setAuthError("");
      setLoading(true);
    }
    try {
      const res = await fetch("/api/admin/overview", {
        headers: { "x-admin-pin": pinToUse.trim() },
      });
      const json = await res.json();
      if (!res.ok) {
        if (!silent) {
          sessionStorage.removeItem(PIN_SESSION_KEY);
          setUnlocked(false);
          throw new Error(json?.message || "PIN kodu hatalı.");
        }
        return;
      }
      sessionStorage.setItem(PIN_SESSION_KEY, pinToUse.trim());
      const parsedOverview = json as AdminOverview;

      // Detect brand-new incoming notifications on background polling
      const nextIds = collectTrackedNotificationIds(parsedOverview);
      if (silent && knownNotifIdsRef.current) {
        const prevIds = knownNotifIdsRef.current;
        const arrivals: string[] = [];

        const newMembers = (parsedOverview.memberships || []).filter(
          (m) => !prevIds.has(`mem:${m.id}`)
        );
        if (newMembers.length > 0) arrivals.push(`${newMembers.length} yeni üyelik`);

        const newPendingSd = (parsedOverview.specialDays || []).filter(
          (s) => s.status === "pending" && !prevIds.has(`sd:${s.id}`)
        );
        if (newPendingSd.length > 0) arrivals.push(`${newPendingSd.length} vefat/düğün onayı`);

        const newSch = (parsedOverview.scholarships || []).filter(
          (s) => !prevIds.has(`sch:${s.id}`)
        );
        if (newSch.length > 0) arrivals.push(`${newSch.length} burs başvurusu`);

        const newPledges = (parsedOverview.pledges || []).filter(
          (p) => !prevIds.has(`plg:${p.id}`)
        );
        if (newPledges.length > 0) arrivals.push(`${newPledges.length} bağış bildirimi`);

        const newSpInq = (parsedOverview.sponsorInquiries || []).filter(
          (s) => !prevIds.has(`spi:${s.id}`)
        );
        if (newSpInq.length > 0) arrivals.push(`${newSpInq.length} sponsorluk talebi`);

        const newContacts = (parsedOverview.contacts || []).filter(
          (c) => !prevIds.has(`cnt:${c.id}`)
        );
        if (newContacts.length > 0) arrivals.push(`${newContacts.length} iletişim mesajı`);

        if (arrivals.length > 0) {
          if (soundEnabledRef.current) {
            playNotificationChime();
          }
          showToast(`Yeni bildirim geldi: ${arrivals.join(", ")}`, 8500);
          const originalTitle = document.title;
          document.title = `(${arrivals.length} Yeni!) Yönetim Paneli`;
          window.setTimeout(() => {
            if (document.title.includes("Yeni!")) {
              document.title = originalTitle;
            }
          }, 10_000);
        }
      }
      knownNotifIdsRef.current = nextIds;

      setOverview(parsedOverview);
      if (!silent && parsedOverview.siteSettings) {
        setWaPhoneInput(parsedOverview.siteSettings.whatsappPhone || "");
        setWaDisplayInput(parsedOverview.siteSettings.phoneDisplay || "");
      }
      setUnlocked(true);
    } catch (err: unknown) {
      if (!silent) {
        setAuthError(err instanceof Error ? err.message : "Giriş yapılamadı.");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(PIN_SESSION_KEY);
    if (saved) {
      void loadOverview(saved);
    }
  }, []);

  // Unlock browser AudioContext on first user interaction + poll live notifications every 12s
  useEffect(() => {
    if (!unlocked || !pin.trim()) return;

    const handleGesture = () => unlockNotificationAudio();
    window.addEventListener("pointerdown", handleGesture, { passive: true });
    window.addEventListener("keydown", handleGesture, { passive: true });

    const intervalId = window.setInterval(() => {
      void loadOverview(pin, { silent: true });
    }, POLL_INTERVAL_MS);

    return () => {
      window.removeEventListener("pointerdown", handleGesture);
      window.removeEventListener("keydown", handleGesture);
      window.clearInterval(intervalId);
    };
  }, [unlocked, pin]);

  const handleLogout = () => {
    sessionStorage.removeItem(PIN_SESSION_KEY);
    knownNotifIdsRef.current = null;
    setPin("");
    setUnlocked(false);
    setOverview(null);
  };

  const handleApproveSpecialDay = async (post: SpecialDayPost) => {
    const res = await fetch(`/api/special-days/${encodeURIComponent(post.id)}/approve`, {
      method: "PATCH",
      headers: { "x-admin-pin": pin },
    });
    const json = await res.json();
    if (res.ok) {
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    }
  };

  const handleDeleteSpecialDay = async (post: SpecialDayPost) => {
    const res = await fetch(`/api/special-days/${encodeURIComponent(post.id)}`, {
      method: "DELETE",
      headers: { "x-admin-pin": pin },
    });
    const json = await res.json();
    if (res.ok) {
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    }
  };

  const handleCleanupCloud = async () => {
    const res = await fetch("/api/special-days/cleanup", {
      method: "POST",
      headers: { "x-admin-pin": pin },
    });
    const json = await res.json();
    if (res.ok) {
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    }
  };

  const handleAddSpecialDay = async (e: React.FormEvent) => {
    e.preventDefault();
    setSdBusy(true);
    try {
      const fd = new FormData();
      fd.append("category", sdCategory);
      fd.append("title", sdTitle);
      fd.append("village", sdVillage);
      fd.append("eventDate", sdDate);
      fd.append("eventTime", sdTime);
      fd.append("location", sdLocation);
      fd.append("contactPhone", sdPhone);
      fd.append("description", sdDesc);
      if (sdImage) fd.append("image", sdImage);

      const res = await fetch("/api/special-days", {
        method: "POST",
        headers: { "x-admin-pin": pin },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "İlan eklenemedi.");
      setSdTitle("");
      setSdTime("");
      setSdLocation("");
      setSdPhone("");
      setSdDesc("");
      setSdImage(null);
      setShowNewSdForm(false);
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setSdBusy(false);
    }
  };

  const handleAddSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSpBusy(true);
    try {
      const fd = new FormData();
      fd.append("name", spName);
      fd.append("sector", spSector);
      fd.append("city", spCity);
      fd.append("phone", spPhone);
      if (spWebsite.trim()) fd.append("website", spWebsite.trim());
      fd.append("tier", spTier);
      fd.append("tagline", spTagline);
      if (spLogo) fd.append("logo", spLogo);

      const res = await fetch("/api/admin/sponsors", {
        method: "POST",
        headers: { "x-admin-pin": pin },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Sponsor eklenemedi.");
      setSpName("");
      setSpSector("");
      setSpPhone("");
      setSpWebsite("");
      setSpTagline("");
      setSpLogo(null);
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setSpBusy(false);
    }
  };

  const handleToggleSponsorShowcase = async (sp: SponsorItem) => {
    const nextTier: SponsorItem["tier"] = sp.tier === "platin" ? "altin" : "platin";
    setSubBusyId(sp.id);
    try {
      const res = await fetch(`/api/admin/sponsors/${encodeURIComponent(sp.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": pin,
        },
        body: JSON.stringify({ tier: nextTier }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Sponsor güncellenemedi.");
      showToast(json.message || "Sponsor yayın alanı güncellendi.");
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Sponsor güncellenemedi.");
    } finally {
      setSubBusyId(null);
    }
  };

  const handleDeleteSponsor = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/sponsors/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-pin": pin },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Sponsor silinemedi.");
      showToast(json.message || "Sponsor kaldırıldı.");
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Sponsor silinemedi.");
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnBusy(true);
    try {
      const fd = new FormData();
      fd.append("category", annCategory);
      fd.append("title", annTitle);
      fd.append("village", annVillage);
      fd.append("date", annDate);
      fd.append("excerpt", annExcerpt);
      fd.append("content", annContent);
      if (annImage) fd.append("image", annImage);

      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "x-admin-pin": pin },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Duyuru eklenemedi.");
      setAnnTitle("");
      setAnnExcerpt("");
      setAnnContent("");
      setAnnImage(null);
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setAnnBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-pin": pin },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Duyuru silinemedi.");
      showToast(json.message || "Duyuru kaldırıldı.");
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Duyuru silinemedi.");
    }
  };

  const handleSaveWhatsappSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": pin,
        },
        body: JSON.stringify({
          whatsappPhone: waPhoneInput,
          phoneDisplay: waDisplayInput,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Ayarlar kaydedilemedi.");
      showToast(json.message);
      await Promise.all([loadOverview(pin), refreshSiteData()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setWaBusy(false);
    }
  };

  const handleUpdateSubmissionStatus = async (
    type: AdminSubmission["type"],
    id: string,
    status: SubmissionStatus
  ) => {
    setSubBusyId(id);
    try {
      const res = await fetch(
        `/api/admin/submissions/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-admin-pin": pin,
          },
          body: JSON.stringify({ status }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Durum güncellenemedi.");
      showToast(`Başvuru durumu "${STATUS_META[status].label}" olarak güncellendi.`);
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setSubBusyId(null);
    }
  };

  const handleDeleteSubmission = async (type: AdminSubmission["type"], id: string) => {
    setSubBusyId(id);
    try {
      const res = await fetch(
        `/api/admin/submissions/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: { "x-admin-pin": pin },
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Kayıt silinemedi.");
      showToast(json.message || "Kayıt silindi.");
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setSubBusyId(null);
    }
  };

  const exportScholarshipsCsv = () => {
    if (!overview) return;
    const rows = [
      [
        "Referans",
        "Tarih",
        "Durum",
        "Öğrenci Ad Soyad",
        "Telefon",
        "E-posta",
        "Köy",
        "Üniversite",
        "Bölüm",
        "Sınıf",
        "Başvuru Metni",
      ],
      ...overview.scholarships.map((s) => {
        const st = (s.status || "yeni") as SubmissionStatus;
        return [
          s.referenceCode,
          s.createdAt.slice(0, 10),
          STATUS_META[st]?.label || st,
          String(s.payload.studentName || ""),
          String(s.payload.phone || ""),
          String(s.payload.email || ""),
          String(s.payload.village || ""),
          String(s.payload.university || ""),
          String(s.payload.department || ""),
          String(s.payload.grade || ""),
          String(s.payload.statement || "").replace(/\r?\n/g, " "),
        ];
      }),
    ];
    const csv =
      "\uFEFF" +
      rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yagmurlu-burs-basvurulari-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPledgesCsv = () => {
    if (!overview) return;
    const rows = [
      ["Takip Kodu", "Tarih", "Durum", "Bağışçı Ad Soyad", "Telefon", "Fon", "Tutar (TL)", "Düzenli"],
      ...overview.pledges.map((p) => {
        const st = (p.status || "yeni") === "onaylandi" ? "Ödeme Onaylandı" : "Havale Bekliyor";
        return [
          p.referenceCode,
          p.createdAt.slice(0, 10),
          st,
          String(p.payload.donorName || ""),
          String(p.payload.phone || ""),
          FUND_LABELS[String(p.payload.fundType || "")] || String(p.payload.fundType || ""),
          String(p.payload.amount || 0),
          p.payload.recurring ? "Evet (Aylık)" : "Tek Seferlik",
        ];
      }),
    ];
    const csv =
      "\uFEFF" +
      rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yagmurlu-bagis-bildirimleri-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteMemberTarget) return;
    const enteredPin = deleteMemberPin.trim();
    if (!enteredPin) {
      setDeleteMemberError("Lütfen yönetim paneli şifresini (PIN) giriniz.");
      return;
    }

    setDeleteMemberBusy(true);
    setDeleteMemberError("");
    try {
      const res = await fetch(
        `/api/admin/submissions/membership/${encodeURIComponent(deleteMemberTarget.id)}`,
        {
          method: "DELETE",
          headers: { "x-admin-pin": enteredPin },
        }
      );
      const json = await res.json();
      if (res.status === 401) {
        setDeleteMemberError("Panel şifresi (PIN) hatalı. Üye silinmedi.");
        return;
      }
      if (!res.ok) {
        setDeleteMemberError(json?.message || "Üye kaydı silinemedi.");
        return;
      }
      const deletedName = String(deleteMemberTarget.payload.fullName || "Üye");
      const deletedCode = String(
        deleteMemberTarget.payload.memberNo || deleteMemberTarget.referenceCode
      );
      setDeleteMemberTarget(null);
      setDeleteMemberPin("");
      showToast(`${deletedName} (${deletedCode}) kaydı şifre onayıyla kalıcı olarak silindi.`);
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      setDeleteMemberError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setDeleteMemberBusy(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemBusy(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": pin,
        },
        body: JSON.stringify({
          fullName: memName,
          phone: memPhone,
          village: memVillage,
          city: memCity,
          email: memEmail,
          rolePreference: memRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Üye kaydedilemedi.");
      showToast(json.message || "Üye listeye eklendi.");
      setMemName("");
      setMemPhone("");
      setMemEmail("");
      setShowNewMemberForm(false);
      await loadOverview(pin);
      void refreshSiteData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hata oluştu.");
    } finally {
      setMemBusy(false);
    }
  };

  const exportMembersCsv = () => {
    if (!overview) return;
    const rows = [
      ["Üye No", "Kayıt Tarihi", "Durum", "Ad Soyad", "Telefon", "Köy", "Şehir / Ülke", "Rol", "E-posta"],
      ...overview.memberships.map((m) => {
        const st = (m.status || "yeni") as SubmissionStatus;
        return [
          String(m.payload.memberNo || m.referenceCode),
          m.createdAt.slice(0, 10),
          STATUS_META[st]?.label || st,
          String(m.payload.fullName || ""),
          String(m.payload.phone || ""),
          String(m.payload.village || ""),
          String(m.payload.city || ""),
          String(m.payload.rolePreference || ""),
          String(m.payload.email || ""),
        ];
      }),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yagmurlu-uyeler-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-slate-900/10 bg-white p-8 text-center shadow-xl">
          <div className="flex justify-center">
            <BrandLogo size={72} />
          </div>
          <p className="mt-5 font-mono text-xs font-bold tracking-widest text-[#0369A1] uppercase">
            DERNEK YÖNETİM PANELİ
          </p>
          <h1 className="font-editorial mt-1.5 text-2xl font-bold text-slate-950">
            Yönetici Girişi
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Vefat/düğün onayları, sponsor ve duyuru yönetimi için yönetici PIN kodunuzu giriniz.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadOverview(pin);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-login-pin" className="visually-hidden">
                Yönetici PIN Kodu
              </label>
              <input
                id="admin-login-pin"
                type="password"
                inputMode="numeric"
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Yönetici PIN kodu"
                className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-center font-mono text-lg tracking-[0.25em] text-slate-950"
              />
            </div>

            {authError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] text-sm font-semibold text-white transition-colors hover:bg-[#0284C7] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Panele Giriş Yap
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingSpecialDays = overview?.specialDays.filter((s) => s.status === "pending") || [];
  const approvedSpecialDays = overview?.specialDays.filter((s) => s.status === "approved") || [];
  const scholarships = overview?.scholarships || [];
  const newScholarshipsCount = scholarships.filter((s) => (s.status || "yeni") === "yeni").length;
  const reviewingScholarshipsCount = scholarships.filter((s) => s.status === "inceleniyor").length;
  const approvedScholarshipsCount = scholarships.filter((s) => s.status === "onaylandi").length;
  const filteredScholarships =
    scholarshipFilter === "tumu"
      ? scholarships
      : scholarships.filter((s) => (s.status || "yeni") === scholarshipFilter);

  const memberships = overview?.memberships || [];
  const approvedMembersCount = memberships.filter((m) => m.status === "onaylandi").length;
  const newMembersCount = memberships.filter((m) => (m.status || "yeni") === "yeni").length;
  const reviewingMembersCount = memberships.filter((m) => m.status === "inceleniyor").length;

  const newPledgesCount = (overview?.pledges || []).filter(
    (p) => (p.status || "yeni") === "yeni"
  ).length;
  const newSponsorInquiriesCount = (overview?.sponsorInquiries || []).filter(
    (s) => (s.status || "yeni") === "yeni"
  ).length;
  const newContactsCount = (overview?.contacts || []).filter(
    (c) => (c.status || "yeni") === "yeni"
  ).length;
  const newBasvurularCount = newPledgesCount + newSponsorInquiriesCount + newContactsCount;
  const normalizedMemberSearch = memberSearch.trim().toLocaleLowerCase("tr-TR");
  const filteredMembers = memberships.filter((m) => {
    const st = (m.status || "yeni") as SubmissionStatus;
    if (memberFilter !== "tumu" && st !== memberFilter) return false;
    const village = String(m.payload.village || "");
    if (memberVillageFilter !== "Tümü" && village !== memberVillageFilter) return false;
    if (normalizedMemberSearch) {
      const hay = [
        m.referenceCode,
        String(m.payload.fullName || ""),
        String(m.payload.phone || ""),
        village,
        String(m.payload.city || ""),
        String(m.payload.email || ""),
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");
      if (!hay.includes(normalizedMemberSearch)) return false;
    }
    return true;
  });

  return (
    <div className="min-h-[80vh] pb-20">
      {/* Clean Top Admin Bar */}
      <section className="border-b border-slate-900/10 bg-[#0C161F] py-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <BrandLogo size={50} />
            <div>
              {overview?.storage.mode === "gcs" ? (
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-300 uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  GOOGLE CLOUD STORAGE AKTİF • {overview.storage.bucket}
                </p>
              ) : (
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-300 uppercase">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  GEÇİCİ YEREL DİSK MODU • GCS ANAHTARI EKSİK
                </p>
              )}
              <h1 className="font-editorial text-2xl font-bold text-white">
                Yağmurlu Köyleri Yönetim Paneli
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              title={
                soundEnabled
                  ? "Anlık bildirim sesi açık (kapatmak için tıklayın)"
                  : "Bildirim sesi kapalı (açmak için tıklayın)"
              }
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                soundEnabled
                  ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                  : "border-white/18 bg-white/8 text-slate-300 hover:bg-white/15"
              }`}
            >
              {soundEnabled ? (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
                  Ses Açık
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                  Ses Kapalı
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void loadOverview(pin)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Yenile
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-slate-950 hover:bg-slate-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
        </div>

        {overview && overview.storage.mode !== "gcs" && (
          <div className="mx-auto mt-5 max-w-7xl px-4 sm:px-6">
            <div className="flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-xs leading-relaxed text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-bold text-amber-200">
                  Dikkat: Kalıcı Bulut Kaydı (Google Cloud Storage) şu an bağlı değil!
                </p>
                <p className="mt-0.5 text-amber-100/90">
                  Şu an yapılan duyuru, sponsor ve üye kayıtları sunucunun geçici diskine yazılıyor
                  ve yeni bir site güncellemesinde (deploy) sıfırlanır. Kalıcı kayıt için Dokploy
                  Environment bölümüne <code className="font-mono font-bold text-white">GCP_SERVICE_ACCOUNT_JSON</code>{" "}
                  değişkenini ekleyip yeniden başlatın.
                  {overview.storage.error ? ` (${overview.storage.error})` : ""}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Clean Single-Row 6-Tab Bar (Desktop Single Row + Vivid Pending Alerts) */}
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap gap-2 lg:flex-nowrap lg:items-center" role="tablist">
            {[
              {
                id: "uyeler" as const,
                label: "Mevcut Üyeler",
                icon: Users,
                badge: memberships.length,
                pendingCount: newMembersCount,
              },
              {
                id: "vefat-dugun" as const,
                label: "Vefat & Düğün",
                icon: Clock,
                badge: pendingSpecialDays.length,
                pendingCount: pendingSpecialDays.length,
              },
              {
                id: "burslar" as const,
                label: "Burs Başvuruları",
                icon: GraduationCap,
                badge: scholarships.length,
                pendingCount: newScholarshipsCount,
              },
              {
                id: "sponsorlar" as const,
                label: "Sponsor Yönetimi",
                icon: Award,
                badge: overview?.sponsors.length || 0,
                pendingCount: 0,
              },
              {
                id: "duyurular" as const,
                label: "Duyuru Yönetimi",
                icon: Megaphone,
                badge: overview?.announcements.length || 0,
                pendingCount: 0,
              },
              {
                id: "basvurular" as const,
                label: "Bağış & Ayarlar",
                icon: Bell,
                badge:
                  (overview?.pledges.length || 0) +
                  (overview?.sponsorInquiries.length || 0) +
                  (overview?.contacts.length || 0),
                pendingCount: newBasvurularCount,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const hasNew = tab.pendingCount > 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-all lg:flex-1 xl:gap-2 xl:px-4 xl:text-[13px] ${
                    active
                      ? "bg-[#00AEEF] text-slate-950 shadow-md"
                      : hasNew
                        ? "border border-amber-400/80 bg-gradient-to-r from-amber-500/30 to-orange-500/25 text-amber-100 shadow-[0_0_22px_rgba(245,158,11,0.32)] hover:from-amber-500/40 hover:to-orange-500/35"
                        : "border border-white/15 bg-white/8 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  {hasNew && (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 animate-pulse rounded-full ${
                        active ? "bg-amber-950" : "bg-amber-400"
                      }`}
                    />
                  )}
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                      hasNew
                        ? "bg-amber-400 text-slate-950 shadow-sm"
                        : active
                          ? "bg-slate-950/15 text-slate-950"
                          : "bg-white/15 text-white"
                    }`}
                  >
                    {hasNew ? `+${tab.pendingCount}` : tab.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toast && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {toast}
          </div>
        </div>
      )}

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        {/* TAB 1: VEFAT & DÜĞÜN ONAY */}
        {activeTab === "vefat-dugun" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-slate-950">
                  Vefat &amp; Düğün İlanları Yönetimi
                </h2>
                <p className="text-sm text-slate-600">
                  Yönetici olarak doğrudan onaylı ilan ekleyebilir veya bekleyenleri onaylayabilirsiniz.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewSdForm((v) => !v)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0284C7] px-5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {showNewSdForm ? "Formu Kapat" : "Yeni Vefat / Düğün İlanı Ekle"}
                </button>
                <button
                  type="button"
                  onClick={handleCleanupCloud}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Süresi Dolanları Buluttan Temizle
                </button>
              </div>
            </div>

            {showNewSdForm && (
              <div className="rounded-3xl border border-[#0284C7]/25 bg-white p-6 shadow-md sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/8 pb-4">
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-slate-950">
                      Yönetici Olarak Doğrudan İlan Yayınla
                    </h3>
                    <p className="text-xs text-slate-500">
                      Onay beklemeden doğrudan Ana Sayfa ve Vefat &amp; Düğün panosunda yayınlanır.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "vefat" as const, label: "Vefat / Cenaze" },
                      { id: "dugun" as const, label: "Düğün / Nişan" },
                      { id: "mevlid" as const, label: "Sünnet / Mevlid" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSdCategory(opt.id)}
                        className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-all ${
                          sdCategory === opt.id
                            ? opt.id === "vefat"
                              ? "bg-[#0E151D] text-white"
                              : opt.id === "dugun"
                                ? "bg-[#B45309] text-white"
                                : "bg-teal-700 text-white"
                            : "border border-slate-900/12 bg-[#FAF9F6] text-slate-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAddSpecialDay} className="mt-5 grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="adm-sd-title" className="block text-xs font-semibold text-slate-800">
                      {sdCategory === "vefat" ? "Merhum / Merhume Adı *" : "Başlık / Aile Adı *"}
                    </label>
                    <input
                      id="adm-sd-title"
                      type="text"
                      required
                      minLength={4}
                      value={sdTitle}
                      onChange={(e) => setSdTitle(e.target.value)}
                      placeholder={
                        sdCategory === "vefat"
                          ? "Örn. Merhum Mehmet Kaya"
                          : "Örn. Fatma & Ali Düğün Davetiyesi"
                      }
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sd-village" className="block text-xs font-semibold text-slate-800">
                      Köyümüz *
                    </label>
                    <select
                      id="adm-sd-village"
                      value={sdVillage}
                      onChange={(e) => setSdVillage(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {siteData.villages.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} ({v.district})
                        </option>
                      ))}
                      <option value="Tüm Yağmurlu Köyleri">Tüm Yağmurlu Köyleri</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-sd-date" className="block text-xs font-semibold text-slate-800">
                      Tarih *
                    </label>
                    <input
                      id="adm-sd-date"
                      type="date"
                      required
                      value={sdDate}
                      onChange={(e) => setSdDate(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sd-time" className="block text-xs font-semibold text-slate-800">
                      {sdCategory === "vefat" ? "Namaz Vakti / Saat *" : "Saat *"}
                    </label>
                    <input
                      id="adm-sd-time"
                      type="text"
                      required
                      value={sdTime}
                      onChange={(e) => setSdTime(e.target.value)}
                      placeholder={sdCategory === "vefat" ? "Öğle Namazı" : "19:00"}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sd-loc" className="block text-xs font-semibold text-slate-800">
                      {sdCategory === "vefat" ? "Cami & Mezarlık / Taziye Yeri *" : "Salon / Adres *"}
                    </label>
                    <input
                      id="adm-sd-loc"
                      type="text"
                      required
                      value={sdLocation}
                      onChange={(e) => setSdLocation(e.target.value)}
                      placeholder="Örn. Ali Çam Camii — Yağmurlu Büyükoba"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sd-phone" className="block text-xs font-semibold text-slate-800">
                      Yakın / İletişim Telefonu (Opsiyonel)
                    </label>
                    <input
                      id="adm-sd-phone"
                      type="tel"
                      value={sdPhone}
                      onChange={(e) => setSdPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="adm-sd-desc" className="block text-xs font-semibold text-slate-800">
                      Açıklama / Taziye veya Davet Metni *
                    </label>
                    <textarea
                      id="adm-sd-desc"
                      rows={3}
                      required
                      minLength={10}
                      value={sdDesc}
                      onChange={(e) => setSdDesc(e.target.value)}
                      placeholder="Detaylı bilgi..."
                      className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="adm-sd-img" className="block text-xs font-semibold text-slate-800">
                      Fotoğraf veya Davetiye Görseli (JPG / PNG / WEBP — Opsiyonel)
                    </label>
                    <input
                      id="adm-sd-img"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setSdImage(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-xl border border-slate-300 bg-[#FAF9F6] p-2.5 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2.5 md:col-span-2">
                    <button
                      type="button"
                      onClick={() => setShowNewSdForm(false)}
                      className="inline-flex h-11 items-center rounded-full border border-slate-900/14 px-5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      disabled={sdBusy}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0C161F] px-6 text-xs font-semibold text-white hover:bg-[#0284C7] disabled:opacity-60"
                    >
                      {sdBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                      İlanı Doğrudan Yayınla
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div>
              <h3 className="font-editorial text-xl font-bold text-slate-950">
                Onay Bekleyenler ({pendingSpecialDays.length})
              </h3>
            </div>

            {pendingSpecialDays.length === 0 ? (
              <div className="rounded-3xl border border-slate-900/10 bg-white p-8 text-center text-sm text-slate-600">
                Şu an onay bekleyen yeni paylaşım bulunmuyor.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {pendingSpecialDays.map((post) => (
                  <SpecialDayCard
                    key={post.id}
                    post={post}
                    onApprove={handleApproveSpecialDay}
                    onDelete={handleDeleteSpecialDay}
                    showDelete
                  />
                ))}
              </div>
            )}

            <div className="border-t border-slate-900/10 pt-8">
              <h3 className="font-editorial text-xl font-bold text-slate-950">
                Yayındaki İlanlar ({approvedSpecialDays.length})
              </h3>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {approvedSpecialDays.map((post) => (
                  <SpecialDayCard
                    key={post.id}
                    post={post}
                    onDelete={handleDeleteSpecialDay}
                    showDelete
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SPONSOR EKLE / YÖNET */}
        {activeTab === "sponsorlar" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm">
                <h2 className="font-editorial flex items-center gap-2 text-xl font-bold text-slate-950">
                  <Plus className="h-5 w-5 text-[#0284C7]" />
                  Yeni Sponsor Ekle
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Eklediğiniz firma anında kayar logo şeridinde ve sponsor vitrininde görünür.
                </p>

                <form onSubmit={handleAddSponsor} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="adm-sp-name" className="block text-xs font-semibold text-slate-800">
                      Firma Adı *
                    </label>
                    <input
                      id="adm-sp-name"
                      type="text"
                      required
                      value={spName}
                      onChange={(e) => setSpName(e.target.value)}
                      placeholder="Örn. Bozkır İnşaat"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adm-sp-sector" className="block text-xs font-semibold text-slate-800">
                        Sektör *
                      </label>
                      <input
                        id="adm-sp-sector"
                        type="text"
                        required
                        value={spSector}
                        onChange={(e) => setSpSector(e.target.value)}
                        placeholder="İnşaat / Gıda..."
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-sp-city" className="block text-xs font-semibold text-slate-800">
                        Şehir
                      </label>
                      <input
                        id="adm-sp-city"
                        type="text"
                        value={spCity}
                        onChange={(e) => setSpCity(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="adm-sp-phone" className="block text-xs font-semibold text-slate-800">
                      Telefon (Opsiyonel)
                    </label>
                    <input
                      id="adm-sp-phone"
                      type="tel"
                      value={spPhone}
                      onChange={(e) => setSpPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <fieldset>
                    <legend className="block text-xs font-semibold text-slate-800">
                      Yayın Alanı (Nerede Görünsün?) *
                    </legend>
                    <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                      <label
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                          spTier === "platin"
                            ? "border-[#0284C7] bg-[#0284C7]/8"
                            : "border-slate-200 bg-[#FAF9F6] hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="adm-sp-tier"
                          value="platin"
                          checked={spTier === "platin"}
                          onChange={() => setSpTier("platin")}
                          className="mt-0.5 h-4 w-4 accent-[#0284C7]"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Öne Çıkan Sponsor Vitrini
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                            Ana sayfa büyük görsel kart + kayar şerit + rehber
                          </p>
                        </div>
                      </label>
                      <label
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                          spTier === "altin"
                            ? "border-[#0284C7] bg-[#0284C7]/8"
                            : "border-slate-200 bg-[#FAF9F6] hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="adm-sp-tier"
                          value="altin"
                          checked={spTier === "altin"}
                          onChange={() => setSpTier("altin")}
                          className="mt-0.5 h-4 w-4 accent-[#0284C7]"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Kayar Şerit &amp; Rehber
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                            Üst kayar logo şeridi ve Sponsorlar sayfası
                          </p>
                        </div>
                      </label>
                    </div>
                  </fieldset>
                  <div>
                    <label htmlFor="adm-sp-tag" className="block text-xs font-semibold text-slate-800">
                      Kısa Slogan / Açıklama
                    </label>
                    <input
                      id="adm-sp-tag"
                      type="text"
                      value={spTagline}
                      onChange={(e) => setSpTagline(e.target.value)}
                      placeholder="Derneğimizin değerli destekçisi..."
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sp-web" className="block text-xs font-semibold text-slate-800">
                      Web Sitesi (Opsiyonel)
                    </label>
                    <input
                      id="adm-sp-web"
                      type="url"
                      value={spWebsite}
                      onChange={(e) => setSpWebsite(e.target.value)}
                      placeholder="https://ornekfirma.com"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-sp-logo" className="block text-xs font-semibold text-slate-800">
                      Firma Logosu (PNG / JPG / WEBP — Opsiyonel)
                    </label>
                    <input
                      id="adm-sp-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setSpLogo(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-xl border border-slate-300 bg-[#FAF9F6] p-2 text-xs"
                    />
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      İdeal oran: Yatay <strong className="font-mono">400×100 px</strong> (şeffaf PNG/WEBP).
                      Yüklenen tüm logolar kayar şeritte otomatik olarak standart{" "}
                      <strong className="font-mono">196×44 px</strong> çerçeveye orantılı sığdırılır.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={spBusy}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] text-sm font-semibold text-white hover:bg-[#0369A1] disabled:opacity-60"
                  >
                    {spBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Sponsoru Ekle &amp; Yayınla
                  </button>
                </form>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-editorial text-xl font-bold text-slate-950">
                Yayındaki Sponsorlar ({overview?.sponsors.length || 0})
              </h2>
              {overview?.sponsors.map((sp) => {
                const isShowcase = sp.tier === "platin";
                const busy = subBusyId === sp.id;
                return (
                  <div
                    key={sp.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white p-4 shadow-sm"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      {sp.logoDark ? (
                        <div className="flex h-11 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-900/8 bg-[#FAF9F6] px-2">
                          <img
                            src={sp.logoDark}
                            alt={sp.name}
                            className="h-auto max-h-9 w-auto max-w-full object-contain"
                          />
                        </div>
                      ) : (
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-white"
                          style={{ background: sp.accentTo }}
                        >
                          {sp.shortMark}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-slate-950">{sp.name}</p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isShowcase
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isShowcase ? "Öne Çıkan Vitrin" : "Kayar Şerit"}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-500">{sp.sector}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!sp.available && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleToggleSponsorShowcase(sp)}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            isShowcase
                              ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                              : "border border-sky-200 bg-sky-50 text-[#0369A1] hover:bg-[#0284C7] hover:text-white"
                          }`}
                        >
                          <Award className="h-3.5 w-3.5" />
                          {isShowcase ? "Vitrinden Çıkar" : "Vitrine Al"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteSponsor(sp.id)}
                        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Sil
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: DUYURU EKLE / YÖNET */}
        {activeTab === "duyurular" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm">
                <h2 className="font-editorial flex items-center gap-2 text-xl font-bold text-slate-950">
                  <Bell className="h-5 w-5 text-[#0284C7]" />
                  Yeni Duyuru Yayınla
                </h2>
                <form onSubmit={handleAddAnnouncement} className="mt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adm-ann-cat" className="block text-xs font-semibold text-slate-800">
                        Kategori
                      </label>
                      <select
                        id="adm-ann-cat"
                        value={annCategory}
                        onChange={(e) => setAnnCategory(e.target.value as typeof annCategory)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      >
                        <option value="Duyuru">Duyuru</option>
                        <option value="Etkinlik">Etkinlik</option>
                        <option value="Burs">Burs</option>
                        <option value="Taziye">Taziye</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="adm-ann-date" className="block text-xs font-semibold text-slate-800">
                        Tarih
                      </label>
                      <input
                        id="adm-ann-date"
                        type="date"
                        value={annDate}
                        onChange={(e) => setAnnDate(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="adm-ann-village" className="block text-xs font-semibold text-slate-800">
                      İlgili Köy / Bölge
                    </label>
                    <select
                      id="adm-ann-village"
                      value={annVillage}
                      onChange={(e) => setAnnVillage(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="Tüm Yağmurlu Köyleri">Tüm Yağmurlu Köyleri</option>
                      {siteData.villages.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                      <option value="Kırşehir Merkez">Kırşehir Merkez</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-ann-title" className="block text-xs font-semibold text-slate-800">
                      Duyuru Başlığı *
                    </label>
                    <input
                      id="adm-ann-title"
                      type="text"
                      required
                      minLength={4}
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      placeholder="Örn. 1 Ağustos 2027 Şenlik Hazırlık Toplantısı"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ann-exc" className="block text-xs font-semibold text-slate-800">
                      Kısa Özet *
                    </label>
                    <textarea
                      id="adm-ann-exc"
                      rows={2}
                      required
                      minLength={10}
                      value={annExcerpt}
                      onChange={(e) => setAnnExcerpt(e.target.value)}
                      placeholder="Kart üzerinde görünecek 1-2 cümlelik özet..."
                      className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ann-body" className="block text-xs font-semibold text-slate-800">
                      Detaylı Metin (İsteğe Bağlı)
                    </label>
                    <textarea
                      id="adm-ann-body"
                      rows={4}
                      value={annContent}
                      onChange={(e) => setAnnContent(e.target.value)}
                      placeholder="Duyurunun tam metni..."
                      className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ann-img" className="block text-xs font-semibold text-slate-800">
                      Kapak Fotoğrafı (Opsiyonel)
                    </label>
                    <input
                      id="adm-ann-img"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setAnnImage(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-xl border border-slate-300 bg-[#FAF9F6] p-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={annBusy}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] text-sm font-semibold text-white hover:bg-[#0284C7] disabled:opacity-60"
                  >
                    {annBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Duyuruyu Yayınla
                  </button>
                </form>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-editorial text-xl font-bold text-slate-950">
                Yayındaki Duyurular ({overview?.announcements.length || 0})
              </h2>
              {overview?.announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-900/10 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-[#0284C7]/12 px-2.5 py-0.5 font-semibold text-[#0369A1]">
                        {ann.category}
                      </span>
                      <span className="font-mono text-slate-500">{formatTurkishDate(ann.date)}</span>
                      <span className="text-slate-500">• {ann.village}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-slate-950">{ann.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ann.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAnnouncement(ann.id)}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Sil
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1B: MEVCUT ÜYELER & ÜYELİK YÖNETİMİ */}
        {activeTab === "uyeler" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-slate-950">
                  Mevcut Üyeler &amp; Üyelik Kayıtları ({memberships.length})
                </h2>
                <p className="text-sm text-slate-600">
                  Siteden yapılan tüm üyelik başvurularını ve mevcut dernek üyelerini görüntüleyin,
                  onaylayın veya manuel üye ekleyin.
                </p>
              </div>
              <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={() => setShowNewMemberForm((v) => !v)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#0284C7] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1] sm:px-5"
                >
                  <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {showNewMemberForm ? "Formu Kapat" : "Üye Ekle"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={exportMembersCsv}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#0C161F] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7] sm:px-5"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Excel / CSV İndir</span>
                </button>
              </div>
            </div>

            {/* Summary KPI Cards (Compact 2x2 on Mobile, 4-Column on Desktop) */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <div className="rounded-2xl border border-slate-900/10 bg-white p-3.5 shadow-sm sm:p-5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase sm:text-[11px]">
                  Toplam Üye
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-950 sm:text-3xl">
                  {memberships.length}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 sm:p-5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-700 uppercase sm:text-[11px]">
                  Onaylı Üye
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 sm:text-3xl">
                  {approvedMembersCount}
                </p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 sm:p-5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#0369A1] uppercase sm:text-[11px]">
                  Yeni Başvuru
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-950 sm:text-3xl">
                  {newMembersCount}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 sm:p-5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-amber-800 uppercase sm:text-[11px]">
                  İnceleniyor
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-amber-950 sm:text-3xl">
                  {reviewingMembersCount}
                </p>
              </div>
            </div>

            {/* Direct Manual Member Add Form */}
            {showNewMemberForm && (
              <form
                onSubmit={handleAddMember}
                className="rounded-3xl border border-[#0284C7]/25 bg-white p-6 shadow-md sm:p-7"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-slate-950">
                      Dernek Defterinden Mevcut Üye Ekle
                    </h3>
                    <p className="text-xs text-slate-500">
                      Eklenen üye doğrudan &ldquo;Onaylandı&rdquo; durumuyla Google Cloud Storage&apos;a
                      kalıcı olarak kaydedilir.
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Ad Soyad *
                    </label>
                    <input
                      type="text"
                      required
                      value={memName}
                      onChange={(e) => setMemName(e.target.value)}
                      placeholder="Örn: Ahmet Yılmaz"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Telefon *
                    </label>
                    <input
                      type="tel"
                      required
                      value={memPhone}
                      onChange={(e) => setMemPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 font-mono text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Köy</label>
                    <select
                      value={memVillage}
                      onChange={(e) => setMemVillage(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 text-sm text-slate-900"
                    >
                      {siteData.villages.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                      <option value="Diğer / Hemşehri">Diğer / Hemşehri</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Yaşadığı Şehir ve Ülke
                    </label>
                    <input
                      type="text"
                      value={memCity}
                      onChange={(e) => setMemCity(e.target.value)}
                      placeholder="Kırşehir / Ankara / Almanya..."
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      E-posta (Opsiyonel)
                    </label>
                    <input
                      type="email"
                      value={memEmail}
                      onChange={(e) => setMemEmail(e.target.value)}
                      placeholder="ornek@eposta.com"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Üyelik Türü / Rol
                    </label>
                    <select
                      value={memRole}
                      onChange={(e) => setMemRole(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 text-sm text-slate-900"
                    >
                      <option value="Dernek Üyesi">Dernek Üyesi</option>
                      <option value="Onur Üyesi">Onur Üyesi</option>
                    </select>
                  </div>
                </div>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowNewMemberForm(false)}
                    className="inline-flex min-h-[42px] items-center rounded-full border border-slate-300 px-5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={memBusy}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-600 px-6 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {memBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Üyeyi Kalıcı Kaydet
                  </button>
                </div>
              </form>
            )}

            {/* Search & Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-900/10 bg-white p-3.5 shadow-sm sm:p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="grid flex-1 gap-2.5 sm:grid-cols-12">
                <div className="relative sm:col-span-7 lg:col-span-8">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Ad soyad, telefon, şehir/ülke veya üye no ara..."
                    className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-[#FAF9F6] pr-4 pl-10 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <select
                  value={memberVillageFilter}
                  onChange={(e) => setMemberVillageFilter(e.target.value)}
                  aria-label="Köye göre filtrele"
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 text-xs font-semibold text-slate-700 sm:col-span-5 lg:col-span-4"
                >
                  <option value="Tümü">Tüm Köyler</option>
                  {siteData.villages.map((v) => (
                    <option key={v.id} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {(
                  [
                    { id: "tumu", label: "Tümü" },
                    { id: "onaylandi", label: "Onaylı" },
                    { id: "yeni", label: "Yeni" },
                    { id: "inceleniyor", label: "İnceleniyor" },
                    { id: "reddedildi", label: "Reddedildi" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMemberFilter(f.id)}
                    className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors sm:min-h-[38px] sm:px-3.5 ${
                      memberFilter === f.id
                        ? "bg-[#0C161F] text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Members List (App-Grade Cards on Mobile/Tablet, Full Table on Desktop) */}
            {filteredMembers.length === 0 ? (
              <div className="rounded-3xl border border-slate-900/10 bg-white p-10 text-center">
                <Users className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  {memberships.length === 0
                    ? "Henüz kayıtlı üye bulunmuyor."
                    : "Seçili filtre veya arama kriterine uygun üye bulunamadı."}
                </p>
                {memberships.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNewMemberForm(true)}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#0284C7] px-5 text-xs font-semibold text-white hover:bg-[#0369A1]"
                  >
                    <UserPlus className="h-4 w-4" />
                    İlk Üyeyi Manuel Ekle
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile & Tablet Card Stack (Zero Horizontal Cutoff) */}
                <div className="space-y-3 lg:hidden">
                  {filteredMembers.map((m) => {
                    const st = (m.status || "yeni") as SubmissionStatus;
                    const meta = STATUS_META[st] || STATUS_META.yeni;
                    const phoneStr = String(m.payload.phone || "");
                    const digits = phoneStr.replace(/\D+/g, "");
                    const waNum =
                      digits.length === 11 && digits.startsWith("0")
                        ? `9${digits}`
                        : digits.length === 10 && digits.startsWith("5")
                          ? `90${digits}`
                          : digits;
                    const busy = subBusyId === m.id;
                    const memberNo = String(m.payload.memberNo || m.referenceCode);

                    return (
                      <article
                        key={m.id}
                        className="rounded-2xl border border-slate-900/10 bg-white p-4 shadow-sm"
                      >
                        {/* Top Row: Member No + Date + Status */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-[#0284C7]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#0369A1]">
                              {memberNo}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {formatTurkishDate(m.createdAt.slice(0, 10))}
                            </span>
                          </div>
                          <span
                            className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.badgeClass}`}
                          >
                            {st === "onaylandi" ? "Onaylı Üye" : meta.label}
                          </span>
                        </div>

                        {/* Identity */}
                        <div className="mt-3">
                          <h3 className="text-base font-bold text-slate-950">
                            {String(m.payload.fullName || "")}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {String(m.payload.rolePreference || "Dernek Üyesi")}
                          </p>
                        </div>

                        {/* Details Box */}
                        <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl bg-[#FAF9F6] p-3 text-xs">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                              Köy / Konum
                            </p>
                            <p className="mt-0.5 truncate font-semibold text-slate-800">
                              {String(m.payload.village || "—")}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {String(m.payload.city || "—")}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                              Telefon
                            </p>
                            <p className="mt-0.5 truncate font-mono font-semibold text-slate-800">
                              {phoneStr || "—"}
                            </p>
                          </div>
                          {m.payload.email ? (
                            <div className="col-span-2 min-w-0 border-t border-slate-200/70 pt-2">
                              <p className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                                E-posta
                              </p>
                              <a
                                href={`mailto:${String(m.payload.email)}`}
                                className="mt-0.5 inline-flex max-w-full items-center gap-1.5 font-medium text-[#0369A1] hover:underline"
                              >
                                <Mail className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{String(m.payload.email)}</span>
                              </a>
                            </div>
                          ) : null}
                        </div>

                        {/* Quick Action Row */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <div className="flex items-center gap-2">
                            {digits.length >= 7 && (
                              <a
                                href={`tel:${digits}`}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                              >
                                <Phone className="h-3.5 w-3.5 text-[#0284C7]" />
                                Ara
                              </a>
                            )}
                            {waNum.length >= 10 && (
                              <a
                                href={`https://wa.me/${waNum}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                <WhatsAppIcon className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {st !== "onaylandi" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleUpdateSubmissionStatus("membership", m.id, "onaylandi")
                                }
                                className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Onayla
                              </button>
                            )}
                            {st === "yeni" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleUpdateSubmissionStatus(
                                    "membership",
                                    m.id,
                                    "inceleniyor"
                                  )
                                }
                                className="inline-flex min-h-[38px] items-center rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-50"
                              >
                                İncele
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setDeleteMemberTarget(m);
                                setDeleteMemberPin("");
                                setDeleteMemberError("");
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Sil
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Desktop Table (lg and up) */}
                <div className="hidden overflow-x-auto rounded-2xl border border-slate-900/10 bg-white shadow-sm lg:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-[#FAF9F6] text-xs text-slate-600 uppercase">
                      <tr>
                        <th className="px-4 py-3">Üye No &amp; Kayıt Tarihi</th>
                        <th className="px-4 py-3">Ad Soyad</th>
                        <th className="px-4 py-3">Telefon</th>
                        <th className="px-4 py-3">Köy / Şehir-Ülke</th>
                        <th className="px-4 py-3">Durum</th>
                        <th className="px-4 py-3">İşlemler</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMembers.map((m) => {
                        const st = (m.status || "yeni") as SubmissionStatus;
                        const meta = STATUS_META[st] || STATUS_META.yeni;
                        const phoneStr = String(m.payload.phone || "");
                        const digits = phoneStr.replace(/\D+/g, "");
                        const waNum =
                          digits.length === 11 && digits.startsWith("0")
                            ? `9${digits}`
                            : digits.length === 10 && digits.startsWith("5")
                              ? `90${digits}`
                              : digits;
                        const busy = subBusyId === m.id;

                        return (
                          <tr key={m.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3.5 align-top whitespace-nowrap">
                              <p className="font-mono text-xs font-semibold text-[#0369A1]">
                                {String(m.payload.memberNo || m.referenceCode)}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                                {formatTurkishDate(m.createdAt.slice(0, 10))}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 align-top">
                              <p className="font-semibold text-slate-900">
                                {String(m.payload.fullName || "")}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {String(m.payload.rolePreference || "Dernek Üyesi")}
                                {m.payload.email ? ` • ${String(m.payload.email)}` : ""}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 align-top whitespace-nowrap">
                              <div className="flex flex-col gap-1">
                                <a
                                  href={`tel:${digits}`}
                                  className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-800 hover:text-[#0369A1]"
                                >
                                  <Phone className="h-3 w-3 text-[#0284C7]" />
                                  {phoneStr}
                                </a>
                                {waNum.length >= 10 && (
                                  <a
                                    href={`https://wa.me/${waNum}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                                  >
                                    <WhatsAppIcon className="h-3 w-3" />
                                    WhatsApp
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 align-top">
                              <p className="font-medium text-slate-800">
                                {String(m.payload.village || "—")}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {String(m.payload.city || "—")}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 align-top whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.badgeClass}`}
                              >
                                {st === "onaylandi" ? "Onaylı Üye" : meta.label}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 align-top">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {st !== "onaylandi" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleUpdateSubmissionStatus(
                                        "membership",
                                        m.id,
                                        "onaylandi"
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Onayla
                                  </button>
                                )}
                                {st === "yeni" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleUpdateSubmissionStatus(
                                        "membership",
                                        m.id,
                                        "inceleniyor"
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-50"
                                  >
                                    İncele
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    setDeleteMemberTarget(m);
                                    setDeleteMemberPin("");
                                    setDeleteMemberError("");
                                  }}
                                  className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Sil
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: ÖĞRENCİ BURS BAŞVURULARI YÖNETİMİ */}
        {activeTab === "burslar" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-slate-950">
                  Öğrenci Burs Başvuruları ({scholarships.length})
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Eğitim Komisyonu değerlendirme ekranı. Öğrencilerin tüm bilgilerini inceleyip
                  durum güncelleyebilir, WhatsApp veya telefonla doğrudan ulaşabilirsiniz.
                </p>
              </div>
              <button
                type="button"
                onClick={exportScholarshipsCsv}
                disabled={scholarships.length === 0}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7] disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Burs Başvurularını Excel / CSV İndir
              </button>
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-900/10 bg-white p-4 shadow-sm">
                <p className="font-mono text-[11px] font-semibold text-slate-500 uppercase">
                  Toplam Başvuru
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
                  {scholarships.length}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
                <p className="font-mono text-[11px] font-semibold text-amber-800 uppercase">
                  Yeni Bekleyen
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-amber-900 tabular-nums">
                  {newScholarshipsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 shadow-sm">
                <p className="font-mono text-[11px] font-semibold text-sky-800 uppercase">
                  İnceleniyor
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-sky-900 tabular-nums">
                  {reviewingScholarshipsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
                <p className="font-mono text-[11px] font-semibold text-emerald-800 uppercase">
                  Onaylanan
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 tabular-nums">
                  {approvedScholarshipsCount}
                </p>
              </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "tumu", label: `Tümü (${scholarships.length})` },
                  { id: "yeni", label: `Yeni (${newScholarshipsCount})` },
                  { id: "inceleniyor", label: `İnceleniyor (${reviewingScholarshipsCount})` },
                  { id: "onaylandi", label: `Onaylandı (${approvedScholarshipsCount})` },
                  {
                    id: "reddedildi",
                    label: `Reddedildi (${scholarships.filter((s) => s.status === "reddedildi").length})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setScholarshipFilter(f.id)}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-all ${
                    scholarshipFilter === f.id
                      ? "bg-[#0C161F] text-white shadow-sm"
                      : "border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredScholarships.length === 0 ? (
              <div className="rounded-3xl border border-slate-900/10 bg-white p-8 text-center text-sm text-slate-500">
                Bu filtrede burs başvurusu bulunmuyor.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredScholarships.map((s) => {
                  const status = (s.status || "yeni") as SubmissionStatus;
                  const meta = STATUS_META[status] || STATUS_META.yeni;
                  const studentName = String(s.payload.studentName || "");
                  const phone = String(s.payload.phone || "");
                  const email = String(s.payload.email || "");
                  const village = String(s.payload.village || "");
                  const university = String(s.payload.university || "");
                  const department = String(s.payload.department || "");
                  const grade = String(s.payload.grade || "");
                  const statement = String(s.payload.statement || "");
                  const waDigits = toWhatsappDigits(phone);
                  const waMessage = encodeURIComponent(
                    `Merhaba ${studentName}, Yağmurlu Köyleri Derneği Eğitim Komisyonu olarak ${s.referenceCode} numaralı burs başvurunuz hakkında iletişime geçiyoruz.`
                  );
                  const isBusy = subBusyId === s.id;

                  return (
                    <article
                      key={s.id}
                      className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-900/8 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0369A1]">
                              {s.referenceCode}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <span className="font-mono text-xs text-slate-500">
                              • {formatTurkishDate(s.createdAt)}
                            </span>
                          </div>
                          <h3 className="font-editorial mt-2 text-xl font-bold text-slate-950">
                            {studentName}
                          </h3>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-700">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                              <GraduationCap className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                              {university}
                            </span>
                            <span>• {department}</span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                              {grade}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              {village}
                            </span>
                          </p>
                        </div>

                        {/* Quick Contact Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          {waDigits && (
                            <a
                              href={`https://wa.me/${waDigits}?text=${waMessage}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#16A34A] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#15803D]"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
                              WhatsApp
                            </a>
                          )}
                          {phone && (
                            <a
                              href={`tel:${phone.replace(/\s+/g, "")}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 font-mono text-xs font-semibold text-slate-800 hover:bg-slate-50"
                            >
                              <Phone className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                              {phone}
                            </a>
                          )}
                          {email && (
                            <a
                              href={`mailto:${email}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Mail className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                              {email}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Full Statement */}
                      <div className="mt-4 rounded-2xl border border-slate-900/8 bg-[#FAF9F6] p-4">
                        <p className="font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                          ÖĞRENCİ TANITIM &amp; BAŞVURU NOTU
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                          {statement || "Tanıtım metni belirtilmemiş."}
                        </p>
                      </div>

                      {/* Status Decision & Delete Bar */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy || status === "inceleniyor"}
                            onClick={() =>
                              void handleUpdateSubmissionStatus("scholarship", s.id, "inceleniyor")
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-4 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-600 hover:text-white disabled:opacity-45"
                          >
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            İnceleniyor
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || status === "onaylandi"}
                            onClick={() =>
                              void handleUpdateSubmissionStatus("scholarship", s.id, "onaylandi")
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-45"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Bursu Onayla
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || status === "reddedildi"}
                            onClick={() =>
                              void handleUpdateSubmissionStatus("scholarship", s.id, "reddedildi")
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 text-xs font-semibold text-red-700 transition-colors hover:bg-red-600 hover:text-white disabled:opacity-45"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Reddet
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteSubmission("scholarship", s.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-45"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Kaydı Sil
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ÜYELİK, BAŞVURULAR & WHATSAPP HATTI */}
        {activeTab === "basvurular" && (
          <div className="space-y-8">
            {/* Dernek WhatsApp & İletişim Hattı Ayarı */}
            <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#15803D]">
                    <WhatsAppIcon className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="font-editorial text-xl font-bold text-slate-950">
                      Dernek WhatsApp &amp; İletişim Hattı
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      İletişim sayfasındaki “Mesaj &amp; Taziye Bildirim Formu” buradan tanımlanan
                      WhatsApp numarasına doğrudan gönderilir. Numarayı kaydettiğiniz anda tüm
                      sitede güncellenir.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSaveWhatsappSettings}
                className="mt-5 grid items-end gap-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700">
                    WhatsApp Hattı Numarası *
                  </label>
                  <input
                    type="tel"
                    required
                    value={waPhoneInput}
                    onChange={(e) => setWaPhoneInput(e.target.value)}
                    placeholder="Örn: 0532 123 45 67 veya 905321234567"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Sitede Görünen Telefon Yazısı (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={waDisplayInput}
                    onChange={(e) => setWaDisplayInput(e.target.value)}
                    placeholder="Boş bırakırsanız otomatik biçimlenir"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={waBusy}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#15803D] disabled:opacity-60"
                  >
                    {waBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Kaydet &amp; Yayına Al
                  </button>
                </div>
              </form>
            </div>

            {/* MEVCUT ÜYELER HIZLI KISAYOL KARTI */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0369A1]">
                  <Users className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-slate-950">
                    Mevcut Üyeler &amp; Başvurular ({memberships.length})
                  </h2>
                  <p className="text-xs text-slate-600">
                    Onaylı mevcut üyeler ({approvedMembersCount}) ve yeni başvurular (
                    {newMembersCount}) ayrı sekmede yönetilir.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("uyeler")}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
              >
                <Users className="h-4 w-4" />
                Mevcut Üyeleri Görüntüle
              </button>
            </div>

            {/* BAĞIŞ & HAVALE TAKİP BİLDİRİMLERİ (TAM GENİŞLİK TABLO) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-slate-950">
                    Bağış &amp; Havale Bildirimleri ({overview?.pledges.length || 0})
                  </h2>
                  <p className="text-sm text-slate-600">
                    Ziraat Bankası ekstresindeki <span className="font-mono font-semibold text-[#0369A1]">YKD-DST-...</span> takip kodlarını buradaki bildirimlerle eşleştirip onaylayabilirsiniz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportPledgesCsv}
                  disabled={!overview?.pledges.length}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white hover:bg-[#0284C7] disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Bağışları Excel / CSV İndir
                </button>
              </div>

              {!overview?.pledges.length ? (
                <div className="rounded-2xl border border-slate-900/10 bg-white p-6 text-sm text-slate-500">
                  Henüz yeni bağış / havale bildirimi yok.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-[#FAF9F6] text-xs text-slate-600 uppercase">
                      <tr>
                        <th className="px-4 py-3">Takip Kodu</th>
                        <th className="px-4 py-3">Bağışçı &amp; Telefon</th>
                        <th className="px-4 py-3">Seçilen Fon</th>
                        <th className="px-4 py-3">Tutar</th>
                        <th className="px-4 py-3">Durum</th>
                        <th className="px-4 py-3">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.pledges.map((p) => {
                        const isApproved = p.status === "onaylandi";
                        const phoneStr = String(p.payload.phone || "");
                        const donorName = String(p.payload.donorName || "");
                        const fundLabel =
                          FUND_LABELS[String(p.payload.fundType || "")] ||
                          String(p.payload.fundType || "");
                        const waDigits = toWhatsappDigits(phoneStr);

                        return (
                          <tr key={p.id}>
                            <td className="px-4 py-3">
                              <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 font-mono text-xs font-bold text-[#0369A1]">
                                {p.referenceCode}
                              </span>
                              <p className="mt-1 font-mono text-[11px] text-slate-500">
                                {formatTurkishDate(p.createdAt)}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-900">{donorName}</p>
                              <div className="mt-0.5 flex items-center gap-2">
                                <span className="font-mono text-xs text-slate-600">{phoneStr}</span>
                                {waDigits && (
                                  <a
                                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                      `Merhaba ${donorName}, Yağmurlu Köyleri Derneği olarak ${p.referenceCode} takip kodlu değerli desteğiniz için gönülden teşekkür ederiz.`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Teşekkür mesajı gönder"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/12 px-2 py-0.5 text-[11px] font-semibold text-[#15803D] hover:bg-[#16A34A] hover:text-white"
                                  >
                                    <WhatsAppIcon className="h-3 w-3" />
                                    Yaz
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-800">{fundLabel}</p>
                              {Boolean(p.payload.recurring) && (
                                <span className="mt-0.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  Aylık Düzenli
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-950">
                              {Number(p.payload.amount || 0).toLocaleString("tr-TR")} TL
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  isApproved
                                    ? "border border-emerald-300 bg-emerald-100 text-emerald-900"
                                    : "border border-amber-300 bg-amber-100 text-amber-900"
                                }`}
                              >
                                {isApproved ? "Ödeme Onaylandı" : "Havale Bekliyor"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-2">
                                {!isApproved && (
                                  <button
                                    type="button"
                                    disabled={subBusyId === p.id}
                                    onClick={() =>
                                      void handleUpdateSubmissionStatus("pledge", p.id, "onaylandi")
                                    }
                                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Ödeme Geldi
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={subBusyId === p.id}
                                  onClick={() => void handleDeleteSubmission("pledge", p.id)}
                                  className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Sil
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              <div className="rounded-2xl border border-slate-900/10 bg-white p-5">
                <h3 className="font-editorial text-lg font-bold text-slate-950">
                  Sponsorluk Talepleri ({overview?.sponsorInquiries.length || 0})
                </h3>
                <div className="mt-3 space-y-2.5 text-xs">
                  {overview?.sponsorInquiries.map((s) => {
                    const isNew = (s.status || "yeni") === "yeni";
                    return (
                      <div
                        key={s.id}
                        className={`rounded-xl p-3 ${
                          isNew
                            ? "border border-amber-300 bg-amber-50/70"
                            : "bg-[#FAF9F6]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-slate-900">
                                {String(s.payload.companyName || "")}
                              </p>
                              {isNew && (
                                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                  Yeni
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600">
                              {String(s.payload.contactName || "")} • {String(s.payload.phone || "")}
                            </p>
                            <p className="text-slate-500">
                              {String(s.payload.sector || "")} • {String(s.payload.packageId || "")}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {isNew && (
                              <button
                                type="button"
                                disabled={subBusyId === s.id}
                                onClick={() =>
                                  void handleUpdateSubmissionStatus("sponsor", s.id, "onaylandi")
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Okundu
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteSubmission("sponsor", s.id)}
                              aria-label="Sponsorluk talebini sil"
                              className="rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {!overview?.sponsorInquiries.length && <p className="text-slate-500">Kayıt yok.</p>}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white p-5">
                <h3 className="font-editorial text-lg font-bold text-slate-950">
                  İletişim Mesajları ({overview?.contacts.length || 0})
                </h3>
                <div className="mt-3 space-y-2.5 text-xs">
                  {overview?.contacts.map((c) => {
                    const isNew = (c.status || "yeni") === "yeni";
                    return (
                      <div
                        key={c.id}
                        className={`rounded-xl p-3 ${
                          isNew
                            ? "border border-amber-300 bg-amber-50/70"
                            : "bg-[#FAF9F6]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-slate-900">
                                {String(c.payload.fullName || "")}
                              </p>
                              {isNew && (
                                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                  Yeni
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-[11px] text-slate-500">
                              {String(c.payload.phone || "")}
                            </p>
                            <p className="mt-1 whitespace-pre-line text-slate-700">
                              {String(c.payload.message || "")}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {isNew && (
                              <button
                                type="button"
                                disabled={subBusyId === c.id}
                                onClick={() =>
                                  void handleUpdateSubmissionStatus("contact", c.id, "onaylandi")
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Okundu
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteSubmission("contact", c.id)}
                              aria-label="İletişim mesajını sil"
                              className="shrink-0 rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {!overview?.contacts.length && <p className="text-slate-500">Kayıt yok.</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PIN-Protected Member Delete Confirmation Dialog */}
      {deleteMemberTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-member-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deleteMemberBusy) setDeleteMemberTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold tracking-wider text-red-600 uppercase">
                  ŞİFRE ONAYLI SİLME İŞLEMİ
                </p>
                <h3
                  id="delete-member-dialog-title"
                  className="font-editorial mt-0.5 text-xl font-bold text-slate-950"
                >
                  Üye Kaydını Kalıcı Olarak Sil
                </h3>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 text-sm">
              <p className="font-semibold text-slate-950">
                {String(deleteMemberTarget.payload.fullName || "")}
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#0369A1]">
                {String(
                  deleteMemberTarget.payload.memberNo || deleteMemberTarget.referenceCode
                )}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {String(deleteMemberTarget.payload.village || "—")} •{" "}
                {String(deleteMemberTarget.payload.phone || "—")}
              </p>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Yanlışlıkla silmeyi önlemek için lütfen yönetim paneli şifresini (PIN) tekrar giriniz.
              Bu işlem geri alınamaz.
            </p>

            <form onSubmit={handleConfirmDeleteMember} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="delete-member-pin"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Yönetim Paneli Şifresi (PIN) *
                </label>
                <input
                  id="delete-member-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  autoFocus
                  value={deleteMemberPin}
                  onChange={(e) => {
                    setDeleteMemberPin(e.target.value);
                    if (deleteMemberError) setDeleteMemberError("");
                  }}
                  placeholder="Panel şifresini giriniz"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-mono text-base tracking-[0.2em] text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              {deleteMemberError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {deleteMemberError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deleteMemberBusy}
                  onClick={() => setDeleteMemberTarget(null)}
                  className="inline-flex min-h-[42px] items-center rounded-full border border-slate-300 px-5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={deleteMemberBusy || !deleteMemberPin.trim()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-red-600 px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {deleteMemberBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Şifre ile Kalıcı Sil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
