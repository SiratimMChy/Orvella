"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";

const OrvellaSelect = ({
  options = [],
  value = "",
  onChange,
  placeholder = "Select option",
  ariaLabel,
  className = "",
  size = "md",
  align = "left",
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const heightClass = size === "sm" ? "h-8 px-2.5 text-xs rounded-lg" : "h-10 px-3.5 text-sm rounded-xl";

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        className={`w-full ${heightClass} inline-flex items-center justify-between gap-2 font-semibold bg-white dark:bg-[#14161B] text-gray-800 dark:text-gray-100 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-orange-500/20 ${
          open
            ? "border-[#EF7426] ring-3 ring-orange-500/15"
            : "border-gray-200 dark:border-white/15 hover:border-orange-300 dark:hover:border-orange-500/40"
        }`}
      >
        <span className={`truncate ${!selectedOption ? "text-gray-400 font-medium" : ""}`}>
          {displayLabel}
        </span>
        <FiChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-[#EA580C] dark:text-[#FB923C]" : "text-gray-400"
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute ${align === "right" ? "right-0" : "left-0"} mt-1.5 min-w-full w-max max-w-[260px] max-h-60 overflow-y-auto p-1.5 rounded-xl bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/15 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.28)] z-50 space-y-0.5`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={String(opt.value)} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    size === "sm" ? "text-xs" : "text-[13px]"
                  } ${
                    isSelected
                      ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-bold shadow-xs"
                      : "text-gray-700 dark:text-gray-200 font-medium hover:bg-orange-50 hover:text-[#EA580C] dark:hover:bg-orange-500/15 dark:hover:text-[#FB923C]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <FiCheck className="w-3.5 h-3.5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default OrvellaSelect;
