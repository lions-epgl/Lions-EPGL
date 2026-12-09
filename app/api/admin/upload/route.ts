import { requireAdmin } from "@/backend/middleware/auth";
import { uploadImageAsset } from "@/backend/services/cloudinaryService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general");

    if (!(file instanceof File)) {
      return errorResponse("Image file is required.", 400);
    }

    const uploaded = await uploadImageAsset(file, folder);
    return okResponse(uploaded, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
