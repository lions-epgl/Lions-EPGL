import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/middleware/auth";

export const dynamic = "force-dynamic";

export default async function AdminIndexPage() {
  const user = await getSessionUser();
  if (user) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
