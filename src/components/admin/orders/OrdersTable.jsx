"use client";

import React from "react";
import { FiCheck, FiCopy, FiEye } from "react-icons/fi";
import OrvellaSelect from "@/components/ui/OrvellaSelect";
import {
  STATUS_META,
  STATUS_OPTIONS,
  formatDate,
  formatMoney,
  getPaymentLabel,
  getStatusStyle,
} from "@/lib/orderMeta";
import OrdersMobileCards from "./OrdersMobileCards";

const statusSelectOptions = STATUS_OPTIONS.map((status) => ({
  value: status,
  label: STATUS_META[status].label,
}));

const OrdersTable = ({
  orders,
  copiedId,
  updatingId,
  onCopyId,
  onStatusChange,
  onSelectOrder,
}) => (
  <>
    <div className="hidden lg:block bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-white/10 text-left">
            {["Order", "Customer", "Items", "Payment", "Total", "Status"].map((h) => (
              <th
                key={h}
                className="px-5 py-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-gray-400"
              >
                {h}
              </th>
            ))}
            <th className="px-5 py-3 text-right text-[10.5px] font-bold uppercase tracking-[0.12em] text-gray-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-white/[0.06]">
          {orders.map((order) => {
            const style = getStatusStyle(order.status);
            const shortId = order._id.slice(-8).toUpperCase();
            const customerName =
              order.userName || `${order.firstName} ${order.lastName}`.trim() || "Customer";
            return (
              <tr
                key={order._id}
                className="hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors"
              >
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onCopyId(shortId)}
                    title="Copy order ID"
                    className="inline-flex items-center gap-1.5 font-mono text-[13px] font-bold text-gray-900 dark:text-white hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors cursor-pointer"
                  >
                    #{shortId}
                    {copiedId === shortId ? (
                      <FiCheck className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <FiCopy className="w-3 h-3 opacity-35" />
                    )}
                  </button>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatDate(order.createdAt)}
                  </p>
                </td>
                <td className="px-5 py-3.5 min-w-[180px]">
                  <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate max-w-[200px]">
                    {customerName}
                  </p>
                  <p className="text-[11.5px] text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                    {order.userEmail || order.email}
                  </p>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-[13px] font-semibold text-gray-700 dark:text-gray-300 tabular-nums">
                  {order.items?.length || 0}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <p className="text-[12.5px] font-medium text-gray-700 dark:text-gray-300">
                    {getPaymentLabel(order)}
                  </p>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                      String(order.paymentStatus).toLowerCase() === "paid"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-gray-400"
                    }`}
                  >
                    {order.paymentStatus || "unpaid"}
                  </p>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-[13.5px] font-extrabold text-gray-900 dark:text-white tabular-nums">
                  {formatMoney(order.totalPrice)}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${style.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {style.label}
                  </span>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <OrvellaSelect
                      size="sm"
                      align="right"
                      value={String(order.status || "confirmed").toLowerCase()}
                      onChange={(val) => {
                        if (val && updatingId !== order._id) onStatusChange(order._id, val);
                      }}
                      ariaLabel={`Update status for order ${shortId}`}
                      options={statusSelectOptions}
                      className="w-32"
                    />
                    <button
                      type="button"
                      onClick={() => onSelectOrder(order)}
                      aria-label={`View order ${shortId}`}
                      className="h-8 w-8 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-600 dark:text-gray-300 hover:border-[#EF7426] hover:text-[#EA580C] dark:hover:text-[#FB923C] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FiEye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    <OrdersMobileCards
      orders={orders}
      updatingId={updatingId}
      onStatusChange={onStatusChange}
      onSelectOrder={onSelectOrder}
    />
  </>
);

export default OrdersTable;
