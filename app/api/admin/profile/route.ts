import { z } from "zod";
import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  phone: z.string().trim().min(6, "Valid phone number is required").max(30),
  position: z.string().trim().min(2, "Position is required").max(100),
  avatarUrl: z.string().trim().optional().default(""),
  avatarPublicId: z.string().trim().optional().default(""),
});

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    return okResponse(auth.user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = profileUpdateSchema.parse(body);

    await connectDB();
    const existing = await AdminUser.findById(auth.user.id).lean();
    if (!existing) {
      return errorResponse("Admin user not found.", 404);
    }

    if (
      existing.avatarPublicId &&
      parsed.avatarPublicId !== undefined &&
      existing.avatarPublicId !== parsed.avatarPublicId
    ) {
      await deleteImageAsset(existing.avatarPublicId);
    }

    const updated = await AdminUser.findByIdAndUpdate(
      auth.user.id,
      {
        $set: {
          name: parsed.name,
          phone: parsed.phone,
          position: parsed.position,
          avatarUrl: parsed.avatarUrl,
          avatarPublicId: parsed.avatarPublicId,
        },
      },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
      return errorResponse("Admin user not found.", 404);
    }

    await logAdminActivity({
      user: { ...auth.user, name: updated.name },
      action: "UPDATE_OWN_PROFILE",
      module: "dashboard",
      recordRef: String(updated._id),
    });

    return okResponse({
      id: String(updated._id),
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
      position: updated.position,
      avatarUrl: updated.avatarUrl || "",
      avatarPublicId: updated.avatarPublicId || "",
      role: updated.role,
      permissions: updated.permissions,
      isActive: updated.isActive,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
