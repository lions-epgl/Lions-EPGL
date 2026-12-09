import { Faq } from "@/backend/models";
import { faqSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(Faq, "faqs", { displayOrder: 1, createdAt: 1 });
}

export async function POST(request: Request) {
  return handleCreate(request, Faq, faqSchema, "faqs", "faq");
}
