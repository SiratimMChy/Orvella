"use client";

import React, { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";
import ProductCard from "@/components/Cards/ProductCard";
import ProductSkeleton from "@/components/skeleton/ProductSkeleton";
import { getProducts } from "@/actions/server/Product";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const itemsPerPage = 12;

  useEffect(() => {
    document.title = "All Products - Orvella";
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      if (!isMounted) return;

      setLoading(true);
      try {
        const data = await getProducts(currentPage, itemsPerPage);
        if (isMounted) {
          setProducts(data.products || []);
          setTotalPages(data.totalPages || 1);
          setTotal(data.total || 0);
        }
      } catch (err) {
        console.log(err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [currentPage]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = category === "" || product.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <section className="w-full px-4 md:px-0 py-8 lg:py-10 min-h-[70svh]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Complete Collection
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-[-0.02em]">
              Our{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                Products
              </span>
            </h1>
          </div>
          {!loading && (
            <p className="text-xs sm:text-sm font-semibold text-gray-500">
              Showing {filteredProducts.length} of {total} items
            </p>
          )}
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              placeholder="Search by product name..."
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-4 text-sm font-medium bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-10 px-4 text-sm font-semibold bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all text-gray-800 sm:w-52"
          >
            <option value="">All Categories</option>
            <option value="Men Wear">Men Wear</option>
            <option value="Ladies Wear">Ladies Wear</option>
            <option value="Kids Wear">Kids Wear</option>
          </select>
        </div>

        {/* 2 / 3 / 4 Column Responsive Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {[...Array(8)].map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200/80">
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              No products found
            </h3>
            <p className="text-sm text-gray-500">
              Try adjusting your search or category filter.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredProducts.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center gap-1.5 sm:gap-2 mt-8">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:border-[#EF7426] hover:text-[#EA580C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
                          : "border border-gray-200 bg-white text-gray-700 hover:border-[#EF7426] hover:text-[#EA580C]"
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
              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:border-[#EF7426] hover:text-[#EA580C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
