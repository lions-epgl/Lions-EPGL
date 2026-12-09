import { cache } from "react";
import { connectDB } from "@/backend/database/connection";
import {
  Announcement,
  Banner,
  Blog,
  Brand,
  CompanyProfile,
  CompanySettings,
  Faq,
  HappyClient,
  MissionVision,
  Product,
  ProductCategory,
  TeamMember,
} from "@/backend/models";
import { escapeRegex } from "@/backend/utils/slug";
import type {
  AnnouncementDTO,
  BannerDTO,
  BlogDTO,
  BrandDTO,
  CompanyProfileDTO,
  CompanySettingsDTO,
  FaqDTO,
  HappyClientDTO,
  MissionVisionDTO,
  ProductCategoryDTO,
  ProductDTO,
  TeamMemberDTO,
} from "@/types";

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

async function findOrCreateSingleton<T>(
  model: {
    findOne: (filter: Record<string, unknown>) => { lean: () => Promise<unknown> };
    create: (doc: Record<string, unknown>) => Promise<{ toObject: () => unknown }>;
  },
  defaults: Record<string, unknown>
): Promise<T> {
  await connectDB();
  let doc = await model.findOne({ singletonKey: "primary" }).lean();
  if (!doc) {
    try {
      const created = await model.create({ singletonKey: "primary", ...defaults });
      doc = created.toObject();
    } catch (err) {
      const code = (err as { code?: number })?.code;
      if (code === 11000) {
        doc = await model.findOne({ singletonKey: "primary" }).lean();
      } else {
        throw err;
      }
    }
  }
  return serialize<T>(doc);
}

export const getPublicSettings = cache(async (): Promise<CompanySettingsDTO> => {
  return findOrCreateSingleton<CompanySettingsDTO>(CompanySettings, {});
});

export async function getActiveAnnouncements(): Promise<AnnouncementDTO[]> {
  await connectDB();
  const rows = await Announcement.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return serialize<AnnouncementDTO[]>(rows);
}

export async function getActiveFaqs(): Promise<FaqDTO[]> {
  await connectDB();
  const rows = await Faq.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return serialize<FaqDTO[]>(rows);
}

export async function getActiveCategories(): Promise<ProductCategoryDTO[]> {
  await connectDB();
  const rows = await ProductCategory.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return serialize<ProductCategoryDTO[]>(rows);
}

export async function getCategoryBySlug(
  slug: string
): Promise<ProductCategoryDTO | null> {
  await connectDB();
  const cat = await ProductCategory.findOne({ slug, isActive: true }).lean();
  return cat ? serialize<ProductCategoryDTO>(cat) : null;
}

export async function getActiveBanners(): Promise<BannerDTO[]> {
  await connectDB();
  const rows = await Banner.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  return serialize<BannerDTO[]>(rows);
}

export async function getCompanyProfile(): Promise<CompanyProfileDTO> {
  return findOrCreateSingleton<CompanyProfileDTO>(CompanyProfile, {
    companyName: "Lions Elevator and Power Generation Limited",
    shortIntro: "Engineering reliable vertical mobility and power infrastructure.",
    homeDescription:
      "Lions Elevator and Power Generation Limited delivers certified elevator systems, solar energy infrastructure, electrical substations, and power generation equipment.",
    fullDescriptionHtml:
      "<p>Lions Elevator and Power Generation Limited is an engineering-driven organization specializing in vertical transportation and energy infrastructure.</p>",
  });
}

export async function getMissionVision(): Promise<MissionVisionDTO> {
  return findOrCreateSingleton<MissionVisionDTO>(MissionVision, {
    missionTitle: "Our Mission",
    missionDescriptionHtml:
      "<p>To deliver safe, energy-efficient vertical mobility and reliable power infrastructure with unmatched engineering integrity.</p>",
    visionTitle: "Our Vision",
    visionDescriptionHtml:
      "<p>To be the most trusted engineering partner for elevators, solar systems, and industrial power solutions.</p>",
  });
}

export async function getActiveTeamMembers(limit?: number): Promise<TeamMemberDTO[]> {
  await connectDB();
  const query = TeamMember.find({ isActive: true }).sort({
    displayOrder: 1,
    createdAt: 1,
  });
  if (limit) query.limit(limit);
  const rows = await query.lean();
  return serialize<TeamMemberDTO[]>(rows);
}

export async function getActiveBrands(): Promise<BrandDTO[]> {
  await connectDB();
  const rows = await Brand.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return serialize<BrandDTO[]>(rows);
}

export async function getActiveClients(options?: {
  page?: number;
  limit?: number;
}): Promise<{ items: HappyClientDTO[]; total: number; totalPages: number }> {
  await connectDB();
  const page = Math.max(1, options?.page ?? 1);
  const limit = Math.max(1, options?.limit ?? 12);
  const [items, total] = await Promise.all([
    HappyClient.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    HappyClient.countDocuments({ isActive: true }),
  ]);
  return {
    items: serialize<HappyClientDTO[]>(items),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  await connectDB();
  const activeCategories = await ProductCategory.find({ isActive: true })
    .select("_id")
    .lean();
  const activeCatIds = activeCategories.map((c) => c._id);

  const rows = await Product.find({
    isActive: true,
    isDeleted: false,
    isFeatured: true,
    category: { $in: activeCatIds },
  })
    .populate("category", "name slug")
    .sort({ displayOrder: 1, createdAt: -1 })
    .limit(limit)
    .lean();

  return serialize<ProductDTO[]>(rows);
}

export async function getPublicProducts(options: {
  categorySlug?: string;
  search?: string;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}): Promise<{
  items: ProductDTO[];
  total: number;
  totalPages: number;
  category: ProductCategoryDTO | null;
}> {
  await connectDB();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(48, Math.max(1, options.limit ?? 12));

  let categoryDoc: ProductCategoryDTO | null = null;
  const activeCategories = await ProductCategory.find({ isActive: true })
    .select("_id")
    .lean();
  const activeCatIds = activeCategories.map((c) => c._id);

  const filter: Record<string, unknown> = {
    isActive: true,
    isDeleted: false,
    category: { $in: activeCatIds },
  };

  if (options.categorySlug) {
    const cat = await ProductCategory.findOne({
      slug: options.categorySlug,
      isActive: true,
    }).lean();
    if (!cat) {
      return { items: [], total: 0, totalPages: 1, category: null };
    }
    categoryDoc = serialize<ProductCategoryDTO>(cat);
    filter.category = cat._id;
  }

  if (options.search?.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { shortDescription: regex },
      { brand: regex },
      { modelName: regex },
    ];
  }

  if (
    typeof options.minPrice === "number" ||
    typeof options.maxPrice === "number"
  ) {
    const priceCond: Record<string, number> = {};
    if (typeof options.minPrice === "number" && !Number.isNaN(options.minPrice)) {
      priceCond.$gte = options.minPrice;
    }
    if (typeof options.maxPrice === "number" && !Number.isNaN(options.maxPrice)) {
      priceCond.$lte = options.maxPrice;
    }
    if (Object.keys(priceCond).length > 0) {
      filter.regularPrice = priceCond;
    }
  }

  let sortObj: Record<string, 1 | -1> = { displayOrder: 1, createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortObj = { regularPrice: 1, createdAt: -1 };
      break;
    case "price_desc":
      sortObj = { regularPrice: -1, createdAt: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, createdAt: -1 };
      break;
    case "newest":
      sortObj = { createdAt: -1 };
      break;
    default:
      sortObj = { displayOrder: 1, createdAt: -1 };
  }

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items: serialize<ProductDTO[]>(items),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    category: categoryDoc,
  };
}

export async function getProductBySlug(
  slug: string,
  categorySlug?: string
): Promise<{ product: ProductDTO | null; related: ProductDTO[] }> {
  await connectDB();
  const product = await Product.findOne({
    slug,
    isActive: true,
    isDeleted: false,
  })
    .populate("category", "name slug isActive")
    .lean();

  if (!product) {
    return { product: null, related: [] };
  }

  const catObj = product.category as unknown as {
    _id: string;
    slug: string;
    isActive?: boolean;
  } | null;

  if (!catObj || catObj.isActive === false) {
    return { product: null, related: [] };
  }

  if (categorySlug && catObj.slug !== categorySlug) {
    return { product: null, related: [] };
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: catObj._id,
    isActive: true,
    isDeleted: false,
  })
    .populate("category", "name slug")
    .sort({ isFeatured: -1, displayOrder: 1 })
    .limit(4)
    .lean();

  return {
    product: serialize<ProductDTO>(product),
    related: serialize<ProductDTO[]>(related),
  };
}

export async function getPublishedBlogs(options: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: BlogDTO[];
  total: number;
  totalPages: number;
  categories: string[];
}> {
  await connectDB();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(24, Math.max(1, options.limit ?? 9));

  const filter: Record<string, unknown> = { status: "published" };
  if (options.category && options.category !== "all") {
    filter.category = options.category;
  }
  if (options.search?.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ title: regex }, { shortDescription: regex }, { category: regex }];
  }

  const [items, total, categories] = await Promise.all([
    Blog.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Blog.countDocuments(filter),
    Blog.distinct("category", { status: "published" }),
  ]);

  return {
    items: serialize<BlogDTO[]>(items),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    categories: (categories as string[]).sort(),
  };
}

export async function getBlogBySlug(
  slug: string
): Promise<{ blog: BlogDTO | null; related: BlogDTO[] }> {
  await connectDB();
  const blog = await Blog.findOne({ slug, status: "published" }).lean();
  if (!blog) return { blog: null, related: [] };

  const related = await Blog.find({
    _id: { $ne: blog._id },
    status: "published",
    category: blog.category,
  })
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();

  return {
    blog: serialize<BlogDTO>(blog),
    related: serialize<BlogDTO[]>(related),
  };
}
