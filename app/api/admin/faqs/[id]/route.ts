import { Faq } from "@/backend/models";
import { faqSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(request, id, Faq, faqSchema, "faqs", "faq");
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, Faq, "faqs", "faq");
}
