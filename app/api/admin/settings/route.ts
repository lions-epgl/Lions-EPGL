import { connectDB } from "@/backend/database/connection";
import { CompanySettings } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { companySettingsSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("settings");
    if (!auth.ok) return auth.response;

    await connectDB();
    let doc = await CompanySettings.findOne({ singletonKey: "primary" }).lean();
    if (!doc) {
      doc = await CompanySettings.create({ singletonKey: "primary" }).then((d) =>
        d.toObject()
      );
    }
    return okResponse(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin("settings");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = companySettingsSchema.parse(body);

    await connectDB();
    const existing = await CompanySettings.findOne({ singletonKey: "primary" }).lean();

    if (
      existing?.logoPublicId &&
      parsed.logoPublicId !== undefined &&
      existing.logoPublicId !== parsed.logoPublicId
    ) {
      await deleteImageAsset(existing.logoPublicId);
    }
    if (
      existing?.faviconPublicId &&
      parsed.faviconPublicId !== undefined &&
      existing.faviconPublicId !== parsed.faviconPublicId
    ) {
      await deleteImageAsset(existing.faviconPublicId);
    }

    const updated = await CompanySettings.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          ...parsed,
          privacyPolicyHtml: sanitizeRichText(parsed.privacyPolicyHtml || ""),
          termsConditionsHtml: sanitizeRichText(parsed.termsConditionsHtml || ""),
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_WEBSITE_SETTINGS",
      module: "settings",
      recordRef: String(updated._id),
    });

    revalidatePublicSite();
    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
