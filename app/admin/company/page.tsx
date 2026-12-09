import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { CompanyProfileModule } from "@/admin/modules/CompanyProfileModule";

export const dynamic = "force-dynamic";

export default async function AdminCompanyPage() {
  await requireModulePage("company");
  return <CompanyProfileModule />;
}
