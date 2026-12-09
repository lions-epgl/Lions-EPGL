import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { CategoriesModule } from "@/admin/modules/CategoriesModule";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireModulePage("categories");
  return <CategoriesModule />;
}
