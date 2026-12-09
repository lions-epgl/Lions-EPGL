import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { TeamModule } from "@/admin/modules/TeamModule";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  await requireModulePage("team");
  return <TeamModule />;
}
