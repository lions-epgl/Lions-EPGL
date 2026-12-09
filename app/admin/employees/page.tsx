import { redirect } from "next/navigation";
import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { EmployeesModule } from "@/admin/modules/EmployeesModule";

export const dynamic = "force-dynamic";

export default async function AdminEmployeesPage() {
  const user = await requireModulePage("employees");
  if (user.role !== "super_admin") {
    redirect("/admin/dashboard");
  }
  return <EmployeesModule currentUserId={user.id} />;
}
