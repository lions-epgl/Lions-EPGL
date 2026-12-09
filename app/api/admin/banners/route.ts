import { Banner } from "@/backend/models";
import { bannerSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(Banner, "banners", { displayOrder: 1, createdAt: -1 });
}

export async function POST(request: Request) {
  return handleCreate(request, Banner, bannerSchema, "banners", "banner");
}
