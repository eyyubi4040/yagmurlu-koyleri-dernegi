import { useState } from "react";
import { CheckCircle2, GraduationCap, HeartHandshake, Loader2, ShieldCheck } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";
import { ASSETS } from "@/lib/assets";
import { postJson } from "@/lib/api";
import { IbanQuickCard } from "@/components/IbanQuickCard";
import { PageHeroBanner } from "@/components/PageHeroBanner";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

export function DayanismaPage() {
  const { data, refresh } = useSiteData();
  const [activeTab, setActiveTab] = useState<"destek" | "burs">("destek");

  // Solidarity Pledge Form State
  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [fundType, setFundType] = useState<"ogrenci-bursu" | "kis-dayanisma" | "senlik-kultur" | "genel-dernek">("ogrenci-bursu");
  const [amount, setAmount] = useState<number>(1000);
  const [recurring, setRecurring] = useState(true);
  const [pledgeSubmitting, setPledgeSubmitting] = useState(false);
  const [pledgeResult, setPledgeResult] = useState<{ referenceCode: string; message: string } | null>(null);
  const [pledgeError, setPledgeError] = useState("");

  // Student Scholarship Application State
  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentVillage, setStudentVillage] = useState("Yağmurlu Büyükoba");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [grade, setGrade] = useState("1. Sınıf");
  const [statement, setStatement] = useState("");
  const [bursSubmitting, setBursSubmitting] = useState(false);
  const [bursResult, setBursResult] = useState<{ referenceCode: string; message: string } | null>(null);
  const [bursError, setBursError] = useState("");

  const handlePledgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPledgeError("");
    setPledgeSubmitting(true);
    try {
      const res = await postJson<{ ok: boolean; referenceCode: string; message: string }>(
        "/api/donation-pledge",
        { donorName, phone: donorPhone, fundType, amount: Number(amount), recurring }
      );
      setPledgeResult({ referenceCode: res.referenceCode, message: res.message });
      void refresh();
    } catch (err: unknown) {
      setPledgeError(err instanceof Error ? err.message : "Destek kaydı oluşturulamadı.");
    } finally {
      setPledgeSubmitting(false);
    }
  };

  const handleScholarshipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBursError("");
    setBursSubmitting(true);
    try {
      const res = await postJson<{ ok: boolean; referenceCode: string; message: string }>(
        "/api/scholarship",
        {
          studentName,
          phone: studentPhone,
          email: studentEmail,
          village: studentVillage,
          university,
          department,
          grade,
          statement,
        }
      );
      setBursResult({ referenceCode: res.referenceCode, message: res.message });
      void refresh();
    } catch (err: unknown) {
      setBursError(err instanceof Error ? err.message : "Başvuru gönderilemedi.");
    } finally {
      setBursSubmitting(false);
    }
  };

  return (
    <div className="pb-20">
      <PageHeroBanner
        image={ASSETS.egitimDayanisma}
        imageAlt="Eğitim ve öğrenci burs dayanışması"
        eyebrow="BURS & DAYANIŞMA PORTALI"
        title="Bir Öğrencinin Yarınına, Bir Ailenin Sofrasına Umut Olun"
        description="2026–2027 eğitim dönemi burs fonumuza destek taahhüdünde bulunun veya altı köyümüzden üniversiteli bir öğrencimiz olarak doğrudan çevrimiçi burs başvurusu yapın."
      >
        <div
          className="inline-flex rounded-full border border-white/20 bg-white/10 p-1.5 backdrop-blur-md"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "destek"}
            onClick={() => setActiveTab("destek")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all ${
              activeTab === "destek"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-white hover:bg-white/10"
            }`}
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Dayanışma &amp; Bağış Desteği
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "burs"}
            onClick={() => setActiveTab("burs")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all ${
              activeTab === "burs"
                ? "bg-[#00AEEF] text-slate-950 shadow-sm"
                : "text-white hover:bg-white/10"
            }`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Öğrenci Burs Başvurusu
          </button>
        </div>
      </PageHeroBanner>

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left Main Interactive Form Area */}
          <div className="lg:col-span-7">
            {activeTab === "destek" ? (
              <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-8">
                <h2 id="pledge-heading" className="font-editorial text-2xl font-semibold text-slate-950">
                  Dayanışma Destek Bildirimi
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Destek tutarınızı ve fon tercihinizi belirterek takip kodunuzu alın; ödemenizi
                  resmî dernek IBAN hesabımıza güvenle iletin.
                </p>

                {pledgeResult ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
                      <div>
                        <p className="font-mono text-xs font-bold text-emerald-800 uppercase">
                          TAKİP KODU: {pledgeResult.referenceCode}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">
                          Gönülden Teşekkür Ederiz!
                        </h3>
                        <p className="mt-2 text-sm text-slate-700">{pledgeResult.message}</p>
                        <p className="mt-3 rounded-xl bg-white p-3 font-mono text-xs text-slate-700 ring-1 ring-emerald-200">
                          Banka açıklama alanına <strong>{pledgeResult.referenceCode}</strong> yazmanız
                          yeterlidir.
                        </p>
                        <button
                          type="button"
                          onClick={() => setPledgeResult(null)}
                          className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-slate-900 px-5 text-xs font-semibold text-white"
                        >
                          Yeni Destek Bildirimi Oluştur
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handlePledgeSubmit}
                    aria-labelledby="pledge-heading"
                    className="mt-6 space-y-6"
                  >
                    <fieldset>
                      <legend className="text-sm font-semibold text-slate-900">
                        Desteklenecek Fon
                      </legend>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {[
                          { value: "ogrenci-bursu", label: "Üniversite Öğrenci Bursu" },
                          { value: "kis-dayanisma", label: "Kış & Ramazan Yardımı" },
                          { value: "senlik-kultur", label: "2027 Kurtbeli Yeniyapan Şenliği" },
                          { value: "genel-dernek", label: "Genel Dernek Dayanışması" },
                        ].map((opt) => (
                          <label
                            key={opt.value}
                            className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-medium transition-all ${
                              fundType === opt.value
                                ? "border-[#0284C7] bg-[#0284C7]/6 text-[#0369A1]"
                                : "border-slate-900/12 bg-[#FAF9F6] text-slate-700 hover:border-slate-900/25"
                            }`}
                          >
                            <input
                              type="radio"
                              name="fundType"
                              value={opt.value}
                              checked={fundType === opt.value}
                              onChange={() => setFundType(opt.value as typeof fundType)}
                              className="h-4 w-4 accent-[#0284C7]"
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <span className="block text-sm font-semibold text-slate-900">
                        Destek Tutarı (TL)
                      </span>
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {PRESET_AMOUNTS.map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAmount(val)}
                            className={`min-h-[46px] rounded-xl border font-mono text-sm font-bold transition-all ${
                              amount === val
                                ? "border-[#0C161F] bg-[#0C161F] text-white"
                                : "border-slate-900/12 bg-[#FAF9F6] text-slate-800 hover:border-[#0284C7]"
                            }`}
                          >
                            {val.toLocaleString("tr-TR")} ₺
                          </button>
                        ))}
                      </div>
                      <div className="mt-3">
                        <label htmlFor="custom-amount" className="block text-xs font-medium text-slate-600">
                          Veya özel tutar belirleyiniz (₺)
                        </label>
                        <input
                          id="custom-amount"
                          name="amount"
                          type="text"
                          inputMode="numeric"
                          required
                          value={amount}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "");
                            setAmount(digits ? Number(digits) : 0);
                          }}
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 font-mono text-base text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="donor-name" className="block text-sm font-semibold text-slate-900">
                          Ad Soyad / Hayırsever Unvanı <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="donor-name"
                          name="donorName"
                          type="text"
                          autoComplete="name"
                          required
                          minLength={2}
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          placeholder="Örn. Ahmet Yılmaz"
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                      <div>
                        <label htmlFor="donor-phone" className="block text-sm font-semibold text-slate-900">
                          Telefon Numaranız <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="donor-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          required
                          minLength={10}
                          value={donorPhone}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="05XX XXX XX XX"
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                    </div>

                    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={recurring}
                        onChange={(e) => setRecurring(e.target.checked)}
                        className="h-4 w-4 rounded accent-[#0284C7]"
                      />
                      Aylık düzenli burs destekçisi olarak bilgilendirilmek istiyorum
                    </label>

                    {pledgeError && (
                      <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                        {pledgeError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={pledgeSubmitting}
                      className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0369A1] disabled:opacity-60"
                    >
                      {pledgeSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {amount.toLocaleString("tr-TR")} ₺ Destek Bildirimi Oluştur
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-8">
                <h2 id="scholarship-heading" className="font-editorial text-2xl font-semibold text-slate-950">
                  2026–2027 Üniversite Öğrenci Burs Başvurusu
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Altı Yağmurlu köyümüzden yükseköğrenim gören öğrencilerimiz için gizlilik ve
                  liyakat esaslı başvuru formu.
                </p>

                {bursResult ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
                      <div>
                        <p className="font-mono text-xs font-bold text-emerald-800 uppercase">
                          BAŞVURU REFERANS NO: {bursResult.referenceCode}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">
                          Burs Başvurunuz Alındı
                        </h3>
                        <p className="mt-2 text-sm text-slate-700">{bursResult.message}</p>
                        <button
                          type="button"
                          onClick={() => setBursResult(null)}
                          className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-slate-900 px-5 text-xs font-semibold text-white"
                        >
                          Yeni Başvuru Formuna Dön
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleScholarshipSubmit}
                    aria-labelledby="scholarship-heading"
                    className="mt-6 space-y-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="st-name" className="block text-sm font-semibold text-slate-900">
                          Öğrenci Adı Soyadı <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="st-name"
                          name="studentName"
                          type="text"
                          autoComplete="name"
                          required
                          minLength={3}
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                      <div>
                        <label htmlFor="st-village" className="block text-sm font-semibold text-slate-900">
                          Bağlı Olduğunuz Köy <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <select
                          id="st-village"
                          name="village"
                          required
                          value={studentVillage}
                          onChange={(e) => setStudentVillage(e.target.value)}
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        >
                          {data.villages.map((v) => (
                            <option key={v.id} value={v.name}>
                              {v.name} ({v.district})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="st-phone" className="block text-sm font-semibold text-slate-900">
                          Telefon <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="st-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          value={studentPhone}
                          onChange={(e) => setStudentPhone(e.target.value)}
                          placeholder="05XX XXX XX XX"
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                      <div>
                        <label htmlFor="st-email" className="block text-sm font-semibold text-slate-900">
                          E-posta Adresi <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="st-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          required
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="st-uni" className="block text-sm font-semibold text-slate-900">
                          Üniversite Adı <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="st-uni"
                          name="university"
                          type="text"
                          required
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="Örn. Kırşehir Ahi Evran Üniversitesi"
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        />
                      </div>
                      <div>
                        <label htmlFor="st-grade" className="block text-sm font-semibold text-slate-900">
                          Sınıf <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <select
                          id="st-grade"
                          name="grade"
                          value={grade}
                          onChange={(e) => setGrade(e.target.value)}
                          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        >
                          <option>Hazırlık</option>
                          <option>1. Sınıf</option>
                          <option>2. Sınıf</option>
                          <option>3. Sınıf</option>
                          <option>4. Sınıf</option>
                          <option>Lisansüstü</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="st-dept" className="block text-sm font-semibold text-slate-900">
                        Fakülte &amp; Bölüm <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="st-dept"
                        name="department"
                        type="text"
                        required
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="Örn. Tıp Fakültesi / Bilgisayar Mühendisliği"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                      />
                    </div>

                    <div>
                      <label htmlFor="st-note" className="block text-sm font-semibold text-slate-900">
                        Kısa Özgeçmiş &amp; Akademik Hedefleriniz <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="st-note"
                        name="statement"
                        rows={4}
                        required
                        minLength={20}
                        value={statement}
                        onChange={(e) => setStatement(e.target.value)}
                        placeholder="Kendinizi, aile durumunuzu ve eğitim hedeflerinizi kısaca paylaşınız..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-4 text-base text-slate-900"
                      />
                    </div>

                    {bursError && (
                      <p role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700">
                        {bursError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={bursSubmitting}
                      className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0C161F] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-800 disabled:opacity-60"
                    >
                      {bursSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      Burs Başvurusunu Güvenle Gönder
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Official IBAN + Trust Assurance */}
          <div className="space-y-6 lg:col-span-5">
            <IbanQuickCard variant="light" />

            <div className="rounded-3xl border border-slate-900/10 bg-[#0C161F] p-6 text-white sm:p-7">
              <div className="flex items-center gap-2.5 text-[#38BDF8]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                  ŞEFFAFLIK GÜVENCESİ
                </span>
              </div>
              <h3 className="font-editorial mt-3 text-2xl font-semibold text-white">
                Burs Fonumuz Nasıl İşler?
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li>1. Tüm katkılar yalnızca derneğimizin resmî Ziraat Bankası hesabında toplanır.</li>
                <li>2. Eğitim Komisyonumuz altı köyümüzden gelen başvuruları gizlilikle inceler.</li>
                <li>3. Burs ödemeleri her ayın 1–5&apos;i arasında doğrudan öğrenci IBAN&apos;ına aktarılır.</li>
                <li>4. Dönem sonu şeffaflık raporu genel kurulumuzda ilan edilir.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
