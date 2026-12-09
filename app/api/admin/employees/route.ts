import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("employees", ["super_admin"]);
    if (!auth.ok) return auth.response;

    await connectDB();
    const employees = await AdminUser.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();
    return okResponse(employees);
  } catch (error) {
    return handleApiError(error);
  }
}
