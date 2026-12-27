"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { FiArrowRight, FiHeart, FiTrash2 } from "react-icons/fi";
import Swal from "sweetalert2";
import ProductCard from "@/components/Cards/ProductCard";
import { useWishlist } from "@/components/providers/WishlistProvider";

const emptySubscribe = () => () => {};

const WishlistPage = () => {
  const { items, clearWishlist } = useWishlist();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    document.title = "Wishlist - Orvella";
  }, []);

  const handleClear = async () => {
    const result = await Swal.fire({
      title: "Clear Wishlist?",
      text: "This will remove all saved items from your wishlist.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Clear All",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      clearWishlist();
    }
  };

  const list = mounted ? items : [];

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10 min-h-[70svh]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Saved Favorites
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em]">
              My{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                Wishlist
              </span>
            </h1>
          </div>

          {list.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">
                {list.length} {list.length === 1 ? "item" : "items"}
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-gray-200 dark:border-white/15 bg-white dark:bg-[#14161B] text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>
          )}
        </div>

        {!mounted ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-xl bg-gray-100 dark:bg-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {list.map((product, index) => (
              <ProductCard key={product._id} product={product} eager={index < 4} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-10 sm:p-14 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-50 dark:bg-orange-500/15 flex items-center justify-center">
              <FiHeart className="w-7 h-7 text-[#EA580C] dark:text-[#FB923C]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mb-1.5">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              Tap the heart icon on any style you love to keep it saved here for later.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 h-11 px-7 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold shadow-sm shadow-orange-500/20 transition-all"
            >
              Explore Products
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default WishlistPage;
