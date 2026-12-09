import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IContactInquiry extends Document {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  productOrService?: string;
  status: "unread" | "read" | "pending" | "resolved";
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactInquirySchema = new Schema<IContactInquiry>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    productOrService: { type: String, trim: true, maxlength: 200 },
    status: {
      type: String,
      enum: ["unread", "read", "pending", "resolved"],
      default: "unread",
      index: true,
    },
    ipAddress: { type: String, trim: true },
  },
  { timestamps: true }
);

export const ContactInquiry: Model<IContactInquiry> =
  mongoose.models.ContactInquiry ||
  mongoose.model<IContactInquiry>("ContactInquiry", ContactInquirySchema);
