import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getActiveFaqs } from "@/backend/services/publicDataService";
import { FaqAccordion } from "@/frontend/components/FaqAccordion";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ)",
  description:
    "Answers to common questions about Lions EPGL elevators, solar systems, electrical substations, generators, installation, and maintenance.",
};

export default async function FaqPage() {
  const faqs = await getActiveFaqs();

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        subtitle="Help & Support"
        title="Frequently Asked Questions"
        description="Find quick answers about our elevators, solar solutions, power generation equipment, warranty, and after-sales support."
      />

      <section className="py-10 sm:py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <FaqAccordion faqs={faqs} />

        <div className="rounded-2xl bg-[#062E19] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Still have questions?</h3>
            <p className="text-xs sm:text-sm text-emerald-100">
              Our engineering and sales team is ready to help with custom project requirements.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 transition-colors shrink-0"
          >
            <span>Contact Us</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
