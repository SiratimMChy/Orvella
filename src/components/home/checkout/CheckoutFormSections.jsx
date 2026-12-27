"use client";

import React from "react";
import PaymentMethodSection from "./PaymentMethodSection";

const inputClass =
  "w-full h-10 px-3.5 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white placeholder:text-gray-400 border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all";
const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5";

const CheckoutFormSections = ({ formData, shippingCost, onChange }) => (
  <div className="lg:col-span-7 space-y-5">
    <section className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5 sm:p-6">
      <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-4 pb-3 border-b border-gray-100 dark:border-white/[0.08]">
        Contact Information
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="checkout-first-name" className={labelClass}>
            First Name *
          </label>
          <input id="checkout-first-name" type="text" name="firstName" autoComplete="given-name" value={formData.firstName} onChange={onChange} required className={inputClass} placeholder="First name" />
        </div>

        <div>
          <label htmlFor="checkout-last-name" className={labelClass}>
            Last Name *
          </label>
          <input id="checkout-last-name" type="text" name="lastName" autoComplete="family-name" value={formData.lastName} onChange={onChange} required className={inputClass} placeholder="Last name" />
        </div>

        <div>
          <label htmlFor="checkout-email" className={labelClass}>
            Email *
          </label>
          <input id="checkout-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={onChange} required className={inputClass} placeholder="you@example.com" />
        </div>

        <div>
          <label htmlFor="checkout-phone" className={labelClass}>
            Phone *
          </label>
          <input id="checkout-phone" type="tel" name="phone" autoComplete="tel" value={formData.phone} onChange={onChange} required className={inputClass} placeholder="+880 1700-000000" />
        </div>
      </div>
    </section>

    <section className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100 dark:border-white/[0.08]">
        <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
          Delivery Address
        </h2>
        <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
          {shippingCost === 0 ? "Free shipping unlocked" : "Free at ৳5,000+"}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="checkout-address" className={labelClass}>
            Street Address *
          </label>
          <input id="checkout-address" type="text" name="address" autoComplete="street-address" value={formData.address} onChange={onChange} required className={inputClass} placeholder="House / flat no, road, area" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="checkout-city" className={labelClass}>
              City *
            </label>
            <input id="checkout-city" type="text" name="city" autoComplete="address-level2" value={formData.city} onChange={onChange} required className={inputClass} placeholder="e.g. Dhaka" />
          </div>

          <div>
            <label htmlFor="checkout-postal-code" className={labelClass}>
              Postal Code
            </label>
            <input id="checkout-postal-code" type="text" name="postalCode" autoComplete="postal-code" value={formData.postalCode} onChange={onChange} className={inputClass} placeholder="e.g. 1205" />
          </div>
        </div>

        <div>
          <label htmlFor="checkout-special-instructions" className={labelClass}>
            Delivery Note (Optional)
          </label>
          <textarea
            id="checkout-special-instructions"
            name="specialInstructions"
            value={formData.specialInstructions}
            onChange={onChange}
            rows={3}
            className="w-full px-3.5 py-2.5 text-sm font-medium bg-white dark:bg-[#1C1F26] text-gray-900 dark:text-white placeholder:text-gray-400 border border-gray-200 dark:border-white/15 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none resize-none transition-all"
            placeholder="Any special delivery instructions..."
          />
        </div>
      </div>
    </section>

    <PaymentMethodSection paymentMethod={formData.paymentMethod} onChange={onChange} />
  </div>
);

export default CheckoutFormSections;
