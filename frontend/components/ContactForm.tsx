"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Send } from "lucide-react";

const schema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(6, "Valid phone number is required"),
  subject: z.string().trim().min(3, "Subject is required"),
  productOrService: z.string().optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm({
  options,
  defaultProduct = "",
}: {
  options: string[];
  defaultProduct?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productOrService: defaultProduct,
      subject: defaultProduct ? `Inquiry regarding ${defaultProduct}` : "",
    },
  });

  async function onSubmit(values: FormValues) {
    setServerError("");
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to send inquiry");
      }
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not submit your message"
      );
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="text-lg font-bold text-emerald-900">
          Inquiry Received Successfully
        </h3>
        <p className="text-sm text-emerald-800 max-w-md mx-auto">
          Thank you for contacting Lions Elevator and Power Generation Limited. Our engineering sales desk will review your requirements and get back to you promptly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
          {serverError}
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        {...register("website")}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name *
          </label>
          <input
            {...register("fullName")}
            placeholder="Your full name"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
          {errors.fullName && (
            <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            {...register("email")}
            placeholder="you@company.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Phone Number *
          </label>
          <input
            {...register("phone")}
            placeholder="+880 1XXX-XXXXXX"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
          {errors.phone && (
            <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Product / Service (Optional)
          </label>
          <select
            {...register("productOrService")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-emerald-600 focus:outline-none"
          >
            <option value="">General Engineering Inquiry</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Subject *
        </label>
        <input
          {...register("subject")}
          placeholder="e.g., Passenger Lift Quotation / Solar Site Survey"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
        {errors.subject && (
          <p className="text-xs text-red-600 mt-1">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Project Details / Message *
        </label>
        <textarea
          rows={4}
          {...register("message")}
          placeholder="Share building floors, capacity, solar kWp, or substation kVA requirements..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
        {errors.message && (
          <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors"
      >
        <Send className="h-4 w-4" />
        {isSubmitting ? "Sending Inquiry..." : "Submit Inquiry"}
      </button>
    </form>
  );
}
