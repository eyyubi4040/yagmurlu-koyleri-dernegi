import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";

interface SponsorLogoMarqueeProps {
  compact?: boolean;
}

const MARQUEE_SPEED_PX_PER_SEC = 52;

export function SponsorLogoMarquee({ compact = false }: SponsorLogoMarqueeProps) {
  const { data } = useSiteData();
  const items = data.sponsors;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const posRef = useRef(0);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const firstGroup = firstGroupRef.current;
    if (!scroller || !firstGroup) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    posRef.current = scroller.scrollLeft;

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 50) / 1000;
      lastTime = now;

      if (!pausedRef.current) {
        const loopWidth = firstGroup.offsetWidth;
        if (loopWidth > 0) {
          posRef.current += MARQUEE_SPEED_PX_PER_SEC * dt;
          if (posRef.current >= loopWidth) {
            posRef.current -= loopWidth;
          }
          scroller.scrollLeft = posRef.current;
        }
      } else {
        posRef.current = scroller.scrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [items.length]);

  const pauseNow = () => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    pausedRef.current = true;
  };

  const resumeLater = (delayMs = 0) => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    if (delayMs <= 0) {
      if (scrollerRef.current) posRef.current = scrollerRef.current.scrollLeft;
      pausedRef.current = false;
      return;
    }
    resumeTimerRef.current = window.setTimeout(() => {
      if (scrollerRef.current) posRef.current = scrollerRef.current.scrollLeft;
      pausedRef.current = false;
      resumeTimerRef.current = null;
    }, delayMs);
  };

  const renderCard = (sponsor: (typeof items)[number], idx: number, isDuplicate: boolean) => {
    const isAvailable = Boolean(sponsor.available);
    const cardClass = `group flex h-[70px] w-[264px] shrink-0 items-center gap-3 rounded-2xl border px-3.5 transition-shadow duration-300 sm:w-[296px] sm:gap-3.5 sm:px-4 sm:hover:-translate-y-0.5 hover:shadow-md ${
      isAvailable
        ? "border-dashed border-[#0284C7]/45 bg-[#F0F9FF] hover:bg-[#E0F2FE]"
        : "border-slate-900/10 bg-[#FAF9F6] hover:border-[#0284C7]/35 hover:bg-white"
    }`;

    const innerContent = sponsor.logoDark ? (
      <div className="flex w-full items-center justify-between gap-2.5">
        <div className="flex h-11 w-[172px] shrink-0 items-center justify-center overflow-hidden sm:w-[196px]">
          <img
            src={sponsor.logoDark}
            alt={sponsor.name}
            width={196}
            height={44}
            decoding="async"
            className="h-auto max-h-11 w-auto max-w-full object-contain"
          />
        </div>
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

    const key = `${isDuplicate ? "dup-" : ""}${sponsor.id}-${idx}`;

    if (sponsor.website) {
      return (
        <a
          key={key}
          href={sponsor.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-hidden={isDuplicate ? true : undefined}
          tabIndex={isDuplicate ? -1 : 0}
          className={cardClass}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link
        key={key}
        to={isAvailable ? "/sponsorlar#basvuru" : "/sponsorlar"}
        aria-hidden={isDuplicate ? true : undefined}
        tabIndex={isDuplicate ? -1 : 0}
        className={cardClass}
      >
        {innerContent}
      </Link>
    );
  };

  return (
    <section
      aria-label="Dernek destekçileri ve sponsor logoları"
      className={`relative overflow-x-clip border-b border-slate-900/8 bg-white ${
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

      {/* Native scrollLeft Infinite Strip (Zero GPU transform tile clipping on iOS Safari) */}
      <div
        ref={scrollerRef}
        onMouseEnter={pauseNow}
        onMouseLeave={() => resumeLater(0)}
        onFocus={pauseNow}
        onBlur={() => resumeLater(0)}
        onTouchStart={pauseNow}
        onTouchEnd={() => resumeLater(900)}
        onTouchCancel={() => resumeLater(900)}
        className="sponsor-marquee-scroller relative flex w-full py-1"
      >
        <div
          ref={firstGroupRef}
          className="flex shrink-0 items-center gap-3.5 pr-3.5 sm:gap-4 sm:pr-4"
        >
          {items.map((sponsor, idx) => renderCard(sponsor, idx, false))}
        </div>
        <div
          className="flex shrink-0 items-center gap-3.5 pr-3.5 sm:gap-4 sm:pr-4"
          aria-hidden="true"
        >
          {items.map((sponsor, idx) => renderCard(sponsor, idx, true))}
        </div>
      </div>
    </section>
  );
}
