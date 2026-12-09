import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITeamMember extends Document {
  fullName: string;
  phone?: string;
  email?: string;
  designation: string;
  bloodGroup?: string;
  address?: string;
  profileImageUrl: string;
  profileImagePublicId?: string;
  shortDescription?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    phone: { type: String, trim: true, maxlength: 40 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    designation: { type: String, required: true, trim: true, maxlength: 140 },
    bloodGroup: { type: String, trim: true, maxlength: 10 },
    address: { type: String, trim: true, maxlength: 300 },
    profileImageUrl: { type: String, required: true, trim: true },
    profileImagePublicId: { type: String, trim: true },
    shortDescription: { type: String, trim: true, maxlength: 500 },
    linkedinUrl: { type: String, trim: true, maxlength: 300 },
    facebookUrl: { type: String, trim: true, maxlength: 300 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
