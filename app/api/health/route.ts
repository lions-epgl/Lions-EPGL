import { connectDB } from "@/backend/database/connection";
import { okResponse, errorResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    await connectDB();
    return okResponse({ status: "healthy", timestamp: new Date().toISOString() });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : "Database unavailable",
      503
    );
  }
}
