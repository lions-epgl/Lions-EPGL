import { getSessionUser } from "@/backend/middleware/auth";
import { errorResponse, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return errorResponse("Unauthenticated", 401);
  }
  return okResponse(user);
}
