"use client";

import React from "react";
import Image from "next/image";

const CheckoutOrderSummary = ({
  cartItems,
  totalItems,
  subtotal,
  shippingCost,
  discount,
  total,
  paymentMethod,
  isProcessing,
  isLoadingStripe,
}) => (
  <aside className="lg:col-span-5">
    <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5 sm:p-6 lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-2 pb-4 mb-4 border-b border-gray-100 dark:border-white/[0.08]">
        <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
          Order Summary
        </h2>
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
          {totalItems} {totalItems === 1 ? "piece" : "pieces"}
        </span>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-5">
        {cartItems.map((item) => (
          <div key={item._id} className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#1C1F26] shrink-0">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="56px"
                unoptimized={/^https?:\/\//i.test(item.image || "")}
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">
                {item.title}
              </p>
              <p className="text-[11.5px] text-gray-500 dark:text-gray-400 mt-0.5">
                Qty {item.quantity}
                {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                {item.selectedSize ? ` · ${item.selectedSize}` : ""}
              </p>
            </div>
            <p className="text-[13px] font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
              ৳{(item.price * item.quantity).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <dl className="border-t border-gray-100 dark:border-white/[0.08] pt-4 space-y-2 text-[13px]">
        <div className="flex justify-between">
          <dt className="text-gray-500 dark:text-gray-400">Subtotal</dt>
          <dd className="font-semibold text-gray-900 dark:text-white tabular-nums">
            ৳{subtotal.toLocaleString()}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500 dark:text-gray-400">Shipping</dt>
          <dd
            className={`font-semibold tabular-nums ${
              shippingCost === 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-gray-900 dark:text-white"
            }`}
          >
            {shippingCost === 0 ? "Free" : `৳${shippingCost}`}
          </dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Discount (5%)</dt>
            <dd className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              -৳{discount.toLocaleString()}
            </dd>
          </div>
        )}
      </dl>

      {subtotal < 5000 && (
        <p className="mt-3 rounded-xl bg-orange-50/70 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/20 px-3 py-2 text-xs font-semibold text-[#C2410C] dark:text-[#FDBA74]">
          Add ৳{(5000 - subtotal).toLocaleString()} more for free shipping.
        </p>
      )}

      {subtotal >= 10000 && (
        <p className="mt-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          You saved ৳{discount.toLocaleString()} with the 5% order discount.
        </p>
      )}

      <div className="flex items-baseline justify-between gap-4 pt-4 mt-4 border-t border-gray-900/15 dark:border-white/15">
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
          Total
        </span>
        <span className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums">
          ৳{total.toLocaleString()}
        </span>
      </div>

      <button
        type="submit"
        disabled={isProcessing || isLoadingStripe}
        className="mt-5 w-full h-11 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
      >
        {isLoadingStripe
          ? "Redirecting to Stripe..."
          : isProcessing
          ? "Placing Order..."
          : paymentMethod === "stripe"
          ? `Pay ৳${total.toLocaleString()} with Card`
          : `Place Order — ৳${total.toLocaleString()}`}
      </button>

      <p className="mt-4 pt-4 border-t border-gray-100 dark:border-white/[0.08] text-[11.5px] text-gray-500 dark:text-gray-400 leading-relaxed">
        Nationwide delivery in 2–5 business days. 7-day easy returns on unworn items.
      </p>
    </div>
  </aside>
);

export default CheckoutOrderSummary;
