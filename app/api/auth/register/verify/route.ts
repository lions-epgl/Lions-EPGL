import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { registerVerifySchema } from "@/backend/validators";
import { hashPassword } from "@/backend/utils/password";
import {
  constantTimeMatch,
  getEffectiveAdminKey,
} from "@/backend/services/adminKeyService";
import { DEFAULT_ROLE_PERMISSIONS } from "@/config/roles";
import {
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from "@/backend/middleware/rateLimit";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-key:${ip}`, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
      blockDurationMs: 30 * 60 * 1000,
    });

    if (!rate.allowed) {
      return errorResponse(
        `Too many invalid Admin Key attempts. Verification blocked for ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json();
    const parsed = registerVerifySchema.parse(body);

    const adminRegistrationKey = await getEffectiveAdminKey();
    if (!adminRegistrationKey || !/^\d{8}$/.test(adminRegistrationKey)) {
      return errorResponse(
        "Admin registration is currently unavailable. Server Admin Key is not configured.",
        503
      );
    }

    if (!constantTimeMatch(parsed.adminKey, adminRegistrationKey)) {
      return errorResponse(
        `Invalid 8-digit Admin Key. ${rate.remaining} attempt(s) remaining before temporary lockout.`,
        403
      );
    }

    await connectDB();

    const duplicate = await AdminUser.findOne({
      email: parsed.email.toLowerCase(),
    }).lean();
    if (duplicate) {
      return errorResponse(
        "An employee account with this email already exists.",
        409
      );
    }

    resetRateLimit(`admin-key:${ip}`);

    const passwordHash = await hashPassword(parsed.password);
    const created = await AdminUser.create({
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email.toLowerCase(),
      position: parsed.position,
      passwordHash,
      role: "editor",
      permissions: [...DEFAULT_ROLE_PERMISSIONS.editor],
      isActive: true,
    });

    await logAdminActivity({
      user: {
        id: String(created._id),
        name: created.name,
        email: created.email,
      },
      action: "REGISTER_EMPLOYEE",
      module: "employees",
      recordRef: String(created._id),
      metadata: { role: created.role, position: created.position },
    });

    return okResponse(
      {
        id: String(created._id),
        name: created.name,
        email: created.email,
        role: created.role,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
