"use client";

import React, { useState } from "react";
import { FiHeart, FiMinus, FiPlus } from "react-icons/fi";
import CartButton from "../Links/CartButton";

const ProductDetailsClient = ({
  product,
  colors = [],
  sizes = [],
  stock = 0,
}) => {
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [selectedSize, setSelectedSize] = useState(sizes[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const maxQty = Math.max(1, Math.min(stock || 10, 10));

  return (
    <div className="space-y-5">
      {/* Colors */}
      {colors.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Color:{" "}
            <span className="text-gray-900 normal-case tracking-normal">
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
                      : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:text-[#EA580C]"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes */}
      {sizes.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Size:{" "}
            <span className="text-gray-900 normal-case tracking-normal">
              {selectedSize}
            </span>
          </p>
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
                      ? "border-[#0F1114] bg-[#0F1114] text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-[#EF7426] hover:text-[#EA580C]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & Actions */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Quantity
          </span>
          <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || stock === 0}
              aria-label="Decrease quantity"
              className="h-9 w-9 flex items-center justify-center text-gray-600 hover:bg-orange-50 hover:text-[#EA580C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <FiMinus className="w-3.5 h-3.5" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-gray-900 tabular-nums border-x border-gray-100">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty || stock === 0}
              aria-label="Increase quantity"
              className="h-9 w-9 flex items-center justify-center text-gray-600 hover:bg-orange-50 hover:text-[#EA580C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
              disabled={stock === 0}
              className="!h-11 !rounded-xl !text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setWishlisted((prev) => !prev)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              wishlisted
                ? "border-[#EF7426] bg-orange-50 text-[#EA580C]"
                : "border-gray-200 bg-white text-gray-600 hover:border-[#EF7426] hover:text-[#EA580C] hover:bg-orange-50/60"
            }`}
          >
            <FiHeart className={`w-5 h-5 ${wishlisted ? "fill-[#EA580C]" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsClient;
