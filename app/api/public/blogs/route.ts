import { getPublishedBlogs } from "@/backend/services/publicDataService";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 9);

    const data = await getPublishedBlogs({ search, category, page, limit });
    return okResponse(data);
  } catch (error) {
    return handleApiError(error);
  }
}
