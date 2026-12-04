import type { Announcement, SiteDataResponse } from "./types";

export async function fetchSiteData(): Promise<SiteDataResponse> {
  const res = await fetch(`/api/site-data?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Site verileri yüklenemedi.");
  }
  return res.json();
}

export async function fetchAnnouncements(params?: {
  category?: string;
  q?: string;
}): Promise<{ items: Announcement[]; total: number }> {
  const sp = new URLSearchParams();
  if (params?.category && params.category !== "Tümü") sp.set("category", params.category);
  if (params?.q) sp.set("q", params.q);
  const qs = sp.toString();
  const res = await fetch(`/api/announcements${qs ? `?${qs}` : ""}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Duyurular yüklenemedi.");
  }
  return res.json();
}

export async function postJson<TResponse>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<TResponse> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.message || "İşlem tamamlanamadı.") as Error & {
      fieldErrors?: Record<string, string[]>;
    };
    err.fieldErrors = data?.errors;
    throw err;
  }
  return data as TResponse;
}

export function formatTurkishDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}
