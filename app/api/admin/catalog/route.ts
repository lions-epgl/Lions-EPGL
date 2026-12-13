import path from "node:path";
import { connectDB } from "@/backend/database/connection";
import { CatalogFile, CompanySettings } from "@/backend/models";
import { requireAdmin } from "@/backend/middleware/auth";
import { deletePdfAsset } from "@/backend/services/cloudinaryService";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { revalidatePublicSite } from "@/backend/controllers/crudHelper";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15MB (MongoDB 16MB BSON limit)

export async function GET() {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    await connectDB();
    const doc = await CompanySettings.findOne({ singletonKey: "primary" })
      .select("catalogPdfUrl catalogPdfName")
      .lean();

    return okResponse({
      catalogPdfUrl: doc?.catalogPdfUrl || "",
      catalogPdfName: doc?.catalogPdfName || "",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return errorResponse("Catalog PDF file is required.", 400);
    }

    const mime = (file.type || "").toLowerCase();
    const ext = path.extname(file.name || "").toLowerCase();
    if (mime !== "application/pdf" && ext !== ".pdf") {
      return errorResponse("Only PDF files are supported for product catalogs.", 400);
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      return errorResponse("PDF catalog exceeds maximum allowed size of 15MB.", 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const fileName = file.name || "Lions-EPGL-Product-Catalog.pdf";

    await connectDB();

    const existing = await CompanySettings.findOne({ singletonKey: "primary" }).lean();
    if (existing?.catalogPdfPublicId) {
      await deletePdfAsset(existing.catalogPdfPublicId);
    }

    await CatalogFile.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          fileName,
          contentType: "application/pdf",
          size: bytes.length,
          data: bytes,
        },
      },
      { upsert: true }
    );

    const updated = await CompanySettings.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          catalogPdfUrl: "/api/public/catalog/download",
          catalogPdfPublicId: "",
          catalogPdfName: fileName,
        },
      },
      { upsert: true, returnDocument: "after" }
    ).lean();

    await logAdminActivity({
      user: auth.user,
      action: "UPLOAD_PRODUCT_CATALOG",
      module: "products",
      metadata: { fileName: updated?.catalogPdfName, size: bytes.length },
    });

    revalidatePublicSite();
    return okResponse(
      {
        catalogPdfUrl: updated?.catalogPdfUrl || "",
        catalogPdfName: updated?.catalogPdfName || "",
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const auth = await requireAdmin("products");
    if (!auth.ok) return auth.response;

    await connectDB();
    const existing = await CompanySettings.findOne({ singletonKey: "primary" }).lean();
    if (existing?.catalogPdfPublicId) {
      await deletePdfAsset(existing.catalogPdfPublicId);
    }

    await CatalogFile.deleteOne({ singletonKey: "primary" });

    await CompanySettings.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          catalogPdfUrl: "",
          catalogPdfPublicId: "",
          catalogPdfName: "",
        },
      },
      { upsert: true }
    );

    await logAdminActivity({
      user: auth.user,
      action: "DELETE_PRODUCT_CATALOG",
      module: "products",
    });

    revalidatePublicSite();
    return okResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
