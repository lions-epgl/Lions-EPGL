import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { computeDiscountPercentage, formatCurrency } from "@/backend/utils/pricing";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const catObj =
    typeof product.category === "object" && product.category
      ? product.category
      : null;
  const categorySlug = catObj?.slug || product.categorySlug || "all";
  const categoryName = catObj?.name || product.categoryName || "";

  const discountPct = computeDiscountPercentage(
    product.regularPrice,
    product.discountedPrice
  );

  const hasDiscount = discountPct !== null && typeof product.discountedPrice === "number";
  const detailHref = `/products/${categorySlug}/${product.slug}`;

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-emerald-500 transition-all duration-200">
      <Link
        href={detailHref}
        className="relative aspect-[4/3] bg-slate-50 overflow-hidden flex items-center justify-center p-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.mainImageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />

        {hasDiscount && (
          <span className="absolute top-3 left-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            -{discountPct}%
          </span>
        )}

        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            product.availability === "in_stock"
              ? "bg-emerald-100 text-emerald-800"
              : product.availability === "out_of_stock"
              ? "bg-red-100 text-red-700"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {product.availability.replace(/_/g, " ")}
        </span>
      </Link>

      <div className="flex-1 flex flex-col p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          {categoryName && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {categoryName}
            </span>
          )}
          {typeof product.rating === "number" && product.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-emerald-800 transition-colors">
          <Link href={detailHref}>{product.name}</Link>
        </h3>

        <p className="text-xs text-slate-600 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Pricing */}
        <div className="pt-1">
          {product.contactForPrice ? (
            <p className="text-sm font-bold text-emerald-800">
              Contact for Price
            </p>
          ) : hasDiscount ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-extrabold text-emerald-800">
                {formatCurrency(product.discountedPrice, product.currency)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.regularPrice, product.currency)}
              </span>
            </div>
          ) : typeof product.regularPrice === "number" ? (
            <span className="text-base font-extrabold text-emerald-800">
              {formatCurrency(product.regularPrice, product.currency)}
            </span>
          ) : (
            <span className="text-sm font-bold text-emerald-800">
              Request Quotation
            </span>
          )}
        </div>

        <Link
          href={detailHref}
          className="mt-2 inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
