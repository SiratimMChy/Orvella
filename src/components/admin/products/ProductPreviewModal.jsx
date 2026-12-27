"use client";

import React from "react";
import Image from "next/image";
import { FiImage, FiX } from "react-icons/fi";

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const ProductPreviewModal = ({ product, onEdit, onClose }) => {
  if (!product) return null;

  const finalPrice =
    (Number(product.price) || 0) -
    ((Number(product.price) || 0) * (Number(product.discount) || 0)) / 100;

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
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#EA580C] dark:text-[#FB923C]">
              {product.category || "Catalog"}
            </p>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
              {product.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close product preview"
            onClick={onClose}
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5">
          <div className="sm:col-span-5">
            <div className="relative aspect-[3/2] sm:aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-[#1C1F26] border border-gray-200/80 dark:border-white/10">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  unoptimized={/^https?:\/\//i.test(product.image || "")}
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <FiImage className="w-10 h-10" />
                </div>
              )}
            </div>
          </div>

          <div className="sm:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums">
                {formatMoney(product.discount > 0 ? finalPrice : product.price)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-sm text-gray-400 line-through tabular-nums">
                    {formatMoney(product.price)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[11px] font-bold">
                    -{product.discount}%
                  </span>
                </>
              )}
            </div>

            <dl className="divide-y divide-gray-100 dark:divide-white/[0.08] border-t border-b border-gray-100 dark:border-white/[0.08] text-xs sm:text-[13px]">
              <div className="flex justify-between py-2">
                <dt className="text-gray-500 dark:text-gray-400">Stock</dt>
                <dd className="font-semibold text-gray-900 dark:text-white tabular-nums">
                  {product.stock || 0} units
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-gray-500 dark:text-gray-400">Featured</dt>
                <dd className="font-semibold text-gray-900 dark:text-white">
                  {product.featured ? "Yes" : "No"}
                </dd>
              </div>
              {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-gray-500 dark:text-gray-400 shrink-0">Sizes</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white text-right">
                    {product.sizes.join(", ")}
                  </dd>
                </div>
              )}
              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-gray-500 dark:text-gray-400 shrink-0">Colors</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white text-right">
                    {product.colors.join(", ")}
                  </dd>
                </div>
              )}
            </dl>

            {product.description && (
              <p className="text-xs sm:text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="flex items-center gap-2.5 mt-auto pt-2">
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="h-9 px-5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-[13px] font-bold transition-all cursor-pointer"
              >
                Edit Product
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-xl border border-gray-200 dark:border-white/15 text-xs sm:text-[13px] font-semibold text-gray-700 dark:text-gray-200 hover:border-gray-300 transition-colors cursor-pointer"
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

export default ProductPreviewModal;
