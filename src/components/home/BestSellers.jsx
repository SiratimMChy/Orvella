import React from "react";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { getBestSellers } from "@/actions/server/Product";
import ProductCard from "@/components/Cards/ProductCard";

const BestSellers = async () => {
  const bestSellers = (await getBestSellers(4)) || [];

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 lg:mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Customer Favorites
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em] leading-tight">
              Best{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                Sellers
              </span>
            </h2>
          </div>

          <Link
            href="/products"
            className="group inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-200 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors w-fit"
          >
            <span className="border-b border-gray-800 dark:border-gray-400 group-hover:border-[#EA580C] dark:group-hover:border-[#FB923C] pb-0.5 transition-colors">
              View All
            </span>
            <FiArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5 mb-6 lg:mb-8">
          {bestSellers.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>

        {/* Compact Dark CTA Strip */}
        <div className="relative rounded-2xl bg-[#0F1114] dark:bg-[#14161B] dark:border dark:border-white/10 text-white px-5 py-5 sm:px-8 sm:py-6 overflow-hidden">
          <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#EF7426]/20 blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#FB923C] mb-1">
                10,000+ Happy Customers
              </p>
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                Discover your signature look with Orvella.
              </h3>
            </div>

            <Link
              href="/products"
              className="group inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#FB923C] hover:to-[#F97316] text-white text-xs sm:text-sm font-bold shrink-0 w-fit transition-all"
            >
              Explore All
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BestSellers;
