import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import {
  getActiveBrands,
  getCompanyProfile,
} from "@/backend/services/publicDataService";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Company",
  description:
    "Learn about Lions Elevator and Power Generation Limited, our engineering background, history, expertise, and partner brands.",
};

export default async function AboutCompanyPage() {
  const [profile, brands] = await Promise.all([
    getCompanyProfile(),
    getActiveBrands(),
  ]);

  return (
    <div className="bg-white overflow-x-hidden">
      {/* Page Banner */}
      <PageBanner
        subtitle="Company Profile"
        title={profile.companyName}
        description={profile.shortIntro}
        imageUrl={profile.aboutBannerUrl}
      />

      {/* Main Profile Content */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Row 1: Detailed Description (Left) + Home About Image (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollSlideIn direction="left" className="lg:col-span-7">
            <div
              className="rich-content"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(profile.fullDescriptionHtml),
              }}
            />
          </ScrollSlideIn>

          <ScrollSlideIn direction="right" delayMs={100} className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.homeImageUrl}
                alt={profile.companyName}
                className="w-full h-auto object-cover"
              />
            </div>
          </ScrollSlideIn>
        </div>

        {/* Row 2: Company Background (Left) + Core Areas of Expertise (Right) */}
        {(profile.backgroundHtml || profile.areasOfExpertise.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {profile.backgroundHtml && (
              <ScrollSlideIn
                direction="left"
                className={
                  profile.areasOfExpertise.length > 0
                    ? "lg:col-span-7"
                    : "lg:col-span-12"
                }
              >
                <div className="h-full rounded-2xl border border-slate-200 p-6 sm:p-8 bg-slate-50/70">
                  <h2 className="text-xl font-bold text-slate-900 mb-3">
                    Company Background
                  </h2>
                  <div
                    className="rich-content"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeRichText(profile.backgroundHtml),
                    }}
                  />
                </div>
              </ScrollSlideIn>
            )}

            {profile.areasOfExpertise.length > 0 && (
              <ScrollSlideIn
                direction="right"
                delayMs={100}
                className={
                  profile.backgroundHtml ? "lg:col-span-5" : "lg:col-span-12"
                }
              >
                <div className="h-full rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-8 space-y-4">
                  <h2 className="text-xl font-bold text-emerald-900">
                    Core Areas of Expertise
                  </h2>
                  <ul className="space-y-2.5">
                    {profile.areasOfExpertise.map((area, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-800"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollSlideIn>
            )}
          </div>
        )}

        {/* Row 3: History Image (Left) + Company History (Right) */}
        {profile.historyHtml && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollSlideIn direction="left" className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.historyImageUrl || profile.homeImageUrl}
                  alt={`${profile.companyName} History`}
                  className="w-full h-auto object-cover"
                />
              </div>
            </ScrollSlideIn>

            <ScrollSlideIn direction="right" delayMs={100} className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 p-6 sm:p-8 bg-white shadow-xs">
                <h2 className="text-xl font-bold text-slate-900 mb-3">
                  Company History
                </h2>
                <div
                  className="rich-content"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(profile.historyHtml),
                  }}
                />
              </div>
            </ScrollSlideIn>
          </div>
        )}

        {/* Row 4: Business Overview (Left) + Business Overview Image (Right) */}
        {profile.overviewHtml && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollSlideIn direction="left" className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 p-6 sm:p-8 bg-slate-50/70">
                <h2 className="text-xl font-bold text-slate-900 mb-3">
                  Business Overview
                </h2>
                <div
                  className="rich-content"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(profile.overviewHtml),
                  }}
                />
              </div>
            </ScrollSlideIn>

            <ScrollSlideIn direction="right" delayMs={100} className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.overviewImageUrl || profile.homeImageUrl}
                  alt={`${profile.companyName} Business Overview`}
                  className="w-full h-auto object-cover"
                />
              </div>
            </ScrollSlideIn>
          </div>
        )}

        {/* Static Partner Brands Grid (Larger Logos, No Slider) */}
        {brands.length > 0 && (
          <div className="pt-8 border-t border-slate-200 space-y-6">
            <div className="text-center space-y-1.5">
              <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                Global Engineering Partners
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Trusted Brands &amp; Manufacturers
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {brands.map((brand) => (
                <div
                  key={brand._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-center gap-3 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="h-20 w-auto object-contain"
                  />
                  <h3 className="text-sm font-bold text-slate-800">
                    {brand.name}
                  </h3>
                  {brand.websiteUrl && (
                    <a
                      href={brand.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Visit Partner Website &rarr;
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
