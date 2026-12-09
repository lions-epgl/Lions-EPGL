import { NextResponse } from "next/server";
import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { loginSchema } from "@/backend/validators";
import { verifyPassword } from "@/backend/utils/password";
import { signAuthToken } from "@/backend/utils/jwt";
import { setAuthCookie } from "@/backend/middleware/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/backend/middleware/rateLimit";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError } from "@/backend/utils/apiResponse";
import type { AdminModule, AdminRole } from "@/config/roles";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`login:${ip}`, {
      maxAttempts: 10,
      windowMs: 15 * 60 * 1000,
      blockDurationMs: 15 * 60 * 1000,
    });

    if (!rate.allowed) {
      return errorResponse(
        `Too many login attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    await connectDB();
    const user = await AdminUser.findOne({ email: email.toLowerCase() }).select(
      "+passwordHash"
    );

    if (!user) {
      return errorResponse("Invalid email or password.", 401);
    }

    if (!user.isActive) {
      return errorResponse(
        "Your account has been deactivated. Contact a Super Admin.",
        403
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return errorResponse("Invalid email or password.", 401);
    }

    resetRateLimit(`login:${ip}`);

    user.lastLoginAt = new Date();
    await user.save();

    const token = await signAuthToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role as AdminRole,
      permissions: user.permissions as AdminModule[],
    });

    await logAdminActivity({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
      action: "LOGIN",
      module: "auth",
      recordRef: String(user._id),
    });

    const response = NextResponse.json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        position: user.position,
        role: user.role,
        permissions: user.permissions,
      },
    });
    setAuthCookie(response, token);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
