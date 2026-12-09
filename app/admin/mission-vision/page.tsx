import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { MissionVisionModule } from "@/admin/modules/MissionVisionModule";

export const dynamic = "force-dynamic";

export default async function AdminMissionVisionPage() {
  await requireModulePage("mission_vision");
  return <MissionVisionModule />;
}
