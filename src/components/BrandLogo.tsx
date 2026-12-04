import { ASSETS } from "@/lib/assets";

interface BrandLogoProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ size = 52, className = "", priority = false }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white p-[2px] shadow-[0_4px_16px_rgba(2,132,199,0.16)] ring-1 ring-[#0284C7]/25 transition-transform duration-300 hover:scale-[1.03] ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={ASSETS.logoRestored}
        alt="Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği Kırşehir 2018 Logosu"
        width={size}
        height={size}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className="h-full w-full rounded-full object-cover"
      />
    </span>
  );
}
