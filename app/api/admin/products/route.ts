import { connectDB } from "@/backend/database/connection";
import { Product, ProductCategory } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { productSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { escapeRegex, slugify } from "@/backend/utils/slug";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "order";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 15)));

    const filter: Record<string, unknown> = { isDeleted: false };
    if (categoryId && categoryId !== "all") {
      filter.category = categoryId;
    }
    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }, { brand: regex }, { modelName: regex }];
    }

    let sortObj: Record<string, 1 | -1> = { displayOrder: 1, createdAt: -1 };
    if (sort === "newest") sortObj = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { regularPrice: 1 };
    if (sort === "price_desc") sortObj = { regularPrice: -1 };
    if (sort === "name") sortObj = { name: 1 };

    await connectDB();
    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = productSchema.parse(body);

    await connectDB();
    const category = await ProductCategory.findById(parsed.category).lean();
    if (!category) {
      return errorResponse("Selected category does not exist.", 404);
    }

    const baseSlug = slugify(parsed.slug || parsed.name);
    let finalSlug = baseSlug || `product-${Date.now()}`;
    const exists = await Product.findOne({ slug: finalSlug }).lean();
    if (exists) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const doc = await Product.create({
      ...parsed,
      slug: finalSlug,
      fullDescriptionHtml: sanitizeRichText(parsed.fullDescriptionHtml || ""),
    });

    await logAdminActivity({
      user: auth.user,
      action: "CREATE_PRODUCT",
      module: "products",
      recordRef: String(doc._id),
      metadata: { name: doc.name },
    });

    revalidatePublicSite();
    const populated = await Product.findById(doc._id)
      .populate("category", "name slug")
      .lean();
    return okResponse(populated, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
