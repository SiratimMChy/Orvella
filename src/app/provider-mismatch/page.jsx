"use client";

import Link from "next/link";

export default function ProviderMismatchPage() {
  return (
    <div className="min-h-[80svh] flex items-center justify-center bg-gray-50 dark:bg-[#0B0C0F] p-4">
      <div className="bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm p-6 sm:p-8 max-w-sm w-full text-center">
        <h1 className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] mb-3">
          Provider Mismatch
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          This email is already registered with a different sign-in method.
          Please sign in using the same provider you used originally.
        </p>
        <Link
          href="/login"
          className="h-10 px-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold transition-all"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}
