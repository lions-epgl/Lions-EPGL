import { connectDB } from "@/backend/database/connection";
import { ContactInquiry } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin("inquiries");
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    await connectDB();
    const items = await ContactInquiry.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    return okResponse(items);
  } catch (error) {
    return handleApiError(error);
  }
}
