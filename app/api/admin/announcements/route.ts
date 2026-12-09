import { Announcement } from "@/backend/models";
import { announcementSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(Announcement, "announcements", { displayOrder: 1, createdAt: 1 });
}

export async function POST(request: Request) {
  return handleCreate(request, Announcement, announcementSchema, "announcements", "announcement");
}
