"use client";

import { useMemo, useState } from "react";
import CartItem from "../Cards/CartItem";
import Link from "next/link";
import { HiOutlineCreditCard, HiOutlineShieldCheck } from "react-icons/hi2";
import { FiTruck } from "react-icons/fi";

const Cart = ({ cartItem = [] }) => {
  const [items, setItems] = useState(cartItem);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const removeItem = (id) => {
    setItems((prevItems) => prevItems.filter((item) => item._id != id));
  };

  const updateQuantity = (id, q) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id == id ? { ...item, quantity: q } : item
      )
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
      {/* LEFT : CART ITEMS */}
      <div className="xl:col-span-2 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">Cart Items</h2>
          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{totalItems} items</span>
        </div>
        
        <div className="space-y-3 sm:space-y-4">
          {items.map((item) => (
            <CartItem
              key={item._id.toString()}
              item={{ ...item, _id: item._id.toString() }}
              removeItem={removeItem}
              updateQuantity={updateQuantity}
            />
          ))}
        </div>
      </div>

      {/* RIGHT : SUMMARY CARD */}
      <div className="xl:col-span-1">
        <div className="bg-gray-50 dark:bg-white/[0.04] dark:border dark:border-white/10 rounded-lg sm:rounded-xl p-4 sm:p-6 sticky top-20">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-6">Order Summary</h2>

          {/* Order Details */}
          <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex justify-between items-start text-xs sm:text-sm"
              >
                <div className="flex-1 pr-3 sm:pr-4">
                  <p className="font-medium text-gray-900 dark:text-white line-clamp-2 text-xs sm:text-sm">{item.title}</p>
                  {(item.selectedColor || item.selectedSize) && (
                    <p className="text-[11px] font-medium text-[#EA580C] dark:text-[#FB923C] mt-0.5">
                      {[
                        item.selectedColor ? `Color: ${item.selectedColor}` : "",
                        item.selectedSize ? `Size: ${item.selectedSize}` : "",
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                  <p className="text-gray-500 mt-1 text-xs">
                    Qty: {item.quantity} × ৳{item.price}
                  </p>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">৳{item.price * item.quantity}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 dark:border-white/10 pt-3 sm:pt-4 mb-4 sm:mb-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600 dark:text-gray-400">Subtotal ({totalItems} items)</span>
                <span className="font-medium">৳{totalPrice}</span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                <span className={`font-semibold ${totalPrice >= 5000 ? "text-emerald-600" : "text-gray-900 dark:text-white"}`}>
                  {totalPrice >= 5000 ? "Free" : "৳100"}
                </span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600 dark:text-gray-400">Tax</span>
                <span className="font-medium text-xs sm:text-sm">Calculated at checkout</span>
              </div>
              <div className="border-t border-gray-200 dark:border-white/10 pt-2 sm:pt-3">
                <div className="flex justify-between">
                  <span className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                  <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                    ৳{totalPrice + (totalPrice >= 5000 || totalPrice === 0 ? 0 : 100)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Button */}
          <Link
            href="/checkout"
            className={`w-full flex items-center justify-center gap-2 h-11 px-4 rounded-xl font-bold transition-all text-sm ${
              items.length > 0
                ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white shadow-sm shadow-orange-500/20"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
            onClick={(e) => items.length === 0 && e.preventDefault()}
          >
            <HiOutlineCreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
            Proceed to Checkout
          </Link>

          {/* Trust Badges */}
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200 dark:border-white/10">
            <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2 sm:gap-3">
                <HiOutlineShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#EA580C] shrink-0" />
                <span>Secure checkout</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <FiTruck className="w-4 h-4 sm:w-5 sm:h-5 text-[#EA580C] shrink-0" />
                <span>Free shipping on orders over ৳5,000</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;