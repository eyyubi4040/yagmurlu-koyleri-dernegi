import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  Mountain,
  Navigation,
  Satellite,
  Sparkles,
} from "lucide-react";
import { ASSETS, VILLAGE_PHOTOS } from "@/lib/assets";
import type { Village } from "@/lib/types";

interface HavzaMapExplorerProps {
  villages: Village[];
  initialVillageId?: string;
  compact?: boolean;
}

function createVillageMarkerIcon(label: string, isSelected: boolean): L.DivIcon {
  const shortName = label.replace("Yağmurlu ", "");
  return L.divIcon({
    className: "havza-custom-marker",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
        <div style="
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          letter-spacing: -0.01em;
          margin-bottom: 6px;
          border: 1.5px solid ${isSelected ? "#38BDF8" : "rgba(255,255,255,0.28)"};
          background: ${isSelected ? "#00AEEF" : "rgba(12, 22, 31, 0.86)"};
          color: ${isSelected ? "#08121B" : "#FFFFFF"};
          box-shadow: 0 6px 18px rgba(0,0,0,0.45);
          backdrop-filter: blur(8px);
          transition: all 0.2s ease;
        ">${shortName}</div>
        <div style="position:relative;width:14px;height:14px;display:flex;align-items:center;justify-content:center;">
          ${
            isSelected
              ? `<span class="havza-pin-radar" style="position:absolute;inset:-4px;border-radius:999px;background:rgba(0,174,239,0.55);"></span>`
              : ""
          }
          <span style="
            position:relative;
            width:${isSelected ? "14px" : "10px"};
            height:${isSelected ? "14px" : "10px"};
            border-radius:999px;
            background:${isSelected ? "#00AEEF" : "#F8FAFC"};
            border:2.5px solid #0C161F;
            box-shadow:0 2px 10px rgba(0,0,0,0.6);
          "></span>
        </div>
      </div>
    `,
  });
}

export function HavzaMapExplorer({
  villages,
  initialVillageId,
  compact = false,
}: HavzaMapExplorerProps) {
  const defaultVillage = villages.find((v) => v.id === initialVillageId) || villages[0];
  const [selectedId, setSelectedId] = useState<string>(defaultVillage?.id || "buyukoba");
  const [mapMode, setMapMode] = useState<"satellite" | "road">("satellite");
  const [hasInteracted, setHasInteracted] = useState(Boolean(initialVillageId));
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const layersRef = useRef<{
    satellite: L.TileLayer;
    satLabels: L.TileLayer;
    road: L.TileLayer;
  } | null>(null);

  const activeVillage = villages.find((v) => v.id === selectedId) || villages[0];

  // Initialize Real Satellite Leaflet Map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current || villages.length === 0) return;

    const map = L.map(container, {
      center: [39.228, 33.953],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const satellite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Uydu © Esri, Maxar, Earthstar Geographics",
        maxZoom: 18,
      }
    );

    const satLabels = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 18,
        opacity: 0.9,
      }
    );

    const road = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap katkıcıları",
      maxZoom: 18,
    });

    satellite.addTo(map);
    satLabels.addTo(map);
    layersRef.current = { satellite, satLabels, road };

    // Subtle Havza connection polygon linking all 6 villages geographically
    const orderedIds = ["yeniyapan", "armutlu", "buyukoba", "kale", "sayobasi", "sariusagi"];
    const hullLatLngs = orderedIds
      .map((id) => villages.find((v) => v.id === id))
      .filter((v): v is Village => Boolean(v))
      .map((v) => [v.coordinates.latNum, v.coordinates.lngNum] as [number, number]);

    if (hullLatLngs.length >= 3) {
      L.polygon(hullLatLngs, {
        color: "#38BDF8",
        weight: 1.5,
        dashArray: "6 6",
        fillColor: "#00AEEF",
        fillOpacity: 0.08,
      }).addTo(map);
    }

    // Add Interactive Real GPS Markers for all 6 villages
    const bounds = L.latLngBounds([]);
    villages.forEach((v) => {
      const ll: [number, number] = [v.coordinates.latNum, v.coordinates.lngNum];
      bounds.extend(ll);
      const marker = L.marker(ll, {
        icon: createVillageMarkerIcon(v.name, v.id === selectedId),
        zIndexOffset: v.id === selectedId ? 1000 : 100,
      }).addTo(map);

      marker.on("click", () => {
        setHasInteracted(true);
        setSelectedId(v.id);
      });

      markersRef.current.set(v.id, marker);
    });

    map.fitBounds(bounds, { padding: [46, 46], maxZoom: 12 });
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current.clear();
      layersRef.current = null;
    };
  }, [villages]);

  // Switch Satellite vs Road Tiles
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    if (mapMode === "satellite") {
      if (map.hasLayer(layers.road)) map.removeLayer(layers.road);
      if (!map.hasLayer(layers.satellite)) layers.satellite.addTo(map);
      if (!map.hasLayer(layers.satLabels)) layers.satLabels.addTo(map);
    } else {
      if (map.hasLayer(layers.satellite)) map.removeLayer(layers.satellite);
      if (map.hasLayer(layers.satLabels)) map.removeLayer(layers.satLabels);
      if (!map.hasLayer(layers.road)) layers.road.addTo(map);
    }
  }, [mapMode]);

  // Update Active Marker Styles + Smooth Fly-To Animation on Selection
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeVillage) return;

    villages.forEach((v) => {
      const marker = markersRef.current.get(v.id);
      if (!marker) return;
      const isSelected = v.id === activeVillage.id;
      marker.setIcon(createVillageMarkerIcon(v.name, isSelected));
      marker.setZIndexOffset(isSelected ? 1000 : 100);
    });

    if (hasInteracted) {
      map.flyTo([activeVillage.coordinates.latNum, activeVillage.coordinates.lngNum], 14, {
        duration: 1.05,
        easeLinearity: 0.25,
      });
    }
  }, [activeVillage, hasInteracted, villages]);

  useEffect(() => {
    const onFsChange = () => {
      const active = document.fullscreenElement === mapWrapperRef.current;
      setIsFullscreen(active);
      window.setTimeout(() => mapInstanceRef.current?.invalidateSize(), 150);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleResetView = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    setHasInteracted(false);
    const bounds = L.latLngBounds(
      villages.map((v) => [v.coordinates.latNum, v.coordinates.lngNum] as [number, number])
    );
    map.invalidateSize();
    map.flyToBounds(bounds, { padding: [52, 52], maxZoom: 12, duration: 0.85 });
  };

  const handleToggleFullscreen = async () => {
    const el = mapWrapperRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fallback if browser blocks fullscreen
    }
  };

  if (!activeVillage) return null;

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeVillage.coordinates.latNum},${activeVillage.coordinates.lngNum}`;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* REAL INTERACTIVE SATELLITE MAP */}
      <div
        ref={mapWrapperRef}
        className={`relative flex flex-col justify-between overflow-hidden border border-slate-900/12 bg-[#0C161F] p-5 text-white shadow-2xl sm:p-6 lg:col-span-7 ${
          isFullscreen ? "h-dvh w-screen rounded-none" : "rounded-3xl"
        }`}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
              <Satellite className="h-3.5 w-3.5" aria-hidden="true" />
              GERÇEK UYDU &amp; GPS HAVZA HARİTASI
            </p>
            <h3 className="font-editorial mt-1 text-2xl font-bold text-white">
              Yağmurlu Havzası — 6 Kardeş Köy
            </h3>
          </div>

          {/* Satellite / Road Layer Switcher + Fit All */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-full border border-white/15 bg-white/8 p-1"
              role="group"
              aria-label="Harita görünüm modu"
            >
              <button
                type="button"
                aria-pressed={mapMode === "satellite"}
                onClick={() => setMapMode("satellite")}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                  mapMode === "satellite"
                    ? "bg-[#00AEEF] text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Uydu
              </button>
              <button
                type="button"
                aria-pressed={mapMode === "road"}
                onClick={() => setMapMode("road")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                  mapMode === "road"
                    ? "bg-[#00AEEF] text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Layers className="h-3 w-3" aria-hidden="true" />
                Yol
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetView}
              title="6 köyün tamamını tek kadrajda göster"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 text-[11px] font-semibold text-slate-200 transition-colors hover:bg-white/18"
            >
              <Compass className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              Genel Bakış
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              title={isFullscreen ? "Tam ekrandan çık" : "Haritayı tam ekran aç"}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 text-[11px] font-semibold text-slate-200 transition-colors hover:bg-white/18"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  Küçült
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  Tam Ekran
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Leaflet Satellite Viewport */}
        <div
          className={`relative mt-4 w-full overflow-hidden rounded-2xl border border-white/12 ${
            isFullscreen ? "flex-1" : "h-[360px] sm:h-[420px]"
          }`}
        >
          <div
            ref={mapContainerRef}
            className="h-full w-full"
            aria-label="Kırşehir Yağmurlu Havzası 6 köy gerçek uydu haritası"
          />
        </div>

        {/* Village Quick-Select Fly-To Pills */}
        <div
          className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3"
          role="tablist"
          aria-label="Yağmurlu köyleri seçimi"
        >
          <div className="flex flex-wrap gap-2">
            {villages.map((v) => {
              const isSelected = v.id === activeVillage.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setHasInteracted(true);
                    setSelectedId(v.id);
                  }}
                  className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition-all ${
                    isSelected
                      ? "bg-[#00AEEF] text-slate-950 shadow-[0_0_18px_rgba(0,174,239,0.4)]"
                      : "border border-white/12 bg-white/6 text-slate-200 hover:bg-white/14"
                  }`}
                >
                  {v.name.replace("Yağmurlu ", "")}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synchronized Editorial Village Dossier Card WITH REAL PHOTO HEADER */}
      <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-[0_16px_48px_rgba(15,23,42,0.06)] lg:col-span-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeVillage.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="flex h-full flex-col justify-between"
          >
            <div>
              {/* Living Real Village Landscape Header */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900 sm:h-48">
                <img
                  src={VILLAGE_PHOTOS[activeVillage.id] || ASSETS.heroHavza}
                  alt={`${activeVillage.name} manzarası`}
                  width={720}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C161F]/80 via-[#0C161F]/15 to-transparent" />
                <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2 text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00AEEF]/95 px-3 py-1 font-mono text-[11px] font-bold text-slate-950">
                    {activeVillage.district === "Merkez"
                      ? "Kırşehir Merkez"
                      : `${activeVillage.district} / Kırşehir`}
                  </span>
                  <span className="rounded-full bg-[#0C161F]/75 px-2.5 py-1 font-mono text-[11px] text-slate-200 backdrop-blur-md">
                    {activeVillage.coordinates.lat} • {activeVillage.coordinates.lng}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-7">
                <h3 className="font-editorial text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {activeVillage.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#B45309]">
                  {activeVillage.highlight}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {activeVillage.summary}
                </p>

                {/* Elevation & Distance Architectural Specs */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-900/8 bg-[#FAF9F6] p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Navigation className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                      Merkeze Mesafe
                    </div>
                    <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      ~{activeVillage.distanceKm} km
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-900/8 bg-[#FAF9F6] p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Mountain className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                      Ortalama Rakım
                    </div>
                    <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {activeVillage.elevationM} m
                    </p>
                  </div>
                </div>

                {/* Cultural Heritage Tags */}
                <div className="mt-5">
                  <p className="font-mono text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
                    Öne Çıkan Miras &amp; Değerler
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {activeVillage.heritage.map((tag) => (
                      <li
                        key={tag}
                        className="flex items-center gap-2.5 text-sm font-medium text-slate-700"
                      >
                        <Sparkles className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-900/8 bg-[#FAF9F6]/70 px-6 py-4 sm:px-7">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-900/14 bg-white px-4 text-xs font-semibold text-slate-900 transition-colors hover:border-[#0284C7] hover:text-[#0369A1]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Google Harita Yol Tarifi
              </a>

              {compact ? (
                <Link
                  to={`/koylerimiz?koy=${activeVillage.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0C161F] px-4 text-xs font-semibold text-white transition-all hover:bg-[#0284C7]"
                >
                  Tüm Köyler
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to={`/uyelik?koy=${encodeURIComponent(activeVillage.name)}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0284C7] px-4 text-xs font-semibold text-white transition-all hover:bg-[#0369A1]"
                >
                  Bu Köyden Üye Ol
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
