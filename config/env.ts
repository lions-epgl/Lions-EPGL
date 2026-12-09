export function getEnv() {
  const mongodbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lions_epgl";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const adminRegistrationKey = process.env.ADMIN_REGISTRATION_KEY || "";
  const authSecret = process.env.AUTH_SECRET || "";

  return {
    mongodbUri,
    siteUrl,
    adminRegistrationKey,
    authSecret,
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
      apiKey: process.env.CLOUDINARY_API_KEY || "",
      apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    },
    smtp: {
      host: process.env.SMTP_HOST || "",
      port: Number(process.env.SMTP_PORT || 587),
      user: process.env.SMTP_USER || "",
      password: process.env.SMTP_PASSWORD || "",
      fromEmail: process.env.SMTP_FROM_EMAIL || "noreply@lionsepgl.com",
    },
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || "",
  };
}
