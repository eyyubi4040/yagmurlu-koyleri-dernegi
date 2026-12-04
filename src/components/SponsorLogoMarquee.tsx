import { Link } from "react-router-dom";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";

interface SponsorLogoMarqueeProps {
  compact?: boolean;
}

export function SponsorLogoMarquee({ compact = false }: SponsorLogoMarqueeProps) {
  const { data } = useSiteData();
  const items = data.sponsors;
  // Duplicate array for seamless 50% CSS translate3d loop
  const looped = [...items, ...items];

  return (
    <section
      aria-label="Dernek destekçileri ve sponsor logoları"
      className={`relative overflow-hidden border-b border-slate-900/8 bg-white ${
        compact ? "py-6" : "py-9 sm:py-11"
      }`}
    >
      <div className="mx-auto mb-5 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-[#B45309]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-slate-600 uppercase">
            DERNEĞİMİZE DESTEK VEREN İŞLETMELER &amp; SPONSORLAR
          </p>
        </div>

        <Link
          to="/sponsorlar#basvuru"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] transition-colors hover:text-[#0C161F]"
        >
          Logonuz Burada Yer Alsın
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Smooth Infinite Scrolling Logo Strip */}
      <div className="sponsor-marquee-wrap sponsor-marquee-mask relative w-full overflow-hidden py-1">
        <div className="sponsor-marquee-track gap-4 px-2">
          {looped.map((sponsor, idx) => {
            const isAvailable = Boolean(sponsor.available);
            const cardClass = `group flex min-w-[260px] shrink-0 items-center gap-3.5 rounded-2xl border px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:min-w-[290px] ${
              isAvailable
                ? "border-dashed border-[#0284C7]/45 bg-[#F0F9FF]/70 hover:bg-[#E0F2FE]/80"
                : "border-slate-900/10 bg-[#FAF9F6]/85 hover:border-[#0284C7]/35 hover:bg-white"
            }`;

            const innerContent = sponsor.logoDark ? (
              <div className="flex w-full items-center justify-between gap-3">
                <img
                  src={sponsor.logoDark}
                  alt={sponsor.name}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-auto max-w-[215px] object-contain"
                />
                <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-violet-800">
                  SPONSOR
                </span>
              </div>
            ) : (
              <>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold tracking-tight text-white shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${sponsor.accentFrom}, ${sponsor.accentTo})`,
                  }}
                >
                  {isAvailable ? (
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    sponsor.shortMark
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900 group-hover:text-[#0369A1]">
                    {sponsor.name}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-500">
                    {sponsor.sector} • {sponsor.city}
                  </p>
                </div>
              </>
            );

            if (sponsor.website) {
              return (
                <a
                  key={`${sponsor.id}-${idx}`}
                  href={sponsor.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-hidden={idx >= items.length ? true : undefined}
                  tabIndex={idx >= items.length ? -1 : 0}
                  className={cardClass}
                >
                  {innerContent}
                </a>
              );
            }

            return (
              <Link
                key={`${sponsor.id}-${idx}`}
                to={isAvailable ? "/sponsorlar#basvuru" : "/sponsorlar"}
                aria-hidden={idx >= items.length ? true : undefined}
                tabIndex={idx >= items.length ? -1 : 0}
                className={cardClass}
              >
                {innerContent}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
