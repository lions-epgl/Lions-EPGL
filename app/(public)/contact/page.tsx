import type { Metadata } from "next";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/frontend/components/SocialIcons";
import {
  getActiveCategories,
  getPublicSettings,
} from "@/backend/services/publicDataService";
import { ContactForm } from "@/frontend/components/ContactForm";
import { PageBanner } from "@/frontend/components/PageBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Lions Elevator and Power Generation Limited for elevator quotations, solar site surveys, electrical substations, and engineering support.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const sp = await searchParams;
  const [settings, categories] = await Promise.all([
    getPublicSettings(),
    getActiveCategories(),
  ]);

  const whatsappClean = settings.whatsappNumber?.replace(/[^\d]/g, "");

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        subtitle="Get In Touch"
        title="Contact Us"
        description="Speak with our engineers for lift shaft consultations, solar feasibility studies, substation engineering, or AMC support."
      />

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Location (Google Map) + Contact Form side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Google Map */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs flex flex-col">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Our Location on Google Maps
              </h2>
              {settings.googleMapsUrl && (
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Open in Google Maps &rarr;
                </a>
              )}
            </div>
            <iframe
              title="Company Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d58417.63482316488!2d90.30758689022713!3d23.779375592805657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c10007155c53%3A0x4510047d5c8da50d!2sLIONS%20BUILDERS%20LIMITED!5e0!3m2!1sen!2sus!4v1796464297678!5m2!1sen!2sus"
              className="w-full flex-1 min-h-[320px] lg:min-h-[420px] border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">
              Send an Engineering Inquiry
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-4">
              Complete the form below and our sales &amp; technical team will respond promptly.
            </p>
            <ContactForm
              options={[
                ...categories.map((c) => c.name),
                ...(sp.product ? [sp.product] : []),
              ]}
              defaultProduct={sp.product || ""}
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Corporate Office &amp; Support
            </h2>
            <div className="flex flex-wrap gap-2">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-700 hover:text-white"
                >
                  <FacebookIcon className="h-4 w-4" />
                  Facebook
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-700 hover:text-white"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  LinkedIn
                </a>
              )}
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm text-slate-700 pt-2 border-t border-slate-100">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Office Address</p>
                <p>{settings.address}</p>
              </div>
            </div>

            {settings.phoneNumbers?.length > 0 && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Phone Numbers</p>
                  <div className="space-y-1 mt-0.5">
                    {settings.phoneNumbers.map((ph) => (
                      <p key={ph}>
                        <a
                          href={`tel:${ph.replace(/\s+/g, "")}`}
                          className="text-emerald-800 hover:underline font-medium"
                        >
                          {ph}
                        </a>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {settings.emails?.length > 0 && (
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Email Addresses</p>
                  <div className="space-y-1 mt-0.5">
                    {settings.emails.map((em) => (
                      <p key={em}>
                        <a
                          href={`mailto:${em}`}
                          className="text-emerald-800 hover:underline font-medium"
                        >
                          {em}
                        </a>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {settings.officeHours && (
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Office Hours</p>
                  <p>{settings.officeHours}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
