"use client";

import React from "react";
import Link from "next/link";
import Logo from "../../layouts/Logo";

const OrderConfirmedModal = ({ confirmedOrder }) => {
  if (!confirmedOrder) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-confirmed-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[440px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.5)] p-6 sm:p-8 text-left">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-gray-200 dark:border-white/10">
          <Logo className="h-6 w-auto" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-gray-500 dark:text-gray-400 shrink-0 tabular-nums">
            #{confirmedOrder.orderId}
          </span>
        </div>

        <div className="py-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-2">
            Order Confirmed
          </p>
          <h2
            id="order-confirmed-title"
            className="text-2xl sm:text-[26px] font-extrabold text-gray-900 dark:text-white tracking-[-0.025em] leading-[1.15]"
          >
            Thank you for your order.
          </h2>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 mt-2.5 leading-relaxed">
            We&apos;re preparing your pieces for dispatch
            {confirmedOrder.email ? (
              <>
                {" "}and sent your receipt to{" "}
                <span className="font-semibold text-gray-900 dark:text-gray-100 break-all">
                  {confirmedOrder.email}
                </span>
                .
              </>
            ) : (
              "."
            )}
          </p>
        </div>

        <dl className="border-t border-b border-gray-200 dark:border-white/10 py-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500 dark:text-gray-400">Payment</dt>
            <dd className="font-semibold text-gray-900 dark:text-white">
              {confirmedOrder.paymentMethod}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500 dark:text-gray-400">Items</dt>
            <dd className="font-semibold text-gray-900 dark:text-white tabular-nums">
              {confirmedOrder.itemCount}{" "}
              {confirmedOrder.itemCount === 1 ? "piece" : "pieces"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500 dark:text-gray-400">Delivery</dt>
            <dd className="font-semibold text-gray-900 dark:text-white">
              2–5 business days
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between gap-4 pt-4 pb-6">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
            Total
          </span>
          <span className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] tracking-tight tabular-nums">
            ৳{confirmedOrder.total.toLocaleString()}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <Link
            href="/my-orders"
            className="h-10 px-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold transition-all whitespace-nowrap"
          >
            Track Order
          </Link>
          <Link
            href="/products"
            className="h-10 px-4 inline-flex items-center justify-center text-[13px] font-semibold text-gray-700 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] underline underline-offset-4 decoration-gray-300 dark:decoration-white/25 hover:decoration-[#EA580C] transition-colors whitespace-nowrap"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmedModal;
