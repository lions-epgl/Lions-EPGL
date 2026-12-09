import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { ProductsModule } from "@/admin/modules/ProductsModule";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireModulePage("products");
  return <ProductsModule />;
}
