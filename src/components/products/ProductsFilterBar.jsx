"use client";

import React from "react";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import OrvellaSelect from "@/components/ui/OrvellaSelect";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "best_selling", label: "Best Selling" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Top Rated" },
];

const ProductsFilterBar = ({
  searchInput,
  onSearchChange,
  categoryOptions,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  filtersOpen,
  onToggleFilters,
  activeFilterCount,
}) => (
  <div className="flex flex-col lg:flex-row gap-2.5 sm:gap-3 mb-4">
    <div className="relative flex-1">
      <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id="products-search"
        name="search"
        type="text"
        autoComplete="off"
        value={searchInput}
        placeholder="Search by product, brand, or category..."
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-10 pl-10 pr-9 text-sm font-medium bg-white dark:bg-[#14161B] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400"
      />
      {searchInput && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onSearchChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#EA580C] cursor-pointer"
        >
          <FiX className="w-4 h-4" />
        </button>
      )}
    </div>

    <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
      <OrvellaSelect
        options={categoryOptions}
        value={category}
        onChange={onCategoryChange}
        ariaLabel="Filter by category"
        className="sm:w-44"
      />

      <OrvellaSelect
        options={SORT_OPTIONS}
        value={sort}
        onChange={onSortChange}
        ariaLabel="Sort products"
        align="right"
        className="sm:w-48"
      />

      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={filtersOpen}
        className={`col-span-2 sm:col-span-1 h-10 px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
          filtersOpen || activeFilterCount > 0
            ? "border-[#EF7426] bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]"
            : "border-gray-200 dark:border-white/15 bg-white dark:bg-[#14161B] text-gray-700 dark:text-gray-200 hover:border-orange-300"
        }`}
      >
        <FiSliders className="w-4 h-4" />
        Filters
        {activeFilterCount > 0 && (
          <span className="h-5 min-w-5 px-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  </div>
);

export default ProductsFilterBar;
