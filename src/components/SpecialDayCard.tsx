import { Calendar, CheckCircle2, Clock, Expand, MapPin, Phone, Trash2 } from "lucide-react";
import { formatTurkishDate } from "@/lib/api";
import type { SpecialDayPost } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface SpecialDayCardProps {
  post: SpecialDayPost;
  onPreviewImage?: (post: SpecialDayPost) => void;
  onDelete?: (post: SpecialDayPost) => void;
  onApprove?: (post: SpecialDayPost) => void;
  showDelete?: boolean;
  horizontal?: boolean;
}

const CATEGORY_META = {
  vefat: {
    label: "Vefat & Taziye",
    ribbon: "İnnâ lillâhi ve innâ ileyhi râciûn",
    cardClass: "border-slate-900/12 bg-white text-slate-900",
    topBarClass: "bg-slate-800",
    badgeClass: "bg-slate-900 text-white",
    titleClass: "text-slate-950",
    textClass: "text-slate-600",
    metaClass: "text-slate-600",
    dividerClass: "border-slate-900/8",
    iconColor: "text-slate-700",
    shareBtnClass: "bg-[#0C161F] text-white hover:bg-slate-800",
    frameBg: "bg-[#0C1219]",
  },
  dugun: {
    label: "Düğün & Nişan",
    ribbon: "Mutluluğumuza Ortak Olun",
    cardClass: "border-slate-900/12 bg-white text-slate-900",
    topBarClass: "bg-amber-500",
    badgeClass: "bg-amber-500/15 text-[#B45309] ring-1 ring-amber-400/35",
    titleClass: "text-slate-950",
    textClass: "text-slate-600",
    metaClass: "text-slate-600",
    dividerClass: "border-slate-900/8",
    iconColor: "text-[#B45309]",
    shareBtnClass: "bg-[#0C161F] text-white hover:bg-[#B45309]",
    frameBg: "bg-[#0C1219]",
  },
  mevlid: {
    label: "Sünnet & Mevlid",
    ribbon: "Hayırlı Buluşma & Davet",
    cardClass: "border-slate-900/12 bg-white text-slate-900",
    topBarClass: "bg-teal-600",
    badgeClass: "bg-teal-600/12 text-teal-800 ring-1 ring-teal-500/25",
    titleClass: "text-slate-950",
    textClass: "text-slate-600",
    metaClass: "text-slate-600",
    dividerClass: "border-slate-900/8",
    iconColor: "text-teal-700",
    shareBtnClass: "bg-[#0C161F] text-white hover:bg-teal-700",
    frameBg: "bg-[#0C1219]",
  },
} as const;

export function SpecialDayCard({
  post,
  onPreviewImage,
  onDelete,
  onApprove,
  showDelete = false,
  horizontal = false,
}: SpecialDayCardProps) {
  const meta = CATEGORY_META[post.category];
  const isPending = post.status === "pending";

  const shareText = encodeURIComponent(
    `[${meta.label.toUpperCase()} — Yağmurlu Köyleri Derneği]\n` +
      `${post.title}\n` +
      `Köy: ${post.village}\n` +
      `Tarih / Saat: ${formatTurkishDate(post.eventDate)} — ${post.eventTime}\n` +
      `Yer: ${post.location}\n` +
      `${post.description}\n` +
      `Detaylar: https://yagmurlukoyleri.org/ozel-gunler` +
      (post.imageUrl ? `\nGörsel: ${post.imageUrl}` : "")
  );

  return (
    <article
      className={`overflow-hidden rounded-3xl border shadow-sm transition-all hover:shadow-xl ${
        meta.cardClass
      } ${horizontal ? "grid md:grid-cols-12" : "flex flex-col"}`}
    >
      {/* Centered Ambient-Backdrop Portrait / Invitation Frame (Bulletproof on iOS Safari & Android Chrome) */}
      {post.imageUrl && (
        <div
          className={`group relative overflow-hidden ${meta.frameBg} ${
            horizontal
              ? "h-[300px] w-full md:col-span-5 md:h-auto md:min-h-[340px]"
              : "h-[300px] w-full sm:h-[340px]"
          }`}
        >
          {/* Soft Blurred Ambient Fill */}
          <img
            src={post.imageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
          />
          <div className="pointer-events-none absolute inset-0 bg-black/25" />

          {/* Clickable Centered Uncropped Photo / Invitation */}
          <button
            type="button"
            onClick={() => onPreviewImage?.(post)}
            aria-label={`${post.title} görselini tam ekran görüntüle`}
            className="relative z-10 block h-full w-full p-3 focus-visible:outline-offset-[-3px]"
          >
            <img
              src={post.imageUrl}
              alt={post.title}
              decoding="async"
              className="mx-auto h-full w-full object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.03]"
            />

            <span className="absolute right-3.5 bottom-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0C161F]/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-colors group-hover:bg-[#00AEEF] group-hover:text-slate-950">
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              {post.category === "dugun" ? "Davetiyeyi Büyüt" : "Görseli Büyüt"}
            </span>
          </button>
        </div>
      )}

      <div
        className={`flex flex-1 flex-col justify-between p-6 sm:p-7 ${
          horizontal ? (post.imageUrl ? "md:col-span-7" : "md:col-span-12") : ""
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}>
                {meta.label}
              </span>
              {isPending && (
                <span className="rounded-full bg-amber-400 px-3 py-1 font-mono text-[11px] font-bold text-slate-950">
                  ONAY BEKLİYOR
                </span>
              )}
            </div>
            <span className={`font-mono text-[11px] italic ${meta.metaClass}`}>
              {meta.ribbon}
            </span>
          </div>

          <h3 className={`font-editorial mt-4 text-2xl font-semibold leading-snug ${meta.titleClass}`}>
            {post.title}
          </h3>

          <p className={`mt-3 text-sm leading-relaxed ${meta.textClass}`}>{post.description}</p>

          <dl className={`mt-5 space-y-2 border-t pt-4 text-xs ${meta.dividerClass} ${meta.metaClass}`}>
            <div className="flex flex-wrap items-center gap-2">
              <Calendar className={`h-4 w-4 shrink-0 ${meta.iconColor}`} aria-hidden="true" />
              <dt className="visually-hidden">Tarih</dt>
              <dd className="font-medium">{formatTurkishDate(post.eventDate)}</dd>
              <span className="opacity-40">•</span>
              <Clock className={`h-3.5 w-3.5 shrink-0 ${meta.iconColor}`} aria-hidden="true" />
              <dd className="font-mono font-semibold">{post.eventTime}</dd>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${meta.iconColor}`} aria-hidden="true" />
              <dt className="visually-hidden">Konum</dt>
              <dd>
                <strong>{post.village}</strong> — {post.location}
              </dd>
            </div>
            {post.contactPhone && (
              <div className="flex items-center gap-2">
                <Phone className={`h-4 w-4 shrink-0 ${meta.iconColor}`} aria-hidden="true" />
                <dt className="visually-hidden">İletişim</dt>
                <dd>
                  <a
                    href={`tel:${post.contactPhone.replace(/\s+/g, "")}`}
                    className="font-mono font-semibold underline decoration-current/30 underline-offset-2 hover:decoration-current"
                  >
                    {post.contactPhone}
                  </a>
                </dd>
              </div>
            )}
            {showDelete && post.expiresAt && !post.id.startsWith("seed-") && (
              <div className="flex items-center gap-2 pt-1 opacity-75">
                <Clock className={`h-3.5 w-3.5 shrink-0 ${meta.iconColor}`} aria-hidden="true" />
                <dd className="font-mono text-[11px]">
                  Otomatik bulut temizliği: {formatTurkishDate(post.expiresAt)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className={`mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4 ${meta.dividerClass}`}>
          {isPending && onApprove ? (
            <button
              type="button"
              onClick={() => onApprove(post)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Onayla ve Yayınla
            </button>
          ) : (
            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors ${meta.shareBtnClass}`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp’ta Paylaş
            </a>
          )}

          {showDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(post)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-red-600/15 px-3.5 text-xs font-semibold text-red-500 transition-colors hover:bg-red-600 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isPending ? "Reddet / Sil" : "Kaldır"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
