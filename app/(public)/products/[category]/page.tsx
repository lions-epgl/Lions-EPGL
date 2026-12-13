import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getActiveCategories,
  getCategoryBySlug,
  getPublicProducts,
  getPublicSettings,
} from "@/backend/services/publicDataService";
import { ProductCatalogView } from "@/frontend/components/ProductCatalogView";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: `${cat.name} Solutions`,
    description:
      cat.description ||
      `Explore ${cat.name} products by Lions Elevator and Power Generation Limited.`,
  };
}

export default async function CategoryProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{
    search?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
}) {
  const { category: slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));

  const [categories, result, settings] = await Promise.all([
    getActiveCategories(),
    getPublicProducts({
      categorySlug: slug,
      search: sp.search,
      sort: sp.sort,
      minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
      page,
      limit: 12,
    }),
    getPublicSettings(),
  ]);

  if (!result.category) {
    notFound();
  }

  return (
    <div className="bg-white min-h-screen">
      <PageBanner
        subtitle="Product Category"
        title={result.category.name}
        description={result.category.description}
      />

      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductCatalogView
          products={result.items}
          categories={categories}
          activeCategorySlug={slug}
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
