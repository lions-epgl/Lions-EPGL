"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, Search } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { ProductCategoryDTO, ProductDTO } from "@/types";

interface ProductCatalogViewProps {
  products: ProductDTO[];
  categories: ProductCategoryDTO[];
  activeCategorySlug?: string;
  total: number;
  page: number;
  totalPages: number;
  initialSearch?: string;
  initialSort?: string;
  initialMinPrice?: string;
  initialMaxPrice?: string;
  catalogAvailable?: boolean;
}

export function ProductCatalogView({
  products,
  categories,
  activeCategorySlug,
  total,
  page,
  totalPages,
  initialSearch = "",
  initialSort = "order",
  initialMinPrice = "",
  initialMaxPrice = "",
  catalogAvailable = false,
}: ProductCatalogViewProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  const basePath = activeCategorySlug
    ? `/products/${activeCategorySlug}`
    : "/products";

  function applyFilters(targetPage = 1, nextSort = sort) {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (nextSort && nextSort !== "order") params.set("sort", nextSort);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <div className="space-y-6">
      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Link
          href="/products"
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
            !activeCategorySlug
              ? "bg-emerald-700 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
          }`}
        >
          All Products
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat._id}
            href={`/products/${cat.slug}`}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              activeCategorySlug === cat.slug
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Search, Price Filter & Sort Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(1);
        }}
        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Search Equipment
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, brand, model..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Min Price (৳)
          </label>
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Max Price (৳)
          </label>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Any"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Sort By
          </label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              applyFilters(1, e.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="order">Featured Order</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
        >
          Apply Filters
        </button>
      </form>

      {/* Results Count */}
      <p className="text-xs font-medium text-slate-500">
        Showing {products.length} of {total} product(s)
      </p>

      {/* Grid */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-800">
            No products match your criteria
          </p>
          <p className="text-sm text-slate-500">
            Try clearing your filters or browsing another engineering category.
          </p>
          <Link
            href={basePath}
            className="inline-block mt-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => applyFilters(page - 1)}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-600 px-2">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => applyFilters(page + 1)}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Download Catalog Button */}
      {catalogAvailable && (
        <div className="pt-4 flex justify-center">
          <a
            href="/api/public/catalog/download"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Download Catalog</span>
          </a>
        </div>
      )}
    </div>
  );
}
