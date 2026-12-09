import { connectDB } from "@/backend/database/connection";
import { CompanyProfile } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { companyProfileSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("company");
    if (!auth.ok) return auth.response;

    await connectDB();
    let doc = await CompanyProfile.findOne({ singletonKey: "primary" }).lean();
    if (!doc) {
      doc = await CompanyProfile.create({
        singletonKey: "primary",
        companyName: "Lions Elevator and Power Generation Limited",
        shortIntro: "Engineering vertical mobility and clean power solutions.",
        homeDescription: "Company overview managed by administrator.",
        fullDescriptionHtml: "<p>Company overview managed by administrator.</p>",
      }).then((d) => d.toObject());
    }
    return okResponse(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin("company");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = companyProfileSchema.parse(body);

    await connectDB();
    const existing = await CompanyProfile.findOne({ singletonKey: "primary" }).lean();

    if (
      existing?.homeImagePublicId &&
      parsed.homeImagePublicId !== undefined &&
      existing.homeImagePublicId !== parsed.homeImagePublicId
    ) {
      await deleteImageAsset(existing.homeImagePublicId);
    }
    if (
      existing?.aboutBannerPublicId &&
      parsed.aboutBannerPublicId !== undefined &&
      existing.aboutBannerPublicId !== parsed.aboutBannerPublicId
    ) {
      await deleteImageAsset(existing.aboutBannerPublicId);
    }
    if (
      existing?.historyImagePublicId &&
      parsed.historyImagePublicId !== undefined &&
      existing.historyImagePublicId !== parsed.historyImagePublicId
    ) {
      await deleteImageAsset(existing.historyImagePublicId);
    }
    if (
      existing?.overviewImagePublicId &&
      parsed.overviewImagePublicId !== undefined &&
      existing.overviewImagePublicId !== parsed.overviewImagePublicId
    ) {
      await deleteImageAsset(existing.overviewImagePublicId);
    }

    const updated = await CompanyProfile.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          ...parsed,
          fullDescriptionHtml: sanitizeRichText(parsed.fullDescriptionHtml),
          backgroundHtml: sanitizeRichText(parsed.backgroundHtml || ""),
          historyHtml: sanitizeRichText(parsed.historyHtml || ""),
          overviewHtml: sanitizeRichText(parsed.overviewHtml || ""),
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_COMPANY_PROFILE",
      module: "company",
      recordRef: String(updated._id),
    });

    revalidatePublicSite();
    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
