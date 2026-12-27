"use client";

import React, { useState, useSyncExternalStore } from "react";
import { FiBookOpen, FiHeart, FiMinus, FiPlus } from "react-icons/fi";
import Swal from "sweetalert2";
import CartButton from "../Links/CartButton";
import SizeChartModal from "./SizeChartModal";
import { useWishlist } from "../providers/WishlistProvider";

const emptySubscribe = () => () => {};

const ProductDetailsClient = ({
  product,
  colors = [],
  sizes = [],
  stock = 0,
}) => {
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [selectedSize, setSelectedSize] = useState(sizes[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const { isWishlisted, toggleWishlist } = useWishlist();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const saved = mounted && isWishlisted(product?._id);
  const maxQty = Math.max(1, Math.min(stock || 10, 10));

  const handleWishlist = () => {
    const added = toggleWishlist(product);
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
    }).fire({
      icon: "success",
      title: added ? "Saved to Wishlist" : "Removed from Wishlist",
    });
  };

  return (
    <div className="space-y-5">
      {/* Colors */}
      {colors.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Color:{" "}
            <span className="text-gray-900 dark:text-white normal-case tracking-normal">
              {selectedColor}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const active = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                    active
                      ? "border-[#EF7426] bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                      : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:text-[#EA580C] dark:border-white/15 dark:bg-white/[0.05] dark:text-gray-200 dark:hover:border-orange-400"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes + Size Guide Trigger */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          {sizes.length > 0 ? (
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Size:{" "}
              <span className="text-gray-900 dark:text-white normal-case tracking-normal">
                {selectedSize}
              </span>
            </p>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] dark:text-[#FB923C] hover:underline cursor-pointer"
          >
            <FiBookOpen className="w-3.5 h-3.5" />
            Size Guide
          </button>
        </div>

        {sizes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-11 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                    active
                      ? "border-[#0F1114] bg-[#0F1114] text-white dark:border-[#F97316] dark:bg-gradient-to-r dark:from-[#F97316] dark:to-[#EA580C]"
                      : "border-gray-200 bg-white text-gray-700 hover:border-[#EF7426] hover:text-[#EA580C] dark:border-white/15 dark:bg-white/[0.05] dark:text-gray-200 dark:hover:border-orange-400"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Quantity & Actions */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Quantity
          </span>
          <div className="inline-flex items-center rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-white/[0.05] overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || stock === 0}
              aria-label="Decrease quantity"
              className="h-9 w-9 flex items-center justify-center text-gray-600 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-white/10 hover:text-[#EA580C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <FiMinus className="w-3.5 h-3.5" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-gray-900 dark:text-white tabular-nums border-x border-gray-100 dark:border-white/10">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty || stock === 0}
              aria-label="Increase quantity"
              className="h-9 w-9 flex items-center justify-center text-gray-600 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-white/10 hover:text-[#EA580C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <FiPlus className="w-3.5 h-3.5" />
            </button>
          </div>
          {stock > 0 && (
            <span className="text-xs font-medium text-gray-400">
              {stock} available
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex-1">
            <CartButton
              product={product}
              quantity={quantity}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              disabled={stock === 0}
              className="!h-11 !rounded-xl !text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={saved}
            className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              saved
                ? "border-[#EF7426] bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C]"
                : "border-gray-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-gray-600 dark:text-gray-200 hover:border-[#EF7426] hover:text-[#EA580C] hover:bg-orange-50/60 dark:hover:bg-white/10"
            }`}
          >
            <FiHeart className={`w-5 h-5 ${saved ? "fill-[#EA580C] dark:fill-[#FB923C]" : ""}`} />
          </button>
        </div>
      </div>

      <SizeChartModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        defaultCategory={product?.category || "Men Wear"}
      />
    </div>
  );
};

export default ProductDetailsClient;
