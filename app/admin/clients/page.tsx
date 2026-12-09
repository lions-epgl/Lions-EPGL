import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { ClientsModule } from "@/admin/modules/ClientsModule";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  await requireModulePage("clients");
  return <ClientsModule />;
}
