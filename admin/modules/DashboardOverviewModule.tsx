"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  Award,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Mail,
  Package,
  Smile,
  Users,
} from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import type { DashboardStatsDTO } from "@/types";

export function DashboardOverviewModule() {
  const [stats, setStats] = useState<DashboardStatsDTO | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<DashboardStatsDTO>("/api/admin/stats")
      .then(setStats)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      );
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      sub: `${stats.activeProducts} Active`,
      href: "/admin/products",
      icon: Package,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Product Categories",
      value: stats.totalCategories,
      sub: "Dynamic Navigation",
      href: "/admin/categories",
      icon: FolderTree,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Contact Inquiries",
      value: stats.totalInquiries,
      sub: `${stats.unreadInquiries} Unread`,
      href: "/admin/inquiries",
      icon: Mail,
      color: stats.unreadInquiries > 0 ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-700",
    },
    {
      label: "Blog Articles",
      value: stats.totalBlogs,
      sub: `${stats.publishedBlogs} Published`,
      href: "/admin/blogs",
      icon: FileText,
      color: "bg-sky-50 text-sky-700",
    },
    {
      label: "Hero Banners",
      value: stats.totalBanners,
      sub: "Homepage Slider",
      href: "/admin/banners",
      icon: ImageIcon,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Team Members",
      value: stats.totalTeamMembers,
      sub: "Engineering & Staff",
      href: "/admin/team",
      icon: Users,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Happy Clients",
      value: stats.totalClients,
      sub: "Client Testimonials",
      href: "/admin/clients",
      icon: Smile,
      color: "bg-lime-50 text-lime-700",
    },
    {
      label: "Partner Brands",
      value: stats.totalBrands,
      sub: "OEM Manufacturers",
      href: "/admin/brands",
      icon: Award,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">
          Live database metrics and recent administrative activity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    {card.sub}
                  </p>
                </div>
                <div className={`rounded-xl p-2.5 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-slate-900">
              Recent Admin Activity
            </h2>
          </div>
          <Link
            href="/admin/activity-logs"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            View All Logs
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {stats.recentActivities.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">
              No administrative activities recorded yet.
            </p>
          ) : (
            stats.recentActivities.map((act) => (
              <div
                key={act._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {act.adminName}
                  </span>{" "}
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-700">
                    {act.action}
                  </span>{" "}
                  <span className="text-slate-600">in {act.module}</span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(act.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
