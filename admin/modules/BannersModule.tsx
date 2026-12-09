"use client";

import { useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import type { BannerDTO } from "@/types";

const MAX_BANNER_DESCRIPTION = 150;

const EMPTY = {
  title: "",
  subtitle: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  displayOrder: 0,
  isActive: true,
};

export function BannersModule() {
  const [items, setItems] = useState<BannerDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BannerDTO | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BannerDTO | null>(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest<BannerDTO[]>("/api/admin/banners");
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY, displayOrder: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(item: BannerDTO) {
    setEditing(item);
    setForm({
      title: item.title,
      subtitle: item.subtitle || "",
      description: (item.description || "").slice(0, MAX_BANNER_DESCRIPTION),
      imageUrl: item.imageUrl,
      imagePublicId: item.imagePublicId || "",
      displayOrder: item.displayOrder,
      isActive: item.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiRequest(`/api/admin/banners/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiRequest("/api/admin/banners", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: BannerDTO) {
    await apiRequest(`/api/admin/banners/${item._id}`, {
      method: "PUT",
      body: JSON.stringify({ ...item, isActive: !item.isActive }),
    });
    await load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/banners/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hero Banner Management</h1>
          <p className="text-sm text-slate-500">
            Configure homepage slider banners, headlines, order, and visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Add Banner
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Title &amp; Subtitle</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    Loading banners...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No banners found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-14 w-24 rounded-lg object-cover border border-slate-200"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.subtitle}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.displayOrder}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggle(item)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Hero Banner" : "Add Hero Banner"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <ImageUploadField
            label="Banner Image"
            value={form.imageUrl}
            publicId={form.imagePublicId}
            folder="banners"
            required
            onChange={(url, publicId) =>
              setForm({
                ...form,
                imageUrl: url,
                imagePublicId: publicId ?? form.imagePublicId,
              })
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Banner Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Subtitle / Kicker
              </label>
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description (Max {MAX_BANNER_DESCRIPTION} characters)
            </label>
            <textarea
              rows={2}
              maxLength={MAX_BANNER_DESCRIPTION}
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value.slice(0, MAX_BANNER_DESCRIPTION),
                })
              }
              className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none transition-colors ${
                form.description.length >= MAX_BANNER_DESCRIPTION
                  ? "border-red-500 bg-red-50/40 focus:border-red-600 ring-1 ring-red-500/40"
                  : "border-slate-300 focus:border-emerald-600"
              }`}
            />
            <div className="mt-1 flex items-center justify-between text-xs">
              <span
                className={
                  form.description.length >= MAX_BANNER_DESCRIPTION
                    ? "text-red-600 font-semibold"
                    : "text-slate-400"
                }
              >
                {form.description.length >= MAX_BANNER_DESCRIPTION
                  ? "Character limit reached (150 max)"
                  : "Shown in up to 2 lines on the home banner"}
              </span>
              <span
                className={
                  form.description.length >= MAX_BANNER_DESCRIPTION
                    ? "text-red-600 font-bold"
                    : "text-slate-500 font-medium"
                }
              >
                {form.description.length}/{MAX_BANNER_DESCRIPTION}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({ ...form, displayOrder: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 accent-emerald-700"
                />
                Active Banner
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              {saving ? "Saving..." : "Save Banner"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Banner"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={saving}
      />
    </div>
  );
}
