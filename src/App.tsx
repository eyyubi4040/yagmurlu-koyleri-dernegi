import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { SiteDataProvider } from "@/context/SiteDataContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomePage } from "@/pages/HomePage";
import { KurumsalPage } from "@/pages/KurumsalPage";
import { KoylerimizPage } from "@/pages/KoylerimizPage";
import { FaaliyetlerPage } from "@/pages/FaaliyetlerPage";
import { DayanismaPage } from "@/pages/DayanismaPage";
import { DuyurularPage } from "@/pages/DuyurularPage";
import { UyelikPage } from "@/pages/UyelikPage";
import { IletisimPage } from "@/pages/IletisimPage";
import { SponsorlarPage } from "@/pages/SponsorlarPage";
import { OzelGunlerPage } from "@/pages/OzelGunlerPage";
import { AdminPage } from "@/pages/AdminPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-dvh flex-col">
            <a
              href="#main-content"
              className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#0C161F] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              Ana içeriğe geç
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/kurumsal" element={<KurumsalPage />} />
                <Route path="/koylerimiz" element={<KoylerimizPage />} />
                <Route path="/faaliyetler" element={<FaaliyetlerPage />} />
                <Route path="/ozel-gunler" element={<OzelGunlerPage />} />
                <Route path="/dayanisma" element={<DayanismaPage />} />
                <Route path="/sponsorlar" element={<SponsorlarPage />} />
                <Route path="/duyurular" element={<DuyurularPage />} />
                <Route path="/uyelik" element={<UyelikPage />} />
                <Route path="/iletisim" element={<IletisimPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </SiteDataProvider>
    </MotionConfig>
  );
}

export default App;
