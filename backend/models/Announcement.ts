import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAnnouncement extends Document {
  type: "announcement" | "phone" | "email";
  text: string;
  value?: string;
  link?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    type: {
      type: String,
      enum: ["announcement", "phone", "email"],
      required: true,
      default: "announcement",
    },
    text: { type: String, required: true, trim: true, maxlength: 300 },
    value: { type: String, trim: true, maxlength: 150 },
    link: { type: String, trim: true, maxlength: 300 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Announcement: Model<IAnnouncement> =
  mongoose.models.Announcement ||
  mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);
