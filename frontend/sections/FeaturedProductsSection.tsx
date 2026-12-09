"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/frontend/components/ProductCard";
import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import type { ProductDTO } from "@/types";

export function FeaturedProductsSection({
  products,
}: {
  products: ProductDTO[];
}) {
  const [perView, setPerView] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    function updatePerView() {
      const w = window.innerWidth;
      const next = w >= 1024 ? 4 : w >= 640 ? 2 : 1;
      setPerView(next);
    }
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  const maxIndex = Math.max(0, (products?.length || 0) - perView);
  const safeIndex = Math.min(currentIndex, maxIndex);

  useEffect(() => {
    if (maxIndex <= 0 || paused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 2500);
    return () => clearInterval(timer);
  }, [maxIndex, paused]);

  if (!products || products.length === 0) return null;

  function goPrev() {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }

  function goNext() {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }

  return (
    <section className="py-14 sm:py-16 bg-slate-50 border-y border-slate-200/70 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ScrollSlideIn direction="left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-700">
                Featured Catalog
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Featured Engineering Products
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Explore our flagship elevator systems, Tier-1 solar modules, bidirectional net meters, industrial fans, substations, and generators.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {maxIndex > 0 && (
                <div className="flex items-center gap-1.5 mr-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous product"
                    className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next product"
                    className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-700 hover:text-white transition-colors"
              >
                <span>See All Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </ScrollSlideIn>

        <ScrollSlideIn direction="right" delayMs={100}>
          <div
            className="overflow-hidden -mx-3"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              className="flex transition-transform duration-500 ease-out will-change-transform"
              style={{
                transform: `translateX(-${(safeIndex * 100) / perView}%)`,
              }}
            >
              {products.map((product) => (
                <div
                  key={product._id}
                  className="shrink-0 w-full sm:w-1/2 lg:w-1/4 px-3"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>

          {/* Carousel Dots */}
          {maxIndex > 0 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to product slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === safeIndex
                      ? "w-8 bg-red-600"
                      : "w-2.5 bg-slate-300 hover:bg-emerald-600"
                  }`}
                />
              ))}
            </div>
          )}
        </ScrollSlideIn>

        <div className="text-center pt-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition-colors shadow-sm"
          >
            <span>See All Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
