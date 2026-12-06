import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Printer, ShieldCheck, UserCheck } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { postJson } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";

export function UyelikPage() {
  const { data, refresh } = useSiteData();
  const [searchParams] = useSearchParams();
  const initialVillage = searchParams.get("koy") || data.villages[0]?.name || "Yağmurlu Büyükoba";

  const [village, setVillage] = useState(initialVillage);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Kırşehir");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    fullName?: string;
    city?: string;
    createdAt: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (fullName.trim().length < 3) {
      setError("Lütfen adınızı ve soyadınızı tam olarak yazınız.");
      return;
    }
    if (phone.replace(/\D+/g, "").length < 10) {
      setError("Lütfen geçerli bir cep telefonu numarası giriniz (örn: 05XX XXX XX XX).");
      return;
    }
    if (city.trim().length < 2) {
      setError("Lütfen yaşadığınız şehir veya ülkeyi yazınız.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await postJson<{
        ok: boolean;
        referenceCode: string;
        fullName?: string;
        city?: string;
        createdAt: string;
        message: string;
      }>("/api/membership", {
        fullName,
        phone,
        email,
        village,
        city,
        rolePreference: "Dernek Üyesi",
        note,
      });
      setReceipt(res);
      void refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Üyelik kaydı gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#08131D] py-14 text-white sm:py-18">
        <img
          src={ASSETS.havzaYaylaYolu}
          alt="Yağmurlu Havzası yayla yolu"
          width={1600}
          height={560}
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-38"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071119]/75 via-[#071119]/70 to-[#071119]/90" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="flex justify-center">
            <BrandLogo size={72} />
          </div>
          <p className="mt-5 font-mono text-xs font-semibold tracking-[0.18em] text-[#7DD3FC] uppercase">
            ÇEVRİMİÇİ DERNEK ÜYELİK FORMU
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Yağmurlu Ailesine Katılın
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-200">
            Bilgilerinizi tek ekranda kolayca doldurun; size özel Üye Sicil Numaranız anında
            oluşturulsun.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          {receipt ? (
            /* Digital Pre-Registration Certificate Card */
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              aria-live="polite"
              className="overflow-hidden rounded-3xl border border-[#0284C7]/25 bg-white shadow-2xl"
            >
              <div className="bg-[#0C161F] p-7 text-white sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <BrandLogo size={56} />
                    <div>
                      <p className="font-mono text-[11px] tracking-widest text-[#38BDF8] uppercase">
                        DİJİTAL ÜYELİK ÖN KAYIT BELGESİ
                      </p>
                      <h2 className="font-editorial text-2xl font-semibold">
                        Yağmurlu Köyleri Derneği
                      </h2>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    KAYIT ALINDI
                  </span>
                </div>
              </div>

              <div className="p-7 sm:p-8">
                <p className="text-sm leading-relaxed text-slate-600">{receipt.message}</p>

                <dl className="mt-6 grid gap-4 rounded-2xl border border-slate-900/10 bg-[#FAF9F6] p-5 sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">
                      Üye Sicil No
                    </dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#0369A1]">
                      {receipt.referenceCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">Ad Soyad</dt>
                    <dd className="mt-1 text-base font-semibold text-slate-900">
                      {receipt.fullName || fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">Bağlı Köy</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{village}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">
                      Şehir / Ülke
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">
                      {receipt.city || city}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-900/14 bg-white px-5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Belgeyi Yazdır / Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      setFullName("");
                      setPhone("");
                      setEmail("");
                      setNote("");
                      setError("");
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0C161F] px-6 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Yeni Üye Kaydı Oluştur
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-[0_16px_48px_rgba(15,23,42,0.06)] sm:p-10">
              <div className="mb-7 flex items-start gap-3.5 border-b border-slate-900/8 pb-6">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0369A1]">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-slate-950">
                    Dernek Üyelik Başvurusu
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Sadece temel bilgilerinizi doldurmanız yeterlidir. Başvurunuz yönetim kurulu
                    onayından sonra aktif üyeliğe dönüştürülür.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="mem-name"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Adınız ve Soyadınız{" "}
                      <span aria-hidden="true" className="text-red-600">
                        *
                      </span>
                    </label>
                    <input
                      id="mem-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={3}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Örn. Mehmet Demir"
                      className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mem-phone"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Cep Telefonunuz{" "}
                      <span aria-hidden="true" className="text-red-600">
                        *
                      </span>
                    </label>
                    <input
                      id="mem-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                      minLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="mem-village"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Köyünüz{" "}
                      <span aria-hidden="true" className="text-red-600">
                        *
                      </span>
                    </label>
                    <select
                      id="mem-village"
                      name="village"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                    >
                      {data.villages.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} ({v.district})
                        </option>
                      ))}
                      <option value="Gönül Dostu / Kırşehir Hemşehrisi">
                        Gönül Dostu / Kırşehir Hemşehrisi
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mem-city"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Yaşadığınız Şehir ve Ülke{" "}
                      <span aria-hidden="true" className="text-red-600">
                        *
                      </span>
                    </label>
                    <input
                      id="mem-city"
                      name="city"
                      type="text"
                      autoComplete="address-level1"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kırşehir / Ankara / Almanya..."
                      className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="mem-email"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    E-posta Adresiniz{" "}
                    <span className="font-normal text-slate-500">(İsteğe bağlı)</span>
                  </label>
                  <input
                    id="mem-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="mt-1.5 min-h-[50px] w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="mem-note" className="block text-sm font-semibold text-slate-900">
                    Notunuz <span className="font-normal text-slate-500">(İsteğe bağlı)</span>
                  </label>
                  <textarea
                    id="mem-note"
                    name="note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Varsa derneğimize iletmek istediğiniz kısa not..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#FAF9F6] p-4 text-base text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-900 ring-1 ring-emerald-200">
                  <ShieldCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  Kişisel bilgileriniz yalnızca Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği
                  üyelik işlemleri ve hemşehri bilgilendirmeleri için KVKK kapsamında güvenle
                  saklanır.
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-8 text-base font-bold text-white shadow-[0_12px_28px_rgba(2,132,199,0.28)] transition-all hover:bg-[#0369A1] active:scale-[0.99] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                  Üyelik Başvurusunu Tamamla
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
