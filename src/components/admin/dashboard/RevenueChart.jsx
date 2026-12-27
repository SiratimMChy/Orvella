"use client";

import React, { useState } from "react";

const RANGE_OPTIONS = [
  { key: "14d", shortLabel: "14D", title: "Last 14 Days" },
  { key: "4m", shortLabel: "4M", title: "Last 4 Months" },
  { key: "6m", shortLabel: "6M", title: "Last 6 Months" },
  { key: "1y", shortLabel: "1Y", title: "Last 1 Year" },
];

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const RevenueChart = ({ revenueSeries = {} }) => {
  const [range, setRange] = useState("1y");
  const activeRange =
    RANGE_OPTIONS.find((opt) => opt.key === range) || RANGE_OPTIONS[3];
  const chartData = Array.isArray(revenueSeries[range])
    ? revenueSeries[range]
    : [];
  const periodRevenue = chartData.reduce(
    (sum, item) => sum + (Number(item.revenue) || 0),
    0
  );
  const periodOrders = chartData.reduce(
    (sum, item) => sum + (Number(item.orders) || 0),
    0
  );
  const maxBar = Math.max(1, ...chartData.map((d) => Number(d.revenue) || 0));

  return (
    <section className="xl:col-span-8 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">
            Revenue — {activeRange.title}
          </h2>
          <p className="text-[11.5px] text-gray-500 dark:text-gray-400 mt-0.5 tabular-nums">
            <span className="font-bold text-[#EA580C] dark:text-[#FB923C]">
              {formatMoney(periodRevenue)}
            </span>{" "}
            across {periodOrders} {periodOrders === 1 ? "order" : "orders"} (excludes cancelled)
          </p>
        </div>

        <div
          role="group"
          aria-label="Revenue timeframe"
          className="inline-flex items-center p-0.5 rounded-xl bg-gray-100 dark:bg-white/[0.06] border border-gray-200/70 dark:border-white/10 w-fit shrink-0"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(opt.key)}
                className={`h-7 px-2.5 sm:px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-xs"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {opt.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-[190px] flex items-end gap-1.5 sm:gap-2.5 pt-6">
        {chartData.map((point) => {
          const value = Number(point.revenue) || 0;
          const heightPct =
            value > 0 ? Math.max(8, Math.round((value / maxBar) * 100)) : 2;
          return (
            <div
              key={point.key}
              className="group relative flex-1 flex flex-col items-center justify-end h-full min-w-0"
            >
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-lg bg-[#0F1114] dark:bg-white text-white dark:text-[#0F1114] px-2 py-1 text-[10px] font-bold shadow-md tabular-nums">
                {formatMoney(value)} ({point.orders})
              </div>
              <div className="w-full flex items-end h-[140px]">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    value > 0
                      ? "bg-gradient-to-t from-[#EA580C] to-[#FB923C] group-hover:from-[#C2410C] group-hover:to-[#F97316]"
                      : "bg-gray-100 dark:bg-white/[0.06]"
                  }`}
                />
              </div>
              <span className="mt-2 text-[9px] sm:text-[10px] font-semibold text-gray-400 truncate max-w-full">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default RevenueChart;
