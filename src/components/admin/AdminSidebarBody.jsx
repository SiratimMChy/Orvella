"use client";

import React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  FiArrowUpRight,
  FiBarChart2,
  FiGrid,
  FiLogOut,
  FiPackage,
} from "react-icons/fi";
import Logo from "@/components/layouts/Logo";
import ThemeToggle from "@/components/Links/ThemeToggle";

const NAV_ITEMS = [
  { key: "dashboard", href: "/dashboard", label: "Dashboard", icon: FiBarChart2 },
  { key: "orders", href: "/orders", label: "Manage Orders", icon: FiPackage },
  { key: "products", href: "/add-product", label: "Manage Products", icon: FiGrid },
];

const getInitials = (name, email) => {
  const source = (name || email || "A").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

const AdminSidebarBody = ({ active, user, onNavigate }) => {
  const initials = getInitials(user?.name, user?.email);

  return (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-gray-200/80 dark:border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Logo className="h-6 w-auto" onClick={onNavigate} />
          <span className="px-1.5 py-0.5 rounded bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[9.5px] font-bold uppercase tracking-wider shrink-0">
            Admin
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
            Console
          </p>
          <nav aria-label="Admin sidebar navigation" className="space-y-1">
            {NAV_ITEMS.map(({ key, href, label, icon: Icon }) => {
              const isActive = active === key;
              return (
                <Link
                  key={key}
                  href={href}
                  onClick={onNavigate}
                  className={`flex items-center gap-2.5 h-10 px-3 rounded-xl text-[13px] font-semibold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
            Storefront
          </p>
          <Link
            href="/products"
            onClick={onNavigate}
            className="flex items-center justify-between h-9 px-3 rounded-xl text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
          >
            <span>View Store</span>
            <FiArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </Link>
        </div>
      </div>

      <div className="p-3 border-t border-gray-200/80 dark:border-white/10 space-y-2.5 shrink-0">
        <ThemeToggle variant="drawer" className="text-[13px] py-2" />
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="h-8 w-8 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
              {user?.name || "Admin"}
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
              {user?.email || ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full h-9 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
        >
          <FiLogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default AdminSidebarBody;
