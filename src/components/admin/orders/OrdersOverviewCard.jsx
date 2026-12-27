"use client";

import React from "react";
import { FiPackage } from "react-icons/fi";
import { STATUS_META, STATUS_OPTIONS, formatMoney } from "@/lib/orderMeta";

const OrdersOverviewCard = ({ counts, totalRevenue }) => (
  <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-4 sm:p-5 space-y-4">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 lg:divide-x lg:divide-gray-100 dark:lg:divide-white/[0.08]">
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400">
          Active Revenue
        </p>
        <p className="text-xl sm:text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] mt-1 tabular-nums">
          {formatMoney(totalRevenue)}
        </p>
      </div>
      <div className="lg:pl-6">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400">
          In Progress
        </p>
        <p className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mt-1 tabular-nums">
          {counts.confirmed + counts.processing + counts.shipped}
        </p>
      </div>
      <div className="lg:pl-6">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400">
          Delivered
        </p>
        <p className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mt-1 tabular-nums">
          {counts.delivered}
        </p>
      </div>
      <div className="lg:pl-6">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400">
          Cancelled
        </p>
        <p className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mt-1 tabular-nums">
          {counts.cancelled}
        </p>
      </div>
    </div>

    {counts.all > 0 && (
      <div className="pt-3 border-t border-gray-100 dark:border-white/[0.08]">
        <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden flex gap-0.5">
          {STATUS_OPTIONS.map((key) => {
            const pct = (counts[key] / counts.all) * 100;
            return pct > 0 ? (
              <span
                key={key}
                style={{ width: `${pct}%` }}
                className={`h-full ${STATUS_META[key].bar}`}
              />
            ) : null;
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-gray-500 dark:text-gray-400">
          {STATUS_OPTIONS.map((key) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${STATUS_META[key].dot}`} />
              {STATUS_META[key].label}{" "}
              <strong className="text-gray-800 dark:text-gray-200 tabular-nums">
                {counts[key]}
              </strong>
            </span>
          ))}
        </div>
      </div>
    )}
  </div>
);

export const OrdersEmptyState = () => (
  <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 py-14 px-4 text-center">
    <FiPackage className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
    <h3 className="text-base font-bold text-gray-900 dark:text-white">No matching orders</h3>
    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
      Try another status filter or clear your search query.
    </p>
  </div>
);

export default OrdersOverviewCard;
