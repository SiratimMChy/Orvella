"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight, FiHeart } from "react-icons/fi";
import Swal from "sweetalert2";
import CartButton from "../Links/CartButton";
import StarRating from "../ui/StarRating";
import { useWishlist } from "../providers/WishlistProvider";

const emptySubscribe = () => () => {};

const ProductCard = ({ product, isNew = false, eager = false }) => {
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

  const { isWishlisted, toggleWishlist } = useWishlist();
  const [failedSrc, setFailedSrc] = useState(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const saved = mounted && isWishlisted(_id);

  const rawImageSrc =
    typeof image === "string" && image.trim()
      ? image.trim()
      : "/placeholder-product.svg";
  const resolvedImageSrc =
    failedSrc === rawImageSrc ? "/placeholder-product.svg" : rawImageSrc;
  const isExternalImage = /^https?:\/\//i.test(resolvedImageSrc);

  const displayPrice =
    typeof finalPrice === "number"
      ? finalPrice
      : Math.round(price - (price * discount) / 100);

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    }).fire({
      icon: "success",
      title: added ? "Saved to Wishlist" : "Removed from Wishlist",
    });
  };

  return (
    <article className="group flex flex-col h-full bg-white dark:bg-[#14161B] rounded-xl border border-gray-200/80 dark:border-white/10 hover:border-orange-200 dark:hover:border-orange-500/40 overflow-hidden transition-all duration-250 hover:shadow-[0_12px_28px_-14px_rgba(234,88,12,0.25)]">
      {/* Full-Bleed Clothing Image Frame */}
      <Link
        href={`/products/${_id}`}
        className="relative aspect-[3/2] w-full overflow-hidden bg-gray-100 dark:bg-[#1C1F26] block"
      >
        <Image
          src={resolvedImageSrc}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          loading={eager ? "eager" : "lazy"}
          unoptimized={isExternalImage}
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
          onError={() => {
            if (rawImageSrc !== "/placeholder-product.svg") {
              setFailedSrc(rawImageSrc);
            }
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

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
          className={`absolute top-2 right-2 z-10 h-7 w-7 rounded-full flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer ${
            saved
              ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm"
              : "bg-white/90 text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:bg-[#0F1114]/75 dark:text-gray-200 dark:hover:text-[#FB923C]"
          }`}
        >
          <FiHeart className={`w-3.5 h-3.5 ${saved ? "fill-white" : ""}`} />
        </button>

        <span
          aria-hidden="true"
          className="hidden sm:flex absolute bottom-2 right-2 h-7 w-7 rounded-full bg-white/95 text-gray-900 items-center justify-center shadow opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
        >
          <FiArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </Link>

      {/* Compact Details */}
      <div className="p-2 sm:p-3 flex flex-col flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
            {category || "Orvella"}
          </span>
          {ratings > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
              <StarRating rating={ratings} size={11} />
              <span className="text-[10.5px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums leading-none">
                {Number(ratings).toFixed(1)}
              </span>
            </span>
          )}
          {sold > 0 && (
            <span className="sm:hidden text-[9.5px] font-semibold text-gray-400 shrink-0 tabular-nums">
              {sold}+ sold
            </span>
          )}
        </div>

        <Link href={`/products/${_id}`} className="mb-1.5 block min-w-0">
          <h3 className="text-[11.5px] min-[380px]:text-xs sm:text-[13.5px] font-bold text-gray-900 dark:text-gray-100 group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] line-clamp-1 leading-snug transition-colors">
            {title}
          </h3>
        </Link>

        {(ratings > 0 || reviews > 0) && (
          <div className="flex sm:hidden items-center justify-between gap-1.5 mb-1.5 min-w-0">
            <span className="text-[9.5px] font-medium text-gray-400 truncate tabular-nums">
              {reviews > 0 ? `(${reviews})` : ""}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              {ratings > 0 && <StarRating rating={ratings} size={10} />}
              <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums leading-none">
                {ratings > 0 ? Number(ratings).toFixed(1) : ""}
              </span>
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5 mt-auto mb-2">
          <div className="flex items-baseline gap-1 sm:gap-1.5 min-w-0">
            <span className="text-[13px] min-[380px]:text-sm sm:text-[15.5px] font-extrabold text-gray-900 dark:text-white tracking-tight">
              ৳{displayPrice.toLocaleString()}
            </span>
            {discount > 0 && (
              <span className="text-[10px] sm:text-[10.5px] text-gray-400 line-through font-medium">
                ৳{price.toLocaleString()}
              </span>
            )}
          </div>
          {sold > 0 && (
            <span className="hidden sm:inline text-[10px] font-semibold text-gray-400 shrink-0 tabular-nums">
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
