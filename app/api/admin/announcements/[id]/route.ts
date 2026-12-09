import { Announcement } from "@/backend/models";
import { announcementSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(
    request,
    id,
    Announcement,
    announcementSchema,
    "announcements",
    "announcement"
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, Announcement, "announcements", "announcement");
}
