"use client";

import React from "react";
import Link from "next/link";
import { FiAlertCircle } from "react-icons/fi";
import { STATUS_META, STATUS_OPTIONS } from "@/lib/orderMeta";

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

export const StatusAndPaymentsCard = ({
  totalOrdersCount = 0,
  statusCounts = {},
  paymentBreakdown = [],
}) => (
  <section className="xl:col-span-4 space-y-4">
    <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5">
      <h2 className="text-sm font-extrabold text-gray-900 dark:text-white mb-4">
        Order Status
      </h2>
      {totalOrdersCount > 0 ? (
        <>
          <div className="h-2.5 w-full rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden flex gap-0.5 mb-4">
            {STATUS_OPTIONS.map((key) => {
              const count = statusCounts[key] || 0;
              return count ? (
                <span
                  key={key}
                  style={{ width: `${(count / totalOrdersCount) * 100}%` }}
                  className={`h-full ${STATUS_META[key].bar}`}
                />
              ) : null;
            })}
          </div>
          <dl className="space-y-2.5 text-xs">
            {STATUS_OPTIONS.map((key) => {
              const count = statusCounts[key] || 0;
              const pct = Math.round((count / totalOrdersCount) * 100);
              return (
                <div key={key} className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-2 font-medium text-gray-600 dark:text-gray-300">
                    <span className={`w-2 h-2 rounded-full ${STATUS_META[key].dot}`} />
                    {STATUS_META[key].label}
                  </dt>
                  <dd className="tabular-nums text-gray-900 dark:text-white font-bold">
                    {count} <span className="text-gray-400 font-medium">({pct}%)</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </>
      ) : (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          No orders recorded yet.
        </p>
      )}
    </div>

    <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5">
      <h2 className="text-sm font-extrabold text-gray-900 dark:text-white mb-3.5">
        Payment Methods
      </h2>
      <div className="space-y-3">
        {paymentBreakdown.map((item) => (
          <div key={item.method} className="flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 dark:text-gray-100">{item.label}</p>
              <p className="text-[11px] text-gray-400 tabular-nums">
                {item.count} {item.count === 1 ? "order" : "orders"}
              </p>
            </div>
            <p className="font-extrabold text-gray-900 dark:text-white tabular-nums shrink-0">
              {formatMoney(item.revenue)}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const CategoryAndStockRow = ({ categoryBreakdown = [], lowStockProducts = [] }) => {
  const maxCat = Math.max(1, ...categoryBreakdown.map((c) => Number(c.count) || 0));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <section className="xl:col-span-6 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5">
        <h2 className="text-sm font-extrabold text-gray-900 dark:text-white mb-4">
          Catalog by Category
        </h2>
        {categoryBreakdown.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">No categories yet.</p>
        ) : (
          <div className="space-y-3">
            {categoryBreakdown.map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">{cat.category}</span>
                  <span className="font-bold text-gray-900 dark:text-white tabular-nums">
                    {cat.count} {cat.count === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    style={{ width: `${Math.round((cat.count / maxCat) * 100)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="xl:col-span-6 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-extrabold text-gray-900 dark:text-white inline-flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
            Low Stock Watchlist
          </h2>
          <Link
            href="/add-product"
            className="text-xs font-semibold text-[#EA580C] dark:text-[#FB923C] hover:underline"
          >
            Restock
          </Link>
        </div>
        {lowStockProducts.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            All products have healthy stock levels (above 5 units).
          </p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">
            {lowStockProducts.map((product) => (
              <div key={product._id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{product.title}</p>
                  <p className="text-[11px] text-gray-400">{product.category || "Orvella"}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                    product.stock === 0
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                      : "bg-orange-50 text-[#C2410C] dark:bg-orange-500/15 dark:text-[#FB923C]"
                  }`}
                >
                  {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
