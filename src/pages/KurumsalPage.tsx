import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpenCheck, Droplets, Scale, ShieldCheck, Users } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { BrandLogo } from "@/components/BrandLogo";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export function KurumsalPage() {
  const { data } = useSiteData();

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.dernekMerkeziDis}
        imageAlt="Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği merkezi"
        eyebrow="KURUMSAL & TARİHÇE • EST. 2018"
        title="Bozkırın Kadim Kültüründen Modern Dayanışma Çatısına"
        description="2018 yılında Kırşehir’de kurulan Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği; aynı tarihî kökten gelen altı kardeş köyümüzün ortak sesi, eğitim destekçisi ve kültür koruyucusudur."
      />

      {/* Story + Emblem Meaning Section */}
      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 text-[15px] leading-relaxed text-slate-700 lg:col-span-7">
            <h2 className="font-editorial text-3xl font-semibold text-slate-950">
              Karacakurt Türkmen Mirası ve Yağmurlu Havzası
            </h2>
            <p>
              Kırşehir yöresinde tarihî olarak konar-göçer Karacakurt Türkmen kültürünün izlerini
              taşıyan Yağmurlu Havzası; Büyükoba, Kale, Yeniyapan, Sayobası, Armutlu ve Kaman
              ilçemize bağlı Sarıuşağı köylerinden oluşan güçlü bir gönül coğrafyasıdır.
            </p>
            <p>
              Yüzyıllar boyunca yaylak-kışlak düzeniyle Kanere ve Göbekkaya yaylalarında bir
              araya gelen atalarımızın imece ruhunu günümüz şehir yaşamına taşımak amacıyla 2018
              yılında derneğimiz kurulmuştur.
            </p>
            <p>
              Bugün Kırşehir merkezden Türkiye’nin dört bir yanındaki ve yurt dışındaki
              hemşehrilerimize kadar uzanan geniş ailemizle; öğrenci bursları, sosyal yardımlar,
              taziye dayanışması ve geleneksel şenliklerimizi kurumsal bir disiplinle
              sürdürüyoruz.
            </p>
          </div>

          {/* Restored Crisp Emblem Identity Card */}
          <div className="rounded-3xl border border-slate-900/10 bg-white p-8 text-center shadow-[0_16px_48px_rgba(15,23,42,0.06)] lg:col-span-5">
            <div className="flex justify-center">
              <BrandLogo size={172} />
            </div>
            <p className="mt-6 font-mono text-xs font-semibold tracking-widest text-[#0369A1] uppercase">
              AMBLEMİMİZİN ANLAMI
            </p>
            <h3 className="font-editorial mt-2 text-2xl font-semibold text-slate-950">
              Bir Ana Damla, Altı Kardeş Köy ve Yeşeren Filiz
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Merkezdeki büyük yağmur damlası ortak dayanışma çatımızı, içindeki filizlenen dal
              genç nesillere ve eğitime verdiğimiz umudu, çevredeki altı yağmur damlası ise
              Yağmurlu Havzası’nın altı kardeş köyünü simgeler.
            </p>
          </div>
        </div>
      </section>

      {/* Core Institutional Values */}
      <section className="border-y border-slate-900/8 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Tam Şeffaflık & Hesap Verebilirlik",
                desc: "Derneğimize yapılan her aidat ve bağış yalnızca resmi banka hesaplarından kayıt altına alınır, düzenli denetim raporlarıyla paylaşılır.",
              },
              {
                icon: Droplets,
                title: "Eşit Temsil & Köy Kardeşliği",
                desc: "Altı köyümüzün her biri dernek yönetiminde ve faaliyetlerinde eşit söz hakkına ve gönül ortaklığına sahiptir.",
              },
              {
                icon: Scale,
                title: "Siyaset Üstü Sivil Dayanışma",
                desc: "Derneğimiz hiçbir ayrım gözetmeksizin yalnızca hemşehri hukuku, eğitim, kültür ve insanî yardımlaşma ilkeleriyle hareket eder.",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-900/10 bg-[#FAF9F6] p-6"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0284C7]/12 text-[#0369A1]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-editorial mt-4 text-xl font-semibold text-slate-950">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Board & Commissions */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#B45309] uppercase">
                YÖNETİŞİM YAPISI
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-slate-950">
                Yönetim Kurulu &amp; Çalışma Komisyonları
              </h2>
            </div>
            <Link
              to="/uyelik"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Komisyonlara Gönüllü Katıl
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.board.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-slate-900/10 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0284C7]/10 px-3 py-1 text-xs font-semibold text-[#0369A1]">
                    {member.role}
                  </span>
                  <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </div>
                <h3 className="font-editorial mt-4 text-xl font-semibold text-slate-950">
                  {member.name}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#B45309]">{member.village}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{member.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real Association Headquarters & Protocol Showcase */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <figure className="overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm">
            <img
              src={ASSETS.dernekMerkeziDis}
              alt="Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği merkezi önünde yönetim ve üyeler"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
            <figcaption className="p-5">
              <p className="font-mono text-[11px] font-semibold text-[#0369A1] uppercase">
                KIRŞEHİR DERNEK MERKEZİMİZ
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Altı köyümüzün buluşma noktası olan dernek merkezimiz ve yönetim kurulumuz.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm">
            <img
              src={ASSETS.valilikZiyaret}
              alt="Kırşehir Valiliği protokol ziyareti ve Yağmurlu Köyleri poşusu takdimi"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-top"
            />
            <figcaption className="p-5">
              <p className="font-mono text-[11px] font-semibold text-[#B45309] uppercase">
                KURUMSAL TEMSİL &amp; PROTOKOL
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Kırşehir protokol ziyaretimizde dernek amblemli geleneksel Yağmurlu poşumuzun takdimi.
              </p>
            </figcaption>
          </figure>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-slate-900/10 bg-[#0C161F] text-white lg:grid-cols-12">
          <div className="p-8 sm:p-10 lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
              DERNEK TÜZÜĞÜ ÖZETİ
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-semibold text-white">
              Ortak Amaçlarımız
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-300">
              <li>• Altı köyümüzün tarihî, kültürel ve sosyal bağlarını güçlendirmek.</li>
              <li>• İhtiyaç sahibi üniversite öğrencilerimize karşılıksız eğitim bursu sağlamak.</li>
              <li>• Düğün, bayram, yayla şenliği ve taziye günlerinde hemşehrilerimizi buluşturmak.</li>
              <li>• Köylerimizin altyapı, çevre ve ağaçlandırma girişimlerine destek olmak.</li>
            </ul>
          </div>
          <div className="lg:col-span-6">
            <img
              src={ASSETS.dernekOdasiSohbet}
              alt="Yağmurlu Köyleri Derneği kültür odasında istişare toplantısı"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="h-full min-h-[260px] w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
