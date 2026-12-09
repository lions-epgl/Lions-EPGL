import type { Metadata } from "next";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import {
  getActiveAnnouncements,
  getActiveCategories,
  getPublicSettings,
} from "@/backend/services/publicDataService";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return {
    title: settings.defaultSeoTitle || settings.companyName,
    description: settings.defaultSeoDescription,
    openGraph: {
      title: settings.defaultSeoTitle || settings.companyName,
      description: settings.defaultSeoDescription,
      type: "website",
    },
  };
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, announcements, categories] = await Promise.all([
    getPublicSettings(),
    getActiveAnnouncements(),
    getActiveCategories(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <AnnouncementBar items={announcements} />
      <Navbar settings={settings} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
