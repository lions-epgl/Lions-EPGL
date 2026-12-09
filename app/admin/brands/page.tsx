import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { BrandsModule } from "@/admin/modules/BrandsModule";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  await requireModulePage("brands");
  return <BrandsModule />;
}
