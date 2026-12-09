import { z } from "zod";
import { requireAdmin } from "@/backend/middleware/auth";
import {
  getEffectiveAdminKey,
  updateEffectiveAdminKey,
} from "@/backend/services/adminKeyService";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

const superKeySchema = z.object({
  adminKey: z
    .string()
    .trim()
    .regex(/^\d{8}$/, "Super Admin Key must be exactly 8 digits."),
});

export async function GET() {
  try {
    const auth = await requireAdmin("employees", ["super_admin"]);
    if (!auth.ok) return auth.response;

    const adminKey = await getEffectiveAdminKey();
    return okResponse({ adminKey });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin("employees", ["super_admin"]);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { adminKey } = superKeySchema.parse(body);

    await updateEffectiveAdminKey(adminKey);

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_SUPER_ADMIN_KEY",
      module: "employees",
    });

    return okResponse({ adminKey });
  } catch (error) {
    return handleApiError(error);
  }
}
