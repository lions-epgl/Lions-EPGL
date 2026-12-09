import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ALL_ADMIN_MODULES, DEFAULT_ROLE_PERMISSIONS, type AdminModule, type AdminRole } from "@/config/roles";

export interface IAdminUser extends Document {
  name: string;
  phone: string;
  email: string;
  position: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminModule[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    position: { type: String, required: true, trim: true, maxlength: 100 },
    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["super_admin", "admin", "editor"],
      default: "editor",
    },
    permissions: {
      type: [String],
      enum: ALL_ADMIN_MODULES,
      default: () => [...DEFAULT_ROLE_PERMISSIONS.editor],
    },
    isActive: { type: Boolean, default: true, index: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const AdminUser: Model<IAdminUser> =
  mongoose.models.AdminUser ||
  mongoose.model<IAdminUser>("AdminUser", AdminUserSchema);
