import { NextResponse } from "next/server";
import { clearAuthCookie, getSessionUser } from "@/backend/middleware/auth";
import { logAdminActivity } from "@/backend/services/activityLogService";

export async function POST() {
  const user = await getSessionUser();
  if (user) {
    await logAdminActivity({
      user,
      action: "LOGOUT",
      module: "auth",
      recordRef: user.id,
    });
  }
  const response = NextResponse.json({ success: true, data: { loggedOut: true } });
  clearAuthCookie(response);
  return response;
}
