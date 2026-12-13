import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICatalogFile extends Document {
  singletonKey: string;
  fileName: string;
  contentType: string;
  size: number;
  data: Buffer;
  updatedAt: Date;
}

const CatalogFileSchema = new Schema<ICatalogFile>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    fileName: { type: String, required: true, trim: true },
    contentType: { type: String, default: "application/pdf" },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const CatalogFile: Model<ICatalogFile> =
  mongoose.models.CatalogFile ||
  mongoose.model<ICatalogFile>("CatalogFile", CatalogFileSchema);
