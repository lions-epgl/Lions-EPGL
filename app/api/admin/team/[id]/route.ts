import { TeamMember } from "@/backend/models";
import { teamMemberSchema } from "@/backend/validators";
import { handleDelete, handleUpdate } from "@/backend/controllers/crudHelper";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdate(
    request,
    id,
    TeamMember,
    teamMemberSchema,
    "team",
    "team_member",
    ["profileImagePublicId"]
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDelete(id, TeamMember, "team", "team_member", [
    "profileImagePublicId",
  ]);
}
