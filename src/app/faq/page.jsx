"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FiChevronDown, FiMessageCircle, FiPhone } from "react-icons/fi";
import { FAQS } from "@/data/faqData";

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState("0-0");

  useEffect(() => {
    document.title = "FAQ - Orvella";
  }, []);

  const toggleFAQ = (categoryIndex, questionIndex) => {
    const key = `${categoryIndex}-${questionIndex}`;
    setOpenIndex((prev) => (prev === key ? null : key));
  };

  return (
    <section className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-gray-900 dark:text-white tracking-tight mb-3">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
              Questions
            </span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Find quick answers about orders, shipping, returns, payments, and sizing at Orvella.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Link href="/returns" className="hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors">
              Return Policy
            </Link>
            <span aria-hidden="true" className="text-gray-300 dark:text-white/20">·</span>
            <Link href="/privacy" className="hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-gray-300 dark:text-white/20">·</span>
            <Link href="/terms" className="hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          {FAQS.map((category, categoryIndex) => (
            <div
              key={category.category}
              className="bg-white dark:bg-[#14161B] rounded-3xl border border-gray-200/80 dark:border-white/10 shadow-[0_10px_32px_-18px_rgba(0,0,0,0.12)] p-5 sm:p-8"
            >
              <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100 dark:border-white/10">
                <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-[#F97316] to-[#EA580C]" />
                <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {category.category}
                </h2>
              </div>

              <div className="space-y-3">
                {category.questions.map((faq, questionIndex) => {
                  const key = `${categoryIndex}-${questionIndex}`;
                  const isOpen = openIndex === key;
                  return (
                    <div
                      key={faq.question}
                      className={`rounded-2xl border transition-all duration-200 ${
                        isOpen
                          ? "border-orange-300 dark:border-orange-500/40 bg-orange-50/40 dark:bg-orange-500/10"
                          : "border-gray-200/90 dark:border-white/10 bg-white dark:bg-[#14161B] hover:border-orange-200 dark:hover:border-orange-500/30"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleFAQ(categoryIndex, questionIndex)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 text-left flex justify-between items-center gap-4 cursor-pointer"
                      >
                        <span
                          className={`text-sm sm:text-[15px] font-bold leading-snug transition-colors ${
                            isOpen
                              ? "text-[#EA580C] dark:text-[#FB923C]"
                              : "text-gray-900 dark:text-gray-100"
                          }`}
                        >
                          {faq.question}
                        </span>
                        <span
                          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                            isOpen
                              ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white rotate-180"
                              : "bg-gray-100 text-gray-500 dark:bg-white/[0.08] dark:text-gray-300"
                          }`}
                        >
                          <FiChevronDown className="w-4 h-4" />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-0">
                          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-10 rounded-3xl bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C] p-8 sm:p-10 text-center text-white overflow-hidden shadow-xl shadow-orange-500/20">
          <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-orange-300/25 blur-2xl" />
          <div className="relative z-10 max-w-xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
              Still Have Questions?
            </h3>
            <p className="text-sm sm:text-base text-orange-50 mb-6">
              Our friendly customer support team is ready to help you 7 days a week.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#EA580C] hover:bg-orange-50 px-6 py-3 rounded-full text-sm font-bold shadow-sm transition-all"
              >
                <FiMessageCircle className="w-4 h-4" />
                Contact Support
              </Link>
              <a
                href="tel:+8801700123456"
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/35 text-white px-6 py-3 rounded-full text-sm font-bold transition-all"
              >
                <FiPhone className="w-4 h-4" />
                Call Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQPage;
