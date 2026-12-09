import { connectDB } from "@/backend/database/connection";
import { Product, ProductCategory } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { categorySchema } from "@/backend/validators";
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
    const auth = await requireAdmin("categories");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = categorySchema.parse(body);
    const computedSlug = slugify(parsed.slug || parsed.name);

    await connectDB();
    const existing = await ProductCategory.findById(id).lean();
    if (!existing) {
      return errorResponse("Category not found.", 404);
    }

    if (
      existing.imagePublicId &&
      parsed.imagePublicId !== undefined &&
      existing.imagePublicId !== parsed.imagePublicId
    ) {
      await deleteImageAsset(existing.imagePublicId);
    }

    const updated = await ProductCategory.findByIdAndUpdate(
      id,
      { ...parsed, slug: computedSlug },
      { returnDocument: "after", runValidators: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_CATEGORY",
      module: "categories",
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
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin("categories");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const reassignTo = searchParams.get("reassignTo");
    const forceDeleteProducts = searchParams.get("deleteProducts") === "true";

    await connectDB();
    const category = await ProductCategory.findById(id).lean();
    if (!category) {
      return errorResponse("Category not found.", 404);
    }

    const associatedCount = await Product.countDocuments({
      category: id,
      isDeleted: false,
    });

    if (associatedCount > 0) {
      if (reassignTo) {
        if (reassignTo === id) {
          return errorResponse("Cannot reassign products to the same category.", 400);
        }
        const targetCategory = await ProductCategory.findById(reassignTo).lean();
        if (!targetCategory) {
          return errorResponse("Reassignment target category does not exist.", 404);
        }
        await Product.updateMany(
          { category: id, isDeleted: false },
          { $set: { category: targetCategory._id } }
        );
      } else if (forceDeleteProducts) {
        await Product.updateMany(
          { category: id, isDeleted: false },
          { $set: { isDeleted: true, isActive: false } }
        );
      } else {
        return errorResponse(
          `This category contains ${associatedCount} product(s). Reassign them to another category or confirm removal before deleting.`,
          409,
          { productCount: associatedCount }
        );
      }
    }

    await ProductCategory.findByIdAndDelete(id);
    if (category.imagePublicId) {
      await deleteImageAsset(category.imagePublicId);
    }

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_CATEGORY",
      module: "categories",
      recordRef: id,
      metadata: {
        name: category.name,
        reassignedTo: reassignTo || null,
        deletedProducts: forceDeleteProducts ? associatedCount : 0,
      },
    });

    revalidatePublicSite();
    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
