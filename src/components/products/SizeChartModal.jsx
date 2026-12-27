"use client";

import React, { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";

const SIZE_TABLES = {
  "Men Wear": {
    label: "Men",
    columns: ["Size", "Chest (in)", "Length (in)", "Shoulder (in)"],
    rows: [
      ["S", "38", "27", "17"],
      ["M", "40", "28", "18"],
      ["L", "42", "29", "19"],
      ["XL", "44", "30", "20"],
      ["XXL", "46", "31", "21"],
    ],
  },
  "Ladies Wear": {
    label: "Ladies",
    columns: ["Size", "Bust (in)", "Length (in)", "Waist (in)"],
    rows: [
      ["XS", "34", "38", "28"],
      ["S", "36", "39", "30"],
      ["M", "38", "40", "32"],
      ["L", "40", "41", "34"],
      ["XL", "42", "42", "36"],
    ],
  },
  "Kids Wear": {
    label: "Kids",
    columns: ["Age / Size", "Chest (in)", "Length (in)", "Height (cm)"],
    rows: [
      ["2–3Y", "22", "15", "92–98"],
      ["4–5Y", "24", "17", "104–110"],
      ["6–7Y", "26", "19", "116–122"],
      ["8–9Y", "28", "21", "128–134"],
      ["10–12Y", "30", "23", "140–152"],
    ],
  },
};

const TAB_KEYS = Object.keys(SIZE_TABLES);

const SizeChartModal = ({ open, onClose, defaultCategory = "Men Wear" }) => {
  const initialTab = SIZE_TABLES[defaultCategory] ? defaultCategory : "Men Wear";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  const table = SIZE_TABLES[activeTab];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Size Guide"
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/10">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C]">
              Orvella Fit Guide
            </p>
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">
              Size Chart
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size chart"
            className="h-9 w-9 rounded-full text-gray-500 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-300 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-5 pt-4 flex gap-2">
          {TAB_KEYS.map((key) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                    : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-[#EA580C] dark:bg-white/[0.06] dark:text-gray-300 dark:hover:bg-orange-500/15 dark:hover:text-[#FB923C]"
                }`}
              >
                {SIZE_TABLES[key].label}
              </button>
            );
          })}
        </div>

        {/* Table */}
        <div className="p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-white/10">
                {table.columns.map((col) => (
                  <th
                    key={col}
                    className="py-2.5 px-2 font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-[10.5px] whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {table.rows.map((row) => (
                <tr
                  key={row[0]}
                  className="hover:bg-orange-50/50 dark:hover:bg-white/[0.04] transition-colors"
                >
                  {row.map((cell, idx) => (
                    <td
                      key={idx}
                      className={`py-2.5 px-2 whitespace-nowrap ${
                        idx === 0
                          ? "font-extrabold text-[#EA580C] dark:text-[#FB923C]"
                          : "font-semibold text-gray-800 dark:text-gray-200"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="text-[11.5px] text-gray-500 dark:text-gray-400 mt-4 leading-relaxed">
            Measurements are taken flat in inches. If you are between sizes, we recommend sizing up for a relaxed fit. Slight tolerance of ±0.5 inch may occur.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SizeChartModal;
