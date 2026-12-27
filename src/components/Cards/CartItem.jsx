"use client";

import {
  decreaseItemDb,
  deleteItemsFromCart,
  increaseItemDb,
} from "@/actions/server/cart";
import Image from "next/image";
import { useState } from "react";
import Swal from "sweetalert2";
import { CartPriceActions, CartQuantityControls } from "./CartItemActions";

const CartItem = ({ item, removeItem, updateQuantity }) => {
  const { title, image, quantity, price, _id, selectedColor, selectedSize } = item;
  const [loading, setLoading] = useState(false);

  const handleDeleteCart = async () => {
    setLoading(true);
    Swal.fire({
      title: "Remove item?",
      text: "This item will be removed from your cart",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF7426",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, remove it",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteItemsFromCart(_id);

        if (res.success) {
          removeItem(_id);
          window.dispatchEvent(new Event("orvella:cart-updated"));
          Swal.fire({
            title: "Removed!",
            text: "Item has been removed from your cart",
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
          });
        } else {
          Swal.fire({
            title: "Error!",
            text: "Something went wrong. Please try again.",
            icon: "error",
          });
        }
      }
      setLoading(false);
    });
  };

  const onIncrease = async () => {
    setLoading(true);
    const result = await increaseItemDb(_id, quantity);
    if (result.success) {
      updateQuantity(_id, quantity + 1);
      window.dispatchEvent(new Event("orvella:cart-updated"));
    } else {
      Swal.fire({ title: "Error!", text: "Could not update quantity", icon: "error" });
    }
    setLoading(false);
  };

  const onDecrease = async () => {
    setLoading(true);
    const result = await decreaseItemDb(_id, quantity);
    if (result.success) {
      updateQuantity(_id, quantity - 1);
      window.dispatchEvent(new Event("orvella:cart-updated"));
    } else {
      Swal.fire({ title: "Error!", text: "Could not update quantity", icon: "error" });
    }
    setLoading(false);
  };

  return (
    <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/10 rounded-lg sm:rounded-xl p-2.5 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-2.5 sm:gap-4">
        <div className="w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 relative shrink-0">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 640px) 64px, (max-width: 768px) 80px, 96px"
            unoptimized={/^https?:\/\//i.test(image || "")}
            className="object-cover rounded-md sm:rounded-lg"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base md:text-lg mb-1 line-clamp-2">
            {title}
          </h3>
          {(selectedColor || selectedSize) && (
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {selectedColor && (
                <span className="px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[10.5px] font-bold">
                  Color: {selectedColor}
                </span>
              )}
              {selectedSize && (
                <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 text-[10.5px] font-bold">
                  Size: {selectedSize}
                </span>
              )}
            </div>
          )}
          <p className="text-gray-600 dark:text-gray-400 mb-2 sm:mb-4 text-xs sm:text-sm">
            <span className="font-medium">৳{price}</span> each
          </p>

          <CartQuantityControls
            quantity={quantity}
            loading={loading}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
          />
        </div>

        <CartPriceActions
          price={price}
          quantity={quantity}
          loading={loading}
          onDelete={handleDeleteCart}
        />
      </div>
    </div>
  );
};

export default CartItem;
