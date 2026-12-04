import { useState } from "react";
import { Check, Copy, Landmark, ShieldCheck } from "lucide-react";
import { useSiteData } from "@/context/SiteDataContext";

interface IbanQuickCardProps {
  variant?: "light" | "dark";
}

export function IbanQuickCard({ variant = "light" }: IbanQuickCardProps) {
  const { data } = useSiteData();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.bankInfo.iban.replace(/\s+/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const isDark = variant === "dark";

  return (
    <div
      className={`rounded-2xl border p-6 transition-all ${
        isDark
          ? "border-white/12 bg-white/5 text-white backdrop-blur-md"
          : "border-slate-900/10 bg-white text-slate-900 shadow-[0_12px_36px_rgba(15,23,42,0.05)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
              isDark ? "bg-[#00AEEF]/15 text-[#38BDF8]" : "bg-[#0284C7]/10 text-[#0284C7]"
            }`}
          >
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p
              className={`font-mono text-[11px] font-semibold tracking-wider uppercase ${
                isDark ? "text-[#38BDF8]" : "text-[#0369A1]"
              }`}
            >
              Resmî Dernek Hesabı
            </p>
            <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
              {data.bankInfo.bankName}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            isDark
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Doğrulanmış IBAN
        </span>
      </div>

      <div
        className={`mt-5 rounded-xl border p-4 ${
          isDark
            ? "border-white/10 bg-[#0C161F]/70"
            : "border-slate-200/80 bg-[#FAF9F6]"
        }`}
      >
        <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          Alıcı Unvanı
        </p>
        <p className={`mt-0.5 text-xs font-bold tracking-wide sm:text-sm ${isDark ? "text-slate-100" : "text-slate-900"}`}>
          {data.bankInfo.accountHolder}
        </p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <code
            className={`font-mono text-sm font-semibold tracking-wider tabular-nums sm:text-base ${
              isDark ? "text-[#38BDF8]" : "text-[#0369A1]"
            }`}
          >
            {data.bankInfo.iban}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-all active:scale-[0.98] ${
              copied
                ? "bg-emerald-600 text-white"
                : isDark
                  ? "bg-white text-slate-950 hover:bg-slate-200"
                  : "bg-[#0C161F] text-white hover:bg-slate-800"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                IBAN Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                IBAN Kopyala
              </>
            )}
          </button>
        </div>
      </div>

      <p className={`mt-3 text-xs leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
        {data.bankInfo.note}
      </p>

      <div role="status" aria-live="polite" className="visually-hidden">
        {copied ? "Dernek IBAN numarası panoya kopyalandı." : ""}
      </div>
    </div>
  );
}
