import { HappyClient } from "@/backend/models";
import { happyClientSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(HappyClient, "clients", { displayOrder: 1, createdAt: -1 });
}

export async function POST(request: Request) {
  return handleCreate(request, HappyClient, happyClientSchema, "clients", "happy_client");
}
