"use client";

import React from "react";
import Link from "next/link";
import { FiX } from "react-icons/fi";

const AnnouncementBar = ({ show, onDismiss }) => {
  if (!show) return null;

  return (
    <div className="relative bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C] text-white">
      <div className="w-full md:w-11/12 max-w-7xl mx-auto px-7 sm:px-10 h-8 flex items-center justify-center text-[10.5px] sm:text-xs font-semibold tracking-wide">
        <p className="truncate">
          <span>
            New Season<span className="hidden sm:inline"> Collection</span> — Up to 25% OFF
          </span>
          <Link
            href="/products"
            className="ml-1.5 sm:ml-2 font-bold text-white underline underline-offset-2 hover:text-orange-100 transition-colors"
          >
            Shop Now
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss announcement"
        className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors"
      >
        <FiX className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default AnnouncementBar;
