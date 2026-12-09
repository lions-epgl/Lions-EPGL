"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, KeyRound, UserPlus } from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";

const step1Schema = z
  .object({
    name: z.string().trim().min(2, "Full name is required"),
    phone: z.string().trim().min(6, "Phone number is required"),
    email: z.string().trim().email("Valid email is required"),
    position: z.string().trim().min(2, "Position is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type Step1Values = z.infer<typeof step1Schema>;

export default function AdminRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Step1Values | null>(null);
  const [digits, setDigits] = useState<string[]>(Array(8).fill(""));
  const [serverError, setServerError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Step1Values>({
    resolver: zodResolver(step1Schema),
  });

  useEffect(() => {
    if (step !== 2) return;
    const t = setTimeout(() => inputRefs.current[0]?.focus(), 50);
    return () => clearTimeout(t);
  }, [step]);

  async function onContinue(values: Step1Values) {
    setServerError("");
    try {
      await apiRequest("/api/auth/register/precheck", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setFormData(values);
      setStep(2);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Validation failed");
    }
  }

  function handleDigitChange(idx: number, val: string) {
    const clean = val.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 8 && idx + i < 8; i++) {
        next[idx + i] = clean[i] || "";
      }
      setDigits(next);
      const focusIdx = Math.min(7, idx + clean.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (idx < 7) {
      inputRefs.current[idx + 1]?.focus();
    }
  }

  function handleDigitKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  }

  async function handleVerifyKey(e: React.FormEvent) {
    e.preventDefault();
    if (!formData) return;

    const adminKey = digits.join("");
    if (adminKey.length !== 8) {
      setServerError("Please enter all 8 digits of the Admin Registration Key.");
      return;
    }

    setServerError("");
    setVerifying(true);
    try {
      await apiRequest("/api/auth/register/verify", {
        method: "POST",
        body: JSON.stringify({ ...formData, adminKey }),
      });
      setStep(3);
      setTimeout(() => router.push("/admin/login"), 2000);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Admin Key verification failed"
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-md">
            {step === 2 ? (
              <KeyRound className="h-6 w-6" />
            ) : step === 3 ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <UserPlus className="h-6 w-6" />
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {step === 1 && "Employee Account Registration"}
            {step === 2 && "8-Digit Admin Key Verification"}
            {step === 3 && "Registration Complete"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {step === 1 &&
              "Enter your official employee details to proceed to verification."}
            {step === 2 &&
              "Enter the 8-digit Admin Key provided by your Super Admin."}
            {step === 3 &&
              "Your account has been verified. Redirecting to login..."}
          </p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {serverError}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSubmit(onContinue)} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  {...register("name")}
                  placeholder="Engr. Hasan Mahmud"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.name && (
                  <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  {...register("phone")}
                  placeholder="+880 1711-000000"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="employee@lionsepgl.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Position / Designation *
                </label>
                <input
                  {...register("position")}
                  placeholder="Content Coordinator"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.position && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.position.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  {...register("password")}
                  placeholder="Min. 8 characters"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  {...register("confirmPassword")}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors mt-2"
            >
              {isSubmitting ? "Validating..." : "Continue to Admin Key Verification"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyKey} className="space-y-5">
            <div className="flex justify-center gap-1.5 sm:gap-2">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  aria-label={`Admin Key digit ${idx + 1}`}
                  className="h-12 w-9 sm:w-11 rounded-xl border-2 border-slate-300 text-center text-lg font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setServerError("");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={verifying}
                className="flex-1 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors"
              >
                {verifying ? "Verifying Key..." : "Verify & Complete Registration"}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="text-center py-4 space-y-3">
            <p className="text-sm text-emerald-800 font-medium">
              Welcome to Lions Elevator and Power Generation Limited!
            </p>
            <Link
              href="/admin/login"
              className="inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Proceed to Sign In
            </Link>
          </div>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-600">
            Already registered?{" "}
            <Link
              href="/admin/login"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
