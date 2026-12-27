"use client";

import React from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/orderMeta";
import RevenueChart from "./dashboard/RevenueChart";
import DashboardFeeds from "./dashboard/DashboardFeeds";
import {
  CategoryAndStockRow,
  StatusAndPaymentsCard,
} from "./dashboard/AnalyticsWidgets";

const DashboardAnalytics = ({
  stats = {},
  statusCounts = {},
  revenueSeries = {},
  paymentBreakdown = [],
  categoryBreakdown = [],
  topProducts = [],
  lowStockProducts = [],
  recentOrders = [],
}) => {
  const kpis = [
    {
      label: "Total Revenue",
      value: formatMoney(stats.totalRevenue),
      sub: `Avg. order ${formatMoney(stats.avgOrderValue)}`,
      accent: true,
    },
    {
      label: "Total Orders",
      value: stats.totalOrders || 0,
      sub: `${stats.deliveredRate || 0}% delivered`,
    },
    {
      label: "Products",
      value: stats.totalProducts || 0,
      sub: `${stats.lowStockCount || 0} low / out of stock`,
      warn: stats.lowStockCount > 0,
    },
    {
      label: "Customers",
      value: stats.totalCustomers || 0,
      sub:
        stats.paidRevenue > 0
          ? `${formatMoney(stats.paidRevenue)} prepaid`
          : "All registered users",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-1">
            Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.025em]">
            Analytics
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Live snapshot of revenue, orders, customers, and catalog health.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/orders"
            className="h-9 px-3.5 inline-flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#14161B] hover:border-[#EF7426] hover:text-[#EA580C] dark:hover:text-[#FB923C] text-xs font-semibold text-gray-700 dark:text-gray-200 transition-colors"
          >
            View Orders
          </Link>
          <Link
            href="/add-product"
            className="h-9 px-3.5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-all"
          >
            Manage Products
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-4 sm:p-5"
          >
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-gray-400">
              {kpi.label}
            </p>
            <p
              className={`text-xl sm:text-2xl font-extrabold mt-1.5 tabular-nums ${
                kpi.accent
                  ? "text-[#EA580C] dark:text-[#FB923C]"
                  : "text-gray-900 dark:text-white"
              }`}
            >
              {kpi.value}
            </p>
            <p
              className={`text-[11.5px] mt-1 tabular-nums ${
                kpi.warn
                  ? "text-[#EA580C] dark:text-[#FB923C] font-semibold"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <RevenueChart revenueSeries={revenueSeries} />
        <StatusAndPaymentsCard
          totalOrdersCount={Number(stats.totalOrders) || 0}
          statusCounts={statusCounts}
          paymentBreakdown={paymentBreakdown}
        />
      </div>

      <DashboardFeeds recentOrders={recentOrders} topProducts={topProducts} />

      <CategoryAndStockRow
        categoryBreakdown={categoryBreakdown}
        lowStockProducts={lowStockProducts}
      />
    </div>
  );
};

export default DashboardAnalytics;
