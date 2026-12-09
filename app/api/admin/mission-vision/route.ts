import { connectDB } from "@/backend/database/connection";
import { MissionVision } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { missionVisionSchema } from "@/backend/validators";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    const auth = await requireAdmin("mission_vision");
    if (!auth.ok) return auth.response;

    await connectDB();
    let doc = await MissionVision.findOne({ singletonKey: "primary" }).lean();
    if (!doc) {
      doc = await MissionVision.create({
        singletonKey: "primary",
        missionTitle: "Our Mission",
        missionDescriptionHtml: "<p>Our mission statement.</p>",
        visionTitle: "Our Vision",
        visionDescriptionHtml: "<p>Our vision statement.</p>",
      }).then((d) => d.toObject());
    }
    return okResponse(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin("mission_vision");
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = missionVisionSchema.parse(body);

    await connectDB();
    const existing = await MissionVision.findOne({ singletonKey: "primary" }).lean();

    if (
      existing?.missionImagePublicId &&
      parsed.missionImagePublicId !== undefined &&
      existing.missionImagePublicId !== parsed.missionImagePublicId
    ) {
      await deleteImageAsset(existing.missionImagePublicId);
    }
    if (
      existing?.visionImagePublicId &&
      parsed.visionImagePublicId !== undefined &&
      existing.visionImagePublicId !== parsed.visionImagePublicId
    ) {
      await deleteImageAsset(existing.visionImagePublicId);
    }

    const updated = await MissionVision.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          ...parsed,
          missionDescriptionHtml: sanitizeRichText(parsed.missionDescriptionHtml),
          visionDescriptionHtml: sanitizeRichText(parsed.visionDescriptionHtml),
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "UPDATE_MISSION_VISION",
      module: "mission_vision",
      recordRef: String(updated._id),
    });

    revalidatePublicSite();
    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
