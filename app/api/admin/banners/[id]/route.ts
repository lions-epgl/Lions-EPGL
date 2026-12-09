import { Banner } from "@/backend/models";
import { bannerSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(
    request,
    id,
    Banner,
    bannerSchema,
    "banners",
    "banner",
    ["imagePublicId"]
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, Banner, "banners", "banner", ["imagePublicId"]);
}
