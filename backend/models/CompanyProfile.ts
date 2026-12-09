import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICompanyProfile extends Document {
  singletonKey: string;
  companyName: string;
  shortIntro: string;
  homeDescription: string;
  fullDescriptionHtml: string;
  backgroundHtml: string;
  historyHtml: string;
  overviewHtml: string;
  areasOfExpertise: string[];
  homeImageUrl: string;
  homeImagePublicId?: string;
  aboutBannerUrl?: string;
  aboutBannerPublicId?: string;
  historyImageUrl?: string;
  historyImagePublicId?: string;
  overviewImageUrl?: string;
  overviewImagePublicId?: string;
  updatedAt: Date;
}

const CompanyProfileSchema = new Schema<ICompanyProfile>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    companyName: {
      type: String,
      required: true,
      default: "Lions Elevator and Power Generation Limited",
    },
    shortIntro: { type: String, required: true, default: "" },
    homeDescription: { type: String, required: true, default: "" },
    fullDescriptionHtml: { type: String, required: true, default: "" },
    backgroundHtml: { type: String, default: "" },
    historyHtml: { type: String, default: "" },
    overviewHtml: { type: String, default: "" },
    areasOfExpertise: { type: [String], default: [] },
    homeImageUrl: { type: String, required: true, default: "/images/company-about.svg" },
    homeImagePublicId: { type: String },
    aboutBannerUrl: { type: String, default: "" },
    aboutBannerPublicId: { type: String },
    historyImageUrl: { type: String, default: "" },
    historyImagePublicId: { type: String },
    overviewImageUrl: { type: String, default: "" },
    overviewImagePublicId: { type: String },
  },
  { timestamps: true }
);

export const CompanyProfile: Model<ICompanyProfile> =
  mongoose.models.CompanyProfile ||
  mongoose.model<ICompanyProfile>("CompanyProfile", CompanyProfileSchema);
