"use client";

import React from "react";
import Link from "next/link";
import Logo from "@/components/layouts/Logo";
import ReceiptItemsSummary from "./ReceiptItemsSummary";

const PaymentReceiptCard = ({ paymentData }) => {
  const receipt = paymentData?.receipt || {};
  const orderId = (receipt.orderId || paymentData?.orderId || "").slice(-8).toUpperCase();
  const txId = receipt.transactionId || paymentData?.transactionId || "";
  const currency = receipt.currency || "BDT";
  const items = Array.isArray(receipt.items) ? receipt.items : [];
  const orderDate = receipt.createdAt
    ? new Date(receipt.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="min-h-[80svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] print:bg-white flex items-center justify-center p-4 py-10 print:p-0">
      <div className="w-full max-w-[580px] bg-white dark:bg-[#14161B] print:bg-white rounded-xl print:rounded-none border border-gray-200 dark:border-white/10 print:border-0 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.22)] print:shadow-none p-6 sm:p-9 text-left">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-gray-200 dark:border-white/10 print:border-gray-300">
          <Logo className="h-6 w-auto" />
          <div className="text-right shrink-0">
            {orderId && (
              <p className="font-mono text-xs font-bold tracking-[0.1em] text-gray-900 dark:text-white print:text-black tabular-nums">
                #{orderId}
              </p>
            )}
            {orderDate && (
              <p className="text-[11px] text-gray-500 dark:text-gray-400 print:text-gray-600 mt-0.5">
                {orderDate}
              </p>
            )}
          </div>
        </div>

        <div className="py-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-2">
            Payment Confirmed
          </p>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-gray-900 dark:text-white print:text-black tracking-[-0.025em] leading-[1.15]">
            Thank you for your order.
          </h1>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 print:text-gray-600 mt-2 leading-relaxed">
            Your payment has been received and your order is being prepared
            {receipt.customerEmail ? (
              <>
                . A PDF receipt has been sent to{" "}
                <span className="font-semibold text-gray-900 dark:text-gray-100 print:text-black break-all">
                  {receipt.customerEmail}
                </span>
                .
              </>
            ) : (
              "."
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-t border-b border-gray-200 dark:border-white/10 print:border-gray-300 text-[12.5px]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-1.5">
              Billed To
            </p>
            <p className="font-semibold text-gray-900 dark:text-white print:text-black">
              {receipt.customerName || "Valued Customer"}
            </p>
            {receipt.shippingAddress && (
              <p className="text-gray-600 dark:text-gray-400 print:text-gray-700 mt-0.5 leading-relaxed">
                {receipt.shippingAddress}
              </p>
            )}
            {receipt.phone && (
              <p className="text-gray-600 dark:text-gray-400 print:text-gray-700 mt-0.5">
                {receipt.phone}
              </p>
            )}
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-1.5">
              Payment
            </p>
            <p className="font-semibold text-gray-900 dark:text-white print:text-black">
              {receipt.paymentMethod || "Stripe Card"}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-600 dark:text-emerald-400 mt-0.5">
              Paid
            </p>
            {txId && (
              <p className="font-mono text-[10.5px] text-gray-500 dark:text-gray-400 print:text-gray-600 mt-1 break-all">
                {txId}
              </p>
            )}
          </div>
        </div>

        <ReceiptItemsSummary items={items} receipt={receipt} currency={currency} />

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-5 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap"
          >
            Download PDF
          </button>
          <Link
            href="/my-orders"
            className="h-10 px-5 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-800 dark:text-gray-100 hover:border-[#EF7426] hover:text-[#EA580C] dark:hover:text-[#FB923C] text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            Track Order
          </Link>
          <Link
            href="/products"
            className="h-10 px-3 inline-flex items-center justify-center text-[13px] font-semibold text-gray-600 dark:text-gray-400 hover:text-[#EA580C] dark:hover:text-[#FB923C] underline underline-offset-4 decoration-gray-300 dark:decoration-white/25 transition-colors whitespace-nowrap sm:ml-auto"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-6 pt-4 border-t border-gray-200 dark:border-white/10 print:border-gray-300 text-[11px] text-gray-500 dark:text-gray-400 print:text-gray-600">
          Need help? Contact{" "}
          <a href="mailto:support@orvella.com" className="font-semibold text-gray-800 dark:text-gray-200 print:text-black underline underline-offset-2">
            support@orvella.com
          </a>
          . 7-day easy return policy.
        </p>
      </div>
    </div>
  );
};

export default PaymentReceiptCard;
