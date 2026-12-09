import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IMissionVision extends Document {
  singletonKey: string;
  missionTitle: string;
  missionDescriptionHtml: string;
  missionImageUrl?: string;
  missionImagePublicId?: string;
  visionTitle: string;
  visionDescriptionHtml: string;
  visionImageUrl?: string;
  visionImagePublicId?: string;
  updatedAt: Date;
}

const MissionVisionSchema = new Schema<IMissionVision>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    missionTitle: { type: String, required: true, default: "Our Mission" },
    missionDescriptionHtml: { type: String, required: true, default: "" },
    missionImageUrl: { type: String, default: "" },
    missionImagePublicId: { type: String },
    visionTitle: { type: String, required: true, default: "Our Vision" },
    visionDescriptionHtml: { type: String, required: true, default: "" },
    visionImageUrl: { type: String, default: "" },
    visionImagePublicId: { type: String },
  },
  { timestamps: true }
);

export const MissionVision: Model<IMissionVision> =
  mongoose.models.MissionVision ||
  mongoose.model<IMissionVision>("MissionVision", MissionVisionSchema);
