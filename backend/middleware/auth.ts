import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import {
  AUTH_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  verifyAuthToken,
} from "@/backend/utils/jwt";
import { errorResponse } from "@/backend/utils/apiResponse";
import { hasModuleAccess, type AdminModule, type AdminRole } from "@/config/roles";
import type { SessionUser } from "@/types";

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyAuthToken(token);
    if (!payload) return null;

    await connectDB();
    const user = await AdminUser.findById(payload.sub).lean();
    if (!user || !user.isActive) return null;

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      position: user.position,
      avatarUrl: user.avatarUrl || "",
      avatarPublicId: user.avatarPublicId || "",
      role: user.role as AdminRole,
      permissions: user.permissions as AdminModule[],
      isActive: user.isActive,
    };
  } catch {
    return null;
  }
}

export type AuthCheckSuccess = {
  ok: true;
  user: SessionUser;
};

export type AuthCheckFailure = {
  ok: false;
  response: NextResponse;
};

export async function requireAdmin(
  requiredModule?: AdminModule,
  allowedRoles?: AdminRole[]
): Promise<AuthCheckSuccess | AuthCheckFailure> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: errorResponse("Authentication required. Please log in.", 401),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      ok: false,
      response: errorResponse("You do not have permission for this action.", 403),
    };
  }

  if (
    requiredModule &&
    !hasModuleAccess(user.role, user.permissions, requiredModule)
  ) {
    return {
      ok: false,
      response: errorResponse(
        `Access denied for module: ${requiredModule}.`,
        403
      ),
    };
  }

  return { ok: true, user };
}

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
