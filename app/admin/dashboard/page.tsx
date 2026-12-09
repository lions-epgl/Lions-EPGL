import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { DashboardOverviewModule } from "@/admin/modules/DashboardOverviewModule";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireModulePage("dashboard");
  return <DashboardOverviewModule />;
}
