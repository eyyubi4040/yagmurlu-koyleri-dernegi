import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Expand, MapPin, X } from "lucide-react";
import { GALLERY_PHOTOS, type GalleryPhoto } from "@/lib/assets";

const GALLERY_CATEGORIES = [
  "Tümü",
  "Şenlik & Etkinlik",
  "Dernek & Ziyaretler",
  "Havza & Köylerimiz",
] as const;

interface PhotoGallerySectionProps {
  compact?: boolean;
}

export function PhotoGallerySection({ compact = false }: PhotoGallerySectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof GALLERY_CATEGORIES)[number]>("Tümü");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filteredPhotos: GalleryPhoto[] =
    activeCategory === "Tümü"
      ? compact
        ? GALLERY_PHOTOS.slice(0, 6)
        : GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeCategory);

  const activePhoto = selectedIndex !== null ? filteredPhotos[selectedIndex] ?? null : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activePhoto) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activePhoto]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setSelectedIndex(null);
    };
    dialog.addEventListener("close", onClose);

    // Light dismiss fallback
    let cleanupPointer: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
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
      cleanupPointer = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", onClose);
      cleanupPointer?.();
    };
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex, filteredPhotos.length]);

  return (
    <div>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#0369A1] uppercase">
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            DERNEK &amp; HAVZA FOTOĞRAF ARŞİVİ
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Gerçek Anılar, Yaşayan Dayanışma
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Göbekkaya Yaylası şenliğimizden dernek odamıza, resmî ziyaretlerimizden altı
            köyümüzün bahar manzaralarına kadar objektifimizden gerçek kareler.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Galeri kategorileri">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setSelectedIndex(null);
                setActiveCategory(cat);
              }}
              className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? "bg-[#0C161F] text-white shadow-sm"
                  : "border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Asymmetric Photo Grid */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPhotos.map((photo, idx) => {
          const isWide = !compact && idx === 0 && activeCategory === "Tümü";
          return (
            <motion.figure
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (idx % 3) * 0.06, type: "spring", stiffness: 280, damping: 26 }}
              className={`group relative overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl ${
                isWide ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`${photo.title} fotoğrafını büyüt`}
                className="block w-full text-left focus-visible:outline-offset-[-3px]"
              >
                <div
                  className={`relative overflow-hidden bg-slate-900 ${
                    isWide ? "aspect-[16/9]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    width={960}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C161F]/80 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

                  <span className="absolute top-3.5 left-3.5 rounded-full bg-[#0C161F]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    {photo.category}
                  </span>

                  <span className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-md transition-all group-hover:opacity-100">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>

                  <figcaption className="absolute right-4 bottom-4 left-4 text-white">
                    <p className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7DD3FC]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {photo.location}
                    </p>
                    <h3 className="font-editorial mt-1 text-lg font-semibold leading-snug text-white">
                      {photo.title}
                    </h3>
                  </figcaption>
                </div>
              </button>
            </motion.figure>
          );
        })}
      </div>

      {/* Native <dialog> Full-Resolution Lightbox */}
      <dialog
        ref={dialogRef}
        aria-labelledby="lightbox-photo-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#0C161F] p-0 text-white shadow-2xl"
      >
        {activePhoto && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-[#38BDF8]">
                  {activePhoto.category} • {activePhoto.location} ({(selectedIndex ?? 0) + 1} /{" "}
                  {filteredPhotos.length})
                </p>
                <h1
                  id="lightbox-photo-title"
                  className="font-editorial truncate text-lg font-semibold text-white sm:text-xl"
                >
                  {activePhoto.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Fotoğraf penceresini kapat"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex items-center justify-center bg-black/50 p-2 sm:p-4">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[68dvh] w-auto rounded-2xl object-contain"
              />

              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Önceki fotoğraf"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
                      )
                    }
                    className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0C161F]/80 text-white backdrop-blur-md transition-colors hover:bg-[#00AEEF] hover:text-slate-950 sm:left-5"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Sonraki fotoğraf"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % filteredPhotos.length
                      )
                    }
                    className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0C161F]/80 text-white backdrop-blur-md transition-colors hover:bg-[#00AEEF] hover:text-slate-950 sm:right-5"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
              <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
                {activePhoto.caption}
              </p>
              <form method="dialog">
                <button
                  value="close"
                  autoFocus
                  className="inline-flex min-h-[42px] items-center rounded-full bg-white px-5 text-xs font-semibold text-slate-950 hover:bg-slate-200"
                >
                  Kapat
                </button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
