"use client";

import React, { useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import ProductCard from "@/components/Cards/ProductCard";
import ProductSkeleton from "@/components/skeleton/ProductSkeleton";
import OrvellaSelect from "@/components/ui/OrvellaSelect";
import {
  getFilteredProducts,
  getFilterOptions,
} from "@/actions/server/Product";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "best_selling", label: "Best Selling" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Top Rated" },
];

const DEFAULT_CATEGORIES = ["Men Wear", "Ladies Wear", "Kids Wear"];

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onSale, setOnSale] = useState(false);
  const [sort, setSort] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [availableSizes, setAvailableSizes] = useState([]);
  const [availableColors, setAvailableColors] = useState([]);
  const [availableCategories, setAvailableCategories] = useState(DEFAULT_CATEGORIES);

  useEffect(() => {
    document.title = "All Products - Orvella";
  }, []);

  // Load distinct filter options from MongoDB
  useEffect(() => {
    let active = true;
    getFilterOptions()
      .then((opts) => {
        if (!active || !opts) return;
        if (Array.isArray(opts.sizes)) setAvailableSizes(opts.sizes);
        if (Array.isArray(opts.colors)) setAvailableColors(opts.colors);
        if (Array.isArray(opts.categories) && opts.categories.length > 0) {
          setAvailableCategories(opts.categories);
        }
      })
      .catch((error) => {
        console.error("Failed to load filter options:", error);
      });
    return () => {
      active = false;
    };
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch filtered & sorted products
  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const data = await getFilteredProducts({
          page: currentPage,
          limit: 12,
          search,
          category,
          size,
          color,
          minPrice,
          maxPrice,
          onSale,
          sort,
        });
        if (active) {
          setProducts(data.products || []);
          setTotalPages(data.totalPages || 1);
          setTotal(data.total || 0);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [currentPage, search, category, size, color, minPrice, maxPrice, onSale, sort]);

  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...availableCategories.map((c) => ({ value: c, label: c })),
  ];

  const sizeOptions = [
    { value: "", label: "All Sizes" },
    ...availableSizes.map((s) => ({ value: s, label: s })),
  ];

  const colorOptions = [
    { value: "", label: "All Colors" },
    ...availableColors.map((c) => ({ value: c, label: c })),
  ];

  const activeFilterCount = [
    category,
    size,
    color,
    minPrice,
    maxPrice,
    onSale ? "sale" : "",
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(searchInput.trim() || activeFilterCount > 0 || sort !== "newest");

  const clearAllFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setSize("");
    setColor("");
    setMinPrice("");
    setMaxPrice("");
    setOnSale(false);
    setSort("newest");
    setCurrentPage(1);
  };

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10 min-h-[70svh]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Complete Collection
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em]">
              Our{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                Products
              </span>
            </h1>
          </div>
          {!loading && (
            <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">
              {total} {total === 1 ? "item" : "items"} found
            </p>
          )}
        </div>

        {/* Top Control Bar */}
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
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full h-10 pl-10 pr-9 text-sm font-medium bg-white dark:bg-[#14161B] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput("")}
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
              onChange={(val) => {
                setCategory(val);
                setCurrentPage(1);
              }}
              ariaLabel="Filter by category"
              className="sm:w-44"
            />

            <OrvellaSelect
              options={SORT_OPTIONS}
              value={sort}
              onChange={(val) => {
                setSort(val);
                setCurrentPage(1);
              }}
              ariaLabel="Sort products"
              align="right"
              className="sm:w-48"
            />

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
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

        {/* Collapsible Advanced Filters Panel */}
        {filtersOpen && (
          <div className="mb-5 p-4 rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  Size
                </p>
                <OrvellaSelect
                  options={sizeOptions}
                  value={size}
                  onChange={(val) => {
                    setSize(val);
                    setCurrentPage(1);
                  }}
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
                  onChange={(val) => {
                    setColor(val);
                    setCurrentPage(1);
                  }}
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
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setCurrentPage(1);
                    }}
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
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Max"
                    aria-label="Maximum price"
                    className="h-10 px-3 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOnSale((prev) => !prev);
                    setCurrentPage(1);
                  }}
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
                    onClick={clearAllFilters}
                    className="h-10 px-3 rounded-xl border border-gray-200 dark:border-white/15 text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-[#EF7426] hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Pills */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {category && (
              <button
                type="button"
                onClick={() => {
                  setCategory("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
              >
                {category}
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
            {size && (
              <button
                type="button"
                onClick={() => {
                  setSize("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
              >
                Size: {size}
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
            {color && (
              <button
                type="button"
                onClick={() => {
                  setColor("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
              >
                Color: {color}
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
              >
                ৳{minPrice || "0"} – ৳{maxPrice || "Any"}
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
            {onSale && (
              <button
                type="button"
                onClick={() => {
                  setOnSale(false);
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold cursor-pointer"
              >
                On Sale
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-bold text-gray-500 hover:text-[#EA580C] underline underline-offset-2 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* 2 / 3 / 4 Column Responsive Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {[...Array(8)].map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {products.map((product, index) => (
              <ProductCard key={product._id} product={product} eager={index < 4} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              No matching products found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              Try loosening your filters or clearing your search term.
            </p>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center px-5 py-2 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && products.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center gap-1.5 sm:gap-2 mt-8">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
                      onClick={() => setCurrentPage(page)}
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
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#14161B] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsPage;
