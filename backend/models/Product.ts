import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: Types.ObjectId;
  brand?: string;
  modelName?: string;
  capacity?: string;
  dimensions?: string;
  powerRequirements?: string;
  material?: string;
  shortDescription: string;
  fullDescriptionHtml: string;
  regularPrice?: number | null;
  discountedPrice?: number | null;
  currency: string;
  isNegotiable: boolean;
  contactForPrice: boolean;
  rating: number;
  mainImageUrl: string;
  mainImagePublicId?: string;
  galleryImages: Array<{ url: string; publicId?: string }>;
  specifications: Array<{ key: string; value: string }>;
  warrantyPeriod?: string;
  guaranteeInfo?: string;
  serviceConditions?: string;
  afterSalesService?: string;
  installationInfo?: string;
  maintenanceInfo?: string;
  deliveryInfo?: string;
  availability: "in_stock" | "out_of_stock" | "made_to_order" | "pre_order";
  isFeatured: boolean;
  isActive: boolean;
  isDeleted: boolean;
  displayOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "ProductCategory",
      required: true,
      index: true,
    },
    brand: { type: String, trim: true, maxlength: 120 },
    modelName: { type: String, trim: true, maxlength: 120 },
    capacity: { type: String, trim: true, maxlength: 120 },
    dimensions: { type: String, trim: true, maxlength: 160 },
    powerRequirements: { type: String, trim: true, maxlength: 160 },
    material: { type: String, trim: true, maxlength: 160 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 450 },
    fullDescriptionHtml: { type: String, default: "" },
    regularPrice: { type: Number, min: 0, default: null },
    discountedPrice: { type: Number, min: 0, default: null },
    currency: { type: String, default: "BDT", trim: true, maxlength: 10 },
    isNegotiable: { type: Boolean, default: false },
    contactForPrice: { type: Boolean, default: false },
    rating: { type: Number, min: 0, max: 5, default: 4.8 },
    mainImageUrl: { type: String, required: true, trim: true },
    mainImagePublicId: { type: String, trim: true },
    galleryImages: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String },
        },
      ],
      default: [],
    },
    specifications: {
      type: [
        {
          key: { type: String, required: true, trim: true },
          value: { type: String, required: true, trim: true },
        },
      ],
      default: [],
    },
    warrantyPeriod: { type: String, trim: true, maxlength: 160 },
    guaranteeInfo: { type: String, trim: true, maxlength: 400 },
    serviceConditions: { type: String, trim: true, maxlength: 500 },
    afterSalesService: { type: String, trim: true, maxlength: 500 },
    installationInfo: { type: String, trim: true, maxlength: 500 },
    maintenanceInfo: { type: String, trim: true, maxlength: 500 },
    deliveryInfo: { type: String, trim: true, maxlength: 500 },
    availability: {
      type: String,
      enum: ["in_stock", "out_of_stock", "made_to_order", "pre_order"],
      default: "in_stock",
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    seoTitle: { type: String, trim: true, maxlength: 180 },
    seoDescription: { type: String, trim: true, maxlength: 360 },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", shortDescription: "text", brand: "text" });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
