"use client";

import React from "react";
import Image from "next/image";
import {
  formatDate,
  formatMoney,
  getPaymentLabel,
  getStatusStyle,
} from "@/lib/orderMeta";

const MyOrderCard = ({ order, isLoading, onViewDetails, onCancel, onDelete }) => {
  const shortId = order._id.slice(-8).toUpperCase();
  const style = getStatusStyle(order.status);
  const canCancel = order.status === "confirmed" || order.status === "pending";
  const canDelete = canCancel || order.status === "cancelled";

  return (
    <article className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 p-4 sm:p-5 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-gray-100 dark:border-white/[0.08]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-extrabold text-gray-900 dark:text-white">
              #{shortId}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${style.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
              {style.label}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatDate(order.createdAt)} &middot; {getPaymentLabel(order)}{" "}
            ({String(order.paymentStatus || "unpaid").toUpperCase()})
          </p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
            Total
          </p>
          <p className="text-lg font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums leading-tight">
            {formatMoney(order.totalPrice)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto py-3.5">
        {order.items.slice(0, 4).map((item, idx) => (
          <div
            key={`${item.productId || item._id}-${idx}`}
            className="flex items-center gap-2.5 shrink-0 bg-gray-50/90 dark:bg-white/[0.04] border border-gray-100 dark:border-white/[0.06] rounded-xl p-2 pr-3"
          >
            {item.image && (
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-200 dark:bg-white/10 shrink-0">
                <Image
                  src={item.image}
                  alt={item.title || "Product"}
                  fill
                  unoptimized={/^https?:\/\//i.test(item.image || "")}
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate max-w-[130px]">
                {item.title}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Qty {item.quantity}
              </p>
            </div>
          </div>
        ))}
        {order.items.length > 4 && (
          <span className="shrink-0 text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-2">
            +{order.items.length - 4} more
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-gray-100 dark:border-white/[0.08]">
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[260px]">
          {[order.address, order.city].filter(Boolean).join(", ") ||
            `${order.items.length} ${order.items.length === 1 ? "item" : "items"}`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(order)}
            className="h-8 px-3.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-xs font-semibold text-gray-800 dark:text-gray-100 hover:border-[#EF7426] hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors cursor-pointer"
          >
            View Details
          </button>
          {canCancel && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onCancel(order._id, shortId)}
              className="h-8 px-3 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-orange-50 hover:text-[#C2410C] dark:hover:bg-orange-500/15 dark:hover:text-[#FB923C] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onDelete(order._id, shortId)}
              className="h-8 px-3 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default MyOrderCard;
