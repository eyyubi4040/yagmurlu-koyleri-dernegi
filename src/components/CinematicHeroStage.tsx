import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Droplets,
  GraduationCap,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { ASSETS } from "@/lib/assets";
import { useSiteData } from "@/context/SiteDataContext";
import { BrandLogo } from "./BrandLogo";

interface HeroScene {
  id: string;
  image: string;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  subtitle: string;
  location: string;
  shortLabel: string;
}

const SCENES: HeroScene[] = [
  {
    id: "havza",
    image: ASSETS.droneHavzaGenisPanorama,
    eyebrow: "YAĞMURLU HAVZASI • KURULUŞ 2018",
    headlineTop: "Altı Köyün Bereketi,",
    headlineAccent: "Bozkırın Ortak Çatısı.",
    subtitle:
      "Büyükoba, Kale, Yeniyapan, Sayobası, Armutlu ve Sarıuşağı köylerimizin kadim Karacakurt Türkmen kültürünü ve dayanışma ruhunu tek gönülde buluşturuyoruz.",
    location: "Yağmurlu Havzası • Kırşehir",
    shortLabel: "Havza & Köyler",
  },
  {
    id: "senlik",
    image: ASSETS.gobekkayaSenlik,
    eyebrow: "1 AĞUSTOS 2027 • YENİYAPAN ŞENLİĞİ",
    headlineTop: "1 Ağustos 2027’de",
    headlineAccent: "Kurtbeli Yeniyapan’dayız.",
    subtitle:
      "Gurbetten ve sıladan binlerce hemşehrimizle sarı-beyaz Yağmurlu poşuları, bozlak ezgileri ve büyük kardeşlik sofrasında 2027 şenliğimizde buluşuyoruz.",
    location: "Kurtbeli Yeniyapan • 1 Ağustos 2027",
    shortLabel: "2027 Şenliği",
  },
  {
    id: "oda",
    image: ASSETS.dernekOdasiSohbet,
    eyebrow: "KÖY ODASI & KÜLTÜR MİRASI",
    headlineTop: "Bozlakla, Kilimle",
    headlineAccent: "Yaşayan Kadim Miras.",
    subtitle:
      "Dernek odamızda büyüklerimizin tecrübesini gençlerimizin enerjisiyle birleştiriyor; düğünde, bayramda ve zor günde birbirimize omuz veriyoruz.",
    location: "Dernek Kültür Odası • Kırşehir",
    shortLabel: "Kültür Odası",
  },
  {
    id: "merkez",
    image: ASSETS.dernekMerkeziDis,
    eyebrow: "KURUMSAL & ŞEFFAF DAYANIŞMA",
    headlineTop: "2018’den Bugüne",
    headlineAccent: "Güçlü Birlik, Şeffaf Hizmet.",
    subtitle:
      "Üniversiteli gençlerimize karşılıksız burs, ihtiyaç sahibi hanelerimize sessiz destek ve altı köyümüze kalıcı eserler için hep birlikte çalışıyoruz.",
    location: "Dernek Merkezi • Kırşehir",
    shortLabel: "Dernek Merkezi",
  },
];

const SLIDE_DURATION_MS = 6500;

// Subtle ambient rain light streaks symbolizing "Yağmurlu"
const RAIN_STREAKS = [
  { left: "9%", delay: 0, duration: 2.8, height: 64 },
  { left: "22%", delay: 1.1, duration: 3.3, height: 82 },
  { left: "37%", delay: 0.5, duration: 2.6, height: 54 },
  { left: "54%", delay: 1.7, duration: 3.1, height: 76 },
  { left: "71%", delay: 0.3, duration: 2.9, height: 68 },
  { left: "86%", delay: 1.4, duration: 3.4, height: 88 },
  { left: "94%", delay: 0.8, duration: 2.7, height: 60 },
];

export function CinematicHeroStage() {
  const { data } = useSiteData();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SCENES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeScene = SCENES[activeIndex];

  return (
    <section
      aria-label="Yağmurlu Köyleri Derneği Ana Sahne"
      className="relative flex min-h-[calc(100svh-72px)] w-full flex-col justify-between overflow-hidden bg-[#071119] text-white"
    >
      {/* 1. FULL-BLEED KEN BURNS LIVING BACKGROUND STAGE (ALL LAYERS PREMOUNTED — ZERO FLASH) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#071119]">
        {SCENES.map((scene, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={scene.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? "z-[1] opacity-100" : "z-0 opacity-0"
              }`}
            >
              <img
                src={scene.image}
                alt={scene.location}
                width={1600}
                height={1000}
                fetchPriority={idx === 0 ? "high" : undefined}
                decoding="async"
                className={`h-full w-full object-cover object-center transition-transform duration-[6500ms] ease-out ${
                  isCurrent ? "scale-100" : "scale-105"
                }`}
              />
            </div>
          );
        })}

        {/* Cinematic Multi-Layer Contrast Vignette */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#071119] via-[#071119]/58 to-[#071119]/42" />
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#071119]/82 via-[#071119]/35 to-transparent" />

        {/* Signature Subtle Falling Rain Light Glints ("Yağmurlu" Atmospheric Detail) */}
        <div className="absolute inset-0 z-[3] overflow-hidden opacity-35" aria-hidden="true">
          {RAIN_STREAKS.map((drop, i) => (
            <motion.span
              key={i}
              initial={{ y: "-15%", opacity: 0 }}
              animate={{ y: "115vh", opacity: [0, 0.75, 0] }}
              transition={{
                repeat: Infinity,
                duration: drop.duration,
                delay: drop.delay,
                ease: "linear",
              }}
              style={{ left: drop.left, height: drop.height }}
              className="absolute top-0 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-[#7DD3FC] to-transparent"
            />
          ))}
        </div>
      </div>

      {/* 2. TOP FLOATING EMBLEM & LIVE LOCATION STAMP (LOCKED HEIGHT — ZERO WRAP SHIFT) */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="inline-flex h-[54px] max-w-full items-center gap-3 rounded-full border border-white/18 bg-[#0C161F]/65 py-1.5 pr-4 pl-2 backdrop-blur-xl">
          <BrandLogo size={40} priority />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-mono text-[10px] font-bold tracking-[0.14em] text-[#38BDF8] uppercase sm:tracking-[0.18em]">
              {activeScene.eyebrow}
            </p>
            <p className="flex items-center gap-1 truncate text-xs font-medium text-slate-200">
              <MapPin className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="truncate">{activeScene.location}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Slayt akışını başlat" : "Slayt akışını duraklat"}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/18 bg-[#0C161F]/55 px-4 font-mono text-[11px] font-semibold text-slate-200 backdrop-blur-xl transition-colors hover:bg-white/15"
        >
          {paused ? (
            <>
              <Play className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              DEVAM ET
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              CANLI SAHNE • 0{activeIndex + 1}/0{SCENES.length}
            </>
          )}
        </button>
      </div>

      {/* 3. CENTER-BOTTOM MONUMENTAL CINEMA TYPOGRAPHY + INTERACTIVE STORY DOCK */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pt-12 pb-8 sm:px-6 sm:pb-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          {/* Dynamic Editorial Display Headline (CSS Grid Sizer = 0.0px Vertical Jump Across All Slides) */}
          <div className="lg:col-span-8">
            <div className="grid">
              {/* Invisible sizer reserves exact max height of all 4 scenes at every viewport width */}
              {SCENES.map((scene) => (
                <div
                  key={`sizer-${scene.id}`}
                  aria-hidden="true"
                  className="pointer-events-none invisible col-start-1 row-start-1 select-none"
                >
                  <p className="font-editorial text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-6xl lg:text-[68px]">
                    {scene.headlineTop}
                    <span className="mt-1 block">{scene.headlineAccent}</span>
                  </p>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed sm:mt-5 sm:text-lg">
                    {scene.subtitle}
                  </p>
                </div>
              ))}

              {/* Active scene crossfades smoothly in exact same grid cell — zero layout shift */}
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={activeScene.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="col-start-1 row-start-1 flex flex-col justify-end"
                >
                  <h1 className="font-editorial text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-[68px]">
                    {activeScene.headlineTop}
                    <span className="mt-1 block bg-gradient-to-r from-[#7DD3FC] via-[#38BDF8] to-white bg-clip-text text-transparent">
                      {activeScene.headlineAccent}
                    </span>
                  </h1>

                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:mt-5 sm:text-lg">
                    {activeScene.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Primary Cinema Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/uyelik"
                className="inline-flex h-13 items-center gap-2.5 rounded-full bg-[#00AEEF] px-7 text-sm font-bold text-slate-950 shadow-[0_14px_34px_rgba(0,174,239,0.38)] transition-all hover:-translate-y-0.5 hover:bg-[#38BDF8] active:scale-[0.98]"
              >
                Çevrimiçi Üye Ol
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/dayanisma"
                className="inline-flex h-13 items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/20 active:scale-[0.98]"
              >
                <GraduationCap className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Burs &amp; Dayanışma Portalı
              </Link>
            </div>
          </div>

          {/* Interactive Story Reel Switcher Dock (Desktop Only — Right Bottom Corner) */}
          <div className="hidden lg:col-span-4 lg:block">
            <div
              className="grid grid-cols-2 gap-2.5"
              role="tablist"
              aria-label="Ana sahne fotoğraf seçici"
            >
              {SCENES.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative overflow-hidden rounded-2xl border p-2 text-left backdrop-blur-xl transition-all ${
                      isActive
                        ? "border-[#38BDF8] bg-[#0C161F]/80 shadow-[0_0_24px_rgba(56,189,248,0.28)]"
                        : "border-white/15 bg-[#0C161F]/45 opacity-80 hover:border-white/35 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={scene.image}
                        alt=""
                        aria-hidden="true"
                        width={64}
                        height={48}
                        className="h-10 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-bold text-[#7DD3FC]">
                          0{idx + 1}
                        </p>
                        <p className="truncate text-xs font-semibold text-white">
                          {scene.shortLabel}
                        </p>
                      </div>
                    </div>

                    {/* Animated Progress Track */}
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
                      {isActive && (
                        <motion.div
                          key={`${scene.id}-${paused ? "p" : "r"}`}
                          initial={{ width: "0%" }}
                          animate={{ width: paused ? "45%" : "100%" }}
                          transition={{
                            duration: paused ? 0.2 : SLIDE_DURATION_MS / 1000,
                            ease: "linear",
                          }}
                          className="h-full rounded-full bg-[#38BDF8]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. INTEGRATED BOTTOM GLASS TELEMETRY BAR (ZERO CLIPPING ABOVE THE FOLD) */}
      <div className="relative z-10 border-t border-white/12 bg-[#071119]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-[#38BDF8] tabular-nums">6</span>
              <span className="text-slate-300">Kardeş Köy</span>
            </div>
            <span className="hidden h-4 w-px bg-white/15 sm:inline-block" />
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-white tabular-nums">
                {data.liveStats.membershipCount}+
              </span>
              <span className="text-slate-300">Üye &amp; Gönüllü</span>
            </div>
            <span className="hidden h-4 w-px bg-white/15 sm:inline-block" />
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-amber-300 tabular-nums">
                {data.liveStats.activeScholarships}
              </span>
              <span className="text-slate-300">Aktif Burslu Öğrenci</span>
            </div>
            <span className="hidden h-4 w-px bg-white/15 md:inline-block" />
            <div className="hidden items-center gap-2 md:flex">
              <Droplets className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              <span className="text-slate-300">
                2026–2027 Burs Havuzu:{" "}
                <strong className="font-mono text-[#38BDF8]">
                  %{data.liveStats.scholarshipFundPercent}
                </strong>
              </span>
            </div>
          </div>

          <a
            href="#havza-kesif"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase transition-colors hover:text-white"
          >
            Keşfetmeye Başla
            <ChevronDown className="h-4 w-4 animate-bounce text-[#38BDF8]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
