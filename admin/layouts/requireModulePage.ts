import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/middleware/auth";
import { hasModuleAccess, type AdminModule } from "@/config/roles";
import type { SessionUser } from "@/types";

export async function requireModulePage(
  module: AdminModule
): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!hasModuleAccess(user.role, user.permissions, module)) {
    redirect("/admin/dashboard");
  }
  return user;
}
