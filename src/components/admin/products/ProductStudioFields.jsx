"use client";

import React from "react";
import OrvellaSelect from "@/components/ui/OrvellaSelect";

const SIZE_PRESETS = ["XS, S, M, L, XL", "S, M, L, XL, XXL", "28, 30, 32, 34, 36"];
const COLOR_PRESETS = ["Black, White, Navy", "Beige, Olive, Charcoal"];
const CATEGORY_OPTIONS = [
  { value: "Men Wear", label: "Men Wear" },
  { value: "Ladies Wear", label: "Ladies Wear" },
  { value: "Kids Wear", label: "Kids Wear" },
];

const inputCls =
  "w-full h-10 px-3.5 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none";
const labelCls =
  "block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5";

const ProductStudioFields = ({ form, onChange, onSetField }) => (
  <>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label htmlFor="admin-product-title" className={labelCls}>Product Title *</label>
        <input
          id="admin-product-title"
          type="text"
          name="title"
          value={form.title}
          onChange={onChange}
          required
          className={inputCls}
          placeholder="e.g. Men Cotton Oxford Shirt"
        />
      </div>
      <div>
        <span className={labelCls}>Category *</span>
        <OrvellaSelect
          value={form.category}
          placeholder="Select Category"
          onChange={(val) => onSetField("category", val)}
          options={CATEGORY_OPTIONS}
        />
      </div>
      <div>
        <label htmlFor="admin-product-stock" className={labelCls}>Stock Quantity</label>
        <input
          id="admin-product-stock"
          type="number"
          name="stock"
          value={form.stock}
          onChange={onChange}
          min="0"
          className={inputCls}
          placeholder="0"
        />
      </div>
      <div>
        <label htmlFor="admin-product-price" className={labelCls}>Price (৳) *</label>
        <input
          id="admin-product-price"
          type="number"
          name="price"
          value={form.price}
          onChange={onChange}
          required
          min="0"
          step="0.01"
          className={inputCls}
          placeholder="1800"
        />
      </div>
      <div>
        <label htmlFor="admin-product-discount" className={labelCls}>Discount (%)</label>
        <input
          id="admin-product-discount"
          type="number"
          name="discount"
          value={form.discount}
          onChange={onChange}
          min="0"
          max="100"
          className={inputCls}
          placeholder="0"
        />
      </div>
    </div>

    <div>
      <label htmlFor="admin-product-image" className={labelCls}>Image URL or Local Path</label>
      <input
        id="admin-product-image"
        type="text"
        name="image"
        value={form.image}
        onChange={onChange}
        className={inputCls}
        placeholder="/images/men/shirt.jpg or https://..."
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[
        { id: "admin-product-sizes", name: "sizes", label: "Sizes (comma-separated)", ph: "S, M, L, XL", presets: SIZE_PRESETS },
        { id: "admin-product-colors", name: "colors", label: "Colors (comma-separated)", ph: "Black, White, Navy", presets: COLOR_PRESETS },
      ].map(({ id, name, label, ph, presets }) => (
        <div key={name}>
          <label htmlFor={id} className={labelCls}>{label}</label>
          <input id={id} type="text" name={name} value={form[name]} onChange={onChange} className={inputCls} placeholder={ph} />
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onSetField(name, preset)}
                className="px-2 py-0.5 rounded-md bg-gray-100 hover:bg-orange-50 hover:text-[#EA580C] dark:bg-white/[0.06] dark:hover:bg-orange-500/15 dark:text-gray-300 dark:hover:text-[#FB923C] text-[10px] font-semibold transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>

    <div>
      <label htmlFor="admin-product-description" className={labelCls}>Description</label>
      <textarea
        id="admin-product-description"
        name="description"
        value={form.description}
        onChange={onChange}
        rows={3}
        className="w-full px-3.5 py-2.5 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none resize-none"
        placeholder="Fabric details, fit, and care notes..."
      />
    </div>

    <label
      htmlFor="admin-product-featured"
      className="flex items-center justify-between gap-3 rounded-xl border border-gray-200/80 dark:border-white/10 bg-gray-50/70 dark:bg-white/[0.03] px-4 py-3 cursor-pointer select-none"
    >
      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white">Featured Product</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">Highlight this item across featured storefront sections.</p>
      </div>
      <span className="relative inline-flex items-center shrink-0">
        <input id="admin-product-featured" type="checkbox" name="featured" checked={form.featured} onChange={onChange} className="sr-only peer" />
        <span className="w-10 h-5.5 rounded-full bg-gray-300 dark:bg-white/15 peer-checked:bg-gradient-to-r peer-checked:from-[#F97316] peer-checked:to-[#EA580C] transition-colors" />
        <span className="absolute left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-[18px]" />
      </span>
    </label>
  </>
);

export default ProductStudioFields;
