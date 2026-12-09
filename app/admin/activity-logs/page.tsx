import { redirect } from "next/navigation";
import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { ActivityLogsModule } from "@/admin/modules/ActivityLogsModule";

export const dynamic = "force-dynamic";

export default async function AdminActivityLogsPage() {
  const user = await requireModulePage("activity_logs");
  if (user.role !== "super_admin" && user.role !== "admin") {
    redirect("/admin/dashboard");
  }
  return <ActivityLogsModule />;
}
