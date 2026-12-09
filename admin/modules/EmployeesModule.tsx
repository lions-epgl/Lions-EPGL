"use client";

import { useEffect, useState } from "react";
import { Edit2, Eye, EyeOff, KeyRound, RefreshCw, Save, Shield, Trash2 } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import {
  ALL_ADMIN_MODULES,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_LABELS,
  type AdminModule,
  type AdminRole,
} from "@/config/roles";
import type { SessionUser } from "@/types";

export function EmployeesModule({ currentUserId }: { currentUserId: string }) {
  const [items, setItems] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SessionUser | null>(null);
  const [role, setRole] = useState<AdminRole>("editor");
  const [permissions, setPermissions] = useState<AdminModule[]>([]);
  const [position, setPosition] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<SessionUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [superKey, setSuperKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keySaving, setKeySaving] = useState(false);
  const [keyMessage, setKeyMessage] = useState("");
  const [keyError, setKeyError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [data, keyRes] = await Promise.all([
        apiRequest<SessionUser[]>("/api/admin/employees"),
        apiRequest<{ adminKey: string }>("/api/admin/super-key"),
      ]);
      setItems(data);
      setSuperKey(keyRes.adminKey || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }

  function generateRandomKey() {
    const num = Math.floor(10000000 + Math.random() * 90000000);
    setSuperKey(String(num));
    setShowKey(true);
    setKeyMessage("");
    setKeyError("");
  }

  async function handleSaveSuperKey(e: React.FormEvent) {
    e.preventDefault();
    setKeyMessage("");
    setKeyError("");
    if (!/^\d{8}$/.test(superKey.trim())) {
      setKeyError("Super Admin Key must be exactly 8 digits.");
      return;
    }
    setKeySaving(true);
    try {
      const res = await apiRequest<{ adminKey: string }>("/api/admin/super-key", {
        method: "PUT",
        body: JSON.stringify({ adminKey: superKey.trim() }),
      });
      setSuperKey(res.adminKey);
      setKeyMessage("Super Admin Key updated successfully.");
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : "Failed to update key");
    } finally {
      setKeySaving(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, []);

  function openEdit(emp: SessionUser) {
    setEditing(emp);
    setRole(emp.role);
    setPermissions(emp.permissions || []);
    setPosition(emp.position);
    setIsActive(emp.isActive);
    setError("");
  }

  function handleRoleChange(nextRole: AdminRole) {
    setRole(nextRole);
    setPermissions([...DEFAULT_ROLE_PERMISSIONS[nextRole]]);
  }

  function togglePerm(mod: AdminModule) {
    setPermissions((prev) =>
      prev.includes(mod) ? prev.filter((p) => p !== mod) : [...prev, mod]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/api/admin/employees/${editing.id || (editing as unknown as { _id: string })._id}`, {
        method: "PATCH",
        body: JSON.stringify({ role, permissions, position, isActive }),
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const targetId =
        deleteTarget.id || (deleteTarget as unknown as { _id: string })._id;
      await apiRequest(`/api/admin/employees/${targetId}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Employee &amp; Role Management
        </h1>
        <p className="text-sm text-slate-500">
          Super Admin control over employee roles, granular module permissions, and account access.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Super Admin Key Management */}
      <form
        onSubmit={handleSaveSuperKey}
        className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Super Admin Key (8-Digit Verification Code)
              </h2>
              <p className="text-xs text-slate-500">
                Required for new admin registrations and login forgot-password verification.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                inputMode="numeric"
                pattern="\d{8}"
                maxLength={8}
                required
                value={superKey}
                onChange={(e) =>
                  setSuperKey(e.target.value.replace(/\D/g, "").slice(0, 8))
                }
                placeholder="8-digit key"
                className="w-40 rounded-xl border border-slate-300 pl-3 pr-9 py-2 text-sm font-mono tracking-widest focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide key" : "Show key"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={generateRandomKey}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Generate
            </button>

            <button
              type="submit"
              disabled={keySaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {keySaving ? "Saving..." : "Save Key"}
            </button>
          </div>
        </div>

        {keyMessage && (
          <p className="text-xs font-medium text-emerald-700">{keyMessage}</p>
        )}
        {keyError && (
          <p className="text-xs font-medium text-red-600">{keyError}</p>
        )}
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Modules</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Loading employees...
                  </td>
                </tr>
              ) : (
                items.map((emp) => {
                  const empId =
                    emp.id || (emp as unknown as { _id: string })._id;
                  const isSelf = empId === currentUserId;
                  return (
                    <tr key={empId} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {emp.avatarUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={emp.avatarUrl}
                              alt={emp.name}
                              className="h-9 w-9 rounded-full object-cover border border-emerald-600 shrink-0"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white shrink-0">
                              {emp.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {emp.name} {isSelf && "(You)"}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{emp.position}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                          <Shield className="h-3 w-3" />
                          {ROLE_LABELS[emp.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {emp.role === "super_admin"
                          ? "All Modules"
                          : `${emp.permissions?.length || 0} Modules`}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            emp.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {emp.isActive ? "Active" : "Revoked"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(emp)}
                              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(emp)}
                              className="rounded-lg p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Permissions: ${editing?.name}`}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Position
              </label>
              <input
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Account Active (uncheck to revoke access)
          </label>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">
              Permitted Dashboard Modules
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_ADMIN_MODULES.map((mod) => (
                <label
                  key={mod}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={role === "super_admin" || permissions.includes(mod)}
                    disabled={role === "super_admin"}
                    onChange={() => togglePerm(mod)}
                    className="h-3.5 w-3.5 accent-emerald-700"
                  />
                  <span className="capitalize">{mod.replace(/_/g, " ")}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              {saving ? "Saving..." : "Update Employee"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Employee Account"
        message={`Permanently remove "${deleteTarget?.name}" from admin access?`}
        loading={saving}
      />
    </div>
  );
}
