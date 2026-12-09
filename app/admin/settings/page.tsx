import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { SettingsModule } from "@/admin/modules/SettingsModule";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireModulePage("settings");
  return <SettingsModule />;
}
