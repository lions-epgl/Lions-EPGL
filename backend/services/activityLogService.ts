import { ActivityLog } from "@/backend/models";
import type { SessionUser } from "@/types";

export async function logAdminActivity(params: {
  user: Pick<SessionUser, "id" | "name" | "email">;
  action: string;
  module: string;
  recordRef?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await ActivityLog.create({
      adminId: params.user.id,
      adminName: params.user.name,
      adminEmail: params.user.email,
      action: params.action,
      module: params.module,
      recordRef: params.recordRef,
      metadata: params.metadata ?? {},
    });
  } catch (error) {
    console.error("Failed to record activity log:", error);
  }
}
