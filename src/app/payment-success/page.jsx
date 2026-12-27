"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/layouts/Logo";

const formatCurrency = (amount, currency = "BDT") => {
  const num = Number(amount) || 0;
  const symbol = currency.toUpperCase() === "BDT" ? "৳" : `${currency.toUpperCase()} `;
  return `${symbol}${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

function PaymentSuccessContent() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      if (!sessionId) {
        router.replace("/cart");
        return;
      }

      try {
        const response = await fetch(
          `/api/verify-payment?session_id=${encodeURIComponent(sessionId)}`,
          { method: "POST" }
        );
        const data = await response.json();

        if (!active) return;

        if (
          response.ok &&
          (data.success || data.message === "Payment already processed")
        ) {
          setPaymentData(data);
          window.dispatchEvent(new Event("orvella:cart-updated"));
        } else {
          setErrorMessage(
            data?.details || data?.error || "We could not verify your payment."
          );
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        if (active) {
          setErrorMessage(
            "A network error occurred while verifying your payment."
          );
        }
      } finally {
        if (active) setIsProcessing(false);
      }
    };

    verifyPayment();
    return () => {
      active = false;
    };
  }, [sessionId, router]);

  if (isProcessing) {
    return (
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
  }

  if (errorMessage) {
    return (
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
              {errorMessage}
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
  }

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
        {/* Header */}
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

        {/* Heading */}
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

        {/* Customer & Payment Meta */}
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

        {/* Itemized Receipt Lines */}
        {items.length > 0 && (
          <div className="py-5 border-b border-gray-200 dark:border-white/10 print:border-gray-300">
            <div className="space-y-3">
              {items.map((item, idx) => {
                const variant = [
                  item.selectedColor ? `Color: ${item.selectedColor}` : "",
                  item.selectedSize ? `Size: ${item.selectedSize}` : "",
                ]
                  .filter(Boolean)
                  .join(" / ");
                const qty = Number(item.quantity) || 1;
                const price = Number(item.price) || 0;

                return (
                  <div
                    key={`${item.productId || idx}-${idx}`}
                    className="flex items-start justify-between gap-4 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white print:text-black leading-snug">
                        {item.title || "Orvella Product"}
                      </p>
                      <p className="text-[11.5px] text-gray-500 dark:text-gray-400 print:text-gray-600 mt-0.5">
                        Qty {qty}
                        {variant ? ` · ${variant}` : ""}
                      </p>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white print:text-black tabular-nums whitespace-nowrap">
                      {formatCurrency(price * qty, currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Totals */}
        <dl className="pt-4 pb-6 space-y-2 text-[13px]">
          {typeof receipt.subtotal === "number" && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-gray-500 dark:text-gray-400 print:text-gray-600">
                Subtotal
              </dt>
              <dd className="font-medium text-gray-900 dark:text-white print:text-black tabular-nums">
                {formatCurrency(receipt.subtotal, currency)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500 dark:text-gray-400 print:text-gray-600">
              Shipping
            </dt>
            <dd className="font-medium text-gray-900 dark:text-white print:text-black tabular-nums">
              {receipt.shippingCost > 0
                ? formatCurrency(receipt.shippingCost, currency)
                : "Free"}
            </dd>
          </div>
          {receipt.discount > 0 && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-gray-500 dark:text-gray-400 print:text-gray-600">
                Discount
              </dt>
              <dd className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                -{formatCurrency(receipt.discount, currency)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 pt-3 mt-2 border-t border-gray-900 dark:border-white/20 print:border-black">
            <dt className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400 print:text-gray-700">
              Total Paid
            </dt>
            <dd className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] print:text-black tracking-tight tabular-nums">
              {formatCurrency(receipt.totalPrice ?? 0, currency)}
            </dd>
          </div>
        </dl>

        {/* Actions */}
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
          <a
            href="mailto:support@orvella.com"
            className="font-semibold text-gray-800 dark:text-gray-200 print:text-black underline underline-offset-2"
          >
            support@orvella.com
          </a>
          . 7-day easy return policy.
        </p>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4">
          <div className="w-full max-w-[440px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 p-8">
            <p className="text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              Loading receipt...
            </p>
          </div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
