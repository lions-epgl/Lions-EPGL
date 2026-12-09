import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IBlog extends Document {
  title: string;
  slug: string;
  featuredImageUrl: string;
  featuredImagePublicId?: string;
  shortDescription: string;
  contentHtml: string;
  category: string;
  author: string;
  seoTitle?: string;
  seoDescription?: string;
  status: "draft" | "published";
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    featuredImageUrl: { type: String, required: true, trim: true },
    featuredImagePublicId: { type: String, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 450 },
    contentHtml: { type: String, required: true },
    category: { type: String, required: true, trim: true, maxlength: 80, index: true },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    seoTitle: { type: String, trim: true, maxlength: 180 },
    seoDescription: { type: String, trim: true, maxlength: 360 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

export const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);
