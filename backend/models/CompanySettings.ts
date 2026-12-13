import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICompanySettings extends Document {
  singletonKey: string;
  companyName: string;
  tagline: string;
  logoUrl: string;
  logoPublicId?: string;
  faviconUrl?: string;
  faviconPublicId?: string;
  catalogPdfUrl?: string;
  catalogPdfPublicId?: string;
  catalogPdfName?: string;
  address: string;
  phoneNumbers: string[];
  emails: string[];
  officeHours: string;
  googleMapsUrl?: string;
  googleMapsEmbedUrl?: string;
  mapLat?: number | null;
  mapLng?: number | null;
  facebookUrl?: string;
  linkedinUrl?: string;
  whatsappNumber?: string;
  youtubeUrl?: string;
  twitterUrl?: string;
  footerDescription: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  privacyPolicyHtml: string;
  termsConditionsHtml: string;
  adminRegistrationKey?: string;
  updatedAt: Date;
}

const CompanySettingsSchema = new Schema<ICompanySettings>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    companyName: {
      type: String,
      required: true,
      default: "Lions Elevator and Power Generation Limited",
    },
    tagline: {
      type: String,
      default: "Engineering Vertical Mobility & Clean Power Solutions",
    },
    logoUrl: { type: String, default: "/images/logo.svg" },
    logoPublicId: { type: String },
    faviconUrl: { type: String, default: "/favicon.ico" },
    faviconPublicId: { type: String },
    catalogPdfUrl: { type: String, default: "" },
    catalogPdfPublicId: { type: String, default: "" },
    catalogPdfName: { type: String, default: "" },
    address: {
      type: String,
      default: "Dhaka, Bangladesh",
    },
    phoneNumbers: { type: [String], default: [] },
    emails: { type: [String], default: [] },
    officeHours: {
      type: String,
      default: "Saturday – Thursday: 9:00 AM – 6:00 PM",
    },
    googleMapsUrl: { type: String, default: "" },
    googleMapsEmbedUrl: { type: String, default: "" },
    mapLat: { type: Number, default: null },
    mapLng: { type: Number, default: null },
    facebookUrl: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    whatsappNumber: { type: String, default: "" },
    youtubeUrl: { type: String, default: "" },
    twitterUrl: { type: String, default: "" },
    footerDescription: {
      type: String,
      default:
        "Lions Elevator and Power Generation Limited delivers reliable elevators, solar energy systems, substations, and industrial power engineering across commercial and residential developments.",
    },
    defaultSeoTitle: {
      type: String,
      default:
        "Lions Elevator and Power Generation Limited | Lifts, Solar & Power Solutions",
    },
    defaultSeoDescription: {
      type: String,
      default:
        "Leading provider of elevator and lift solutions, solar energy systems, electrical substations, generators, and industrial engineering services.",
    },
    privacyPolicyHtml: { type: String, default: "<p>Privacy Policy details managed by administrator.</p>" },
    termsConditionsHtml: { type: String, default: "<p>Terms and Conditions managed by administrator.</p>" },
    adminRegistrationKey: { type: String, select: false },
  },
  { timestamps: true }
);

export const CompanySettings: Model<ICompanySettings> =
  mongoose.models.CompanySettings ||
  mongoose.model<ICompanySettings>("CompanySettings", CompanySettingsSchema);
