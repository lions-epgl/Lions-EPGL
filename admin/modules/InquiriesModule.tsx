"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, MailCheck, Trash2 } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import type { ContactInquiryDTO } from "@/types";

const STATUS_BADGES: Record<ContactInquiryDTO["status"], string> = {
  unread: "bg-red-100 text-red-700",
  read: "bg-sky-100 text-sky-800",
  pending: "bg-amber-100 text-amber-800",
  resolved: "bg-emerald-100 text-emerald-800",
};

export function InquiriesModule() {
  const [items, setItems] = useState<ContactInquiryDTO[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContactInquiryDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactInquiryDTO | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<ContactInquiryDTO[]>(
        `/api/admin/inquiries?status=${filter}`
      );
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  async function updateStatus(
    id: string,
    status: ContactInquiryDTO["status"]
  ) {
    await apiRequest(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    if (selected?._id === id) {
      setSelected({ ...selected, status });
    }
    await load();
  }

  async function openDetails(item: ContactInquiryDTO) {
    setSelected(item);
    if (item.status === "unread") {
      await updateStatus(item._id, "read");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/inquiries/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      if (selected?._id === deleteTarget._id) setSelected(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contact Inquiries</h1>
          <p className="text-sm text-slate-500">
            Review customer quote requests and engineering inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", "unread", "read", "pending", "resolved"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === st
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Loading inquiries...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No inquiries found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item._id}
                    className={`hover:bg-slate-50 ${
                      item.status === "unread" ? "bg-red-50/20" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {item.fullName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{item.email}</p>
                      <p>{item.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-800 max-w-xs truncate">
                      {item.subject}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          STATUS_BADGES[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetails(item)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(
                            item._id,
                            item.status === "resolved" ? "pending" : "resolved"
                          )
                        }
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                        title="Toggle Resolved"
                      >
                        <MailCheck className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Inquiry Details"
        size="lg"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
              <div>
                <span className="text-xs text-slate-500">Customer Name</span>
                <p className="font-semibold text-slate-900">{selected.fullName}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Submitted</span>
                <p className="font-medium text-slate-800">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Email</span>
                <p>
                  <a
                    href={`mailto:${selected.email}`}
                    className="text-emerald-700 underline"
                  >
                    {selected.email}
                  </a>
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Phone</span>
                <p>
                  <a
                    href={`tel:${selected.phone}`}
                    className="text-emerald-700 underline"
                  >
                    {selected.phone}
                  </a>
                </p>
              </div>
              {selected.productOrService && (
                <div className="sm:col-span-2">
                  <span className="text-xs text-slate-500">
                    Interested Product / Service
                  </span>
                  <p className="font-semibold text-slate-900">
                    {selected.productOrService}
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Subject
              </p>
              <p className="font-bold text-slate-900">{selected.subject}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Message
              </p>
              <div className="rounded-xl border border-slate-200 p-4 whitespace-pre-wrap text-slate-700 bg-white">
                {selected.message}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-600">
                Update Status:
              </span>
              <div className="flex flex-wrap gap-2">
                {(["unread", "read", "pending", "resolved"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateStatus(selected._id, st)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                        selected.status === st
                          ? "bg-emerald-700 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Inquiry"
        message={`Delete inquiry from "${deleteTarget?.fullName}"?`}
        loading={saving}
      />
    </div>
  );
}
