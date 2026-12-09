interface PageBannerProps {
  subtitle?: string;
  title: string;
  description?: string;
  imageUrl?: string;
}

export function PageBanner({
  subtitle,
  title,
  description,
  imageUrl,
}: PageBannerProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#062E19] text-white">
      {/* Background image or architectural diagonal split */}
      {imageUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/50 md:hidden" />
          <div
            className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#041d10]/85 via-[#062E19]/70 to-[#062E19]/40"
            style={{ clipPath: "polygon(0 0, 62% 0, 50% 100%, 0 100%)" }}
          />
        </>
      ) : (
        <>
          {/* Lighter emerald right-side panel */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900" />
          {/* Subtle decorative highlight on right side */}
          <div className="hidden md:block absolute -right-20 -top-20 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />
          {/* Dark emerald left-side diagonal panel */}
          <div
            className="hidden md:block absolute inset-0 bg-gradient-to-br from-[#041f11] via-[#062E19] to-[#083b21]"
            style={{ clipPath: "polygon(0 0, 62% 0, 50% 100%, 0 100%)" }}
          />
          <div className="md:hidden absolute inset-0 bg-[#062E19]/90" />
        </>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-18">
        <div className="max-w-2xl">
          {subtitle && (
            <p className="text-sm sm:text-lg font-normal uppercase tracking-widest text-white/90">
              {subtitle}
            </p>
          )}
          <h1 className="mt-1 text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[1.08] text-white drop-shadow-sm">
            {title}
          </h1>
          {/* Signature thick red horizontal bar */}
          <div className="mt-3 h-1.5 w-44 sm:w-72 rounded-full bg-red-600 shadow-sm" />
          {description && (
            <p className="mt-4 text-sm sm:text-base text-emerald-50/90 max-w-xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
