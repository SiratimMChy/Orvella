import React, { Suspense } from "react";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import Logo from "@/components/layouts/Logo";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Reset Password - Orvella",
  description: "Set a new password for your Orvella account.",
};

const ResetPasswordPage = () => {
  return (
    <div className="min-h-svh py-6 px-3 sm:px-4 flex flex-col items-center justify-center bg-gradient-to-b from-orange-50/40 via-white to-white dark:from-[#0B0C0F] dark:via-[#0B0C0F] dark:to-[#0B0C0F]">
      <div className="w-full max-w-[440px] mb-2.5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to store
        </Link>
      </div>

      <div className="w-full max-w-[440px] rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 shadow-[0_20px_54px_-22px_rgba(234,88,12,0.18)] p-5 sm:p-8 text-left">
        <div className="pb-5 mb-5 border-b border-gray-100 dark:border-white/10">
          <Logo className="h-8 w-auto" />
        </div>

        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[10.5px] font-bold uppercase tracking-wider mb-2">
          Security
        </span>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Set a new password
        </h1>
        <p className="text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
          Choose a strong password to finish securing your account.
        </p>

        <Suspense fallback={<p className="mt-5 text-xs text-gray-500">Loading...</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
