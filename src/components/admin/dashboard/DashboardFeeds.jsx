"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { formatDate, formatMoney, getStatusStyle } from "@/lib/orderMeta";

const DashboardFeeds = ({ recentOrders = [], topProducts = [] }) => (
  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
    <section className="xl:col-span-7 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/[0.08]">
        <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">
          Recent Orders
        </h2>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] dark:text-[#FB923C] hover:underline"
        >
          All orders
          <FiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {recentOrders.length === 0 ? (
        <p className="px-5 py-10 text-center text-xs text-gray-500 dark:text-gray-400">
          No recent orders yet.
        </p>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">
          {recentOrders.map((order) => {
            const style = getStatusStyle(order.status);
            return (
              <div
                key={order._id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-gray-900 dark:text-white">
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {order.customerName} &middot; {formatDate(order.createdAt)}
                  </p>
                </div>
                <p className="text-sm font-extrabold text-gray-900 dark:text-white tabular-nums shrink-0">
                  {formatMoney(order.totalPrice)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>

    <section className="xl:col-span-5 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/[0.08]">
        <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">
          Top Sellers
        </h2>
        <Link
          href="/add-product"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] dark:text-[#FB923C] hover:underline"
        >
          Catalog
          <FiArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {topProducts.length === 0 ? (
        <p className="px-5 py-10 text-center text-xs text-gray-500 dark:text-gray-400">
          No product sales data yet.
        </p>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">
          {topProducts.map((product) => (
            <div key={product._id} className="flex items-center gap-3 px-5 py-3">
              <div className="relative w-12 h-9 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#1C1F26] shrink-0">
                {product.image && (
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    sizes="48px"
                    unoptimized={/^https?:\/\//i.test(product.image || "")}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">
                  {product.title}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {product.category || "Orvella"} &middot; {product.sold} sold
                </p>
              </div>
              <p className="text-xs font-extrabold text-gray-900 dark:text-white tabular-nums shrink-0">
                {formatMoney(product.price)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  </div>
);

export default DashboardFeeds;
