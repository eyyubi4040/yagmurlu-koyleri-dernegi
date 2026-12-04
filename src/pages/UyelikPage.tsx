import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Printer, ShieldCheck } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { postJson } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";

const ROLE_OPTIONS = [
  {
    value: "asil-uye",
    title: "Asil Dernek Üyesi",
    desc: "Genel kurulda oy hakkı, tam kurumsal katılım ve yıllık dayanışma aidatı.",
  },
  {
    value: "gonullu",
    title: "Faaliyet Gönüllüsü",
    desc: "1 Ağustos 2027 Kurtbeli Yeniyapan Şenliği, Ramazan organizasyonları ve sosyal projelerde aktif görev.",
  },
  {
    value: "genclik-meclisi",
    title: "Gençlik & Kariyer Meclisi",
    desc: "Üniversiteli gençlerimizle mentorluk, kültür ve dijital arşiv çalışmaları.",
  },
  {
    value: "burs-destekcisi",
    title: "Düzenli Burs Destekçisi",
    desc: "Altı köyümüzden öğrencilerin eğitim yolculuğuna sürekli gönül katkısı.",
  },
] as const;

export function UyelikPage() {
  const { data, refresh } = useSiteData();
  const [searchParams] = useSearchParams();
  const initialVillage = searchParams.get("koy") || data.villages[0]?.name || "Yağmurlu Büyükoba";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const [village, setVillage] = useState(initialVillage);
  const [rolePreference, setRolePreference] =
    useState<(typeof ROLE_OPTIONS)[number]["value"]>("asil-uye");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Kırşehir");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    createdAt: string;
    message: string;
  } | null>(null);

  const goToStep = (next: 1 | 2 | 3) => {
    setError("");
    setStep(next);
    window.setTimeout(() => stepHeadingRef.current?.focus(), 60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await postJson<{
        ok: boolean;
        referenceCode: string;
        createdAt: string;
        message: string;
      }>("/api/membership", {
        fullName,
        phone,
        email,
        village,
        city,
        rolePreference,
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
            ÇEVRİMİÇİ ÜYELİK &amp; GÖNÜLLÜLÜK PORTALI
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Yağmurlu Ailesine Katılın
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-200">
            Üç kısa adımda üyelik ön kaydınızı oluşturun; dijital başvuru belgeniz ve referans
            kodunuz anında üretilsin.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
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
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">Referans No</dt>
                    <dd className="mt-1 font-mono text-base font-bold text-[#0369A1]">
                      {receipt.referenceCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">Başvuru Sahibi</dt>
                    <dd className="mt-1 text-base font-semibold text-slate-900">{fullName}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">Bağlı Köy</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{village}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-slate-500 uppercase">İkamet Şehri</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{city}</dd>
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
                      setStep(1);
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0C161F] px-6 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Yeni Başvuru Oluştur
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-[0_16px_48px_rgba(15,23,42,0.06)] sm:p-10">
              {/* Accessible Multi-Step Progress Tracker */}
              <nav aria-label="Üyelik başvuru adımları" className="mb-8">
                <ol className="grid grid-cols-3 gap-3">
                  {[
                    { num: 1, label: "Köy & Katılım" },
                    { num: 2, label: "İletişim Bilgileri" },
                    { num: 3, label: "Onay & Kayıt" },
                  ].map((s) => {
                    const isCurrent = step === s.num;
                    const isDone = step > s.num;
                    return (
                      <li
                        key={s.num}
                        aria-current={isCurrent ? "step" : undefined}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          isCurrent
                            ? "border-[#0284C7] bg-[#0284C7]/6"
                            : isDone
                              ? "border-emerald-200 bg-emerald-50/70"
                              : "border-slate-900/8 bg-[#FAF9F6]"
                        }`}
                      >
                        <p className="font-mono text-[11px] font-bold text-slate-500">
                          ADIM 0{s.num}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-900 sm:text-sm">
                          {s.label}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <form onSubmit={handleSubmit}>
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      className="space-y-6"
                    >
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-editorial text-2xl font-semibold text-slate-950 outline-none"
                      >
                        Köyünüzü ve Katılım Şeklinizi Seçin
                      </h2>

                      <div>
                        <label htmlFor="mem-village" className="block text-sm font-semibold text-slate-900">
                          Bağlı Olduğunuz Köy <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <select
                          id="mem-village"
                          name="village"
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                          className="mt-2 min-h-[50px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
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

                      <fieldset>
                        <legend className="text-sm font-semibold text-slate-900">
                          Dernekteki Rol Tercihiniz
                        </legend>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          {ROLE_OPTIONS.map((opt) => (
                            <label
                              key={opt.value}
                              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                                rolePreference === opt.value
                                  ? "border-[#0284C7] bg-[#0284C7]/6"
                                  : "border-slate-900/10 bg-[#FAF9F6] hover:border-slate-900/25"
                              }`}
                            >
                              <input
                                type="radio"
                                name="rolePreference"
                                value={opt.value}
                                checked={rolePreference === opt.value}
                                onChange={() => setRolePreference(opt.value)}
                                className="mt-1 h-4 w-4 accent-[#0284C7]"
                              />
                              <div>
                                <p className="text-sm font-semibold text-slate-900">{opt.title}</p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                  {opt.desc}
                                </p>
                              </div>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          enterKeyHint="next"
                          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0C161F] px-7 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          Devam Et
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      className="space-y-5"
                    >
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-editorial text-2xl font-semibold text-slate-950 outline-none"
                      >
                        Kişisel ve İletişim Bilgileriniz
                      </h2>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="mem-name" className="block text-sm font-semibold text-slate-900">
                            Ad Soyad <span aria-hidden="true" className="text-red-600">*</span>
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
                            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="mem-phone" className="block text-sm font-semibold text-slate-900">
                            Cep Telefonu <span aria-hidden="true" className="text-red-600">*</span>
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
                            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="mem-city" className="block text-sm font-semibold text-slate-900">
                            İkamet Ettiğiniz Şehir <span aria-hidden="true" className="text-red-600">*</span>
                          </label>
                          <input
                            id="mem-city"
                            name="city"
                            type="text"
                            autoComplete="address-level1"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Kırşehir / Ankara / İstanbul / Almanya..."
                            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="mem-email" className="block text-sm font-semibold text-slate-900">
                            E-posta (İsteğe Bağlı)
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
                            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="mem-note" className="block text-sm font-semibold text-slate-900">
                          Derneğimize İletmek İstediğiniz Not (İsteğe Bağlı)
                        </label>
                        <textarea
                          id="mem-note"
                          name="note"
                          rows={3}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Uzmanlık alanınız, öneriniz veya gönüllü olmak istediğiniz komisyon..."
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-4 text-base text-slate-900"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-900/14 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          Geri
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (fullName.trim().length < 3 || phone.trim().length < 10) {
                              setError("Lütfen ad soyad ve geçerli bir telefon numarası giriniz.");
                              return;
                            }
                            goToStep(3);
                          }}
                          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0C161F] px-7 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          Özet &amp; Onaya Geç
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                          {error}
                        </p>
                      )}
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      className="space-y-6"
                    >
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-editorial text-2xl font-semibold text-slate-950 outline-none"
                      >
                        Başvuru Özeti ve Onay
                      </h2>

                      <dl className="grid gap-4 rounded-2xl border border-slate-900/10 bg-[#FAF9F6] p-5 sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-slate-500">Ad Soyad</dt>
                          <dd className="mt-0.5 font-semibold text-slate-950">{fullName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Telefon</dt>
                          <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900">{phone}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Bağlı Köy</dt>
                          <dd className="mt-0.5 font-semibold text-[#0369A1]">{village}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Şehir &amp; Katılım</dt>
                          <dd className="mt-0.5 text-sm font-medium text-slate-900">
                            {city} • {ROLE_OPTIONS.find((r) => r.value === rolePreference)?.title}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex items-start gap-3 rounded-2xl bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-900 ring-1 ring-emerald-200">
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                        Kişisel verileriniz yalnızca Yağmurlu Köyleri Yardımlaşma ve Dayanışma
                        Derneği üyelik işlemleri ve hemşehri bilgilendirmeleri amacıyla KVKK
                        kapsamında güvenle saklanır.
                      </div>

                      {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                          {error}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-900/14 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          Bilgileri Düzenle
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-13 items-center gap-2 rounded-full bg-[#0284C7] px-8 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#0369A1] disabled:opacity-60"
                        >
                          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                          Üyelik Başvurusunu Tamamla
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
