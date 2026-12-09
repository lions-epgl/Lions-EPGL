import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import type { HappyClientDTO } from "@/types";

export function HappyClientsSection({ clients }: { clients: HappyClientDTO[] }) {
  if (!clients || clients.length === 0) return null;

  return (
    <section className="py-14 sm:py-16 bg-emerald-950 text-white overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ScrollSlideIn direction="left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-red-600/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Client Trust
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Our Happy Clients
              </h2>
              <p className="text-sm text-emerald-100/80 max-w-2xl">
                Real deployments across residential towers, factories, hospitals, and commercial developments.
              </p>
            </div>
            <Link
              href="/clients"
              className="text-sm font-bold text-emerald-300 hover:text-white transition-colors"
            >
              View All Clients &rarr;
            </Link>
          </div>
        </ScrollSlideIn>

        <ScrollSlideIn direction="right" delayMs={100}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {clients.slice(0, 4).map((client) => (
            <article
              key={client._id}
              className="rounded-2xl bg-white text-slate-900 p-5 flex flex-col justify-between space-y-4 shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(client.rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-emerald-200" />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  &ldquo;{client.testimonial}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={client.imageUrl}
                  alt={client.clientName}
                  loading="lazy"
                  className="h-11 w-11 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {client.clientName}
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-700 truncate">
                    {client.purchasedProductOrService}
                  </p>
                </div>
              </div>
            </article>
          ))}
          </div>
        </ScrollSlideIn>
      </div>
    </section>
  );
}
