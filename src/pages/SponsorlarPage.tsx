import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Phone,
  Sparkles,
} from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { postJson } from "@/lib/api";
import { SponsorLogoMarquee } from "@/components/SponsorLogoMarquee";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export function SponsorlarPage() {
  const { data } = useSiteData();

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("Kırşehir");
  const [packageId, setPackageId] = useState<"rehber" | "altin" | "platin">("altin");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ referenceCode: string; message: string } | null>(null);

  useEffect(() => {
    if (window.location.hash === "#basvuru") {
      document.getElementById("basvuru")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await postJson<{ ok: boolean; referenceCode: string; message: string }>(
        "/api/sponsor-inquiry",
        {
          companyName,
          contactName,
          phone,
          sector,
          city,
          packageId,
          billingCycle: "yillik",
          slotCode: packageId === "platin" ? "GORSEL-BANNER" : packageId === "altin" ? "KAYAR-LOGO" : "REHBER",
          note,
        }
      );
      setResult(res);
      setCompanyName("");
      setContactName("");
      setPhone("");
      setSector("");
      setNote("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Başvuru iletilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeSponsors = data.sponsors.filter((s) => !s.available);

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.valilikZiyaret}
        imageAlt="Yağmurlu Köyleri Derneği kurumsal ziyaret ve sponsorluk"
        eyebrow="DESTEKÇİLERİMİZİN KATKILARI ÖĞRENCİ BURSLARINA AKTARILIR"
        title="Derneğimize Destek Veren İşletmeler & Sponsorlarımız"
        description="Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği’nin şenlik, kültür ve eğitim çalışmalarına gönülden omuz veren kıymetli hemşehri firmalarımız."
      />

      {/* Scrolling Logo Marquee */}
      <SponsorLogoMarquee />

      {/* Clean Visual Brand Directory Grid */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0369A1] uppercase">
                HEMŞEHRİ İŞLETMELERİ VİTRİNİ
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-slate-950">
                Kayıtlı Sponsor &amp; Destekçi Firmalar
              </h2>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activeSponsors.map((sponsor) => (
              <article
                key={sponsor.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    {sponsor.logoDark ? (
                      <div className="flex h-11 w-[196px] items-center justify-start overflow-hidden">
                        <img
                          src={sponsor.logoDark}
                          alt={sponsor.name}
                          width={196}
                          height={44}
                          decoding="async"
                          className="h-auto max-h-11 w-auto max-w-full object-contain object-left"
                        />
                      </div>
                    ) : (
                      <span
                        className="flex h-13 w-13 items-center justify-center rounded-2xl font-mono text-sm font-extrabold text-white shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${sponsor.accentFrom}, ${sponsor.accentTo})`,
                        }}
                      >
                        {sponsor.shortMark}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-mono text-[10px] font-bold text-[#B45309] uppercase ring-1 ring-amber-200/80">
                      {sponsor.tier === "platin" ? (
                        <>
                          <Award className="h-3 w-3" aria-hidden="true" />
                          Ana Sponsor
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Destekçi
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-4 text-xl font-semibold text-slate-950">
                    {sponsor.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#0369A1]">
                    {sponsor.sector} • {sponsor.city}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{sponsor.tagline}</p>
                </div>

                {(sponsor.website || sponsor.phone) && (
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-900/8 pt-4">
                    {sponsor.website && (
                      <a
                        href={sponsor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0C161F] px-4 font-mono text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
                      >
                        Web Sitesini Ziyaret Et
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {sponsor.phone && (
                      <a
                        href={`tel:${sponsor.phone.replace(/[^\d+]/g, "")}`}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#FAF9F6] px-4 font-mono text-xs font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-[#0C161F] hover:text-white"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {sponsor.phone}
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Simple Visual Ad / Logo Submission Section (No Rigid Pricing Table) */}
      <section id="basvuru" className="scroll-mt-24 pt-6">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-900/10 bg-[#0C161F] p-7 text-white sm:p-8">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#38BDF8] uppercase">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                GÖRÜNÜRLÜK ALANLARIMIZ
              </span>
              <h2 className="font-editorial mt-3 text-2xl font-semibold text-white sm:text-3xl">
                Firmanız Sitemizde Nasıl Yer Alır?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Sabit reklam kalıpları yerine derneğimizin estetiğine yakışan üç temiz görsel alan
                sunuyoruz:
              </p>

              <ul className="mt-6 space-y-4 text-sm">
                <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-semibold text-white">1. Ana Sayfa Kayar Logo Şeridi</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Tüm ziyaretçilerin ilk bakışta gördüğü akıcı kayar bantta firmanızın logosu,
                    sektörü ve tıklanabilir bağlantısı yer alır.
                  </p>
                </li>
                <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-semibold text-white">2. Ana Sayfa Geniş Görsel Banner</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Firmanıza özel afiş/görsel tasarım, kısa tanıtım metni ve tek tıkla telefon/web
                    yönlendirmesiyle yüksek görünürlük sağlar.
                  </p>
                </li>
                <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-semibold text-white">3. 1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği Desteği</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Web sitemizle birlikte yıllık şenlik sahnesi ve sosyal medya teşekkür
                    paylaşımlarında işletmeniz öne çıkarılır.
                  </p>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-8">
              <h2 id="sponsor-form-heading" className="font-editorial text-2xl font-semibold text-slate-950">
                Sponsorluk &amp; Reklam İletişim Formu
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Firma bilgilerinizi bırakın; dernek yönetimimiz logo veya reklam görselinizin
                yayına alınması için sizinle doğrudan iletişime geçsin.
              </p>

              {result ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
                    <div>
                      <p className="font-mono text-xs font-bold text-emerald-800">
                        KAYIT NO: {result.referenceCode}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">
                        Talebiniz Dernek Yönetimine Ulaştı
                      </h3>
                      <p className="mt-2 text-sm text-slate-700">{result.message}</p>
                      <button
                        type="button"
                        onClick={() => setResult(null)}
                        className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-slate-900 px-5 text-xs font-semibold text-white"
                      >
                        Yeni Kayıt Gönder
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  aria-labelledby="sponsor-form-heading"
                  className="mt-6 space-y-5"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sp-company" className="block text-sm font-semibold text-slate-900">
                        Firma / İşletme Adı <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sp-company"
                        name="companyName"
                        type="text"
                        autoComplete="organization"
                        required
                        minLength={2}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Örn. Anadolu Ticaret"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-sector" className="block text-sm font-semibold text-slate-900">
                        Sektör <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sp-sector"
                        name="sector"
                        type="text"
                        required
                        minLength={2}
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        placeholder="Örn. Otomotiv / İnşaat / Gıda"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="sp-contact" className="block text-sm font-semibold text-slate-900">
                        Yetkili Ad Soyad <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sp-contact"
                        name="contactName"
                        type="text"
                        autoComplete="name"
                        required
                        minLength={3}
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-phone" className="block text-sm font-semibold text-slate-900">
                        Telefon <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sp-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        required
                        minLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05XX XXX XX XX"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-city" className="block text-sm font-semibold text-slate-900">
                        Şehir <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="sp-city"
                        name="city"
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sp-area" className="block text-sm font-semibold text-slate-900">
                      Tercih Edilen Görünürlük Alanı
                    </label>
                    <select
                      id="sp-area"
                      name="packageId"
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value as typeof packageId)}
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                    >
                      <option value="altin">Ana Sayfa Kayar Logo Şeridi</option>
                      <option value="platin">Ana Sayfa Geniş Görsel Banner + Logo Şeridi</option>
                      <option value="rehber">Sponsorlar Sayfası &amp; Şenlik Desteği</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sp-note" className="block text-sm font-semibold text-slate-900">
                      Notunuz / Firma Sloganı (İsteğe Bağlı)
                    </label>
                    <textarea
                      id="sp-note"
                      name="note"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Web siteniz, Instagram hesabınız veya paylaşmak istediğiniz görsel detayları..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-4 text-base text-slate-900"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0284C7] disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Sponsorluk &amp; Reklam Talebi Gönder
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
