import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SocialLinks } from "./SocialLinks";

const NAV_ITEMS = [
  { to: "/", label: "Ana Sayfa", end: true },
  { to: "/kurumsal", label: "Kurumsal" },
  { to: "/koylerimiz", label: "6 Köyümüz" },
  { to: "/faaliyetler", label: "Faaliyetler" },
  { to: "/ozel-gunler", label: "Vefat & Düğün" },
  { to: "/dayanisma", label: "Dayanışma" },
  { to: "/sponsorlar", label: "Sponsorlar" },
  { to: "/iletisim", label: "İletişim" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (drawerRef.current?.open) {
      drawerRef.current.close();
    }
  }, [pathname]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const openMenu = () => drawerRef.current?.showModal();
  const closeMenu = () => drawerRef.current?.close();
  const handleHomeClick = () => {
    closeMenu();
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Sleek Single-Line Sticky Header */}
      <header
        className={`sticky top-0 z-[1100] transition-all duration-300 ${
          scrolled
            ? "border-b border-slate-900/10 bg-[#FAF9F6]/92 shadow-[0_8px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            : "border-b border-slate-900/8 bg-[#FAF9F6]/90 backdrop-blur-lg"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            onClick={handleHomeClick}
            className="group flex shrink-0 items-center gap-3 focus-visible:rounded-xl"
          >
            <BrandLogo size={48} priority />
            <div className="flex flex-col whitespace-nowrap">
              <span className="font-editorial text-[15px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[16px]">
                Yağmurlu Köyleri
              </span>
              <span className="text-[10px] font-semibold tracking-[0.07em] text-[#0369A1] uppercase">
                Yardımlaşma ve Dayanışma Derneği
              </span>
            </div>
          </Link>

          <nav aria-label="Ana navigasyon" className="hidden items-center gap-0.5 xl:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={item.to === "/" ? handleHomeClick : undefined}
                className={({ isActive }) =>
                  `relative shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors 2xl:px-3.5 2xl:text-sm ${
                    isActive
                      ? "bg-[#0C161F] text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <SocialLinks variant="compact-light" className="hidden md:inline-flex" />

            <Link
              to="/uyelik"
              className="hidden h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-[#0284C7] px-4 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(2,132,199,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#0369A1] active:scale-[0.98] sm:inline-flex 2xl:h-11 2xl:px-5 2xl:text-sm"
            >
              Üye Ol
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openMenu}
              aria-label="Menüyü aç"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-900 transition-colors hover:bg-slate-100 xl:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native Accessible Mobile Drawer (<dialog>) */}
      <dialog
        ref={drawerRef}
        aria-labelledby="mobile-nav-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm rounded-none border-l border-slate-900/10 bg-[#FAF9F6] p-0 text-slate-900 shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900/10 pb-5">
              <Link to="/" onClick={handleHomeClick} className="flex items-center gap-3">
                <BrandLogo size={44} />
                <div>
                  <h1 id="mobile-nav-title" className="font-editorial text-base font-semibold text-slate-900">
                    Yağmurlu Köyleri
                  </h1>
                  <p className="text-[11px] font-semibold tracking-wider text-[#0369A1] uppercase">
                    Kırşehir • 2018
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Menüyü kapat"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobil navigasyon" className="mt-6 flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={item.to === "/" ? handleHomeClick : closeMenu}
                  className={({ isActive }) =>
                    `flex min-h-[48px] items-center justify-between rounded-xl px-4 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-[#0C161F] text-white"
                        : "text-slate-800 hover:bg-slate-900/5"
                    }`
                  }
                >
                  {item.label}
                  <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="space-y-3 border-t border-slate-900/10 pt-5">
            <Link
              to="/uyelik"
              onClick={closeMenu}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] text-sm font-semibold text-white shadow-md hover:bg-[#0369A1]"
            >
              Çevrimiçi Üyelik Başvurusu
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <SocialLinks variant="light" />
            <p className="text-center font-mono text-[11px] text-slate-500">
              6 Kardeş Köy • Tek Gönül • Kırşehir
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
