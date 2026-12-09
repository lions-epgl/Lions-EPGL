import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { AnnouncementsModule } from "@/admin/modules/AnnouncementsModule";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  await requireModulePage("announcements");
  return <AnnouncementsModule />;
}
