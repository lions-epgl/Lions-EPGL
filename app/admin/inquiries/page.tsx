import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { InquiriesModule } from "@/admin/modules/InquiriesModule";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  await requireModulePage("inquiries");
  return <InquiriesModule />;
}
