"use client";

import { getCart } from "@/actions/server/cart";
import CheckOut from "@/components/home/CheckOut";
import { useEffect, useState } from "react";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import Link from "next/link";

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCart = async () => {
      const items = await getCart();
      
      // Convert all ObjectIds to strings
      const formattedItems = items.map((item) => ({
        _id: item._id?.toString() || item._id,
        productId: item.productId?.toString() || item.productId,
        email: item.email,
        title: item.title,
        quantity: item.quantity,
        image: item.image,
        price: item.price,
        username: item.username,
        selectedColor: item.selectedColor || "",
        selectedSize: item.selectedSize || "",
      }));
      
      setCartItems(formattedItems);
      setLoading(false);
    };
    fetchCart();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-[#EF7426] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <HiOutlineShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Add some items to your cart to checkout</p>
          <Link
            href="/products"
            className="inline-block bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white px-7 py-2.5 rounded-full font-bold text-sm transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] py-7 lg:py-10">
      <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">Checkout</h1>
          <p className="text-gray-600 dark:text-gray-400">Complete your order by filling in the details below</p>
        </div>
        
        <CheckOut cartItems={cartItems} />
      </div>
    </div>
  );
}