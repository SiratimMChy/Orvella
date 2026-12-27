"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FiChevronDown, FiMessageCircle, FiPhone } from "react-icons/fi";

const FAQS = [
  {
    category: "Orders & Shipping",
    questions: [
      {
        question: "How long does shipping take?",
        answer:
          "We offer free shipping on orders above ৳5,000. Standard delivery takes 3-5 business days within Dhaka and 5-7 business days outside Dhaka. Express delivery is available for faster shipping.",
      },
      {
        question: "Do you ship internationally?",
        answer:
          "Currently, we only ship within Bangladesh. We are working on expanding our shipping to international locations soon.",
      },
      {
        question: "Can I track my order?",
        answer:
          "Yes! Once your order is shipped, you'll receive a tracking update via SMS and email. You can also view your order status right inside My Orders on our website.",
      },
      {
        question: "What if my order is damaged during shipping?",
        answer:
          "We take full responsibility for shipping damages. Contact our customer service within 24 hours of delivery with photos, and we'll arrange a replacement or full refund immediately.",
      },
    ],
  },
  {
    category: "Returns & Exchanges",
    questions: [
      {
        question: "What is your return policy?",
        answer:
          "We offer a 7-day hassle-free return policy. Items must be unused, unwashed, and in original packaging with tags attached. Return shipping is free for defective items.",
      },
      {
        question: "How do I return an item?",
        answer:
          "Contact our customer service to initiate a return. We'll provide a return label and arrange pickup from your address. Refunds are processed within 5-7 business days.",
      },
      {
        question: "Can I exchange for a different size?",
        answer:
          "Yes! Size exchanges are free within 7 days. Contact us and we'll arrange pickup of the original item and delivery of the new size, subject to availability.",
      },
    ],
  },
  {
    category: "Payment & Pricing",
    questions: [
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept Cash on Delivery and secure card payments via Stripe. All online payments are processed through encrypted gateways.",
      },
      {
        question: "Is cash on delivery available?",
        answer:
          "Yes! Cash on delivery is available for all orders across Bangladesh.",
      },
      {
        question: "Do you offer discounts for bulk orders?",
        answer:
          "Yes, orders of ৳10,000 or more automatically receive a 5% discount at checkout. Contact our sales team for custom wholesale pricing.",
      },
      {
        question: "Are there any hidden charges?",
        answer:
          "No hidden charges! The price you see is the price you pay. Shipping is free on orders above ৳5,000, and any delivery charge is clearly shown at checkout.",
      },
    ],
  },
  {
    category: "Products & Sizing",
    questions: [
      {
        question: "How do I choose the right size?",
        answer:
          "Each product page lists available sizes and fit details. If you're between sizes, we recommend going one size up. Our support team is happy to help with sizing advice.",
      },
      {
        question: "Are the colors accurate in photos?",
        answer:
          "We try our best to show accurate colors, though slight variations may occur due to screen settings and lighting. If you're not satisfied, you can return it within 7 days.",
      },
      {
        question: "Do you restock sold-out items?",
        answer:
          "Popular items are regularly restocked. Follow our social media pages for updates on new arrivals and restocks.",
      },
      {
        question: "Are your products authentic?",
        answer:
          "Absolutely! We source directly from trusted suppliers and manufacturers, and every item passes quality inspection before dispatch.",
      },
    ],
  },
  {
    category: "Account & Support",
    questions: [
      {
        question: "Do I need to create an account to shop?",
        answer:
          "Creating an account lets you save your cart, place orders seamlessly, track order status in real time, and enjoy faster checkout.",
      },
      {
        question: "How can I contact customer support?",
        answer:
          "Our support team is available via phone (+880 1700-123456), email (hello@orvella.com), our contact form, and social media.",
      },
      {
        question: "Can I cancel my order?",
        answer:
          "Orders in pending or confirmed status can be cancelled directly from your My Orders page before dispatch.",
      },
    ],
  },
];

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
    <section className="w-full px-4 md:px-0 py-10 lg:py-14">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-orange-50 dark:bg-orange-500/15 border border-orange-200/70 dark:border-orange-500/25 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold uppercase tracking-wider mb-4">
            Help Center
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-gray-900 dark:text-white tracking-tight mb-3">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
              Questions
            </span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Find quick answers about orders, shipping, returns, payments, and sizing at Orvella.
          </p>
        </div>

        {/* FAQ Categories */}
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
                            isOpen ? "text-[#EA580C] dark:text-[#FB923C]" : "text-gray-900 dark:text-gray-100"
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

        {/* Contact Support CTA */}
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
