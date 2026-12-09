import { Brand } from "@/backend/models";
import { brandSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(request, id, Brand, brandSchema, "brands", "brand", [
    "logoPublicId",
  ]);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, Brand, "brands", "brand", ["logoPublicId"]);
}
