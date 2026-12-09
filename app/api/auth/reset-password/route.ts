import crypto from "node:crypto";
import { connectDB } from "@/backend/database/connection";
import { AdminUser, PasswordResetToken } from "@/backend/models";
import { resetPasswordSchema } from "@/backend/validators";
import { hashPassword } from "@/backend/utils/password";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    await connectDB();
    const record = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return errorResponse("Reset token is invalid or has expired.", 400);
    }

    const passwordHash = await hashPassword(password);
    await AdminUser.findByIdAndUpdate(record.userId, { passwordHash });

    record.usedAt = new Date();
    await record.save();

    return okResponse({ reset: true });
  } catch (error) {
    return handleApiError(error);
  }
}
