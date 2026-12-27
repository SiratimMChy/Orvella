"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

const NavLink = ({
  href,
  children,
  onClick,
  variant = "desktop",
  className = "",
}) => {
  const path = usePathname();
  const isActive =
    href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);

  if (variant === "mobile") {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-current={isActive ? "page" : undefined}
        className={`flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-[15px] font-semibold transition-colors duration-200 ${
          isActive
            ? "bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]"
            : "text-gray-700 hover:bg-orange-50/70 hover:text-[#EA580C] dark:text-gray-200 dark:hover:bg-white/[0.06] dark:hover:text-[#FB923C]"
        } ${className}`}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={`relative inline-flex items-center py-2 text-[14.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 rounded-sm after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2.5px] after:rounded-full after:bg-gradient-to-r after:from-[#F97316] after:to-[#EA580C] after:transition-transform after:duration-200 after:origin-center ${
        isActive
          ? "text-[#EA580C] dark:text-[#FB923C] after:scale-x-100"
          : "text-gray-700 hover:text-[#EA580C] dark:text-gray-200 dark:hover:text-[#FB923C] after:scale-x-0 hover:after:scale-x-100"
      } ${className}`}
    >
      {children}
    </Link>
  );
};

export default NavLink;
