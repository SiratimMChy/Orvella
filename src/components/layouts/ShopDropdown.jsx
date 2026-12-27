"use client";

import React from "react";
import Link from "next/link";
import { FiArrowRight, FiChevronDown } from "react-icons/fi";
import { SHOP_LINKS } from "./navData";

const ShopDropdown = ({
  shopRef,
  pathname,
  isShopActive,
  shopOpen,
  onOpen,
  onClose,
  onToggle,
}) => (
  <li
    ref={shopRef}
    className="relative"
    onMouseEnter={onOpen}
    onMouseLeave={onClose}
  >
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={shopOpen}
      aria-haspopup="menu"
      className={`relative inline-flex items-center gap-1 py-2 text-[14.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 rounded-sm after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2.5px] after:rounded-full after:bg-gradient-to-r after:from-[#F97316] after:to-[#EA580C] after:transition-transform after:duration-200 after:origin-center ${
        isShopActive || shopOpen
          ? "text-[#EA580C] dark:text-[#FB923C] after:scale-x-100"
          : "text-gray-700 hover:text-[#EA580C] dark:text-gray-200 dark:hover:text-[#FB923C] after:scale-x-0 hover:after:scale-x-100"
      }`}
    >
      Shop
      <FiChevronDown
        className={`w-4 h-4 transition-transform duration-200 ${
          shopOpen ? "rotate-180 text-[#EA580C]" : "text-gray-500"
        }`}
      />
    </button>

    {shopOpen && (
      <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50">
        <div
          role="menu"
          className="w-72 p-2 rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.22)]"
        >
          {SHOP_LINKS.map((item, idx) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <React.Fragment key={item.href}>
                {idx === 1 && (
                  <div className="my-1.5 mx-2 border-t border-gray-100 dark:border-white/10" />
                )}
                <Link
                  href={item.href}
                  role="menuitem"
                  onClick={onClose}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-150 ${
                    isActive
                      ? "bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]"
                      : "hover:bg-orange-50/70 text-gray-800 dark:text-gray-200 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <span
                    className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                        : "bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C] group-hover:bg-gradient-to-r group-hover:from-[#F97316] group-hover:to-[#EA580C] group-hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-bold leading-snug group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] transition-colors">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      {item.desc}
                    </p>
                  </div>
                  <FiArrowRight className="w-3.5 h-3.5 text-[#EA580C] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
                </Link>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    )}
  </li>
);

export default ShopDropdown;
