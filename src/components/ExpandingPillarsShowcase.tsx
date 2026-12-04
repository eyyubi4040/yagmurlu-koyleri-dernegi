import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, GraduationCap, HeartHandshake, Sparkles } from "lucide-react";
import { ASSETS } from "@/lib/assets";

const PILLARS = [
  {
    id: "senlik",
    number: "01",
    badge: "1 Ağustos 2027 • Kurtbeli Yeniyapan",
    title: "2027 Geleneksel Yağmurlu Köyleri Şenliği",
    description:
      "1 Ağustos 2027’de Kurtbeli Yeniyapan’da gurbetle sılayı sarı-beyaz Yağmurlu poşuları, bozlak ezgileri ve ortak sofralarda buluşturan en büyük kültür bayramımız.",
    image: ASSETS.gobekkayaSenlik,
    to: "/faaliyetler",
    cta: "Şenlik & Faaliyet Programı",
    icon: Sparkles,
  },
  {
    id: "merkez",
    number: "02",
    badge: "Kırşehir Dernek Merkezi",
    title: "Altı Köyün Ortak Dayanışma Çatısı",
    description:
      "Ramazan gıda destekleri, kış yakacak yardımları, taziye koordinasyonu ve altı köy muhtarlığımızla kesintisiz saha iş birliği.",
    image: ASSETS.dernekMerkeziDis,
    to: "/kurumsal",
    cta: "Kurumsal Yapımız",
    icon: HeartHandshake,
  },
  {
    id: "kultur",
    number: "03",
    badge: "Karacakurt Türkmen Mirası",
    title: "Bağlama, Kilim ve Köy Odası Sohbetleri",
    description:
      "Dernek kültür odamızda büyüklerimiz ve gençlerimizle bozlak geleneğimizi, sözlü tarihimizi ve kadim imece ruhumuzu yaşatıyoruz.",
    image: ASSETS.dernekOdasiSohbet,
    to: "/kurumsal",
    cta: "Tarihçemizi İncele",
    icon: BookOpen,
  },
  {
    id: "burs",
    number: "04",
    badge: "2026–2027 Eğitim Dönemi",
    title: "Üniversite Öğrenci Burs & Mentorluk Fonu",
    description:
      "Altı kardeş köyümüzden yükseköğrenim gören gençlerimize her ay düzenli burs, staj ve mesleki rehberlik desteği sağlıyoruz.",
    image: ASSETS.egitimDayanisma,
    to: "/dayanisma",
    cta: "Burs Başvurusu & Destek",
    icon: GraduationCap,
  },
];

export function ExpandingPillarsShowcase() {
  const [activeId, setActiveId] = useState<string>("senlik");

  return (
    <section className="border-y border-slate-900/8 bg-[#0C161F] py-16 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
              İNTERAKTİF FAALİYET SAHNESİ
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Gelenekten Geleceğe Dört Temel Sütun
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Panellerin üzerine gelerek veya tıklayarak derneğimizin çalışma alanlarını gerçek
              fotoğraflarıyla keşfedin.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400">
            KEŞFETMEK İÇİN PANEL SEÇİN →
          </span>
        </div>

        {/* Desktop Interactive Expanding Accordion Panels + Mobile Stacked Cards */}
        <div className="flex flex-col gap-3.5 lg:h-[520px] lg:flex-row">
          {PILLARS.map((pillar) => {
            const isActive = activeId === pillar.id;
            const Icon = pillar.icon;

            return (
              <motion.article
                key={pillar.id}
                layout
                onMouseEnter={() => setActiveId(pillar.id)}
                onClick={() => setActiveId(pillar.id)}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border transition-colors ${
                  isActive
                    ? "min-h-[340px] border-[#38BDF8]/60 shadow-[0_24px_60px_rgba(0,0,0,0.45)] lg:flex-[2.8]"
                    : "min-h-[120px] border-white/12 opacity-85 hover:opacity-100 lg:flex-[1]"
                }`}
              >
                <img
                  src={pillar.image}
                  alt={pillar.title}
                  width={960}
                  height={680}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                    isActive ? "scale-105" : "scale-100 grayscale-[25%]"
                  }`}
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? "bg-gradient-to-t from-[#071119]/95 via-[#071119]/45 to-[#071119]/20"
                      : "bg-gradient-to-t from-[#071119]/92 via-[#071119]/65 to-[#071119]/40"
                  }`}
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                  {/* Top Index & Icon */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold tracking-widest ${
                        isActive ? "text-[#38BDF8]" : "text-slate-300"
                      }`}
                    >
                      {pillar.number}
                    </span>
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                        isActive
                          ? "bg-[#00AEEF] text-slate-950"
                          : "border border-white/20 bg-white/10 text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Bottom Dynamic Content */}
                  <div>
                    <span className="inline-block rounded-full bg-white/12 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-amber-200 uppercase backdrop-blur-md">
                      {pillar.badge}
                    </span>

                    <h3
                      className={`font-editorial mt-3 font-semibold leading-snug text-white transition-all ${
                        isActive ? "text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      {pillar.title}
                    </h3>

                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                      >
                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-200">
                          {pillar.description}
                        </p>
                        <Link
                          to={pillar.to}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-slate-950 transition-all hover:bg-[#38BDF8]"
                        >
                          {pillar.cta}
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
