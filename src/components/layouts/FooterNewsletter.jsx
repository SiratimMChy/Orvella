"use client";

import React, { useState } from "react";
import { FiArrowRight, FiCheck, FiLoader } from "react-icons/fi";
import { subscribeNewsletter } from "@/actions/server/contact";

export const FOOTER_SHOP_LINKS = [
  { href: "/men", label: "Men Wear" },
  { href: "/ladies", label: "Ladies Wear" },
  { href: "/kids", label: "Kids Wear" },
  { href: "/products", label: "All Products" },
];

export const FOOTER_COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/why-choose-us", label: "Why Choose Us" },
  { href: "/faq", label: "FAQ" },
];

export const FOOTER_ACCOUNT_LINKS = [
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Register" },
  { href: "/my-orders", label: "My Orders" },
  { href: "/cart", label: "Cart" },
];

export const PAYMENT_BADGES = ["Stripe", "Visa / Mastercard", "COD"];

const FooterNewsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await subscribeNewsletter(email);
      if (res?.success) {
        setFeedback({ type: "success", message: res.message || "Subscribed!" });
        setEmail("");
      } else {
        setFeedback({ type: "error", message: res?.message || "Subscription failed." });
      }
    } catch {
      setFeedback({ type: "error", message: "Could not subscribe right now." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="col-span-2 sm:col-span-3 lg:col-span-3 space-y-2.5">
      <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
        Newsletter
      </h4>
      <p className="text-xs text-gray-400">
        Get new arrivals &amp; exclusive offers.
      </p>
      {feedback.type === "success" ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FB923C] pt-1">
          <FiCheck className="w-3.5 h-3.5" />
          {feedback.message}
        </p>
      ) : (
        <>
          <form
            onSubmit={handleSubscribe}
            className="flex items-center gap-2 pt-0.5 max-w-xs"
          >
            <input
              id="footer-newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              aria-label="Email address"
              className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-white/[0.06] border border-white/15 focus:border-[#F97316] text-xs text-white placeholder:text-gray-500 outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Subscribe"
              className="h-9 w-9 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#FB923C] hover:to-[#F97316] text-white flex items-center justify-center shrink-0 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiArrowRight className="w-4 h-4" />}
            </button>
          </form>
          {feedback.type === "error" && (
            <p className="text-[11px] text-rose-400">{feedback.message}</p>
          )}
        </>
      )}
    </div>
  );
};

export default FooterNewsletter;
