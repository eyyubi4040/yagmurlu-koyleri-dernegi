import { useState } from "react";
import { CheckCircle2, ChevronDown, Clock, ExternalLink, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { postJson } from "@/lib/api";
import { IbanQuickCard } from "@/components/IbanQuickCard";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export function IletisimPage() {
  const { data } = useSiteData();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<
    "genel" | "taziye-bildirimi" | "burs-destegi" | "senlik-organizasyon" | "uyelik"
  >("genel");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ referenceCode: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await postJson<{ ok: boolean; referenceCode: string; message: string }>(
        "/api/contact",
        { fullName, phone, topic, message }
      );
      setResult(res);
      setFullName("");
      setPhone("");
      setMessage("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Mesaj gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.dernekOdasiSohbet}
        imageAlt="Yağmurlu Köyleri Derneği kültür odası"
        eyebrow="İLETİŞİM & KOORDİNASYON"
        title="Derneğimizle Doğrudan İletişime Geçin"
        description="Üyelik, öğrenci bursları, 1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği veya acil taziye bildirimleri için Kırşehir merkez sekreteryamıza 7/24 ulaşabilirsiniz."
      />

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Contact Cards & IBAN */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm">
              <img
                src={ASSETS.dernekMerkeziDis}
                alt="Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği Kırşehir Merkezi"
                width={800}
                height={520}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-6 sm:p-7">
              <h2 className="font-editorial text-2xl font-semibold text-slate-950">
                Kırşehir Dernek Merkezi
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <a
                    href={data.bankInfo.mapsUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0369A1] hover:underline"
                  >
                    {data.bankInfo.address}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <a href="tel:+905000000000" className="font-mono font-semibold hover:text-[#0369A1]">
                    {data.bankInfo.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <a href={`mailto:${data.bankInfo.email}`} className="hover:text-[#0369A1]">
                    {data.bankInfo.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
                  <span>Hafta İçi 09:00 – 18:00 • Taziye Hattı 7/24 Aktif</span>
                </li>
              </ul>
              {data.bankInfo.mapsUrl && (
                <div className="mt-5 border-t border-slate-900/8 pt-4">
                  <a
                    href={data.bankInfo.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Google Haritalar’da Yol Tarifi Al
                  </a>
                </div>
              )}
              </div>
            </div>

            <IbanQuickCard variant="light" />
          </div>

          {/* Right: Fast Contact & Taziye Notification Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-8">
              <h2 id="contact-form-title" className="font-editorial text-2xl font-semibold text-slate-950">
                Mesaj &amp; Taziye Bildirim Formu
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                İlettiğiniz mesajlar doğrudan dernek yönetim sekreteryamıza düşer ve aynı gün
                dönüş sağlanır.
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
                      <p className="mt-1 text-base font-semibold text-slate-900">
                        {result.message}
                      </p>
                      <button
                        type="button"
                        onClick={() => setResult(null)}
                        className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-slate-900 px-5 text-xs font-semibold text-white"
                      >
                        Yeni Mesaj Gönder
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  aria-labelledby="contact-form-title"
                  className="mt-6 space-y-5"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-sm font-semibold text-slate-900">
                        Ad Soyad <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="c-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        minLength={3}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-phone" className="block text-sm font-semibold text-slate-900">
                        Telefon <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="c-phone"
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
                  </div>

                  <div>
                    <label htmlFor="c-topic" className="block text-sm font-semibold text-slate-900">
                      Konu Başlığı
                    </label>
                    <select
                      id="c-topic"
                      name="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as typeof topic)}
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                    >
                      <option value="genel">Genel Bilgi &amp; Öneri</option>
                      <option value="taziye-bildirimi">Acil Taziye / Vefat Bildirimi</option>
                      <option value="burs-destegi">Öğrenci Bursu &amp; Bağış</option>
                      <option value="senlik-organizasyon">1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği</option>
                      <option value="uyelik">Üyelik İşlemleri</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="c-msg" className="block text-sm font-semibold text-slate-900">
                      Mesajınız <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="c-msg"
                      name="message"
                      rows={5}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Mesajınızı veya taziye bilgisini buraya yazabilirsiniz..."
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
                    className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-800 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Mesajı Derneğe İlet
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Native <details> FAQ Accordion */}
      <section className="pt-6">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#B45309] uppercase">
              SIKÇA SORULAN SORULAR
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-slate-950">
              Merak Edilenler
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {data.faq.map((item) => (
              <details
                key={item.question}
                name="faq-group"
                className="group rounded-2xl border border-slate-900/10 bg-white p-5 shadow-sm open:border-[#0284C7]/35"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-slate-950">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 group-open:text-[#0284C7]"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3.5 border-t border-slate-900/8 pt-3.5 text-sm leading-relaxed text-slate-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
