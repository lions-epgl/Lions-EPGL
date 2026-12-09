import { TeamMember } from "@/backend/models";
import { teamMemberSchema } from "@/backend/validators";
import { handleCreate, handleList } from "@/backend/controllers/crudHelper";

export async function GET() {
  return handleList(TeamMember, "team", { displayOrder: 1, createdAt: 1 });
}

export async function POST(request: Request) {
  return handleCreate(request, TeamMember, teamMemberSchema, "team", "team_member");
}
