"use client";

import React from "react";
import Link from "next/link";
import Logo from "@/components/layouts/Logo";

export const PaymentVerifyingCard = () => (
  <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4">
    <div className="w-full max-w-[440px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 p-8 text-left">
      <div className="pb-5 border-b border-gray-200 dark:border-white/10">
        <Logo className="h-6 w-auto" />
      </div>
      <div className="pt-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-2">
          Please Wait
        </p>
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Confirming your payment.
        </h1>
        <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-1.5">
          We are verifying the transaction and preparing your receipt.
        </p>
        <div className="mt-6 h-[2px] w-full bg-gray-100 dark:bg-white/10 overflow-hidden rounded-full">
          <div className="h-full w-2/5 bg-gradient-to-r from-[#F97316] to-[#EA580C] animate-pulse rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

export const PaymentErrorCard = ({ message }) => (
  <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4">
    <div className="w-full max-w-[440px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 p-6 sm:p-8 text-left">
      <div className="pb-5 border-b border-gray-200 dark:border-white/10">
        <Logo className="h-6 w-auto" />
      </div>
      <div className="py-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-2">
          Payment Issue
        </p>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Verification incomplete.
        </h1>
        <p className="text-[13px] text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
          {message}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-gray-200 dark:border-white/10">
        <Link
          href="/my-orders"
          className="mt-4 h-10 px-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold transition-all whitespace-nowrap"
        >
          Check Orders
        </Link>
        <Link
          href="/contact"
          className="mt-0 sm:mt-4 h-10 px-4 inline-flex items-center justify-center text-[13px] font-semibold text-gray-700 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] underline underline-offset-4 decoration-gray-300 dark:decoration-white/25 transition-colors whitespace-nowrap"
        >
          Contact Support
        </Link>
      </div>
    </div>
  </div>
);
