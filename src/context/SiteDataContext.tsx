import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchSiteData } from "@/lib/api";
import type { SiteDataResponse } from "@/lib/types";
import {
  AD_PACKAGES,
  ANNOUNCEMENTS,
  BANK_INFO,
  BOARD_MEMBERS,
  FAQ_ITEMS,
  SPONSORS,
  TRANSPARENCY_METRICS,
  VILLAGES,
} from "../../server/data";

const INITIAL_DATA: SiteDataResponse = {
  villages: VILLAGES,
  announcements: ANNOUNCEMENTS,
  metrics: TRANSPARENCY_METRICS,
  board: BOARD_MEMBERS,
  faq: FAQ_ITEMS,
  bankInfo: BANK_INFO,
  sponsors: SPONSORS,
  adPackages: AD_PACKAGES,
  specialDays: [],
  liveStats: {
    totalSubmissions: 0,
    membershipCount: 412,
    activeScholarships: 42,
    scholarshipFundPercent: 78,
  },
};

interface SiteDataContextValue {
  data: SiteDataResponse;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  data: INITIAL_DATA,
  refresh: async () => {},
});

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteDataResponse>(INITIAL_DATA);

  const refresh = async () => {
    try {
      const fresh = await fetchSiteData();
      setData(fresh);
    } catch {
      // Retain seeded editorial content if API is temporarily unreachable
    }
  };

  useEffect(() => {
    void refresh();

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };
    const onFocus = () => {
      void refresh();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <SiteDataContext.Provider value={{ data, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
