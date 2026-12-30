"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiCheckCircle, FiLoader, FiMail } from "react-icons/fi";
import { requestPasswordReset } from "@/actions/server/passwordReset";

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await requestPasswordReset(email);
      if (res?.success) {
        setStatus({ type: "success", message: res.message });
        setEmail("");
      } else {
        setStatus({
          type: "error",
          message: res?.message || "Could not send reset link. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "A network error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (status.type === "success") {
    return (
      <div className="mt-5 space-y-4">
        <div
          role="status"
          className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/70 dark:bg-emerald-500/10 p-4 flex items-start gap-3"
        >
          <FiCheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-[13px] text-gray-700 dark:text-gray-200 leading-relaxed">
            {status.message} Check your inbox and spam folder. Reset links usually arrive within a minute and stay valid for 30 minutes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/login"
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
          <button
            type="button"
            onClick={() => setStatus({ type: "", message: "" })}
            className="flex-1 h-10 rounded-xl border border-gray-200 dark:border-white/15 text-[13px] font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            Send Another Link
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
      {status.type === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
        >
          {status.message}
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"
        >
          Email Address
        </label>
        <div className="relative">
          <FiMail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-10 pl-9 pr-3.5 text-sm font-medium text-gray-900 bg-gray-50/60 focus:bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400 dark:bg-white/[0.05] dark:focus:bg-white/[0.08] dark:border-white/15 dark:text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 disabled:opacity-60 transition-all cursor-pointer"
      >
        {loading && <FiLoader className="w-4 h-4 animate-spin" />}
        {loading ? "Sending Link..." : "Send Reset Link"}
      </button>

      <div className="pt-1 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </form>
  );
};

export default ForgotPasswordForm;
