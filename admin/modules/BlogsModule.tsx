"use client";

import { useEffect, useState } from "react";
import { Edit2, Eye, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import { RichTextEditor } from "@/admin/components/RichTextEditor";
import type { BlogDTO } from "@/types";

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const EMPTY = {
  title: "",
  slug: "",
  featuredImageUrl: "",
  featuredImagePublicId: "",
  shortDescription: "",
  contentHtml: "",
  category: "Engineering",
  author: "",
  seoTitle: "",
  seoDescription: "",
  status: "draft" as "draft" | "published",
};

export function BlogsModule() {
  const [items, setItems] = useState<BlogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogDTO | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [previewBlog, setPreviewBlog] = useState<BlogDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest<BlogDTO[]>("/api/admin/blogs");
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
    setForm(EMPTY);
    setError("");
    setModalOpen(true);
  }

  function openEdit(blog: BlogDTO) {
    setEditing(blog);
    setForm({
      title: blog.title,
      slug: blog.slug,
      featuredImageUrl: blog.featuredImageUrl,
      featuredImagePublicId: blog.featuredImagePublicId || "",
      shortDescription: blog.shortDescription,
      contentHtml: blog.contentHtml,
      category: blog.category,
      author: blog.author,
      seoTitle: blog.seoTitle || "",
      seoDescription: blog.seoDescription || "",
      status: blog.status,
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, slug: form.slug || toSlug(form.title) };
      if (editing) {
        await apiRequest(`/api/admin/blogs/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/blogs", {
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

  async function toggleStatus(blog: BlogDTO) {
    await apiRequest(`/api/admin/blogs/${blog._id}`, {
      method: "PUT",
      body: JSON.stringify({
        ...blog,
        status: blog.status === "published" ? "draft" : "published",
      }),
    });
    await load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/blogs/${deleteTarget._id}`, {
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
          <h1 className="text-2xl font-bold text-slate-900">Blog Management</h1>
          <p className="text-sm text-slate-500">
            Publish technical articles, case studies, and company news.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Write Blog Post
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Blog Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    Loading blogs...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No blog posts yet.
                  </td>
                </tr>
              ) : (
                items.map((blog) => (
                  <tr key={blog._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={blog.featuredImageUrl}
                        alt={blog.title}
                        className="h-12 w-16 rounded-lg border border-slate-200 object-cover"
                      />
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs">
                      <p className="truncate">{blog.title}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{blog.category}</td>
                    <td className="px-4 py-3 text-slate-600">{blog.author}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {blog.publishedAt || blog.createdAt
                        ? new Date(
                            blog.publishedAt || blog.createdAt!
                          ).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(blog)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          blog.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {blog.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewBlog(blog)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-sky-700"
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(blog)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(blog)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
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
        title={editing ? "Edit Blog Post" : "Create Blog Post"}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Blog Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm({
                    ...form,
                    title,
                    slug: editing ? form.slug : toSlug(title),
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
                onChange={(e) =>
                  setForm({ ...form, slug: toSlug(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category *
              </label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Author *
              </label>
              <input
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImageUploadField
            label="Featured Image"
            value={form.featuredImageUrl}
            publicId={form.featuredImagePublicId}
            folder="blogs"
            required
            onChange={(url, publicId) =>
              setForm({
                ...form,
                featuredImageUrl: url,
                featuredImagePublicId: publicId ?? form.featuredImagePublicId,
              })
            }
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Short Description *
            </label>
            <textarea
              required
              rows={2}
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <RichTextEditor
            label="Article Content *"
            value={form.contentHtml}
            onChange={(html) => setForm({ ...form, contentHtml: html })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "draft" | "published",
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SEO Title
              </label>
              <input
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SEO Description
              </label>
              <input
                value={form.seoDescription}
                onChange={(e) =>
                  setForm({ ...form, seoDescription: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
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
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              {saving ? "Saving..." : "Save Blog"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewBlog)}
        onClose={() => setPreviewBlog(null)}
        title={previewBlog?.title || "Preview"}
        size="lg"
      >
        {previewBlog && (
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewBlog.featuredImageUrl}
              alt={previewBlog.title}
              className="w-full max-h-64 object-cover rounded-xl"
            />
            <div className="text-xs text-slate-500">
              {previewBlog.category} • By {previewBlog.author}
            </div>
            <div
              className="rich-content text-sm"
              dangerouslySetInnerHTML={{ __html: previewBlog.contentHtml }}
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Blog Post"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        loading={saving}
      />
    </div>
  );
}
