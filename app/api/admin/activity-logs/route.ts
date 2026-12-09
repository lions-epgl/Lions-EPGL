import { connectDB } from "@/backend/database/connection";
import { ActivityLog } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin("activity_logs", ["super_admin", "admin"]);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 25)));
    const moduleFilter = searchParams.get("module");

    const filter: Record<string, unknown> = {};
    if (moduleFilter && moduleFilter !== "all") {
      filter.module = moduleFilter;
    }

    await connectDB();
    const [items, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(filter),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
