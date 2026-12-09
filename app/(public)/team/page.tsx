import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/frontend/components/SocialIcons";
import { getActiveTeamMembers } from "@/backend/services/publicDataService";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Team Members",
  description:
    "Meet the engineers, managers, and technical specialists at Lions Elevator and Power Generation Limited.",
};

export default async function TeamPage() {
  const members = await getActiveTeamMembers();

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        subtitle="Leadership & Engineers"
        title="Our Team Members"
        description="Experienced electrical, mechanical, and solar engineering professionals dedicated to reliable delivery."
      />

      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {members.length === 0 ? (
          <p className="text-center text-slate-500">
            Team directory updates coming soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((m) => (
              <article
                key={m._id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-500 transition-all flex flex-col"
              >
                <div className="p-6 flex items-center gap-4 border-b border-slate-100 bg-emerald-50/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.profileImageUrl}
                    alt={m.fullName}
                    className="h-20 w-20 rounded-2xl object-cover border-2 border-emerald-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-900 truncate">
                      {m.fullName}
                    </h2>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">
                      {m.designation}
                    </p>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    {m.shortDescription && (
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {m.shortDescription}
                      </p>
                    )}

                    <div className="space-y-1.5 text-xs text-slate-600">
                      {m.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-emerald-700" />
                          <a
                            href={`tel:${m.phone.replace(/\s+/g, "")}`}
                            className="hover:text-emerald-800"
                          >
                            {m.phone}
                          </a>
                        </div>
                      )}
                      {m.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-3.5 w-3.5 text-emerald-700" />
                          <a
                            href={`mailto:${m.email}`}
                            className="hover:text-emerald-800"
                          >
                            {m.email}
                          </a>
                        </div>
                      )}
                      {m.address && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                          <span>{m.address}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {(m.linkedinUrl || m.facebookUrl) && (
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      {m.linkedinUrl && (
                        <a
                          href={m.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${m.fullName} LinkedIn`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-700 hover:text-white transition-colors"
                        >
                          <LinkedinIcon className="h-3.5 w-3.5" />
                          LinkedIn
                        </a>
                      )}
                      {m.facebookUrl && (
                        <a
                          href={m.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${m.fullName} Facebook`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-700 hover:text-white transition-colors"
                        >
                          <FacebookIcon className="h-3.5 w-3.5" />
                          Facebook
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
