"use client";

import React from "react";
import OrvellaSelect from "@/components/ui/OrvellaSelect";

const ProductsFilterDrawer = ({
  sizeOptions,
  size,
  onSizeChange,
  colorOptions,
  color,
  onColorChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  onSale,
  onToggleSale,
  hasAnyFilter,
  onClearAll,
}) => (
  <div className="mb-5 p-4 rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 shadow-xs">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
          Size
        </p>
        <OrvellaSelect
          options={sizeOptions}
          value={size}
          onChange={onSizeChange}
          ariaLabel="Filter by size"
        />
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
          Color
        </p>
        <OrvellaSelect
          options={colorOptions}
          value={color}
          onChange={onColorChange}
          ariaLabel="Filter by color"
        />
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
          Price Range (৳)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            id="products-min-price"
            name="minPrice"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
            className="h-10 px-3 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none"
          />
          <input
            id="products-max-price"
            name="maxPrice"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
            className="h-10 px-3 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleSale}
          aria-pressed={onSale}
          className={`flex-1 h-10 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            onSale
              ? "border-transparent bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
              : "border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-700 dark:text-gray-200 hover:border-orange-300"
          }`}
        >
          On Sale Only
        </button>
        {hasAnyFilter && (
          <button
            type="button"
            onClick={onClearAll}
            className="h-10 px-3 rounded-xl border border-gray-200 dark:border-white/15 text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  </div>
);

export default ProductsFilterDrawer;
