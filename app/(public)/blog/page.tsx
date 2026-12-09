import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Search, Tag } from "lucide-react";
import { getPublishedBlogs } from "@/backend/services/publicDataService";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Engineering Blog & Insights",
  description:
    "Technical guides, solar ROI case studies, elevator engineering insights, and maintenance checklists from Lions EPGL.",
};

export default async function BlogListingPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));
  const activeCategory = sp.category || "all";

  const { items, categories, totalPages } = await getPublishedBlogs({
    search: sp.search,
    category: activeCategory,
    page,
    limit: 9,
  });

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        subtitle="Knowledge Hub"
        title="Engineering Blog & News"
        description="Insights on elevator safety, rooftop solar economics, and electrical substation reliability."
      />

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search & Category Filter */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Link
              href="/blog"
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
                activeCategory === "all"
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50"
              }`}
            >
              All Articles
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
                  activeCategory === cat
                    ? "bg-emerald-700 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>

          <form action="/blog" method="GET" className="flex gap-2 w-full md:w-80">
            {activeCategory !== "all" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                name="search"
                defaultValue={sp.search || ""}
                placeholder="Search articles..."
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
            >
              Search
            </button>
          </form>
        </div>

        {/* Blog Grid */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-500">
            No published articles matched your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((blog) => (
              <article
                key={blog._id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-500 transition-all flex flex-col"
              >
                <Link
                  href={`/blog/${blog.slug}`}
                  className="aspect-[16/9] bg-slate-100 overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blog.featuredImageUrl}
                    alt={blog.title}
                    loading="lazy"
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <Tag className="h-3.5 w-3.5" />
                        {blog.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {blog.publishedAt || blog.createdAt
                          ? new Date(
                              blog.publishedAt || blog.createdAt!
                            ).toLocaleDateString()
                          : "—"}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 line-clamp-2">
                      <Link
                        href={`/blog/${blog.slug}`}
                        className="hover:text-emerald-800"
                      >
                        {blog.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {blog.shortDescription}
                    </p>
                  </div>

                  <Link
                    href={`/blog/${blog.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-red-600 transition-colors"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <Link
                  key={p}
                  href={`/blog?page=${p}${
                    activeCategory !== "all"
                      ? `&category=${encodeURIComponent(activeCategory)}`
                      : ""
                  }`}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    p === page
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  {p}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
