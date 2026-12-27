"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { FiArrowRight, FiArrowUp, FiCheck, FiMail } from "react-icons/fi";
import Logo from "./Logo";

const SHOP_LINKS = [
  { href: "/men", label: "Men Wear" },
  { href: "/ladies", label: "Ladies Wear" },
  { href: "/kids", label: "Kids Wear" },
  { href: "/products", label: "All Products" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/why-choose-us", label: "Why Choose Us" },
  { href: "/faq", label: "FAQ" },
];

const ACCOUNT_LINKS = [
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Register" },
  { href: "/my-orders", label: "My Orders" },
  { href: "/cart", label: "Cart" },
];

const PAYMENT_BADGES = ["Stripe", "Visa / Mastercard", "COD"];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full bg-[#0D0E11] text-white">
      {/* Thin Orange Gradient Accent Line */}
      <div className="h-[2.5px] w-full bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C]" />

      <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0">
        {/* Compact Main Row */}
        <div className="py-8 lg:py-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-7 lg:gap-6">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-3 space-y-3">
            <Logo variant="dark" className="h-9 w-auto" />
            <p className="text-xs text-gray-400 leading-relaxed max-w-[230px]">
              Modern, quality-checked apparel for men, women &amp; kids across Bangladesh.
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <a
                href="#"
                aria-label="Orvella on Facebook"
                className="h-8 w-8 rounded-full border border-white/15 hover:border-transparent hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] text-gray-300 hover:text-white flex items-center justify-center transition-all"
              >
                <FaFacebookF className="w-3 h-3" />
              </a>
              <a
                href="#"
                aria-label="Orvella on Instagram"
                className="h-8 w-8 rounded-full border border-white/15 hover:border-transparent hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] text-gray-300 hover:text-white flex items-center justify-center transition-all"
              >
                <FaInstagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="mailto:hello@orvella.com"
                aria-label="Email Orvella"
                className="h-8 w-8 rounded-full border border-white/15 hover:border-transparent hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] text-gray-300 hover:text-white flex items-center justify-center transition-all"
              >
                <FiMail className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <nav aria-label="Shop Links" className="lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-3">
              Shop
            </h4>
            <ul className="space-y-1.5">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] font-medium text-gray-400 hover:text-[#FB923C] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company Links" className="lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-3">
              Company
            </h4>
            <ul className="space-y-1.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] font-medium text-gray-400 hover:text-[#FB923C] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Account Links" className="lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-3">
              Account
            </h4>
            <ul className="space-y-1.5">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] font-medium text-gray-400 hover:text-[#FB923C] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Compact Newsletter Column */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-3 space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Newsletter
            </h4>
            <p className="text-xs text-gray-400">
              Get new arrivals &amp; exclusive offers.
            </p>
            {subscribed ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FB923C] pt-1">
                <FiCheck className="w-3.5 h-3.5" />
                Subscribed!
              </p>
            ) : (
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
                  aria-label="Subscribe"
                  className="h-9 w-9 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#FB923C] hover:to-[#F97316] text-white flex items-center justify-center shrink-0 transition-all cursor-pointer"
                >
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-white/10 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11.5px] text-gray-400">
            &copy; {new Date().getFullYear()}{" "}
            <span className="text-[#FB923C] font-semibold">Orvella</span>. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {PAYMENT_BADGES.map((method) => (
              <span
                key={method}
                className="px-2 py-0.5 rounded border border-white/12 bg-white/[0.04] text-[10.5px] font-medium text-gray-300"
              >
                {method}
              </span>
            ))}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-1 inline-flex items-center gap-1 h-6 px-2.5 rounded-full border border-white/15 hover:border-[#F97316] text-[10.5px] font-semibold text-gray-300 hover:text-[#FB923C] transition-colors cursor-pointer"
            >
              Top
              <FiArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
