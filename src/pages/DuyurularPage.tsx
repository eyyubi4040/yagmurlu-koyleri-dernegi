import { useEffect, useState } from "react";
import { ArrowRight, Calendar, MapPin, Search } from "lucide-react";
import { ANNOUNCEMENT_PHOTOS, ASSETS } from "@/lib/assets";
import { fetchAnnouncements, formatTurkishDate } from "@/lib/api";
import { useSiteData } from "@/context/SiteDataContext";
import type { Announcement } from "@/lib/types";
import { AnnouncementDialog } from "@/components/AnnouncementDialog";
import { SponsorLogoMarquee } from "@/components/SponsorLogoMarquee";
import { PageHeroBanner } from "@/components/PageHeroBanner";

const CATEGORIES = ["Tümü", "Burs", "Etkinlik", "Duyuru", "Taziye"] as const;

export function DuyurularPage() {
  const { data } = useSiteData();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Tümü");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Announcement[]>(data.announcements);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Announcement | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchAnnouncements({ category, q: query });
        if (active) setItems(res.items);
      } catch {
        // Fallback to client filter if offline
        if (active) {
          const q = query.trim().toLocaleLowerCase("tr-TR");
          setItems(
            data.announcements.filter((a) => {
              const catOk = category === "Tümü" || a.category === category;
              const qOk =
                !q ||
                a.title.toLocaleLowerCase("tr-TR").includes(q) ||
                a.excerpt.toLocaleLowerCase("tr-TR").includes(q);
              return catOk && qOk;
            })
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = window.setTimeout(() => void load(), 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [category, query, data.announcements]);

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.senlikSahneEkip}
        imageAlt="Yağmurlu Köyleri Şenliği sahne ekibi"
        eyebrow="HABERLER, DUYURULAR & TAZİYE"
        title="Yağmurlu Havzasından Güncel Gelişmeler"
        description="Burs takvimi, 1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği toplantıları, sosyal destek kampanyaları ve hemşehri duyurularını buradan takip edebilirsiniz."
      >
        <search className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <form onSubmit={(e) => e.preventDefault()} className="relative w-full max-w-md">
            <label htmlFor="announcement-search" className="visually-hidden">
              Duyurularda ara
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="announcement-search"
              type="search"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoCorrect="off"
              placeholder="Duyuru, köy veya konu ara..."
              className="min-h-[48px] w-full rounded-full border border-white/20 bg-white pr-5 pl-11 text-sm text-slate-900 shadow-md"
            />
          </form>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Duyuru kategorileri">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[42px] rounded-full px-4 text-xs font-semibold transition-all ${
                  category === cat
                    ? "bg-[#00AEEF] text-slate-950"
                    : "border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </search>
      </PageHeroBanner>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div role="status" aria-live="polite" className="mb-6 font-mono text-xs text-slate-500">
            {loading ? "Duyurular güncelleniyor..." : `${items.length} kayıt listeleniyor`}
          </div>

          {items.length === 0 ? (
            <div className="rounded-3xl border border-slate-900/10 bg-white p-12 text-center">
              <p className="font-editorial text-xl font-semibold text-slate-900">
                Aramanızla eşleşen duyuru bulunamadı.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Farklı bir anahtar kelime deneyebilir veya tüm kategorileri seçebilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("Tümü");
                  setQuery("");
                }}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                      <img
                        src={item.imageUrl || ANNOUNCEMENT_PHOTOS[item.id] || ASSETS.heroHavza}
                        alt={item.title}
                        width={800}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C161F]/70 via-transparent to-transparent" />
                      <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="rounded-full bg-[#00AEEF] px-3 py-1 font-semibold text-slate-950">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C161F]/75 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                          <Calendar className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                          {formatTurkishDate(item.date)}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h2 className="font-editorial text-2xl font-bold leading-snug text-slate-950">
                        {item.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.excerpt}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900/8 bg-[#FAF9F6]/70 px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                      {item.village}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-slate-900 ring-1 ring-slate-900/10 transition-colors hover:bg-[#0C161F] hover:text-white"
                    >
                      Tamamını Oku
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mt-10">
        <SponsorLogoMarquee compact />
      </div>

      <AnnouncementDialog announcement={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
