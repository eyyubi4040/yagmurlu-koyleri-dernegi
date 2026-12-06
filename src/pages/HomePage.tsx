import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ANNOUNCEMENT_PHOTOS, ASSETS } from "@/lib/assets";
import { formatTurkishDate } from "@/lib/api";
import type { Announcement, SpecialDayPost } from "@/lib/types";
import { CinematicHeroStage } from "@/components/CinematicHeroStage";
import { SponsorLogoMarquee } from "@/components/SponsorLogoMarquee";
import { HavzaMapExplorer } from "@/components/HavzaMapExplorer";
import { ExpandingPillarsShowcase } from "@/components/ExpandingPillarsShowcase";
import { PhotoGallerySection } from "@/components/PhotoGallerySection";
import { SponsorShowcaseSection } from "@/components/SponsorShowcaseSection";
import { IbanQuickCard } from "@/components/IbanQuickCard";
import { AnnouncementDialog } from "@/components/AnnouncementDialog";
import { SpecialDayCard } from "@/components/SpecialDayCard";

const CATEGORIES = ["Tümü", "Burs", "Etkinlik", "Duyuru", "Taziye"] as const;

export function HomePage() {
  const { data, refresh } = useSiteData();
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>("Tümü");
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [previewSpecialDay, setPreviewSpecialDay] = useState<SpecialDayPost | null>(null);
  const specialLightboxRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    const dialog = specialLightboxRef.current;
    if (!dialog) return;
    if (previewSpecialDay?.imageUrl) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [previewSpecialDay]);

  useEffect(() => {
    const dialog = specialLightboxRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setPreviewSpecialDay(null);
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const filteredAnnouncements =
    activeCategory === "Tümü"
      ? data.announcements.slice(0, 4)
      : data.announcements.filter((a) => a.category === activeCategory);

  return (
    <div className="relative">
      {/* 1. FULL-BLEED CINEMATIC ANIMATED HERO STAGE (ZERO SPLIT-BOX CLICHÉ) */}
      <CinematicHeroStage />

      {/* 2. KAYAR SPONSOR LOGOLARI ŞERİDİ (SMOOTH INFINITE MARQUEE) */}
      <SponsorLogoMarquee />

      {/* 3. SIX VILLAGES ARCHITECTURAL RIBBON */}
      <section
        id="havza-kesif"
        aria-label="Altı Yağmurlu Köyü"
        className="scroll-mt-20 border-b border-slate-900/8 bg-[#F3F0E8]/80 py-5"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-3 px-4 text-center sm:px-6 lg:flex-row lg:justify-between lg:gap-4 lg:text-left">
          <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#B45309] uppercase">
            YAĞMURLU HAVZASI • 6 KARDEŞ KÖY<span className="hidden lg:inline">:</span>
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 sm:gap-x-5 lg:justify-end">
            {data.villages.map((v) => (
              <Link
                key={v.id}
                to={`/koylerimiz?koy=${v.id}`}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 transition-colors hover:text-[#0369A1]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7] transition-transform group-hover:scale-125" />
                {v.name.replace("Yağmurlu ", "")}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE YAĞMURLU HAVZASI TOPOGRAPHIC EXPLORER */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0369A1] uppercase">
                COĞRAFYA &amp; KÖKLERİMİZ
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Altı Damla, Tek Yağmurlu Havzası
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Logomuzdaki ana damlayı çevreleyen altı küçük yağmur damlası gibi; Kırşehir
                merkez ve Kaman hattında yer alan altı köyümüzü harita üzerinden keşfedin.
              </p>
            </div>
            <Link
              to="/koylerimiz"
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-slate-900/12 bg-white px-5 text-sm font-semibold text-slate-900 transition-colors hover:border-[#0284C7]/40 hover:text-[#0369A1]"
            >
              Köy Rehberine Git
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <HavzaMapExplorer villages={data.villages} compact />
        </div>
      </section>

      {/* 5. INTERACTIVE EXPANDING 4-PILLAR PHOTO ACCORDION STAGE */}
      <ExpandingPillarsShowcase />

      {/* 6. GERÇEK FOTOĞRAF GALERİSİ & TAM EKRAN LIGHTBOX */}
      <section className="border-b border-slate-900/8 bg-[#FAF9F6] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <PhotoGallerySection compact />
          <div className="mt-8 text-center">
            <Link
              to="/faaliyetler"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-slate-900/14 bg-white px-6 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
            >
              Tüm Fotoğraf Arşivini Görüntüle
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. ÖNE ÇIKAN GÖRSEL SPONSOR VİTRİNİ */}
      <SponsorShowcaseSection />

      {/* 8. ŞEFFAFLIK, TOPLUMSAL ETKİ & DOĞRULANMIŞ IBAN BANDI */}
      <section className="relative overflow-hidden bg-[#08131D] py-16 text-white sm:py-24">
        <img
          src={ASSETS.droneBuyukobaVadi}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08131D]/82 via-[#08131D]/62 to-[#08131D]/88"
          aria-hidden="true"
        />
        <div className="bg-topography-dark pointer-events-none absolute inset-0 opacity-35" />
        <div
          className="pointer-events-none absolute top-0 left-1/3 h-80 w-80 rounded-full bg-[#00AEEF]/14 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
                ŞEFFAFLIK &amp; TOPLUMSAL ETKİ RAPORU (2018–2026)
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-white sm:text-4xl">
                Her Katkı Kayıtlı, Her Destek Ulaşır
              </h2>
              <p className="mt-3 text-base text-slate-300">
                Hemşehrilerimizin emanetine sahip çıkmak en temel ilkemizdir. Yıllık gelir-gider
                tablolarımız genel kurulumuzda ve şeffaflık bültenlerimizde açıkça paylaşılır.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Denetim Kurulu Onaylı Bütçe Politikası
            </div>
          </div>

          {/* 4 Metric Pillars */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md"
              >
                <p className="font-mono text-4xl font-bold text-[#38BDF8] tabular-nums">
                  {metric.value}
                  <span className="text-2xl text-white">{metric.suffix}</span>
                </p>
                <h3 className="mt-3 text-base font-semibold text-white">{metric.label}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>

          {/* Transparency Breakdown + Verified IBAN Split */}
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Dernek Kaynak Dağılım Oranları
                  </h3>
                  <p className="text-xs text-slate-400">
                    Bağış ve aidat gelirlerimizin faaliyet alanlarına göre şeffaf dağılımı
                  </p>
                </div>
                <Link
                  to="/dayanisma"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#00AEEF] px-5 text-xs font-bold text-slate-950 transition-colors hover:bg-[#38BDF8]"
                >
                  Dayanışmaya Katkı Sağla
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="bg-[#00AEEF]" style={{ width: "48%" }} title="Öğrenci Bursları %48" />
                <div className="bg-emerald-400" style={{ width: "30%" }} title="Sosyal Yardım %30" />
                <div className="bg-amber-400" style={{ width: "14%" }} title="Kültür & Şenlik %14" />
                <div className="bg-slate-400" style={{ width: "8%" }} title="Kurumsal İşletme %8" />
              </div>

              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                {[
                  { label: "Üniversite Öğrenci Bursları", pct: "%48", dot: "bg-[#00AEEF]" },
                  { label: "Sosyal Yardım & Kış Desteği", pct: "%30", dot: "bg-emerald-400" },
                  { label: "Yağmurlu Şenliği & Kültür", pct: "%14", dot: "bg-amber-400" },
                  { label: "Kurumsal & Taziye Lojistiği", pct: "%8", dot: "bg-slate-400" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5"
                  >
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="font-mono font-semibold text-white">{item.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <IbanQuickCard variant="dark" />
            </div>
          </div>
        </div>
      </section>

      {/* 8.5 ACI & TATLI GÜNLERİMİZ — VEFAT & DÜĞÜN PANOSU */}
      <section className="border-b border-slate-900/8 bg-[#F3F0E8]/60 py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#B45309] uppercase">
                ACI &amp; TATLI GÜNLERİMİZ
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Vefat, Taziye &amp; Düğün Davetiye Panosu
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Vefat eden hemşehrilerimizin cenaze bilgileri ile düğün, nişan ve mevlid
                davetiyelerini fotoğraflarıyla birlikte tek panodan takip edin veya paylaşın.
              </p>
            </div>

            <Link
              to="/ozel-gunler"
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 self-start rounded-full bg-[#0C161F] px-6 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#0284C7]"
            >
              Vefat / Düğün İlanı Paylaş
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {data.specialDays.length === 1 ? (
            <div className="mx-auto mt-9 max-w-4xl">
              <SpecialDayCard
                post={data.specialDays[0]}
                horizontal
                onPreviewImage={setPreviewSpecialDay}
              />
            </div>
          ) : (
            <div className="mt-9 grid gap-6 md:grid-cols-2">
              {data.specialDays.slice(0, 2).map((post) => (
                <SpecialDayCard
                  key={post.id}
                  post={post}
                  onPreviewImage={setPreviewSpecialDay}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. HAVZADAN HABERLER, DUYURULAR & TAZİYE STREAM */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0369A1] uppercase">
                GÜNCEL AKIŞ
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Duyurular, Etkinlikler &amp; Taziye Panosu
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Duyuru kategorileri">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition-all ${
                    activeCategory === cat
                      ? "bg-[#0C161F] text-white shadow-sm"
                      : "border border-slate-900/10 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {filteredAnnouncements.map((item, idx) => (
              <article
                key={item.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0284C7]/35 hover:shadow-xl ${
                  idx === 0 && activeCategory === "Tümü"
                    ? "border-[#0284C7]/30 ring-1 ring-[#0284C7]/15"
                    : "border-slate-900/10"
                }`}
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-[#0C161F]">
                    <img
                      src={item.imageUrl || ANNOUNCEMENT_PHOTOS[item.id] || ASSETS.heroHavza}
                      alt={item.title}
                      width={800}
                      height={450}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 sm:group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C161F]/70 via-transparent to-transparent" />
                    {idx === 0 && activeCategory === "Tümü" && (
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-[#00AEEF] px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-slate-950 uppercase shadow-sm">
                        EN GÜNCEL
                      </span>
                    )}
                    <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`rounded-full px-3 py-1 font-semibold backdrop-blur-md ${
                          item.category === "Burs"
                            ? "bg-[#00AEEF] text-slate-950"
                            : item.category === "Etkinlik"
                              ? "bg-amber-400 text-slate-950"
                              : item.category === "Taziye"
                                ? "bg-slate-900/85 text-white"
                                : "bg-emerald-400 text-slate-950"
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C161F]/75 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                        <Calendar className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                        {formatTurkishDate(item.date)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-editorial text-xl font-bold leading-snug text-slate-950 transition-colors group-hover:text-[#0369A1]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-900/8 bg-[#FAF9F6]/70 px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                    {item.village}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAnnouncement(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#0369A1] ring-1 ring-slate-900/10 transition-colors hover:bg-[#0C161F] hover:text-white"
                  >
                    Detayı Oku
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/duyurular"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-slate-900/14 bg-white px-6 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
            >
              Tüm Duyuru &amp; Haber Arşivi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 10. CLOSING CINEMATIC PHOTO MEMBERSHIP CTA */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#0284C7]/25 bg-[#0C161F] p-8 text-white shadow-2xl sm:p-12 lg:p-16">
            <img
              src={ASSETS.dernekMerkeziDis}
              alt="Yağmurlu Köyleri Derneği üyeleri ve yönetimi bir arada"
              width={1400}
              height={700}
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071119]/95 via-[#0B2336]/82 to-[#071119]/65" />
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#38BDF8]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  BÜYÜK YAĞMURLU AİLESİNE KATILIN
                </span>
                <h2 className="font-editorial mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
                  Birlikten Bereket Doğar. Siz de Bu Dayanışmanın Parçası Olun.
                </h2>
                <p className="mt-4 max-w-2xl text-base text-slate-300">
                  İster Kırşehir’de ister gurbette olun; 2 dakikada çevrimiçi üyelik ön kaydınızı
                  oluşturun, altı köyümüzün geleceğine birlikte omuz verelim.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
                <Link
                  to="/uyelik"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#00AEEF] px-7 text-sm font-bold text-slate-950 shadow-lg transition-all hover:bg-[#38BDF8] active:scale-[0.98]"
                >
                  Hemen Üye Ol
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/iletisim"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Dernekle İletişime Geç
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnnouncementDialog
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />

      <dialog
        ref={specialLightboxRef}
        aria-labelledby="home-sd-lightbox-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0C161F] p-0 text-white shadow-2xl"
      >
        {previewSpecialDay?.imageUrl && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div>
                <p className="font-mono text-[11px] text-[#38BDF8]">{previewSpecialDay.village}</p>
                <h1 id="home-sd-lightbox-title" className="font-editorial text-xl font-semibold">
                  {previewSpecialDay.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => specialLightboxRef.current?.close()}
                aria-label="Görsel penceresini kapat"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-center bg-black/60 p-4">
              <img
                src={previewSpecialDay.imageUrl}
                alt={previewSpecialDay.title}
                className="max-h-[72dvh] w-auto rounded-2xl object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
              <p className="text-sm text-slate-300">{previewSpecialDay.location}</p>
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
