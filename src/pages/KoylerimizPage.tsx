import { useSearchParams, Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Mountain, Navigation, Sparkles } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS, VILLAGE_PHOTOS } from "@/lib/assets";
import { HavzaMapExplorer } from "@/components/HavzaMapExplorer";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export function KoylerimizPage() {
  const { data } = useSiteData();
  const [searchParams] = useSearchParams();
  const initialVillage = searchParams.get("koy") || undefined;

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.droneHavzaGenisPanorama}
        imageAlt="Kırşehir Yağmurlu Havzası havadan geniş köy panoraması"
        eyebrow="YAĞMURLU HAVZASI REHBERİ"
        title="Altı Kardeş Köyümüz, Bir Ortak Gönül Coğrafyası"
        description="Kırşehir Merkez’e bağlı Büyükoba, Kale, Yeniyapan, Sayobası ve Armutlu ile Kaman ilçemize bağlı Sarıuşağı köylerimizin coğrafi özellikleri ve kültürel mirası."
      />

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <HavzaMapExplorer villages={data.villages} initialVillageId={initialVillage} />

          {/* Real Havza Drone Landscape Triptych */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                src: ASSETS.droneYaylaYerlesim,
                title: "Yamaçlar Arasında Yayla Yerleşimi",
                alt: "Yağmurlu yayla sırtları arasında havadan köy yerleşimi",
              },
              {
                src: ASSETS.droneYaylaKavsak,
                title: "Köylerimizi Bağlayan Yayla Yolları",
                alt: "Yağmurlu Havzası köylerini birbirine bağlayan bozkır yolu ve çeşme kavşağı",
              },
              {
                src: ASSETS.droneSehitlikBayrak,
                title: "Şehit Er Kemal Akça Kabri & Şehitliğimiz",
                alt: "Türk bayrağının dalgalandığı Şehit Er Kemal Akça kabri ve köy mezarlığı",
              },
            ].map((item) => (
              <figure
                key={item.title}
                className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-sm"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  width={640}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-xs font-semibold text-slate-700">
                  {item.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Complete 6-Village Editorial Dossier Grid */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-editorial text-3xl font-semibold text-slate-950">
            Köylerimizin Detaylı Profilleri
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.villages.map((village, idx) => (
              <article
                key={village.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                    <img
                      src={VILLAGE_PHOTOS[village.id] || ASSETS.heroHavza}
                      alt={`${village.name} manzarası`}
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C161F]/75 via-transparent to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#00AEEF] px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-950">
                        0{idx + 1} / 0{data.villages.length}
                      </span>
                      <span className="rounded-full bg-[#0C161F]/75 px-3 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
                        {village.district}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                  <h3 className="font-editorial text-2xl font-bold text-slate-950">
                    {village.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#B45309]">{village.highlight}</p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{village.summary}</p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1.5 font-mono">
                      <Navigation className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      ~{village.distanceKm} km
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1.5 font-mono">
                      <Mountain className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      {village.elevationM} m
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                      {village.landmark}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-1.5 border-t border-slate-900/8 pt-4">
                    {village.heritage.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-1">
                  <Link
                    to={`/uyelik?koy=${encodeURIComponent(village.name)}`}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-slate-900/12 bg-[#FAF9F6] text-xs font-semibold text-slate-900 transition-colors hover:bg-[#0C161F] hover:text-white"
                  >
                    {village.name.replace("Yağmurlu ", "")} Temsilciliğine Üye Ol
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
