import { connectDB } from "@/backend/database/connection";
import {
  ActivityLog,
  Banner,
  Blog,
  Brand,
  ContactInquiry,
  HappyClient,
  Product,
  ProductCategory,
  TeamMember,
} from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("dashboard");
    if (!auth.ok) return auth.response;

    await connectDB();
    const [
      totalProducts,
      activeProducts,
      totalCategories,
      totalBanners,
      totalTeamMembers,
      totalClients,
      totalBrands,
      totalBlogs,
      publishedBlogs,
      totalInquiries,
      unreadInquiries,
      recentActivities,
    ] = await Promise.all([
      Product.countDocuments({ isDeleted: false }),
      Product.countDocuments({ isDeleted: false, isActive: true }),
      ProductCategory.countDocuments(),
      Banner.countDocuments(),
      TeamMember.countDocuments(),
      HappyClient.countDocuments(),
      Brand.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: "published" }),
      ContactInquiry.countDocuments(),
      ContactInquiry.countDocuments({ status: "unread" }),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    return okResponse({
      totalProducts,
      activeProducts,
      totalCategories,
      totalBanners,
      totalTeamMembers,
      totalClients,
      totalBrands,
      totalBlogs,
      publishedBlogs,
      totalInquiries,
      unreadInquiries,
      recentActivities,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
