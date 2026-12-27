"use client";

import { handleCart } from "@/actions/server/cart";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { FiLoader, FiShoppingBag } from "react-icons/fi";
import Swal from "sweetalert2";

const CartButton = ({
  product,
  quantity = 1,
  selectedColor = "",
  selectedSize = "",
  disabled = false,
  className = "",
}) => {
  const { status } = useSession();
  const path = usePathname();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const isLogin = status === "authenticated";

  const handleAdd2Cart = async () => {
    setIsLoading(true);

    if (isLogin) {
      const result = await handleCart(product._id, quantity, {
        color: selectedColor,
        size: selectedSize,
      });

      if (result.success) {
        window.dispatchEvent(new Event("orvella:cart-updated"));
        const variantNote = [
          selectedColor ? `Color: ${selectedColor}` : "",
          selectedSize ? `Size: ${selectedSize}` : "",
        ]
          .filter(Boolean)
          .join(" • ");

        const swalResult = await Swal.fire({
          title: "Added to Cart!",
          text: variantNote
            ? `${product.title} (${variantNote}) has been added to your cart.`
            : `${product.title} has been added to your cart.`,
          icon: "success",
          showCancelButton: true,
          confirmButtonColor: "#EF7426",
          cancelButtonColor: "#6b7280",
          confirmButtonText: "Go to Cart",
          cancelButtonText: "Continue Shopping",
          allowOutsideClick: true,
          allowEscapeKey: true,
        });

        if (swalResult.isConfirmed) {
          router.push("/cart");
        }
      } else {
        Swal.fire({
          title: "Error!",
          text: "Something went wrong. Please try again.",
          icon: "error",
          confirmButtonColor: "#EF7426",
        });
      }
      setIsLoading(false);
    } else {
      router.push(`/login?callbackUrl=${path}`);
      setIsLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <button
        type="button"
        disabled
        className={`w-full h-8 sm:h-9 rounded-lg bg-gray-100 animate-pulse text-transparent flex items-center justify-center ${className}`}
      >
        Loading
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={isLoading || disabled}
      onClick={handleAdd2Cart}
      className={`w-full h-8 sm:h-9 px-2 sm:px-3 rounded-lg font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
        disabled
          ? "bg-gray-200 text-gray-500"
          : "bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white shadow-sm shadow-orange-500/20 hover:shadow-md hover:shadow-orange-500/30"
      } ${className}`}
    >
      {isLoading ? (
        <>
          <FiLoader className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span className="truncate">Adding...</span>
        </>
      ) : disabled ? (
        <span className="truncate">Out of Stock</span>
      ) : (
        <>
          <FiShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Add to Cart</span>
          <span className="sm:hidden">Add</span>
        </>
      )}
    </button>
  );
};

export default CartButton;
