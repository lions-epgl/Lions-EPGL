import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { FaqsModule } from "@/admin/modules/FaqsModule";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  await requireModulePage("faqs");
  return <FaqsModule />;
}
