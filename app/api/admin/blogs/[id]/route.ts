import { connectDB } from "@/backend/database/connection";
import { Blog } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { blogSchema } from "@/backend/validators";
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
    const auth = await requireAdmin("blogs");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = blogSchema.parse(body);

    await connectDB();
    const existing = await Blog.findById(id).lean();
    if (!existing) {
      return errorResponse("Blog not found.", 404);
    }

    if (
      existing.featuredImagePublicId &&
      parsed.featuredImagePublicId !== undefined &&
      existing.featuredImagePublicId !== parsed.featuredImagePublicId
    ) {
      await deleteImageAsset(existing.featuredImagePublicId);
    }

    const publishedAt =
      parsed.status === "published"
        ? existing.publishedAt ?? new Date()
        : existing.publishedAt;

    const updated = await Blog.findByIdAndUpdate(
      id,
      {
        ...parsed,
        slug: slugify(parsed.slug || parsed.title),
        contentHtml: sanitizeRichText(parsed.contentHtml),
        publishedAt,
      },
      { returnDocument: "after", runValidators: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_BLOG",
      module: "blogs",
      recordRef: id,
      metadata: { title: updated?.title, status: updated?.status },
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
    const auth = await requireAdmin("blogs");
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    await connectDB();
    const existing = await Blog.findByIdAndDelete(id).lean();
    if (!existing) {
      return errorResponse("Blog not found.", 404);
    }

    if (existing.featuredImagePublicId) {
      await deleteImageAsset(existing.featuredImagePublicId);
    }

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_BLOG",
      module: "blogs",
      recordRef: id,
    });

    revalidatePublicSite();
    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
