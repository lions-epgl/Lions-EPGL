import { SignJWT, jwtVerify } from "jose";
import type { AdminModule, AdminRole } from "@/config/roles";

export const AUTH_COOKIE_NAME = "lions_admin_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  permissions: AdminModule[];
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "lions-epgl-fallback-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: AuthTokenPayload): Promise<string> {
  return new SignJWT({
    email: String(payload.email),
    name: String(payload.name),
    role: String(payload.role),
    permissions: Array.from(payload.permissions ?? []).map(String),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.email || !payload.role) {
      return null;
    }
    return {
      sub: payload.sub,
      email: String(payload.email),
      name: String(payload.name || ""),
      role: payload.role as AdminRole,
      permissions: Array.isArray(payload.permissions)
        ? (payload.permissions as AdminModule[])
        : [],
    };
  } catch {
    return null;
  }
}
