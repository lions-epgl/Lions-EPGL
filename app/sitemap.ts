import type { MetadataRoute } from "next";
import { connectDB } from "@/backend/database/connection";
import { ProductCategory, Product, Blog } from "@/backend/models";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.lionsepgl.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    await connectDB();
  } catch {
    // Return minimal sitemap if DB unavailable during build
    return [{ url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 }];
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/mission-vision`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/team`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/clients`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/products`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.8 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/faq`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  // Category routes
  const categories = await ProductCategory.find({ isActive: true })
    .select("slug updatedAt")
    .lean<{ slug: string; updatedAt?: Date }[]>();
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/products/${cat.slug}`,
    lastModified: cat.updatedAt ? new Date(cat.updatedAt) : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Product routes
  const products = await Product.find({ isActive: true })
    .populate("category", "slug")
    .select("slug updatedAt category")
    .lean<{ slug: string; updatedAt?: Date; category?: { slug?: string } | string | null }[]>();
  const productRoutes: MetadataRoute.Sitemap = products.map((p) => {
    const catSlug =
      p.category && typeof p.category === "object" && "slug" in p.category
        ? (p.category as { slug?: string }).slug ?? "general"
        : "general";
    return {
      url: `${BASE_URL}/products/${catSlug}/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    };
  });

  // Blog routes
  const blogs = await Blog.find({ status: "published" })
    .select("slug updatedAt")
    .lean<{ slug: string; updatedAt?: Date }[]>();
  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug}`,
    lastModified: b.updatedAt ? new Date(b.updatedAt) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
