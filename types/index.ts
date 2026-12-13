import type { AdminModule, AdminRole } from "@/config/roles";

export interface ImageAsset {
  url: string;
  publicId?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  role: AdminRole;
  permissions: AdminModule[];
  isActive: boolean;
}

export interface AnnouncementDTO {
  _id: string;
  type: "announcement" | "phone" | "email";
  text: string;
  value?: string;
  link?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerDTO {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  imagePublicId?: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CompanyProfileDTO {
  _id?: string;
  companyName: string;
  shortIntro: string;
  homeDescription: string;
  fullDescriptionHtml: string;
  backgroundHtml?: string;
  historyHtml?: string;
  overviewHtml?: string;
  areasOfExpertise: string[];
  homeImageUrl: string;
  homeImagePublicId?: string;
  aboutBannerUrl?: string;
  aboutBannerPublicId?: string;
  historyImageUrl?: string;
  historyImagePublicId?: string;
  overviewImageUrl?: string;
  overviewImagePublicId?: string;
  updatedAt?: string;
}

export interface MissionVisionDTO {
  _id?: string;
  missionTitle: string;
  missionDescriptionHtml: string;
  missionImageUrl?: string;
  missionImagePublicId?: string;
  visionTitle: string;
  visionDescriptionHtml: string;
  visionImageUrl?: string;
  visionImagePublicId?: string;
  updatedAt?: string;
}

export interface BrandDTO {
  _id: string;
  name: string;
  logoUrl: string;
  logoPublicId?: string;
  websiteUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface TeamMemberDTO {
  _id: string;
  fullName: string;
  phone?: string;
  email?: string;
  designation: string;
  bloodGroup?: string;
  address?: string;
  profileImageUrl: string;
  profileImagePublicId?: string;
  shortDescription?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface HappyClientDTO {
  _id: string;
  clientName: string;
  imageUrl: string;
  imagePublicId?: string;
  purchasedProductOrService: string;
  rating: number;
  testimonial: string;
  projectName?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductCategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  category: string | ProductCategoryDTO;
  categoryName?: string;
  categorySlug?: string;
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
  galleryImages: ImageAsset[];
  specifications: ProductSpecification[];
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
  displayOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogDTO {
  _id: string;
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
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactInquiryDTO {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  productOrService?: string;
  status: "unread" | "read" | "pending" | "resolved";
  createdAt: string;
  updatedAt?: string;
}

export interface CompanySettingsDTO {
  _id?: string;
  companyName: string;
  tagline?: string;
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
  privacyPolicyHtml?: string;
  termsConditionsHtml?: string;
}

export interface FaqDTO {
  _id: string;
  question: string;
  answer: string;
  category?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityLogDTO {
  _id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  action: string;
  module: string;
  recordRef?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface DashboardStatsDTO {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalBanners: number;
  totalTeamMembers: number;
  totalClients: number;
  totalBrands: number;
  totalBlogs: number;
  publishedBlogs: number;
  totalInquiries: number;
  unreadInquiries: number;
  recentActivities: ActivityLogDTO[];
}
