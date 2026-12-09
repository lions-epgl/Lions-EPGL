import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IBrand extends Document {
  name: string;
  logoUrl: string;
  logoPublicId?: string;
  websiteUrl?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BrandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    logoUrl: { type: String, required: true, trim: true },
    logoPublicId: { type: String, trim: true },
    websiteUrl: { type: String, trim: true, maxlength: 300 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Brand: Model<IBrand> =
  mongoose.models.Brand || mongoose.model<IBrand>("Brand", BrandSchema);
