import { Brand } from "@/backend/models";
import { brandSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(Brand, "brands", { displayOrder: 1, name: 1 });
}

export async function POST(request: Request) {
  return handleCreate(request, Brand, brandSchema, "brands", "brand");
}
