"use client";

import React from "react";
import { FiX } from "react-icons/fi";
import OrvellaSelect from "@/components/ui/OrvellaSelect";
import {
  STATUS_META,
  STATUS_OPTIONS,
  formatDate,
  formatTime,
  getPaymentLabel,
  getStatusStyle,
} from "@/lib/orderMeta";
import OrderItemsBreakdown from "./OrderItemsBreakdown";

const statusSelectOptions = STATUS_OPTIONS.map((status) => ({
  value: status,
  label: STATUS_META[status].label,
}));

const OrderDetailsModal = ({ order, updatingId, onStatusChange, onClose }) => {
  if (!order) return null;
  const statusStyle = getStatusStyle(order.status);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90svh] overflow-y-auto bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200 dark:border-white/10 shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white dark:bg-[#14161B] border-b border-gray-200 dark:border-white/10">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#EA580C] dark:text-[#FB923C]">
              Order Details
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <h2 className="font-mono text-lg font-extrabold text-gray-900 dark:text-white">
                #{order._id.slice(-8).toUpperCase()}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${statusStyle.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                {statusStyle.label}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close order details"
            onClick={onClose}
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div className="rounded-xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/10 p-4 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-2">
                Customer
              </p>
              <p className="font-bold text-gray-900 dark:text-white">
                {order.userName || `${order.firstName} ${order.lastName}`.trim() || "Customer"}
              </p>
              <p className="text-gray-600 dark:text-gray-400 break-all">
                {order.userEmail || order.email || "—"}
              </p>
              {order.phone && <p className="text-gray-600 dark:text-gray-400">{order.phone}</p>}
              {(order.address || order.city) && (
                <p className="text-gray-600 dark:text-gray-400 pt-1 leading-relaxed">
                  {[order.address, order.city, order.postalCode].filter(Boolean).join(", ")}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/10 p-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-2">
                Payment &amp; Fulfillment
              </p>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 dark:text-gray-400">Date</span>
                <span className="font-semibold text-gray-900 dark:text-white text-right">
                  {formatDate(order.createdAt)} {formatTime(order.createdAt)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 dark:text-gray-400">Method</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {getPaymentLabel(order)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 dark:text-gray-400">Payment</span>
                <span
                  className={`font-bold uppercase text-[11px] ${
                    String(order.paymentStatus).toLowerCase() === "paid"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-[#EA580C] dark:text-[#FB923C]"
                  }`}
                >
                  {order.paymentStatus || "unpaid"}
                </span>
              </div>
              {order.transactionId && (
                <p className="font-mono text-[10.5px] text-gray-500 dark:text-gray-400 break-all pt-1">
                  {order.transactionId}
                </p>
              )}
            </div>
          </div>

          {order.specialInstructions && (
            <div className="rounded-xl border border-orange-200/80 dark:border-orange-500/25 bg-orange-50/60 dark:bg-orange-500/10 px-4 py-3 text-xs text-gray-800 dark:text-orange-100">
              <span className="font-bold uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C] mr-1.5">
                Note:
              </span>
              {order.specialInstructions}
            </div>
          )}

          <OrderItemsBreakdown order={order} />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-gray-200 dark:border-white/10">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              Update status
            </span>
            <div className="flex items-center gap-2">
              <OrvellaSelect
                size="sm"
                align="right"
                value={String(order.status || "confirmed").toLowerCase()}
                onChange={(val) => {
                  if (val && updatingId !== order._id) onStatusChange(order._id, val);
                }}
                ariaLabel="Change selected order status"
                options={statusSelectOptions}
                className="w-36"
              />
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-4 rounded-lg border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;
