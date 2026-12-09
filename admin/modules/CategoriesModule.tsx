"use client";

import { useEffect, useState } from "react";
import { Edit2, FolderPlus, Trash2 } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import type { ProductCategoryDTO } from "@/types";

const EMPTY = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  displayOrder: 0,
  isActive: true,
};

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesModule() {
  const [items, setItems] = useState<ProductCategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductCategoryDTO | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductCategoryDTO | null>(null);
  const [reassignTo, setReassignTo] = useState("");
  const [deleteActionMode, setDeleteActionMode] = useState<"reassign" | "remove">(
    "reassign"
  );
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest<ProductCategoryDTO[]>("/api/admin/categories");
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

  function openEdit(cat: ProductCategoryDTO) {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      imagePublicId: cat.imagePublicId || "",
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  }

  function openDelete(cat: ProductCategoryDTO) {
    const others = items.filter((c) => c._id !== cat._id);
    setReassignTo(others[0]?._id || "");
    setDeleteActionMode(others.length > 0 ? "reassign" : "remove");
    setDeleteTarget(cat);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, slug: form.slug || toSlug(form.name) };
      if (editing) {
        await apiRequest(`/api/admin/categories/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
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

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if ((deleteTarget.productCount ?? 0) > 0) {
        if (deleteActionMode === "reassign" && reassignTo) {
          params.set("reassignTo", reassignTo);
        } else {
          params.set("deleteProducts", "true");
        }
      }
      await apiRequest(
        `/api/admin/categories/${deleteTarget._id}?${params.toString()}`,
        { method: "DELETE" }
      );
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  }

  const otherCategories = items.filter((c) => c._id !== deleteTarget?._id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Product Categories</h1>
          <p className="text-sm text-slate-500">
            Categories automatically populate the public Products navigation dropdown and admin tabs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <FolderPlus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Loading categories...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No categories yet.
                  </td>
                </tr>
              ) : (
                items.map((cat) => (
                  <tr key={cat._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      /products/{cat.slug}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {cat.productCount ?? 0}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{cat.displayOrder}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          cat.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {cat.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDelete(cat)}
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
        title={editing ? "Edit Category" : "Add Product Category"}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm({
                  ...form,
                  name,
                  slug: editing ? form.slug : toSlug(name),
                });
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Unique Slug *
            </label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>

          <ImageUploadField
            label="Category Image (Optional)"
            value={form.imageUrl}
            publicId={form.imagePublicId}
            folder="categories"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                imageUrl: url,
                imagePublicId: publicId ?? form.imagePublicId,
              })
            }
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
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
                Active in Navigation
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
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={
          (deleteTarget?.productCount ?? 0) > 0
            ? `Category "${deleteTarget?.name}" currently contains ${deleteTarget?.productCount} product(s). Choose how to handle those products before deleting:`
            : `Are you sure you want to delete category "${deleteTarget?.name}"?`
        }
        loading={saving}
      >
        {(deleteTarget?.productCount ?? 0) > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2.5 text-xs">
            {otherCategories.length > 0 && (
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="deleteCatMode"
                  checked={deleteActionMode === "reassign"}
                  onChange={() => setDeleteActionMode("reassign")}
                  className="mt-0.5"
                />
                <div className="flex-1 space-y-1.5">
                  <span className="font-semibold text-slate-900">
                    Reassign products to another category
                  </span>
                  <select
                    value={reassignTo}
                    onChange={(e) => setReassignTo(e.target.value)}
                    disabled={deleteActionMode !== "reassign"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {otherCategories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="deleteCatMode"
                checked={deleteActionMode === "remove"}
                onChange={() => setDeleteActionMode("remove")}
              />
              <span className="font-semibold text-red-700">
                Archive/remove all {deleteTarget?.productCount} associated product(s)
              </span>
            </label>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
