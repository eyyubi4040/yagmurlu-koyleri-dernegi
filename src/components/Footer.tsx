import { Link } from "react-router-dom";
import { ArrowUpRight, Lock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SocialLinks } from "./SocialLinks";
import { useSiteData } from "@/context/SiteDataContext";

export function Footer() {
  const { data } = useSiteData();

  return (
    <footer className="relative overflow-hidden bg-[#0C161F] text-slate-300">
      <div className="bg-topography-dark pointer-events-none absolute inset-0 opacity-60" />
      <div
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#00AEEF]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 lg:pt-20">
        <div className="grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group flex items-center gap-4"
            >
              <BrandLogo size={68} />
              <div>
                <p className="font-mono text-xs tracking-widest text-[#38BDF8] uppercase">
                  KURULUŞ 2018 • KIRŞEHİR
                </p>
                <h2 className="font-editorial mt-1 text-2xl font-semibold text-white transition-colors group-hover:text-[#7DD3FC]">
                  Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği
                </h2>
              </div>
            </Link>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">
              Kırşehir Yağmurlu Havzası’ndaki altı kardeş köyümüzün tarihî Karacakurt Türkmen
              mirasını, imece kültürünü ve eğitim dayanışmasını gelecek nesillere taşıyan
              şeffaf sivil toplum çatı kuruluşu.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Resmî Dernekler Mevzuatına Tabi • Şeffaf Bütçe &amp; Denetim
            </div>
          </div>

          {/* 6 Villages Directory */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold tracking-widest text-slate-400 uppercase">
              6 Kardeş Köyümüz
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {data.villages.map((village) => (
                <li key={village.id}>
                  <Link
                    to={`/koylerimiz?koy=${village.id}`}
                    className="group inline-flex items-center gap-2 text-slate-300 transition-colors hover:text-[#38BDF8]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00AEEF]/70 transition-transform group-hover:scale-125" />
                    {village.name}
                    <span className="font-mono text-[11px] text-slate-500">
                      ({village.district})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold tracking-widest text-slate-400 uppercase">
              Platform
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                { to: "/kurumsal", label: "Kurumsal & Tüzük" },
                { to: "/faaliyetler", label: "Şenlik & Kültür" },
                { to: "/ozel-gunler", label: "Vefat & Düğün Panosu" },
                { to: "/dayanisma", label: "Öğrenci Bursu" },
                { to: "/sponsorlar", label: "Reklam & Sponsorluk" },
                { to: "/duyurular", label: "Duyuru & Haberler" },
                { to: "/uyelik", label: "Çevrimiçi Üyelik" },
                { to: "/iletisim", label: "İletişim & SSS" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold tracking-widest text-slate-400 uppercase">
              İletişim
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                <a
                  href={data.bankInfo.mapsUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs leading-relaxed text-slate-400 transition-colors hover:text-white"
                >
                  {data.bankInfo.address}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                <a
                  href={`tel:+${(data.bankInfo.whatsappPhone || "905000000000").replace(/\D+/g, "")}`}
                  className="text-xs hover:text-white"
                >
                  {data.bankInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                <a
                  href={`mailto:${data.bankInfo.email}`}
                  className="whitespace-nowrap text-xs hover:text-white"
                >
                  {data.bankInfo.email}
                </a>
              </li>
            </ul>

            <div className="mt-6">
              <p className="font-mono text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
                Sosyal Medya
              </p>
              <SocialLinks variant="dark" className="mt-3" />
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Kırşehir Web Design Signature */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <p>
              © 2018–{new Date().getFullYear()} Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği
              (Kırşehir). Tüm hakları saklıdır.
            </p>
            <span className="hidden text-slate-700 sm:inline">•</span>
            <Link
              to="/admin"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#7DD3FC] shadow-[0_0_16px_rgba(56,189,248,0.14)] transition-all hover:-translate-y-0.5 hover:border-[#00AEEF] hover:bg-[#00AEEF] hover:text-slate-950"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Yönetici Girişi
            </Link>
          </div>

          <a
            href="https://kirsehirwebdesign.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Tasarım ve Yazılım: Kırşehir Web Design"
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 transition-all hover:border-violet-400/40 hover:bg-white/[0.08]"
          >
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400 uppercase group-hover:text-slate-200">
              Tasarım
            </span>
            <img
              src="https://storage.googleapis.com/eycodex/yagmurlu-koyleri-dernegi/images/sponsors/kwd-logo-light-crisp.png"
              alt="Kırşehir Web Design"
              height={24}
              loading="lazy"
              decoding="async"
              className="h-6 w-auto object-contain opacity-95 transition-opacity group-hover:opacity-100"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
