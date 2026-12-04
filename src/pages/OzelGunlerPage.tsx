import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import type { SpecialDayPost } from "@/lib/types";
import { SpecialDayCard } from "@/components/SpecialDayCard";

const FILTER_TABS = [
  { key: "tumu", label: "Tümü" },
  { key: "vefat", label: "Vefat & Cenaze" },
  { key: "dugun", label: "Düğün & Nişan" },
  { key: "mevlid", label: "Sünnet & Mevlid" },
] as const;

export function OzelGunlerPage() {
  const { data, refresh } = useSiteData();
  const [posts, setPosts] = useState<SpecialDayPost[]>(data.specialDays);
  const [activeFilter, setActiveFilter] = useState<(typeof FILTER_TABS)[number]["key"]>("tumu");
  const [showForm, setShowForm] = useState(true);

  // Lightbox <dialog> state
  const [previewPost, setPreviewPost] = useState<SpecialDayPost | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  // Admin PIN mode for approving pending submissions & deleting old notices
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminNotice, setAdminNotice] = useState("");
  const [pendingPosts, setPendingPosts] = useState<SpecialDayPost[]>([]);

  // Form fields
  const [category, setCategory] = useState<"vefat" | "dugun" | "mevlid">("dugun");
  const [title, setTitle] = useState("");
  const [village, setVillage] = useState(data.villages[0]?.name || "Yağmurlu Büyükoba");
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventTime, setEventTime] = useState("");
  const [location, setLocation] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPosts(data.specialDays);
  }, [data.specialDays]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (previewPost?.imageUrl) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [previewPost]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setPreviewPost(null);
    };
    dialog.addEventListener("close", onClose);

    let cleanupPointer: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupPointer = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", onClose);
      cleanupPointer?.();
    };
  }, []);

  const handleFileChange = (file: File | null) => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    if (!file) {
      setImageFile(null);
      setImagePreviewUrl(null);
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setFormError("Görsel boyutu en fazla 6 MB olabilir.");
      return;
    }
    setFormError("");
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const loadAdminModerationQueue = async (pinToUse: string) => {
    setAdminError("");
    setAdminLoading(true);
    try {
      const res = await fetch("/api/special-days?includePending=true", {
        headers: { "x-admin-pin": pinToUse.trim() },
      });
      const json = await res.json();
      if (!res.ok) {
        setAdminUnlocked(false);
        setPendingPosts([]);
        throw new Error(json?.message || "Yönetici PIN kodu hatalı.");
      }
      const all = (json.items || []) as SpecialDayPost[];
      setPendingPosts(all.filter((i) => i.status === "pending"));
      setPosts(all.filter((i) => i.status === "approved"));
      setAdminUnlocked(true);
    } catch (err: unknown) {
      setAdminError(err instanceof Error ? err.message : "Giriş başarısız.");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("category", category);
      fd.append("title", title);
      fd.append("village", village);
      fd.append("eventDate", eventDate);
      fd.append("eventTime", eventTime);
      fd.append("location", location);
      fd.append("contactPhone", contactPhone);
      fd.append("description", description);
      if (imageFile) {
        fd.append("image", imageFile);
      }

      const headers: Record<string, string> = {};
      if (adminUnlocked && adminPin.trim()) {
        headers["x-admin-pin"] = adminPin.trim();
      }

      const res = await fetch("/api/special-days", { method: "POST", headers, body: fd });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Paylaşım kaydedilemedi.");
      }

      const created = json.post as SpecialDayPost;
      if (created.status === "approved") {
        setPosts((prev) => [created, ...prev.filter((p) => !p.id.startsWith("seed-"))]);
      } else if (adminUnlocked) {
        setPendingPosts((prev) => [created, ...prev]);
      }

      setFormSuccess(json.message);
      setTitle("");
      setEventTime("");
      setLocation("");
      setContactPhone("");
      setDescription("");
      handleFileChange(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      void refresh();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (post: SpecialDayPost) => {
    setAdminError("");
    try {
      const res = await fetch(`/api/special-days/${encodeURIComponent(post.id)}/approve`, {
        method: "PATCH",
        headers: { "x-admin-pin": adminPin.trim() },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Onaylanamadı.");
      }
      const approvedPost = json.post as SpecialDayPost;
      setPendingPosts((prev) => prev.filter((p) => p.id !== post.id));
      setPosts((prev) => [approvedPost, ...prev.filter((p) => !p.id.startsWith("seed-"))]);
      void refresh();
    } catch (err: unknown) {
      setAdminError(err instanceof Error ? err.message : "Onaylama işlemi başarısız.");
    }
  };

  const handleManualCleanup = async () => {
    setAdminError("");
    setAdminNotice("");
    setAdminLoading(true);
    try {
      const res = await fetch("/api/special-days/cleanup", {
        method: "POST",
        headers: { "x-admin-pin": adminPin.trim() },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Temizlik başarısız.");
      setAdminNotice(json.message);
      await loadAdminModerationQueue(adminPin);
      void refresh();
    } catch (err: unknown) {
      setAdminError(err instanceof Error ? err.message : "Temizlik hatası.");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleDelete = async (post: SpecialDayPost) => {
    setAdminError("");
    if (!adminPin.trim()) {
      setAdminError("Silmek için yönetici PIN kodunu giriniz.");
      return;
    }
    try {
      const res = await fetch(`/api/special-days/${encodeURIComponent(post.id)}`, {
        method: "DELETE",
        headers: { "x-admin-pin": adminPin.trim() },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Silinemedi.");
      }
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setPendingPosts((prev) => prev.filter((p) => p.id !== post.id));
      void refresh();
    } catch (err: unknown) {
      setAdminError(err instanceof Error ? err.message : "Silme işlemi başarısız.");
    }
  };

  const filteredPosts =
    activeFilter === "tumu" ? posts : posts.filter((p) => p.category === activeFilter);

  return (
    <div className="pb-20">
      {/* Header */}
      <section className="border-b border-slate-900/8 bg-[#F3F0E8]/70 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0369A1] uppercase">
                ACI &amp; TATLI GÜNLERİMİZ • ORTAK HEMŞEHRİ PANOSU
              </p>
              <h1 className="font-editorial mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Vefat, Cenaze &amp; Düğün Davetiye Panosu
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Vefat eden büyüklerimizin fotoğrafı ve cenaze bilgilerini, ya da düğün, nişan ve
                mevlid davetiyelerinizin görsellerini doğrudan yükleyip altı köyümüze anında
                duyurun.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0C161F] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0284C7]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {showForm ? "Paylaşım Formunu Gizle" : "Yeni Vefat / Düğün İlanı Ekle"}
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen((a) => !a)}
                className={`inline-flex h-12 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors ${
                  adminOpen
                    ? "border-red-300 bg-red-50 text-red-700"
                    : "border-slate-900/12 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Yönetici
              </button>
            </div>
          </div>

          {adminOpen && (
            <div className="mt-5 rounded-2xl border border-slate-900/12 bg-white p-4 shadow-sm">
              {adminUnlocked ? (
                <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Yönetici Modu Aktif — Bekleyen Onaylar: {pendingPosts.length}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleManualCleanup()}
                      disabled={adminLoading}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                    >
                      Süresi Dolanları Temizle
                    </button>
                    <button
                      type="button"
                      onClick={() => void loadAdminModerationQueue(adminPin)}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-slate-900/12 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      Bekleyenleri Yenile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminUnlocked(false);
                        setAdminPin("");
                        setPendingPosts([]);
                        setAdminNotice("");
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Çıkış
                    </button>
                  </div>
                </div>
                {adminNotice && (
                  <p role="status" className="mt-2.5 text-xs font-medium text-emerald-700">
                    {adminNotice}
                  </p>
                )}
              </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void loadAdminModerationQueue(adminPin);
                  }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <label htmlFor="admin-pin-input" className="text-xs font-semibold text-slate-700">
                    Yönetici PIN (Onaylama &amp; Kaldırma):
                  </label>
                  <input
                    id="admin-pin-input"
                    type="password"
                    required
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="PIN kodu..."
                    className="min-h-[40px] w-40 rounded-xl border border-slate-300 px-3 font-mono text-sm"
                  />
                  <button
                    type="submit"
                    disabled={adminLoading}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0C161F] px-4 text-xs font-semibold text-white hover:bg-[#0284C7] disabled:opacity-60"
                  >
                    {adminLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Giriş Yap
                  </button>
                  {adminError && (
                    <span role="alert" className="text-xs font-semibold text-red-600">
                      {adminError}
                    </span>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Live Upload Studio Section */}
      {showForm && (
        <section className="border-b border-slate-900/8 bg-white py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="rounded-3xl border border-slate-900/10 bg-[#FAF9F6] p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900/8 pb-5">
                <div>
                  <h2 id="special-day-form-title" className="font-editorial text-2xl font-semibold text-slate-950">
                    Vefat İlanı veya Davetiye Görseli Paylaş
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    {adminUnlocked
                      ? "Yönetici modundasınız: eklediğiniz ilanlar doğrudan onaylı olarak yayınlanır."
                      : "Tüm paylaşımlar yönetici onayının ardından yayınlanır. Vefat ilanları 15 gün, düğün/mevlid davetiyeleri etkinlikten 2 gün sonra görseliyle birlikte Google Cloud’dan otomatik silinir."}
                  </p>
                </div>

                {/* Type Selector Pills */}
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Paylaşım türü">
                  {[
                    { id: "vefat" as const, label: "Vefat / Cenaze" },
                    { id: "dugun" as const, label: "Düğün / Nişan" },
                    { id: "mevlid" as const, label: "Sünnet / Mevlid" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={category === opt.id}
                      onClick={() => setCategory(opt.id)}
                      className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition-all ${
                        category === opt.id
                          ? opt.id === "vefat"
                            ? "bg-[#0E151D] text-white"
                            : opt.id === "dugun"
                              ? "bg-[#B45309] text-white"
                              : "bg-teal-700 text-white"
                          : "border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {formSuccess && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                  {formSuccess}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                aria-labelledby="special-day-form-title"
                className="mt-6 grid gap-6 lg:grid-cols-12"
              >
                {/* Left: Metadata Inputs */}
                <div className="space-y-4 lg:col-span-7">
                  <div>
                    <label htmlFor="sd-title" className="block text-sm font-semibold text-slate-900">
                      {category === "vefat"
                        ? "Merhum / Merhume Adı Soyadı"
                        : category === "dugun"
                          ? "Gelin & Damat veya Aile Başlığı"
                          : "Mevlid / Sünnet Başlığı"}{" "}
                      <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <input
                      id="sd-title"
                      name="title"
                      type="text"
                      required
                      minLength={4}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        category === "vefat"
                          ? "Örn. Merhum Hacı Mustafa Yılmaz"
                          : category === "dugun"
                            ? "Örn. Ayşe & Emre Düğün Davetiyesi"
                            : "Örn. Yusuf’un Sünnet Düğünü & Mevlid Daveti"
                      }
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sd-village" className="block text-sm font-semibold text-slate-900">
                        Köyümüz <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <select
                        id="sd-village"
                        name="village"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      >
                        {data.villages.map((v) => (
                          <option key={v.id} value={v.name}>
                            {v.name} ({v.district})
                          </option>
                        ))}
                        <option value="Tüm Yağmurlu Köyleri">Tüm Yağmurlu Köyleri</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sd-phone" className="block text-sm font-semibold text-slate-900">
                        Yakın / İletişim Telefonu (İsteğe Bağlı)
                      </label>
                      <input
                        id="sd-phone"
                        name="contactPhone"
                        type="tel"
                        inputMode="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="05XX XXX XX XX"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sd-date" className="block text-sm font-semibold text-slate-900">
                        Tarih <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sd-date"
                        name="eventDate"
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="sd-time" className="block text-sm font-semibold text-slate-900">
                        {category === "vefat" ? "Namaz Vakti / Saat" : "Başlangıç Saati"}{" "}
                        <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sd-time"
                        name="eventTime"
                        type="text"
                        required
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        placeholder={
                          category === "vefat" ? "Örn. Öğle Namazına Müteakip" : "Örn. 19:00"
                        }
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sd-location" className="block text-sm font-semibold text-slate-900">
                      {category === "vefat"
                        ? "Cenaze Camii & Defin / Taziye Yeri"
                        : "Düğün Salonu / Köy / Adres"}{" "}
                      <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <input
                      id="sd-location"
                      name="location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={
                        category === "vefat"
                          ? "Örn. Ahi Evran Camii — Yağmurlu Büyükoba Mezarlığı"
                          : "Örn. Ardıçlı Düğün Salonu — Kırşehir Merkez"
                      }
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="sd-desc" className="block text-sm font-semibold text-slate-900">
                      {category === "vefat" ? "Taziye & Cenaze Detayı" : "Davet Mesajı"}{" "}
                      <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="sd-desc"
                      name="description"
                      rows={3}
                      required
                      minLength={10}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        category === "vefat"
                          ? "Allah rahmet eylesin, mekânı cennet olsun. Taziye çadırı ve detaylar..."
                          : "Bu mutlu günümüzde tüm hemşehrilerimizi aramızda görmekten onur duyarız..."
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-4 text-base text-slate-900"
                    />
                  </div>
                </div>

                {/* Right: Real Photo / Invitation Image Dropzone */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <span className="block text-sm font-semibold text-slate-900">
                      {category === "vefat"
                        ? "Merhum / Merhume Fotoğrafı (İsteğe Bağlı)"
                        : "Düğün / Mevlid Davetiyesi Görseli"}
                    </span>
                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG veya WEBP — En fazla 6 MB
                    </p>

                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const f = e.dataTransfer.files?.[0] || null;
                        if (f) handleFileChange(f);
                      }}
                      className="mt-3 flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition-colors hover:border-[#0284C7]"
                    >
                      {imagePreviewUrl ? (
                        <div className="w-full space-y-3">
                          <img
                            src={imagePreviewUrl}
                            alt="Yüklenecek görsel önizlemesi"
                            className="mx-auto max-h-56 w-auto rounded-xl object-contain shadow-sm"
                          />
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                            <span className="truncate font-mono">{imageFile?.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                handleFileChange(null);
                                if (fileInputRef.current) fileInputRef.current.value = "";
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Kaldır
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0369A1]">
                            <ImagePlus className="h-7 w-7" aria-hidden="true" />
                          </span>
                          <p className="mt-3 text-sm font-semibold text-slate-800">
                            {category === "vefat"
                              ? "Fotoğrafı buraya sürükleyin veya seçin"
                              : "Davetiye görselini sürükleyin veya seçin"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Telefondan veya bilgisayardan doğrudan yükleyebilirsiniz
                          </p>
                          <label
                            htmlFor="sd-file-input"
                            className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            Dosya Seç
                          </label>
                        </>
                      )}

                      <input
                        ref={fileInputRef}
                        id="sd-file-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                        className="visually-hidden"
                      />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {formError && (
                      <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0369A1] disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      )}
                      {submitting
                        ? "Google Cloud’a Yükleniyor..."
                        : adminUnlocked
                          ? "Yönetici Olarak Doğrudan Yayınla"
                          : "Yönetici Onayına Gönder"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Admin Pending Approvals Queue */}
      {adminUnlocked && (
        <section className="border-b border-amber-300/60 bg-amber-50/70 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-center gap-2.5 text-[#B45309]">
              <Clock className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-editorial text-2xl font-semibold text-slate-950">
                Onay Bekleyen Paylaşımlar ({pendingPosts.length})
              </h2>
            </div>
            {pendingPosts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">
                Şu an onay bekleyen yeni vefat veya düğün paylaşımı bulunmuyor.
              </p>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {pendingPosts.map((post) => (
                  <SpecialDayCard
                    key={post.id}
                    post={post}
                    onPreviewImage={setPreviewPost}
                    onApprove={handleApprove}
                    onDelete={handleDelete}
                    showDelete
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Live Special Days Board */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Özel gün filtresi">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.key}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`min-h-[42px] rounded-full px-4 text-xs font-semibold transition-all ${
                    activeFilter === tab.key
                      ? "bg-[#0C161F] text-white shadow-sm"
                      : "border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="font-mono text-xs text-slate-500">
              {filteredPosts.length} paylaşım listeleniyor
            </p>
          </div>

          {filteredPosts.length === 1 ? (
            <div className="mx-auto mt-8 max-w-4xl">
              <SpecialDayCard
                post={filteredPosts[0]}
                horizontal
                onPreviewImage={setPreviewPost}
                showDelete={adminUnlocked}
                onDelete={handleDelete}
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post) => (
                <SpecialDayCard
                  key={post.id}
                  post={post}
                  onPreviewImage={setPreviewPost}
                  showDelete={adminUnlocked}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Native <dialog> Full-Screen Photo / Invitation Lightbox */}
      <dialog
        ref={lightboxRef}
        aria-labelledby="sd-lightbox-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0C161F] p-0 text-white shadow-2xl"
      >
        {previewPost?.imageUrl && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div>
                <p className="font-mono text-[11px] text-[#38BDF8]">{previewPost.village}</p>
                <h1 id="sd-lightbox-title" className="font-editorial text-xl font-semibold">
                  {previewPost.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => lightboxRef.current?.close()}
                aria-label="Görsel penceresini kapat"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-center bg-black/60 p-4">
              <img
                src={previewPost.imageUrl}
                alt={previewPost.title}
                className="max-h-[72dvh] w-auto rounded-2xl object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
              <p className="text-sm text-slate-300">{previewPost.location}</p>
              <form method="dialog">
                <button
                  value="close"
                  autoFocus
                  className="inline-flex min-h-[42px] items-center rounded-full bg-white px-5 text-xs font-semibold text-slate-950"
                >
                  Kapat
                </button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
