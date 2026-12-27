"use client";

import React from "react";
import {
  FiArrowRight,
  FiBarChart2,
  FiHeart,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";
import Logo from "./Logo";
import NavLink from "../Links/NavLink";
import ThemeToggle from "../Links/ThemeToggle";
import { INFO_LINKS, SHOP_LINKS } from "./navData";
import MobileDrawerFooter from "./MobileDrawerFooter";

const MobileNavDrawer = ({
  mobileOpen,
  onClose,
  onOpenSearch,
  safeWishlistCount,
  cartCount,
  badgeText,
  status,
  isAdmin,
  user,
}) => (
  <div
    aria-hidden={!mobileOpen}
    className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
      mobileOpen
        ? "opacity-100 pointer-events-auto"
        : "opacity-0 pointer-events-none"
    }`}
  >
    <div
      onClick={onClose}
      className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs"
    />

    <aside
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className={`fixed top-0 left-0 bottom-0 w-[85vw] max-w-xs bg-white dark:bg-[#111318] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100 dark:border-white/10 shrink-0">
        <Logo className="h-9 w-auto" onClick={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex items-center justify-center h-9 w-9 rounded-full text-gray-600 dark:text-gray-300 hover:text-[#EA580C] hover:bg-orange-50 dark:hover:bg-white/10 transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2 space-y-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full flex items-center gap-2.5 h-10 px-3.5 rounded-xl bg-gray-100 dark:bg-white/[0.06] hover:bg-orange-50 dark:hover:bg-white/[0.1] text-[13.5px] font-medium text-gray-500 dark:text-gray-300 hover:text-[#EA580C] transition-colors"
        >
          <FiSearch className="w-4 h-4 shrink-0" />
          <span>Search products...</span>
        </button>
        <ThemeToggle variant="drawer" />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <div>
          <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Shop
          </p>
          <div className="space-y-0.5">
            {SHOP_LINKS.map((item) => (
              <NavLink key={item.href} href={item.href} variant="mobile" onClick={onClose}>
                <span>{item.label}</span>
                <FiArrowRight className="w-3.5 h-3.5 opacity-60" />
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Explore
          </p>
          <div className="space-y-0.5">
            <NavLink href="/" variant="mobile" onClick={onClose}>
              Home
            </NavLink>
            <NavLink href="/wishlist" variant="mobile" onClick={onClose}>
              <span className="flex items-center gap-2.5">
                <FiHeart className="w-4 h-4 opacity-80" />
                Wishlist
              </span>
              {safeWishlistCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold leading-none">
                  {safeWishlistCount > 99 ? "99+" : safeWishlistCount}
                </span>
              )}
            </NavLink>
            {INFO_LINKS.map((link) => (
              <NavLink key={link.href} href={link.href} variant="mobile" onClick={onClose}>
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        {status === "authenticated" && (
          <div>
            <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {isAdmin ? "Admin" : "Account"}
            </p>
            <div className="space-y-0.5">
              {isAdmin ? (
                <NavLink href="/dashboard" variant="mobile" onClick={onClose}>
                  <span className="flex items-center gap-2.5">
                    <FiBarChart2 className="w-4 h-4 opacity-80" />
                    Dashboard
                  </span>
                </NavLink>
              ) : (
                <NavLink href="/my-orders" variant="mobile" onClick={onClose}>
                  <span className="flex items-center gap-2.5">
                    <FiUser className="w-4 h-4 opacity-80" />
                    My Orders
                  </span>
                </NavLink>
              )}
              <NavLink href="/cart" variant="mobile" onClick={onClose}>
                <span className="flex items-center gap-2.5">
                  <FiShoppingBag className="w-4 h-4 opacity-80" />
                  Shopping Cart
                </span>
                {cartCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold leading-none">
                    {badgeText}
                  </span>
                )}
              </NavLink>
            </div>
          </div>
        )}
      </div>

      <MobileDrawerFooter status={status} user={user} onClose={onClose} />
    </aside>
  </div>
);

export default MobileNavDrawer;
