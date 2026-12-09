"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Award,
  Building2,
  Compass,
  ExternalLink,
  FileText,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Smile,
  UserCircle2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { hasModuleAccess, ROLE_LABELS, type AdminModule } from "@/config/roles";
import type { SessionUser } from "@/types";

interface NavItem {
  label: string;
  href: string;
  module: AdminModule;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", module: "dashboard", icon: LayoutDashboard },
  { label: "Announcements", href: "/admin/announcements", module: "announcements", icon: Megaphone },
  { label: "Hero Banners", href: "/admin/banners", module: "banners", icon: ImageIcon },
  { label: "About Company", href: "/admin/company", module: "company", icon: Building2 },
  { label: "Mission & Vision", href: "/admin/mission-vision", module: "mission_vision", icon: Compass },
  { label: "Partner Brands", href: "/admin/brands", module: "brands", icon: Award },
  { label: "Team Members", href: "/admin/team", module: "team", icon: Users },
  { label: "Happy Clients", href: "/admin/clients", module: "clients", icon: Smile },
  { label: "Products & Categories", href: "/admin/products", module: "products", icon: Package },
  { label: "Categories", href: "/admin/categories", module: "categories", icon: FolderTree },
  { label: "Blogs", href: "/admin/blogs", module: "blogs", icon: FileText },
  { label: "FAQs", href: "/admin/faqs", module: "faqs", icon: HelpCircle },
  { label: "Contact Inquiries", href: "/admin/inquiries", module: "inquiries", icon: Mail },
  { label: "Website Settings", href: "/admin/settings", module: "settings", icon: Settings },
  { label: "Employees", href: "/admin/employees", module: "employees", icon: UserCog },
  { label: "Activity Logs", href: "/admin/activity-logs", module: "activity_logs", icon: Activity },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) =>
    hasModuleAccess(user.role, user.permissions, item.module)
  );

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/admin/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 font-black text-white shadow-sm">
            L
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-white">LIONS EPGL</p>
            <p className="text-[11px] font-semibold text-red-400">Admin Console</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-2">
        <Link
          href="/admin/profile"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            pathname === "/admin/profile"
              ? "bg-emerald-700 text-white"
              : "bg-slate-800/70 text-slate-200 hover:bg-slate-800"
          }`}
        >
          <UserCircle2 className="h-4 w-4" />
          <span>My Profile</span>
        </Link>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/50 hover:text-red-200 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 py-3 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Lions Elevator &amp; Power Generation Ltd.
              </p>
              <p className="text-xs text-slate-500 hidden sm:block">
                Enterprise Content &amp; Operations Management System
              </p>
            </div>
          </div>

          <Link
            href="/admin/profile"
            title="Edit My Profile"
            className="flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-slate-100 transition-colors"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                {ROLE_LABELS[user.role]}
              </p>
            </div>
            {user.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-9 w-9 rounded-full object-cover border border-emerald-600"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
