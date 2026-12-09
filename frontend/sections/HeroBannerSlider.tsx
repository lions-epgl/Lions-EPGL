"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BannerDTO } from "@/types";

export function HeroBannerSlider({ banners }: { banners: BannerDTO[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  const active = banners[index] || banners[0];

  return (
    <section
      className="relative w-full overflow-hidden bg-[#062E19] text-white"
      aria-label="Featured solutions banner"
    >
      <div className="relative min-h-[420px] sm:min-h-[500px] lg:min-h-[560px] flex items-center">
        {/* Background Slides */}
        {banners.map((banner, i) => (
          <div
            key={banner._id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.imageUrl}
              alt={banner.title}
              className="h-full w-full object-cover object-center"
            />
            {/* Mobile dark scrim for readability */}
            <div className="absolute inset-0 bg-black/50 md:hidden" />
            {/* Desktop diagonal split dark overlay on the left side */}
            <div
              className="hidden md:block absolute inset-0 bg-gradient-to-r from-black/65 via-black/45 to-black/25"
              style={{ clipPath: "polygon(0 0, 60% 0, 48% 100%, 0 100%)" }}
            />
          </div>
        ))}

        {/* Active Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-xl lg:max-w-2xl">
            {active.subtitle && (
              <p className="text-base sm:text-xl lg:text-2xl font-normal uppercase tracking-wider text-white/95 drop-shadow-sm">
                {active.subtitle}
              </p>
            )}

            <h1 className="mt-1 text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[1.05] text-white drop-shadow-md">
              {active.title}
            </h1>

            {/* Signature thick red accent bar */}
            <div className="mt-3 sm:mt-4 h-1.5 w-48 sm:w-80 lg:w-96 rounded-full bg-red-600 shadow-sm" />

            {active.description && (
              <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed max-w-lg drop-shadow-xs line-clamp-2">
                {active.description}
              </p>
            )}
          </div>
        </div>

        {/* Manual Controls */}
        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + banners.length) % banners.length)
              }
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-emerald-700 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-emerald-700 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    i === index
                      ? "w-8 bg-red-500"
                      : "w-2.5 bg-white/50 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
