import { z } from "zod";
import { ALL_ADMIN_MODULES } from "@/config/roles";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerPrecheckSchema = z
  .object({
    name: z.string().trim().min(2, "Full name is required").max(120),
    phone: z.string().trim().min(6, "Phone number is required").max(30),
    email: z.string().trim().email("Valid email is required"),
    position: z.string().trim().min(2, "Position is required").max(100),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const registerVerifySchema = registerPrecheckSchema.and(
  z.object({
    adminKey: z
      .string()
      .trim()
      .regex(/^\d{8}$/, "Admin Key must be an 8-digit code"),
  })
);

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(10, "Reset token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const announcementSchema = z.object({
  type: z.enum(["announcement", "phone", "email"]),
  text: z.string().trim().min(2, "Display text is required").max(300),
  value: z.string().trim().max(150).optional().default(""),
  link: z.string().trim().max(300).optional().default(""),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const faqSchema = z.object({
  question: z.string().trim().min(3, "Question is required").max(400),
  answer: z.string().trim().min(3, "Answer is required").max(3000),
  category: z.string().trim().max(80).optional().default("General"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2, "Banner title is required").max(180),
  subtitle: z.string().trim().max(220).optional().default(""),
  description: z
    .string()
    .trim()
    .max(150, "Description cannot exceed 150 characters")
    .optional()
    .default(""),
  imageUrl: z.string().trim().min(1, "Banner image is required"),
  imagePublicId: z.string().trim().optional().default(""),
  primaryCtaText: z.string().trim().max(60).optional().default(""),
  primaryCtaLink: z.string().trim().max(250).optional().default(""),
  secondaryCtaText: z.string().trim().max(60).optional().default(""),
  secondaryCtaLink: z.string().trim().max(250).optional().default(""),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  shortIntro: z.string().trim().min(5).max(500),
  homeDescription: z.string().trim().min(10).max(1200),
  fullDescriptionHtml: z.string().trim().min(10),
  backgroundHtml: z.string().optional().default(""),
  historyHtml: z.string().optional().default(""),
  overviewHtml: z.string().optional().default(""),
  areasOfExpertise: z.array(z.string().trim().min(1)).default([]),
  homeImageUrl: z.string().trim().min(1),
  homeImagePublicId: z.string().trim().optional().default(""),
  aboutBannerUrl: z.string().trim().optional().default(""),
  aboutBannerPublicId: z.string().trim().optional().default(""),
  historyImageUrl: z.string().trim().optional().default(""),
  historyImagePublicId: z.string().trim().optional().default(""),
  overviewImageUrl: z.string().trim().optional().default(""),
  overviewImagePublicId: z.string().trim().optional().default(""),
});

export const missionVisionSchema = z.object({
  missionTitle: z.string().trim().min(2).max(160),
  missionDescriptionHtml: z.string().trim().min(10),
  missionImageUrl: z.string().trim().optional().default(""),
  missionImagePublicId: z.string().trim().optional().default(""),
  visionTitle: z.string().trim().min(2).max(160),
  visionDescriptionHtml: z.string().trim().min(10),
  visionImageUrl: z.string().trim().optional().default(""),
  visionImagePublicId: z.string().trim().optional().default(""),
});

export const brandSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required").max(140),
  logoUrl: z.string().trim().min(1, "Brand logo is required"),
  logoPublicId: z.string().trim().optional().default(""),
  websiteUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default("")
    .refine(
      (val) => !val || val.startsWith("http://") || val.startsWith("https://"),
      "Website URL must start with http:// or https://"
    ),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const teamMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(140),
  phone: z.string().trim().max(40).optional().default(""),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default("")
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), "Invalid email"),
  designation: z.string().trim().min(2, "Designation is required").max(140),
  bloodGroup: z.string().trim().max(10).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  profileImageUrl: z.string().trim().min(1, "Profile image is required"),
  profileImagePublicId: z.string().trim().optional().default(""),
  shortDescription: z.string().trim().max(500).optional().default(""),
  linkedinUrl: z.string().trim().max(300).optional().default(""),
  facebookUrl: z.string().trim().max(300).optional().default(""),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const happyClientSchema = z.object({
  clientName: z.string().trim().min(2, "Client name is required").max(160),
  imageUrl: z.string().trim().min(1, "Client image/logo is required"),
  imagePublicId: z.string().trim().optional().default(""),
  purchasedProductOrService: z
    .string()
    .trim()
    .min(2, "Purchased product/service is required")
    .max(200),
  rating: z.coerce.number().min(1).max(5).default(5),
  testimonial: z.string().trim().min(5, "Testimonial is required").max(800),
  projectName: z.string().trim().max(200).optional().default(""),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .optional(),
  description: z
    .string()
    .trim()
    .max(150, "Description cannot exceed 150 characters")
    .optional()
    .default(""),
  imageUrl: z.string().trim().optional().default(""),
  imagePublicId: z.string().trim().optional().default(""),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is required").max(200),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(220)
      .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
      .optional(),
    category: z.string().trim().min(1, "Category is required"),
    brand: z.string().trim().max(120).optional().default(""),
    modelName: z.string().trim().max(120).optional().default(""),
    capacity: z.string().trim().max(120).optional().default(""),
    dimensions: z.string().trim().max(160).optional().default(""),
    powerRequirements: z.string().trim().max(160).optional().default(""),
    material: z.string().trim().max(160).optional().default(""),
    shortDescription: z
      .string()
      .trim()
      .min(5, "Short description is required")
      .max(450),
    fullDescriptionHtml: z.string().optional().default(""),
    regularPrice: z.number().min(0).nullable().optional(),
    discountedPrice: z.number().min(0).nullable().optional(),
    currency: z.string().trim().max(10).default("BDT"),
    isNegotiable: z.boolean().default(false),
    contactForPrice: z.boolean().default(false),
    rating: z.coerce.number().min(0).max(5).default(4.8),
    mainImageUrl: z.string().trim().min(1, "Main product image is required"),
    mainImagePublicId: z.string().trim().optional().default(""),
    galleryImages: z
      .array(
        z.object({
          url: z.string().trim().min(1),
          publicId: z.string().trim().optional(),
        })
      )
      .default([]),
    specifications: z
      .array(
        z.object({
          key: z.string().trim().min(1, "Specification key is required"),
          value: z.string().trim().min(1, "Specification value is required"),
        })
      )
      .default([]),
    warrantyPeriod: z.string().trim().max(160).optional().default(""),
    guaranteeInfo: z.string().trim().max(400).optional().default(""),
    serviceConditions: z.string().trim().max(500).optional().default(""),
    afterSalesService: z.string().trim().max(500).optional().default(""),
    installationInfo: z.string().trim().max(500).optional().default(""),
    maintenanceInfo: z.string().trim().max(500).optional().default(""),
    deliveryInfo: z.string().trim().max(500).optional().default(""),
    availability: z
      .enum(["in_stock", "out_of_stock", "made_to_order", "pre_order"])
      .default("in_stock"),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
    displayOrder: z.coerce.number().int().min(0).default(0),
    seoTitle: z.string().trim().max(180).optional().default(""),
    seoDescription: z.string().trim().max(360).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      typeof data.discountedPrice === "number" &&
      (typeof data.regularPrice !== "number" ||
        data.discountedPrice >= data.regularPrice)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Discounted price must be lower than regular price",
        path: ["discountedPrice"],
      });
    }
  });

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(220),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(240)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .optional(),
  featuredImageUrl: z.string().trim().min(1, "Featured image is required"),
  featuredImagePublicId: z.string().trim().optional().default(""),
  shortDescription: z.string().trim().min(10).max(450),
  contentHtml: z.string().trim().min(10, "Blog content is required"),
  category: z.string().trim().min(2, "Category is required").max(80),
  author: z.string().trim().min(2, "Author is required").max(120),
  seoTitle: z.string().trim().max(180).optional().default(""),
  seoDescription: z.string().trim().max(360).optional().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const contactInquiryCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(160),
  phone: z.string().trim().min(6, "Valid phone number is required").max(40),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  productOrService: z.string().trim().max(200).optional().default(""),
  website: z.string().optional().default(""), // honeypot field for spam protection
});

export const contactInquiryStatusSchema = z.object({
  status: z.enum(["unread", "read", "pending", "resolved"]),
});

export const companySettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(240).optional().default(""),
  logoUrl: z.string().trim().min(1),
  logoPublicId: z.string().trim().optional().default(""),
  faviconUrl: z.string().trim().optional().default(""),
  faviconPublicId: z.string().trim().optional().default(""),
  address: z.string().trim().min(3).max(400),
  phoneNumbers: z.array(z.string().trim().min(4)).default([]),
  emails: z.array(z.string().trim().email()).default([]),
  officeHours: z.string().trim().max(200).optional().default(""),
  googleMapsUrl: z.string().trim().max(500).optional().default(""),
  googleMapsEmbedUrl: z.string().trim().max(800).optional().default(""),
  mapLat: z.number().nullable().optional(),
  mapLng: z.number().nullable().optional(),
  facebookUrl: z.string().trim().max(300).optional().default(""),
  linkedinUrl: z.string().trim().max(300).optional().default(""),
  whatsappNumber: z.string().trim().max(40).optional().default(""),
  youtubeUrl: z.string().trim().max(300).optional().default(""),
  twitterUrl: z.string().trim().max(300).optional().default(""),
  footerDescription: z.string().trim().max(600).default(""),
  defaultSeoTitle: z.string().trim().max(180).default(""),
  defaultSeoDescription: z.string().trim().max(360).default(""),
  privacyPolicyHtml: z.string().optional().default(""),
  termsConditionsHtml: z.string().optional().default(""),
});

export const employeeUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  position: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["super_admin", "admin", "editor"]).optional(),
  permissions: z.array(z.enum(ALL_ADMIN_MODULES as [string, ...string[]])).optional(),
  isActive: z.boolean().optional(),
});

export const adminProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  phone: z.string().trim().min(6, "Valid phone number is required").max(30),
  position: z.string().trim().min(2, "Position is required").max(100),
  avatarUrl: z.string().trim().optional().default(""),
  avatarPublicId: z.string().trim().optional().default(""),
});
