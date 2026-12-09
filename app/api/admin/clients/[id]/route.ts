import { HappyClient } from "@/backend/models";
import { happyClientSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(
    request,
    id,
    HappyClient,
    happyClientSchema,
    "clients",
    "happy_client",
    ["imagePublicId"]
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, HappyClient, "clients", "happy_client", [
    "imagePublicId",
  ]);
}
