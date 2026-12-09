import { z } from "zod";
import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { hashPassword } from "@/backend/utils/password";
import {
  constantTimeMatch,
  getEffectiveAdminKey,
} from "@/backend/services/adminKeyService";
import {
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from "@/backend/middleware/rateLimit";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

const forgotResetSchema = z
  .object({
    email: z.string().trim().email("Valid work email is required"),
    password: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(100),
    confirmPassword: z.string(),
    adminKey: z
      .string()
      .trim()
      .regex(/^\d{8}$/, "Super Admin Key must be an 8-digit code"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`forgot-key:${ip}`, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
      blockDurationMs: 30 * 60 * 1000,
    });
    if (!rate.allowed) {
      return errorResponse(
        `Too many invalid Super Admin Key attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json();
    const parsed = forgotResetSchema.parse(body);

    const effectiveKey = await getEffectiveAdminKey();
    if (!effectiveKey || !/^\d{8}$/.test(effectiveKey)) {
      return errorResponse(
        "Password reset is unavailable because the Super Admin Key is not configured.",
        503
      );
    }

    if (!constantTimeMatch(parsed.adminKey, effectiveKey)) {
      return errorResponse(
        `Invalid 8-digit Super Admin Key. ${rate.remaining} attempt(s) remaining.`,
        403
      );
    }

    await connectDB();
    const user = await AdminUser.findOne({
      email: parsed.email.toLowerCase(),
      isActive: true,
    });

    if (!user) {
      return errorResponse(
        "No active admin account found with that email address.",
        404
      );
    }

    resetRateLimit(`forgot-key:${ip}`);

    const passwordHash = await hashPassword(parsed.password);
    await AdminUser.findByIdAndUpdate(user._id, { passwordHash });

    await logAdminActivity({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
      action: "FORGOT_PASSWORD_RESET",
      module: "dashboard",
      recordRef: String(user._id),
    });

    return okResponse({
      reset: true,
      message: "Password updated successfully. You can now sign in with your new password.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
