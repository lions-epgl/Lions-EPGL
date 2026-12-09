import { connectDB } from "@/backend/database/connection";
import { AdminUser } from "@/backend/models";
import { registerPrecheckSchema } from "@/backend/validators";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerPrecheckSchema.parse(body);

    await connectDB();
    const existing = await AdminUser.findOne({
      email: parsed.email.toLowerCase(),
    }).lean();

    if (existing) {
      return errorResponse(
        "An employee account with this email already exists.",
        409
      );
    }

    return okResponse({ readyForVerification: true });
  } catch (error) {
    return handleApiError(error);
  }
}
