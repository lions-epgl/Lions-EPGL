import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/middleware/auth";
import { ProfileModule } from "@/admin/modules/ProfileModule";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  return <ProfileModule initialUser={user} />;
}
