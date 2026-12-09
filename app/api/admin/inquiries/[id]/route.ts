import { connectDB } from "@/backend/database/connection";
import { ContactInquiry } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { contactInquiryStatusSchema } from "@/backend/validators";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("inquiries");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const { status } = contactInquiryStatusSchema.parse(body);

    await connectDB();
    const updated = await ContactInquiry.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after", runValidators: true }
    );
    if (!updated) {
      return errorResponse("Inquiry not found.", 404);
    }

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_INQUIRY_STATUS",
      module: "inquiries",
      recordRef: id,
      metadata: { status },
    });

    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("inquiries");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    await connectDB();
    const deleted = await ContactInquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return errorResponse("Inquiry not found.", 404);
    }

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_INQUIRY",
      module: "inquiries",
      recordRef: id,
    });

    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
