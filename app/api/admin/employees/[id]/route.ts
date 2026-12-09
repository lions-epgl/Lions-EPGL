import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { employeeUpdateSchema } from "@/backend/validators";
import { DEFAULT_ROLE_PERMISSIONS, type AdminRole } from "@/config/roles";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("employees", ["super_admin"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = employeeUpdateSchema.parse(body);

    // Prevent self-modification of role/permissions/active status
    if (
      id === auth.user.id &&
      (parsed.role !== undefined ||
        parsed.permissions !== undefined ||
        parsed.isActive === false)
    ) {
      return errorResponse(
        "Administrators cannot modify their own role, permissions, or deactivate themselves.",
        403
      );
    }

    await connectDB();
    const existing = await AdminUser.findById(id);
    if (!existing) {
      return errorResponse("Employee account not found.", 404);
    }

    const updateFields: Record<string, unknown> = {};
    if (parsed.name !== undefined) updateFields.name = parsed.name;
    if (parsed.phone !== undefined) updateFields.phone = parsed.phone;
    if (parsed.position !== undefined) updateFields.position = parsed.position;
    if (parsed.isActive !== undefined) updateFields.isActive = parsed.isActive;

    if (parsed.role !== undefined) {
      updateFields.role = parsed.role;
      if (!parsed.permissions) {
        updateFields.permissions = [
          ...DEFAULT_ROLE_PERMISSIONS[parsed.role as AdminRole],
        ];
      }
    }
    if (parsed.permissions !== undefined) {
      updateFields.permissions = parsed.permissions;
    }

    const updated = await AdminUser.findByIdAndUpdate(id, updateFields, {
      returnDocument: "after",
      runValidators: true,
    })
      .select("-passwordHash")
      .lean();

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_EMPLOYEE",
      module: "employees",
      recordRef: id,
      metadata: updateFields,
    });

    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("employees", ["super_admin"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    if (id === auth.user.id) {
      return errorResponse("You cannot delete your own account.", 403);
    }

    await connectDB();
    const deleted = await AdminUser.findByIdAndDelete(id).lean();
    if (!deleted) {
      return errorResponse("Employee not found.", 404);
    }

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_EMPLOYEE",
      module: "employees",
      recordRef: id,
      metadata: { email: deleted.email },
    });

    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
