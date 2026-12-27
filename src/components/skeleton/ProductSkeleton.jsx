import React from "react";

const ProductSkeleton = () => {
  return (
    <div className="rounded-xl border border-gray-200/80 dark:border-white/10 bg-white dark:bg-[#14161B] overflow-hidden animate-pulse">
      <div className="aspect-[3/2] w-full bg-gray-200 dark:bg-white/10" />
      <div className="p-2.5 sm:p-3 space-y-2">
        <div className="h-3 w-1/3 bg-gray-200 dark:bg-white/10 rounded" />
        <div className="h-4 w-4/5 bg-gray-200 dark:bg-white/10 rounded" />
        <div className="h-4 w-1/2 bg-gray-200 dark:bg-white/10 rounded" />
        <div className="h-8 sm:h-9 w-full bg-gray-200 dark:bg-white/10 rounded-lg" />
      </div>
    </div>
  );
};

export default ProductSkeleton;
