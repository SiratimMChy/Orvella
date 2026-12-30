"use client";

import React from "react";
import Link from "next/link";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { FiArrowUp, FiMail } from "react-icons/fi";
import Logo from "./Logo";
import FooterNewsletter, {
  FOOTER_ACCOUNT_LINKS,
  FOOTER_COMPANY_LINKS,
  FOOTER_SHOP_LINKS,
  PAYMENT_BADGES,
} from "./FooterNewsletter";

const LINK_COLUMNS = [
  { label: "Shop Links", heading: "Shop", links: FOOTER_SHOP_LINKS },
  { label: "Company Links", heading: "Company", links: FOOTER_COMPANY_LINKS },
  { label: "Account Links", heading: "Account", links: FOOTER_ACCOUNT_LINKS },
];

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full bg-[#0D0E11] text-white">
      <div className="h-[2.5px] w-full bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C]" />

      <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0">
        <div className="py-8 lg:py-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-7 lg:gap-6">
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

          {LINK_COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.label} className="lg:col-span-2">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-3">
                {col.heading}
              </h4>
              <ul className="space-y-1.5">
                {col.links.map((link) => (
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
          ))}

          <FooterNewsletter />
        </div>

        <div className="border-t border-white/10 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-[11.5px] text-gray-400">
            <p>
              &copy; {new Date().getFullYear()}{" "}
              <span className="text-[#FB923C] font-semibold">Orvella</span>. All rights reserved.
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-white/20">|</span>
            <div className="flex items-center gap-3">
              <Link href="/returns" className="hover:text-[#FB923C] transition-colors">
                Returns
              </Link>
              <Link href="/privacy" className="hover:text-[#FB923C] transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-[#FB923C] transition-colors">
                Terms
              </Link>
            </div>
          </div>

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
