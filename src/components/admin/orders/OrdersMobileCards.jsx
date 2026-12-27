"use client";

import React from "react";
import OrvellaSelect from "@/components/ui/OrvellaSelect";
import {
  STATUS_META,
  STATUS_OPTIONS,
  formatDate,
  formatMoney,
  getPaymentLabel,
  getStatusStyle,
} from "@/lib/orderMeta";

const statusSelectOptions = STATUS_OPTIONS.map((status) => ({
  value: status,
  label: STATUS_META[status].label,
}));

const OrdersMobileCards = ({ orders, updatingId, onStatusChange, onSelectOrder }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
    {orders.map((order) => {
      const style = getStatusStyle(order.status);
      const shortId = order._id.slice(-8).toUpperCase();
      return (
        <div
          key={order._id}
          className="bg-white dark:bg-[#14161B] rounded-xl border border-gray-200/80 dark:border-white/10 p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-gray-900 dark:text-white">
                #{shortId}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                {formatDate(order.createdAt)} &middot; {getPaymentLabel(order)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10.5px] font-bold shrink-0 ${style.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
              {style.label}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white truncate">
                {order.userName || "Customer"}
              </p>
              <p className="text-gray-500 dark:text-gray-400 truncate">
                {order.items?.length || 0} {order.items?.length === 1 ? "item" : "items"}
              </p>
            </div>
            <p className="text-base font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums shrink-0">
              {formatMoney(order.totalPrice)}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-white/10">
            <OrvellaSelect
              size="sm"
              value={String(order.status || "confirmed").toLowerCase()}
              onChange={(val) => {
                if (val && updatingId !== order._id) onStatusChange(order._id, val);
              }}
              ariaLabel={`Update status for order ${shortId}`}
              options={statusSelectOptions}
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => onSelectOrder(order)}
              className="h-8 px-3 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      );
    })}
  </div>
);

export default OrdersMobileCards;
