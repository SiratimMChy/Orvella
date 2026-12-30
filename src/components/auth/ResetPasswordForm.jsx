"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FiArrowLeft, FiCheckCircle, FiLoader, FiLock } from "react-icons/fi";
import { resetPasswordWithToken } from "@/actions/server/passwordReset";
import { validatePassword } from "./authValidation";

const ResetPasswordForm = () => {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const email = params.get("email") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  if (!token || !email) {
    return (
      <div className="mt-5 space-y-4">
        <div
          role="alert"
          className="rounded-xl border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-500/10 p-4 text-xs sm:text-[13px] text-[#C2410C] dark:text-[#FDBA74] leading-relaxed"
        >
          This password reset link is incomplete or invalid. Please request a fresh link.
        </div>
        <Link
          href="/forgot-password"
          className="w-full h-10 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const pwdError = validatePassword(password);
    if (pwdError) {
      setStatus({ type: "error", message: pwdError });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match." });
      return;
    }

    setLoading(true);
    setStatus({ type: "", message: "" });
    try {
      const res = await resetPasswordWithToken({ email, token, password });
      if (res?.success) {
        setStatus({ type: "success", message: res.message });
      } else {
        setStatus({
          type: "error",
          message: res?.message || "Could not reset password. Please try again.",
        });
      }
    } catch {
      setStatus({ type: "error", message: "A network error occurred. Please try again." });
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
            {status.message}
          </p>
        </div>
        <Link
          href="/login"
          className="w-full h-10 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all"
        >
          Sign In with New Password
        </Link>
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
        <label htmlFor="reset-password" className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
          New Password
        </label>
        <div className="relative">
          <FiLock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="reset-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            className="w-full h-10 pl-9 pr-10 text-sm font-medium text-gray-900 bg-gray-50/60 focus:bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400 dark:bg-white/[0.05] dark:focus:bg-white/[0.08] dark:border-white/15 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#EA580C]"
          >
            {showPassword ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
          </button>
        </div>
        <p className="text-[11px] font-medium text-gray-500 mt-1">
          6+ characters with uppercase &amp; lowercase letters.
        </p>
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
          Confirm New Password
        </label>
        <div className="relative">
          <FiLock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="reset-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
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
        {loading ? "Updating..." : "Update Password"}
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

export default ResetPasswordForm;
