import type { Metadata } from "next";
import { Compass, Target } from "lucide-react";
import { getMissionVision } from "@/backend/services/publicDataService";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mission & Vision",
  description:
    "Our Mission and Vision at Lions Elevator and Power Generation Limited.",
};

export default async function MissionVisionPage() {
  const mv = await getMissionVision();

  return (
    <div className="bg-white">
      <PageBanner
        subtitle="Purpose & Direction"
        title="Mission & Vision"
        description="Guiding principles behind our vertical mobility and industrial power engineering solutions."
      />

      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 overflow-x-hidden">
        {/* Our Mission */}
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/40 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <ScrollSlideIn
            direction="left"
            className={`${mv.missionImageUrl ? "lg:col-span-7" : "lg:col-span-12"} space-y-4`}
          >
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold uppercase text-white">
              <Target className="h-4 w-4" />
              Mission
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {mv.missionTitle}
            </h2>
            <div
              className="rich-content"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(mv.missionDescriptionHtml),
              }}
            />
          </ScrollSlideIn>
          {mv.missionImageUrl && (
            <ScrollSlideIn direction="right" delayMs={100} className="lg:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mv.missionImageUrl}
                alt={mv.missionTitle}
                className="w-full rounded-2xl border border-slate-200 shadow-md object-cover aspect-[4/3]"
              />
            </ScrollSlideIn>
          )}
        </div>

        {/* Our Vision */}
        <div className="rounded-3xl border border-red-200 bg-red-50/30 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {mv.visionImageUrl && (
            <ScrollSlideIn direction="left" className="lg:col-span-5 order-2 lg:order-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mv.visionImageUrl}
                alt={mv.visionTitle}
                className="w-full rounded-2xl border border-slate-200 shadow-md object-cover aspect-[4/3]"
              />
            </ScrollSlideIn>
          )}
          <ScrollSlideIn
            direction="right"
            delayMs={100}
            className={`${
              mv.visionImageUrl ? "lg:col-span-7 order-1 lg:order-2" : "lg:col-span-12"
            } space-y-4`}
          >
            <div className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-bold uppercase text-white">
              <Compass className="h-4 w-4" />
              Vision
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {mv.visionTitle}
            </h2>
            <div
              className="rich-content"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(mv.visionDescriptionHtml),
              }}
            />
          </ScrollSlideIn>
        </div>
      </section>
    </div>
  );
}
