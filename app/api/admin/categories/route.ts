import { connectDB } from "@/backend/database/connection";
import { Product, ProductCategory } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { categorySchema } from "@/backend/validators";
import { slugify } from "@/backend/utils/slug";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("categories");
    if (!auth.ok) return auth.response;

    await connectDB();
    const [categories, counts] = await Promise.all([
      ProductCategory.find().sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map<string, number>(
      counts.map((c: { _id: unknown; count: number }) => [String(c._id), c.count])
    );

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) ?? 0,
    }));

    return okResponse(enriched);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin("categories");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = categorySchema.parse(body);
    const computedSlug = slugify(parsed.slug || parsed.name);

    if (!computedSlug) {
      return errorResponse("Invalid category name or slug.", 400);
    }

    await connectDB();
    const doc = await ProductCategory.create({
      ...parsed,
      slug: computedSlug,
    });

    await logAdminActivity({
      user: auth.user,
      action: "CREATE_CATEGORY",
      module: "categories",
      recordRef: String(doc._id),
      metadata: { name: doc.name, slug: doc.slug },
    });

    revalidatePublicSite();
    return okResponse({ ...doc.toObject(), productCount: 0 }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
