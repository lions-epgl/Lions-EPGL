import crypto from "node:crypto";
import { connectDB } from "@/backend/database/connection";
import { CompanySettings } from "@/backend/models";
import { getEnv } from "@/config/env";

export function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function getEffectiveAdminKey(): Promise<string> {
  await connectDB();
  const doc = await CompanySettings.findOne({ singletonKey: "primary" })
    .select("+adminRegistrationKey")
    .lean();

  const dbKey = doc?.adminRegistrationKey?.trim();
  if (dbKey && /^\d{8}$/.test(dbKey)) {
    return dbKey;
  }

  return getEnv().adminRegistrationKey || "";
}

export async function updateEffectiveAdminKey(newKey: string): Promise<string> {
  await connectDB();
  await CompanySettings.findOneAndUpdate(
    { singletonKey: "primary" },
    { $set: { adminRegistrationKey: newKey } },
    { upsert: true }
  );
  return newKey;
}
