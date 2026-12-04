import { useEffect, useRef } from "react";
import { Calendar, MapPin, X } from "lucide-react";
import { formatTurkishDate } from "@/lib/api";
import type { Announcement } from "@/lib/types";

interface AnnouncementDialogProps {
  announcement: Announcement | null;
  onClose: () => void;
}

export function AnnouncementDialog({ announcement, onClose }: AnnouncementDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (announcement) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [announcement]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Light-dismiss fallback for browsers without closedby="any"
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
      dialog.removeEventListener("close", handleClose);
      cleanupPointer?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="announcement-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="w-full max-w-2xl rounded-3xl border border-slate-900/12 bg-[#FAF9F6] p-0 text-slate-900 shadow-2xl"
    >
      {announcement && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-slate-900/10 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#0284C7]/12 px-3 py-1 font-semibold text-[#0369A1]">
                  {announcement.category}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-500">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatTurkishDate(announcement.date)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                  {announcement.village}
                </span>
              </div>
              <h1
                id="announcement-dialog-title"
                className="font-editorial text-2xl font-semibold leading-snug text-slate-950 sm:text-3xl"
              >
                {announcement.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Duyuru penceresini kapat"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-700 transition-colors hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-slate-700">
            {announcement.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <form method="dialog" className="mt-8 flex justify-end border-t border-slate-900/10 pt-5">
            <button
              value="close"
              autoFocus
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#0C161F] px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Kapat
            </button>
          </form>
        </div>
      )}
    </dialog>
  );
}
