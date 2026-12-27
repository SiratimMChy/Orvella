"use client";

import React from "react";
import Image from "next/image";
import { FiEdit2, FiEye, FiImage, FiTrash2 } from "react-icons/fi";

const calcPrice = (price, discount) =>
  (Number(price) || 0) - ((Number(price) || 0) * (Number(discount) || 0)) / 100;

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const ProductsGrid = ({ products, isLoading, onView, onEdit, onDelete }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
    {products.map((product) => {
      const stock = Number(product.stock) || 0;
      const discounted = calcPrice(product.price, product.discount);
      return (
        <article
          key={product._id}
          className="group flex flex-col bg-white dark:bg-[#14161B] rounded-xl border border-gray-200/80 dark:border-white/10 hover:border-orange-200 dark:hover:border-orange-500/40 overflow-hidden transition-all"
        >
          <div className="relative aspect-[3/2] w-full bg-gray-100 dark:bg-[#1C1F26] overflow-hidden">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                unoptimized={/^https?:\/\//i.test(product.image || "")}
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <FiImage className="w-7 h-7" />
              </div>
            )}
            <div className="absolute top-2 left-2 flex items-center gap-1">
              {product.featured && (
                <span className="px-1.5 py-0.5 rounded bg-[#0F1114]/90 text-white text-[9.5px] font-bold uppercase tracking-wider leading-none">
                  Featured
                </span>
              )}
              {product.discount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[9.5px] font-bold leading-none">
                  -{product.discount}%
                </span>
              )}
            </div>
          </div>

          <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
                {product.category || "Orvella"}
              </span>
              <span
                className={`text-[9.5px] sm:text-[10px] font-bold shrink-0 tabular-nums ${
                  stock === 0
                    ? "text-rose-600 dark:text-rose-400"
                    : stock <= 5
                    ? "text-[#EA580C] dark:text-[#FB923C]"
                    : "text-gray-400"
                }`}
              >
                {stock === 0 ? "Out" : `${stock} left`}
              </span>
            </div>

            <h3 className="text-xs sm:text-[13.5px] font-bold text-gray-900 dark:text-gray-100 line-clamp-1 mb-1.5">
              {product.title}
            </h3>

            <div className="flex items-baseline gap-1.5 mb-3 mt-auto">
              <span className="text-sm sm:text-[15px] font-extrabold text-gray-900 dark:text-white tabular-nums">
                {formatMoney(product.discount > 0 ? discounted : product.price)}
              </span>
              {product.discount > 0 && (
                <span className="text-[10.5px] text-gray-400 line-through tabular-nums">
                  {formatMoney(product.price)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onView(product)}
                aria-label={`View ${product.title}`}
                className="flex-1 h-8 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-700 dark:text-gray-200 hover:border-gray-300 dark:hover:border-white/30 text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <FiEye className="w-3.5 h-3.5" />
                <span className="hidden min-[380px]:inline">View</span>
              </button>
              <button
                type="button"
                onClick={() => onEdit(product)}
                aria-label={`Edit ${product.title}`}
                className="flex-1 h-8 rounded-lg bg-orange-50 hover:bg-orange-100 dark:bg-orange-500/15 dark:hover:bg-orange-500/25 text-[#EA580C] dark:text-[#FB923C] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <FiEdit2 className="w-3.5 h-3.5" />
                <span className="hidden min-[380px]:inline">Edit</span>
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onDelete(product._id, product.title)}
                aria-label={`Delete ${product.title}`}
                className="h-8 w-8 rounded-lg border border-gray-200 dark:border-white/15 text-gray-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </article>
      );
    })}
  </div>
);

export default ProductsGrid;
