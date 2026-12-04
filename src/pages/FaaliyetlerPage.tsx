import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Compass, GraduationCap, HeartHandshake, Music, Sprout } from "lucide-react";
import { ASSETS } from "@/lib/assets";
import { PhotoGallerySection } from "@/components/PhotoGallerySection";
import { SponsorLogoMarquee } from "@/components/SponsorLogoMarquee";
import { PageHeroBanner } from "@/components/PageHeroBanner";

const PROGRAMS = [
  {
    icon: Music,
    badge: "1 Ağustos 2027 • Büyük Buluşma",
    title: "2027 Geleneksel Yağmurlu Köyleri Şenliği",
    location: "Kurtbeli Yeniyapan — 1 Ağustos 2027",
    description:
      "Kırşehir’in eşsiz bozlak geleneği, yerel sanatçılar, sarı-beyaz Yağmurlu poşuları ve binlerce hemşehrimizin ortak sofrada buluşacağı 2027 şenliğimiz 1 Ağustos’ta Kurtbeli Yeniyapan’da düzenleniyor.",
    image: ASSETS.gobekkayaSenlik,
    alt: "Geleneksel Yağmurlu Köyleri Şenliği binlerce katılımcı",
  },
  {
    icon: HeartHandshake,
    badge: "Şenlik & Kültür Organizasyonu",
    title: "Şenlik Ağalığı, Gönüllü Komite & Köy Odası Buluşmaları",
    location: "Kırşehir Dernek Merkezi & Yayla Sahnesi",
    description:
      "Altı köyümüzün muhtarları, gönüllü komite üyelerimiz ve hayırsever hemşehrilerimizin omuz omuza yürüttüğü imece organizasyonları ve düzenli kültür buluşmaları.",
    image: ASSETS.senlikSahneEkip,
    alt: "Yağmurlu Köyleri Şenliği sahnesinde organizasyon ekibi ve temsilciler",
  },
  {
    icon: GraduationCap,
    badge: "Geleceğe Yatırım",
    title: "Üniversite Bursu & Kariyer Mentorluğu",
    location: "Türkiye Geneli Üniversiteler",
    description:
      "Altı köyümüzden yükseköğrenim gören evlatlarımıza karşılıksız aylık burs desteğinin yanında akademisyen ve uzman hemşehrilerimizle birebir kariyer rehberliği sunuyoruz.",
    image: ASSETS.egitimDayanisma,
    alt: "Üniversiteli gençlerin kütüphane çalışma ve mentorluk buluşması",
  },
  {
    icon: Sprout,
    badge: "Doğa & Havza Mirası",
    title: "Yağmurlu Havzası Doğası ve Bahar İmeceleri",
    location: "6 Kardeş Köy Ortak Coğrafyası",
    description:
      "Bozkırı yeşertmek için düzenlediğimiz ağaçlandırma çalışmaları, yayla temizliği ve tarihî köy çeşmelerimizin korunmasıyla memleketimizin doğal mirasına sahip çıkıyoruz.",
    image: ASSETS.havzaVadiBahar,
    alt: "Yağmurlu Havzası bahar yeşili vadisi ve tepeleri",
  },
];

export function FaaliyetlerPage() {
  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.gobekkayaSenlik}
        imageAlt="Yağmurlu Köyleri Şenliği katılımcıları"
        eyebrow="FAALİYETLER & KÜLTÜR ARŞİVİ"
        title="Kültürümüzü Yaşatan, Dayanışmayı Büyüten Projeler"
        description="1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği’nden üniversite burslarına, Ramazan sofralarından bozkır ağaçlandırma imecelerine kadar yıl boyu süren çalışmalarımız."
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          {PROGRAMS.map((program, idx) => {
            const Icon = program.icon;
            const reversed = idx % 2 === 1;
            return (
              <article
                key={program.title}
                className="grid overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm lg:grid-cols-12"
              >
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <img
                    src={program.image}
                    alt={program.alt}
                    width={800}
                    height={600}
                    loading={idx === 0 ? undefined : "lazy"}
                    fetchPriority={idx === 0 ? "high" : undefined}
                    decoding="async"
                    className="h-full min-h-[280px] w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0284C7]/10 px-3.5 py-1 text-xs font-semibold text-[#0369A1]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {program.badge}
                  </span>
                  <h2 className="font-editorial mt-4 text-3xl font-semibold text-slate-950">
                    {program.title}
                  </h2>
                  <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#B45309]">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    {program.location}
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
                    {program.description}
                  </p>
                  <div className="mt-6">
                    <Link
                      to="/dayanisma"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      Bu Çalışmaya Destek Ol
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Scrolling Sponsor Logo Strip */}
      <div className="mb-14">
        <SponsorLogoMarquee compact />
      </div>

      {/* Full Real Photo Gallery Archive */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <PhotoGallerySection />
      </section>

      {/* Annual Activity Calendar Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-900/10 bg-[#0C161F] p-8 text-white sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-widest text-[#38BDF8] uppercase">
                YILLIK DÖNGÜ
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold sm:text-3xl">
                Dört Mevsim Yaşayan Dernek Takvimi
              </h2>
            </div>
            <HeartHandshake className="h-8 w-8 text-[#38BDF8]" aria-hidden="true" />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { season: "İlkbahar", event: "Fidan Dikimi & Ramazan İftar Dayanışması" },
              { season: "Yaz", event: "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği" },
              { season: "Sonbahar", event: "Üniversite Burs Başvuruları & Gençlik Buluşması" },
              { season: "Kış", event: "Kış Yakacak Desteği & Yıllık İstişare Kurulu" },
            ].map((slot) => (
              <div
                key={slot.season}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex items-center gap-2 font-mono text-xs text-[#38BDF8]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {slot.season}
                </div>
                <p className="mt-2.5 text-sm font-medium text-slate-100">{slot.event}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
