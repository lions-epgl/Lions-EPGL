import { connectDB } from "@/backend/database/connection";
import { Product, ProductCategory } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { productSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { slugify } from "@/backend/utils/slug";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = productSchema.parse(body);

    await connectDB();
    const existing = await Product.findById(id).lean();
    if (!existing || existing.isDeleted) {
      return errorResponse("Product not found.", 404);
    }

    const category = await ProductCategory.findById(parsed.category).lean();
    if (!category) {
      return errorResponse("Selected category does not exist.", 404);
    }

    if (
      existing.mainImagePublicId &&
      parsed.mainImagePublicId !== undefined &&
      existing.mainImagePublicId !== parsed.mainImagePublicId
    ) {
      await deleteImageAsset(existing.mainImagePublicId);
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      {
        ...parsed,
        slug: slugify(parsed.slug || parsed.name),
        fullDescriptionHtml: sanitizeRichText(parsed.fullDescriptionHtml || ""),
      },
      { returnDocument: "after", runValidators: true }
    )
      .populate("category", "name slug")
      .lean();

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_PRODUCT",
      module: "products",
      recordRef: id,
      metadata: { name: updated?.name },
    });

    revalidatePublicSite();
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
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    await connectDB();
    const existing = await Product.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, isActive: false } },
      { returnDocument: "after" }
    ).lean();

    if (!existing) {
      return errorResponse("Product not found.", 404);
    }

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_PRODUCT",
      module: "products",
      recordRef: id,
      metadata: { name: existing.name },
    });

    revalidatePublicSite();
    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
