"use client";

import React from "react";

const formatCurrency = (amount, currency = "BDT") => {
  const num = Number(amount) || 0;
  const symbol = currency.toUpperCase() === "BDT" ? "৳" : `${currency.toUpperCase()} `;
  return `${symbol}${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

const ReceiptItemsSummary = ({ items, receipt, currency }) => (
  <>
    {items.length > 0 && (
      <div className="py-5 border-b border-gray-200 dark:border-white/10 print:border-gray-300 space-y-3">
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
    )}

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
  </>
);

export default ReceiptItemsSummary;
