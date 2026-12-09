import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Quote, Star } from "lucide-react";
import { getActiveClients } from "@/backend/services/publicDataService";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Happy Clients",
  description:
    "Client testimonials and completed engineering projects by Lions Elevator and Power Generation Limited.",
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));
  const { items, totalPages } = await getActiveClients({ page, limit: 9 });

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        subtitle="Testimonials & Case References"
        title="Our Happy Clients"
        description="Feedback from real estate developers, hospitals, factories, and corporate clients across the country."
      />

      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {items.length === 0 ? (
          <p className="text-center text-slate-500">No client stories yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((c) => (
              <article
                key={c._id}
                className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-5 shadow-xs hover:border-emerald-500 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(c.rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-emerald-200" />
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{c.testimonial}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.imageUrl}
                    alt={c.clientName}
                    className="h-12 w-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 truncate">
                      {c.clientName}
                    </h2>
                    <p className="text-xs font-semibold text-emerald-700 truncate">
                      {c.purchasedProductOrService}
                    </p>
                    {c.projectName && (
                      <p className="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5">
                        <Building2 className="h-3 w-3" />
                        {c.projectName}
                      </p>
                    )}
                  </div>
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
                  href={`/clients?page=${p}`}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    p === page
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50"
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
