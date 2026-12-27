"use client";

import React from "react";
import { FiSearch, FiX } from "react-icons/fi";

const OrdersToolbar = ({
  statusTabs,
  filterStatus,
  onFilterChange,
  searchTerm,
  onSearchChange,
}) => (
  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
    <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
      {statusTabs.map((tab) => {
        const active = filterStatus === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onFilterChange(tab.key)}
            className={`h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              active
                ? "bg-[#0F1114] text-white border-[#0F1114] dark:bg-white dark:text-[#0F1114] dark:border-white"
                : "bg-white dark:bg-[#14161B] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#EF7426]/60 hover:text-[#EA580C] dark:hover:text-[#FB923C]"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10.5px] tabular-nums ${
                active ? "opacity-75" : "text-gray-400"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>

    <div className="relative w-full lg:w-80 shrink-0">
      <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id="admin-orders-search"
        name="search"
        type="text"
        autoComplete="off"
        placeholder="Search ID, name, email, or phone..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-9 pl-9 pr-8 text-xs sm:text-[13px] font-medium bg-white dark:bg-[#14161B] text-gray-900 dark:text-white placeholder:text-gray-400 border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all"
      />
      {searchTerm && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onSearchChange("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#EA580C] cursor-pointer"
        >
          <FiX className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  </div>
);

export default OrdersToolbar;
