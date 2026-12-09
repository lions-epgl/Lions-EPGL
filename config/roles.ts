export type AdminRole = "super_admin" | "admin" | "editor";

export type AdminModule =
  | "dashboard"
  | "announcements"
  | "banners"
  | "company"
  | "mission_vision"
  | "brands"
  | "team"
  | "clients"
  | "products"
  | "categories"
  | "blogs"
  | "inquiries"
  | "faqs"
  | "settings"
  | "employees"
  | "activity_logs";

export const ALL_ADMIN_MODULES: AdminModule[] = [
  "dashboard",
  "announcements",
  "banners",
  "company",
  "mission_vision",
  "brands",
  "team",
  "clients",
  "products",
  "categories",
  "blogs",
  "inquiries",
  "faqs",
  "settings",
  "employees",
  "activity_logs",
];

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRole, AdminModule[]> = {
  super_admin: [...ALL_ADMIN_MODULES],
  admin: [
    "dashboard",
    "announcements",
    "banners",
    "company",
    "mission_vision",
    "brands",
    "team",
    "clients",
    "products",
    "categories",
    "blogs",
    "inquiries",
    "faqs",
    "settings",
  ],
  editor: [
    "dashboard",
    "announcements",
    "banners",
    "brands",
    "clients",
    "products",
    "categories",
    "blogs",
    "faqs",
  ],
};

export function hasModuleAccess(
  role: AdminRole,
  permissions: AdminModule[] | undefined,
  module: AdminModule
): boolean {
  if (role === "super_admin") return true;
  if (permissions && permissions.length > 0) {
    return permissions.includes(module);
  }
  return DEFAULT_ROLE_PERMISSIONS[role]?.includes(module) ?? false;
}
