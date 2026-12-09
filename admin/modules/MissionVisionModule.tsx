"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import { RichTextEditor } from "@/admin/components/RichTextEditor";
import type { MissionVisionDTO } from "@/types";

export function MissionVisionModule() {
  const [form, setForm] = useState<MissionVisionDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<MissionVisionDTO>("/api/admin/mission-vision")
      .then(setForm)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load")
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
      const updated = await apiRequest<MissionVisionDTO>(
        "/api/admin/mission-vision",
        {
          method: "PUT",
          body: JSON.stringify(form),
        }
      );
      setForm(updated);
      setMessage("Mission & Vision updated successfully.");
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
          <h1 className="text-2xl font-bold text-slate-900">Mission &amp; Vision</h1>
          <p className="text-sm text-slate-500">
            Singleton record — updates the existing Mission &amp; Vision statements cleanly.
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

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
        <h2 className="text-lg font-bold text-emerald-800">Our Mission</h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mission Title *
          </label>
          <input
            required
            value={form.missionTitle}
            onChange={(e) => setForm({ ...form, missionTitle: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <ImageUploadField
          label="Mission Optional Image"
          value={form.missionImageUrl || ""}
          publicId={form.missionImagePublicId}
          folder="mission-vision"
          onChange={(url, publicId) =>
            setForm({
              ...form,
              missionImageUrl: url,
              missionImagePublicId: publicId ?? form.missionImagePublicId,
            })
          }
        />
        <RichTextEditor
          label="Mission Description"
          value={form.missionDescriptionHtml}
          onChange={(html) => setForm({ ...form, missionDescriptionHtml: html })}
        />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
        <h2 className="text-lg font-bold text-red-700">Our Vision</h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Vision Title *
          </label>
          <input
            required
            value={form.visionTitle}
            onChange={(e) => setForm({ ...form, visionTitle: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <ImageUploadField
          label="Vision Optional Image"
          value={form.visionImageUrl || ""}
          publicId={form.visionImagePublicId}
          folder="mission-vision"
          onChange={(url, publicId) =>
            setForm({
              ...form,
              visionImageUrl: url,
              visionImagePublicId: publicId ?? form.visionImagePublicId,
            })
          }
        />
        <RichTextEditor
          label="Vision Description"
          value={form.visionDescriptionHtml}
          onChange={(html) => setForm({ ...form, visionDescriptionHtml: html })}
        />
      </div>
    </form>
  );
}
