"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight, FiStar } from "react-icons/fi";
import CartButton from "../Links/CartButton";

const ProductCard = ({ product, isNew = false }) => {
  const {
    _id,
    title = "",
    image = "/placeholder-product.svg",
    category = "",
    reviews = 0,
    ratings = 0,
    price = 0,
    finalPrice,
    discount = 0,
    sold = 0,
  } = product;

  const displayPrice =
    typeof finalPrice === "number"
      ? finalPrice
      : Math.round(price - (price * discount) / 100);

  return (
    <article className="group flex flex-col h-full bg-white rounded-xl border border-gray-200/80 hover:border-orange-200 overflow-hidden transition-all duration-250 hover:shadow-[0_12px_28px_-14px_rgba(234,88,12,0.2)]">
      {/* Full-Bleed Clothing Image Frame */}
      <Link
        href={`/products/${_id}`}
        className="relative aspect-[3/2] w-full overflow-hidden bg-gray-100 block"
      >
        <Image
          src={image || "/placeholder-product.svg"}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = "/placeholder-product.svg";
          }}
        />

        <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
          {isNew && (
            <span className="px-1.5 py-0.5 rounded bg-[#0F1114] text-white text-[9.5px] font-bold uppercase tracking-wider leading-none">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[9.5px] font-bold leading-none">
              -{discount}%
            </span>
          )}
        </div>

        <span
          aria-hidden="true"
          className="hidden sm:flex absolute bottom-2 right-2 h-7 w-7 rounded-full bg-white/95 text-gray-900 items-center justify-center shadow opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
        >
          <FiArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </Link>

      {/* Compact Details */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
            {category || "Orvella"}
          </span>
          {(ratings > 0 || reviews > 0) && (
            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-gray-500 shrink-0">
              <FiStar className="w-3 h-3 text-[#F97316] fill-[#F97316]" />
              {ratings > 0 ? ratings : reviews}
            </span>
          )}
        </div>

        <Link href={`/products/${_id}`} className="mb-1.5 block">
          <h3 className="text-xs sm:text-[13.5px] font-bold text-gray-900 group-hover:text-[#EA580C] line-clamp-1 leading-snug transition-colors">
            {title}
          </h3>
        </Link>

        <div className="flex items-baseline justify-between gap-1.5 mt-auto mb-2.5">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="text-sm sm:text-[15.5px] font-extrabold text-gray-900 tracking-tight">
              ৳{displayPrice.toLocaleString()}
            </span>
            {discount > 0 && (
              <span className="text-[10.5px] text-gray-400 line-through font-medium">
                ৳{price.toLocaleString()}
              </span>
            )}
          </div>
          {sold > 0 && (
            <span className="text-[10px] font-semibold text-gray-400 shrink-0">
              {sold}+ sold
            </span>
          )}
        </div>

        <CartButton product={product} />
      </div>
    </article>
  );
};

export default ProductCard;
