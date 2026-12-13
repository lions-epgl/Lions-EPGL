import type { Metadata } from "next";
import {
  getActiveCategories,
  getPublicProducts,
  getPublicSettings,
} from "@/backend/services/publicDataService";
import { ProductCatalogView } from "@/frontend/components/ProductCatalogView";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Engineering Products",
  description:
    "Browse all elevators, solar panels, solar net meters, industrial fans, substations, and generators from Lions Elevator and Power Generation Limited.",
};

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));

  const [categories, result, settings] = await Promise.all([
    getActiveCategories(),
    getPublicProducts({
      search: sp.search,
      sort: sp.sort,
      minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
      page,
      limit: 12,
    }),
    getPublicSettings(),
  ]);

  return (
    <div className="bg-white min-h-screen">
      <PageBanner
        subtitle="Product Catalog"
        title="All Engineering Products & Systems"
        description="Complete portfolio of vertical transportation, solar PV, industrial fans, substations, and power generation equipment."
      />

      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductCatalogView
          products={result.items}
          categories={categories}
          total={result.total}
          page={page}
          totalPages={result.totalPages}
          initialSearch={sp.search}
          initialSort={sp.sort}
          initialMinPrice={sp.minPrice}
          initialMaxPrice={sp.maxPrice}
          catalogAvailable={Boolean(settings.catalogPdfUrl)}
        />
      </section>
    </div>
  );
}
