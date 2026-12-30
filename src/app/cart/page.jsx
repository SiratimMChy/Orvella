import { getCart } from "@/actions/server/cart";
import Cart from "@/components/home/Cart";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { FiArrowLeft } from "react-icons/fi";
import React from "react";
import Link from "next/link";

export const metadata = {
  title: 'Shopping Cart',
  description: 'Review your cart items and proceed to checkout at Orvella.',
};

const CartPage = async () => {
  const cartItems = await getCart();

  return (
    <div className="min-h-[70svh]">
      <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Link
              href="/products"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-[#EA580C] transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <HiOutlineShoppingBag className="w-7 h-7 text-[#EA580C]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Shopping Cart
            </h1>
            {cartItems.length > 0 && (
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white px-2.5 py-0.5 rounded-full text-xs font-bold">
                {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
              </span>
            )}
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-8 sm:p-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-orange-50 rounded-full flex items-center justify-center">
                <HiOutlineShoppingBag className="w-8 h-8 text-[#EA580C]" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white">
                  Your cart is empty
                </h2>
                <p className="text-gray-500 max-w-md mx-auto text-sm">
                  Looks like you haven&apos;t added any items yet. Explore our latest collection!
                </p>
              </div>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white px-7 py-2.5 rounded-full font-bold transition-all text-sm shadow-sm shadow-orange-500/20"
              >
                <HiOutlineShoppingBag className="w-4 h-4" />
                Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-4 sm:p-6">
            <Cart cartItem={cartItems} />
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;