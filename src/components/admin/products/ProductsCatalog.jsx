"use client";

import React from "react";
import Image from "next/image";
import { FiEdit2, FiEye, FiImage, FiTrash2 } from "react-icons/fi";
import ProductsGrid from "./ProductsGrid";

const calcPrice = (price, discount) =>
  (Number(price) || 0) - ((Number(price) || 0) * (Number(discount) || 0)) / 100;

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const ProductsCatalog = ({
  products,
  layoutMode,
  isLoading,
  onView,
  onEdit,
  onDelete,
}) => {
  if (layoutMode !== "table") {
    return (
      <ProductsGrid
        products={products}
        isLoading={isLoading}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
  }

  return (
    <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-white/10 text-left">
            {["Product", "Category", "Price", "Stock"].map((h) => (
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
          {products.map((product) => {
            const stock = Number(product.stock) || 0;
            const finalPrice = calcPrice(product.price, product.discount);
            return (
              <tr
                key={product._id}
                className="hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors"
              >
                <td className="px-5 py-3 min-w-[240px]">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-9 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#1C1F26] shrink-0">
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          sizes="48px"
                          unoptimized={/^https?:\/\//i.test(product.image || "")}
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <FiImage className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate max-w-[240px]">
                        {product.title}
                      </p>
                      {product.featured && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-xs font-medium text-gray-500 dark:text-gray-400">
                  {product.category || "—"}
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <span className="text-[13px] font-extrabold text-gray-900 dark:text-white tabular-nums">
                    {formatMoney(product.discount > 0 ? finalPrice : product.price)}
                  </span>
                  {product.discount > 0 && (
                    <span className="ml-1.5 text-[11px] text-gray-400 line-through tabular-nums">
                      {formatMoney(product.price)}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      stock === 0
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                        : stock <= 5
                        ? "bg-orange-50 text-[#C2410C] dark:bg-orange-500/15 dark:text-[#FB923C]"
                        : "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300"
                    }`}
                  >
                    {stock === 0 ? "Out of stock" : `${stock} units`}
                  </span>
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(product)}
                      aria-label={`View ${product.title}`}
                      className="h-8 w-8 rounded-lg border border-gray-200 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:border-gray-300 hover:text-gray-900 dark:hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FiEye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      aria-label={`Edit ${product.title}`}
                      className="h-8 px-3 rounded-lg bg-orange-50 hover:bg-orange-100 dark:bg-orange-500/15 dark:hover:bg-orange-500/25 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FiEdit2 className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => onDelete(product._id, product.title)}
                      aria-label={`Delete ${product.title}`}
                      className="h-8 w-8 rounded-lg border border-gray-200 dark:border-white/15 text-gray-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProductsCatalog;
