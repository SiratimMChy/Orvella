"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  FiBarChart2,
  FiHeart,
  FiLogOut,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";

const AccountMenuDropdown = ({
  user,
  isAdmin,
  initials,
  showImage,
  onImageError,
  cartCount,
  onClose,
}) => (
  <div
    role="menu"
    className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.2)] overflow-hidden z-50"
  >
    <div className="px-4 py-3.5 bg-gradient-to-r from-orange-50 to-orange-50/40 dark:from-orange-500/15 dark:to-transparent border-b border-orange-100 dark:border-white/10">
      <div className="flex items-center gap-3">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user?.name || "User"}
            referrerPolicy="no-referrer"
            onError={onImageError}
            className="h-9 w-9 rounded-full object-cover ring-2 ring-orange-200 shrink-0"
          />
        ) : (
          <span className="h-9 w-9 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-[13.5px] font-bold text-gray-900 dark:text-white truncate">
              {user?.name || "Orvella Member"}
            </p>
            {isAdmin && (
              <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10px] font-bold uppercase tracking-wide">
                Admin
              </span>
            )}
          </div>
          <p className="text-[12px] text-gray-500 dark:text-gray-400 truncate">
            {user?.email}
          </p>
        </div>
      </div>
    </div>

    <div className="p-1.5 space-y-0.5">
      {isAdmin ? (
        <Link
          href="/dashboard"
          role="menuitem"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:text-gray-200 dark:hover:bg-white/[0.06] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiBarChart2 className="w-4 h-4" />
          Dashboard
        </Link>
      ) : (
        <Link
          href="/my-orders"
          role="menuitem"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:text-gray-200 dark:hover:bg-white/[0.06] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiUser className="w-4 h-4" />
          My Orders
        </Link>
      )}

      <Link
        href="/wishlist"
        role="menuitem"
        onClick={onClose}
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:text-gray-200 dark:hover:bg-white/[0.06] dark:hover:text-[#FB923C] transition-colors"
      >
        <FiHeart className="w-4 h-4" />
        Wishlist
      </Link>

      <Link
        href="/cart"
        role="menuitem"
        onClick={onClose}
        className="flex items-center justify-between px-3 py-2 rounded-xl text-[13.5px] font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:text-gray-200 dark:hover:bg-white/[0.06] dark:hover:text-[#FB923C] transition-colors"
      >
        <span className="flex items-center gap-2.5">
          <FiShoppingBag className="w-4 h-4" />
          Shopping Cart
        </span>
        {cartCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold leading-none">
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        )}
      </Link>
    </div>

    <div className="p-2 border-t border-gray-100 dark:border-white/10">
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          signOut({ callbackUrl: "/" });
        }}
        className="w-full h-9 flex items-center justify-center gap-2 px-3 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
      >
        <FiLogOut className="w-3.5 h-3.5" />
        Sign Out
      </button>
    </div>
  </div>
);

export default AccountMenuDropdown;
