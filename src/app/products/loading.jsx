import ProductSkeleton from "@/components/skeleton/ProductSkeleton";
import React from "react";

const Loading = () => {
  return (
    <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="h-9 w-56 bg-gray-200 dark:bg-white/10 rounded-lg animate-pulse mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {[...Array(12)].map((_, index) => (
          <ProductSkeleton key={index} />
        ))}
      </div>
    </div>
  );
};

export default Loading;
