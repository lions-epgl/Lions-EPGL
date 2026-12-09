import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { BannersModule } from "@/admin/modules/BannersModule";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  await requireModulePage("banners");
  return <BannersModule />;
}
