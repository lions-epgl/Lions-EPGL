import { connectDB } from "@/backend/database/connection";
import { Blog } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { blogSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { slugify } from "@/backend/utils/slug";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("blogs");
    if (!auth.ok) return auth.response;

    await connectDB();
    const items = await Blog.find().sort({ createdAt: -1 }).lean();
    return okResponse(items);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin("blogs");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = blogSchema.parse(body);

    await connectDB();
    let finalSlug = slugify(parsed.slug || parsed.title) || `blog-${Date.now()}`;
    const dup = await Blog.findOne({ slug: finalSlug }).lean();
    if (dup) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const doc = await Blog.create({
      ...parsed,
      slug: finalSlug,
      contentHtml: sanitizeRichText(parsed.contentHtml),
      publishedAt: parsed.status === "published" ? new Date() : undefined,
    });

    await logAdminActivity({
      user: auth.user,
      action: "CREATE_BLOG",
      module: "blogs",
      recordRef: String(doc._id),
      metadata: { title: doc.title, status: doc.status },
    });

    revalidatePublicSite();
    return okResponse(doc, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
