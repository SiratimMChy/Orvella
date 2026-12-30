"use client";

import React, { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import ProductCard from "@/components/Cards/ProductCard";
import ProductSkeleton from "@/components/skeleton/ProductSkeleton";
import { getProducts } from "@/actions/server/Product";

const LadiesPage = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Ladies Wear - Orvella";
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      if (!isMounted) return;
      setLoading(true);
      try {
        const data = await getProducts(1, 100);
        const list = Array.isArray(data) ? data : data?.products || [];
        const ladiesProducts = list.filter(
          (product) => product.category === "Ladies Wear"
        );
        if (isMounted) setProducts(ladiesProducts);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10 min-h-[70svh]">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Category
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em]">
              Ladies Wear{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                Collection
              </span>
            </h1>
          </div>
          {!loading && (
            <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">
              {filteredProducts.length} items
            </p>
          )}
        </div>

        <div className="relative max-w-md mb-6">
          <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="ladies-search"
            name="search"
            type="text"
            autoComplete="off"
            value={searchTerm}
            placeholder="Search ladies' products..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 text-sm font-medium bg-white dark:bg-[#14161B] text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {[...Array(8)].map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product._id} product={product} eager={index < 4} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              No ladies&apos; products found
            </h3>
            <p className="text-sm text-gray-500">
              Try adjusting your search criteria.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default LadiesPage;
