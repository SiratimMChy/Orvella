"use client";

import React from "react";
import Image from "next/image";
import { PIPELINE_STEPS, STATUS_META, formatMoney } from "@/lib/orderMeta";

const OrderItemsBreakdown = ({ order }) => {
  const stepIndex = PIPELINE_STEPS.indexOf(
    String(order.status || "confirmed").toLowerCase()
  );

  return (
    <>
      {order.status !== "cancelled" && (
        <div className="rounded-xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/10 p-4">
          <div className="grid grid-cols-4 gap-2">
            {PIPELINE_STEPS.map((step, idx) => {
              const reached = stepIndex >= idx;
              return (
                <div key={step} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      reached
                        ? "bg-gradient-to-r from-[#F97316] to-[#EA580C]"
                        : "bg-gray-200 dark:bg-white/10"
                    }`}
                  />
                  <p
                    className={`text-[10.5px] font-bold truncate ${
                      reached ? "text-gray-900 dark:text-white" : "text-gray-400"
                    }`}
                  >
                    {STATUS_META[step].label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="divide-y divide-gray-100 dark:divide-white/[0.08] border border-gray-200/80 dark:border-white/10 rounded-xl overflow-hidden">
        {(order.items || []).map((item, idx) => {
          const variant = [
            item.selectedColor ? `Color: ${item.selectedColor}` : "",
            item.selectedSize ? `Size: ${item.selectedSize}` : "",
          ]
            .filter(Boolean)
            .join(" / ");
          return (
            <div
              key={`${item.productId || item._id || idx}-${idx}`}
              className="flex items-center gap-3 p-3.5 bg-white dark:bg-[#14161B]"
            >
              {item.image && (
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/10 shrink-0">
                  <Image
                    src={item.image}
                    alt={item.title || "Product"}
                    fill
                    unoptimized={/^https?:\/\//i.test(item.image || "")}
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">
                  {item.title}
                </p>
                <p className="text-[11.5px] text-gray-500 dark:text-gray-400 mt-0.5">
                  Qty {item.quantity} &times; {formatMoney(item.price)}
                  {variant ? ` · ${variant}` : ""}
                </p>
              </div>
              <p className="text-[13px] font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
                {formatMoney((Number(item.price) || 0) * (Number(item.quantity) || 0))}
              </p>
            </div>
          );
        })}
      </div>

      <dl className="border-t border-gray-200 dark:border-white/10 pt-4 space-y-2 text-[13px]">
        <div className="flex justify-between">
          <dt className="text-gray-500 dark:text-gray-400">Subtotal</dt>
          <dd className="font-medium text-gray-900 dark:text-white tabular-nums">
            {formatMoney(order.subtotal ?? order.totalPrice)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500 dark:text-gray-400">Shipping</dt>
          <dd className="font-medium text-gray-900 dark:text-white tabular-nums">
            {order.shippingCost > 0 ? formatMoney(order.shippingCost) : "Free"}
          </dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Discount</dt>
            <dd className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              -{formatMoney(order.discount)}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-3 border-t border-gray-900/15 dark:border-white/15">
          <dt className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
            Total
          </dt>
          <dd className="text-xl font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums">
            {formatMoney(order.totalPrice)}
          </dd>
        </div>
      </dl>
    </>
  );
};

export default OrderItemsBreakdown;
