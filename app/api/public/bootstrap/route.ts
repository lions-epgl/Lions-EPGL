import {
  getActiveAnnouncements,
  getActiveCategories,
  getPublicSettings,
} from "@/backend/services/publicDataService";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const [settings, announcements, categories] = await Promise.all([
      getPublicSettings(),
      getActiveAnnouncements(),
      getActiveCategories(),
    ]);
    return okResponse({ settings, announcements, categories });
  } catch (error) {
    return handleApiError(error);
  }
}
