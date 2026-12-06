import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { IbanQuickCard } from "@/components/IbanQuickCard";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { SocialLinks } from "@/components/SocialLinks";

const TOPIC_LABELS: Record<
  "genel" | "taziye-bildirimi" | "burs-destegi" | "senlik-organizasyon" | "uyelik",
  string
> = {
  genel: "Genel Bilgi & Öneri",
  "taziye-bildirimi": "Acil Taziye / Vefat Bildirimi",
  "burs-destegi": "Öğrenci Bursu & Bağış",
  "senlik-organizasyon": "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği",
  uyelik: "Üyelik İşlemleri",
};

function sanitizeWhatsappDigits(raw?: string): string {
  const digits = (raw || "905000000000").replace(/\D+/g, "");
  if (digits.startsWith("0") && digits.length === 11) return `9${digits}`;
  if (digits.length === 10 && digits.startsWith("5")) return `90${digits}`;
  return digits || "905000000000";
}

export function IletisimPage() {
  const { data } = useSiteData();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<keyof typeof TOPIC_LABELS>("genel");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    referenceCode?: string;
    message: string;
    whatsappUrl: string;
  } | null>(null);

  const whatsappDigits = sanitizeWhatsappDigits(data.bankInfo.whatsappPhone);
  const directWhatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Merhaba, Yağmurlu Köyleri Derneği web sitesi üzerinden ulaşıyorum."
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 3) {
      setError("Ad soyad en az 3 karakter olmalıdır.");
      return;
    }
    if (trimmedPhone.length < 10) {
      setError("Geçerli bir telefon numarası giriniz.");
      return;
    }
    if (trimmedMessage.length < 10) {
      setError("Mesajınız en az 10 karakter olmalıdır.");
      return;
    }

    const topicLabel = TOPIC_LABELS[topic];
    const waLines = [
      "*Yağmurlu Köyleri Derneği — Mesaj & Taziye Bildirimi*",
      "",
      `*Konu:* ${topicLabel}`,
      `*Ad Soyad:* ${trimmedName}`,
      `*Telefon:* ${trimmedPhone}`,
      "",
      "*Mesaj:*",
      trimmedMessage,
    ];
    const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
      waLines.join("\n")
    )}`;

    // Open WhatsApp synchronously within user gesture so iOS Safari & Chrome never block it
    const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    setResult({
      message:
        "Mesajınız derneğimizin WhatsApp hattına hazırlandı. WhatsApp penceresinde 'Gönder' tuşuna basarak iletebilirsiniz.",
      whatsappUrl,
    });
    setFullName("");
    setPhone("");
    setMessage("");

    // Also archive a backup record in GCS/Admin panel without blocking WhatsApp delivery
    void fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        fullName: trimmedName,
        phone: trimmedPhone,
        topic,
        message: trimmedMessage,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { referenceCode?: string } | null) => {
        if (json?.referenceCode) {
          setResult((prev) => (prev ? { ...prev, referenceCode: json.referenceCode } : prev));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        setSubmitting(false);
        if (!opened) {
          window.location.href = whatsappUrl;
        }
      });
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
                  <a
                    href={`tel:+${whatsappDigits}`}
                    className="font-mono font-semibold hover:text-[#0369A1]"
                  >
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
              <div className="mt-5 grid gap-2.5 border-t border-slate-900/8 pt-4 sm:grid-cols-2">
                <a
                  href={directWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#16A34A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#15803D]"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                  WhatsApp Hattı
                </a>
                {data.bankInfo.mapsUrl && (
                  <a
                    href={data.bankInfo.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Haritada Yol Tarifi
                  </a>
                )}
              </div>

              <div className="mt-4 border-t border-slate-900/8 pt-4">
                <p className="mb-2.5 font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Resmî Sosyal Medya Hesaplarımız
                </p>
                <SocialLinks variant="light" />
              </div>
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
                İlettiğiniz mesaj ve acil taziye bildirimleri doğrudan derneğimizin WhatsApp hattına
                yönlendirilir ve eş zamanlı olarak sekreterya kaydına alınır.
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
                      {result.referenceCode && (
                        <p className="font-mono text-xs font-bold text-emerald-800">
                          KAYIT NO: {result.referenceCode}
                        </p>
                      )}
                      <p className="mt-1 text-base font-semibold text-slate-900">
                        {result.message}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <a
                          href={result.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#16A34A] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#15803D]"
                        >
                          <WhatsAppIcon className="h-[18px] w-[18px]" />
                          WhatsApp’ta Gönder
                        </a>
                        <button
                          type="button"
                          onClick={() => setResult(null)}
                          className="inline-flex min-h-[42px] items-center rounded-full bg-slate-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                        >
                          Yeni Mesaj Yaz
                        </button>
                      </div>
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
                    className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#15803D] active:scale-[0.99] disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <WhatsAppIcon className="h-5 w-5" />
                    )}
                    WhatsApp Hattına Gönder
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
