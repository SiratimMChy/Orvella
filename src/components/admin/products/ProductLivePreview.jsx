"use client";

import React from "react";
import Image from "next/image";
import { FiImage } from "react-icons/fi";

const formatMoney = (amount) =>
  `৳${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const parseCsv = (value) =>
  typeof value === "string"
    ? value.split(",").map((s) => s.trim()).filter(Boolean)
    : Array.isArray(value)
    ? value
    : [];

const ProductLivePreview = ({ form }) => {
  const price = Number(form.price) || 0;
  const discount = Math.max(0, Math.min(100, Number(form.discount) || 0));
  const finalPrice = price - (price * discount) / 100;
  const sizes = parseCsv(form.sizes);
  const colors = parseCsv(form.colors);
  const imageValid = /^https?:\/\//i.test(form.image || "");

  return (
    <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-white/10 bg-gray-50/70 dark:bg-white/[0.02] p-5 sm:p-6 flex flex-col gap-4">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400">
        Live Card Preview
      </p>

      <div className="rounded-xl bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 overflow-hidden shadow-xs">
        <div className="relative aspect-[3/2] w-full bg-gray-100 dark:bg-[#1C1F26] flex items-center justify-center overflow-hidden">
          {imageValid ? (
            <Image
              src={form.image}
              alt="Live preview"
              fill
              unoptimized
              className="object-cover object-center"
            />
          ) : (
            <div className="text-center text-gray-400 px-4">
              <FiImage className="w-7 h-7 mx-auto mb-1.5" />
              <p className="text-[11px]">Paste an image URL</p>
            </div>
          )}

          <div className="absolute top-2 left-2 flex items-center gap-1">
            {form.featured && (
              <span className="px-1.5 py-0.5 rounded bg-[#0F1114]/90 text-white text-[9.5px] font-bold uppercase tracking-wider leading-none">
                Featured
              </span>
            )}
            {discount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[9.5px] font-bold leading-none">
                -{discount}%
              </span>
            )}
          </div>
        </div>

        <div className="p-3.5 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
            {form.category || "Category"}
          </p>
          <p className="text-[13.5px] font-bold text-gray-900 dark:text-white line-clamp-1">
            {form.title || "Product Title"}
          </p>
          <div className="flex items-baseline gap-1.5 pt-0.5">
            <span className="text-base font-extrabold text-gray-900 dark:text-white tabular-nums">
              {formatMoney(discount > 0 ? finalPrice : price)}
            </span>
            {discount > 0 && price > 0 && (
              <span className="text-[11px] text-gray-400 line-through tabular-nums">
                {formatMoney(price)}
              </span>
            )}
          </div>
          <div className="pt-2">
            <span className="h-8 w-full rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold flex items-center justify-center">
              Add to Cart
            </span>
          </div>
        </div>
      </div>

      {(sizes.length > 0 || colors.length > 0) && (
        <div className="space-y-2 text-[11px]">
          {sizes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {sizes.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-md border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] font-semibold text-gray-700 dark:text-gray-200"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
          {colors.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {colors.map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-md border border-orange-200 dark:border-orange-500/25 bg-orange-50 dark:bg-orange-500/10 font-semibold text-[#C2410C] dark:text-[#FB923C]"
                >
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductLivePreview;
