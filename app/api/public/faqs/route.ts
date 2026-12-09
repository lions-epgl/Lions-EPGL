import { getActiveFaqs } from "@/backend/services/publicDataService";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const faqs = await getActiveFaqs();
    return okResponse(faqs);
  } catch (error) {
    return handleApiError(error);
  }
}
