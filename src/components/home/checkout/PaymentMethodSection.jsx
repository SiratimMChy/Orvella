"use client";

import React from "react";

const PAYMENT_METHODS = [
  {
    value: "cod",
    title: "Cash on Delivery",
    desc: "Pay in cash when your order arrives.",
    tag: "Popular",
  },
  {
    value: "stripe",
    title: "Card Payment (Stripe)",
    desc: "Pay securely with credit or debit card.",
    tag: "Instant",
  },
];

const PaymentMethodSection = ({ paymentMethod, onChange }) => (
  <section className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5 sm:p-6">
    <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-4 pb-3 border-b border-gray-100 dark:border-white/[0.08]">
      Payment Method
    </h2>

    <div className="space-y-2.5">
      {PAYMENT_METHODS.map((method) => {
        const selected = paymentMethod === method.value;
        return (
          <label
            key={method.value}
            className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
              selected
                ? "border-[#EF7426] bg-orange-50/50 dark:bg-orange-500/10"
                : "border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/25"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={selected}
              onChange={onChange}
              className="mt-1 w-4 h-4 accent-[#EF7426] cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {method.title}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {method.tag}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {method.desc}
              </p>
            </div>
          </label>
        );
      })}
    </div>
  </section>
);

export default PaymentMethodSection;
