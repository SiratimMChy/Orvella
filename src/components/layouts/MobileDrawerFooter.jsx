"use client";

import React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { FiLogOut } from "react-icons/fi";

const MobileDrawerFooter = ({ status, user, onClose }) => (
  <div className="p-4 border-t border-gray-100 dark:border-white/10 bg-orange-50/40 dark:bg-white/[0.03] shrink-0">
    {status === "authenticated" ? (
      <div className="space-y-3">
        <div className="min-w-0">
          <p className="text-[13.5px] font-bold text-gray-900 dark:text-white truncate">
            {user?.name || "Orvella Member"}
          </p>
          <p className="text-[12px] text-gray-500 dark:text-gray-400 truncate">
            {user?.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            signOut({ callbackUrl: "/" });
          }}
          className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13.5px] font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
        >
          <FiLogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/login"
          onClick={onClose}
          className="inline-flex items-center justify-center h-10 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13.5px] font-semibold shadow-sm shadow-orange-500/20 transition-all"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          onClick={onClose}
          className="inline-flex items-center justify-center h-10 rounded-xl border-2 border-[#EF7426] bg-white dark:bg-transparent hover:bg-orange-50 dark:hover:bg-orange-500/10 text-[#EA580C] dark:text-[#FB923C] text-[13.5px] font-semibold transition-colors"
        >
          Register
        </Link>
      </div>
    )}
  </div>
);

export default MobileDrawerFooter;
