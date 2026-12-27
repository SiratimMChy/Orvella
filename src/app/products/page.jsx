"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "@/components/Cards/ProductCard";
import ProductSkeleton from "@/components/skeleton/ProductSkeleton";
import ProductsFilterBar from "@/components/products/ProductsFilterBar";
import ProductsFilterDrawer from "@/components/products/ProductsFilterDrawer";
import {
  ProductsActiveChips,
  ProductsPagination,
} from "@/components/products/ProductsChipsAndPagination";
import {
  getFilteredProducts,
  getFilterOptions,
} from "@/actions/server/Product";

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
      .catch((error) => console.error("Failed to load filter options:", error));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getFilteredProducts({
          page: currentPage, limit: 12, search, category, size, color, minPrice, maxPrice, onSale, sort,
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
    return () => { active = false; };
  }, [currentPage, search, category, size, color, minPrice, maxPrice, onSale, sort]);

  const categoryOptions = [{ value: "", label: "All Categories" }, ...availableCategories.map((c) => ({ value: c, label: c }))];
  const sizeOptions = [{ value: "", label: "All Sizes" }, ...availableSizes.map((s) => ({ value: s, label: s }))];
  const colorOptions = [{ value: "", label: "All Colors" }, ...availableColors.map((c) => ({ value: c, label: c }))];

  const activeFilterCount = [category, size, color, minPrice, maxPrice, onSale ? "sale" : ""].filter(Boolean).length;
  const hasAnyFilter = Boolean(searchInput.trim() || activeFilterCount > 0 || sort !== "newest");

  const clearAllFilters = () => {
    setSearchInput(""); setSearch(""); setCategory(""); setSize(""); setColor("");
    setMinPrice(""); setMaxPrice(""); setOnSale(false); setSort("newest"); setCurrentPage(1);
  };

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10 min-h-[70svh]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">Complete Collection</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em]">
              Our <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">Products</span>
            </h1>
          </div>
          {!loading && (
            <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">
              {total} {total === 1 ? "item" : "items"} found
            </p>
          )}
        </div>

        <ProductsFilterBar
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          categoryOptions={categoryOptions}
          category={category}
          onCategoryChange={(v) => { setCategory(v); setCurrentPage(1); }}
          sort={sort}
          onSortChange={(v) => { setSort(v); setCurrentPage(1); }}
          filtersOpen={filtersOpen}
          onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          activeFilterCount={activeFilterCount}
        />

        {filtersOpen && (
          <ProductsFilterDrawer
            sizeOptions={sizeOptions} size={size} onSizeChange={(v) => { setSize(v); setCurrentPage(1); }}
            colorOptions={colorOptions} color={color} onColorChange={(v) => { setColor(v); setCurrentPage(1); }}
            minPrice={minPrice} onMinPriceChange={(v) => { setMinPrice(v); setCurrentPage(1); }}
            maxPrice={maxPrice} onMaxPriceChange={(v) => { setMaxPrice(v); setCurrentPage(1); }}
            onSale={onSale} onToggleSale={() => { setOnSale((p) => !p); setCurrentPage(1); }}
            hasAnyFilter={hasAnyFilter} onClearAll={clearAllFilters}
          />
        )}

        <ProductsActiveChips
          category={category} onClearCategory={() => { setCategory(""); setCurrentPage(1); }}
          size={size} onClearSize={() => { setSize(""); setCurrentPage(1); }}
          color={color} onClearColor={() => { setColor(""); setCurrentPage(1); }}
          minPrice={minPrice} maxPrice={maxPrice} onClearPrice={() => { setMinPrice(""); setMaxPrice(""); setCurrentPage(1); }}
          onSale={onSale} onClearSale={() => { setOnSale(false); setCurrentPage(1); }}
          onClearAll={clearAllFilters}
        />

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {[...Array(8)].map((_, index) => <ProductSkeleton key={index} />)}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {products.map((product, index) => <ProductCard key={product._id} product={product} eager={index < 4} />)}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No matching products found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Try loosening your filters or clearing your search term.</p>
            {hasAnyFilter && (
              <button type="button" onClick={clearAllFilters} className="inline-flex items-center px-5 py-2 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold cursor-pointer">
                Reset All Filters
              </button>
            )}
          </div>
        )}

        {!loading && products.length > 0 && (
          <ProductsPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        )}
      </div>
    </section>
  );
};

export default ProductsPage;
