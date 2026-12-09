import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import type { BrandDTO } from "@/types";

export function BrandsSlider({ brands }: { brands: BrandDTO[] }) {
  if (!brands || brands.length === 0) return null;

  const renderBrand = (brand: BrandDTO, key: string) => {
    const card = (
      <div className="w-48 h-24 shrink-0 rounded-2xl border border-slate-200 bg-white p-3 flex flex-col items-center justify-center gap-1.5 shadow-xs hover:border-emerald-500 transition-colors">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logoUrl}
          alt={brand.name}
          loading="lazy"
          className="h-11 w-auto object-contain"
        />
        <span className="text-[11px] font-semibold text-slate-600 truncate max-w-full">
          {brand.name}
        </span>
      </div>
    );

    if (brand.websiteUrl) {
      return (
        <a
          key={key}
          href={brand.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={brand.name}
        >
          {card}
        </a>
      );
    }

    return <div key={key}>{card}</div>;
  };

  return (
    <section className="py-12 sm:py-14 bg-white overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ScrollSlideIn direction="left">
          <div className="text-center space-y-1.5">
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Technology Partners
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Brands &amp; Manufacturers We Work With
            </h2>
          </div>
        </ScrollSlideIn>

        <ScrollSlideIn direction="right" delayMs={100}>
          <div className="overflow-hidden marquee-container py-2">
            <div className="animate-marquee-rtl gap-5">
              <div className="flex items-center gap-5 px-2.5">
                {brands.map((b) => renderBrand(b, `a-${b._id}`))}
              </div>
              <div className="flex items-center gap-5 px-2.5" aria-hidden="true">
                {brands.map((b) => renderBrand(b, `b-${b._id}`))}
              </div>
            </div>
          </div>
        </ScrollSlideIn>
      </div>
    </section>
  );
}
