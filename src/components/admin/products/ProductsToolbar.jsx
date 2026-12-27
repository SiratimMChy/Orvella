"use client";

import React from "react";
import { FiGrid, FiList, FiPackage, FiPlus, FiSearch, FiX } from "react-icons/fi";
import OrvellaSelect from "@/components/ui/OrvellaSelect";

const ProductsToolbar = ({
  stockTabs,
  stockFilter,
  onStockFilter,
  searchTerm,
  onSearch,
  categories,
  filterCategory,
  onCategory,
  layoutMode,
  onLayoutMode,
}) => (
  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
    <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
      {stockTabs.map((tab) => {
        const active = stockFilter === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onStockFilter(tab.key)}
            className={`h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              active
                ? "bg-[#0F1114] text-white border-[#0F1114] dark:bg-white dark:text-[#0F1114] dark:border-white"
                : "bg-white dark:bg-[#14161B] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#EF7426]/60 hover:text-[#EA580C] dark:hover:text-[#FB923C]"
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10.5px] tabular-nums ${active ? "opacity-75" : "text-gray-400"}`}>
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>

    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
      <div className="relative flex-1 sm:w-64 min-w-[160px]">
        <FiSearch className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id="admin-products-search"
          name="search"
          type="text"
          autoComplete="off"
          placeholder="Search catalog..."
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full h-8 pl-9 pr-8 text-xs font-medium bg-white dark:bg-[#14161B] text-gray-900 dark:text-white placeholder:text-gray-400 border border-gray-200 dark:border-white/15 rounded-lg focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all"
        />
        {searchTerm && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#EA580C] cursor-pointer"
          >
            <FiX className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <OrvellaSelect
        size="sm"
        value={filterCategory}
        onChange={onCategory}
        ariaLabel="Filter by category"
        align="right"
        className="w-40"
        options={[
          { value: "all", label: "All Categories" },
          ...categories.map((cat) => ({ value: cat, label: cat })),
        ]}
      />

      <div
        role="group"
        aria-label="View mode"
        className="hidden sm:inline-flex items-center h-8 p-0.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#14161B] shrink-0"
      >
        {[
          { mode: "grid", icon: FiGrid, label: "Grid view" },
          { mode: "table", icon: FiList, label: "Table view" },
        ].map(({ mode, icon: Icon, label }) => (
          <button
            key={mode}
            type="button"
            aria-label={label}
            aria-pressed={layoutMode === mode}
            onClick={() => onLayoutMode(mode)}
            className={`h-6.5 w-6.5 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
              layoutMode === mode
                ? "bg-orange-50 text-[#EA580C] dark:bg-orange-500/20 dark:text-[#FB923C]"
                : "text-gray-400 hover:text-gray-700 dark:hover:text-white"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>
    </div>
  </div>
);

export const ProductsEmptyState = ({ onAdd }) => (
  <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 py-14 px-4 text-center">
    <FiPackage className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
    <h3 className="text-base font-bold text-gray-900 dark:text-white">No matching products</h3>
    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
      Adjust your filters or create a new item to populate your store.
    </p>
    <button
      type="button"
      onClick={onAdd}
      className="h-9 px-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold cursor-pointer"
    >
      <FiPlus className="w-4 h-4" />
      Add Product
    </button>
  </div>
);

export default ProductsToolbar;
