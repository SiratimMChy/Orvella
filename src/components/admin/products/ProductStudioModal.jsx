"use client";

import React from "react";
import { FiX } from "react-icons/fi";
import ProductStudioFields from "./ProductStudioFields";
import ProductLivePreview from "./ProductLivePreview";

const ProductStudioModal = ({
  open,
  editingProduct,
  form,
  isLoading,
  onChange,
  onSetField,
  onSubmit,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92svh] overflow-y-auto bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200 dark:border-white/10 shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white dark:bg-[#14161B] border-b border-gray-200 dark:border-white/10">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#EA580C] dark:text-[#FB923C]">
              Product Studio
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white">
              {editingProduct ? "Edit Product" : "Create Product"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 sm:p-6 space-y-4">
            <ProductStudioFields
              form={form}
              onChange={onChange}
              onSetField={onSetField}
            />

            <div className="flex flex-col sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-gray-200 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-5 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-sm font-semibold text-gray-700 dark:text-gray-200 hover:border-gray-300 dark:hover:border-white/30 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="h-10 px-6 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-50 text-white text-sm font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
              >
                {isLoading
                  ? "Saving..."
                  : editingProduct
                  ? "Save Changes"
                  : "Publish Product"}
              </button>
            </div>
          </div>

          <ProductLivePreview form={form} />
        </form>
      </div>
    </div>
  );
};

export default ProductStudioModal;
