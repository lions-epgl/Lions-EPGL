import { z } from "zod";
import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { hashPassword, verifyPassword } from "@/backend/utils/password";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = changePasswordSchema.parse(body);

    await connectDB();
    const user = await AdminUser.findById(auth.user.id).select("+passwordHash");
    if (!user) {
      return errorResponse("Admin user not found.", 404);
    }

    const validCurrent = await verifyPassword(
      parsed.currentPassword,
      user.passwordHash
    );
    if (!validCurrent) {
      return errorResponse("Current password is incorrect.", 400);
    }

    user.passwordHash = await hashPassword(parsed.newPassword);
    await user.save();

    await logAdminActivity({
      user: auth.user,
      action: "CHANGE_OWN_PASSWORD",
      module: "dashboard",
      recordRef: String(user._id),
    });

    return okResponse({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
