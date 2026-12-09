import { connectDB } from "@/backend/database/connection";
import { requireAdmin } from "@/backend/middleware/auth";
import { handleApiError, okResponse, errorResponse } from "@/backend/utils/apiResponse";
import { seedDatabaseIfEmpty } from "@/backend/services/seedService";

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(undefined, ["super_admin"]);
    if (!auth.ok) return auth.response;

    await connectDB();
    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "true";

    await seedDatabaseIfEmpty(force);
    return okResponse({ message: force ? "Database re-seeded successfully." : "Database seeded (or already has data)." });
  } catch (error) {
    return handleApiError(error);
  }
}

/** Public seed trigger (dev-only) for initial setup when no admin user exists yet */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return errorResponse("Not available in production.", 403);
  }
  try {
    await connectDB();
    await seedDatabaseIfEmpty(false);
    return okResponse({ message: "Database seeded (or already had data). Super Admin: superadmin@lionsepgl.com / Admin@12345" });
  } catch (error) {
    return handleApiError(error);
  }
}
