"use client";

import { HiMinus, HiPlus, HiTrash } from "react-icons/hi2";

export const CartQuantityControls = ({ quantity, loading, onDecrease, onIncrease }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
    <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
      Quantity:
    </span>
    <div className="flex items-center border border-gray-200 dark:border-white/15 rounded-lg w-fit overflow-hidden">
      <button
        type="button"
        aria-label="Decrease quantity"
        className="p-1.5 sm:p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        onClick={onDecrease}
        disabled={quantity === 1 || loading}
      >
        <HiMinus className="w-3 h-3 sm:w-4 sm:h-4" />
      </button>

      <span className="px-2 sm:px-4 py-1.5 sm:py-2 font-semibold text-gray-900 dark:text-white min-w-8 sm:min-w-12 text-center text-sm tabular-nums">
        {quantity}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        className="p-1.5 sm:p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        disabled={quantity === 10 || loading}
        onClick={onIncrease}
      >
        <HiPlus className="w-3 h-3 sm:w-4 sm:h-4" />
      </button>
    </div>
  </div>
);

export const CartPriceActions = ({ price, quantity, loading, onDelete }) => {
  const lineTotal = (price * quantity).toFixed(2);
  return (
    <>
      <div className="flex flex-col items-end gap-2 sm:hidden shrink-0">
        <div className="text-right">
          <p className="text-xs text-gray-600 dark:text-gray-400">Total</p>
          <p className="text-sm font-bold text-gray-900 dark:text-white">
            ৳{lineTotal}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          disabled={loading}
          className="flex items-center gap-1 text-[#C2410C] dark:text-[#FB923C] hover:bg-orange-50 dark:hover:bg-orange-500/15 px-2 py-1 rounded-md transition-colors disabled:opacity-50 text-xs cursor-pointer"
        >
          <HiTrash className="w-3 h-3" />
          <span className="font-medium">Remove</span>
        </button>
      </div>

      <div className="hidden sm:flex flex-col items-end gap-3 sm:gap-4 shrink-0">
        <div className="text-right">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Total</p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
            ৳{lineTotal}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          disabled={loading}
          className="flex items-center gap-2 text-[#C2410C] dark:text-[#FB923C] hover:bg-orange-50 dark:hover:bg-orange-500/15 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md sm:rounded-lg transition-colors disabled:opacity-50 text-xs sm:text-sm cursor-pointer"
        >
          <HiTrash className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="font-medium">Remove</span>
        </button>
      </div>
    </>
  );
};
