import { revalidatePath } from "next/cache";
import { connectDB } from "@/backend/database/connection";
import { requireAdmin } from "@/backend/middleware/auth";
import { logAdminActivity } from "@/backend/services/activityLogService";
import { deleteImageAsset } from "@/backend/services/cloudinaryService";
import { handleApiError, okResponse, errorResponse } from "@/backend/utils/apiResponse";
import type { AdminModule } from "@/config/roles";
import type { Model, UpdateQuery } from "mongoose";
import type { ZodSchema } from "zod";

export function revalidatePublicSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Ignore when called outside Next.js request context (e.g., Vitest)
  }
}

export async function handleList<T>(
  model: Model<T>,
  module: AdminModule,
  sort: Record<string, 1 | -1> = { displayOrder: 1, createdAt: -1 }
) {
  try {
    const auth = await requireAdmin(module);
    if (!auth.ok) return auth.response;

    await connectDB();
    const items = await model.find().sort(sort).lean();
    return okResponse(items);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function handleCreate<T>(
  request: Request,
  model: Model<T>,
  schema: ZodSchema,
  module: AdminModule,
  entityLabel: string
) {
  try {
    const auth = await requireAdmin(module);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = schema.parse(body);

    await connectDB();
    // Zod parsed data is typed as unknown by ZodSchema; cast for Mongoose create
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = await model.create(parsed as any);

    await logAdminActivity({
      user: auth.user,
      action: `CREATE_${entityLabel.toUpperCase()}`,
      module,
      recordRef: String(doc._id),
    });

    revalidatePublicSite();
    return okResponse(doc, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function handleUpdate<T>(
  request: Request,
  id: string,
  model: Model<T>,
  schema: ZodSchema,
  module: AdminModule,
  entityLabel: string,
  imagePublicIdFields: string[] = []
) {
  try {
    const auth = await requireAdmin(module);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = schema.parse(body);

    await connectDB();
    const existing = await model.findById(id).lean();
    if (!existing) {
      return errorResponse(`${entityLabel} not found.`, 404);
    }

    for (const field of imagePublicIdFields) {
      const oldId = (existing as Record<string, unknown>)[field] as string | undefined;
      const newId = (parsed as Record<string, unknown>)[field] as string | undefined;
      if (oldId && newId !== undefined && oldId !== newId) {
        await deleteImageAsset(oldId);
      }
    }

    const updated = await (model as Model<T>).findByIdAndUpdate(id, parsed as UpdateQuery<T>, {
      returnDocument: "after",
      runValidators: true,
    });

    await logAdminActivity({
      user: auth.user,
      action: `UPDATE_${entityLabel.toUpperCase()}`,
      module,
      recordRef: id,
    });

    revalidatePublicSite();
    return okResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function handleDelete<T>(
  id: string,
  model: Model<T>,
  module: AdminModule,
  entityLabel: string,
  imagePublicIdFields: string[] = []
) {
  try {
    const auth = await requireAdmin(module);
    if (!auth.ok) return auth.response;

    await connectDB();
    const existing = await model.findByIdAndDelete(id).lean();
    if (!existing) {
      return errorResponse(`${entityLabel} not found.`, 404);
    }

    for (const field of imagePublicIdFields) {
      const pubId = (existing as Record<string, unknown>)[field] as string | undefined;
      if (pubId) {
        await deleteImageAsset(pubId);
      }
    }

    await logAdminActivity({
      user: auth.user,
      action: `DELETE_${entityLabel.toUpperCase()}`,
      module,
      recordRef: id,
    });

    revalidatePublicSite();
    return okResponse({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
