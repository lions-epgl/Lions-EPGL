import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IHappyClient extends Document {
  clientName: string;
  imageUrl: string;
  imagePublicId?: string;
  purchasedProductOrService: string;
  rating: number;
  testimonial: string;
  projectName?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HappyClientSchema = new Schema<IHappyClient>(
  {
    clientName: { type: String, required: true, trim: true, maxlength: 160 },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, trim: true },
    purchasedProductOrService: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    testimonial: { type: String, required: true, trim: true, maxlength: 800 },
    projectName: { type: String, trim: true, maxlength: 200 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const HappyClient: Model<IHappyClient> =
  mongoose.models.HappyClient ||
  mongoose.model<IHappyClient>("HappyClient", HappyClientSchema);
