export const SOCIAL_ACCOUNTS = [
  {
    id: "facebook",
    name: "Facebook",
    handle: "@yagmurlu.koyleri.2025",
    href: "https://www.facebook.com/yagmurlu.koyleri.2025",
    ariaLabel: "Yağmurlu Köyleri Derneği Facebook sayfası",
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@yagmurlukoyleri",
    href: "https://www.instagram.com/yagmurlukoyleri/",
    ariaLabel: "Yağmurlu Köyleri Derneği Instagram sayfası",
  },
] as const;

export function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12.06C22 6.505 17.523 2 12 2S2 6.505 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.776-1.63 1.572v1.885h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface SocialLinksProps {
  variant?: "dark" | "light" | "compact-light";
  className?: string;
}

export function SocialLinks({ variant = "dark", className = "" }: SocialLinksProps) {
  if (variant === "compact-light") {
    return (
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        <a
          href={SOCIAL_ACCOUNTS[0].href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SOCIAL_ACCOUNTS[0].ariaLabel}
          title="Facebook'ta Takip Et"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-700 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#1877F2]/40 hover:bg-[#1877F2] hover:text-white"
        >
          <FacebookIcon className="h-4 w-4" />
        </a>
        <a
          href={SOCIAL_ACCOUNTS[1].href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SOCIAL_ACCOUNTS[1].ariaLabel}
          title="Instagram'da Takip Et"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-700 shadow-xs transition-all hover:-translate-y-0.5 hover:border-pink-500/40 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white"
        >
          <InstagramIcon className="h-4 w-4" />
        </a>
      </div>
    );
  }

  if (variant === "light") {
    return (
      <div className={`grid grid-cols-2 gap-2.5 ${className}`}>
        <a
          href={SOCIAL_ACCOUNTS[0].href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SOCIAL_ACCOUNTS[0].ariaLabel}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#1877F2]/20 bg-[#1877F2]/8 px-4 text-xs font-semibold text-[#1877F2] transition-all hover:-translate-y-0.5 hover:bg-[#1877F2] hover:text-white"
        >
          <FacebookIcon className="h-4 w-4" />
          Facebook
        </a>
        <a
          href={SOCIAL_ACCOUNTS[1].href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SOCIAL_ACCOUNTS[1].ariaLabel}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-pink-500/20 bg-pink-500/8 px-4 text-xs font-semibold text-pink-700 transition-all hover:-translate-y-0.5 hover:bg-gradient-to-r hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white"
        >
          <InstagramIcon className="h-4 w-4" />
          Instagram
        </a>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={SOCIAL_ACCOUNTS[0].href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={SOCIAL_ACCOUNTS[0].ariaLabel}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#1877F2]/60 hover:bg-[#1877F2] hover:text-white"
      >
        <FacebookIcon className="h-4 w-4" />
        Facebook
      </a>
      <a
        href={SOCIAL_ACCOUNTS[1].href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={SOCIAL_ACCOUNTS[1].ariaLabel}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5 hover:border-pink-400/60 hover:bg-gradient-to-r hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white"
      >
        <InstagramIcon className="h-4 w-4" />
        Instagram
      </a>
    </div>
  );
}
