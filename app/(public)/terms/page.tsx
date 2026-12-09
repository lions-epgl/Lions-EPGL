import type { Metadata } from "next";
import { getPublicSettings } from "@/backend/services/publicDataService";
import { sanitizeRichText } from "@/backend/utils/sanitize";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default async function TermsPage() {
  const settings = await getPublicSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">
        Terms &amp; Conditions
      </h1>
      <div
        className="rich-content"
        dangerouslySetInnerHTML={{
          __html: sanitizeRichText(
            settings.termsConditionsHtml ||
              "<p>Terms & Conditions managed from Website Settings.</p>"
          ),
        }}
      />
    </div>
  );
}
