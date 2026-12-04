import React from "react";

interface PageHeroBannerProps {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageHeroBanner({
  image,
  imageAlt,
  eyebrow,
  title,
  description,
  children,
}: PageHeroBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#08131D] py-14 text-white sm:py-20">
      <img
        src={image}
        alt={imageAlt}
        width={1600}
        height={640}
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-42"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071119]/92 via-[#071119]/75 to-[#071119]/45" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071119]/85 via-transparent to-[#071119]/35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#7DD3FC] uppercase backdrop-blur-md">
          {eyebrow}
        </p>
        <h1 className="font-editorial mt-4 max-w-3xl text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
          {description}
        </p>
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
