"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{ reset: boolean; message: string }>(
        "/api/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email, password, confirmPassword, adminKey }),
        }
      );
      setMessage(res.message);
      setPassword("");
      setConfirmPassword("");
      setAdminKey("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Forgot Password</h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter your admin email, new password, and verify with the 8-digit Super Admin Key.
          </p>
        </div>

        {message && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 space-y-2">
            <p>{message}</p>
            <Link
              href="/admin/login"
              className="inline-block font-bold text-emerald-800 underline"
            >
              Go to Sign In &rarr;
            </Link>
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Admin Login Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@lionsepgl.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Super Admin Key Verification *
            </label>
            <input
              type="password"
              inputMode="numeric"
              pattern="\d{8}"
              maxLength={8}
              required
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="Enter 8-digit Super Admin Key"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tracking-widest focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Verifying & Resetting..." : "Verify Key & Reset Password"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/admin/login"
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            &larr; Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
