import { v2 as cloudinary } from "cloudinary";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getEnv } from "@/config/env";

const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024; // 20MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/x-png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
]);

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function resolveImageMimeType(file: File): string {
  const rawType = (file.type || "").toLowerCase();
  if (rawType === "image/x-png") return "image/png";
  if (rawType === "image/jpg") return "image/jpeg";
  if (ALLOWED_MIME_TYPES.has(rawType)) return rawType;

  const ext = path.extname(file.name || "").toLowerCase();
  return EXT_TO_MIME[ext] || "";
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

function isCloudinaryConfigured(): boolean {
  const { cloudinary: cfg } = getEnv();
  return Boolean(cfg.cloudName && cfg.apiKey && cfg.apiSecret);
}

function initCloudinary() {
  const { cloudinary: cfg } = getEnv();
  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret,
    secure: true,
  });
}

export function validateImageFile(file: File): string | null {
  const mime = resolveImageMimeType(file);
  if (!mime) {
    return "Unsupported file type. Allowed formats: JPEG, PNG, WebP, GIF, SVG.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image file exceeds maximum allowed size of 5MB.";
  }
  return null;
}

export async function uploadImageAsset(
  file: File,
  folder = "general"
): Promise<{ url: string; publicId: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const mime = resolveImageMimeType(file) || "image/png";
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const bytes = Buffer.from(await file.arrayBuffer());

  if (isCloudinaryConfigured()) {
    initCloudinary();
    const dataUri = `data:${mime};base64,${bytes.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `lions-epgl/${safeFolder}`,
      resource_type: "image",
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  // Local fallback storage in public/uploads for environments without Cloudinary keys
  const extMap: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
  };
  const ext = extMap[mime] || ".png";
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    publicId: `local:${safeFolder}/${filename}`,
  };
}

export async function deleteImageAsset(publicId?: string | null): Promise<void> {
  if (!publicId) return;

  if (publicId.startsWith("local:")) {
    const rel = publicId.replace("local:", "");
    const target = path.join(process.cwd(), "public", "uploads", rel);
    const uploadsRoot = path.join(process.cwd(), "public", "uploads");
    if (target.startsWith(uploadsRoot)) {
      await unlink(target).catch(() => undefined);
    }
    return;
  }

  if (isCloudinaryConfigured()) {
    initCloudinary();
    await cloudinary.uploader.destroy(publicId).catch((err) => {
      console.warn("Cloudinary delete warning:", err);
    });
  }
}

export async function uploadPdfAsset(
  file: File,
  folder = "catalogs"
): Promise<{ url: string; publicId: string }> {
  const mime = (file.type || "").toLowerCase();
  const ext = path.extname(file.name || "").toLowerCase();
  if (mime !== "application/pdf" && ext !== ".pdf") {
    throw new Error("Only PDF files are supported for product catalogs.");
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error("PDF catalog exceeds maximum allowed size of 20MB.");
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "catalogs";
  const bytes = Buffer.from(await file.arrayBuffer());

  if (isCloudinaryConfigured()) {
    initCloudinary();
    const dataUri = `data:application/pdf;base64,${bytes.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `lions-epgl/${safeFolder}`,
      resource_type: "raw",
      format: "pdf",
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.pdf`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    publicId: `local:${safeFolder}/${filename}`,
  };
}

export async function deletePdfAsset(publicId?: string | null): Promise<void> {
  if (!publicId) return;

  if (publicId.startsWith("local:")) {
    const rel = publicId.replace("local:", "");
    const target = path.join(process.cwd(), "public", "uploads", rel);
    const uploadsRoot = path.join(process.cwd(), "public", "uploads");
    if (target.startsWith(uploadsRoot)) {
      await unlink(target).catch(() => undefined);
    }
    return;
  }

  if (isCloudinaryConfigured()) {
    initCloudinary();
    await cloudinary.uploader
      .destroy(publicId, { resource_type: "raw" })
      .catch((err) => {
        console.warn("Cloudinary raw delete warning:", err);
      });
  }
}
