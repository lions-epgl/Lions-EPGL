import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { connectDB } from "@/backend/database/connection";
import { CatalogFile, CompanySettings } from "@/backend/models";
import { errorResponse, handleApiError } from "@/backend/utils/apiResponse";

export async function GET() {
  try {
    await connectDB();

    const catalogDoc = await CatalogFile.findOne({ singletonKey: "primary" }).lean();
    if (catalogDoc?.data) {
      const rawName = (catalogDoc.fileName || "Lions-EPGL-Product-Catalog.pdf").trim();
      const safeFileName = rawName.toLowerCase().endsWith(".pdf")
        ? rawName.replace(/[^a-zA-Z0-9._-]/g, "_")
        : `${rawName.replace(/[^a-zA-Z0-9._-]/g, "_")}.pdf`;

      const buf = Buffer.isBuffer(catalogDoc.data)
        ? catalogDoc.data
        : Buffer.from((catalogDoc.data as { buffer?: ArrayBuffer }).buffer ?? catalogDoc.data);

      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${safeFileName}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const settings = await CompanySettings.findOne({ singletonKey: "primary" })
      .select("catalogPdfUrl catalogPdfName")
      .lean();

    const pdfUrl = settings?.catalogPdfUrl?.trim();
    if (!pdfUrl || pdfUrl === "/api/public/catalog/download") {
      return errorResponse("Product catalog is not available yet.", 404);
    }

    const rawName = (settings?.catalogPdfName || "Lions-EPGL-Product-Catalog.pdf").trim();
    const safeFileName = rawName.toLowerCase().endsWith(".pdf")
      ? rawName.replace(/[^a-zA-Z0-9._-]/g, "_")
      : `${rawName.replace(/[^a-zA-Z0-9._-]/g, "_")}.pdf`;

    let bytes: Uint8Array;

    if (pdfUrl.startsWith("/uploads/")) {
      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
      const targetPath = path.resolve(process.cwd(), "public", pdfUrl.replace(/^\/+/, ""));
      if (!targetPath.startsWith(uploadsRoot)) {
        return errorResponse("Invalid catalog path.", 400);
      }
      bytes = await readFile(targetPath);
    } else {
      const upstream = await fetch(pdfUrl);
      if (!upstream.ok) {
        return errorResponse(
          "Please re-upload the product catalog PDF from the admin panel.",
          502
        );
      }
      bytes = new Uint8Array(await upstream.arrayBuffer());
    }

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
