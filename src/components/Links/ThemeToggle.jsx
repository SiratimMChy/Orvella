"use client";

import React, { useSyncExternalStore } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../providers/ThemeProvider";

const emptySubscribe = () => () => {};

const ThemeToggle = ({ variant = "icon", className = "" }) => {
  const { isDark, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeDark = mounted && isDark;
  const label = activeDark ? "Switch to light mode" : "Switch to dark mode";

  if (variant === "drawer") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-semibold bg-gray-100 hover:bg-orange-50 text-gray-800 hover:text-[#EA580C] dark:bg-white/[0.06] dark:hover:bg-white/[0.1] dark:text-gray-200 dark:hover:text-[#FB923C] transition-colors cursor-pointer ${className}`}
      >
        <span className="flex items-center gap-2.5">
          {activeDark ? (
            <FiSun className="w-4 h-4 text-[#FB923C]" />
          ) : (
            <FiMoon className="w-4 h-4 text-[#EA580C]" />
          )}
          {activeDark ? "Light Mode" : "Dark Mode"}
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            activeDark ? "bg-gradient-to-r from-[#F97316] to-[#EA580C]" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
              activeDark ? "translate-x-[18px]" : "translate-x-1"
            }`}
          />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 cursor-pointer ${className}`}
    >
      {activeDark ? (
        <FiSun className="w-[18px] h-[18px]" />
      ) : (
        <FiMoon className="w-[18px] h-[18px]" />
      )}
    </button>
  );
};

export default ThemeToggle;
