import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IBanner extends Document {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  imagePublicId?: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subtitle: { type: String, trim: true, maxlength: 220 },
    description: { type: String, trim: true, maxlength: 600 },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, trim: true },
    primaryCtaText: { type: String, trim: true, maxlength: 60 },
    primaryCtaLink: { type: String, trim: true, maxlength: 250 },
    secondaryCtaText: { type: String, trim: true, maxlength: 60 },
    secondaryCtaLink: { type: String, trim: true, maxlength: 250 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);
