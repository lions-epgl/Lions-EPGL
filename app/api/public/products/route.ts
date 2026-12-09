import { getPublicProducts } from "@/backend/services/publicDataService";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;
    const sort = searchParams.get("sort") || undefined;
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 12);

    const data = await getPublicProducts({
      categorySlug,
      search,
      sort,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      page,
      limit,
    });

    return okResponse(data);
  } catch (error) {
    return handleApiError(error);
  }
}
