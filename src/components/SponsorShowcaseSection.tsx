import { Link } from "react-router-dom";
import { ArrowUpRight, Award, ImagePlus, Phone, Sparkles } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";

const SHOWCASE_BACKDROPS = [
  ASSETS.gobekkayaSenlik,
  ASSETS.droneBuyukobaVadi,
  ASSETS.droneKaleTepe,
  ASSETS.droneHavzaGenisPanorama,
];

export function SponsorShowcaseSection() {
  const { data } = useSiteData();
  const featuredBanners = data.sponsors.filter((s) => s.tier === "platin" && !s.available);

  return (
    <section
      aria-labelledby="visual-sponsors-heading"
      className="border-y border-slate-900/8 bg-[#F3F0E8]/65 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#B45309] uppercase">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              ÖNE ÇIKAN SPONSOR VİTRİNİ
            </p>
            <h2
              id="visual-sponsors-heading"
              className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
            >
              Gönül Birliği Yapan İşletmelerimiz
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Derneğimizin eğitim bursu, şenlik ve sosyal yardım faaliyetlerine sponsor olarak
              güç katan hemşehri firmalarımızın görsel vitrini.
            </p>
          </div>

          <Link
            to="/sponsorlar"
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-slate-900/14 bg-white px-5 text-xs font-semibold text-slate-900 transition-colors hover:bg-[#0C161F] hover:text-white"
          >
            Tüm Destekçiler &amp; Sponsor Ol
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Visual Editorial Sponsor Banner Cards (2-Up Wide Visual Slots) */}
        <div className="mt-9 grid gap-6 lg:grid-cols-2">
          {featuredBanners.map((sponsor, idx) => (
            <article
              key={sponsor.id}
              className="group relative overflow-hidden rounded-3xl border border-slate-900/12 p-7 text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl sm:p-8"
              style={{
                background: `linear-gradient(135deg, ${sponsor.accentFrom} 0%, ${sponsor.accentTo} 100%)`,
              }}
            >
              {/* Subtle Atmospheric Background Photo Texture */}
              <img
                src={SHOWCASE_BACKDROPS[idx % SHOWCASE_BACKDROPS.length]}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18 mix-blend-luminosity transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />

              <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                <div className="flex items-start justify-between gap-4">
                  {sponsor.logoLight ? (
                    (() => {
                      const hasDedicatedLightLogo = Boolean(
                        sponsor.logoDark && sponsor.logoLight !== sponsor.logoDark
                      );
                      return (
                        <div className="flex flex-col items-start">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-200 uppercase">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            {sponsor.id === "sp-kirsehir-web-design"
                              ? "RESMÎ DİJİTAL SPONSOR"
                              : "ÖNE ÇIKAN ANA SPONSOR"}
                          </span>
                          {hasDedicatedLightLogo ? (
                            <div className="mt-3 flex h-14 max-w-[260px] items-center justify-start overflow-hidden sm:h-15 sm:max-w-[290px]">
                              <img
                                src={sponsor.logoLight}
                                alt={sponsor.name}
                                width={260}
                                height={56}
                                decoding="async"
                                className="h-auto max-h-full w-auto max-w-full object-contain object-left drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
                              />
                            </div>
                          ) : (
                            <div className="mt-3 inline-flex h-15 max-w-[260px] items-center justify-center overflow-hidden rounded-2xl bg-white/95 px-4 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.32)] ring-1 ring-white/50 sm:h-16 sm:max-w-[290px]">
                              <img
                                src={sponsor.logoDark || sponsor.logoLight}
                                alt={sponsor.name}
                                width={240}
                                height={48}
                                decoding="async"
                                className="h-auto max-h-full w-auto max-w-full object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 font-mono text-lg font-extrabold tracking-tight text-white backdrop-blur-md">
                        {sponsor.shortMark}
                      </span>
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-200 uppercase">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          ANA DESTEKÇİ
                        </span>
                        <h3 className="font-editorial mt-1 text-2xl font-semibold text-white">
                          {sponsor.name}
                        </h3>
                      </div>
                    </div>
                  )}
                </div>

                <p className="max-w-lg text-sm leading-relaxed text-slate-200">
                  {sponsor.tagline}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <span className="font-mono text-xs text-slate-300">
                    {sponsor.sector} • {sponsor.city}
                  </span>
                  {sponsor.website ? (
                    <a
                      href={sponsor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-slate-950 transition-colors hover:bg-[#38BDF8]"
                    >
                      {sponsor.website.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/.*$/, "")}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : sponsor.phone ? (
                    <a
                      href={`tel:${sponsor.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-200"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {sponsor.phone}
                    </a>
                  ) : (
                    <Link
                      to="/sponsorlar"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-slate-950"
                    >
                      Firma Detayı
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Full-Width Visual Banner Invitation Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-3xl border border-dashed border-[#0284C7]/40 bg-white/90 p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0369A1]">
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold tracking-widest text-[#0369A1] uppercase">
                GÖRSEL REKLAM &amp; LOGO VİTRİNİ
              </p>
              <h3 className="font-editorial mt-0.5 text-xl font-semibold text-slate-950">
                Firmanızın Logosu veya Reklam Görseli Burada Yayınlansın
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Ana sayfa kayar logo şeridinde veya geniş görsel vitrinde yer alarak hemşehrilerimize
                ulaşın; tüm destekler doğrudan öğrenci burs fonuna aktarılsın.
              </p>
            </div>
          </div>

          <Link
            to="/sponsorlar#basvuru"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#0284C7] px-6 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#0369A1] active:scale-[0.98]"
          >
            Görsel / Logo Gönder
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
