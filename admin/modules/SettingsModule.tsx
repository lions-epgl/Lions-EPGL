"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import { RichTextEditor } from "@/admin/components/RichTextEditor";
import type { CompanySettingsDTO } from "@/types";

export function SettingsModule() {
  const router = useRouter();
  const [form, setForm] = useState<CompanySettingsDTO | null>(null);
  const [phonesText, setPhonesText] = useState("");
  const [emailsText, setEmailsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<CompanySettingsDTO>("/api/admin/settings")
      .then((data) => {
        setForm(data);
        setPhonesText((data.phoneNumbers || []).join(", "));
        setEmailsText((data.emails || []).join(", "));
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load settings")
      );
  }, []);

  if (!form) {
    return <div className="h-96 rounded-2xl bg-white border animate-pulse" />;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        ...form,
        phoneNumbers: phonesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        emails: emailsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const updated = await apiRequest<CompanySettingsDTO>(
        "/api/admin/settings",
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      );
      setForm(updated);
      setMessage("Website settings saved successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Website Settings</h1>
          <p className="text-sm text-slate-500">
            Configure logo, contact info, Google Maps location, social links, SEO, and legal pages.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 border-b pb-2">
          Brand Identity &amp; Media
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Company Name *
            </label>
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tagline
            </label>
            <input
              value={form.tagline || ""}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ImageUploadField
            label="Company Logo"
            value={form.logoUrl}
            publicId={form.logoPublicId}
            folder="settings"
            required
            onChange={(url, publicId) =>
              setForm({
                ...form,
                logoUrl: url,
                logoPublicId: publicId ?? form.logoPublicId,
              })
            }
          />
          <ImageUploadField
            label="Favicon"
            value={form.faviconUrl || ""}
            publicId={form.faviconPublicId}
            folder="settings"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                faviconUrl: url,
                faviconPublicId: publicId ?? form.faviconPublicId,
              })
            }
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 border-b pb-2">
          Contact &amp; Google Maps Location
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Company Address *
          </label>
          <input
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Phone Numbers (comma separated)
            </label>
            <input
              value={phonesText}
              onChange={(e) => setPhonesText(e.target.value)}
              placeholder="+880 1711-889900, +880 2-58954321"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Emails (comma separated)
            </label>
            <input
              value={emailsText}
              onChange={(e) => setEmailsText(e.target.value)}
              placeholder="info@lionsepgl.com, sales@lionsepgl.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Office Hours
            </label>
            <input
              value={form.officeHours}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Google Maps Direct Link
            </label>
            <input
              value={form.googleMapsUrl || ""}
              onChange={(e) =>
                setForm({ ...form, googleMapsUrl: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Google Maps Embed URL
            </label>
            <input
              value={form.googleMapsEmbedUrl || ""}
              onChange={(e) =>
                setForm({ ...form, googleMapsEmbedUrl: e.target.value })
              }
              placeholder="https://www.google.com/maps?q=...&output=embed"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 border-b pb-2">
          Social Links, Footer &amp; SEO
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Facebook URL
            </label>
            <input
              value={form.facebookUrl || ""}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              LinkedIn URL
            </label>
            <input
              value={form.linkedinUrl || ""}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              WhatsApp Number (with country code)
            </label>
            <input
              value={form.whatsappNumber || ""}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              placeholder="+8801711889900"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              YouTube URL
            </label>
            <input
              value={form.youtubeUrl || ""}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Footer Description
          </label>
          <textarea
            rows={3}
            value={form.footerDescription}
            onChange={(e) =>
              setForm({ ...form, footerDescription: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default SEO Title
            </label>
            <input
              value={form.defaultSeoTitle}
              onChange={(e) =>
                setForm({ ...form, defaultSeoTitle: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default SEO Description
            </label>
            <input
              value={form.defaultSeoDescription}
              onChange={(e) =>
                setForm({ ...form, defaultSeoDescription: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <RichTextEditor
          label="Privacy Policy Content"
          value={form.privacyPolicyHtml || ""}
          onChange={(html) => setForm({ ...form, privacyPolicyHtml: html })}
        />

        <RichTextEditor
          label="Terms & Conditions Content"
          value={form.termsConditionsHtml || ""}
          onChange={(html) => setForm({ ...form, termsConditionsHtml: html })}
        />
      </div>
    </form>
  );
}
