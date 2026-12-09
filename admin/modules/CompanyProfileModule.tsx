"use client";

import { useEffect, useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import { RichTextEditor } from "@/admin/components/RichTextEditor";
import type { CompanyProfileDTO } from "@/types";

export function CompanyProfileModule() {
  const [form, setForm] = useState<CompanyProfileDTO | null>(null);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<CompanyProfileDTO>("/api/admin/company")
      .then(setForm)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load profile")
      );
  }, []);

  if (!form) {
    return <div className="h-96 rounded-2xl bg-white border animate-pulse" />;
  }

  function addExpertise() {
    if (!form || !newSkill.trim()) return;
    setForm({
      ...form,
      areasOfExpertise: [...form.areasOfExpertise, newSkill.trim()],
    });
    setNewSkill("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await apiRequest<CompanyProfileDTO>("/api/admin/company", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setForm(updated);
      setMessage("Company profile updated successfully.");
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
          <h1 className="text-2xl font-bold text-slate-900">About Company Profile</h1>
          <p className="text-sm text-slate-500">
            Singleton record — saving updates the existing public About Company &amp; Homepage content.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ImageUploadField
            label="Homepage About Image"
            value={form.homeImageUrl}
            publicId={form.homeImagePublicId}
            folder="company"
            required
            onChange={(url, publicId) =>
              setForm({
                ...form,
                homeImageUrl: url,
                homeImagePublicId: publicId ?? form.homeImagePublicId,
              })
            }
          />
          <ImageUploadField
            label="About Page Header Banner"
            value={form.aboutBannerUrl || ""}
            publicId={form.aboutBannerPublicId}
            folder="company"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                aboutBannerUrl: url,
                aboutBannerPublicId: publicId ?? form.aboutBannerPublicId,
              })
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Short Introduction *
          </label>
          <textarea
            rows={2}
            required
            value={form.shortIntro}
            onChange={(e) => setForm({ ...form, shortIntro: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Homepage Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.homeDescription}
            onChange={(e) => setForm({ ...form, homeDescription: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <RichTextEditor
          label="Detailed Description (About Company Page)"
          value={form.fullDescriptionHtml}
          onChange={(html) => setForm({ ...form, fullDescriptionHtml: html })}
        />

        <RichTextEditor
          label="Company Background"
          value={form.backgroundHtml || ""}
          onChange={(html) => setForm({ ...form, backgroundHtml: html })}
        />

        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <RichTextEditor
            label="Company History"
            value={form.historyHtml || ""}
            onChange={(html) => setForm({ ...form, historyHtml: html })}
          />
          <ImageUploadField
            label="Company History Image"
            value={form.historyImageUrl || ""}
            publicId={form.historyImagePublicId}
            folder="company"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                historyImageUrl: url,
                historyImagePublicId: publicId ?? form.historyImagePublicId,
              })
            }
          />
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <RichTextEditor
            label="Business Overview"
            value={form.overviewHtml || ""}
            onChange={(html) => setForm({ ...form, overviewHtml: html })}
          />
          <ImageUploadField
            label="Business Overview Image"
            value={form.overviewImageUrl || ""}
            publicId={form.overviewImagePublicId}
            folder="company"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                overviewImageUrl: url,
                overviewImagePublicId: publicId ?? form.overviewImagePublicId,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            Areas of Expertise
          </label>
          <div className="flex gap-2">
            <input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addExpertise();
                }
              }}
              placeholder="Add an area of expertise..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addExpertise}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {form.areasOfExpertise.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800"
              >
                {item}
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      areasOfExpertise: form.areasOfExpertise.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="text-emerald-700 hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
