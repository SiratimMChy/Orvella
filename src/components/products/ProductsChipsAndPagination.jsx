"use client";

import React from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

export const ProductsActiveChips = ({
  category,
  onClearCategory,
  size,
  onClearSize,
  color,
  onClearColor,
  minPrice,
  maxPrice,
  onClearPrice,
  onSale,
  onClearSale,
  onClearAll,
}) => {
  const chips = [
    category && { key: "cat", label: category, onClick: onClearCategory },
    size && { key: "size", label: `Size: ${size}`, onClick: onClearSize },
    color && { key: "color", label: `Color: ${color}`, onClick: onClearColor },
    (minPrice || maxPrice) && {
      key: "price",
      label: `৳${minPrice || "0"} – ৳${maxPrice || "Any"}`,
      onClick: onClearPrice,
    },
    onSale && { key: "sale", label: "On Sale", onClick: onClearSale },
  ].filter(Boolean);

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onClick}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
        >
          {chip.label}
          <FiX className="w-3.5 h-3.5" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-bold text-gray-500 hover:text-[#EA580C] underline underline-offset-2 cursor-pointer"
      >
        Clear all
      </button>
    </div>
  );
};

export const ProductsPagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-1.5 sm:gap-2 mt-8">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#14161B] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <FiChevronLeft className="w-4 h-4" />
        Prev
      </button>

      <div className="flex gap-1.5">
        {[...Array(totalPages)].map((_, index) => {
          const page = index + 1;
          if (
            page === 1 ||
            page === totalPages ||
            (page >= currentPage - 1 && page <= currentPage + 1)
          ) {
            return (
              <button
                type="button"
                key={page}
                onClick={() => onPageChange(page)}
                className={`h-9 min-w-9 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  currentPage === page
                    ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                    : "border border-gray-200 dark:border-white/10 bg-white dark:bg-[#14161B] text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C]"
                }`}
              >
                {page}
              </button>
            );
          }
          if (page === currentPage - 2 || page === currentPage + 2) {
            return (
              <span
                key={page}
                className="px-1.5 h-9 inline-flex items-center text-gray-400 text-xs"
              >
                ...
              </span>
            );
          }
          return null;
        })}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#14161B] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        Next
        <FiChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
