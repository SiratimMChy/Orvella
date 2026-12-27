"use client";

import React from "react";
import Link from "next/link";
import { FiArrowRight, FiLoader, FiSearch, FiX } from "react-icons/fi";
import { SHOP_LINKS } from "./navData";

const NavbarSearchModal = ({
  searchOpen,
  searchInputRef,
  searchQuery,
  searchResults,
  searchLoading,
  onSearchChange,
  onClose,
}) => {
  if (!searchOpen) return null;
  const trimmedQuery = searchQuery.trim();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      className="fixed inset-0 z-[70] flex items-start justify-center pt-16 sm:pt-24 px-4"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs"
      />

      <div className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-[#14161B] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.4)] border border-gray-200 dark:border-white/10 overflow-hidden z-10">
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-gray-100 dark:border-white/10">
          {searchLoading ? (
            <FiLoader className="w-5 h-5 text-[#EA580C] animate-spin shrink-0" />
          ) : (
            <FiSearch className="w-5 h-5 text-[#EA580C] shrink-0" />
          )}
          <input
            ref={searchInputRef}
            id="navbar-search-input"
            name="search"
            type="text"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search shirts, dresses, kids wear, brands..."
            className="flex-1 h-full bg-transparent text-[15px] font-medium text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="p-1.5 rounded-full text-gray-400 hover:text-[#EA580C] hover:bg-orange-50 dark:hover:bg-white/10 transition-colors"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center px-2 py-1 rounded-md border border-gray-200 dark:border-white/15 text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:text-[#EA580C] hover:border-orange-200 transition-colors"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!trimmedQuery ? (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">
                Quick Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {SHOP_LINKS.map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-orange-50 dark:bg-orange-500/15 hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] hover:text-white text-[13px] font-semibold text-[#EA580C] dark:text-[#FB923C] transition-all"
                  >
                    {cat.label}
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          ) : searchLoading && searchResults.length === 0 ? (
            <div className="py-10 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
              Searching products...
            </div>
          ) : searchResults.length > 0 ? (
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                Matching Products
              </p>
              {searchResults.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  onClick={onClose}
                  className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-orange-50/70 dark:hover:bg-white/[0.06] transition-colors group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/placeholder-product.svg";
                    }}
                    className="h-14 w-12 rounded-lg object-cover bg-gray-100 dark:bg-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-gray-900 dark:text-white group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] truncate transition-colors">
                      {product.title}
                    </p>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">
                      {product.category}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[14px] font-bold text-[#EA580C] dark:text-[#FB923C]">
                      ৳{product.finalPrice.toLocaleString()}
                    </p>
                    {product.discount > 0 && (
                      <p className="text-[11px] text-gray-400 line-through">
                        ৳{product.price.toLocaleString()}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
              <div className="pt-2 mt-2 border-t border-gray-100 dark:border-white/10">
                <Link
                  href="/products"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13.5px] font-semibold text-[#EA580C] dark:text-[#FB923C] hover:bg-orange-50 dark:hover:bg-white/[0.06] transition-colors"
                >
                  View All Products
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                No products found for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Try another keyword or browse our categories.
              </p>
              <Link
                href="/products"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-semibold transition-all"
              >
                Browse All Products
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavbarSearchModal;
